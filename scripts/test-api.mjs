// Tester api/inquiry.js lokalt uten Vercel.
//   node scripts/test-api.mjs [utmappe]           – tørrkjøring + validering
//   RESEND_API_KEY=re_xxx TEST_TO=deg@epost.no node scripts/test-api.mjs --live
//     sender ekte e-post via Resend (til MAIL_TO og TEST_TO som «kunde»)
import fs from 'node:fs';
import { ownerEmail, customerEmail } from '../api/_lib/templates.js';
import { estimate } from '../src/data/pricing.js';

const live = process.argv.includes('--live');
const outDir = process.argv.find((a, i) => i > 1 && !a.startsWith('--'));
if (!live) process.env.EMAIL_DRY_RUN = '1';
const { default: handler } = await import('../api/inquiry.js');

let ipCounter = 1;
async function call(body, { method = 'POST', ip, origin = 'https://lienettutvikler.no' } = {}) {
  const req = { method, body, headers: { 'x-forwarded-for': ip || `10.0.0.${ipCounter++}`, origin } };
  const res = {
    statusCode: 200, headers: {}, body: '',
    setHeader(k, v) { this.headers[k] = v; },
    end(b) { this.body = b; },
  };
  await handler(req, res);
  return { status: res.statusCode, json: JSON.parse(res.body) };
}

const kontakt = { type: 'kontakt', name: 'Kari Nordmann', email: process.env.TEST_TO || 'kari@example.com', phone: '900 00 000', message: 'Hei! Jeg trenger en ny nettside for frisørsalongen min.', consent: true, website: '' };
const start = {
  type: 'start', package: 'premium', addons: [{ id: 'side', qty: 2 }, { id: 'epost' }, { id: 'logo' }, { id: 'finnes-ikke' }], care: 'pluss',
  company: 'Testfirma AS', industry: 'Rørlegger', currentSite: 'testfirma.no', description: 'Vi trenger en ny nettside med booking.\nGjerne mørk og stilren.', start: 'Så snart som mulig',
  name: 'Ola <script>alert(1)</script> Nordmann', email: process.env.TEST_TO || 'ola@example.com', phone: '', consent: true, website: '', clientTotal: 1,
};

const results = [];
const check = (name, cond, extra = '') => { results.push(`${cond ? 'OK  ' : 'FEIL'} ${name}${extra ? ' – ' + extra : ''}`); };

let r = await call(kontakt);
check('kontaktskjema sendes', r.status === 200 && r.json.ok, JSON.stringify(r.json));
r = await call(start);
check('konfigurator sendes', r.status === 200 && r.json.ok, JSON.stringify(r.json));

if (!live) {
  const e = estimate('premium', start.addons, 'pluss');
  const { packages, addons } = await import('../src/data/pricing.js');
  const pk = Object.fromEntries(packages.map((p) => [p.id, p.price])); const ad = Object.fromEntries(addons.map((a) => [a.id, a.price]));
  check('server regner ut pris selv (ignorerer klientpris, logo inkl. i Premium)', e.total === pk.premium + 2 * ad.side + ad.epost, String(e.total));
  r = await call({ ...kontakt, email: 'ikke-en-epost', message: 'kort', consent: false });
  check('validering avviser ugyldige felt', r.status === 422 && r.json.fields.email && r.json.fields.message && r.json.fields.consent, JSON.stringify(r.json.fields));
  r = await call({ ...start, company: '', description: '' });
  check('validering steg 3', r.status === 422 && r.json.fields.company && r.json.fields.description);
  r = await call({ ...start, package: 'gratis' });
  check('ukjent pakke avvises', r.status === 400);
  r = await call({ ...kontakt, website: 'http://spam.example' });
  check('honningkrukke svarer ok uten å sende', r.status === 200 && r.json.ok);
  r = await call({ type: 'kontakt' }, { method: 'GET' });
  check('GET gir 405', r.status === 405);
  r = await call(kontakt, { origin: 'https://evil.example' });
  check('fremmed origin avvises', r.status === 403);
  let last;
  for (let i = 0; i < 6; i++) last = await call(kontakt, { ip: '9.9.9.9' });
  check('rate limiting etter 5 forsøk', last.status === 429, last.json.message);
  delete process.env.EMAIL_DRY_RUN;
  const key = process.env.RESEND_API_KEY; delete process.env.RESEND_API_KEY;
  r = await call(kontakt);
  check('manglende API-nøkkel gir 502 og forståelig melding', r.status === 502 && /kunne ikke sendes/.test(r.json.message), r.json.message);
  if (key) process.env.RESEND_API_KEY = key;

  if (outDir) {
    const d = { ...start, name: 'Ola Nordmann', estimate: estimate('premium', start.addons, 'pluss'), receivedAt: '15. desember 2026 kl. 17:00' };
    const k = { ...kontakt, receivedAt: '15. desember 2026 kl. 17:00' };
    fs.writeFileSync(`${outDir}/epost-eier-start.html`, ownerEmail(d).html);
    fs.writeFileSync(`${outDir}/epost-kunde-start.html`, customerEmail(d).html);
    fs.writeFileSync(`${outDir}/epost-kunde-kontakt.html`, customerEmail(k).html);
    fs.writeFileSync(`${outDir}/epost-kunde-start.txt`, customerEmail(d).text);
    fs.writeFileSync(`${outDir}/epost-eier-start.txt`, ownerEmail(d).text);
    const esc = ownerEmail({ ...d, name: 'Ola <script>alert(1)</script>' }).html;
    check('HTML i brukerdata escapes', !esc.includes('<script>alert') && esc.includes('&lt;script&gt;'));
  }
}
console.log(results.join('\n'));
if (results.some((x) => x.startsWith('FEIL'))) process.exit(1);
