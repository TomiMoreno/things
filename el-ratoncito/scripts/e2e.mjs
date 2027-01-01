// Recorre el juego con teclado real y verifica cada pantalla y el guardado.
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const br = await chromium.launch({ channel: 'chrome' });
const pg = await br.newPage({ viewport: { width: 1280, height: 720 } });
const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => m.type() === 'error' && errs.push(m.text()));
const url = pathToFileURL(path.resolve('index.html')).href; await pg.goto(url);
const mode = () => pg.evaluate(() => ratoncito.mode()), key = async (k, ms = 50) => { await pg.keyboard.press(k, { delay: ms }); await pg.waitForTimeout(60); };
const until = async (f, a, m) => { await pg.waitForFunction(f, a, { timeout: 12000 }).catch(() => { throw new Error('No llegó a: ' + m); }); await pg.waitForTimeout(350); };
const at = m => until(m => ratoncito.mode() === m, m, m), phase = p => until(p => ratoncito.world().phase === p, p, p);
const W = f => pg.evaluate(f);
await pg.waitForTimeout(400); assert.equal(await mode(), 'title');
await key('Enter'); await at('help'); await key('Enter'); await at('map'); await key('ArrowRight'); await key('Enter'); await pg.waitForTimeout(500); assert.equal(await mode(), 'map', 'el cuarto 2 está cerrado');
await key('ArrowLeft'); await key('Enter'); await at('fight'); await phase('fight');
// movimiento, salto, doble salto, dash
await W(() => { const w = ratoncito.world(); w.p.inv = 9999; w.boss.ai = () => {}; w.boss.x = 400; w.p.x = 60; });
await pg.keyboard.down('ArrowRight'); await pg.waitForTimeout(300); await pg.keyboard.up('ArrowRight'); assert.ok(await W(() => ratoncito.world().p.x) > 80, 'camina');
let y = 184; await pg.keyboard.down('z'); for (let i = 0; i < 14; i++) { await pg.waitForTimeout(25); y = Math.min(y, await W(() => ratoncito.world().p.y)); } await pg.keyboard.up('z'); await pg.keyboard.down('z'); for (let i = 0; i < 14; i++) { await pg.waitForTimeout(25); y = Math.min(y, await W(() => ratoncito.world().p.y)); } await pg.keyboard.up('z'); assert.ok(y < 137 /* un salto simple llega a 140 */, 'doble salto llega alto: ' + y);
await pg.waitForTimeout(700); const x0 = await W(() => ratoncito.world().p.x); await key('c'); await pg.waitForTimeout(250); assert.ok(await W(() => ratoncito.world().p.x) - x0 > 45, 'dash');
// pogo sobre el jefe
await W(() => { const w = ratoncito.world(); w.p.x = w.boss.x; w.p.y = w.boss.y - 60; w.p.vy = 0; w.p.ground = false; w.p.dj = false; }); await pg.keyboard.down('ArrowDown'); let po = false; for (let i = 0; i < 25 && !po; i++) { await pg.keyboard.press('x'); await pg.waitForTimeout(20); po = await W(() => ratoncito.world().p.vy < -2 && ratoncito.world().p.dj); } await pg.keyboard.up('ArrowDown'); assert.ok(po, 'pogo devuelve el doble salto');
// curación y especial
await W(() => { const p = ratoncito.world().p; p.x = 100; p.y = 184; p.vy = 0; p.hp = 2; p.soul = 99; }); await until(() => ratoncito.world().p.ground, 0, 'pisa el suelo'); await pg.keyboard.down('f'); await pg.waitForTimeout(1050); await pg.keyboard.up('f'); assert.equal(await W(() => ratoncito.world().p.hp), 3, 'cura'); const h0 = await W(() => { const w = ratoncito.world(); w.boss.x = w.p.x + 90 * w.p.face; return w.boss.hp; }); await key('v'); await pg.waitForTimeout(500); assert.equal(h0 - await W(() => ratoncito.world().boss.hp), 3, 'aguja lanzada');
// pausa
await key('Escape'); const f0 = await W(() => ratoncito.world().time); await pg.waitForTimeout(250); assert.equal(await W(() => ratoncito.world().time), f0, 'pausa'); await key('Enter'); await pg.waitForTimeout(200); assert.ok(await W(() => ratoncito.world().time) > f0, 'sigue');
// derrota, reintento, victoria
await W(() => { const w = ratoncito.world(); w.p.inv = 0; w.add('crumb', w.p.x, w.p.y - 8, 0, 0, { dmg: 9 }); }); await phase('lose'); await pg.waitForTimeout(1300); await pg.screenshot({ path: '.tmp/lose.png' }); await key('Enter'); await until(() => ratoncito.world().phase === 'intro', 0, 'reintento'); await pg.waitForTimeout(900); await pg.screenshot({ path: '.tmp/intro.png' });
const win = async () => { await phase('fight'); await W(() => { const w = ratoncito.world(); w.boss.hp = 1; w.p.inv = 999; w.boss.paw?.forEach(q => { q.s = 'floor'; q.t = 0; q.y = 184; }); const h = w.boss.hurt()[0]; w.add('needle', h.x + h.w / 2, h.y + h.h / 2, 0, 0, { hw: 20, hh: 20, brk: false, floor: 'pass' }); }); await phase('win'); await until(() => ratoncito.world().pt > 200, 0, 'panel'); };
await win(); await pg.screenshot({ path: '.tmp/win.png' }); await key('Enter'); await at('map'); assert.deepEqual(await W(() => ratoncito.save.done), ['cuca']);
await pg.reload(); await pg.waitForTimeout(300); assert.deepEqual(await W(() => ratoncito.save.done), ['cuca'], 'el progreso persiste');
await W(() => localStorage.setItem('ratoncito', JSON.stringify({ won: 6, best: { gato: 5000 }, deaths: 3, rush: 99, seen: true, sfx: true, mus: true }))); await pg.reload(); await pg.waitForTimeout(300); assert.deepEqual(await W(() => [ratoncito.save.done.length, ratoncito.save.best.gato, ratoncito.save.seen]), [6, 5000, true], 'migra el guardado de seis jefes');
// parry: devolver un ovillo
await W(() => ratoncito.go(-1)); await pg.waitForTimeout(500); await W(() => { const w = ratoncito.world(); w.add('ball', w.p.x + 34, 172, -0.5, 0, { hw: 7, hh: 7, ref: true, brk: false, floor: 'pass' }); }); const c0 = await W(() => ratoncito.world().boss.hp); await key('x'); await pg.waitForTimeout(900); assert.equal(await W(() => ratoncito.world().parries), 1, 'parry'); assert.ok(await W(() => ratoncito.world().boss.hp) < c0, 'el ovillo devuelto pega');
await W(() => { ratoncito.save.done = ['cuca', 'arana', 'sapo', 'rata', 'tijeras', 'buho', 'reflejo', 'cucu', 'polilla']; ratoncito.enter('map'); ratoncito.room(9); }); await key('Enter'); await at('fight'); await win(); await key('Enter'); await at('end'); await pg.waitForTimeout(1500); await key('Enter'); await at('map'); await pg.screenshot({ path: '.tmp/marathon.png' }); await key('Enter'); await at('fight'); await win(); await W(() => { ratoncito.world().p.hp = 2; }); await key('Enter'); await until(() => ratoncito.world().phase === 'intro' && ratoncito.world().p.hp === 4, 0, 'maratón: sigue el jefe 2 con +2 de vida');
await W(() => ratoncito.go(-1)); await pg.waitForTimeout(700); await pg.screenshot({ path: '.tmp/practice.png' });
await W(() => { ratoncito.go(9); }); await pg.waitForTimeout(500); const fps = await W(() => new Promise(r => { let n = 0, t = performance.now(); const f = () => { if (++n < 90) requestAnimationFrame(f); else r(90000 / (performance.now() - t)); }; f(); })); console.log('fps contra el gato:', fps.toFixed(0));
assert.deepEqual(errs, []); console.log('e2e: todo bien'); await br.close();
