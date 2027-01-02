// Objetos de los cuartos: camas, gente, palancas, tesoros, plataformas y trampas.
import { T } from '../grid';
import { GLASS, Player, drawMouse, type Skin } from '../player';
import { Buf, clamp, hex, type Ctx } from '../px';
import { over } from '../world';
import { FOE } from './foes';
import { Field, Obj, type Foe } from './field';
import { PATCH } from './state';
import { BUST, NPCS } from './npcs';

export const OUT = 0x150d1e;
const memo = new Map<string, Buf>();
export function spr(k: string, w: number, h: number, f: (b: Buf) => void, ox = w >> 1, oy = h >> 1) { let b = memo.get(k); if (!b) { b = new Buf(w, h, ox, oy); f(b); b.outline(OUT).bake(); memo.set(k, b); } return b; }
export const put = (g: Ctx, b: Buf, x: number, y: number) => g.drawImage(b.cv, Math.round(x) - b.ox, Math.round(y) - b.oy);
const shine = (g: Ctx, x: number, y: number, t: number, c = '#fff0b0', r = 14) => { g.fillStyle = c; for (let i = 0; i < 5; i++) { const a = t * 0.025 + i * 1.257, q = r + Math.sin(t * 0.05 + i) * 3; if ((t + i * 13) % 50 < 34) g.fillRect(Math.round(x + Math.cos(a) * q), Math.round(y + Math.sin(a) * q * 0.8), 1 + (i & 1), 1 + (i & 1)); } };

/** Cama de caja de fósforos: guarda, cura y deja cambiar parches. */
class Bench extends Obj {
  hw = 15; hh = 10;
  label() { return 'Descansar'; } use(f: Field) { f.host.rest(this); }
  draw(g: Ctx, f: Field) { put(g, spr('cama', 44, 34, b => { b.rect(-16, -9, 32, 9, [0x7a3028, 0xb8483a, 0xe0705a]); b.rect(-16, -11, 32, 3, [0xd8b080, 0xf4e0b8]); b.ell(-9, -12, 6, 3, [0xb8a8c0, 0xf4ecf4]); b.poly([[-4, -12], [15, -12], [16, -5], [-3, -5]], [0x2c5a8a, 0x4a88b8, 0x8ac0dc]); for (const x of [1, 6, 11]) b.line(x, -12, x, -5, 0xffe0a0); b.rect(-19, -17, 4, 17, [0x8a5a38, 0xc89058]); b.rect(15, -13, 4, 13, [0x8a5a38, 0xc89058]); b.ell(-17, -18, 3, 3, [0xc89058, 0xffd070]); }, 22, 30), this.x, this.y); if (this.near) shine(g, this.x, this.y - 14, f.t, '#ffe9a0', 20); }
  init(f: Field) { f.lights.push({ x: this.x, y: this.y - 14, r: 60 }); }
}
/** Estación del trencito de juguete: viaje rápido. */
class Train extends Obj {
  hw = 22; hh = 12;
  update(f: Field) { if (this.near) f.S.fl['tren.' + f.def.id] = 1; }
  label() { return 'Trencito'; } use(f: Field) { f.host.train(this); }
  init(f: Field) { f.lights.push({ x: this.x, y: this.y - 20, r: 56 }); }
  draw(g: Ctx, f: Field) {
    g.fillStyle = '#5a4438'; for (let i = -34; i < 34; i += 7) g.fillRect(Math.round(this.x + i), this.y - 2, 4, 2); g.fillStyle = '#b8c4dc'; g.fillRect(Math.round(this.x - 36), this.y - 3, 72, 1);
    put(g, spr('tren', 70, 44, b => { b.rect(-26, -20, 22, 14, [0x1c4a6a, 0x2f78a0, 0x5ab0d0]); b.rect(-28, -23, 26, 4, [0xb8283f, 0xe2434c]); b.rect(-22, -17, 6, 6, 0xffe28a); b.rect(-13, -17, 6, 6, 0xffe28a); b.rect(-2, -16, 24, 10, [0x8a1f38, 0xc2303f, 0xf06a60]); b.ell(21, -11, 4, 5, [0x8a1f38, 0xf06a60]); b.rect(10, -24, 5, 9, [0x3a3048, 0x6a5a80]); b.rect(8, -26, 9, 3, 0x8a7aa0); b.ell(3, -17, 3, 3, [0xc89038, 0xffe08a]); for (const x of [-21, -9, 4, 17]) { b.ell(x, -4, 4, 4, [0x3a2a30, 0x8a6a58]); b.ell(x, -4, 1.6, 1.6, 0xffd070); } }, 35, 36), this.x, this.y - 2);
    g.fillStyle = '#d8d0e8'; for (let i = 0; i < 4; i++) { const u = ((f.t * 0.6 + i * 22) % 88) / 88; g.globalAlpha = 0.5 * (1 - u); const s = 2 + u * 6; g.fillRect(Math.round(this.x + 12 + Math.sin(u * 6 + i) * 3), Math.round(this.y - 30 - u * 26), Math.round(s), Math.round(s)); } g.globalAlpha = 1;
  }
}
const actor = new Player(), ab = new Buf(96, 80, 48, 56);
/** Dibuja a un ratón del pueblo con sus propios colores. */
export function folk(g: Ctx, x: number, y: number, face: number, t: number, skin: Skin, o: Partial<Player> = {}) {
  Object.assign(actor, new Player(), { age: Math.floor(t), tail: [-2 + Math.sin(t * 0.05), Math.sin(t * 0.07), -5 + Math.sin(t * 0.05 - 1) * 1.5, 1] }, o); if (!o.ab) actor.ab.atk = false; ab.clear(); drawMouse(ab, actor, skin); ab.outline(OUT); ab.blit(g, x, y, face < 0);
}
class Npc extends Obj {
  hw = 15; hh = 13;
  label() { return NPCS[this.a[0]]?.verb ?? 'Hablar'; } use(f: Field) { f.host.talk(this.a[0], this); }
  init(f: Field) { if (NPCS[this.a[0]]?.gone?.(f.S)) this.gone = true; }
  draw(g: Ctx, f: Field) { const n = NPCS[this.a[0]]; if (!n) return; const face = f.p.x < this.x ? -1 : 1; if (n.draw) n.draw(g, this.x, this.y, face, this.t, f); else folk(g, this.x, this.y, face, this.t, n.skin!); n.extra?.(g, this.x, this.y, face, this.t); }
}
class Sign extends Obj {
  hw = 11; hh = 11; label() { return 'Leer'; } use(f: Field) { f.host.talk(this.a[0], this); }
  draw(g: Ctx) { put(g, spr('nota', 26, 26, b => { b.rect(-1, -10, 2, 10, [0x6a4a38, 0x9a7050]); b.at(0, 0, -0.06); b.poly([[-8, -21], [8, -21], [8, -10], [-8, -10]], [0xc8b48c, 0xf0e0b8]); for (const y of [-18, -16, -14, -12]) b.line(-6, y, 4 + (y % 3), y, 0x8a7460); b.ell(0, -21, 1.6, 1.6, 0xe24a58); }, 13, 24), this.x, this.y); }
}
const once = (o: Obj, f: Field) => { if (f.flag(o.id)) o.gone = true; };
/** Habilidad nueva: flota sobre un carretel hasta que la agarran. */
export class Gift extends Obj {
  hw = 11; hh = 16; label() { return 'Agarrar'; }
  init(f: Field) { if (f.S.ab.includes(this.a[0] as never)) this.gone = true; f.lights.push({ x: this.x, y: this.y - 20, r: 70 }); }
  use(f: Field) { this.gone = true; f.host.get('ab.' + this.a[0], this); }
  draw(g: Ctx, f: Field) { put(g, spr('pedestal', 30, 20, b => { b.rect(-10, -3, 20, 3, [0x8a5a38, 0xd8a868]); b.rect(-7, -9, 14, 6, [0x8a1f38, 0xe2434c]); b.rect(-10, -12, 20, 3, [0x8a5a38, 0xd8a868]); }, 15, 17), this.x, this.y); const y = this.y - 25 + Math.sin(this.t * 0.05) * 2.5; shine(g, this.x, y, f.t, '#fff0b0', 15); gift(g, this.a[0], this.x, y); }
}
/** Íconos de las habilidades y piezas; también los usa el inventario. */
export function gift(g: Ctx, k: string, x: number, y: number) {
  put(g, spr('g.' + k, 30, 30, b => {
    if (k === 'atk') { b.line(-9, 9, 8, -8, 0xe8f0ff, 2); b.line(-9, 9, -6, 6, 0x8fa3c8); b.line(-10, 7, -6, 11, 0xe24a58, 2); b.px(-7, 7, 0x2a2440); }
    else if (k === 'dash') { b.ell(0, 0, 8, 8, [0x1c5a78, 0x3aa0c8, 0xa8f0f4]); b.ell(0, 0, 5.5, 5.5, [0x2f78a0, 0x6ac8e0]); for (const [q, r] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) b.ell(q, r, 1, 1, 0x123a50); b.line(-12, -3, -9, -3, 0xffffff); b.line(-13, 0, -9, 0, 0xffffff); b.line(-12, 3, -9, 3, 0xffffff); }
    else if (k === 'cling') { for (const s of [-1, 1]) { b.ell(s * 5, 2, 4, 5, [0x2f7a44, 0x56b050, 0xb0e880]); for (let i = -1; i <= 1; i++) b.ell(s * 5 + i * 3, -5 - (i ? 0 : 1), 1.7, 2, [0x56b050, 0xd0f8a0]); } }
    else if (k === 'hook') { b.ell(0, 2, 7, 6, [0x7a1228, 0xc42a3a, 0xf06a60]); for (let i = -2; i <= 2; i++) b.curve([[-6, 2 + i * 2], [0, 3.4 + i * 2], [6, 2 + i * 2]], 0.5, 0.5, 0x7a1228); b.curve([[5, -2], [9, -7], [4, -10]], 0.7, 0.7, 0xf06a60); b.line(4, -11, 10, -11, 0xe8f0ff); }
    else if (k === 'dj') { b.ell(0, 0, 4.4, 11, [0x6a4630, 0xa07850, 0xf0e0c0], 0.5); b.line(-5, 10, 5, -9, 0xfff4dc); b.line(-2, 2, -5, -1, 0x6a4630); b.line(1, -2, 5, 1, 0x6a4630); }
    else if (k === 'slam') { b.poly([[-7, 7], [-5, -6], [5, -6], [7, 7]], [0x6a7698, 0xb0bcd4, 0xf4f8ff]); b.ell(0, -6, 5, 2.6, [0xb0bcd4, 0xffffff]); b.rect(-8, 5, 17, 3, [0xc89038, 0xffe08a]); for (const [q, r] of [[-3, -2], [0, -2], [3, -2], [-4, 2], [0, 2], [4, 2]]) b.px(q, r, 0x6a7698); }
    else if (k === 'brasa') { b.ell(0, 2, 6.6, 7, [0xa82418, 0xe8501c, 0xff9a38]); b.poly([[-5, 0], [0, -12], [5, 0]], [0xe8501c, 0xff9a38]); b.ell(0, 3.4, 3.6, 4, [0xffb848, 0xfff4b0]); }
    else if (k === 'cuerda') { b.ell(-5, 0, 5, 5, [0x7a5420, 0xc89038, 0xffe08a]); b.ell(-5, 0, 2.4, 2.4, 0x2a1a14); b.rect(-1, -2, 12, 3, [0xc89038, 0xffe08a]); b.rect(7, 0, 3, 5, 0xc89038); }
    else if (k === 'minutero') { b.line(-3, 11, 2, -11, 0x2a2440, 3); b.line(-2, 10, 3, -10, 0xc8d4f0, 2); b.ell(-1, 7, 3, 3, [0x6a7698, 0xe8f0ff]); }
    else if (k === 'horaria') { b.line(-3, 8, 2, -5, 0xc89038, 3); b.poly([[-2, -4], [6, -4], [4, -11]], [0xc89038, 0xffe08a]); b.ell(-2, 6, 3.4, 3.4, [0xc89038, 0xffe08a]); }
    else if (k === 'queso') { b.poly([[-8, 2], [6, -7], [8, 1]], [0xffd850, 0xfff0a0]); b.poly([[-8, 2], [8, 1], [8, 8], [-8, 8]], [0xe08a1c, 0xffc83a]); b.ell(-2, 5, 2, 1.7, 0xb06410); b.ell(4, 4, 1.6, 1.4, 0xb06410); }
    else if (k === 'ranura') { b.ell(0, 0, 7, 7, [0x2c5a8a, 0x8ac0dc]); b.line(-4, -4, 4, 4, 0xffffff); b.line(4, -4, -4, 4, 0xffffff); }
    else if (k === 'lima') { b.ell(0, 3, 8, 5, [0x3a4058, 0x6a7698]); for (let i = 0; i < 9; i++) b.line(-6 + i * 1.5, 2 - (i % 3) * 2, -5 + i * 1.5, -5 + ((i * 5) % 7), 0xd8e4f8); }
    else if (PATCH[k]) { const c = PATCH[k].col; b.at(0, 0, 0.12); b.poly([[-8, -8], [8, -8], [8, 8], [-8, 8]], [c, c]); for (let i = -7; i < 8; i += 3) { b.px(i, -9, 0xfff4d8); b.px(i, 9, 0xfff4d8); b.px(-9, i, 0xfff4d8); b.px(9, i, 0xfff4d8); } sym(b, k); }
  }), x, y);
}
function sym(b: Buf, k: string) {
  const d = 0x1c1226, w = 0xffffff;
  if (k === 'iman') { b.curve([[-4, -5], [-4, 1], [0, 4], [4, 1], [4, -5]], 1.3, 1.3, 0xc2303f); b.px(-4, -5, w); b.px(4, -5, w); } else if (k === 'zurcido') { b.line(0, -5, 0, 5, 0xc2303f, 2); b.line(-5, 0, 5, 0, 0xc2303f, 2); } else if (k === 'largo') b.line(-6, 6, 6, -6, d, 2); else if (k === 'hilandera') { b.ell(0, 0, 4.5, 4.5, 0x7a1228); b.line(-4, -1, 4, -1, w); b.line(-4, 2, 4, 2, w); }
  else if (k === 'corcho') { b.rect(-4, -5, 8, 10, [0x8a5a30, 0xe0b070]); } else if (k === 'brisa') { b.curve([[-6, -2], [1, -2], [3, -5]], 0.7, 0.7, d); b.curve([[-6, 2], [3, 2], [5, 5]], 0.7, 0.7, d); } else if (k === 'erizo') for (let i = 0; i < 8; i++) b.line(0, 0, Math.cos(i * 0.785) * 6, Math.sin(i * 0.785) * 6, w); else if (k === 'coraje') { b.ell(-2.3, -2, 2.8, 2.8, w); b.ell(2.3, -2, 2.8, 2.8, w); b.poly([[-5, -1], [5, -1], [0, 6]], w); } else if (k === 'relleno') { b.poly([[-5, 1], [4, -4], [5, 0]], 0x8a5010); b.rect(-5, 1, 11, 4, 0x8a5010); } else if (k === 'filoso') { b.poly([[-5, 5], [5, -6], [-1, 6]], d); }
}
class Item extends Obj { // queso:, parche:clave, lima:, pieza:
  hw = 9; hh = 9; key = '';
  init(f: Field) { once(this, f); this.key = this.a[0] === 'parche' ? this.a[1] : this.a[0]; }
  update(f: Field) { if (this.near) { this.gone = true; f.setFlag(this.id); f.host.get(this.a[0] === 'parche' ? 'parche.' + this.a[1] : this.a[0], this); } }
  draw(g: Ctx, f: Field) { const y = this.y - 11 + Math.sin(this.t * 0.06) * 1.8; gift(g, this.key, this.x, y); shine(g, this.x, y, f.t); }
}
/** Ratoncito perdido, encerrado en un frasco. */
class Lost extends Obj {
  hw = 12; hh = 13; free = 0; init(f: Field) { once(this, f); }
  struck(f: Field) { if (this.free) return false; this.free = 1; f.snd('clink'); f.snd('squeak'); f.fx(26, this.x, this.y - 13, [0xc8f0ff, 0xffffff, 0x8ac0dc], 3, 0.1, 40); f.quake(3); f.setFlag(this.id); f.S.lost++; f.host.get('perdido', this); return true; }
  update(f: Field) { if (this.free) { this.free++; if (this.free % 22 === 1) f.snd('squeak'); if (this.free > 110) this.gone = true; } else if (this.t % 160 === 0 && Math.hypot(f.p.x - this.x, f.p.y - this.y) < 260) f.snd('squeak'); }
  draw(g: Ctx) {
    const jump = this.free ? Math.abs(Math.sin(this.free * 0.16)) * 9 : Math.abs(Math.sin(this.t * 0.07)) * 1.5, run = this.free > 50 ? (this.free - 50) * 1.6 : 0;
    put(g, spr('bebe', 22, 20, b => { b.curve([[-4, -2], [-8, -3], [-9, -7]], 0.7, 0.5, 0xe88a98); b.ell(0, -4, 4.6, 4, [0xa08890, 0xe0d0d4, 0xfff4f0]); b.ell(-2, -9, 2.6, 2.8, [0xe88a98, 0xf8b4b4]); b.ell(3, -9, 2.6, 2.8, [0xe88a98, 0xf8b4b4]); b.px(2, -5, 0x1c1226); b.px(2, -4, 0x1c1226); b.px(5, -4, 0xe0566e); }, 11, 16), this.x + run, this.y - 2 - jump);
    if (!this.free) { g.globalAlpha = 0.5; put(g, spr('frasco', 34, 36, b => { b.rect(-10, -22, 20, 22, [0x8ac0dc, 0x4a7a98]); b.rect(-8, -20, 2, 17, 0xffffff); b.rect(-5, -20, 1, 9, 0xe8f8ff); }, 17, 32), this.x, this.y); g.globalAlpha = 1; put(g, spr('tapa', 30, 12, b => b.rect(-11, -3, 22, 5, [0xa82c3c, 0xe2605c])), this.x, this.y - 24); }
  }
}
/** Montón de botones: a los golpes suelta plata. */
class Pile extends Obj {
  hw = 11; hh = 7; hp = 3; init(f: Field) { once(this, f); }
  struck(f: Field) { this.hp--; f.snd('clink'); const n = +(this.a[0] ?? 15); f.drop(this.x, this.y - 10, Math.ceil(n / 3)); if (this.hp <= 0) { this.gone = true; f.setFlag(this.id); f.snd('pop'); } return true; }
  draw(g: Ctx) { put(g, spr('pila', 32, 22, b => { const C = [0xd8c0a8, 0x7ac0e8, 0xffd070, 0xe2605c, 0x9ad05c]; for (let i = 0; i < 11; i++) { const x = ((i * 7) % 19) - 9, y = -2 - Math.floor(i / 4) * 3, c = C[i % 5]; b.ell(x * (1 - Math.floor(i / 4) * 0.25), y, 3.4, 2.4, [c, c]); b.px(x * (1 - Math.floor(i / 4) * 0.25), y, OUT); } }, 16, 17), this.x, this.y); }
}
/** Palanca o campanita: abre las rejas del cuarto o una puerta lejana. */
class Lever extends Obj {
  hw = 9; hh = 11; on = false; ani = 0;
  init(f: Field) { this.on = !!f.flag(this.a[0]); }
  struck(f: Field) { if (this.on) return false; this.on = true; this.ani = 14; f.snd('lever'); f.quake(3); f.fx(8, this.x, this.y - 10, [0xffe9a0, 0xffffff], 2); f.setFlag(this.a[0]); return true; }
  update() { if (this.ani > 0) this.ani--; }
  draw(g: Ctx) { const k = this.on ? 1 - this.ani / 14 : 0; put(g, spr('pal' + Math.round(k * 4), 34, 30, b => { b.rect(-8, -5, 16, 5, [0x4a3a48, 0x8a7088]); const a = -2.1 + Math.round(k * 4) * 0.27 * 1.4; b.cap(0, -4, Math.cos(a) * 15, -4 + Math.sin(a) * 15, 1.5, 1.2, [0x8a5a38, 0xd8a868]); b.ell(Math.cos(a) * 15, -4 + Math.sin(a) * 15, 3.4, 3.4, this.on ? [0x4a8a3c, 0xb0e880] : [0x9a1f30, 0xf06a60]); }, 17, 26), this.x, this.y); }
}
/** Campanita alta: solo se alcanza lanzando la aguja. */
class Bell extends Lever {
  hw = 8; hh = 8;
  draw(g: Ctx) { const s = this.ani > 0 ? Math.sin(this.ani * 1.4) * 0.5 : 0; put(g, spr('camp' + Math.round(s * 6) + this.on, 28, 28, b => { b.line(0, -14, 0, -10, 0x8a5a28); b.at(0, 0, Math.round(s * 6) / 6, 1, 1, 0, -12); b.ell(0, -8, 5, 5, this.on ? [0x6a7698, 0xb0bcd4] : [0xa86a1c, 0xffd060, 0xfff0b0]); b.rect(-7, -5, 15, 3, this.on ? 0x6a7698 : 0xc89038); b.ell(0, -1, 1.8, 1.8, 0x7a5420); }, 14, 20), this.x, this.y); }
}
/** Emboscada: se cierran las rejas hasta vencer a todos. a[0] = oleadas «bicho,bicho/bicho». */
class Ambush extends Obj {
  hw = 30; hh = 40; wave = -1; wait = 0; list: string[][] = []; mine: Foe[] = []; // solo cuentan los suyos: afuera de las rejas puede quedar cualquiera
  init(f: Field) { once(this, f); this.list = this.a[0].split('/').map(s => s.split(',')); }
  label() { return ''; }
  update(f: Field) {
    if (this.wave < 0) { if (this.near && f.p.ground) { this.wave = 0; this.wait = 40; f.lock(true); f.host.note('¡Emboscada!'); } return; }
    if (this.wait > 0) { if (--this.wait === 0) { const L = this.list[this.wave]; L.forEach((k, i) => { const x = this.x + (i - (L.length - 1) / 2) * 70, e = FOE[k]; if (!e) return; const c = clamp(x, 40, f.W - 40), q = new e(c, this.y); f.foes.push(q); this.mine.push(q); f.ring(c, this.y - 12, 0xe86a50, 26); f.fx(14, c, this.y - 10, [0x2a1838, 0x6b4a80, 0xffffff], 2.4); f.snd('screech'); }); } return; }
    const X = f.shut.map(q => q[0] * T), a = Math.min(...X) + T, b = Math.max(...X); this.mine = this.mine.filter(e => !e.dead && f.foes.includes(e));
    for (const e of this.mine) if (e.x < a || e.x > b || e.y > f.H || e.y < 0) { e.x = this.x; e.y = this.y; e.vx = e.vy = 0; } // ninguno puede quedar donde no se lo alcance
    if (!this.mine.length) { this.wave++; if (this.wave >= this.list.length) { this.gone = true; f.setFlag(this.id); f.lock(false); f.drop(this.x, this.y - 30, 25); f.snd('item'); } else this.wait = 40; }
  }
}
/** Plataforma que va y viene: plat:dx:dy:pasos:ancho (en baldosas). */
class Mover extends Obj {
  hw = 0; hh = 0; w = 48; ox = 0; oy = 0; px = 0; py = 0; q = { x: 0, y: 0, w: 48, vx: 0, vy: 0 };
  init() { this.w = +(this.a[3] ?? 3) * T; this.ox = this.x - 8; this.oy = this.y - T; this.q.w = this.w; this.q.x = this.px = this.ox; this.q.y = this.py = this.oy; }
  update(f: Field) { const n = +(this.a[2] ?? 200), u = (1 - Math.cos((f.pt / n) * Math.PI * 2)) / 2, x = this.ox + +(this.a[0] ?? 0) * T * u, y = this.oy + +(this.a[1] ?? 0) * T * u; this.q.vx = x - this.q.x; this.q.vy = y - this.q.y; this.q.x = x; this.q.y = y; f.plats.push(this.q); }
  draw(g: Ctx, f: Field) { const { x, y } = this.q; g.fillStyle = '#5a4a68'; for (const o of [6, this.w - 7]) for (let j = 2; j < 40; j += 4) g.fillRect(Math.round(x + o), Math.round(y - j), 1, 2); slab(g, x, y, this.w, f); }
}
function slab(g: Ctx, x: number, y: number, w: number, _f: Field) { x = Math.round(x); y = Math.round(y); g.fillStyle = '#150d1e'; g.fillRect(x - 1, y - 1, w + 2, 9); g.fillStyle = '#9a6448'; g.fillRect(x, y, w, 7); g.fillStyle = '#e0a870'; g.fillRect(x, y, w, 2); g.fillStyle = '#5a3030'; g.fillRect(x, y + 5, w, 2); g.fillStyle = '#ffe08a'; g.fillRect(x + 5, y + 3, 2, 2); g.fillRect(x + w - 7, y + 3, 2, 2); }
/** Plataforma que se cae al pisarla y vuelve al rato. */
class Crumb extends Obj {
  hw = 0; hh = 0; w = 32; s = 0; q = { x: 0, y: 0, w: 32 };
  init() { this.w = +(this.a[0] ?? 2) * T; this.q = { x: this.x - 8, y: this.y - T, w: this.w }; }
  update(f: Field) { if (this.s > 0) { this.s++; if (this.s === 30) { f.snd('pop'); f.fx(14, this.q.x + this.w / 2, this.q.y + 3, [0xcdbfae, 0x8a7a70], 2, 0.1, 30); } if (this.s > 150) { this.s = 0; f.ring(this.q.x + this.w / 2, this.q.y + 3, 0xcdbfae, 14); } } else if (f.p.on === this.q) { this.s = 1; f.snd('land'); } if (this.s < 30) f.plats.push(this.q); }
  draw(g: Ctx, f: Field) { if (this.s >= 30) return; const j = this.s ? Math.round(Math.sin(this.s * 1.7)) : 0, x = this.q.x + j, y = this.q.y; g.fillStyle = '#150d1e'; g.fillRect(x - 1, y - 1, this.w + 2, 7); g.fillStyle = '#b89a78'; g.fillRect(x, y, this.w, 5); g.fillStyle = '#f0dcb0'; g.fillRect(x, y, this.w, 2); g.fillStyle = '#6a5040'; for (let i = 5; i < this.w; i += 9) { g.fillRect(x + i, y + 1, 1, 4); g.fillRect(x + i + 2, y + 3, 2, 1); } void f; }
  reset() { this.s = 0; }
}
/** Vela o farolito: solo luz. */
class Candle extends Obj {
  hw = 0; hh = 0; init(f: Field) { f.lights.push({ x: this.x, y: this.y - 16, r: 78 }); }
  draw(g: Ctx) { put(g, spr('vela' + ((this.t >> 3) & 3), 14, 30, b => { const f = (this.t >> 3) & 3; b.rect(-3, -10, 6, 10, [0xc8b8a0, 0xfff4dc]); b.ell(-2, -9, 1.3, 2.4, 0xfff4dc); b.rect(0, -13, 1, 3, 0x3a2024); b.ell(0, -16, 2.4, 4 + (f & 1), [0xe0601c, 0xffb030, 0xffffd0]); b.rect(-5, -2, 10, 2, [0x8a5a28, 0xd8a850]); }, 7, 26), this.x, this.y); g.globalAlpha = 0.1; g.fillStyle = '#ffb050'; for (const r of [26, 18, 10]) { g.beginPath(); g.arc(this.x, this.y - 16, r + Math.sin(this.t * 0.2) * 1.5, 0, 7); g.fill(); } g.globalAlpha = 1; }
}
/** Zona invisible que dispara una cinemática una sola vez: cine:id. */
class Scene extends Obj {
  hw = 24; hh = 60; init(f: Field) { this.id = 'cine.' + this.a[0]; once(this, f); }
  update(f: Field) { if (this.near && f.p.ground) { this.gone = true; f.setFlag(this.id); f.host.cine(this.a[0]); } }
}
/** Chorro de vapor que se prende y se apaga: vapor:alto:prendido:apagado:desfase. */
class Steam extends Obj {
  hw = 0; hh = 0; h = 48; on = false;
  init() { this.h = +(this.a[0] ?? 3) * T; }
  update(f: Field) { const n = +(this.a[1] ?? 60), m = +(this.a[2] ?? 70), k = (f.pt + +(this.a[3] ?? 0)) % (n + m), was = this.on; this.on = k >= m; if (this.on && !was && Math.abs(f.p.x - this.x) < 220) f.snd('flame'); const p = f.p; if (this.on && k > m + 5 && p.inv <= 0 && over(p.body(), { x: this.x - 5, y: this.y - this.h, w: 10, h: this.h })) f.hurt(1, this.x - p.face); this.k = k - m; }
  k = 0;
  draw(g: Ctx) { put(g, spr('cano', 22, 12, b => { b.rect(-7, -5, 14, 5, [0x3a4058, 0x7a86a8]); b.rect(-5, -7, 10, 3, 0x9aa4c4); }, 11, 9), this.x, this.y); const warn = !this.on && this.k > -18; if (!this.on && !warn) return; const H = warn ? 8 : Math.min(this.h, this.k * 9); for (let i = 0; i < H; i += 4) { const u = i / this.h, w = 3 + u * 7 + Math.sin(i * 0.4 - this.t * 0.7) * 2; g.globalAlpha = (warn ? 0.35 : 0.75) * (1 - u * 0.7); g.fillStyle = i % 8 ? '#ffffff' : '#c8d8f0'; g.fillRect(Math.round(this.x - w / 2), Math.round(this.y - 8 - i), Math.round(w), 4); } g.globalAlpha = 1; }
}
/** Péndulo del reloj: pendulo:largo:pasos:desfase. Cuelga del punto donde está. */
class Pendulum extends Obj {
  hw = 0; hh = 0; L = 90; bx = 0; by = 0; init() { this.L = +(this.a[0] ?? 6) * T; }
  update(f: Field) { const n = +(this.a[1] ?? 170), a = Math.sin(((f.pt + +(this.a[2] ?? 0)) / n) * Math.PI * 2) * 0.95; this.bx = this.x + Math.sin(a) * this.L; this.by = this.y - T + Math.cos(a) * this.L; const p = f.p; if (p.inv <= 0 && Math.hypot(p.x - this.bx, p.y - 7 - this.by) < 17) f.hurt(1, this.bx); if (Math.abs(a) < 0.03 && Math.abs(p.x - this.x) < 200) f.snd('tick'); }
  draw(g: Ctx) { const n = Math.round(this.L); g.fillStyle = '#c89038'; for (let i = 0; i < n; i += 1) g.fillRect(Math.round(this.x + (this.bx - this.x) * i / n), Math.round(this.y - T + (this.by - this.y + T) * i / n), 2, 1); put(g, spr('pend', 38, 38, b => { b.ell(0, 0, 14, 14, [0x7a5420, 0xc89038, 0xffe08a]); b.ell(0, 0, 9, 9, [0xa87028, 0xffd878]); b.ell(-3, -3, 3, 2.4, 0xfff4c8); }), this.bx, this.by); }
}
/** La aspiradora: persigue de izquierda a derecha. Si te toca, te suelta un poco más adelante de ella. */
class Vacuum extends Obj {
  hw = 30; hh = 200; on = false; x0 = 0; done = false;
  init(f: Field) { this.x0 = this.x; if (f.flag('aspiradora')) this.gone = true; }
  /** Después de un golpe se retoma ahí mismo, con ventaja. */
  reset(f: Field) { if (this.on && !this.done) this.x = Math.max(this.x0, f.p.x - 215); }
  update(f: Field) {
    const p = f.p; if (!this.on) { f.chase = false; if (p.x > this.x0 + 150) { this.on = true; this.x = Math.max(this.x0, f.cam - 70); f.safe = { x: this.x0 + 130, y: f.grid!.floor(this.x0 + 130, this.y - 40) }; f.chase = true; f.snd('roar'); f.quake(8); } return; }
    f.chase = true; const end = f.W - 190; if (this.x < end && p.x < f.W - 60) this.x += clamp(1.72 + (p.x - this.x - 190) * 0.006, 1.6, 2.5); else if (!this.done) { this.done = true; f.chase = false; f.setFlag('aspiradora'); f.snd('boom'); f.quake(12); f.fx(40, this.x + 30, this.y - 40, [0xffffff, 0xffd070, 0x6a7698], 4, 0.05, 50); f.host.note('La aspiradora se desenchufó'); } else return;
    if (this.t % 16 === 0) f.snd('motor'); f.quake(1.6); if (p.x < this.x + 46) { p.inv = 0; f.hazard(); } else if (p.x < this.x + 150 && p.hurtT <= 0 && f.hazT <= 0) { f.wind = -0.35; }
    if (!f.quiet && this.t % 2 === 0) f.fx(1, this.x + 150 + Math.random() * 60, this.y - Math.random() * 130, [0xcdbfae, 0x9a8a80], 0.4, 0, 20);
  }
  over(g: Ctx, f: Field) {
    const x = Math.round(this.x + (this.done ? 0 : Math.sin(this.t * 0.9) * 1.2)), y = this.y; put(g, spr('aspi', 150, 190, b => { b.rect(-64, -150, 70, 120, [0x3a1020, 0x7a1c30, 0xb83a44]); b.ell(-29, -150, 35, 26, [0x7a1c30, 0xb83a44, 0xe8747a]); b.rect(-64, -96, 70, 7, 0xffd070); b.ell(-20, -122, 11, 11, [0xe8d070, 0xffffff]); b.ell(-17, -120, 4, 6, 0x1c1226); b.line(-34, -140, -10, -132, 0x1c1226, 3); b.rect(-66, -30, 112, 26, [0x1c1828, 0x3a3450, 0x6a6088]); b.poly([[40, -30], [66, -12], [66, -2], [40, -4]], [0x3a3450, 0x8a80a8]); for (let i = 0; i < 9; i++) b.line(44 + i * 2.6, -4, 42 + i * 2.6, 0, 0xffffff); b.ell(-50, -8, 10, 9, [0x1c1828, 0x5a5270]); b.ell(14, -8, 10, 9, [0x1c1828, 0x5a5270]); b.curve([[-40, -170], [-60, -184], [-72, -160]], 5, 4, [0x1c1828, 0x4a4260]); }, 75, 188), x, y);
    if (!this.done && this.on) { g.fillStyle = '#ffffff'; for (let i = 0; i < 12; i++) { const u = ((this.t * 2 + i * 31) % 100) / 100; g.globalAlpha = u * 0.5; g.fillRect(Math.round(x + 66 + (1 - u) * 90), Math.round(y - 8 - ((i * 47) % 70) * (1 - u * 0.7)), Math.round(5 + u * 10), 1); } g.globalAlpha = 1; } void f;
  }
}
/** Lo que se te cayó al morir. */
export class Bag extends Obj {
  hw = 9; hh = 9; update(f: Field) { if (this.near && this.t > 20) { this.gone = true; const n = f.S.bag?.n ?? 0; f.S.bag = null; f.S.btn += n; f.snd('item'); f.fx(20, this.x, this.y - 8, [0xffd070, 0xffffff], 2.4); f.host.note(`Recuperaste ${n} botones`); f.host.save(); } }
  draw(g: Ctx, f: Field) { const y = this.y - 10 + Math.sin(this.t * 0.06) * 2; put(g, spr('bolsa', 24, 24, b => { b.ell(0, 2, 7, 6.4, [0x7a1228, 0xb8283f, 0xe2605c]); b.poly([[-4, -7], [4, -7], [2, -2], [-2, -2]], [0xb8283f, 0xf06a60]); b.line(-4, -3, 4, -3, 0xffd070); b.ell(0, 3, 2.4, 2.4, 0xffd070); }), this.x, y); shine(g, this.x, y, f.t, '#ff9a90', 12); }
}
/** Reja que solo se abre con una bandera (se dibuja como baldosa G); acá, el cartel del porqué. */
class Lock extends Obj { hw = 14; hh = 16; label(f: Field) { return f.flag(this.a[1]) ? '' : 'Mirar'; } use(f: Field) { f.host.talk(this.a[0], this); } }
/** Por dónde se vuelve del reloj al pasillo. */
class Hatch extends Obj {
  hw = 12; hh = 16; label() { return 'Salir'; } use(f: Field) { f.host.talk('salir', this); }
  init(f: Field) { f.lights.push({ x: this.x, y: this.y - 20, r: 60 }); }
  draw(g: Ctx) { put(g, spr('puertita', 44, 60, b => { b.rect(-15, -48, 30, 48, [0xffe08a, 0xc89038, 0x7a5420]); b.rect(-12, -45, 24, 45, [0xfff4d0, 0xf0c070, 0xb87838]); b.rect(-1, -45, 2, 45, 0xc89038); b.ell(7, -22, 2, 2, 0x7a5420); }, 22, 56), this.x, this.y); }
}
/** El gran reloj del pasillo. */
class Clock extends Obj {
  hw = 22; hh = 20; label(f: Field) { return f.flag('boss.cucu') ? (f.flag('boss.gato') && !f.flag('boss.noche') ? 'Entrar' : '') : 'Mirar'; } use(f: Field) { f.host.talk('reloj', this); }
  draw(g: Ctx, f: Field) {
    put(g, spr('reloj', 110, 200, b => { b.poly([[-38, -150], [0, -186], [38, -150]], [0x4a2418, 0x8a5030, 0xb87848]); b.rect(-34, -152, 68, 152, [0x3a1c14, 0x5a3020, 0x7a4630]); b.rect(-40, -8, 80, 8, [0x4a2418, 0xa06840]); b.rect(-38, -154, 76, 5, [0x8a5030, 0xd8a060]); b.ell(0, -118, 27, 27, [0x7a5420, 0xc89038, 0xffe08a]); b.ell(0, -118, 23, 23, [0xd8ccb0, 0xf8f0d8]); for (let i = 0; i < 12; i++) b.rect(Math.cos(i * 0.5236) * 19 - 1, -118 + Math.sin(i * 0.5236) * 19 - 1, 2, 2, 0x3a1c14); b.rect(-19, -82, 38, 66, [0x140c18, 0x241828]); b.rect(-21, -84, 42, 2, 0xc89038); b.rect(-21, -16, 42, 2, 0xc89038); b.rect(-21, -84, 2, 70, 0xc89038); b.rect(20, -84, 2, 70, 0xc89038); b.rect(-7, -170, 14, 12, 0x241018); }, 55, 196), this.x, this.y);
    const on = f.flag('boss.noche'), a = on ? f.t * 0.01 : 0, c = f.S.fl; g.fillStyle = '#2a1a24'; const hand = (ang: number, L: number, w: number) => { for (let i = 0; i < L; i++) g.fillRect(Math.round(this.x + Math.cos(ang) * i - w / 2), Math.round(this.y - 118 + Math.sin(ang) * i - w / 2), w, w); };
    if (c['cucu.armado'] || c['boss.cucu']) { hand(a / 12, 12, 3); hand(-1.57 + a, 19, 2); } const s = on ? Math.sin(f.t * 0.05) * 0.4 : 0; g.fillStyle = '#c89038'; for (let i = 0; i < 46; i++) g.fillRect(Math.round(this.x + Math.sin(s) * i), Math.round(this.y - 80 + i), 1, 1); g.fillRect(Math.round(this.x + Math.sin(s) * 48) - 5, this.y - 38, 11, 11);
    if (f.flag('boss.gato') && !on) { g.globalAlpha = 0.4 + Math.sin(f.t * 0.06) * 0.25; g.fillStyle = '#8a5ac8'; g.fillRect(this.x - 18, this.y - 81, 37, 64); g.globalAlpha = 1; }
  }
}
/** Argolla para el hilo. */
export function drawRing(g: Ctx, r: { x: number; y: number }, on: boolean, t: number) {
  put(g, spr('argolla', 22, 22, b => { for (let i = 0; i < 16; i++) b.ell(Math.cos(i * 0.3927) * 5.5, Math.sin(i * 0.3927) * 5.5, 1.5, 1.5, [0xa86a1c, 0xffe08a]); b.rect(-1, -10, 2, 4, 0x8a7088); }), r.x, r.y);
  if (on) { g.fillStyle = '#9cf4ff'; const q = 11 + Math.round(Math.sin(t * 0.15) * 1.5); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.fillRect(r.x + a * q - (a > 0 ? 3 : 0), r.y + b * q, 4, 1); g.fillRect(r.x + a * q, r.y + b * q - (b > 0 ? 3 : 0), 1, 4); } }
}

type Mk = new (x: number, y: number, a: string[], id: string) => Obj;
export const OBJ: Record<string, Mk> = { cama: Bench, tren: Train, npc: Npc, nota: Sign, ab: Gift, queso: Item, lima: Item, parche: Item, pieza: Item, perdido: Lost, pila: Pile, palanca: Lever, campana: Bell, emboscada: Ambush, plat: Mover, cae: Crumb, vela: Candle, cine: Scene, vapor: Steam, pendulo: Pendulum, aspiradora: Vacuum, cerrado: Lock, reloj: Clock, puertita: Hatch };
/** Letras que significan lo mismo en todos los cuartos. */
export const COMMON: Record<string, string> = { C: 'cama', T: 'tren', q: 'queso', l: 'lima', P: 'perdido', $: 'pila:15', i: 'vela' };

/** Lee el mapa, separa los objetos de las baldosas y arma el cuarto. */
export function populate(f: Field) {
  const d = f.def, g = f.grid; if (!g) return; const n: Record<string, number> = {};
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    const c = g.c[y][x]; if ('#=^v~XBWG.'.includes(c)) { if (c === 'G' && d.e?.G && f.flag(d.e.G)) g.c[y][x] = '.'; if ('BXW'.includes(c) && f.flag(`${d.id}@${x},${y}`)) f.smash(x, y, false); continue; }
    g.c[y][x] = c === 'H' && !(d.e?.H && f.flag(d.e.H)) ? 'G' : '.'; if (c === 'H') continue; if (c === 'O') { f.rings.push({ x: x * T + 8, y: y * T + 8 }); continue; } if (c === 'g') { f.shut.push([x, y]); continue; }
    const s = d.e?.[c] ?? COMMON[c]; if (!s) { if (c !== ' ') console.warn(`${d.id}: letra ${c} sin definir en ${x},${y}`); continue; }
    const [k, ...a] = s.split(':'), X = x * T + 8, Y = (y + 1) * T; n[k] = (n[k] ?? 0) + 1; const id = `${d.id}.${k}${n[k]}`;
    if (FOE[k]) { if (!f.S.fl['†' + id]) { const e = new FOE[k](X, Y); (e as { id?: string }).id = id; f.foes.push(e); } continue; }
    const M = OBJ[k]; if (!M) { console.warn(`${d.id}: no existe ${k}`); continue; } f.objs.push(new M(X, Y, ['queso', 'lima', 'parche', 'pieza'].includes(k) ? [k === 'pieza' ? a[0] : k, ...a] : a, id));
  }
  // las baldosas rotas se buscan de nuevo: al romper un grupo se guarda solo la primera
  for (const k in f.S.fl) if (k.startsWith(d.id + '@')) { const [x, y] = k.slice(d.id.length + 1).split(',').map(Number); if ('BXW'.includes(g.at(x, y))) f.smash(x, y, false); }
  for (const o of f.objs) o.init(f); f.objs = f.objs.filter(o => !o.gone);
}
export { GLASS, hex, BUST };
