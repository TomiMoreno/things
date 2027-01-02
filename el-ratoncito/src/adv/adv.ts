// Modo Historia: cuartos conectados, guardado, diálogos, mapa, tienda y cinemáticas.
import { drawWorld, scene } from '../arenas';
import { boost, music, snd, vol } from '../audio';
import { BOSSES, type BossDef } from '../bosses';
import { device, flush, gameInput, hit, noInput, press, tapped, tookBlur } from '../input';
import { cierre } from '../cierre';
import { COST, Player } from '../player';
import { clamp, text, textW } from '../px';
import { DIM, GOLD, INK, OUT, RED, U, cheese, g, hero, isTouch, isVol, list, nav, panel, say, spool, wrap } from '../ui';
import { FY, VH, VW } from '../world';
import { BIOME } from './biomes';
import { despedir, seVa } from './despedidas';
import { drawField, look } from './draw';
import { cuadro, escena, type Escena } from './escenas';
import { Field, dress, type Host, type Obj, type RoomDef } from './field';
import { NOCHE, nocheScene } from './noche';
import { LOW } from './npcs';
import { Bag, gift, populate } from './objs';
import { portrait } from './retratos';
import { PANEL } from './panels';
import { ROOM, ROOMS, cellAt, size } from './rooms';
import { PATCH, fresh, load, percent, store, wipe, type Save } from './state';
import { AFTER, BEFORE, CINE, CREDITS, GOT, TALK, type Line } from './story';

const DEFS: Record<string, BossDef> = Object.fromEntries([...BOSSES, NOCHE].map(b => [b.id, b]));
const PRIZE: Record<string, string[]> = { cuca: ['ab.dash'], sapo: ['ab.cling'], arana: ['ab.hook'], rata: ['cuerda'], tijeras: ['ab.slam'], buho: ['ab.dj'], reflejo: ['minutero'], polilla: ['ab.brasa', 'horaria'] };
/** En la Historia la aguja mejora con el tiempo: la vida de los jefes acompaña. */
const VIDA: Record<string, number> = { arana: 0.8, rata: 1.15, tijeras: 1.25, buho: 1.1, reflejo: 1.3, polilla: 1.15, cucu: 1.3, gato: 1.1 };
const EPILOGO: Record<string, string> = { cucu: 'cucu2', gato: 'gato2', noche: 'final' };
const W2 = 384, H2 = 224;
let S: Save = fresh(), slot = 0, f: Field, p: Player, t = 0;
type Ui = 'play' | 'talk' | 'got' | 'pause' | 'map' | 'bag' | 'bed' | 'shop' | 'train' | 'cine' | 'mini' | 'credits';
let ui: Ui = 'play', back: Ui = 'play', sel = 0, leave: (() => void) | null = null, toggleFull: (() => void) | null = null, archivo: ((i: number) => void) | null = null, isFull = () => false;
let tr: { t: number; f: () => void } | null = null, note = { s: '', t: 0 }, title = { s: '', t: 0 }, bar = 1, sitting: Obj | null = null, deadT = 0;
const jobs: (() => void)[] = []; // lo que falta mostrar: carteles, cinemáticas, charlas
const next = () => { const j = jobs.shift(); if (j) j(); else { ui = 'play'; flush(); } };
const open = (u: Ui) => { ui = u; sel = 0; t = 0; flush(); };
const fadeTo = (fn: () => void) => { if (!tr) tr = { t: 0, f: fn }; };
const keep = () => { S.time = Math.round(S.time); store(slot, S); };

// ---------- Pedidos de los cuartos ----------
let lines: Line[] = [], li = 0, lc = 0, after: (() => void) | null = null;
function speak(l: Line[], then?: () => void) { if (!l.length) { then?.(); return; } lines = l; li = 0; lc = 0; after = then ?? null; open('talk'); }
const host: Host = {
  talk(id) { const q = TALK[id]?.(S); if (!q) return; speak(q.l, () => { if (q.set) S.fl[q.set] = 1; doIt(q.do); }); },
  get(k) { got(k); }, rest(o) { rest(o); }, shop() { open('shop'); }, train() { S.fl['tren.' + f.def.id] = 1; open('train'); }, cine(id, then) { jobs.push(() => cine(id, then)); if (ui === 'play') next(); }, note(s) { note = { s, t: 190 }; }, flag() {}, save: keep,
};
function doIt(k?: string) {
  if (k === 'shop') { open('shop'); return; }
  if (k === 'edge') { S.iron -= S.edge + 1; S.edge++; dress(p, S); keep(); mini(escena('filo', S.edge), () => { f.fx(24, p.x, p.y - 10, [0xffffff, 0x9cf4ff], 3); host.note(`La aguja quedó más filosa (${S.edge} de 3)`); next(); }); return; }
  if (k === 'kids') { const nuevos = S.lost - (S.fl['pelusa.n'] ?? 0), PRE: Record<number, () => void> = { 2: () => { S.btn += 80; host.note('Doña Pelusa te regaló 80 botones'); }, 4: () => jobs.push(() => got('parche.erizo')), 6: () => jobs.push(() => got('queso')), 8: () => jobs.push(() => got('lima')), 10: () => jobs.push(() => got('parche.coraje')) }; for (let i = (S.fl['pelusa.n'] ?? 0) + 1; i <= S.lost; i++) PRE[i]?.(); S.fl['pelusa.n'] = S.lost; keep(); if (nuevos > 0) { mini(escena('chicos', nuevos), next); return; } }
  if (k === 'cucu') { S.fl['cucu.armado'] = 1; fadeTo(() => goRoom('b_cucu', { x: 20, y: FY })); } if (k === 'noche') fadeTo(() => goRoom('reloj1', { x: 80, y: 416 })); if (k === 'volver') fadeTo(() => goRoom('pasillo1', { x: 260, y: 416 }));
  next();
}
// ---------- Escenas cortas de las mejoras ----------
let me: Escena | null = null, mt = 0, mthen: () => void = next;
function mini(e: Escena | null, then: () => void) { if (!e) { then(); return; } me = e; mt = 0; mthen = then; open('mini'); }
function miniTick(behind: boolean) {
  const e = me!; mt++; for (const [n, s] of e.s ?? []) if (n === mt) snd(s); if (!behind) cuadro(g, e, mt, say('Enter: saltear', 'A: saltear', 'Tocá para saltear'));
  const skip = mt > 20 && (hit('ok') || hit('back') || hit('pause') || tapped(0, 0, VW, VH) || (mt > 40 && hit('atk'))); if (mt >= e.n || skip) { me = null; flush(); mthen(); }
}
let gotK = '';
function got(k: string) {
  let otras: string[] = []; const shop = ui === 'shop', show = (e: Escena | null, then: () => void) => { if (shop) jobs.unshift(() => open('shop')); mini(e, then); };
  if (k.startsWith('ab.')) { const a = k.slice(3) as never; if (!S.ab.includes(a)) S.ab.push(a); } else if (k.startsWith('parche.')) { if (!S.patch.includes(k.slice(7))) S.patch.push(k.slice(7)); }
  else if (k === 'queso') { S.cheese++; if (S.cheese >= 3) { S.cheese = 0; S.hpUp++; dress(p, S); p.hp = p.maxHp; keep(); show(escena('queso', p.maxHp), () => { host.note('¡Un queso más de vida!'); next(); }); return; } host.note(`Pedazo de queso (${S.cheese} de 3)`); snd('item'); keep(); return; }
  else if (k === 'ranura') { S.slots++; keep(); show(escena('ranura'), () => { host.note('Una puntada más para tus parches'); next(); }); return; }
  else if (k === 'lima') { S.iron++; host.note('Limadura de hierro: Filo sabe qué hacer'); snd('item'); keep(); return; } else if (k === 'perdido') { host.note(`¡Liberaste a un ratoncito! (${S.lost} de 10)`); keep(); return; }
  else { otras = ['cuerda', 'minutero', 'horaria'].filter(q => q !== k && S.fl['pieza.' + q]); S.fl['pieza.' + k] = 1; jobs.unshift(() => cine('m_' + k)); }
  dress(p, S); keep(); show(escena(k, 0, otras), () => { gotK = k; snd('item'); open('got'); });
}
function rest(o: Obj) { S.room = f.def.id; S.x = o.x; S.y = o.y; for (const k in S.fl) if (k[0] === '†') delete S.fl[k]; dress(p, S); p.hp = p.maxHp; U.ghost = p.hp; p.x = o.x + 2; p.y = o.y - 8; p.vx = 0; p.sit = true; p.face = 1; sitting = o; snd('rest'); keep(); open('bed'); }

// ---------- Cambio de cuarto ----------
interface Into { x?: number; y?: number; vy?: number; vx?: number; edge?: 'l' | 'r' | 'u' | 'd'; sit?: boolean }
function goRoom(id: string, o: Into) {
  const d = ROOM[id]; if (!d) { console.warn('No existe el cuarto ' + id); return; } const old = p, was = f?.def.biome, def = d.boss ? DEFS[d.boss] : null;
  f = new Field(d, S, host, def ? def.arena.W : undefined, def ? def.arena.plats : undefined); p = f.p; if (old) { p.hp = old.hp; p.soul = old.soul; p.face = old.face; p.inv = Math.min(old.inv, 40); } dress(p, S); if (!old) p.hp = p.maxHp; U.ghost = p.hp; populate(f);
  f.onKill = e => { const k = (e as unknown as { id?: string }).id; if (k) S.fl['†' + k] = 1; };
  const g0 = f.grid; p.x = o.x ?? f.W / 2; p.y = o.y ?? 40;
  if (!g0) { p.x = o.edge === 'r' ? f.W - 14 : o.edge ? 14 : p.x; p.y = FY; }
  else if (o.edge === 'l' || o.edge === 'r') { // pies en el piso de la abertura más cercana
    const c = o.edge === 'l' ? 0 : g0.w - 1; p.x = c ? f.W - 9 : 9; let best = 1e9, by = p.y; for (let y = 0; y < g0.h; y++) if (!g0.solid(c, y) && (y + 1 >= g0.h || g0.solid(c, y + 1))) { const q = (y + 1) * 16, e = Math.abs(q - (o.y ?? q)); if (e < best) { best = e; by = q; } } p.y = by;
  } else if (o.edge === 'u') { p.y = 18; p.vy = Math.min(3, o.vy ?? 2); } else if (o.edge === 'd') { if (f.shortcut(p.x)) { snd('gate'); host.note('Abriste un atajo'); } p.y = f.H - 3; p.vy = -5.3; p.cut = true; p.dj = true; }
  p.vx = o.vx ?? 0; p.ground = o.edge !== 'u' && o.edge !== 'd'; f.safe = { x: p.x, y: p.y }; if (!S.seen.includes(id)) S.seen.push(id);
  if (S.bag?.room === id) { const b = new Bag(S.bag.x, S.bag.y); f.objs.push(b); }
  f.follow(true); if (g0) look(f); if (o.sit) { const b = f.objs.find(q => q.constructor.name && Math.hypot(q.x - S.x, q.y - S.y) < 4 && q.label(f) === 'Descansar'); p.sit = true; sitting = b ?? null; p.x = S.x + 2; p.y = S.y - 8; f.follow(true); }
  if (d.biome !== was) title = { s: BIOME[d.biome].name, t: 200 }; tune(); deadT = 0;
}
const tune = () => music(f.def.boss ? (S.fl['boss.' + f.def.boss] ? BIOME[f.def.biome].mus : f.roam ? '' : f.def.boss) : f.def.mus ?? BIOME[f.def.biome].mus);
function crossing() {
  const e = f.exit!, d = f.def, gx = d.x * W2 + (d.boss ? (e.d === 'l' ? -8 : W2 + 8) : e.x + (e.d === 'l' ? -6 : e.d === 'r' ? 6 : 0)), gy = d.y * H2 + (d.boss ? 200 : e.y + (e.d === 'u' ? -10 : e.d === 'd' ? 4 : -8)), to = cellAt(Math.floor(gx / W2), Math.floor(gy / H2));
  if (!to || to === d) { f.exit = null; p.x = clamp(p.x, 6, f.W - 6); p.y = clamp(p.y, 16, f.H); if (!to) console.warn(`${d.id}: la salida ${e.d} no lleva a ningún lado (${Math.floor(gx / W2)}, ${Math.floor(gy / H2)})`); return; }
  const edge = ({ l: 'r', r: 'l', u: 'd', d: 'u' } as const)[e.d], vy = p.vy, vx = p.vx; fadeTo(() => goRoom(to.id, { edge, x: gx - to.x * W2, y: gy + 8 - to.y * H2, vy, vx }));
}

// ---------- Jefes ----------
let dicho = false;
function bosses() {
  const id = f.def.boss; if (!id) return;
  if (f.roam && !S.fl['boss.' + id] && p.x > 74 && p.x < f.W - 74 && p.ground && ui === 'play') { const b = DEFS[id].make(); f.startBoss(b); b.setHp(Math.round(b.hp * (VIDA[id] ?? 1))); bar = 1; music(id); return; }
  // la primera vez entra, se presenta y recién ahí empieza la pelea
  if (!f.roam && f.phase === 'intro' && f.pt === f.boss.introT - 1 && !S.fl['antes.' + id]) { S.fl['antes.' + id] = 1; p.vx = 0; speak(BEFORE[id] ?? [], next); return; }
  if (!f.roam && f.phase === 'win') {
    if (f.pt === 1) { music('', 1.2); dicho = false; } if (!dicho && f.pt >= (id === 'gato' ? 42 : 88)) { dicho = true; speak(AFTER[id] ?? [], () => { despedir(id, f); next(); }); return; } // se despide antes de irse
    if (f.pt === 125) { if (vol.mus) music('win'); else snd('win'); }
    if (f.pt === (seVa(id) ? 240 : 200)) { S.fl['boss.' + id] = 1; f.endBoss(); p.hp = p.maxHp; U.ghost = p.hp; f.drop(f.W / 2, FY - 60, 60); keep(); for (const k of PRIZE[id] ?? []) jobs.push(() => got(k)); const c = EPILOGO[id]; if (c) jobs.push(() => cine(c)); jobs.push(() => { tune(); next(); }); next(); }
  }
}

// ---------- Cinemáticas ----------
let cq: [string, string][] = [], ci = 0, cc = 0, ct = 0, cthen: (() => void) | undefined, cid = '';
function cine(id: string, then?: () => void) { const c = CINE[id]; if (!c) { next(); return; } cid = id; cq = c.p; ci = 0; cc = 0; ct = 0; cthen = then; if (c.mus) music(c.mus, 1); open('cine'); }
function endCine() { const th = cthen; cthen = undefined; if (cid === 'final') { S.fl.fin = 1; S.room = 'pueblo'; keep(); open('credits'); return; } tune(); if (th) th(); else next(); }
/** Texto con quiebre de línea que aparece de a poco. */
function typed(s: string, n: number, x: number, y: number, w: number, o: Parameters<typeof text>[4] = {}) { let l = ''; const L: string[] = []; for (const q of s.split(' ')) { if (textW(l + ' ' + q) > w) { L.push(l); l = q; } else l = l ? l + ' ' + q : q; } L.push(l); let k = Math.floor(n); L.forEach((q, i) => { if (k > 0) { const full = textW(q), X = o.al === 'c' ? x - Math.round(full / 2) : x; text(g, q.slice(0, k), X, y + i * 12, { ...o, al: 'l' }); } k -= q.length + 1; }); return L.length; }
function cineTick() {
  const [pn, s] = cq[ci], pv = ci ? cq[ci - 1][0] : ''; ct++; cc += 0.62; (PANEL[pn] ?? PANEL.casa)(g, ct + (pv === pn ? 1e3 : 0));
  const same = pv === pn, a = same ? 0 : clamp(1 - ct / 34, 0, 1); if (a > 0) { g.globalAlpha = a; g.fillStyle = '#0b0813'; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; }
  g.fillStyle = '#0b0813'; g.fillRect(0, 0, VW, 18); g.fillRect(0, 176, VW, 40); typed(s, Math.max(0, cc - (same ? 2 : 16)), VW / 2, 182, 330, { al: 'c', col: INK });
  const full = cc > s.length + 16; if (full && (t >> 4) % 3) { g.fillStyle = '#ffd070'; g.fillRect(VW - 16, 204, 5, 1); g.fillRect(VW - 15, 205, 3, 1); g.fillRect(VW - 14, 206, 1, 1); } text(g, say('Esc: saltear', 'Start: saltear', 'Saltear'), VW - 8, 5, { al: 'r', col: DIM });
  if (tapped(VW - 80, 0, 80, 18) || hit('pause')) { flush(); fadeTo(endCine); return; } if (tapped(0, 0, VW, VH)) press('ok');
  if (hit('ok') || hit('atk')) { if (!full) cc = 999; else if (ci < cq.length - 1) { const k = cq[ci][0]; ci++; cc = 0; ct = cq[ci][0] === k ? ct : 0; } else fadeTo(endCine); flush(); }
}
function credits() {
  (PANEL.nueva)(g, 2000 + t); g.fillStyle = 'rgba(11,8,19,.72)'; g.fillRect(0, 0, VW, VH); const y = 216 - t * 0.42; CREDITS.forEach((s, i) => { const Y = y + i * 16 + (i ? 30 : 0); if (Y > -30 && Y < 220) text(g, s, VW / 2, Y, i ? { al: 'c', out: OUT } : { al: 'c', k: 4, col: 0xfff4d8, col2: 0xffb860, out: OUT }); });
  const end = y + CREDITS.length * 16 + 30 < 90; if (end) { text(g, `Partida al ${percent(S)}%   ${clock(S.time)}   Caídas: ${S.deaths}`, VW / 2, 120, { al: 'c', col: GOLD, out: OUT }); if ((t >> 4) % 3) text(g, say('Enter para seguir', 'A para seguir', 'Tocá para seguir'), VW / 2, 150, { al: 'c', out: OUT }); } if (tapped(0, 0, VW, VH)) press('ok'); if ((hit('ok') || hit('pause')) && (end || t > 200)) fadeTo(() => { jobs.length = 0; const c = ROOM.pueblo ?? ROOMS[0]; goRoom(c.id, { edge: 'l' }); revive(); next(); });
}
const revive = () => { const b = f.objs.find(q => q.label(f) === 'Descansar'); if (b) { p.x = b.x - 24; p.y = b.y; f.follow(true); } p.hp = p.maxHp; };
export const clock = (n: number) => `${Math.floor(n / 216000)}:${String(Math.floor(n / 3600) % 60).padStart(2, '0')}`;

// ---------- Pantallas ----------
function talkTick() {
  const [who, s] = lines[li], low = LOW.has(who), alto = !f.roam && f.phase === 'intro' && ['arana', 'buho', 'cucu', 'gato', 'noche', 'tijeras'].includes(f.def.boss!), y = p.y - f.camY > 120 && !alto ? 12 : 154; lc += 0.8; if (lc < s.length && t % 4 === 0) snd(low ? 'blipLow' : 'blip');
  panel(40, y, 304, 56); const X = portrait(g, who, 45, y + 4, t, lc < s.length) ? 99 : 52;
  if (who) text(g, who, X, y + 7, { col: GOLD }); typed(s, lc, X, y + (who ? 20 : 12), 334 - X); if (lc >= s.length && (t >> 4) % 3) { g.fillStyle = '#ffd070'; g.fillRect(332, y + 46, 5, 1); g.fillRect(333, y + 47, 3, 1); g.fillRect(334, y + 48, 1, 1); }
  if (tapped(0, 0, VW, VH)) press('ok'); if (hit('ok') || hit('atk') || hit('pause')) { flush(); if (lc < s.length) lc = 999; else if (++li < lines.length) lc = 0; else { const a = after; after = null; ui = 'play'; if (a) a(); else next(); } }
}
const KEY: Record<string, [string, string, string]> = { atk: ['X', 'X', 'El botón de la aguja'], dash: ['C', 'RB', 'El botón de flechas'], jump: ['Z', 'A', 'El botón de salto'], sp: ['V', 'Y', 'El botón del hilo'] };
const keys = (s: string) => s.replace(/\{(\w+)\}/g, (_, k: string) => { const q = KEY[k], v = say(q[0], q[1], q[2]); return v; });
function gotTick() {
  const pk = gotK.startsWith('parche.') ? gotK.slice(7) : '', G = pk ? [`Parche: ${PATCH[pk].name}`, PATCH[pk].text, 'Se cose a la capa descansando en una cama.'] : GOT[gotK] ?? [gotK, '']; const a = clamp(t / 16, 0, 1); g.globalAlpha = a * 0.72; g.fillStyle = '#0a0614'; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1;
  const y = 58 + Math.sin(t * 0.05) * 2; for (let i = 0; i < 12; i++) { const q = i * 0.5236 + t * 0.008; g.fillStyle = i & 1 ? '#5a4060' : '#8a6a50'; for (let r = 30; r < 30 + 26 * a; r += 3) g.fillRect(Math.round(VW / 2 + Math.cos(q) * r), Math.round(y + Math.sin(q) * r), 2, 2); } g.save(); g.translate(VW / 2, y); g.scale(2, 2); gift(g, pk || gotK.replace('ab.', ''), 0, 0); g.restore();
  text(g, G[0], VW / 2, 104, { k: 2, al: 'c', col: 0xfff4d8, col2: 0xffb860, out: OUT, alpha: a }); wrap(keys(G[1]!), VW / 2, 132, 300); if (G[2]) wrap(keys(G[2]), VW / 2, 158, 300); if (t > 50 && (t >> 4) % 3) text(g, say('Enter para seguir', 'A para seguir', 'Tocá para seguir'), VW / 2, 194, { al: 'c', col: DIM });
  if (tapped(0, 0, VW, VH)) press('ok'); if (t > 40 && (hit('ok') || hit('atk'))) next(); else if (t <= 40) flush();
}
const shadeAll = (a = 0.76) => { g.fillStyle = `rgba(10,6,20,${a})`; g.fillRect(0, 0, VW, VH); };
const exitBtn = (s = say('Esc para volver', 'B para volver', 'Volver')) => { text(g, s, VW - 12, 203, { al: 'r', col: DIM, out: OUT }); if (tapped(VW - 100, 194, 100, 22)) press('back'); };
function pauseTick() {
  shadeAll(); text(g, 'Pausa', VW / 2, 36, { k: 2, al: 'c', col: 0xfff4d8, col2: 0xffb860 }); const it = ['Seguir', 'Mapa', 'Costurero de viaje', 'Música', 'Efectos', ...(toggleFull ? [`Pantalla completa: ${isFull() ? 'sí' : 'no'}`] : []), ...(archivo ? ['Guardar archivo'] : []), 'Guardar y salir']; sel = nav(Math.min(sel, it.length - 1), it.length); sel = list(it, VW / 2, 64, sel, it.length > 7 ? 16 : 18);
  text(g, isVol(it[sel]) ? say('Izquierda y derecha: volumen', 'Izquierda y derecha: volumen', 'Tocá la barra, el - o el +') : 'Al volver, arrancás en la última cama.', VW / 2, 198, { al: 'c', col: DIM });
  if (hit('pause') || hit('back')) { open('play'); return; } if (!hit('ok')) return; const s = it[sel]; snd('ok'); if (s === 'Seguir') open('play'); else if (s === 'Mapa') { back = 'pause'; open('map'); } else if (s[0] === 'C') { back = 'pause'; open('bag'); } else if (s[0] === 'P') toggleFull?.(); else if (s === 'Guardar archivo') { keep(); archivo?.(slot); } else if (s[0] === 'G') fadeTo(() => { keep(); leave?.(); });
}
/** Salidas, camas y estaciones de un cuarto, en pantallas; se calcula una sola vez. */
const MARK = new Map<string, { gaps: [number, number][]; spots: [number, number, boolean][] }>();
function marks(r: RoomDef) {
  let m = MARK.get(r.id); if (m) return m; m = { gaps: [], spots: [] }; MARK.set(r.id, m); const M = r.map; if (r.boss) { if (r.exits?.includes('l')) m.gaps.push([0, 0.8]); if (r.exits?.includes('r')) m.gaps.push([1, 0.8]); return m; }
  const H = M.length, W = M[0].length; M.forEach((row, j) => { if (row[0] !== '#') m.gaps.push([0, j / 14]); if (row[W - 1] !== '#') m.gaps.push([W / 24, j / 14]); [...row].forEach((c, i) => { const q = r.e?.[c]?.split(':')[0]; if (q === 'cama' || q === 'tren') m.spots.push([i / 24, j / 14, q === 'cama']); }); });
  for (let i = 0; i < W; i++) { if (M[0][i] !== '#') m.gaps.push([i / 24, 0]); if (M[H - 1][i] !== '#') m.gaps.push([i / 24, H / 14]); } return m;
}
/** Plano de la casa: cada pantalla visitada es un cuadrito; los huecos del borde son las salidas. */
function mapTick() {
  g.fillStyle = '#120d1f'; g.fillRect(0, 0, VW, VH); const k = 24, kh = 15, xs = ROOMS.map(r => r.x), ys = ROOMS.map(r => r.y), x0 = Math.min(...xs), y0 = Math.min(...ys), x1 = Math.max(...ROOMS.map(r => r.x + size(r).w)), y1 = Math.max(...ROOMS.map(r => r.y + size(r).h)), ox = Math.round(VW / 2 - ((x0 + x1) / 2) * k), oy = Math.round(112 - ((y0 + y1) / 2) * kh);
  g.fillStyle = '#1a1430'; for (let i = 0; i < VW; i += 12) g.fillRect(i, 0, 1, VH); for (let i = 0; i < VH; i += 12) g.fillRect(0, i, VW, 1);
  for (const r of ROOMS) { if (!S.seen.includes(r.id)) continue; const s = size(r), x = ox + r.x * k, y = oy + r.y * kh, w = s.w * k, h = s.h * kh, here = r.id === f.def.id, c = BIOME[r.biome].map; g.globalAlpha = here ? 0.95 : 0.55; g.fillStyle = '#' + c.toString(16).padStart(6, '0'); g.fillRect(x, y, w, h); g.globalAlpha = 1; g.fillStyle = here ? '#fff4d8' : '#0b0813'; g.fillRect(x, y, w, 1); g.fillRect(x, y + h - 1, w, 1); g.fillRect(x, y, 1, h); g.fillRect(x + w - 1, y, 1, h);
    g.fillStyle = '#fff4d8'; for (const [a, b] of marks(r).gaps) g.fillRect(Math.round(x + a * k) - 1, Math.round(y + b * kh) - (b * 14 % 14 === 0 ? 1 : 0), 2, 2); }
  for (const r of ROOMS) if (S.seen.includes(r.id)) { const x = ox + r.x * k, y = oy + r.y * kh; if (r.boss) { text(g, S.fl['boss.' + r.boss] ? '*' : '!', x + k / 2, y + 4, { al: 'c', col: S.fl['boss.' + r.boss] ? GOLD : RED, out: OUT }); continue; } for (const [a, b, bed] of marks(r).spots) { const X = Math.round(x + a * k), Y = Math.round(y + b * kh); g.fillStyle = '#0b0813'; g.fillRect(X - 3, Y - 4, 7, 6); g.fillStyle = bed ? '#e2605c' : '#7ac0e8'; g.fillRect(X - 2, Y - 3, 5, 4); } }
  if (S.bag) { const r = ROOM[S.bag.room]; if (r && (t >> 4) & 1) { g.fillStyle = '#ffd070'; g.fillRect(Math.round(ox + r.x * k + (S.bag.x / W2) * k) - 1, Math.round(oy + r.y * kh + (S.bag.y / H2) * kh) - 2, 3, 3); } }
  const px = ox + f.def.x * k + (f.def.boss ? p.x / f.W : p.x / W2) * k, py = oy + f.def.y * kh + (p.y / H2) * kh - 2; if ((t >> 3) % 3) { g.fillStyle = '#150d1e'; g.fillRect(Math.round(px) - 3, Math.round(py) - 3, 7, 7); g.fillStyle = '#ffffff'; g.fillRect(Math.round(px) - 2, Math.round(py) - 2, 5, 5); g.fillStyle = '#e24a58'; g.fillRect(Math.round(px) - 2, Math.round(py) + 1, 5, 2); }
  text(g, BIOME[f.def.biome].name, VW / 2, 8, { al: 'c', k: 2, col: 0xfff4d8, col2: 0xffb860, out: OUT }); g.fillStyle = '#e2605c'; g.fillRect(12, 205, 5, 4); text(g, 'Cama', 21, 203, { col: DIM }); g.fillStyle = '#7ac0e8'; g.fillRect(56, 205, 5, 4); text(g, 'Trencito', 65, 203, { col: DIM }); text(g, `${percent(S)}%`, 124, 203, { col: GOLD }); text(g, clock(S.time), 158, 203, { col: DIM }); exitBtn();
  if (hit('back') || hit('pause') || hit('map') || hit('ok')) { snd('ok'); open(back); }
}
const ABS = ['atk', 'dash', 'cling', 'hook', 'dj', 'slam', 'brasa'], PZ = ['cuerda', 'minutero', 'horaria'];
/** Inventario. Sentado en una cama también cose y descose parches. */
function bagTick() {
  g.fillStyle = '#120d1f'; g.fillRect(0, 0, VW, VH); const edit = !!p.sit, all = Object.keys(PATCH), used = S.worn.reduce((a, k) => a + PATCH[k].cost, 0), n = ABS.length + PZ.length + all.length, o = sel;
  const at = (i: number): [number, number] => i < 7 ? [38 + i * 32, 48] : i < 10 ? [286 + (i - 7) * 30, 48] : [54 + ((i - 10) % 5) * 52, 98 + Math.floor((i - 10) / 5) * 34];
  if (hit('l')) sel = (sel + n - 1) % n; if (hit('r')) sel = (sel + 1) % n; if (hit('d')) sel = sel < 10 ? 10 + Math.min(4, Math.floor(sel / 2)) : Math.min(n - 1, sel + 5); if (hit('u')) sel = sel >= 15 ? sel - 5 : sel >= 10 ? (sel - 10) * 2 : sel; for (let i = 0; i < n; i++) { const [x, y] = at(i); if (tapped(x - 15, y - 16, 30, 32)) { if (sel === i) press('ok'); sel = i; } } if (o !== sel) snd('move');
  text(g, 'Habilidades', 24, 22, { col: DIM }); text(g, 'Reloj', 272, 22, { col: DIM }); text(g, `Parches  ${used} de ${S.slots} puntadas`, 24, 74, { col: DIM });
  for (let i = 0; i < n; i++) { const [x, y] = at(i), k = i < 7 ? ABS[i] : i < 10 ? PZ[i - 7] : all[i - 10], has = i < 7 ? S.ab.includes(k as never) : i < 10 ? !!S.fl['pieza.' + k] : S.patch.includes(k), on = S.worn.includes(k); g.fillStyle = on ? '#4a2440' : '#1c1428'; g.fillRect(x - 13, y - 13, 26, 26); g.fillStyle = i === sel ? '#ffd070' : on ? '#e24a58' : '#3a2c50'; g.fillRect(x - 14, y - 14, 28, 1); g.fillRect(x - 14, y + 13, 28, 1); g.fillRect(x - 14, y - 14, 1, 28); g.fillRect(x + 13, y - 14, 1, 28); if (has) gift(g, k, x, y); else text(g, '?', x, y - 4, { al: 'c', col: 0x3a2c50 }); }
  const k = sel < 7 ? ABS[sel] : sel < 10 ? PZ[sel - 7] : all[sel - 10], has = sel < 7 ? S.ab.includes(k as never) : sel < 10 ? !!S.fl['pieza.' + k] : S.patch.includes(k); panel(24, 156, 336, 38);
  if (has) { const G = sel >= 10 ? [PATCH[k].name, PATCH[k].text] : GOT[sel < 7 ? 'ab.' + k : k]; text(g, G[0]!, 34, 161, { col: GOLD }); if (sel >= 10) { for (let i = 0; i < PATCH[k].cost; i++) { g.fillStyle = '#e24a58'; g.fillRect(344 - i * 8, 163, 5, 5); } } typed(keys(G[1]!), 999, 34, 172, 310); } else text(g, 'Todavía no lo encontraste.', 34, 170, { col: DIM });
  text(g, `Queso ${S.cheese}/3   Limaduras ${S.iron}   Filo ${S.edge}/3   Perdidos ${S.lost}/10`, 24, 203, { col: INK }); exitBtn(say('Esc', 'B', 'Volver')); if (!edit) text(g, 'Los parches se cosen en una cama', 360, 74, { al: 'r', col: DIM }); else text(g, say('Enter: coser o sacar', 'A: coser o sacar', 'Tocá de nuevo: coser'), 360, 74, { al: 'r', col: GOLD });
  if (hit('ok') && has && sel >= 10) { if (!edit) snd('no'); else if (S.worn.includes(k)) { S.worn = S.worn.filter(q => q !== k); snd('ok'); } else if (used + PATCH[k].cost <= S.slots) { S.worn.push(k); snd('rip'); } else { snd('no'); } dress(p, S); if (edit) { p.hp = p.maxHp; U.ghost = p.hp; } keep(); } if (hit('back') || hit('pause')) { snd('ok'); open(back); }
}
function bedTick() {
  const it = ['Levantarse', 'Coser parches', 'Mapa']; sel = nav(sel, 3); panel(137, 20, 110, 62); sel = list(it, VW / 2, 31, sel, 16); text(g, 'Partida guardada', VW / 2, 92, { al: 'c', col: DIM, out: OUT });
  const up = () => { p.sit = false; if (sitting) p.y = sitting.y; sitting = null; open('play'); }; if (hit('back') || hit('pause')) { up(); return; } if (hit('ok')) { snd('ok'); if (sel === 0) up(); else { back = 'bed'; open(sel === 1 ? 'bag' : 'map'); } }
}
interface Ware { k: string; n: string; c: number; d: string }
const WARES: Ware[] = [{ k: 'parche.iman', n: 'Parche Imán', c: 60, d: PATCH.iman.text }, { k: 'parche.corcho', n: 'Parche Corcho', c: 90, d: PATCH.corcho.text }, { k: 'parche.zurcido', n: 'Parche Zurcido', c: 160, d: PATCH.zurcido.text }, { k: 'queso.1', n: 'Pedazo de queso', c: 180, d: 'Tres pedazos hacen un queso más de vida.' }, { k: 'lima.1', n: 'Limadura de hierro', c: 240, d: 'Para que Filo mejore la aguja.' }, { k: 'parche.relleno', n: 'Parche Relleno', c: 280, d: PATCH.relleno.text }, { k: 'ranura', n: 'Puntada extra', c: 320, d: 'Lugar para coser un punto más de parches.' }, { k: 'parche.brisa', n: 'Parche Brisa', c: 360, d: PATCH.brisa.text }, { k: 'queso.2', n: 'Pedazo de queso', c: 420, d: 'El último que le queda. Lo estaba por comer.' }];
function shopTick() {
  shadeAll(0.6); panel(50, 14, 284, 176); text(g, 'Tito Carretel', 64, 21, { k: 2, col: 0xfff4d8, col2: 0xffb860 }); text(g, `${S.btn} botones`, 320, 26, { al: 'r', col: GOLD }); const L = WARES.filter(w => !S.fl['tienda.' + w.k]); if (!L.length) wrap('Me compraste todo. Voy a tener que dormir la siesta.', VW / 2, 90, 220); sel = nav(Math.min(sel, Math.max(0, L.length - 1)), Math.max(1, L.length));
  L.forEach((w, i) => { const y = 46 + i * 12; if (tapped(56, y - 2, 272, 12)) { if (sel === i) press('ok'); sel = i; } text(g, w.n, 74, y, { col: i === sel ? GOLD : INK }); text(g, String(w.c), 320, y, { al: 'r', col: S.btn >= w.c ? INK : 0x9a5a60 }); if (i === sel) { g.fillStyle = '#e24a58'; g.fillRect(64, y + 2, 4, 4); } }); const w = L[sel]; if (w) { g.fillStyle = '#3a2c50'; g.fillRect(60, 160, 264, 1); typed(w.d, 999, 64, 166, 256, { col: DIM }); } exitBtn();
  if (hit('back') || hit('pause')) { next(); return; } if (w && hit('ok')) { if (S.btn < w.c) { snd('no'); return; } S.btn -= w.c; S.fl['tienda.' + w.k] = 1; if (w.k === 'ranura' || w.k.startsWith('parche')) got(w.k); else got(w.k.split('.')[0]); }
}
function trainTick() {
  const L = ROOMS.filter(r => S.fl['tren.' + r.id]); shadeAll(0.6); panel(92, 24, 200, 158); text(g, 'El Trencito', VW / 2, 32, { k: 2, al: 'c', col: 0xfff4d8, col2: 0xffb860 }); sel = nav(Math.min(sel, L.length - 1), L.length); sel = list(L.map(r => r.name ?? BIOME[r.biome].name), VW / 2, 60, sel, 14); if (L.length < 2) wrap('Cuando encuentres otra estación, te lleva.', VW / 2, 130, 180); exitBtn();
  if (hit('back') || hit('pause')) { open('play'); return; } if (hit('ok')) { const r = L[sel]; if (r.id === f.def.id) { open('play'); return; } snd('train'); fadeTo(() => { goRoom(r.id, { edge: 'l' }); const o = f.objs.find(q => q.label(f) === 'Trencito'); if (o) { p.x = o.x; p.y = o.y; f.safe = { x: p.x, y: p.y }; f.follow(true); } open('play'); }); }
}

// ---------- Cuadro a cuadro ----------
function hud() {
  spool(p); g.fillStyle = '#150d1e'; g.fillRect(40, 27, 7, 7); g.fillStyle = '#ffd070'; g.fillRect(41, 28, 5, 5); g.fillStyle = '#8a5a18'; g.fillRect(42, 30, 1, 1); g.fillRect(44, 30, 1, 1); text(g, String(S.btn), 51, 27, { out: OUT });
  if (!f.roam && (f.phase === 'fight' || f.phase === 'win')) { const W = 220, x = (VW - W) / 2, b = f.boss; bar += (b.ratio - bar) * 0.06; g.fillStyle = '#0d0818'; g.fillRect(x - 2, 202, W + 4, 7); g.fillStyle = '#2a1c38'; g.fillRect(x, 204, W, 3); g.fillStyle = '#ffe0b0'; g.fillRect(x, 204, Math.round(W * bar), 3); g.fillStyle = '#d23b4a'; g.fillRect(x, 204, Math.ceil(W * b.ratio), 3); text(g, DEFS[f.def.boss!].name, VW / 2, 192, { al: 'c', out: OUT }); boost.stage = b.stage; }
  if (!f.roam && f.phase === 'intro') { const d = DEFS[f.def.boss!], q = f.pt, a = clamp(Math.min((q - 40) / 20, (f.boss.introT - q) / 20), 0, 1), s = Math.round((1 - a) * 14); if (a > 0) { g.globalAlpha = a * 0.6; g.fillStyle = '#0d0818'; g.fillRect(0, 40, VW, 48); g.globalAlpha = 1; text(g, d.name, 24 - s, 47, { k: textW(d.name, 4) > 340 ? 2 : 4, col: 0xfff4d8, col2: 0xffb860, out: OUT, alpha: a }); text(g, d.title, 360 + s, 75, { al: 'r', out: OUT, alpha: a }); } }
  if (title.t > 0 && ui === 'play') { title.t--; const a = clamp(Math.min((200 - title.t) / 30, title.t / 40), 0, 1); text(g, title.s, VW / 2, 52, { k: textW(title.s, 4) > 360 ? 2 : 4, al: 'c', col: 0xfff4d8, col2: 0xffb860, out: OUT, alpha: a }); }
  if (note.t > 0) { note.t--; const a = clamp(Math.min((190 - note.t) / 12, note.t / 20), 0, 1), w = textW(note.s) + 20; g.globalAlpha = a * 0.8; g.fillStyle = '#0d0818'; g.fillRect((VW - w) >> 1, 184, w, 15); g.globalAlpha = 1; text(g, note.s, VW / 2, 188, { al: 'c', col: GOLD, alpha: a }); }
  const u = f.use; if (u && ui === 'play') { const s = `${say('Arriba', 'Arriba', 'Palanca arriba')}: ${u.label(f).toLowerCase()}`, x = clamp(u.x - f.cam, textW(s) / 2 + 8, VW - textW(s) / 2 - 8), y = Math.max(46, u.y - f.camY - 46 - Math.round(Math.sin(t * 0.08) * 1.5)); g.globalAlpha = 0.75; g.fillStyle = '#0d0818'; g.fillRect(Math.round(x - textW(s) / 2 - 5), y - 4, textW(s) + 10, 14); g.globalAlpha = 1; text(g, s, x, y - 1, { al: 'c' }); }
}
const sceneOf = (id: string, W: number) => id === 'noche' ? nocheScene(W) : scene(id, W);
let held = false;
/** Lo suelto en un cuarto de jefe: botones y la bolsa. */
function loose() { g.save(); g.translate(-Math.round(f.cam), 0); for (const o of f.objs) o.draw(g, f); f.drawCoins(g); g.restore(); }
export function tick(behind = false) {
  t++; S.time++; const frozen = ui !== 'play' || !!tr;
  if (ui === 'cine' || ui === 'mini' || ui === 'credits') { if (ui === 'cine') cineTick(); else if (ui === 'mini') miniTick(behind); else credits(); fades(); return; }
  if (tookBlur() && ui === 'play' && !tr && f.phase !== 'lose') open('pause');
  if (ui === 'play' && !tr) {
    if (hit('pause') && f.phase !== 'lose' && f.phase !== 'win') { open('pause'); snd('ok'); } else if (hit('map') && f.roam) { back = 'play'; open('map'); snd('ok'); }
    else { const hp = p.hp, inp = f.phase === 'win' ? noInput() : gameInput(); const up = inp.u && !held; held = inp.u;
      f.update(inp); if (p.hp < hp) { if (isTouch()) navigator.vibrate?.(30); dress(p, S); } else if (p.hp > hp) dress(p, S);
      if (up && f.use && f.phase === 'fight' && p.atkT === 0) { p.atkT = 0; p.abuf = 0; p.vx = 0; f.use.use(f); } if (ui === 'play') bosses(); if (jobs.length && ui === 'play') next(); if (f.exit && !tr && f.phase !== 'lose') crossing();
      if (f.phase === 'lose' && ++deadT === 1) { music('lose', 0.5); S.deaths++; } if (deadT === 100) fadeTo(wake); }
  } else if (tr) p.buffer(noInput());
  if (behind && ui === 'play' && !tr) return;
  if (f.grid) drawField(g, f); else drawWorld(g, f, sceneOf(f.def.boss!, f.W), f.def.boss! === 'gato' && f.roam ? 'x' : f.def.boss!), loose();
  const cerrando = !!f.def.boss && !f.roam && cierre(g, f, f.def.boss); if (!cerrando && (f.roam || f.phase !== 'win') && ui !== 'talk' && (!f.roam || ui === 'play')) hud();
  if (f.phase === 'lose' && deadT > 40) text(g, 'Te quedaste dormido…', VW / 2, 90, { k: 2, al: 'c', col: 0xffb0a0, col2: RED, out: OUT, alpha: clamp((deadT - 40) / 20, 0, 1) });
  const T: Partial<Record<Ui, () => void>> = { talk: talkTick, got: gotTick, pause: pauseTick, map: mapTick, bag: bagTick, bed: bedTick, shop: shopTick, train: trainTick }; if (!tr) T[ui]?.(); if (frozen && ui !== 'play') { /* lo no usado se descarta */ flush(); } fades();
}
/** Después de morir: los botones quedan donde caíste y te despertás en la última cama. */
function wake() { if (S.btn > 0) S.bag = { room: f.def.id, x: f.def.boss ? 44 : f.safe.x, y: f.def.boss ? FY : f.safe.y, n: S.btn }; S.btn = 0; for (const k in S.fl) if (k[0] === '†') delete S.fl[k]; keep(); jobs.length = 0; const r = ROOM[S.room] ? S.room : 'casita'; p.hp = 99; p.soul = 0; p.inv = 0; music(''); goRoom(r, { x: S.x || undefined, y: S.y || undefined, sit: !!S.x }); p.hp = p.maxHp; U.ghost = p.hp; if (S.x) open('bed'); else { start0(); open('play'); } }
const start0 = () => { const b = f.objs.find(q => q.label(f) === 'Descansar'); if (b) { p.x = b.x + 26; p.y = b.y; f.safe = { x: p.x, y: p.y }; f.follow(true); } };
function fades() { if (!tr) return; tr.t++; if (tr.t === 11) { const fn = tr.f; fn(); } const a = tr ? (tr.t <= 11 ? tr.t / 11 : 1 - (tr.t - 13) / 12) : 0; if (a > 0) { g.globalAlpha = Math.min(1, a); g.fillStyle = '#0b0813'; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; } if (tr && tr.t > 24) tr = null; }

// ---------- Entrada desde el título ----------
export function begin(i: number, onLeave: () => void, full: (() => void) | null, inFull: () => boolean, toFile: ((i: number) => void) | null = null) {
  slot = i; leave = onLeave; archivo = toFile; toggleFull = full; isFull = inFull; const s = load(i); S = s ?? fresh(); tr = null; jobs.length = 0; note.t = 0; f = undefined as never; p = undefined as never; t = 0;
  const r = ROOM[S.room] ? S.room : ROOMS[0].id; goRoom(r, { x: S.x || undefined, y: S.y || undefined, sit: !!S.x }); if (S.x) open('bed'); else { start0(); open('play'); } if (!s) { keep(); cine('intro', () => { p.sit = false; next(); }); }
}
export const slots = () => [0, 1, 2].map(load);
export const erase = wipe;
export { percent };
/** Datos que necesitan los controles táctiles. */
export const view = () => ({ on: ui === 'play' && !tr && f.phase !== 'lose', menu: ui !== 'play', p, cam: f?.cam ?? 0, camY: f?.camY ?? 0, sp: p?.ab.hook && (p.soul >= COST || !!f?.hookTo), heal: !!p && p.soul >= COST && p.hp < p.maxHp, ab: p?.ab });
/** Para pruebas y capturas: cargar un cuarto suelto con las habilidades que hagan falta. */
export const debug = { mini: (k: string, v = 0, l: string[] = []) => mini(escena(k, v, l), next), miniAt(k: string, v: number, l: string[], t: number) { const e = escena(k, v, l)!; if (t <= e.n) cuadro(g, e, t, 'Enter: saltear'); return e.n; }, got, doIt, field: () => f, save: () => S, ui: () => ui, cine, next, host, open, goRoom, rooms: ROOMS, test(d: RoomDef, ab: string[] = ABS) { const i = ROOMS.findIndex(r => r.id === d.id); if (i < 0) ROOMS.push(d); else ROOMS[i] = d; ROOM[d.id] = d; S = fresh(); S.ab = ab as never; slot = 9; tr = null; jobs.length = 0; f = undefined as never; p = undefined as never; goRoom(d.id, {}); title.t = 0; open('play'); return f; } };
