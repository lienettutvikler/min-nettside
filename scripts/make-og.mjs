// Lager Open Graph-/Twitter-bilder (1200×630) i samme stil som nettsiden.
// Kjør: node scripts/make-og.mjs
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { packages, kr } from '../src/data/pricing.js';

const pages = [
  { slug: 'forside', eyebrow: 'Webdesign · Hof, Vestfold', title: 'Nettsider som får bedriften din til å se like god ut <em>som den er.</em>' },
  { slug: 'tjenester', eyebrow: 'Tjenester', title: 'Ny nettside, redesign, lokal SEO <em>og drift.</em>' },
  { slug: 'priser', eyebrow: 'Priser eks. mva', title: `Tre pakker. <em>Fast pris.</em><br><span class="sub">Fra ${packages.map((p) => kr(p.price)).join(' · ')}</span>` },
  { slug: 'arbeid', eyebrow: 'Arbeid', title: 'Nettsider jeg har <em>laget.</em>' },
  { slug: 'arbeid-clean-carz', eyebrow: 'Case · Bilpleie', title: 'Clean Carz: <em>ny nettside med booking.</em>' },
  { slug: 'arbeid-handverker', eyebrow: 'Case · Bygg og anlegg', title: 'Konsept for <em>håndverkere.</em>' },
  { slug: 'om', eyebrow: 'Om', title: 'Hei, jeg er <em>Emilian.</em><br><span class="sub">Du snakker direkte med den som bygger siden.</span>' },
  { slug: 'kontakt', eyebrow: 'Kontakt', title: 'La oss snakke om <em>nettsiden din.</em><br><span class="sub">921 35 516 · emilian@lienettutvikler.no</span>' },
  { slug: 'start', eyebrow: 'Start prosjekt', title: 'Se estimert pris på <em>to minutter.</em>' },
];

const font = (f) => `data:font/woff2;base64,${fs.readFileSync(path.join('public/fonts', f)).toString('base64')}`;
const logo = '<img src="data:image/png;base64,' + fs.readFileSync('public/logo-dark.png').toString('base64') + '" style="height:60px;width:auto" alt="">';

const html = (p) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:IS;src:url(${font('instrument-serif-400.woff2')})}
@font-face{font-family:IS;font-style:italic;src:url(${font('instrument-serif-400-italic.woff2')})}
@font-face{font-family:G;font-weight:100 900;src:url(${font('geist-variable.woff2')})}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#0B0B0C;color:#F5F5F4;font-family:G;position:relative;overflow:hidden;padding:72px 80px;display:flex;flex-direction:column;justify-content:space-between}
body::before{content:'';position:absolute;top:-320px;right:-200px;width:900px;height:900px;background:radial-gradient(closest-side,rgba(255,61,61,.16),rgba(255,61,61,.04) 55%,transparent)}
.top,.bottom{position:relative;display:flex;justify-content:space-between;align-items:center}
.eyebrow{display:flex;align-items:center;gap:16px;font-size:22px;color:#A3A3A1}
.eyebrow::before{content:'';width:40px;height:1px;background:#FF3D3D}
h1{position:relative;font-family:IS;font-weight:400;font-size:76px;line-height:1.02;letter-spacing:-.02em;max-width:980px}
h1 em{color:#FF3D3D}
.sub{display:block;font-family:G;font-size:26px;letter-spacing:0;color:#A3A3A1;margin-top:26px;line-height:1.3}
.url{font-size:22px;color:#A3A3A1}
.line{position:absolute;left:80px;right:80px;bottom:150px;height:1px;background:rgba(255,255,255,.08)}
</style></head><body>
<div class="top">${logo}<span class="eyebrow">${p.eyebrow}</span></div>
<h1>${p.title}</h1>
<div class="bottom"><span class="url">lienettutvikler.no</span><span class="url">Premium nettsider for norske bedrifter</span></div>
</body></html>`;

fs.mkdirSync('public/og', { recursive: true });
const b = await chromium.launch({ channel: 'chrome' });
const page = await b.newPage({ viewport: { width: 1200, height: 630 } });
for (const p of pages) {
  await page.setContent(html(p), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `public/og/${p.slug}.png` });
}
await b.close();
console.log(`Laget ${pages.length} OG-bilder i public/og/`);
