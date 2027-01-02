// Juega la emboscada del hormiguero a golpes reales, muchas veces y entrando por los dos lados. Falla si las rejas quedan cerradas.
//   node scripts/emboscada.mjs [partidas=300]
import { build } from 'esbuild';
await build({ entryPoints: ['src/sim-historia.ts'], bundle: true, format: 'esm', outfile: '.tmp/sime.mjs', logLevel: 'error' });
globalThis.document = { createElement: () => ({ getContext: () => new Proxy({}, { get: (_, k) => k === 'createImageData' ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }) : () => {}, set: () => true }) }) };
const { Field, populate, fresh, noInput, ROOM, ROOMS } = await import('../.tmp/sime.mjs'), N = +(process.argv[2] ?? 300), T = 16, R = Math.random;
const cuartos = ROOMS.filter(r => Object.values(r.e ?? {}).some(v => v.startsWith('emboscada'))); let mal = 0;
for (const r of cuartos) { const ts = []; let fuera = 0;
  for (let s = 0; s < N; s++) {
    const f = new Field(ROOM[r.id], fresh(), undefined, undefined, undefined, true); populate(f); const o = f.objs.find(q => q.list), p = f.p, X = f.shut.map(q => q[0]), izq = Math.min(...X), der = Math.max(...X), lado = s & 1 ? 1 : -1;
    for (const a in p.ab) p.ab[a] = a === 'atk' || a === 'dash' || (s % 3 === 0); p.x = lado < 0 ? (izq - 1) * T : (der + 3) * T; p.y = o.y; p.hp = p.maxHp = 1e6; f.safe = { x: p.x, y: p.y }; let t = 0, c = null;
    const cerr = () => f.shut.some(([x, y]) => f.grid.at(x, y) === 'G');
    while (t < 60 * 150 && (o.wave < 0 || cerr())) {
      const i = noInput(), e = (o.mine ?? f.foes).filter(q => !q.dead && f.foes.includes(q)).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0], g = o.wave < 0 ? { x: o.x, y: o.y } : e;
      if (!c || t % 9 === 0) c = { loco: R() < 0.18, d: R() < 0.5 ? 1 : -1, jump: R() < 0.16, atk: R() < 0.8, dash: R() < 0.06 };
      const dx = g ? g.x - p.x : 0, d = c.loco || !g ? c.d : Math.sign(dx); if (Math.abs(dx) > 16 || c.loco) { i.l = d < 0; i.r = d > 0; } else if (g && p.face !== Math.sign(dx)) { i.l = dx < 0; i.r = dx > 0; }
      if (t % 9 === 0) { i.atk = c.atk && Math.abs(dx) < 40; i.jump = c.jump; i.dash = c.dash; } i.jumpH = c.jump; f.update(i); t++; if (p.hp < 1e5) p.hp = 1e6; if (f.exit) { f.exit = null; p.x = Math.max(6, Math.min(f.W - 6, p.x)); }
    }
    if (o.wave < 0 || cerr()) { mal++; if (mal < 6) console.log('TRABADA', { s, lado, wave: o.wave, wait: o.wait, p: [p.x / T, p.y / T], foes: f.foes.map(e => [e.constructor.name, +(e.x / T).toFixed(1), +(e.y / T).toFixed(1), e.hp, e.state]) }); } else { ts.push(t / 60); if (f.foes.length) fuera++; }
  }
  console.log(`${r.id}: se abre ${ts.length}/${N}, en ${(ts.reduce((a, b) => a + b, 0) / ts.length).toFixed(0)} s de media y ${Math.max(...ts).toFixed(0)} s como mucho; con bichos vivos afuera en ${fuera}`);
}
if (mal) process.exit(1);
