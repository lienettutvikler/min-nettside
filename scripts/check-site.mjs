// Kvalitetssjekk av bygget nettsted (dist/). Kjør etter `npm run build`.
// Sjekker H1, title/description, canonical, alt-tekster, døde interne lenker,
// JSON-LD, gamle priser og spor av lokale stier/andre navn.
import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve('dist');
const files = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p) : files.push(p); } })(dist);
const htmlFiles = files.filter((f) => f.endsWith('.html'));
const route = (f) => '/' + path.relative(dist, f).replace(/\\/g, '/').replace(/(index)?\.html$/, '').replace(/\/$/, '');
const exists = (href) => {
  const p = href.split('#')[0].split('?')[0];
  if (p === '' || p === '/') return true;
  return [p, `${p}.html`, `${p}/index.html`].some((c) => fs.existsSync(path.join(dist, c)));
};

const problems = [];
const titles = new Map(), descs = new Map();
for (const f of htmlFiles) {
  const r = route(f);
  const h = fs.readFileSync(f, 'utf8');
  const h1 = (h.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) problems.push(`${r}: ${h1} H1`);
  const title = (h.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
  const desc = (h.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
  if (!title) problems.push(`${r}: mangler title`);
  if (title.length > 65) problems.push(`${r}: title ${title.length} tegn: «${title}»`);
  if (desc.length < 70 || desc.length > 165) problems.push(`${r}: description ${desc.length} tegn`);
  if (titles.has(title)) problems.push(`${r}: samme title som ${titles.get(title)}`); else titles.set(title, r);
  if (descs.has(desc) && !/takk|404/.test(r)) problems.push(`${r}: samme description som ${descs.get(desc)}`); else descs.set(desc, r);
  if (!/<link rel="canonical" href="https:\/\/lienettutvikler\.no[^"]*"/.test(h)) problems.push(`${r}: mangler canonical`);
  if (!/<html lang="nb"/.test(h)) problems.push(`${r}: mangler lang`);
  for (const img of h.match(/<img\b[^>]*>/g) || []) {
    if (!/\balt(=|\s|>)/.test(img)) problems.push(`${r}: <img> uten alt`); // tom alt = dekorativt bilde
    if (!/\bwidth="/.test(img) || !/\bheight="/.test(img)) problems.push(`${r}: <img> uten width/height`);
  }
  for (const m of h.matchAll(/href="(\/[^"]*)"/g)) if (!exists(m[1]) && !m[1].startsWith('/_vercel')) problems.push(`${r}: død lenke ${m[1]}`);
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch { problems.push(`${r}: ugyldig JSON-LD`); }
  }
  // Ids som det lenkes til med #
  for (const m of h.matchAll(/href="(?:\/[a-z-]*)?#([a-z0-9-]+)"/g)) {
    const target = m[0].includes('/') ? m[0].match(/href="(\/[a-z-]*)#/)[1] : r;
    const tf = htmlFiles.find((x) => route(x) === target);
    if (tf && !fs.readFileSync(tf, 'utf8').includes(`id="${m[1]}"`)) problems.push(`${r}: anker #${m[1]} finnes ikke på ${target}`);
  }
}

// Søk i hele prosjektet (kildekode + dist) etter gamle priser og spor
const banned = [
  [/\b2[\s ]?000\s?kr|kr\s?2[\s ]?000\b/i, 'gammel pris 2 000'],
  [/\b(1[\s ]?500|2[\s ]?500|3[\s ]?500|5[\s ]?500)\s?kr\b(?!\/)/i, 'mulig gammel pris'],
  [/\b500\s?kr\/mnd|fra\s?500\s?kr/i, 'gammel vedlikeholdspris 500 kr'],
  [/Emilius/, 'feil navn «Emilius»'],
  [/gmail\.com/i, 'Gmail-adresse'],
  [/Idazza|Kozul/i, 'navn på annet selskap'],
  [/[A-Z]:\\|%20Lius|_D__/, 'lokal Windows-sti'],
  [/web3forms|access_key/i, 'gammel skjematjeneste'],
  [/fangst/i, 'fangst-skript'],
  [/C0392B|1A1A2E/i, 'gammel farge'],
  [/hjelper deg (finne|sette)/, 'skrivefeil (mangler «å»)'],
  [/[0-9]{2} ?% av (alle|besøkende|kunder)|7 av 10/i, 'påstand uten kilde'],
  [/lorem ipsum/i, 'lorem ipsum'],
  [/948 ?33 ?934|94833934/, 'feil telefonnummer'],
  [/Gemini|ChatGPT/i, 'AI-filnavn'],
];
const scanRoots = ['src', 'api', 'public', 'dist'];
const scan = [];
for (const root of scanRoots) (function walk(d) { if (!fs.existsSync(d)) return; for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (/\.(astro|ts|js|mjs|html|css|md|json|xml|txt|svg|webmanifest)$/.test(f)) scan.push(p); } })(root);
for (const f of scan) {
  const t = fs.readFileSync(f, 'utf8');
  for (const [re, label] of banned) {
    const m = t.match(re);
    if (m && !(label === 'mulig gammel pris' && /2[\s ]?500/.test(m[0]) && /tosprak|Tospråklig|2 500 kr|2500/.test(t))) problems.push(`${f}: ${label} («${m[0].trim()}»)`);
  }
}
// Filnavn i hele repoet
for (const f of [...files, ...scan]) if (/[A-Z]:\\|%20|Idazza|Gemini|ChatGPT| \(1\)/.test(path.basename(f))) problems.push(`Filnavn: ${f}`);

console.log(`Sjekket ${htmlFiles.length} sider og ${scan.length} filer.`);
console.log(problems.length ? problems.map((p) => '  ✗ ' + p).join('\n') : '  ✓ Ingen funn');
process.exitCode = problems.length ? 1 : 0;
