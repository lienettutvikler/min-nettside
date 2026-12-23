// POST /api/inquiry – tar imot kontaktskjema og prosjektplanlegger (/start).
// Sender to e-poster via Resend: én til Emilian og én bekreftelse til kunden.
//
// Miljøvariabler (settes i Vercel → Settings → Environment Variables):
//   RESEND_API_KEY   påkrevd   API-nøkkel fra resend.com
//   MAIL_FROM        valgfri   standard: «Lie Nettutvikler <post@lienettutvikler.no>»
//   MAIL_TO          valgfri   standard: emilian@lienettutvikler.no
//   EMAIL_DRY_RUN    valgfri   «1» = ikke send, bare logg (for testing)

import { estimate } from '../src/data/pricing.js';
import { ownerEmail, customerEmail } from './_lib/templates.js';

const FROM = process.env.MAIL_FROM || 'Lie Nettutvikler <post@lienettutvikler.no>';
const TO = process.env.MAIL_TO || 'emilian@lienettutvikler.no';
const PHONE = '921 35 516';
const ORIGINS = ['https://lienettutvikler.no', 'https://www.lienettutvikler.no'];

// ---------- Enkel rate limiting (per serverinstans) ----------
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v[v.length - 1] > WINDOW_MS) hits.delete(k);
  return list.length > MAX_PER_WINDOW;
}

// ---------- Validering ----------
const str = (v, max) => (typeof v === 'string' ? v.replace(/\u0000/g, '').trim().slice(0, max) : '');
const oneLine = (v, max) => str(v, max).replace(/[\r\n]+/g, ' ');
const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;
const STARTS = ['Så snart som mulig', 'I løpet av en måned', 'Om 1–3 måneder', 'Usikker / bare undersøker'];

function validate(body) {
  const fields = {};
  const type = body.type === 'start' ? 'start' : body.type === 'kontakt' ? 'kontakt' : null;
  if (!type) return { error: 'Ukjent skjema.' };

  const d = {
    type,
    name: oneLine(body.name, 100),
    email: oneLine(body.email, 200).toLowerCase(),
    phone: oneLine(body.phone, 30).replace(/[^\d+\s()-]/g, ''),
    consent: body.consent === true,
  };
  if (d.name.length < 2) fields.name = 'Skriv inn navnet ditt.';
  if (!EMAIL_RE.test(d.email)) fields.email = 'Skriv inn en gyldig e-postadresse.';
  if (!d.consent) fields.consent = 'Du må godta personvernerklæringen.';

  if (type === 'kontakt') {
    d.message = str(body.message, 5000);
    if (d.message.length < 10) fields.message = 'Skriv noen ord om hva du trenger (minst 10 tegn).';
  } else {
    d.company = oneLine(body.company, 120);
    d.industry = oneLine(body.industry, 80);
    d.currentSite = oneLine(body.currentSite, 200);
    d.description = str(body.description, 4000);
    d.ref = /^[a-z0-9-]{3,24}$/i.test(body.ref || '') ? String(body.ref) : ''; // kode fra Fangst-mail
    d.start = STARTS.includes(body.start) ? body.start : 'Ikke oppgitt';
    if (d.company.length < 2) fields.company = 'Skriv inn navnet på bedriften.';
    if (d.industry.length < 2) fields.industry = 'Skriv inn bransje.';
    if (d.description.length < 10) fields.description = 'Skriv noen ord om hva du trenger (minst 10 tegn).';
    d.estimate = estimate(String(body.package || ''), body.addons, String(body.care || ''));
    if (!d.estimate) return { error: 'Velg en pakke.' };
  }
  return Object.keys(fields).length ? { fields } : { data: d };
}

// ---------- Resend ----------
async function sendMail({ to, replyTo, subject, html, text }) {
  if (process.env.EMAIL_DRY_RUN === '1') {
    console.log(`[DRY RUN] Til: ${to} | Svar-til: ${replyTo} | Emne: ${subject}`);
    return { ok: true, id: 'dry-run' };
  }
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error('RESEND_API_KEY mangler i miljøvariablene.');
    return { ok: false, error: 'missing_key' };
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10000);
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM, to: [to], reply_to: replyTo, subject, html, text }),
      signal: ctrl.signal,
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.error('Resend-feil', res.status, JSON.stringify(json));
      return { ok: false, error: json?.message || `HTTP ${res.status}` };
    }
    return { ok: true, id: json.id };
  } catch (err) {
    console.error('Resend-kall feilet', err?.message);
    return { ok: false, error: 'network' };
  } finally {
    clearTimeout(timer);
  }
}

function send(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body || '{}');
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > 64 * 1024) throw new Error('too_large');
    chunks.push(c);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, { ok: false, message: 'Kun POST er tillatt.' });
  }

  // Avvis forespørsler fra andre nettsteder (forhåndsvisninger på *.vercel.app er tillatt)
  const origin = req.headers.origin || '';
  if (origin && !ORIGINS.includes(origin) && !/^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(origin) && !/^http:\/\/localhost(:\d+)?$/.test(origin)) {
    return send(res, 403, { ok: false, message: 'Forespørselen ble avvist.' });
  }

  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'ukjent').split(',')[0].trim();
  if (limited(ip)) {
    return send(res, 429, { ok: false, message: `Du har sendt mange forespørsler på kort tid. Vent litt, eller ring meg på ${PHONE}.` });
  }

  let body;
  try {
    body = await readBody(req);
  } catch {
    return send(res, 400, { ok: false, message: 'Ugyldig forespørsel.' });
  }

  // Honningkrukke: roboter fyller ut skjulte felt. Svar «ok» uten å sende noe.
  if (typeof body.website === 'string' && body.website.trim() !== '') {
    return send(res, 200, { ok: true });
  }

  const v = validate(body);
  if (v.error) return send(res, 400, { ok: false, message: v.error });
  if (v.fields) return send(res, 422, { ok: false, message: 'Noen felt må rettes før du kan sende.', fields: v.fields });

  const d = v.data;
  d.receivedAt = new Intl.DateTimeFormat('nb-NO', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Oslo' }).format(new Date());

  // 1) Til Emilian – må lykkes
  const owner = ownerEmail(d);
  const r1 = await sendMail({ to: TO, replyTo: d.email, ...owner });
  if (!r1.ok) {
    return send(res, 502, { ok: false, message: 'E-posten kunne ikke sendes akkurat nå.' });
  }

  // 2) Bekreftelse til kunden – feiler den, er henvendelsen likevel mottatt
  const cust = customerEmail(d);
  const r2 = await sendMail({ to: d.email, replyTo: TO, ...cust });
  if (!r2.ok) console.error('Bekreftelse til kunde feilet, men henvendelsen er levert.', r2.error);

  return send(res, 200, { ok: true });
}
