// Simula una partida entera con ascensiones:  node tools/sim.mjs [horas] [clics/seg] [ascender cuando mm x]
import { load, player } from './lib.mjs';
const X = load(), { Game, BUILDINGS, TREE, COSMIC, fmt, fmtTime } = X, H = +process.argv[2] || 10, cps = +process.argv[3] || 4, R = +process.argv[4] || 1.2;
Game.compute(); const P = player(X, cps), log = (...a) => console.log(fmtTime(P.t).padStart(8), ...a);
let asc = 0, bang = 0, types = 0, idle = 0, lastB = 0; const tree = TREE.slice().sort((a, b) => a.cost - b.cost);
Game.on('ending', () => log('*** PIZZA PRIMORDIAL ***'));
while (P.t < H * 3600) {
  P.step(); idle = Math.max(idle, P.t - P.last); if (P.t % 1 > .01) continue; const S = Game.S, ty = Game.D.types;
  if (ty > types && S.tot.asc < 1) { types = ty; log('  ', BUILDINGS[ty - 1].name.padEnd(20), 'ing/s', fmt(Game.income()).padEnd(8), 'mm+' + Game.mmGain()); }
  if (Game.ajiGain() >= Math.max(1, S.aji * .6) && P.t - bang > 1200) { log('=== BIG BANG aji+' + Game.ajiGain(), 'mm', fmt(S.mm)); Game.bigbang(); asc = bang = P.t; for (const k of COSMIC) if (Game.buyCosmic(k.id)) log('    ', k.name); }
  else if (Game.mmGain() >= Math.max(12, S.mm * R) && P.t - asc > 420) { log('ASC mm+' + fmt(Game.mmGain()), 'duró', fmtTime(P.t - asc), 'tipos', ty, 'ganado', S.run.earned.toExponential(1), 'espera máx', Math.round(idle) + 's'); idle = 0; Game.ascend(); asc = P.t; }
  for (const n of tree) Game.buyTree(n.id);
}
const S = Game.S; log('fin ganado', S.tot.earned.toExponential(2), 'mm', fmt(S.mm), 'árbol', Object.keys(S.tree).length + '/' + TREE.length, 'ají', S.aji, 'logros', Object.keys(S.ach).length, 'estrellas', S.stars, S.b.join());
