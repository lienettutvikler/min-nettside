// Felles prisdata. Brukes både av nettsiden (via site.ts) og av
// serverfunksjonen api/inquiry.js, som regner ut prisen på nytt selv.
// Alle priser er eks. mva.

/** @type {{id:'start'|'bedrift'|'premium',name:string,price:number,pages:string,delivery:string,lead:string,featured?:boolean,features:string[],includes:string[]}[]} */
export const packages = [
  {
    id: 'start',
    name: 'Start',
    price: 6900,
    pages: '1 side',
    delivery: 'ca. 1 uke',
    lead: 'En tydelig landingsside for deg som trenger å være på nett raskt og ordentlig.',
    features: ['Landingsside (1 side)', 'Mobiltilpasset', 'Kontaktskjema', 'Grunnleggende SEO', 'Google Maps', 'Levering ca. 1 uke'],
    includes: [],
  },
  {
    id: 'bedrift',
    name: 'Bedrift',
    price: 12900,
    pages: 'Opptil 5 sider',
    delivery: '1–2 uker',
    lead: 'En komplett nettside for bedriften som vil bli funnet lokalt og fremstå solid.',
    featured: true,
    features: ['Opptil 5 sider', 'Alt i Start', 'Lokal SEO-oppsett', 'Google-bedriftsprofil', 'Animasjoner', 'Galleri', 'Hjelp med tekst', 'Levering 1–2 uker'],
    includes: [],
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 19900,
    pages: 'Opptil 10 sider',
    delivery: '2–3 uker',
    lead: 'Skreddersydd design og ekstra funksjoner for deg som vil skille deg tydelig ut.',
    features: ['Opptil 10 sider', 'Skreddersydd design', 'Alt i Bedrift', 'Bookingsystem eller avansert funksjon', 'Tospråklig (NO/EN)', 'Logodesign', 'Prioritert support', 'Levering 2–3 uker'],
    includes: ['booking', 'tosprak', 'logo'], // tillegg som allerede er inkludert
  },
];

/** @type {{id:string,name:string,price:number,unit?:string,perUnit?:boolean}[]} */
export const addons = [
  { id: 'side', name: 'Ekstra side', price: 900, unit: 'per side', perUnit: true },
  { id: 'logo', name: 'Logodesign', price: 1900 },
  { id: 'booking', name: 'Bookingsystem', price: 1900 },
  { id: 'tosprak', name: 'Tospråklig nettside (NO/EN)', price: 2500 },
  { id: 'epost', name: 'Oppsett av firma-e-post', price: 900 },
  { id: 'tekst', name: 'Tekstforfatting', price: 600, unit: 'per side', perUnit: true },
];

export const care = [
  { id: 'basis', name: 'Basis', price: 490, features: ['Hosting', 'Sikkerhetsoppdateringer og overvåking', 'Små endringer ved behov'] },
  { id: 'pluss', name: 'Pluss', price: 990, features: ['Alt i Basis', 'Innholdsoppdateringer', 'Månedlig rapport'] },
];

export const kr = (n) => n.toLocaleString('nb-NO').replace(/ | /g, ' ') + ' kr';

/**
 * Regner ut estimat fra valgt pakke, tillegg og drift. Ugyldige verdier ignoreres.
 * @param {string} packageId
 * @param {{id:string,qty?:number}[]} chosen
 * @param {string} [careId]
 */
export function estimate(packageId, chosen = [], careId = '') {
  const pkg = packages.find((p) => p.id === packageId);
  if (!pkg) return null;
  const seen = new Set();
  const lines = [];
  for (const c of Array.isArray(chosen) ? chosen : []) {
    const a = addons.find((x) => x.id === c?.id);
    if (!a || seen.has(a.id) || pkg.includes.includes(a.id)) continue;
    seen.add(a.id);
    const qty = a.perUnit ? Math.min(20, Math.max(1, Math.floor(Number(c.qty) || 1))) : 1;
    lines.push({ id: a.id, name: a.name, qty, perUnit: !!a.perUnit, unitPrice: a.price, sum: a.price * qty });
  }
  const careObj = care.find((c) => c.id === careId) || null;
  const total = pkg.price + lines.reduce((s, l) => s + l.sum, 0);
  const included = addons.filter((a) => pkg.includes.includes(a.id)).map((a) => a.name);
  return { pkg, lines, included, care: careObj, total };
}
