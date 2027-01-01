// Duelo del bot contra cada bicho, con la aguja y las habilidades del momento en que aparece. Avisa si alguno no se puede vencer.
//   node scripts/bichos.mjs [semillas=3]
import { build } from 'esbuild';
import os from 'node:os';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
const AB = { hormiga: 'atk', cucarachita: 'atk', mosca: 'atk', saltarin: 'atk dash', caracol: 'atk dash', avispa: 'atk dash', babosa: 'atk dash', aranita: 'atk dash cling', ratero: 'atk dash cling', gorgojo: 'atk dash cling', tizon: 'atk dash cling' }, ALL = 'atk dash cling hook dj slam';
if (isMainThread) {
  await build({ entryPoints: ['src/sim-historia.ts'], bundle: true, format: 'esm', outfile: '.tmp/simb.mjs', logLevel: 'error' });
  const F = 'hormiga cucarachita mosca saltarin caracol avispa babosa aranita ratero gorgojo tizon alfiler boton murcielago pelusa jabon patito polillita soldadito cuerdita sombra engranaje ojo'.split(' '), S = +(process.argv[2] ?? 3), jobs = [], R = {}; for (const f of F) for (let s = 1; s <= S; s++) for (const h of [0, 1]) jobs.push({ f, s, h });
  await Promise.all(Array.from({ length: Math.round(os.cpus().length * 0.6) }, () => new Promise((ok, ko) => { const w = new Worker(new URL(import.meta.url)), nx = () => { const j = jobs.shift(); if (j) w.postMessage(j); else { w.terminate(); ok(); } }; w.on('message', r => { (R[r.f] ??= [[], []])[r.h].push(r); nx(); }); w.on('error', ko); nx(); })));
  const av = (l, k) => (l.reduce((a, x) => a + x[k], 0) / l.length).toFixed(1); let bad = 0; for (const f of F) { const [a, b] = R[f]; if (!a.some(x => x.win)) bad++; console.log(f.padEnd(12), `atento: gana ${a.filter(x => x.win).length}/${a.length} en ${av(a, 't')}s, golpes ${av(a, 'hits')}   distraído: gana ${b.filter(x => x.win).length}/${b.length} en ${av(b, 't')}s, golpes ${av(b, 'hits')}`); } if (bad) { console.error(`${bad} bichos sin vencer`); process.exit(1); }
} else {
  globalThis.document = { createElement: () => ({ getContext: () => new Proxy({}, { get: (_, k) => k === 'createImageData' ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }) : () => {}, set: () => true }) }) };
  const { Field, populate, fresh, noInput } = await import('../.tmp/simb.mjs');
  const wall = '#' + '.'.repeat(30) + '#', plat = '#......====..........====......#'; const map = ['#'.repeat(32), ...Array(8).fill(wall), plat, wall, '#....................f.........#', '#'.repeat(32), '#'.repeat(32)];
  const KEEP = new Set(['def', 'S', 'host', 'grid']), clone = (o, top = false) => { if (Array.isArray(o)) return o.map(x => clone(x)); if (o && typeof o === 'object') { const c = Object.create(Object.getPrototypeOf(o)); for (const k in o) if (Object.hasOwn(o, k)) c[k] = top && KEEP.has(k) || typeof o[k] === 'function' ? o[k] : clone(o[k]); return c; } return o; };
  const seg = () => { const r = Math.random, d = r(); return { n: 5 + (r() * 14 | 0), d: d < 0.42 ? 1 : d < 0.84 ? -1 : 0, jump: r() < 0.3, hold: r() < 0.8, atk: r() < 0.55, v: r() < 0.2 ? 'u' : r() < 0.35 ? 'd' : '', dash: r() < 0.12 }; }, plan = () => { const p = []; let n = 0; while (n < 50) { const s = seg(); p.push(s); n += s.n; } return p; };
  const at = (p, f) => { let k = 0; while (k < p.length && f >= p[k].n) f -= p[k++].n; const i = noInput(), s = p[k]; if (!s) return i; i.l = s.d < 0; i.r = s.d > 0; i.u = s.v === 'u'; i.d = s.v === 'd'; if (!f) { i.jump = s.jump; i.atk = s.atk; i.dash = s.dash; } i.jumpH = s.hold; return i; };
  const hp = w => w.foes.reduce((a, e) => a + Math.max(0, e.hp), 0), val = (w, h0, b0) => { const e = w.foes[0], p = w.p; return (b0 - hp(w)) * 6 + (p.hp - h0) * 22 - (e ? Math.hypot(p.x - e.x, p.y - e.y) * 0.012 : 0) + (w.foes.length ? 0 : 20); };
  parentPort.on('message', ({ f: k, s, h }) => {
    const S = fresh(), f = new Field({ id: 'duelo', biome: 'cocina', x: 99, y: 99, map, e: { f: k } }, S, undefined, undefined, undefined, true); populate(f); f.p.x = 70; f.p.y = 192; f.safe = { x: 70, y: 192 }; const ab = (AB[k] ?? ALL).split(' '); for (const a in f.p.ab) f.p.ab[a] = ab.includes(a); f.p.power = AB[k] ? 1 : 1.5; f.p.hp = f.p.maxHp = 40; let cur = plan(), o = 0, t = 0; const n = h ? 4 : 20, re = h ? 18 : 6;
    while (f.foes.length && t < 60 * 50) { if (t % re === 0) { let best = -1e9, bp = cur, bo = o; for (let q = 0; q < n; q++) { const p = q ? plan() : cur, z = q ? 0 : o, c = clone(f, true); for (let i = 0; i < 46; i++) c.update(at(p, z + i)); const v = val(c, f.p.hp, hp(f)); if (v > best) { best = v; bp = p; bo = z; } } cur = bp; o = bo; } f.update(at(cur, o++)); t++; }
    parentPort.postMessage({ f: k, h, win: !f.foes.length, t: t / 60, hits: 40 - f.p.hp });
  });
}
