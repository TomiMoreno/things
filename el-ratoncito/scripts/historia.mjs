// Recorre el modo Historia en Chrome con teclado real y pasos controlados: intro, aguja, charla, cama, parches, tienda, mapa,
//   node scripts/historia.mjs [base | jefes | jefes1 | jefes2 | final]  (jefes1 y jefes2 se pueden correr a la vez)
// tren, muerte y bolsa, los once jefes con sus premios, cinemáticas, final y guardado. Deja capturas en .tmp/h-*.png
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const br = await chromium.launch({ channel: 'chrome' }), pg = await br.newPage({ viewport: { width: 1152, height: 648 } }), errs = [];
pg.on('pageerror', e => errs.push(e.stack ?? e.message)); pg.on('console', m => ['error', 'warning'].includes(m.type()) && errs.push(m.text()));
await pg.goto(pathToFileURL(path.resolve('index.html')).href); await pg.waitForTimeout(300);
const ev = (f, a) => pg.evaluate(f, a), step = n => ev(n => { for (let i = 0; i < n; i++) ratoncito.step(); ratoncito.paint(); }, n), shot = n => pg.screenshot({ path: `.tmp/h-${n}.png` });
const key = async (k, n = 4) => { await pg.keyboard.down(k); await step(2); await pg.keyboard.up(k); await step(n); }, hold = async (ks, n) => { for (const k of ks) await pg.keyboard.down(k); await step(n); for (const k of ks) await pg.keyboard.up(k); await step(1); };
const ui = () => ev(() => ratoncito.adv.ui()), S = () => ev(() => ratoncito.adv.save()), P = () => ev(() => { const f = ratoncito.adv.field(), p = f.p; return { x: p.x, y: p.y, hp: p.hp, max: p.maxHp, room: f.def.id, use: f.use?.id, roam: f.roam, phase: f.phase, ground: p.ground, sit: p.sit }; });
let s; const seen = []; /** Pasa textos, premios y cinemáticas hasta volver al juego. */
const pass = async (tag = '', max = 160) => { for (let i = 0; i < max; i++) { const u = await ui(); if (u === 'play' || u === 'shop' || u === 'credits' || u === 'bed') { await step(26); const v = await ui(); if (v === u) return u; continue; } if (tag && !seen.includes(tag + u)) { seen.push(tag + u); await step(u === 'got' ? 50 : 70); await shot(tag + '-' + u); } else await step(u === 'got' ? 45 : 14); await key('Enter', 2); } throw new Error('No terminan los textos: ' + tag); };
const walk = async (dir, until, max = 900) => { const k = dir > 0 ? 'ArrowRight' : 'ArrowLeft'; await pg.keyboard.down(k); for (let i = 0; i < max; i += 4) { await step(4); if (await ev(until)) break; } await pg.keyboard.up(k); await step(2); assert.ok(await ev(until), 'no llega caminando: ' + until); };
const go = async (id, o) => { await ev(([id, o]) => ratoncito.adv.goRoom(id, o), [id, o]); await step(30); };
await ev(() => { ratoncito.manual(true); localStorage.clear(); }); await step(30); await shot('titulo');
const parte = process.argv[2] ?? 'todo'; // base | jefes | final
if (parte === 'todo' || parte === 'base') {
// --- arranque
await key('Enter', 40); assert.equal(await ev(() => ratoncito.mode()), 'slots'); await shot('partidas'); await key('Enter', 40); assert.equal(await ui(), 'cine', 'arranca la intro'); await step(160); await shot('intro'); await pass(); assert.equal((await P()).room, 'casita'); await shot('casita');
// --- charla y aguja, caminando de verdad
await walk(-1, () => ratoncito.adv.field().use?.id?.includes('npc')); await key('ArrowUp', 20); assert.equal(await ui(), 'talk', 'habla Hebra'); await step(60); await shot('charla'); await pass();
await walk(-1, () => ratoncito.adv.field().def.id === 'pueblo'); await step(40); await shot('pueblo'); await pass(); await walk(-1, () => ratoncito.adv.field().def.id === 'alfiletero', 2400); await step(30);
await ev(() => { const f = ratoncito.adv.field(), o = f.objs.find(q => q.id.includes('.ab')); f.p.x = o.x; f.p.y = o.y; }); await step(6); await key('ArrowUp', 12); assert.equal(await ui(), 'mini', 'la aguja tiene su escena'); await step(200); assert.equal(await ui(), 'got', 'la escena termina sola y aparece el cartel'); await pass('aguja'); assert.deepEqual((await S()).ab, ['atk']);
// --- pila de botones
await ev(() => { const f = ratoncito.adv.field(), o = f.objs.find(q => q.id.includes('.pila')); f.p.x = o.x + 20; f.p.y = o.y; f.p.face = -1; }); for (let i = 0; i < 3; i++) await key('x', 22); await hold(['ArrowLeft'], 30); await step(60); assert.ok((await S()).btn > 0, 'junta botones');
// --- cama: guarda y se reanuda
await go('casita', { edge: 'l' }); await ev(() => { const f = ratoncito.adv.field(), o = f.objs.find(q => q.id.includes('.cama')); f.p.x = o.x; f.p.y = o.y; }); await step(4); await key('ArrowUp', 10); assert.equal(await ui(), 'bed'); await shot('cama'); await pg.reload(); await pg.waitForTimeout(300); await ev(() => ratoncito.manual(true)); await step(30); await key('Enter', 40); await shot('partidas2'); await key('Enter', 50); assert.equal(await ui(), 'bed', 'retoma sentado en la cama'); assert.deepEqual((await S()).ab, ['atk'], 'persiste la aguja'); await key('Enter', 10); assert.equal((await P()).sit, false);
// --- tienda, parches, mapa, tren, pausa
await ev(() => { const s = ratoncito.adv.save(); s.btn = 400; }); await go('pueblo', { edge: 'l' }); const at = async k => { await ev(k => { const f = ratoncito.adv.field(), o = f.objs.find(q => q.id.includes(k) || q.a[0] === k); f.p.x = o.x; f.p.y = o.y; f.p.vy = 0; f.follow(true); }, k); await step(4); await key('ArrowUp', 12); };
await at('tito'); await pass('tito'); assert.equal(await ui(), 'shop'); await shot('tienda'); await key('Enter', 12); await pass('compra'); assert.ok((await S()).patch.includes('iman'), 'compra el imán'); assert.equal((await S()).btn, 340); await key('Escape', 6); await pass();
await at('cama'); await key('ArrowDown'); await key('Enter', 8); assert.equal(await ui(), 'bag'); for (let i = 0; i < 10; i++) await key('ArrowRight', 1); await key('Enter', 4); await shot('parches'); assert.deepEqual((await S()).worn, ['iman'], 'cose el parche'); await key('Escape', 4); await key('Escape', 8); assert.equal(await ui(), 'play');
await ev(() => { const s = ratoncito.adv.save(); s.seen = ratoncito.adv.rooms.map(r => r.id); s.fl['tren.jardin1'] = 1; }); await key('Tab', 12); assert.equal(await ui(), 'map'); await shot('mapa'); await key('Escape', 8); await key('Escape', 8); assert.equal(await ui(), 'pause'); await shot('pausa'); await key('Escape', 8);
await at('tren'); assert.equal(await ui(), 'train'); await shot('tren'); const to = await ev(() => ratoncito.adv.rooms.filter(r => ratoncito.adv.save().fl['tren.' + r.id]).findIndex(r => r.id === 'jardin1')); await ev(() => 0); for (let i = 0; i < to; i++) await key('ArrowDown'); await key('Enter', 50); assert.equal((await P()).room, 'jardin1', 'el tren lleva al jardín'); await shot('jardin');
// --- muerte y bolsa
await ev(() => { const f = ratoncito.adv.field(); f.p.hp = 1; f.p.inv = 0; f.p.x = 400; f.hurt(1, 380); }); await step(140); await shot('muerte'); await step(60); assert.equal((await P()).room, 'pueblo', 'despierta en la última cama'); s = await S(); assert.equal(s.btn, 0); assert.equal(s.bag.n, 340); await key('Enter', 10);
await go('jardin1', { edge: 'r' }); await ev(() => { const f = ratoncito.adv.field(), b = ratoncito.adv.save().bag; f.foes = []; f.p.x = b.x; f.p.y = b.y; }); await step(40); s = await S(); assert.equal(s.btn, 340, 'recupera la bolsa'); assert.equal(s.bag, null);
// --- emboscada: se abre al vencer a los suyos, aunque afuera queden bichos vivos, y también si uno de los suyos se escapa
for (const caso of ['afuera', 'escapa']) {
  await ev(() => { for (const k in ratoncito.adv.save().fl) if (k.includes('hormiguero')) delete ratoncito.adv.save().fl[k]; }); await go('hormiguero', { edge: 'r' });
  await ev(() => { const f = ratoncito.adv.field(), o = f.objs.find(q => q.list); f.p.x = o.x; f.p.y = o.y; f.p.vy = 0; f.p.inv = 1e6; f.afuera = [...f.foes]; }); await step(20);
  const reja = () => ev(() => { const f = ratoncito.adv.field(); return f.shut.every(([x, y]) => f.grid.at(x, y) === 'G'); }); assert.ok(await reja(), 'se cierran las rejas'); assert.ok(await ev(() => ratoncito.adv.field().afuera.length) > 0, 'hay bichos afuera');
  for (let i = 0; i < 12 && await reja(); i++) { await step(60); await ev(c => { const f = ratoncito.adv.field(); f.p.hp = f.p.maxHp; for (const e of f.foes) if (!f.afuera.includes(e)) { if (c === 'escapa' && !f.fugado) { f.fugado = e; e.x = 20 * 16; e.y = 60; } else if (e !== f.fugado || (e.x > 43 * 16 && e.x < 57 * 16)) e.die(f); } }, caso); }
  assert.ok(!await reja(), `emboscada (${caso}): se abren las rejas`); assert.ok(await ev(() => ratoncito.adv.field().afuera.some(e => !e.dead)), 'los de afuera siguen vivos'); await pass();
}
} else await ev(() => { ratoncito.begin(0); });
// --- jefes en orden
if (parte === 'base') { assert.deepEqual([...new Set(errs)], []); console.log('base: todo bien'); await br.close(); process.exit(0); }
if (parte !== 'todo') { await pass(); await ev(() => ratoncito.adv.save().ab.push('atk')); }
const want = { cuca: 'dash', sapo: 'cling', arana: 'hook', rata: '', tijeras: 'slam', buho: 'dj', reflejo: '', polilla: 'brasa', cucu: '', gato: '', noche: '' };
for (const b of Object.keys(want)) {
  if (parte === 'jefes1' && b === 'buho') break; if (parte === 'jefes2' && ['cuca', 'sapo', 'arana', 'rata', 'tijeras'].includes(b)) { await ev(b => { const s = ratoncito.adv.save(); s.fl['boss.' + b] = 1; s.fl['pieza.cuerda'] = 1; for (const k of ['dash', 'cling', 'hook', 'slam']) if (!s.ab.includes(k)) s.ab.push(k); }, b); continue; }
  if (parte === 'final' && !['gato', 'noche'].includes(b)) { await ev(b => { const s = ratoncito.adv.save(); s.fl['boss.' + b] = 1; for (const k of ['cuerda', 'minutero', 'horaria']) s.fl['pieza.' + k] = 1; }, b); continue; }
  if (b === 'cucu') { await go('pasillo1', { x: 232, y: 416 }); await step(6); await key('ArrowUp', 12); await pass('reloj'); await step(40); assert.equal((await P()).room, 'b_cucu', 'el reloj abre al Cucú'); } else if (b === 'noche') { await go('pasillo1', { x: 232, y: 416 }); await step(6); await key('ArrowUp', 12); await pass('reloj2'); await step(40); assert.equal((await P()).room, 'reloj1', 'se entra al reloj'); await shot('reloj'); await go('b_noche', { edge: 'r' }); }
  else await go('b_' + b, { edge: await ev(b => ratoncito.adv.rooms.find(r => r.id === 'b_' + b).exits.includes('l') ? 'l' : 'r', b) });
  const d = (await P()).x < 100 ? 1 : -1; await hold([d > 0 ? 'ArrowRight' : 'ArrowLeft'], 50); for (let i = 0; i < 30 && (await P()).phase !== 'fight'; i++) { await step(20); if (await ui() === 'talk') { await step(50); await shot('a-' + b); await pass(b); } } let q = await P(); assert.ok(!q.roam && q.phase === 'fight', b + ': empieza la pelea ' + JSON.stringify(q) + await ui()); await ev(() => { ratoncito.adv.field().p.inv = 9999; }); await step(160); await shot('j-' + b);
  for (let i = 0; i < 90 && (await P()).phase === 'fight'; i++) { await ev(() => { const w = ratoncito.adv.field(); w.p.inv = 9999; w.boss.hp = Math.min(w.boss.hp, 1); w.boss.paw?.forEach(q => { q.s = 'floor'; q.t = 0; q.y = 184; }); const h = w.boss.hurt()[0]; if (h) w.add('needle', h.x + h.w / 2, h.y + h.h / 2, 0, 0, { hw: 20, hh: 20, brk: false, floor: 'pass' }); }); await step(12); }
  assert.equal((await P()).phase, 'win', b + ' cae'); for (let i = 0; i < 60 && !(await P()).roam && !['got', 'cine', 'mini'].includes(await ui()); i++) { await step(10); if (await ui() === 'talk') { await step(50); await shot('z-' + b); await pass(); } } await step(10); if (b === 'noche') { console.log(JSON.stringify(await P()), await ui(), await ev(() => ratoncito.adv.field().pt), JSON.stringify((await S()).fl['boss.noche'])); assert.equal(await pass(b), 'credits', 'termina en los créditos'); await step(300); await shot('creditos'); await step(1500); await shot('creditos2'); await key('Enter', 60); await pass(); break; } await pass(b + '2'); s = await S(); assert.ok(s.fl['boss.' + b], b + ' queda vencido'); if (want[b]) assert.ok(s.ab.includes(want[b]), 'premio de ' + b);
  q = await P(); assert.ok(q.roam && q.phase === 'fight', b + ': vuelve el modo libre'); await walk(-d, new Function(`return ratoncito.adv.field().def.id !== 'b_${b}'`), 1600); await step(30);
}
if (parte === 'jefes1') { assert.deepEqual([...new Set(errs)], []); console.log('jefes1: todo bien'); await br.close(); process.exit(0); }
s = await S(); assert.ok(s.fl.fin, 'queda marcada como terminada'); assert.equal((await P()).room, 'pueblo'); assert.ok(['cuerda', 'minutero', 'horaria'].every(k => s.fl['pieza.' + k])); await shot('despues');
console.log('partida terminada; habilidades', s.ab.join(','), 'textos vistos', seen.length); assert.deepEqual([...new Set(errs)], []); console.log('historia: todo bien'); await br.close();
