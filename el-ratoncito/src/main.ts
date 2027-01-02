import * as adv from './adv/adv';
import { abierto, abrir, codigo, leer, mando } from './archivo';
import { NOCHE } from './adv/noche';
import { PANEL } from './adv/panels';
import { portrait } from './adv/retratos';
import { cierre } from './cierre';
import { drawWorld, scene, vignette } from './arenas';
import { VOL, boost, music, mute, onVol, snd, startAudio, vol } from './audio';
import { BOSSES, PRACTICE, type BossDef } from './bosses';
import { device, dropTap, flush, gameInput, hit, initInput, noInput, onFirstInput, pollPad, press, tapped, tookBlur, usePads } from './input';
import * as pads from './touch';
import { COST, MAXHP } from './player';
import { Buf, clamp, text, textW } from './px';
import { DIM, GOLD, INK, OUT, RED, U, cheese, g, hero, icon, idleHero, isTouch, list, low, mm, mouse, nav, panel, say, spool, wrap } from './ui';
import { VH, VW, World, glint } from './world';

// ---------- Guardado ----------
interface Save { v: number; done: string[]; won: number; best: Record<string, number>; deaths: number; rush: number; seen: boolean; sfx: number; mus: number }
const save: Save = { v: 0, done: [], won: 0, best: {}, deaths: 0, rush: 0, seen: false, sfx: VOL, mus: VOL };
try { Object.assign(save, JSON.parse(localStorage.getItem('ratoncito') ?? '{}')); } catch { /* sin almacenamiento: se juega igual */ }
if (save.v < 2) { save.done = ['cuca', 'arana', 'sapo', 'rata', 'buho', 'gato'].slice(0, save.won); save.v = 2; save.rush = 0; } // progreso de la version de seis jefes
const isDone = (i: number) => save.done.includes(BOSSES[i]?.id), isOpen = (i: number) => i === 0 || isDone(i) || isDone(i - 1), allDone = () => BOSSES.every(b => save.done.includes(b.id)), N = BOSSES.length;
const nextRoom = () => { const i = BOSSES.findIndex((_, k) => isOpen(k) && !isDone(k)); return i < 0 ? 0 : i; };
const store = () => { try { localStorage.setItem('ratoncito', JSON.stringify(save)); } catch { /* ídem */ } };
for (const k of ['sfx', 'mus'] as const) { const v: unknown = save[k]; vol[k] = save[k] = typeof v === 'number' && v >= 0 && v <= 10 ? Math.round(v) : v === false ? 0 : VOL; } // antes era sí o no
onVol(() => { save.mus = vol.mus; save.sfx = vol.sfx; store(); });

// ---------- Pantalla ----------
const cv = document.getElementById('game') as HTMLCanvasElement, out = cv.getContext('2d')!;
function resize() { // escala entera hacia arriba y ajuste final suave: píxeles parejos a cualquier tamaño
  const w = innerWidth, h = innerHeight, k = Math.min(w / VW, h / VH), n = Math.max(1, Math.ceil(k * devicePixelRatio - 0.01)), cw = Math.floor(VW * k), ch = Math.floor(VH * k);
  const c = getComputedStyle(document.getElementById('safe')!), px = (s: string) => parseFloat(s) || 0, safe = { t: px(c.paddingTop), r: px(c.paddingRight), b: px(c.paddingBottom), l: px(c.paddingLeft) };
  tall = device === 'touch' && h - ch > 210; const top = tall ? safe.t + Math.round(Math.min(40, (h - ch - safe.t) * 0.06)) : (h - ch) >> 1;
  cv.width = VW * n; cv.height = VH * n; Object.assign(cv.style, { width: cw + 'px', height: ch + 'px', left: ((w - cw) >> 1) + 'px', top: top + 'px' }); out.imageSmoothingEnabled = false; pads.place(w, h, tall ? top + ch : 0, safe); laid = device; box = { x: (w - cw) >> 1, y: top, w: cw, h: ch }; out.drawImage(low, 0, 0, cv.width, cv.height); // cambiar el tamaño borra el lienzo
}
let tall = false, laid = '', box = { x: 0, y: 0, w: 1, h: 1 };
addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 200)); document.getElementById('load')?.remove(); resize(); initInput(cv); usePads(pads); onFirstInput(startAudio); cv.focus();
const canFull = () => isTouch() && document.fullscreenEnabled, isFull = () => !!document.fullscreenElement;
function full() { if (isFull()) { void document.exitFullscreen(); return; } document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(() => (screen.orientation as unknown as { lock?: (o: string) => Promise<void> }).lock?.('landscape')).catch(() => { /* algunos navegadores no dejan girar la pantalla */ }); }

const archivo = (solo?: number) => { abrir({ jefes: save, guardaJefes: () => { save.seen ||= save.done.length > 0; store(); }, solo, cerrar: () => { flush(); dropTap(); cv.focus(); } }); };
type Mode = 'title' | 'slots' | 'adv' | 'help' | 'map' | 'fight' | 'end';
let mode: Mode = 'title', from: Mode = 'title', t = 0, sel = 0, room = 0, paused = false, psel = 0, fade = 0, going: (() => void) | null = null;
let w: World, def: BossDef = BOSSES[0], rush = -1, rushTime = 0, attempt = 0, record = false;
const go = (f: () => void) => { if (!going) { going = f; fade = 1; } };
function enter(m: Mode) { mode = m; t = 0; paused = false; flush(); if (m === 'adv') return; music(m === 'slots' ? 'title' : m === 'fight' ? (def.id === 'practica' ? 'map' : def.id) : m === 'help' ? (from === 'title' ? 'title' : 'map') : m); }
function fight(d: BossDef, hp = MAXHP, soul = 0) { def = d; w = new World(d.make(), d.arena, (Math.random() * 1e9) | 0); w.p.hp = hp; w.p.soul = soul; U.ghost = hp; record = false; attempt++; enter('fight'); }

// ---------- Título ----------
let tb: Buf | undefined;
function titleArt() {
  const b = new Buf(VW, VH); b.dither = 1; b.rect(0, 0, VW, VH, [0x5a5c9c, 0x3e4484, 0x2a3066, 0x1c204a, 0x121330]);
  let s = 11; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 130; i++) b.raw(R() * VW, R() * 140, R() < 0.3 ? 0xffffff : 0x8c98d0);
  b.ell(286, 88, 58, 58, [0xd8ccb4, 0xf0e6cc, 0xfff8e0]); for (const [x, y, r] of [[262, 70, 11], [306, 108, 15], [300, 62, 7], [268, 112, 6], [322, 80, 6]]) { b.ell(x, y, r, r * 0.9, 0xd8ccb4); b.ell(x + 1, y + 1, r * 0.8, r * 0.7, 0xe4d8c0); } b.glow(286, 88, 150, 0xd8dcff, 0.35);
  for (const [x, y, r] of [[60, 132, 50], [110, 138, 40], [350, 140, 44], [190, 146, 40]]) b.ell(x, y, r, r * 0.26, [0x2a3066, 0x46508c, 0x6a74b0]);
  b.poly([[0, 170], [50, 150], [96, 168], [150, 148], [220, 172], [300, 152], [VW, 168], [VW, VH], [0, VH]], [0x10122c, 0x1a1e42]);
  for (const [x, y] of [[28, 170], [66, 164], [120, 172], [336, 168], [362, 174]]) { b.rect(x, y, 4, 5, 0xffc860); } // luces de otras casas
  const RF = [0x2a1628, 0x4a2438, 0x74384a, 0xa85a5c]; b.poly([[150, VH], [196, 176], [VW, 176], [VW, VH]], RF); // techo de tejas
  for (let r = 0; r < 5; r++) for (let x = 180 - r * 10 + (r & 1) * 7; x < VW; x += 14) { b.ell(x + 6, 181 + r * 9, 7, 5.6, [0x2a1628, 0x58303e, 0x8a464e]); b.line(x, 178 + r * 9, x + 12, 178 + r * 9, 0xa85a5c); }
  b.rect(196, 173, VW - 196, 4, [0x74384a, 0xd88a78]); b.rect(338, 128, 28, 48, [0x33203a, 0x5a3448, 0x7a4854]); b.rect(334, 122, 36, 7, [0x5a3448, 0xa86a68]); for (let y = 134; y < 172; y += 8) b.rect(338, y, 28, 1, 0x33203a);
  return b.bake();
}
function title() {
  tb ??= titleArt(); g.drawImage(tb.cv, 0, 0); idleHero();
  for (let i = 0; i < 7; i++) { const u = ((t * 0.3 + i * 17) % 120) / 120; g.globalAlpha = 0.4 * (1 - u); g.fillStyle = '#c8bce0'; const s = 3 + u * 8; g.fillRect(Math.round(350 + Math.sin(u * 5 + i) * 6 + u * 16 - s / 2), Math.round(118 - u * 70), Math.round(s), Math.round(s * 0.7)); } g.globalAlpha = 1;
  mouse(270, 175, 3); const wv = Math.round(Math.sin(t * 0.03));
  text(g, 'El', 26, 22 + wv, { k: 2, col: 0xfff4d8, col2: 0xffc870, out: OUT }); text(g, 'Ratoncito', 22, 42 + wv, { k: 4, col: 0xfff4d8, col2: 0xffb860, out: OUT });
  const it = ['Historia', 'Solo jefes', 'Práctica', 'Controles', 'Música', 'Efectos', 'Guardar o cargar archivo', ...(canFull() ? [`Pantalla completa: ${isFull() ? 'sí' : 'no'}`] : [])], m8 = it.length > 7; sel = nav(Math.min(sel, it.length - 1), it.length); sel = list(it, 52, m8 ? 84 : 92, sel, isTouch() && !m8 ? 15 : 14, 'l');
  text(g, sel === 4 || sel === 5 ? say('Izquierda y derecha: volumen', 'Izquierda y derecha: volumen', 'Tocá la barra, el - o el +') : say('Flechas y Enter para elegir', 'A para elegir', tall ? 'Girá el celu para verlo más grande' : 'Tocá para elegir'), 28, 199, { col: 0xb8b0d8, out: OUT });
  if (hit('ok')) { snd('ok');
    if (sel === 0) go(() => { slot = 0; enter('slots'); });
    if (sel === 1) go(() => { if (save.seen) { room = nextRoom(); enter('map'); } else { save.seen = true; store(); from = 'map'; enter('help'); } });
    if (sel === 2) go(() => fight(PRACTICE)); if (sel === 3) go(() => { from = 'title'; enter('help'); });
    if (sel === 6) archivo(); if (sel === 7) full(); }
}

// ---------- Partidas del modo Historia ----------
let slot = 0, sure = -1;
function slotsTick() {
  tb ??= titleArt(); g.drawImage(tb.cv, 0, 0); g.fillStyle = 'rgba(10,6,20,.66)'; g.fillRect(0, 0, VW, VH); text(g, 'Historia', VW / 2, 18, { k: 2, al: 'c', col: 0xfff4d8, col2: 0xffb860, out: OUT }); const L = adv.slots(), o = slot; if (hit('u')) slot = (slot + 3) % 4; if (hit('d')) slot = (slot + 1) % 4; if (o !== slot) { sure = -1; snd('move'); }
  L.forEach((s, i) => { const y = 40 + i * 43; panel(72, y, 240, 38); if (i === slot) { g.fillStyle = '#ffd070'; g.fillRect(70, y, 2, 38); g.fillRect(312, y, 2, 38); } text(g, `Partida ${i + 1}`, 84, y + 8, { col: i === slot ? GOLD : INK }); if (sure === i) text(g, say('¿Borrarla? Enter: sí   Esc: no', '¿Borrarla? A: sí   B: no', '¿Borrarla? Tocá acá para borrar'), 84, y + 22, { col: RED }); else if (s) { text(g, `${adv.percent(s)}%   ${adv.clock(s.time)}`, 84, y + 22, { col: DIM }); for (let k = 0; k < 5 + s.hpUp; k++) cheese(198 + k * 12, y + 24, true); text(g, s.fl['boss.noche'] ? 'Ya amaneció' : 'Las tres en punto', 300, y + 8, { al: 'r', col: DIM }); } else text(g, 'Nueva historia', 84, y + 22, { col: DIM });
    if (s && sure !== i && isTouch()) { text(g, 'Borrar', 358, y + 15, { al: 'r', col: DIM, out: OUT }); if (tapped(316, y, 68, 38)) { slot = sure = i; return; } } if (tapped(72, y, 240, 38)) { slot = i; press('ok'); } });
  text(g, 'Guardar o cargar archivo', VW / 2, 175, { al: 'c', col: slot === 3 ? GOLD : INK, out: OUT }); if (tapped(90, 169, 204, 20)) { slot = 3; press('ok'); }
  text(g, slot === 3 ? say('Para seguir tu partida en otro lado', 'Para seguir tu partida en otro lado', 'Volver') : say('Enter: jugar    Supr o D: borrar    Esc: volver', 'A: jugar    Derecha: borrar    B: volver', 'Volver'), VW / 2, 196, { al: 'c', col: 0xb8b0d8, out: OUT }); if (tapped(100, 190, 184, 26)) press('back');
  if (hit('r') && L[slot]) { sure = slot; snd('no'); } if (hit('back') || hit('pause')) { if (sure >= 0) sure = -1; else go(() => enter('title')); } if (hit('ok')) { snd('ok'); if (slot === 3) archivo(); else if (sure === slot) { adv.erase(slot); sure = -1; } else go(() => { const k = slot; enter('adv'); adv.begin(k, () => { enter('title'); }, canFull() ? full : null, isFull, archivo); }); }
}

// ---------- Controles ----------
function help() {
  g.fillStyle = '#120d1f'; g.fillRect(0, 0, VW, VH); vignette(g); idleHero();
  text(g, 'Controles', VW / 2, 16, { k: 2, al: 'c', col: 0xfff4d8, col2: 0xffb860 });
  const pad = device === 'pad', BT: (pads.Btn | '')[] = ['', 'jump', 'atk', 'dash', 'sp', 'heal', 'pause'], rows: [string, string, string][] = [['Moverse', 'Flechas o WASD', 'Stick o cruceta'], ['Saltar (dos veces: doble salto)', 'Z, Espacio o K', 'A'], ['Aguja (con arriba o abajo apuntás)', 'X o J', 'X'], ['Dash', 'C, Shift o L', 'RB o RT'], ['Lanzar la aguja (gasta hilo)', 'V o I', 'Y o LB'], ['Curarte: mantené, en el piso', 'F o U', 'B'], ['Pausa', 'Esc o P', 'Start']];
  rows.forEach((r, i) => { const y = 38 + i * 14; text(g, r[0], 40, y, { col: INK }); if (isTouch() && BT[i]) g.drawImage(pads.icon(BT[i] as pads.Btn).cv, 328, y - 5); else text(g, isTouch() ? 'Arrastrá el pulgar izquierdo' : pad ? r[2] : r[1], 344, y, { al: 'r', col: GOLD }); g.fillStyle = '#2a1f3c'; g.fillRect(40, y + 10, 304, 1); });
  text(g, 'Pogo: en el aire, abajo y aguja sobre un enemigo.', VW / 2, 141, { al: 'c', col: 0xffc8b0 }); text(g, 'Rebotás y recuperás el doble salto y el dash.', VW / 2, 152, { al: 'c', col: 0xffc8b0 }); glint(g, 34, 174, t); text(g, 'Parry: pegale justo a lo que brilla celeste.', VW / 2, 167, { al: 'c', col: 0x9cf4ff }); text(g, 'Desvía el ataque o devuelve el proyectil.', VW / 2, 178, { al: 'c', col: 0x9cf4ff });
  if ((t >> 5) & 1) text(g, say('Enter para seguir', 'A para seguir', 'Tocá para seguir'), VW / 2, 198, { al: 'c', col: INK }); if (tapped(0, 0, VW, VH)) press('ok'); if (hit('ok') || hit('back')) { snd('ok'); go(() => { room = nextRoom(); enter(from); }); }
}

// ---------- Mapa: la casa cortada al medio ----------
const ROOMS = [{ x: 62, y: 132, w: 56, h: 30 }, { x: 62, y: 168, w: 146, h: 30 }, { x: 4, y: 132, w: 50, h: 32 }, { x: 160, y: 132, w: 48, h: 30 }, { x: 138, y: 66, w: 70, h: 27 }, { x: 98, y: 30, w: 74, h: 28 }, { x: 123, y: 132, w: 32, h: 30 }, { x: 162, y: 98, w: 46, h: 29 }, { x: 62, y: 66, w: 71, h: 27 }, { x: 62, y: 98, w: 95, h: 29 }];
const RC = [[0x34406a, 0x7488c0], [0x3a2c34, 0x9a5a3c], [0x1c3a48, 0x3c8858], [0x5a3428, 0xc88848], [0x5a3a5c, 0xd86878], [0x2c2848, 0x6878b8], [0x2c5a64, 0x8ac0c8], [0x2c4034, 0xc89038], [0x4a1a3c, 0xe87838], [0x5a2030, 0xd86c38]];
let mb: Buf | undefined;
function mapArt() {
  const b = new Buf(VW, VH); b.dither = 1; b.rect(0, 0, VW, VH, [0x3a4280, 0x282e62, 0x1a1d46, 0x111230]); let s = 5; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 90; i++) b.raw(R() * VW, R() * 130, 0x8c98d0);
  b.ell(30, 34, 13, 13, [0xd8ccb4, 0xf0e6cc, 0xfff8e0]); b.rect(0, 164, VW, 52, [0x181222, 0x241a2c, 0x33242e]); b.rect(0, 164, VW, 2, 0x4f9048); for (let i = 0; i < 60; i++) b.ell(R() * VW, 170 + R() * 44, 2 + R() * 3, 1.5, 0x3a2a34);
  b.rect(178, 14, 14, 40, [0x5a3448, 0x7a4854]); b.poly([[135, 14], [220, 64], [50, 64]], [0x4a2438, 0x74384a, 0xa85a5c]); b.rect(56, 61, 158, 142, [0x4a3444, 0x6a4c54]); return b.bake();
}
function roomArt(b: Buf, i: number) { // miniatura de cada cuarto
  const { x, y, w: W, h } = ROOMS[i], C = RC[i], f = y + h; const c = (n: number) => [0x1a1424, C[0], C[1], 0xffe8c0][n];
  if (i === 5) { b.poly([[x + W / 2, y - 6], [x + W + 8, f], [x - 8, f]], [C[0], 0x443c68]); b.ell(x + W / 2, y + 13, 8, 8, 0x8ca0e8); b.rect(x + W / 2, y + 5, 1, 16, 0x2c2848); b.rect(x + W / 2 - 8, y + 13, 16, 1, 0x2c2848); b.rect(x + 8, f - 9, 12, 9, 0x7a5a50); b.rect(x + 56, f - 7, 14, 7, 0x70343c); return; }
  if (i !== 2) b.rect(x, y, W, h, [c(1), c(1), 0x241a30]);
  if (i === 0) { b.rect(x + 3, f - 12, 28, 12, 0x5e3a48); b.rect(x + 1, f - 14, 32, 3, 0x9a6a68); b.rect(x + 38, f - 18, 15, 18, 0x5c668a); b.rect(x + 41, f - 11, 9, 7, 0xe07830); b.rect(x + 9, y + 3, 15, 9, 0x8ca0e8); }
  if (i === 1) { b.rect(x + 8, f - 24, 20, 24, 0x70443a); b.rect(x + 12, f - 13, 12, 8, 0xffa030); for (const q of [f - 24, f - 11]) { b.rect(x + 74, q, 52, 2, 0x70504c); for (let k = 0; k < 6; k++) b.rect(x + 77 + k * 8, q - 7, 5, 7, k & 1 ? 0x587054 : 0x6a5264); } b.line(x, y, x + 14, y + 10, 0x8a80a0); b.line(x, y + 8, x + 12, y, 0x8a80a0); b.glow(x + 18, f - 9, 34, 0xff7a2a, 0.5); }
  if (i === 2) { for (let k = 0; k < 14; k++) b.curve([[x + k * 4, f], [x + k * 4 + (k % 5) - 2, f - 8 - ((k * 7) % 14)]], 1.4, 0.6, C[1]); b.rect(x + 11, f - 13, 4, 13, 0xd8c8a8); b.ell(x + 13, f - 14, 10, 6, [0xa83448, 0xe06058]); b.ell(x + 38, f + 1, 11, 2.4, 0x5a90d0); }
  if (i === 3) { for (const q of [y + 10, y + 20]) { b.rect(x, q, W, 2, 0x9a6448); for (let k = 0; k < 5; k++) b.rect(x + 3 + k * 9, q - 7, 6, 7, [0xb05c3c, 0x789050, 0xc89848, 0x885a80][k % 4]); } b.poly([[x + 26, f], [x + 26, f - 4], [x + 42, f - 8], [x + 44, f]], 0xffc83a); }
  if (i === 4) { b.rect(x + 34, f - 11, 32, 3, 0xb07850); b.rect(x + 37, f - 8, 2, 8, 0x6a4034); b.rect(x + 61, f - 8, 2, 8, 0x6a4034); b.rect(x + 42, f - 19, 18, 4, 0x34344c); b.rect(x + 55, f - 19, 5, 8, 0x34344c); b.rect(x + 42, f - 19, 3, 7, 0x5a5a80); for (let k = 0; k < 4; k++) b.rect(x + 5 + k * 6, y + 5, 4, 6, [0xd23b4a, 0x4a9ad0, 0xe8b040, 0x6ab058][k]); b.ell(x + 12, f - 4, 5, 4.4, [0x8a1f38, 0xf0585c]); }
  if (i === 6) { b.ell(x + 16, y + 9, 8, 7, 0xc89038); b.ell(x + 16, y + 9, 6.5, 5.6, 0x7ab8dc); b.line(x + 14, y + 6, x + 19, y + 13, 0xffffff); b.rect(x + 8, f - 11, 17, 3, 0xe8f0f0); b.rect(x + 14, f - 8, 5, 8, 0x8aa4a8); }
  if (i === 7) { b.poly([[x + 14, y + 8], [x + 23, y + 2], [x + 32, y + 8]], 0x8a5438); b.rect(x + 17, y + 8, 13, 11, 0xc08850); b.ell(x + 23, y + 13, 4, 4, 0xfff4d4); b.line(x + 23, y + 19, x + 26, f - 6, 0xc89038); b.ell(x + 26, f - 6, 2.4, 2.4, 0xffd878); b.glow(x + 23, y + 12, 26, 0xffc060, 0.35); }
  if (i === 8) { b.rect(x + 34, f - 11, 34, 11, 0xb84458); b.rect(x + 32, f - 18, 3, 18, 0x8a5238); b.rect(x + 37, f - 14, 9, 4, 0xf0e0e4); b.rect(x + 15, f - 8, 11, 8, 0x8a5238); b.poly([[x + 15, f - 10], [x + 26, f - 10], [x + 23, f - 18], [x + 18, f - 18]], 0xffc060); b.glow(x + 20, f - 14, 30, 0xff9040, 0.6); }
  if (i === 9) { b.rect(x + 34, y + 3, 32, h - 3, 0x6c4044); b.rect(x + 40, f - 16, 20, 16, 0x1a0808); b.poly([[x + 42, f], [x + 50, f - 14], [x + 58, f]], [0xe05818, 0xffc040]); b.rect(x + 5, y + 4, 22, h - 4, 0x442630); for (let k = 0; k < 2; k++) for (let q = 0; q < 5; q++) b.rect(x + 7 + q * 4, y + 6 + k * 11, 3, 8, [0x8a4a4a, 0x4a5a80, 0x9a8450][(q + k) % 3]); b.rect(x + 73, f - 10, 21, 10, 0x8c4c58); b.rect(x + 73, f - 16, 5, 16, 0x743c4c); b.glow(x + 50, f - 7, 46, 0xff8a38, 0.5); }
}
const lit: (HTMLCanvasElement | undefined)[] = [], dark: (HTMLCanvasElement | undefined)[] = [];
function roomImg(i: number, on: boolean) { const A = on ? lit : dark; if (!A[i]) { const b = new Buf(VW, VH); b.dither = 0.8; roomArt(b, i); b.bake(); if (!on) { b.cx.globalCompositeOperation = 'source-atop'; b.cx.fillStyle = 'rgba(14,9,26,.8)'; b.cx.fillRect(0, 0, VW, VH); } A[i] = b.cv; } return A[i]!; }
function map() {
  mb ??= mapArt(); g.drawImage(mb.cv, 0, 0); idleHero(); const n = allDone() ? N + 1 : N, o = room;
  if (hit('l') || hit('u')) room = (room + n - 1) % n; if (hit('r') || hit('d')) room = (room + 1) % n; if (o !== room) snd('move');
  ROOMS.forEach((q, i) => { if (tapped(q.x - 1, q.y - 2, q.w + 2, q.h + 4)) { if (i === room) press('ok'); else { room = i; snd('move'); } } });
  if (n > N && tapped(56, 200, 158, 16)) { if (room === N) press('ok'); else { room = N; snd('move'); } } if (tapped(218, 12, 162, 176)) press('ok'); if (tapped(218, 189, 166, 27)) press('back');
  for (let i = 0; i < N; i++) { const open = isOpen(i); g.drawImage(roomImg(i, open), 0, 0); const q = ROOMS[i];
    if (!open) { const x = q.x + q.w / 2, y = q.y + q.h / 2; g.fillStyle = '#8a7c9c'; g.fillRect(x - 4, y - 1, 9, 7); g.fillRect(x - 3, y - 5, 1, 4); g.fillRect(x + 3, y - 5, 1, 4); g.fillRect(x - 2, y - 6, 5, 1); g.fillStyle = '#1a1424'; g.fillRect(x, y + 1, 1, 3); }
    if (isDone(i)) { text(g, '*', q.x + q.w - 8, q.y + 4, { col: GOLD, out: OUT }); }
    if (i === room || room === N) { g.fillStyle = (t >> 4) & 1 ? '#ffd070' : '#fff4d8'; for (const [cx, dx] of [[q.x - 2, 1], [q.x + q.w + 1, -1]]) for (const [cy, dy] of [[q.y - 2, 1], [q.y + q.h + 1, -1]]) { g.fillRect(Math.min(cx, cx + dx * 6), cy, 7, 1); g.fillRect(cx, Math.min(cy, cy + dy * 6), 1, 7); } } }
  if (room < N) { const q = ROOMS[room]; mouse(q.x + q.w / 2, q.y + q.h - 1, 1); }
  if (n > N) text(g, 'Maratón', 135, 205, { al: 'c', col: room === N ? GOLD : INK, out: OUT });
  panel(218, 12, 162, 176); const X = 299;
  if (room === N) { text(g, 'Toda la casa', X, 26, { al: 'c', col: DIM }); text(g, 'Maratón', X, 42, { al: 'c', k: 2, col: 0xfff4d8, col2: 0xffb860 }); ['Los diez jefes seguidos.', 'Entre pelea y pelea', 'recuperás dos quesos.', 'Si caés, se termina.'].forEach((s, i) => text(g, s, X, 74 + i * 12, { al: 'c' })); text(g, save.rush ? `Mejor tiempo ${mm(save.rush)}` : 'Todavía sin completar', X, 140, { al: 'c', col: GOLD }); }
  else { const d = BOSSES[room], open = isOpen(room); text(g, d.room, X, 22, { al: 'c', col: DIM }); text(g, open ? d.name : '???', X, 36, { al: 'c', k: textW(d.name, 2) > 148 ? 1 : 2, col: 0xfff4d8, col2: 0xffb860 }); if (open) text(g, d.title, X, 57, { al: 'c', col: INK });
    text(g, 'Dificultad', X, 76, { al: 'c', col: DIM }); for (let i = 0; i < N; i++) cheese(X - 61 + i * 13.5, 94, i <= room); g.fillStyle = '#3a2c50'; g.fillRect(236, 108, 126, 1);
    if (open) { wrap(d.tip, X, 116, 132); text(g, save.best[d.id] ? `Mejor tiempo ${mm(save.best[d.id])}` : isDone(room) ? 'Vencido' : 'Sin vencer', X, 158, { al: 'c', col: GOLD }); } else { text(g, 'Vencé al jefe anterior', X, 118, { al: 'c' }); text(g, 'para abrir este cuarto.', X, 130, { al: 'c' }); } }
  if (room < N && !isOpen(room)) text(g, 'Cerrado', X, 174, { al: 'c', col: DIM }); else if ((t >> 4) % 3) text(g, say('Enter para pelear', 'A para pelear', 'Tocá acá para pelear'), X, 174, { al: 'c', col: INK });
  text(g, say('Esc para volver', 'B para volver', 'Volver al título'), X, 197, { al: 'c', col: 0xb8b0d8, out: OUT });
  if (hit('ok')) { if (room === N || isOpen(room)) { snd('ok'); rush = room === N ? 0 : -1; rushTime = 0; attempt = 0; const d = BOSSES[room % N]; go(() => fight(d)); } else snd('no'); }
  if (hit('back')) go(() => enter('title'));
}

// ---------- Pelea ----------
function hud() {
  const p = w.p; spool(p);
  if (def.id === 'practica') { const c = (w.boss as unknown as { combo: number }).combo; text(g, say('Esc para salir', 'Start para salir', ''), 376, 8, { al: 'r', out: OUT }); const tips = ['Saltá sobre el alfiletero con abajo y aguja', 'Pegale al ovillo celeste para devolverlo', 'Pegá para llenar el carretel de hilo', 'Doble salto, dash y pogo se encadenan']; text(g, c > 1 ? `Combo: ${c}` : tips[(t >> 8) % 4], VW / 2, 198, { al: 'c', col: c > 1 ? GOLD : INK, out: OUT }); if (p.soul < COST && t % 240 === 0) p.gain(COST); if (p.hp === MAXHP) p.hp = MAXHP - 1; return; }
  if (w.phase === 'fight' || w.phase === 'win') { const W = 220, x = (VW - W) / 2, b = w.boss; barv += (b.ratio - barv) * 0.06; g.fillStyle = '#0d0818'; g.fillRect(x - 2, 202, W + 4, 7); g.fillStyle = '#2a1c38'; g.fillRect(x, 204, W, 3); g.fillStyle = '#ffe0b0'; g.fillRect(x, 204, Math.round(W * barv), 3); g.fillStyle = '#d23b4a'; g.fillRect(x, 204, Math.ceil(W * b.ratio), 3); g.fillStyle = '#ff8a7a'; g.fillRect(x, 204, Math.ceil(W * b.ratio), 1); text(g, def.name, VW / 2, 192, { al: 'c', out: OUT }); b.phases.forEach((q, i) => { const X = Math.round(x + W * q); g.fillStyle = '#0d0818'; g.fillRect(X - 1, 201, 3, 9); g.fillStyle = i < b.stage - 1 ? '#5a4870' : '#ffd070'; g.fillRect(X, 202, 1, 7); }); boost.stage = b.stage; }
  if (rush >= 0) text(g, `Maratón ${rush + 1}/${N}  ${mm(rushTime + w.time)}`, isTouch() && !tall ? 346 : 376, 8, { al: 'r', col: GOLD, out: OUT });
}
let barv = 1;
function play() {
  if (tookBlur() && !paused && (w.phase === 'fight' || w.phase === 'intro')) { paused = true; psel = 0; }
  const hp0 = w.p.hp;
  if (hit('pause') && w.phase !== 'win' && w.phase !== 'lose') { paused = !paused; psel = 0; snd('ok'); flush(); }
  const sc = scene(def.id, w.W);
  if (!paused) { const before = w.phase; if (t < 2) barv = 1; w.update(w.phase === 'win' ? noInput() : gameInput());
    if (w.p.hp < hp0 && isTouch()) navigator.vibrate?.(30);
    if (before === 'fight' && w.phase === 'win') { music('', 1.2); if (rush < 0) { const b = save.best[def.id]; record = !b || w.time < b; if (record) save.best[def.id] = w.time; if (!save.done.includes(def.id)) save.done.push(def.id); store(); } }
    if (before === 'fight' && w.phase === 'lose') { music('lose', 0.5); save.deaths++; store(); }
    if (w.phase === 'win' && w.pt === 125) { if (vol.mus) music('win'); else snd('win'); } }
  if (behind) return; // este paso solo recupera tiempo: se simula y no se dibuja
  drawWorld(g, w, sc, def.id); if (!cierre(g, w, def.id)) hud();
  if (w.phase === 'intro' && def.id !== 'practica') { const q = w.pt, a = clamp(Math.min((q - 40) / 20, (w.boss.introT - q) / 20), 0, 1), s = Math.round((1 - a) * 14); if (a > 0) { g.globalAlpha = a * 0.6; g.fillStyle = '#0d0818'; g.fillRect(0, 40, VW, 48); g.globalAlpha = 1; text(g, def.name, 24 - s, 47, { k: 4, col: 0xfff4d8, col2: 0xffb860, out: OUT, alpha: a }); text(g, def.title, 360 + s, 75, { al: 'r', col: INK, out: OUT, alpha: a }); } }
  if (paused) { g.fillStyle = 'rgba(10,6,20,.72)'; g.fillRect(0, 0, VW, VH); text(g, 'Pausa', VW / 2, 56, { k: 2, al: 'c', col: 0xfff4d8, col2: 0xffb860 }); const it = ['Seguir', ...(def.id === 'practica' || rush >= 0 ? [] : ['Reintentar']), 'Música', 'Efectos', 'Salir']; psel = nav(psel, it.length); psel = list(it, VW / 2, 86, psel, 18);
    if (hit('ok')) { const s = it[psel]; snd('ok'); flush(); if (s === 'Seguir') paused = false; else if (s === 'Reintentar') go(() => fight(def)); else if (s === 'Salir') go(() => { rush = -1; enter(def.id === 'practica' ? 'title' : 'map'); }); } }
  if (w.phase === 'lose' && w.pt > 55) { const a = clamp((w.pt - 55) / 25, 0, 1); g.globalAlpha = a * 0.78; g.fillStyle = '#0a0614'; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; text(g, rush >= 0 ? 'Fin del maratón' : 'Te aplastaron', VW / 2, 60, { k: 2, al: 'c', col: 0xffb0a0, col2: RED, alpha: a }); text(g, `A ${def.name} le quedaba ${Math.max(1, Math.ceil(w.boss.ratio * 100))}% de vida`, VW / 2, 86, { al: 'c', alpha: a }); const it = [rush >= 0 ? 'Empezar de nuevo' : 'Reintentar', 'Volver a la casa']; psel = nav(Math.min(psel, 1), 2); psel = list(it, VW / 2, 118, psel, 20); if (w.pt === 56) { psel = 0; flush(); } if (hit('ok') || hit('atk')) { snd('ok'); if (psel === 0) go(() => { if (rush >= 0) { rush = 0; rushTime = 0; fight(BOSSES[0]); } else fight(def); }); else go(() => { rush = -1; enter('map'); }); } }
  if (w.phase === 'win' && w.pt > 170) { const a = clamp((w.pt - 170) / 25, 0, 1), y = Math.round((1 - a) * 12); if (w.pt === 171) flush(); g.globalAlpha = a * 0.6; g.fillStyle = '#0a0614'; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; panel(102, 48 + y, 180, 104); text(g, '¡Victoria!', VW / 2, 60 + y, { k: 2, al: 'c', col: 0xfff4d8, col2: 0xffb860 }); text(g, `Tiempo ${mm(w.time)}`, VW / 2, 86 + y, { al: 'c' }); text(g, w.taken ? `Golpes recibidos ${w.taken}` : 'Sin recibir un solo golpe', VW / 2, 100 + y, { al: 'c', col: w.taken ? INK : GOLD }); if (record && rush < 0) text(g, 'Mejor tiempo', VW / 2, 114 + y, { al: 'c', col: GOLD }); if ((t >> 4) % 3) text(g, say('Enter para seguir', 'A para seguir', 'Tocá para seguir'), VW / 2, 134 + y, { al: 'c', col: DIM });
    if (w.pt > 190 && tapped(0, 0, VW, VH)) press('ok');
    if (w.pt > 190 && (hit('ok') || hit('atk'))) { snd('ok'); const i = BOSSES.indexOf(def); if (rush >= 0) { rushTime += w.time; if (i < N - 1) { rush++; const hp = Math.min(MAXHP, w.p.hp + 2), s = w.p.soul; go(() => fight(BOSSES[i + 1], hp, s)); } else { if (!save.rush || rushTime < save.rush) save.rush = rushTime; store(); go(() => enter('end')); } } else if (i === N - 1) go(() => enter('end')); else go(() => { room = Math.min(i + 1, N - 1); enter('map'); }); } }
}

// ---------- Final ----------
function ending() {
  const s = scene('gato', 384); g.drawImage(s.back[0].b.cv, 0, 0); idleHero(); hero.win = 1; const f = (s as unknown as { floor: Buf }).floor; g.drawImage(f.cv, 0, 0);
  const b = icon('bigch', 90, q => { q.poly([[-34, 8], [26, -26], [36, 4]], [0xffd850, 0xfff0a0]); q.poly([[-34, 8], [36, 4], [36, 32], [-34, 32]], [0xc87818, 0xf0a828, 0xffd050]); for (const [x, y, r] of [[-18, 20, 6], [6, 14, 5], [22, 24, 6], [-2, 27, 3]]) { q.ell(x, y, r, r * 0.9, 0xb06410); q.ell(x + 0.6, y + 1, r * 0.7, r * 0.6, 0xd08420); } }); g.drawImage(b.cv, 216, 107); mouse(176, 184, 2); vignette(g);
  g.globalAlpha = 0.55; g.fillStyle = '#0a0614'; g.fillRect(0, 14, VW, 74); g.globalAlpha = 1; text(g, 'La casa es tuya', VW / 2, 24, { k: 2, al: 'c', col: 0xfff4d8, col2: 0xffb860, out: OUT }); text(g, rush >= 0 ? `Maratón completo en ${mm(rushTime)}` : 'El gato duerme afuera. El queso, por fin, es del Ratoncito.', VW / 2, 50, { al: 'c', out: OUT }); text(g, rush >= 0 ? 'Leyenda de la casa' : save.rush ? `Caídas en total: ${save.deaths}` : allDone() ? 'Se abrió el Maratón: los diez jefes seguidos.' : 'Pero todavía quedan cuartos sin conquistar.', VW / 2, 66, { al: 'c', col: GOLD, out: OUT });
  if (t > 90 && tapped(0, 0, VW, VH)) press('ok');
  if (t > 90 && (hit('ok') || hit('back'))) { hero.win = 0; snd('ok'); go(() => { rush = -1; room = allDone() ? N : nextRoom(); enter('map'); }); }
}

// ---------- Bucle a 60 pasos fijos ----------
let last = performance.now(), acc = 0, behind = false; music('title');
const SC: Record<Mode, () => void> = { title, help, map, fight: play, end: ending, slots: slotsTick, adv: () => adv.tick(behind) };
function tick() {
  pollPad(); if (laid !== device) resize(); t++; U.t = t; U.tall = tall; if (hit('mute')) mute();
  if (mode !== 'fight' && mode !== 'adv' && mode !== 'slots') hit('pause');
  if (going) { flush(); fade += 1; if (fade > 14) { const f = going; going = null; f(); fade = -14; } } else if (fade < 0) fade++;
  if (going) dropTap(); SC[mode](); dropTap(); const f = mode === 'fight' && !paused && !going && (w.phase === 'intro' || w.phase === 'fight'); if (mode === 'adv') { const v = adv.view(), on = v.on && !going; pads.show(on, isTouch(), !!v.sp, v.heal, on ? box.x + ((v.p.x - v.cam) / VW) * box.w : 0, on ? box.y + ((v.p.y - 8 - v.camY) / VH) * box.h : 0, v.ab); } else pads.show(f, isTouch(), f && w.p.soul >= COST, f && w.p.soul >= COST && w.p.hp < MAXHP, f ? box.x + ((w.p.x - w.cam) / VW) * box.w : 0, f ? box.y + ((w.p.y - 8) / VH) * box.h : 0);
  if (!going && t > 1 && !paused) { /* las pulsaciones no usadas de este paso se descartan en menús */ if (mode !== 'adv' && (mode !== 'fight' || w.phase === 'win')) flush(); }
  const k = Math.abs(fade) / 14; if (fade) { g.fillStyle = '#0b0813'; const n = 12, cw = VW / 24; for (let y = 0; y < n; y++) for (let x = 0; x < 24; x++) { const q = clamp(k * 2 - (fade > 0 ? x : 23 - x) / 24, 0, 1), s = q * 1.02; if (s > 0) g.fillRect(x * cw + (cw * (1 - s)) / 2, y * 18 + (18 * (1 - s)) / 2, cw * s, 18 * s); } }
}
let manual = false;
function frame(now: number) { requestAnimationFrame(frame); if (abierto()) { last = now; acc = 0; flush(); pollPad(); for (const a of ['u', 'd', 'ok', 'back'] as const) if (hit(a)) mando(a); flush(); return; } if (manual) { last = now; return; } acc += Math.min(100, now - last); last = now; let n = 0; while (acc >= 1000 / 60 && n++ < 5) { acc -= 1000 / 60; behind = acc >= 1000 / 60 && n < 5 && (mode === 'adv' || (mode === 'fight' && !paused && w.phase === 'fight')) && !fade; tick(); } if (acc > 50) acc = 0; if (n) out.drawImage(low, 0, 0, cv.width, cv.height); }
requestAnimationFrame(frame);

// Gancho de depuración para las capturas y pruebas automáticas.
(window as unknown as Record<string, unknown>).ratoncito = { leer, codigo, manual: (v: boolean) => { manual = v; }, step: () => { behind = false; tick(); }, paint: () => out.drawImage(low, 0, 0, cv.width, cv.height), cara: (who: string, x: number, y: number, t: number, talk: boolean) => portrait(g, who, x, y, t, talk), panel: (k: string, n: number) => { PANEL[k](g, n); out.drawImage(low, 0, 0, cv.width, cv.height); },
  noche: (s: string, st: number) => { enter('adv'); adv.debug.test({ id: 'b_noche', biome: 'reloj', x: 91, y: 91, map: [], boss: 'noche', exits: 'l' }); const f = adv.debug.field(); adv.debug.save().fl['antes.noche'] = 1; f.startBoss(NOCHE.make()); f.phase = 'fight'; f.boss.start(f); f.boss.stage = st; f.boss.set(s); f.p.x = 110; f.p.inv = 9999; },
  adv: adv.debug, begin: (i: number) => { enter('adv'); adv.begin(i, () => enter('title'), null, () => false); }, test: (d: never, ab?: string[]) => { enter('adv'); return adv.debug.test(d, ab); }, go: (i: number, f = (_: World) => {}) => { rush = -1; fight(i < 0 ? PRACTICE : BOSSES[i]); f(w); }, world: () => w, save, mode: () => mode, enter, room: (i: number) => { room = i; } };
