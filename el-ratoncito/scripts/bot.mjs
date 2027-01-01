// Bot de prueba: juega cada pelea simulando varios futuros y eligiendo el mejor.
// Comprueba que todos los jefes son vencibles y muestra qué ataques pegan más.
//   node scripts/bot.mjs [seeds=4] [futuros=24] [reaccion=6] [jefe]
//   node scripts/bot.mjs historia 4 24 6 [jefe]   con las habilidades y quesos que se tienen al llegar en el modo Historia
// Con pocos futuros y reacción lenta (ej. 12 4 20) imita a una persona y mide la dificultad.
import { build } from 'esbuild';
import os from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

if (isMainThread) {
  const H = process.argv[2] === 'historia'; if (H) process.argv.splice(2, 1);
  const [seeds = 4, n = 24, re = 6, only] = process.argv.slice(2).map(Number);
  await build({ entryPoints: ['src/sim.ts'], bundle: true, format: 'esm', outfile: '.tmp/sim.mjs' });
  const jobs = []; for (let b = 0; b < (H ? 11 : 10); b++) if (only === undefined || only === b) for (let s = 1; s <= seeds; s++) jobs.push({ b, s, n, re, H });
  const res = Array.from({ length: 11 }, () => []), W = Math.max(1, Math.min(jobs.length, os.cpus().length >> 1));
  await Promise.all(Array.from({ length: W }, () => new Promise((ok, ko) => {
    const w = new Worker(new URL(import.meta.url), { workerData: 1 }), nx = () => { const j = jobs.shift(); if (j) w.postMessage(j); else { w.terminate(); ok(); } };
    w.on('message', r => { res[r.b].push(r); nx(); }); w.on('error', ko); nx();
  })));
  let bad = 0;
  res.forEach((r, i) => { if (!r.length) return; const win = r.filter(x => x.win), by = {}; r.forEach(x => Object.entries(x.by).forEach(([k, v]) => { by[k] = (by[k] ?? 0) + v; })); if (!win.length && re <= 6) bad++;
    console.log(`${r[0].name.padEnd(13)} gana ${win.length}/${r.length}  tiempo ${(win.reduce((a, x) => a + x.time, 0) / (win.length || 1) / 60).toFixed(0)}s  golpes ${(r.reduce((a, x) => a + x.taken, 0) / r.length).toFixed(1)}  parries ${(r.reduce((a, x) => a + x.parries, 0) / r.length).toFixed(1)}  ${win.length < r.length ? `(le quedaba ${(r.filter(x => !x.win).reduce((a, x) => a + x.left, 0) / (r.length - win.length)).toFixed(0)}) ` : ''}${JSON.stringify(by)}`); });
  if (bad) { console.error('Hay jefes que el bot no pudo vencer'); process.exit(1); }
} else {
  const { World, BOSSES, NOCHE, noInput } = await import('../.tmp/sim.mjs');
  // habilidades, quesos y filo con los que se llega a cada jefe en la Historia
  const VIDA = Function('return ' + (await import('node:fs')).readFileSync('src/adv/adv.ts', 'utf8').match(/const VIDA[^=]*= ({.*?})/)[1])(); // la vida de cada jefe en la Historia
  const KIT = { cuca: ['atk', 5, 1], sapo: ['atk dash', 5, 1], arana: ['atk dash cling', 6, 1.3], rata: ['atk dash cling hook', 6, 1.3], tijeras: ['atk dash cling hook', 6, 1.3], buho: ['atk dash cling hook slam', 6, 1.6], reflejo: ['atk dash cling hook slam dj', 7, 1.6], polilla: ['atk dash cling hook slam dj', 7, 1.6], cucu: ['atk dash cling hook slam dj', 7, 1.6], gato: ['atk dash cling hook slam dj', 7, 1.9], noche: ['atk dash cling hook slam dj', 8, 1.9] };
  const clone = o => { if (Array.isArray(o)) return o.map(clone); if (o && typeof o === 'object') { const c = Object.create(Object.getPrototypeOf(o)); for (const k in o) if (Object.hasOwn(o, k)) c[k] = clone(o[k]); return c; } return o; };
  const seg = () => { const r = Math.random, d = r(); return { n: 5 + (r() * 14 | 0), d: d < 0.42 ? 1 : d < 0.84 ? -1 : 0, jump: r() < 0.35, hold: r() < 0.8, atk: r() < 0.55, v: r() < 0.25 ? 'u' : r() < 0.4 ? 'd' : '', dash: r() < 0.16, sp: r() < 0.06, heal: r() < 0.06 }; };
  const plan = () => { const p = []; let n = 0; while (n < 56) { const s = seg(); if (s.heal) s.n = 54; p.push(s); n += s.n; } return p; };
  const at = (p, f) => { let k = 0; while (k < p.length && f >= p[k].n) f -= p[k++].n; const i = noInput(), s = p[k]; if (!s) return i; if (s.heal) { i.heal = true; return i; } i.l = s.d < 0; i.r = s.d > 0; i.u = s.v === 'u'; i.d = s.v === 'd'; if (!f) { i.jump = s.jump; i.atk = s.atk; i.dash = s.dash; i.sp = s.sp; } i.jumpH = s.hold; return i; };
  const val = (w, hp0, b0) => { const p = w.p, b = w.boss; return (b0 - b.hp) * 1.2 + (p.hp - hp0) * 22 + p.soul * 0.03 - Math.abs(p.x - b.x) * 0.006 - (w.phase === 'lose' ? 100 : 0); };
  parentPort.on('message', ({ b, s, n, re, H }) => {
    const d = BOSSES[b] ?? NOCHE, w = new World(d.make(), d.arena, s * 7919, true); if (H) { const [a, hp, pw] = KIT[d.id]; for (const k in w.p.ab) w.p.ab[k] = a.split(' ').includes(k); w.p.maxHp = w.p.hp = hp; w.p.power = pw; w.boss.setHp(Math.round(w.boss.hp * (VIDA[d.id] ?? 1))); } const by = {}; let cur = plan(), f = 0, hits = 0, t = 0;
    while (w.phase !== 'win' && w.phase !== 'lose' && t < 60 * 260) {
      if (w.phase === 'fight' && t % re === 0) {
        let best = -1e9, bp = cur, bf = f; for (let k = 0; k < n; k++) { const p = k ? plan() : cur, o = k ? 0 : f, c = clone(w); for (let q = 0; q < 52 && c.phase === 'fight'; q++) c.update(at(p, o + q)); const v = val(c, w.p.hp, w.boss.hp); if (v > best) { best = v; bp = p; bf = o; } } cur = bp; f = bf;
      }
      const st = w.boss.state; w.update(at(cur, f++)); t++; if (w.taken > hits) { hits = w.taken; by[st] = (by[st] ?? 0) + 1; }
    }
    parentPort.postMessage({ b, name: d.name, win: w.phase === 'win', time: w.time, taken: w.taken, parries: w.parries, by, left: w.boss.hp });
  });
}
