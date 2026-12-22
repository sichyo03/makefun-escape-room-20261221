// Local play server: `node serve.ts` serves game/ on http://localhost:8080.
// Development convenience only; the game itself is plain static files.
import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('./game', import.meta.url)));
const port = Number(process.argv[2]) || 8080;
const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

createServer((req, res) => {
  const path = normalize(join(root, decodeURIComponent((req.url || '/').split('?')[0])));
  let file = path;
  try { if (statSync(file).isDirectory()) file = join(file, 'index.html'); } catch { /* 404 below */ }
  if (!file.startsWith(root + sep) && file !== join(root, 'index.html')) {
    res.writeHead(403).end('outside game/');
    return;
  }
  try {
    const stat = statSync(file);
    res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream', 'content-length': stat.size });
    createReadStream(file).pipe(res);
  } catch {
    res.writeHead(404).end('not found');
  }
}).listen(port, () => console.log(`GLASSHOUSE KEY at http://localhost:${port}`));
