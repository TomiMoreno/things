// Junta todo el juego:  node build.mjs [carpeta web]
//  - Pizza Cosmica.html: un solo archivo que se abre con doble clic.
//  - web/ (o la carpeta que pases): lo mismo más el manifiesto, los íconos y el service worker, para subir a un sitio e instalarlo como app.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.dirname(fileURLToPath(import.meta.url)), src = f => path.join(root, 'src', f), r = f => fs.readFileSync(src(f), 'utf8'), b64 = f => fs.readFileSync(src(f)).toString('base64');
let h = r('index.html'); const css = r('style.css').replace(/url\((fonts\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${b64(f)})`);
h = h.replace('<link rel="stylesheet" href="style.css">', () => `<style>\n${css}</style>`).replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>\n${r(f).replace(/<\/script/g, '<\\/script')}</script>`);
const web = path.resolve(process.argv[2] || path.join(root, 'web')), solo = path.join(root, 'Pizza Cosmica.html');
if (web !== root) { fs.writeFileSync(solo, h); console.log('Pizza Cosmica.html', (h.length / 1e6).toFixed(2) + ' MB'); }
fs.mkdirSync(web, { recursive: true }); for (const f of fs.readdirSync(src('web'))) fs.copyFileSync(src('web/' + f), path.join(web, f));
fs.writeFileSync(path.join(web, 'index.html'), h.replace('</title>', '</title>\n<link rel="manifest" href="manifest.webmanifest">\n<link rel="icon" href="icon-192.png">\n<link rel="apple-touch-icon" href="icon-192.png">')); console.log(path.join(web, 'index.html'));
