// Lager alle logofiler fra src/assets/brand/logo-original.png (hvit bakgrunn).
// - logo-light.png: originalfarger, transparent bakgrunn (til lyse flater)
// - logo-dark.png:  svart blir hvitt, rødt beholdes (til mørke flater)
// - mark-*.png / favicon / app-ikoner: kun symbolet
// Kjør: node scripts/make-logo.mjs
import sharp from 'sharp';
import fs from 'node:fs';

const SRC = 'src/assets/brand/logo-original.png';
const OUT_ASSETS = 'src/assets/brand';
const EMAIL_BG = { r: 0x0b, g: 0x0b, b: 0x0c };

const { data, info } = await sharp(SRC).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;

// «Colour to alpha» mot hvit: hvit blir transparent, farger beholdes uten hvit glorie.
function toAlpha(invertNeutrals) {
  const out = Buffer.alloc(W * H * 4);
  for (let i = 0, j = 0; i < data.length; i += 3, j += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const a = 1 - Math.min(r, g, b) / 255;
    if (a < 0.04) continue; // ren bakgrunn
    let fr = (r - (1 - a) * 255) / a, fg = (g - (1 - a) * 255) / a, fb = (b - (1 - a) * 255) / a;
    if (invertNeutrals) {
      // Nøytrale (svarte/grå) piksler blir hvite; mettet rødt beholdes.
      const sat = Math.max(fr, fg, fb) - Math.min(fr, fg, fb);
      const t = Math.min(1, sat / 90);
      const inv = 245 - (0.299 * fr + 0.587 * fg + 0.114 * fb) * 0.05;
      fr = t * fr + (1 - t) * inv; fg = t * fg + (1 - t) * inv; fb = t * fb + (1 - t) * inv;
    }
    out[j] = Math.round(Math.max(0, Math.min(255, fr)));
    out[j + 1] = Math.round(Math.max(0, Math.min(255, fg)));
    out[j + 2] = Math.round(Math.max(0, Math.min(255, fb)));
    // Løft nesten-dekkende piksler til helt dekkende: fjerner støy fra originalbildet.
    out[j + 3] = Math.round(Math.min(1, a / 0.82) * 255);
  }
  return out;
}

// Finn utsnitt: hele logoen, og symbolet (første blokk før et tomt kolonnegap).
const light = toAlpha(false);
const colHas = (x) => { for (let y = 0; y < H; y++) if (light[(y * W + x) * 4 + 3] > 20) return true; return false; };
const rowHasIn = (y, x0, x1) => { for (let x = x0; x <= x1; x++) if (light[(y * W + x) * 4 + 3] > 20) return true; return false; };
let x0 = 0; while (!colHas(x0)) x0++;
let x1 = W - 1; while (!colHas(x1)) x1--;
let y0 = 0; while (!rowHasIn(y0, x0, x1)) y0++;
let y1 = H - 1; while (!rowHasIn(y1, x0, x1)) y1--;
let mx1 = x0; let gap = 0;
for (let x = x0; x <= x1; x++) { if (colHas(x)) { mx1 = x; gap = 0; } else if (++gap > 12) break; }
let my0 = y0; while (!rowHasIn(my0, x0, mx1)) my0++;
let my1 = y1; while (!rowHasIn(my1, x0, mx1)) my1--;

const full = { left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };
const mark = { left: x0, top: my0, width: mx1 - x0 + 1, height: my1 - my0 + 1 };
const raw = (buf) => sharp(buf, { raw: { width: W, height: H, channels: 4 } });
const dark = toAlpha(true);

await raw(light).extract(full).png({ compressionLevel: 9 }).toFile(`${OUT_ASSETS}/logo-light.png`);
await raw(dark).extract(full).png({ compressionLevel: 9 }).toFile(`${OUT_ASSETS}/logo-dark.png`);
const markLight = await raw(light).extract(mark).png().toBuffer();

// Ikoner: symbolet på hvit, avrundet flate.
async function icon(size, file, pad = 0.14, radius = 0.22) {
  const inner = Math.round(size * (1 - pad * 2));
  const m = await sharp(markLight).resize(inner, inner, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer();
  const rr = Math.round(size * radius);
  const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="100%" height="100%" rx="${rr}" fill="#ffffff"/></svg>`);
  await sharp(bg).composite([{ input: m, gravity: 'center' }]).png({ compressionLevel: 9 }).toFile(file);
}
await icon(32, 'public/favicon-32.png', 0.08, 0.18);
await icon(48, 'public/favicon-48.png', 0.08, 0.18);
// favicon.ico (Google og eldre klienter ser etter denne): ICO-container med PNG-er på 48 og 32 px
{
  const pngs = [fs.readFileSync('public/favicon-48.png'), fs.readFileSync('public/favicon-32.png')];
  const sizes = [48, 32];
  const head = Buffer.alloc(6 + 16 * pngs.length);
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(pngs.length, 4);
  let offset = head.length;
  pngs.forEach((p, i) => {
    const o = 6 + 16 * i;
    head.writeUInt8(sizes[i], o); head.writeUInt8(sizes[i], o + 1);
    head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6);
    head.writeUInt32LE(p.length, o + 8); head.writeUInt32LE(offset, o + 12);
    offset += p.length;
  });
  fs.writeFileSync('public/favicon.ico', Buffer.concat([head, ...pngs]));
}
await icon(180, 'public/apple-touch-icon.png', 0.14, 0);
await icon(192, 'public/icon-192.png');
await icon(512, 'public/icon-512.png');

// E-post: mørk versjon flatet ut på e-postens mørke topp, 2x oppløsning for 168px bredde.
const emailW = 336;
await raw(dark).extract(full).resize({ width: emailW }).flatten({ background: EMAIL_BG }).png({ compressionLevel: 9 }).toFile('public/logo-email.png');
const em = await sharp('public/logo-email.png').metadata();

// OG-bilder bruker den mørke versjonen.
await raw(dark).extract(full).resize({ height: 120 }).png().toFile('public/logo-dark.png');

console.log('logo', full, 'symbol', mark, 'e-post', em.width + 'x' + em.height);
for (const f of ['public/favicon.svg', 'public/logo.svg', 'public/logo-dark.svg', 'public/monogram.svg']) if (fs.existsSync(f)) fs.rmSync(f);
