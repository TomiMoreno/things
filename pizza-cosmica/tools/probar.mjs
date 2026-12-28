// Pruebas rápidas de la lógica: node tools/probar.mjs
import { load } from './lib.mjs';
let bad = 0; const ok = (n, c, x = '') => { if (!c) bad++; console.log((c ? 'ok   ' : 'FALLA ') + n, x); };
const near = (a, b, t) => Math.abs(a / b - 1) < t, neu = () => load().Game, code = o => btoa(unescape(encodeURIComponent(JSON.stringify(o))));
const rich = G => { const S = G.S; S.b = [60, 50, 40, 30, 20, 10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; S.tot.hand = 50; S.run.earned = 1e12; S.up.s0 = 1; G.dirty(); };
const throws = f => { try { f(); return false; } catch (e) { return true; } };
{ const G = neu(); rich(G); G.S.money = 12345; const good = G.enc(), o = JSON.parse(atob(good));
  for (const [n, x] of [['vacío', { b: [], tot: {}, run: {} }], ['infinito', { ...o, b: o.b.map(() => 1e307), m: o.m.map(() => 8), mm: 1e300 }], ['sin plata', { ...o, money: null }]]) { let t = throws(() => G.dec(code(x))); ok('import ' + n, (t && G.S.money === 12345) || (n === 'infinito' && isFinite(G.income()))); }
  G.dec(code({ ...o, tot: { ...o.tot, spicyMax: 99 } })); ok('nivel picante acotado', G.S.tot.spicyMax <= 8); G.dec(good); ok('import bueno', G.S.money === 12345); }
{ const G = neu(); rich(G); const a = G.lump(300); G.T.buffs.push({ id: 'x', mult: 77, hand: 15, t: 9, dur: 9 }); G.spicyOn(1, true); ok('premio sin buffs', G.lump(300) === a && a <= G.baseIncome() * 301); }
{ const run = big => { const G = neu(); rich(G); G.S.tree.b3 = 1; G.S.tree.raiz = 1; G.dirty(); const h = G.S.tot.hand; if (big) G.tick(60, false); else for (let i = 0; i < 3600; i++) G.tick(1 / 60, false); return G.S.tot.hand - h; }; const a = run(true), b = run(false); ok('salto de 60 s = cuadro a cuadro', near(a, b, .1), a + ' vs ' + b); }
{ const G = neu(); rich(G); G.startEvent('critic'); G.T.event.t = .1; G.T.event.need = 1; for (let i = 0; i < 6; i++) G.click(); G.tick(3); ok('crítico vencido no se gana', G.S.stars === 0); }
{ const G = neu(); rich(G); G.startEvent('raid'); G.T.golden = { t: 10 }; G.tick(120, false); ok('evento y dorada vencen en segundo plano', !G.T.event && !G.T.golden); }
{ const G = neu(); rich(G); G.S.tickets = 1; const t = G.newTicket(); const c = G.enc(), m = G.S.money; G.dec(c); ok('raspadita pendiente se cobra', G.S.money > m && G.T.settled && !G.S.pend, G.T.settled); }
{ const G = neu(); rich(G); G.S.heat = 100; G.S.tree.c4 = 1; G.dirty(); G.tick(1); ok('c4 prende con ají lleno', !!G.T.spicy); }
{ const G = neu(); rich(G); G.T.streak = 20; G.wipe(); ok('borrar limpia racha', G.T.streak === 0 && G.S.money === 0); }
{ const X = load(), G = X.Game; for (const id of ['raiz', 'r2', 'r3', 'r4', 'r5']) { const a = G.D ? G.D.mTree : (G.compute(), G.D.mTree); G.S.tree[id] = 1; G.dirty(); const k = G.D.mTree / a, d = X.TREE.find(t => t.id === id).desc; ok('texto ' + id, d.includes('x' + k + '.'), d); } }
{ const X = load(), G = X.Game; rich(G); let e = null; G.on('evolve', q => { e = q; }); G.S.money = 1e30; G.S.run.earned = 1e30; for (let i = 1; i <= 8; i++) G.buyUp('h' + i); ok('evoluciona con mejoras de mano', G.form() === 8 && G.S.tot.form === 8 && e && e.first); G.S.set.look = 2; ok('vestuario fija la forma', G.form() === 2); G.S.set.look = 11; ok('no muestra formas sin desbloquear', G.form() === 8); G.S.set.look = -1; const c = G.enc(); G.wipe(); G.dec(c); ok('guarda la mejor forma', G.S.tot.form === 8); }
{ const G = neu(); rich(G); for (let i = 0; i < 4000; i++) G.tick(1); ok('historial acotado', G.S.hist.p.length <= 96 && G.S.hist.iv > 1, G.S.hist.p.length + ' puntos cada ' + G.S.hist.iv + ' s'); }
process.exit(bad ? 1 : 0);
