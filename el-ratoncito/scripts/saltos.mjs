// Busca teletransportes: simula cada jefe en sus tres fases y mide cuánto se mueve por paso mientras se lo ve.
//   node scripts/saltos.mjs [jefe]      falla si Noctúa se mueve más de 16 píxeles en un paso (las Tijeras y el Sapo se mueven rápido a propósito)
import { build } from 'esbuild';
await build({ entryPoints: ['src/sim.ts'], bundle: true, format: 'esm', outfile: '.tmp/saltos.mjs', logLevel: 'error' });
const { World, BOSSES, NOCHE, noInput } = await import('../.tmp/saltos.mjs'), only = process.argv[2]; let bad = 0;
for (const d of [...BOSSES, NOCHE]) { if (only && d.id !== only) continue; const M = {}; let quieto = 0;
  for (let s = 1; s <= 24; s++) { const w = new World(d.make(), d.arena, s * 7919, true), b = w.boss, st = 1 + s % 3; let i = noInput(), px, py, ps, seen = false, stuck = 0;
    for (let t = 0; t < 3600; t++) { if (t % 23 === 0) { i = noInput(); const r = (t * 7 + s * 13) % 10; i.l = r < 4; i.r = r > 5; i.jump = i.jumpH = r % 3 === 0; } else i.jump = false;
      w.p.hp = 9; w.p.inv = s % 2 ? 99 : w.p.inv; if (t === 200) b.hp = b.maxHp * (b.phases[st - 2] ?? 1); if (t === 200 && st > 1) b.pend = true; if (b.pend && b.stage >= st && t > 200) b.pend = false;
      if (t > 400 && t % 400 === s * 9) b.stagger(w); // se lo aturde en cualquier momento
      w.update(i); const v = !b.hid && !b.sky && b.y > -40 && (b.vis ?? 1) > 0.3; if (v && seen && w.phase === 'fight') { const k = ps + '>' + b.state, q = Math.hypot(b.x - px, b.y - py); if (q > 12 && q > (M[k]?.[0] ?? 0)) M[k] = [Math.round(q), (M[k]?.[1] ?? 0) + 1]; } stuck = ps === b.state && Math.hypot(b.x - px, b.y - py) < 0.01 ? stuck + 1 : 0; quieto = Math.max(quieto, stuck); seen = v; px = b.x; py = b.y; ps = b.state; } }
  const L = Object.entries(M).sort((a, b) => b[1][0] - a[1][0]); if (d.id === 'buho' && L.some(([, v]) => v[0] > 16)) bad = 1; console.log(d.id.padEnd(9), 'quieto', String(quieto).padStart(4), L.length ? L.slice(0, 8).map(([k, v]) => `${k}:${v[0]}px`).join('  ') : 'sin saltos'); }
process.exit(bad);
