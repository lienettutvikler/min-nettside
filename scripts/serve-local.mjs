// Lokal server for ende-til-ende-test: serverer dist/ med rene URL-er og
// ruter POST /api/inquiry til serverfunksjonen.
//   EMAIL_DRY_RUN=1 node scripts/serve-local.mjs     (ingen e-post sendes)
//   RESEND_API_KEY=re_xxx node scripts/serve-local.mjs   (sender ekte e-post)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import handler from '../api/inquiry.js';

const root = path.resolve('dist');
const port = Number(process.env.PORT || 4322);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json', '.json': 'application/json', '.jpg': 'image/jpeg' };

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (url.pathname === '/api/inquiry') {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    try { req.body = JSON.parse(Buffer.concat(chunks).toString() || '{}'); } catch { req.body = {}; }
    return handler(req, res);
  }
  let p = decodeURIComponent(url.pathname);
  const candidates = p === '/' ? ['/index.html'] : [p, `${p}.html`, `${p}/index.html`];
  for (const c of candidates) {
    const f = path.join(root, c);
    if (f.startsWith(root) && fs.existsSync(f) && fs.statSync(f).isFile()) {
      const type = types[path.extname(f)] || 'application/octet-stream';
      // Brotli som på Vercel, for realistiske Lighthouse-målinger
      if (/text|javascript|svg|json|xml/.test(type) && /br/.test(req.headers['accept-encoding'] || '')) {
        res.writeHead(200, { 'Content-Type': type, 'Content-Encoding': 'br' });
        return fs.createReadStream(f).pipe(zlib.createBrotliCompress()).pipe(res);
      }
      res.writeHead(200, { 'Content-Type': type });
      return fs.createReadStream(f).pipe(res);
    }
  }
  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
  fs.createReadStream(path.join(root, '404.html')).pipe(res);
}).listen(port, () => console.log(`Lokal server: http://localhost:${port}`));
