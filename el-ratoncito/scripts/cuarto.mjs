// Capturas del modo Historia sin tocar index.html. Cada uso compila aparte, así varios pueden correr a la vez.
//   node scripts/cuarto.mjs <salida> room=<id> [x=px y=px] [ab=atk,dash] [cam=x,y] [w=pasos] [size=1152x648]
//   node scripts/cuarto.mjs <salida> file=<cuarto.json> ...        un RoomDef suelto, para probar
//   node scripts/cuarto.mjs <salida> foe=<clase> t=10,40,80       el bicho en un cuarto de prueba, en varios momentos
//   node scripts/cuarto.mjs <salida> panel=<id> t=0,120,400        un cuadro de cinemática
//   node scripts/cuarto.mjs <salida> noche=<estado> stage=2 t=30   el jefe final en un estado
// Guarda .tmp/<salida>*.png
import * as esbuild from 'esbuild';
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const [name, ...rest] = process.argv.slice(2), o = Object.fromEntries(rest.map(a => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
fs.mkdirSync('.tmp', { recursive: true });
const r = await esbuild.build({ entryPoints: ['src/main.ts'], bundle: true, write: false, format: 'iife', target: 'es2022', charset: 'utf8' });
const html = fs.readFileSync('src/index.html', 'utf8').replace('/*__GAME__*/', () => r.outputFiles[0].text.replace(/<\/script/g, '<\\/script')).replace('__ORQUESTA__', '');
const [W, H] = (o.size ?? '1152x648').split('x').map(Number), br = await chromium.launch({ channel: 'chrome' }), pg = await br.newPage({ viewport: { width: W, height: H } }), errs = [];
pg.on('pageerror', e => errs.push(e.stack ?? e.message)); pg.on('console', m => ['error', 'warning'].includes(m.type()) && errs.push(m.text()));
await pg.route('http://juego.local/', q => q.fulfill({ contentType: 'text/html; charset=utf-8', body: html })); await pg.goto('http://juego.local/'); await pg.waitForTimeout(150);
const shot = s => pg.screenshot({ path: `.tmp/${name}${s}.png` }), ts = (o.t ?? '30').split(',').map(Number), ab = o.ab?.split(',');
const steps = n => pg.evaluate(n => { for (let i = 0; i < n; i++) ratoncito.step(); ratoncito.paint(); }, n);
await pg.evaluate(() => ratoncito.manual(true));
if (o.panel) { let t = 0; for (const q of ts) { await pg.evaluate(([id, q]) => ratoncito.panel(id, q), [o.panel, q]); await shot(ts.length > 1 ? '-' + q : ''); t = q; } void t; }
else if (o.noche) { await pg.evaluate(([s, st]) => ratoncito.noche(s, st), [o.noche, +(o.stage ?? 1)]); let t = 0; for (const q of ts) { await steps(q - t); t = q; await shot(ts.length > 1 ? '-' + q : ''); } }
else {
  const wall = '#'.padEnd(23, '.') + '#', lab = { id: 'lab', biome: o.biome ?? 'cocina', x: 90, y: 90, map: ['#'.repeat(24), ...Array(6).fill(wall), '#......===.............#', ...Array(3).fill(wall), '#...............f......#', '#'.repeat(24), '#'.repeat(24)], e: { f: o.foe ?? 'hormiga' } };
  const def = o.file ? JSON.parse(fs.readFileSync(o.file, 'utf8')) : o.room ? null : lab;
  await pg.evaluate(([def, id, ab, x, y, cam]) => { const d = def ?? ratoncito.adv.rooms.find(r => r.id === id), f = ratoncito.test(d, ab ?? undefined); if (x) { f.p.x = +x; f.p.y = +(y ?? 176); } else if (!id) { f.p.x = 90; f.p.y = 192; } if (!id && !def.e?.keep) f.p.inv = 9999; f.follow(true); if (cam) { const [a, b] = cam.split(',').map(Number); f.camTo = () => ({ x: a, y: b }); f.follow(true); } }, [def, o.room, ab, o.x, o.y, o.cam]);
  let t = 0; for (const q of ts) { await steps(q - t); t = q; await shot(ts.length > 1 ? '-' + q : ''); }
}
console.log(errs.length ? 'ERRORES\n' + errs.join('\n') : 'sin errores'); await br.close();
