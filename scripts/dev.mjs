import { spawn } from 'node:child_process';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';

const flagIndex = process.argv.indexOf('--dir');
const sourceDirectory = flagIndex >= 0 ? process.argv[flagIndex + 1] : 'dist';
const port = Number(process.env.PORT ?? 4321);

const build = spawn(process.execPath, [resolve(import.meta.dirname, 'build.mjs')], { stdio: 'inherit' });
await new Promise((resolvePromise, reject) => {
  build.once('error', reject);
  build.once('exit', (code) => code === 0 ? resolvePromise() : reject(new Error(`Build terminou com código ${code}`)));
});

const root = resolve(import.meta.dirname, '..', sourceDirectory);
const mimeTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.xml': 'application/xml; charset=utf-8',
};

createServer(async (request, response) => {
  const requestPath = decodeURIComponent(new URL(request.url, `http://${request.headers.host}`).pathname);
  const relativePath = requestPath === '/' ? 'index.html' : requestPath.replace(/^\/+/, '');
  const filePath = normalize(join(root, relativePath));

  if (!filePath.startsWith(root)) {
    response.writeHead(403).end('Forbidden');
    return;
  }

  try {
    if (!(await stat(filePath)).isFile()) throw new Error('Not a file');
    response.writeHead(200, { 'Content-Type': mimeTypes[extname(filePath)] ?? 'application/octet-stream' });
    createReadStream(filePath).pipe(response);
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found');
  }
}).listen(port, () => {
  console.log(`Mar e Sol disponível em http://localhost:${port}`);
});
