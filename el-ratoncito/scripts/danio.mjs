// Láminas de control: cada jefe con sus cinco estados de daño y los retratos de los diálogos. Deja .tmp/danio-*.png y .tmp/caras.png
import { chromium } from 'playwright-core'; import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
fs.mkdirSync('.tmp', { recursive: true });
const br = await chromium.launch({ channel: 'chrome' }), p = await br.newPage({ viewport: { width: 1152, height: 648 } }), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto(pathToFileURL(path.resolve('index.html')).href); await p.waitForTimeout(300);
const save = async (name, url) => fs.writeFileSync(`.tmp/${name}.png`, Buffer.from(url.split(',')[1], 'base64'));
await save('caras', await p.evaluate(() => {
  ratoncito.manual(true); ratoncito.step(); const cv = document.getElementById('game'), N = ['Abuela Hebra', 'Tito Carretel', 'Filo', 'Doña Pelusa', 'Nuez', 'Chispa', 'Rufián', 'Bartolo', 'El Ratoncito'];
  N.forEach((n, i) => { ratoncito.cara(n, 6 + (i % 7) * 54, 6 + (i / 7 | 0) * 54, 100, false); }); ratoncito.cara('El Ratoncito', 114, 60, 100, true); N.slice(0, 7).forEach((n, i) => ratoncito.cara(n, 6 + i * 54, 130, i & 1 ? 1 : 185, true)); ratoncito.paint(); return cv.toDataURL();
}));
for (let i = 0; i < 11; i++) await save('danio-' + i, await p.evaluate(i => {
  const cv = document.getElementById('game'), out = document.createElement('canvas'), W = 192, H = 130, K = 2; out.width = W * 3 * K; out.height = H * 2 * K; const c = out.getContext('2d'); c.imageSmoothingEnabled = false;
  for (let n = 0; n < 6; n++) {
    let w; if (i < 10) { ratoncito.go(i, q => { q.phase = 'fight'; q.boss.start(q); q.p.inv = 9999; }); w = ratoncito.world(); } else { ratoncito.noche('idle', n > 3 ? 3 : n > 1 ? 2 : 1); w = ratoncito.adv.field(); }
    const b = w.boss, lv = Math.min(n, 4); let r = 1; while (r > 0.02) { b.hp = b.maxHp * r; if (b.wear >= lv) break; r -= 0.01; }
    if (n === 5 && i < 10) { b.set('stun'); b.t = 20; if (b.y < 100 && i !== 9 && i !== 7) b.y = 184 - (i === 1 ? 15 : i === 5 ? 21 : 0); } b.ai = () => {}; b.pend = false; if (i !== 7 && i !== 9 && i !== 10) b.x = 250; if (i === 1 && n < 5) b.y = 90; if (i === 5 && n < 5) b.y = 90; w.p.x = 200; for (let k = 0; k < 24; k++) ratoncito.step(); ratoncito.paint();
    const k = cv.width / 384, big = i === 9 || i === 10, s = big ? 1 : 1.5, sw = W * 2 / s, sh = H * 2 / s, sx = Math.max(0, Math.min(384 - sw, big || i === 7 ? 192 - sw / 2 : b.x - w.cam - sw / 2)), sy = big || i === 7 ? 0 : Math.max(0, Math.min(216 - sh, (i === 1 || i === 5) && n < 5 ? 20 : 60));
    if (big) c.drawImage(cv, 0, 0, 384 * k, 216 * k, (n % 3) * W * K, (n / 3 | 0) * H * K, W * K, 216 * W / 384 * K); else c.drawImage(cv, sx * k, sy * k, sw * k, sh * k, (n % 3) * W * K, (n / 3 | 0) * H * K, W * K, H * K);
  } return out.toDataURL();
}, i));
await br.close(); console.log(errs.length ? errs : 'láminas listas');
