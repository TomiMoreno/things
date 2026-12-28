// Junta todo en un solo archivo que se abre con doble clic:  node build.mjs
import fs from 'fs';
const r = f => fs.readFileSync(new URL('src/' + f, import.meta.url), 'utf8'), b64 = f => fs.readFileSync(new URL('src/' + f, import.meta.url)).toString('base64');
let h = r('index.html'); const css = r('style.css').replace(/url\((fonts\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${b64(f)})`);
h = h.replace('<link rel="stylesheet" href="style.css">', () => `<style>\n${css}</style>`).replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>\n${r(f).replace(/<\/script/g, '<\\/script')}</script>`);
fs.writeFileSync(new URL('index.html', import.meta.url), h); console.log('index.html', (h.length / 1e6).toFixed(2) + ' MB');
