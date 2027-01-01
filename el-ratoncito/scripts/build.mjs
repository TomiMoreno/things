// Empaqueta src/ en un único index.html que se abre con doble clic.
import * as esbuild from 'esbuild';
import fs from 'node:fs';
import http from 'node:http';

async function build() {
  const r = await esbuild.build({
    entryPoints: ['src/main.ts'], bundle: true, write: false, format: 'iife', target: 'es2022', charset: 'utf8',
  });
  const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
  const html = fs.readFileSync('src/index.html', 'utf8').replace('/*__GAME__*/', () => js)
    .replace('__ORQUESTA__', () => fs.readFileSync('assets/orquesta.bin').toString('base64'));
  fs.writeFileSync('index.html', html);
  return html;
}

if (process.argv.includes('--serve')) {
  http.createServer(async (_q, s) => {
    try {
      const html = await build();
      s.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }).end(html);
    } catch (e) { s.writeHead(500, { 'content-type': 'text/plain' }).end(String(e)); }
  }).listen(5180, '127.0.0.1', () => console.log('El Ratoncito en http://localhost:5180 (recargá para ver los cambios)'));
} else {
  const html = await build();
  console.log(`index.html  ${(html.length / 1024).toFixed(0)} KB`);
}
