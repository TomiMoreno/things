// Genera src/js/balance.js: fija el minuto en que debería aparecer cada cosa en una primera partida y deduce los costos.
import fs from 'fs'; import { load, player } from './lib.mjs';
const X = load(false), { Game, BUILDINGS, RECIPES, UPGRADES } = X;
const tB = [0, .8, 2, 4.2, 7.5, 12, 18.5, 27, 38, 53, 74, 102, 140, 190, 250, 330];
const tR = [0, 1.4, 3.6, 6.5, 10.5, 16, 23, 33, 46, 64, 88, 120, 160, 210, 270, 350, 420, 500];
const tU = {
  h1: .3, h2: .9, h3: 2.4, h4: 5, h5: 9, h6: 13, h7: 21, h8: 40, h9: 78, h10: 150, h11: 290,
  s0: 1.7, s1: 9.5, s2: 29, s3: 80, s4: 175, g1: 5.5, g2: 20, g3: 62, g4: 165,
  m1: 3, m2: 6, m3: 10, m4: 15.5, m5: 24, m6: 35, m7: 50, m8: 70, m9: 105, m10: 155, m11: 240,
  y0: 4.6, y1: 8.4, y2: 14, y3: 20, y4: 36, y5: 48, y6: 84, y7: 158, y8: 345,
};
const nice = v => +v.toPrecision(2);
BUILDINGS.forEach((b, i) => { if (i) { b.cost = Infinity; b.pps = 0; } }); RECIPES.forEach((r, i) => { if (i) r.cost = Infinity; });
const recost = () => { for (const u of UPGRADES) if (u.kind === 'edif') u.cost = BUILDINGS[u.b].cost * X.TIER_COST[u.tier]; };
for (const u of UPGRADES) if (u.kind !== 'edif') u.cost = Infinity; recost(); Game.compute();
let seed = 7; Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const P = player(X, 4), done = new Set(), marks = []; let avg = 7;
const K = +process.argv[2] || 60, F = +process.argv[3] || .07, W = m => 20 + K * Math.pow(m, .5);
while (P.t < 53.5 * 60) {
  P.step(); const m = P.t / 60, D = Game.D;
  if (P.t % 5 < .01) {
    const S = Game.S; const inc = S.run.earned - (P.e0 || 0); P.e0 = S.run.earned; avg = avg * .85 + inc / 5 * .15;
    const now = Math.max(Math.min(avg, Game.baseIncome() * 3 + 40), Game.baseIncome());
    tB.forEach((t, i) => { if (i && !done.has('b' + i) && m >= t && S.b[i - 1]) { done.add('b' + i); BUILDINGS[i].cost = nice(now * W(m)); BUILDINGS[i].pps = nice(Math.max(Math.max(F * now / D.price, D.pps * F) / D.glob, BUILDINGS[i - 1].pps * 4)); recost(); D && Game.compute(); marks.push([i, m, S.run.earned, now]); } });
    tR.forEach((t, i) => { if (i && !done.has('r' + i) && m >= t && S.recipes.length === i) { done.add('r' + i); RECIPES[i].cost = nice(now * W(m) * 1.6); } });
    for (const id in tU) if (!done.has(id) && m >= tU[id]) { done.add(id); UPGRADES.find(u => u.id === id).cost = nice(now * W(m) * (id[0] === 'h' ? 1 : 1.3)); }
  }
}
for (const [i, m, e, n] of marks) console.log(BUILDINGS[i].name.padEnd(20), m.toFixed(1).padStart(6), 'min  costo', BUILDINGS[i].cost.toExponential(1), ' pps', BUILDINGS[i].pps.toExponential(1), ' ganado', e.toExponential(2), ' ing', n.toExponential(2));
console.log('fin', Game.S.run.earned.toExponential(2), Game.S.b.join(), Game.S.m.join());
// Desde el País en adelante: cada negocio cuesta RC veces más y rinde RC/WALL, así que hace falta ascender para llegar.
const WALL = +process.argv[4] || 60, RC = [3e3, 5e3, 8e3, 1.2e4, 2e4, 3e4];
for (let i = 10; i < 16; i++) { BUILDINGS[i].cost = nice(BUILDINGS[i - 1].cost * RC[i - 10]); BUILDINGS[i].pps = nice(BUILDINGS[i - 1].pps * RC[i - 10] / WALL); }
const at = m => { let i = 0; while (i < 14 && tB[i + 1] < m) i++; const f = (m - tB[i]) / (tB[i + 1] - tB[i]); return BUILDINGS[i].cost * Math.pow(BUILDINGS[i + 1].cost / BUILDINGS[i].cost, f); };
tR.forEach((t, i) => { if (t > 53) RECIPES[i].cost = nice(at(t) * 1.6); });
const u = {}; for (const id in tU) u[id] = tU[id] > 53 ? nice(at(tU[id]) * 1.3) : UPGRADES.find(q => q.id === id).cost;
const B = { b: BUILDINGS.map(b => b.cost), p: BUILDINGS.map(b => b.pps), r: [...RECIPES.slice(0, 18).map(r => r.cost), +(process.argv[5] || 1e66)], u };
console.log(JSON.stringify(B.b)); if (JSON.stringify(B).includes('null')) throw new Error('faltan costos');
fs.writeFileSync(process.env.OUT || new URL('../src/js/balance.js', import.meta.url), '// GENERADO por tools/calibrar.mjs. No editar a mano.\napplyBalance(' + JSON.stringify(B) + ');\n');
