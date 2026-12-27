#!/usr/bin/env node
// Minimal static server for the read-only Lab developer preview.
//
//   npm run lab:serve            # http://0.0.0.0:4173/
//   PORT=8080 npm run lab:serve
//
// Only apps/lab-explorer and docs are exposed. No API, auth, writes, learner
// data, .git, node_modules, work/ or raw corpora are served.
import {createServer} from 'node:http';
import {readFile, stat} from 'node:fs/promises';
import {extname, join, normalize, resolve, sep} from 'node:path';

const root = resolve(import.meta.dirname, '..');
const port = Number(process.env.PORT ?? 4173);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
};
const allowed = path =>
  path === '/apps/lab-explorer' ||
  path.startsWith('/apps/lab-explorer/') ||
  path === '/docs' ||
  path.startsWith('/docs/');

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, `http://${request.headers.host ?? 'localhost'}`);
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.writeHead(405, {'Allow': 'GET, HEAD', 'Content-Type': 'text/plain'});
      response.end('Read-only preview: GET/HEAD only');
      return;
    }
    if (url.pathname === '/' || url.pathname === '/apps/lab-explorer') {
      response.writeHead(302, {Location: '/apps/lab-explorer/'});
      response.end();
      return;
    }
    if (!allowed(url.pathname)) {
      response.writeHead(404, {'Content-Type': 'text/plain; charset=utf-8'});
      response.end('Not part of the Lab preview');
      return;
    }
    const relative = normalize(decodeURIComponent(url.pathname)).replace(/^([/\\])+/, '');
    const file = resolve(root, relative);
    const labRoot = resolve(root, 'apps/lab-explorer');
    const docsRoot = resolve(root, 'docs');
    if (!(file === labRoot || file.startsWith(labRoot + sep) || file === docsRoot || file.startsWith(docsRoot + sep))) {
      response.writeHead(403, {'Content-Type': 'text/plain; charset=utf-8'});
      response.end('Forbidden');
      return;
    }
    const info = await stat(file).catch(() => null);
    const target = info?.isDirectory() ? join(file, 'index.html') : file;
    const body = await readFile(target).catch(() => null);
    if (!body) {
      response.writeHead(404, {'Content-Type': 'text/plain; charset=utf-8'});
      response.end('Not found');
      return;
    }
    response.writeHead(200, {
      'Content-Type': types[extname(target).toLowerCase()] ?? 'application/octet-stream',
      'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Cache-Control': 'no-store',
    });
    if (request.method === 'HEAD') response.end();
    else response.end(body);
  } catch {
    response.writeHead(500, {'Content-Type': 'text/plain; charset=utf-8'});
    response.end('Preview error');
  }
});

server.listen(port, '0.0.0.0', () => {
  console.log(`Open Language Lab preview: http://0.0.0.0:${port}/`);
  console.log('Read-only: apps/lab-explorer and docs only. No auth, writes or learner data.');
});
