// the site as it is served live: the same files with the headers of vercel.json (its Content-Security-Policy above all, which the
// plain test server doesn't send). ROOT=<folder> PORT=8098 node tests/live/serve.js. The root can be a link that is moved to another
// version while this runs. upgrade-insecure-requests is left out: this server has no https
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = process.env.ROOT || path.join(__dirname, '..', '..'), PORT = +(process.env.PORT || 8098);
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.txt': 'text/plain; charset=utf-8' };
http.createServer((req, res) => {
  const conf = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8')); let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  for (const h of conf.headers || []) if (new RegExp('^' + h.source.replace(/\./g, '\\.').replace(/\(\\\.\*\)/g, '(.*)') + '$').test(p)) h.headers.forEach((x) => res.setHeader(x.key, x.value.replace(/;?\s*upgrade-insecure-requests/, '')));
  for (const r of conf.rewrites || []) if (new RegExp('^' + r.source.replace(/:\w+/g, '[^/]+') + '$').test(p)) p = r.destination;
  if (p === '/') p = '/index.html'; const f = path.join(ROOT, path.normalize(p)); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.statusCode = 404; return res.end('Not found'); }
  res.setHeader('Content-Type', TYPE[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(res);
}).listen(PORT);
