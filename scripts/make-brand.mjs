// Lager logo (ordmerke + monogram) og favicon-sett med tekst konvertert til paths.
// Kjør: node scripts/make-brand.mjs
import fs from 'node:fs';
import opentype from 'opentype.js';
import { chromium } from 'playwright';

const loadFont = (f) => { const b = fs.readFileSync(f); return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };

const serif = loadFont('node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff');
const sans = loadFont('node_modules/@fontsource/geist/files/geist-latin-500-normal.woff');

const TEXT = '#F4F1EA';
const MUTED = '#A19D94';
const ACCENT = '#C9A86A';
const BG = '#0B0B0C';

function pathOf(font, text, x, y, size, letterSpacing = 0) {
  const p = font.getPath(text, x, y, size, { letterSpacing });
  return { d: p.toPathData(2), bbox: p.getBoundingBox(), adv: font.getAdvanceWidth(text, size, { letterSpacing }) };
}

// --- Ordmerke: «Lie» i serif + «Nettutvikler» i sans ---
function wordmark(textColor, subColor) {
  const lie = pathOf(serif, 'Lie', 0, 40, 48, -0.01);
  const dotR = 3.2;
  const dotX = lie.adv + 4;
  const gap = 12;
  const net = pathOf(sans, 'Nettutvikler', dotX + dotR + gap, 40, 19, 0.02);
  const width = Math.ceil(dotX + dotR + gap + net.adv + 2);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} 52" width="${width}" height="52" role="img" aria-label="Lie Nettutvikler"><title>Lie Nettutvikler</title><path fill="${textColor}" d="${lie.d}"/><circle cx="${dotX.toFixed(2)}" cy="37" r="${dotR}" fill="${ACCENT}"/><path fill="${subColor}" d="${net.d}"/></svg>`;
}

// --- Monogram: serif «L» med punktum i aksentfarge («L.») på mørk flate ---
function monogram(size = 64, radius = 14, bg = BG) {
  const fontSize = size * 1.0;
  const b = serif.getPath('L', 0, 0, fontSize).getBoundingBox();
  const dotR = size * 0.07;
  const w = b.x2 - b.x1 + dotR * 3.2;
  const h = b.y2 - b.y1;
  const x = (size - w) / 2 - b.x1;
  const y = (size - h) / 2 - b.y1;
  const d = serif.getPath('L', x, y, fontSize).toPathData(2);
  const cx = x + b.x2 + dotR * 1.7;
  const cy = y - dotR * 1.0;
  const rect = bg ? `<rect width="${size}" height="${size}" rx="${radius}" fill="${bg}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">${rect}<path fill="${TEXT}" d="${d}"/><circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${dotR.toFixed(2)}" fill="${ACCENT}"/></svg>`;
}

fs.mkdirSync('public/og', { recursive: true });
fs.writeFileSync('public/logo.svg', wordmark(TEXT, MUTED));
fs.writeFileSync('public/logo-dark.svg', wordmark(BG, '#5c5850'));
fs.writeFileSync('public/favicon.svg', monogram(64, 14));
fs.writeFileSync('public/monogram.svg', monogram(64, 0, null));

// PNG-varianter
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();
async function png(svg, size, file, pad = 0, bg = 'transparent') {
  await page.setViewportSize({ width: size, height: size });
  const inner = size - pad * 2;
  await page.setContent(`<html><body style="margin:0;background:${bg};display:grid;place-items:center;width:${size}px;height:${size}px">${svg.replace(/width="\d+" height="\d+"/, `width="${inner}" height="${inner}"`)}</body></html>`);
  await page.screenshot({ path: file, omitBackground: bg === 'transparent' });
}
await png(monogram(64, 14), 32, 'public/favicon-32.png');
await png(monogram(64, 0), 180, 'public/apple-touch-icon.png', 0);
await png(monogram(64, 0), 192, 'public/icon-192.png');
await png(monogram(64, 0), 512, 'public/icon-512.png');
// Logo til e-post (PNG fordi mange e-postklienter ikke viser SVG)
await page.setViewportSize({ width: 600, height: 120 });
await page.setContent(`<html><body style="margin:0;background:transparent">${wordmark(TEXT, MUTED).replace(/width="(\d+)" height="52"/, (m, w) => `width="${w * 2}" height="104"`)}</body></html>`);
const el = await page.$('svg');
await el.screenshot({ path: 'public/logo-email.png', omitBackground: true });
await browser.close();
console.log('Brand-filer laget.');
