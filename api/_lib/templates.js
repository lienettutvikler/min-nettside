// E-postmaler (HTML + ren tekst). Tabellbasert og med inline-stiler, slik at de
// vises riktig i Gmail, Outlook, Apple Mail og Zoho.
import { kr } from '../../src/data/pricing.js';

const SITE = 'https://lienettutvikler.no';
const PHONE = '921 35 516';
const PHONE_HREF = 'tel:+4792135516';
const EMAIL = 'emilian@lienettutvikler.no';

export const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const nl2br = (s = '') => esc(s).replace(/\r?\n/g, '<br>');

const C = {
  bg: '#EDEDEB',
  card: '#FFFFFF',
  dark: '#0B0B0C',
  text: '#111111',
  muted: '#5A5A57',
  line: '#E5E5E2',
  accent: '#C81818', // dyp rød for kontrast på lys bakgrunn
  accentLight: '#F02A24',
};
const serif = "'Arial Black', 'Helvetica Neue', Arial, sans-serif"; // tung overskrift, nærmest Archivo i e-postklienter
const sans = "-apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";

function layout({ preheader, title, body }) {
  return `<!doctype html>
<html lang="nb">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light">
<title>${esc(title)}</title>
</head>
<body style="margin:0;padding:0;background:${C.bg};-webkit-text-size-adjust:100%;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.bg};">
<tr><td align="center" style="padding:32px 16px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
    <tr><td style="background:${C.dark};border-radius:14px 14px 0 0;padding:28px 36px;">
      <a href="${SITE}" style="text-decoration:none;"><img src="${SITE}/logo-email.png" width="168" height="60" alt="Lie Nettutvikler" style="display:block;border:0;width:168px;height:auto;color:#F5F5F4;font-family:${serif};font-size:22px;"></a>
    </td></tr>
    <tr><td style="background:${C.card};padding:40px 36px 36px;border-radius:0 0 14px 14px;font-family:${sans};font-size:16px;line-height:1.6;color:${C.text};">
      ${body}
    </td></tr>
    <tr><td style="padding:24px 36px;font-family:${sans};font-size:13px;line-height:1.6;color:${C.muted};text-align:center;">
      Lie Nettutvikler · Hof, Vestfold<br>
      <a href="${PHONE_HREF}" style="color:${C.muted};">${PHONE}</a> · <a href="mailto:${EMAIL}" style="color:${C.muted};">${EMAIL}</a> · <a href="${SITE}" style="color:${C.muted};">lienettutvikler.no</a>
    </td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`;
}

const h1 = (t) => `<h1 style="margin:0 0 16px;font-family:${serif};font-weight:800;font-size:26px;line-height:1.15;letter-spacing:-0.02em;color:${C.text};">${t}</h1>`;
const h2 = (t) => `<h2 style="margin:32px 0 12px;font-family:${sans};font-weight:600;font-size:13px;letter-spacing:.02em;color:${C.muted};">${t}</h2>`;
const p = (t, extra = '') => `<p style="margin:0 0 14px;${extra}">${t}</p>`;

function rows(list, totalLabel, totalValue) {
  const r = list
    .map(
      ([k, v]) => `<tr>
      <td style="padding:10px 0;border-bottom:1px solid ${C.line};color:${C.muted};font-size:14px;vertical-align:top;width:42%;">${esc(k)}</td>
      <td style="padding:10px 0;border-bottom:1px solid ${C.line};font-size:14px;text-align:right;vertical-align:top;">${nl2br(v)}</td>
    </tr>`,
    )
    .join('');
  const total = totalLabel
    ? `<tr><td style="padding:16px 0 0;font-size:15px;">${esc(totalLabel)}</td><td style="padding:16px 0 0;text-align:right;font-family:${serif};font-weight:800;font-size:22px;color:${C.accent};">${esc(totalValue)}</td></tr>`
    : '';
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${r}${total}</table>`;
}

function steps() {
  const s = [
    ['1', 'Jeg leser gjennom', 'Jeg ser på det du har sendt, og eventuelt nettsiden du har i dag.'],
    ['2', 'Du hører fra meg', 'Innen 24 timer på hverdager, på e-post eller telefon.'],
    ['3', 'Forslag og fast pris', 'Etter en kort samtale får du et konkret tilbud. Du bestemmer om du vil gå videre.'],
  ];
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${s
    .map(
      ([n, t, d]) => `<tr>
      <td style="width:36px;vertical-align:top;padding:8px 0;"><div style="width:26px;height:26px;border-radius:13px;border:1px solid ${C.accentLight};color:${C.accent};font-size:12px;line-height:26px;text-align:center;">${n}</div></td>
      <td style="vertical-align:top;padding:8px 0;font-size:15px;"><strong style="font-weight:600;">${t}</strong><br><span style="color:${C.muted};font-size:14px;">${d}</span></td>
    </tr>`,
    )
    .join('')}</table>`;
}

function inquiryRows(d) {
  const list = [];
  if (d.type === 'start') {
    const e = d.estimate;
    list.push(['Pakke', `${e.pkg.name} (fra ${kr(e.pkg.price)})`]);
    for (const l of e.lines) list.push([l.perUnit ? `${l.name} × ${l.qty}` : l.name, kr(l.sum)]);
    if (e.included.length) list.push([`Inkludert i ${e.pkg.name}`, e.included.join(', ')]);
    list.push(['Drift', e.care ? `${e.care.name}, ${kr(e.care.price)}/mnd` : 'Ikke valgt']);
  }
  return list;
}

/* ---------- E-post til Emilian ---------- */
export function ownerEmail(d) {
  const isStart = d.type === 'start';
  const subject = isStart
    ? `Ny forespørsel: ${d.company} – ${d.estimate.pkg.name} (${kr(d.estimate.total)})`
    : `Ny melding fra ${d.name}`;

  const contact = [
    ['Navn', d.name],
    ['E-post', d.email],
    ['Telefon', d.phone || '–'],
  ];
  const company = isStart
    ? [
        ['Bedrift', d.company],
        ['Bransje', d.industry],
        ['Nåværende nettside', d.currentSite || '–'],
        ['Ønsket oppstart', d.start || '–'],
        ...(d.ref ? [['Kom fra Fangst-mail', `Kode ${d.ref}`]] : []),
      ]
    : [];

  const body = [
    h1(isStart ? `Ny forespørsel fra ${esc(d.company)}` : `Ny melding fra ${esc(d.name)}`),
    p(`Svar direkte på denne e-posten for å svare ${esc(d.name)}.`, `color:${C.muted};font-size:14px;`),
    isStart ? h2('Valgt løsning') + rows(inquiryRows(d), 'Estimert pris fra', `${kr(d.estimate.total)} eks. mva`) : '',
    h2('Kontakt'),
    rows(contact.map(([k, v]) => [k, v])),
    isStart ? h2('Om bedriften') + rows(company) : '',
    h2(isStart ? 'Beskrivelse' : 'Melding'),
    `<div style="padding:16px 18px;background:#F4F4F2;border-radius:10px;font-size:15px;">${nl2br(isStart ? d.description : d.message)}</div>`,
    `<p style="margin:28px 0 0;font-size:13px;color:${C.muted};">Sendt ${esc(d.receivedAt)} fra ${isStart ? 'prosjektplanleggeren (/start)' : 'kontaktskjemaet (/kontakt)'}.</p>`,
  ].join('');

  const text = [
    isStart ? `NY FORESPØRSEL FRA ${d.company}` : `NY MELDING FRA ${d.name}`,
    '',
    ...(isStart
      ? [
          'VALGT LØSNING',
          ...inquiryRows(d).map(([k, v]) => `${k}: ${v}`),
          `Estimert pris fra: ${kr(d.estimate.total)} eks. mva`,
          '',
        ]
      : []),
    'KONTAKT',
    ...contact.map(([k, v]) => `${k}: ${v}`),
    '',
    ...(isStart ? ['OM BEDRIFTEN', ...company.map(([k, v]) => `${k}: ${v}`), ''] : []),
    isStart ? 'BESKRIVELSE' : 'MELDING',
    isStart ? d.description : d.message,
    '',
    `Sendt ${d.receivedAt}.`,
  ].join('\n');

  return { subject, html: layout({ preheader: subject, title: subject, body }), text };
}

/* ---------- Bekreftelse til kunden ---------- */
export function customerEmail(d) {
  const isStart = d.type === 'start';
  const first = String(d.name).trim().split(/\s+/)[0];
  const subject = isStart ? 'Takk! Jeg har mottatt prosjektet ditt' : 'Takk for meldingen din';

  const summary = isStart
    ? h2('Oppsummering') +
      rows(
        [...inquiryRows(d), ['Bedrift', d.company], ['Ønsket oppstart', d.start || '–']],
        'Estimert pris fra',
        `${kr(d.estimate.total)} eks. mva`,
      ) +
      p('Estimatet er veiledende. Du får fast pris i tilbudet før noe starter.', `margin-top:12px;color:${C.muted};font-size:13px;`)
    : h2('Meldingen din') +
      `<div style="padding:16px 18px;background:#F4F4F2;border-radius:10px;font-size:15px;color:${C.text};">${nl2br(d.message)}</div>`;

  const body = [
    h1(`Takk, ${esc(first)}.`),
    p(
      isStart
        ? 'Jeg har mottatt forespørselen din og ser frem til å høre mer om bedriften din. Her er en kopi av det du sendte.'
        : 'Jeg har mottatt meldingen din og svarer så snart jeg kan. Her er en kopi av det du sendte.',
    ),
    summary,
    h2('Hva skjer nå?'),
    steps(),
    `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:28px;"><tr><td style="background:${C.dark};border-radius:999px;">
      <a href="${SITE}/arbeid" style="display:inline-block;padding:13px 26px;font-family:${sans};font-size:14px;font-weight:600;color:#F5F5F4;text-decoration:none;">Se tidligere arbeid</a>
    </td></tr></table>`,
    p(
      `Haster det, eller vil du legge til noe? Svar på denne e-posten eller ring meg på <a href="${PHONE_HREF}" style="color:${C.accent};">${PHONE}</a>.`,
      'margin-top:28px;',
    ),
    p(`Vennlig hilsen<br><span style="font-family:${serif};font-weight:800;font-size:17px;">Emilian Lie</span><br><span style="color:${C.muted};font-size:14px;">Lie Nettutvikler</span>`, 'margin-top:24px;margin-bottom:0;'),
  ].join('');

  const text = [
    `Takk, ${first}.`,
    '',
    isStart
      ? 'Jeg har mottatt forespørselen din og ser frem til å høre mer om bedriften din. Her er en kopi av det du sendte.'
      : 'Jeg har mottatt meldingen din og svarer så snart jeg kan. Her er en kopi av det du sendte.',
    '',
    ...(isStart
      ? [
          'OPPSUMMERING',
          ...inquiryRows(d).map(([k, v]) => `${k}: ${v}`),
          `Bedrift: ${d.company}`,
          `Ønsket oppstart: ${d.start || '–'}`,
          `Estimert pris fra: ${kr(d.estimate.total)} eks. mva`,
          '(Estimatet er veiledende. Du får fast pris i tilbudet før noe starter.)',
        ]
      : ['MELDINGEN DIN', d.message]),
    '',
    'HVA SKJER NÅ?',
    '1. Jeg leser gjennom det du har sendt.',
    '2. Du hører fra meg innen 24 timer på hverdager.',
    '3. Etter en kort samtale får du forslag og fast pris.',
    '',
    `Haster det? Svar på denne e-posten eller ring ${PHONE}.`,
    '',
    'Vennlig hilsen',
    'Emilian Lie',
    'Lie Nettutvikler',
    `${SITE}`,
  ].join('\n');

  return { subject, html: layout({ preheader: isStart ? 'Her er en kopi av det du sendte, og hva som skjer videre.' : 'Jeg svarer innen 24 timer på hverdager.', title: subject, body }), text };
}
