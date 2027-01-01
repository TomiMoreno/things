// Capturas de control: node scripts/shots.mjs [nombre...]
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
fs.mkdirSync('.tmp', { recursive: true });
const br = await chromium.launch({ channel: 'chrome' });
const pg = await br.newPage({ viewport: { width: 768, height: 432 } });
const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => m.type() === 'error' && errs.push(m.text()));
await pg.goto(pathToFileURL(path.resolve('index.html')).href);
const want = process.argv.slice(2), shot = async n => pg.screenshot({ path: `.tmp/${n}.png` });
const S = {
  title: async () => { await pg.waitForTimeout(400); await shot('title'); },
  help: async () => { await pg.evaluate(() => ratoncito.enter('help')); await pg.waitForTimeout(200); await shot('help'); },
  map: async () => { await pg.evaluate(() => { ratoncito.save.done = ['cuca', 'arana', 'sapo', 'rata', 'tijeras', 'buho', 'reflejo', 'cucu']; ratoncito.enter('map'); ratoncito.room(8); }); await pg.waitForTimeout(300); await shot('map'); },
  end: async () => { await pg.evaluate(() => ratoncito.enter('end')); await pg.waitForTimeout(300); await shot('end'); },
};
const ST = { 0: ['tellRun'], 1: ['tela'], 2: ['caida', 'tellBub'], 3: ['tellLunge'], 4: ['idle', 'tellRun', '2cruz', '2lluvia', '2discos', 'stun'], 5: ['ojos'], 6: ['idle', 'cut', '2espejo', 'guard'], 7: ['idle', 'canto', 'clavado', 'paro', '2doce', '3rebota'], 8: ['embestida', 'picada', 'polillas', 'capa', '2pilares', 'globo', 'stun'], 9: ['bolas', '2rally', 'tellClap', 'cola', '3garras', '3pelos'] };
const WAIT = { tela: 700, polillas: 900, cruz: 500, lluvia: 700, discos: 800, espejo: 550, canto: 800, paro: 800, doce: 900, capa: 800, pilares: 1000, globo: 1500, bolas: 1200, rally: 500, cola: 900, garras: 880, pelos: 1100, ojos: 500 };
for (const i in ST) for (const s0 of ST[i]) S[`b${i}-${s0}`] = async () => {
  const st = /^\d/.test(s0) ? +s0[0] : 1, s = s0.replace(/^\d/, '');
  await pg.evaluate(([i, s, st]) => ratoncito.go(i, w => { w.phase = 'fight'; w.p.hp = 4; w.p.soul = 70; w.p.x = 130; w.p.inv = i > 3 ? 0 : 999; const b = w.boss; b.start(w); b.x = i === 9 || i === 7 ? 192 : 250; if (i === 4 && st > 1) b.onChange(w); if (i === 7 && st === 3) { b.loose = true; b.drop = 84; b.by = 100; b.vx = -3; } if (i === 7 && s === 'clavado') { b.bx = 250; b.by = 170; } if (i === 8) { b.vis = 1; b.next = s; if (s === 'picada' || s === 'globo' || s === 'pilares') b.y = 100; } b.stage = st; b.n = 3; b.face = -1; if (s === 'caida') { b.y = 60; b.vy = 1; } if (s === 'ojos') { w.dark = w.darkTo = 1; b.hid = 1; } b.set(s); if (s === 'rally') { b.cur = 1; b.rally = 1; w.add('ball', 280, 173, -3, 0, { hw: 10, hh: 10, ref: true, brk: false, floor: 'pass' }); } w.cam = w.camGoal(); }), [+i, s, st]);
  await pg.waitForTimeout(WAIT[s] ?? 350); await shot(`b${i}-${s0}`);
};
for (const k in S) if (!want.length || want.some(v => k.startsWith(v))) await S[k]();
if (errs.length) console.log('ERRORES', errs); else console.log('sin errores');
await br.close();
