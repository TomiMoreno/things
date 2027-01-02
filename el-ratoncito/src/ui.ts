// Piezas de interfaz que comparten el modo Jefes y el modo Historia.
import { setVol, snd, toggleVol, vol } from './audio';
import { device, hit, press, tapped } from './input';
import { COST, MAXSOUL, Player, drawMouse } from './player';
import { Buf, text, textW, type Ctx } from './px';
import { VH, VW } from './world';

/** Lienzo de baja resolución donde se dibuja todo. U.t: pasos desde que empezó la pantalla; U.ghost: vida que se va apagando en el HUD. */
export const low = document.createElement('canvas'); low.width = VW; low.height = VH; export const g: Ctx = low.getContext('2d')!;
export const U = { t: 0, ghost: 0, tall: false };
export const isTouch = () => device === 'touch', say = (key: string, pad: string, touch: string) => isTouch() ? touch : device === 'pad' ? pad : key;
export const mm = (f: number) => { const s = f / 60; return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}.${Math.floor((s * 10) % 10)}`; };

// ---------- Elementos de dibujo ----------
export const INK = 0xf4ead8, DIM = 0x9a8fb0, GOLD = 0xffd070, RED = 0xe24a58, OUT = 0x150d1e;
export function panel(x: number, y: number, ww: number, h: number) { g.fillStyle = '#0d0818'; g.fillRect(x, y, ww, h); g.fillStyle = '#5a4870'; g.fillRect(x + 2, y, ww - 4, 1); g.fillRect(x + 2, y + h - 1, ww - 4, 1); g.fillRect(x, y + 2, 1, h - 4); g.fillRect(x + ww - 1, y + 2, 1, h - 4); g.fillStyle = '#2a1f3c'; g.fillRect(x + 2, y + 2, ww - 4, 1); }
const mini = new Map<string, Buf>();
export function icon(k: string, sz: number, f: (b: Buf) => void) { let b = mini.get(k); if (!b) { b = new Buf(sz, sz, sz >> 1, sz >> 1); f(b); b.outline(OUT).bake(); mini.set(k, b); } return b; }
export const cheese = (x: number, y: number, on: boolean) => { const b = icon('ch' + on, 14, q => { q.poly([[-5, 1], [4, -5], [5, 0]], on ? [0xffd850, 0xfff0a0] : [0x2a2038, 0x382a4a]); q.poly([[-5, 1], [5, 0], [5, 5], [-5, 5]], on ? [0xe08a1c, 0xffc83a] : [0x201830, 0x2c2240]); if (on) { q.ell(-1.5, 3, 1.3, 1.2, 0xb06410); q.ell(2.6, 2, 1.1, 1, 0xb06410); } }); g.drawImage(b.cv, x - 7, y - 7); };
export const hero = new Player(), hb = new Buf(96, 80, 48, 56);
export function mouse(x: number, y: number, k = 1, flip = false) { hb.clear(); drawMouse(hb, hero); hb.outline(OUT).bake(); g.save(); g.imageSmoothingEnabled = false; g.translate(x, y); g.scale(flip ? -k : k, k); g.drawImage(hb.cv, -48, -56); g.restore(); }
export function idleHero() { hero.age++; hero.tail = [-3 + Math.sin(U.t * 0.05), Math.sin(U.t * 0.07) * 1.2, -7 + Math.sin(U.t * 0.05 - 1) * 2, 1 + Math.sin(U.t * 0.07 - 1) * 2]; }
export const isVol = (s: string) => s === 'Música' || s === 'Efectos';
/** Renglón de volumen: diez rayitas. Se cambia con izquierda y derecha, tocando la barra o los signos. */
function volume(s: string, x: number, y: number, on: boolean, gap: number) {
  const k = s === 'Música' ? 'mus' : 'sfx', B = x + 56, top = y + 4 - gap / 2, to = (n: number) => { setVol(k, n); snd('move'); }; let touched = false;
  for (let n = 1; n <= 10; n++) if (tapped(B + (n - 1) * 6, top, 6, gap)) { to(n); touched = true; } if (tapped(B - 18, top, 18, gap)) { to(vol[k] - 1); touched = true; } if (tapped(B + 60, top, 22, gap)) { to(vol[k] + 1); touched = true; }
  if (on) { if (hit('l')) to(vol[k] - 1); if (hit('r')) to(vol[k] + 1); if (hit('ok')) { toggleVol(k); snd('ok'); } }
  const v = vol[k], col = on ? GOLD : INK; text(g, s, x, y, { col, out: OUT }); text(g, '-', B - 10, y, { col: v ? col : DIM, out: OUT }); text(g, '+', B + 64, y, { col: v < 10 ? col : DIM, out: OUT });
  for (let n = 1; n <= 10; n++) { const h = 2 + Math.ceil(n * 0.6), X = B + (n - 1) * 6, Y = y + 8 - h; g.fillStyle = '#150d1e'; g.fillRect(X - 1, Y - 1, 6, h + 2); g.fillStyle = n <= v ? (on ? '#ffd070' : '#d8b088') : '#4a3c60'; g.fillRect(X, Y, 4, h); } return touched;
}
const VW2 = 126;
/** Dibuja un menú. Tocar un renglón lo elige y lo acepta. */
export function list(items: string[], x: number, y: number, i: number, gap = 14, al: 'l' | 'c' = 'c') { items.forEach((s, k) => { if (isVol(s) && volume(s, al === 'c' ? x - VW2 / 2 : x, y + k * gap, k === i, gap)) i = k; }); items.forEach((_, k) => { if (tapped(al === 'c' ? x - 95 : x - 34, y + k * gap + 4 - gap / 2, 190, gap)) { i = k; if (!isVol(items[k])) press('ok'); } }); items.forEach((s, k) => { const on = k === i, V = isVol(s); if (!V) text(g, s, x, y + k * gap, { al, col: on ? GOLD : INK, out: OUT }); if (on) { const X = al === 'c' ? x - (V ? VW2 : textW(s)) / 2 - 24 : x - 24, d = Math.round(Math.sin(U.t * 0.12) * 1.5); g.fillStyle = '#e8f0ff'; g.fillRect(X + d, y + k * gap + 3, 15, 1); g.fillStyle = '#8fa3c8'; g.fillRect(X + d, y + k * gap + 4, 10, 1); g.fillStyle = '#e24a58'; g.fillRect(X + d - 3, y + k * gap + 2, 3, 3); } }); return i; }
export const nav = (i: number, n: number) => { let q = i; if (hit('u')) q = (i + n - 1) % n; if (hit('d')) q = (i + 1) % n; if (q !== i) snd('move'); return q; };
export function wrap(s: string, x: number, y: number, W: number) { let l = ''; for (const p of s.split(' ')) { if (textW(l + ' ' + p) > W) { text(g, l, x, y, { al: 'c' }); y += 12; l = p; } else l = l ? l + ' ' + p : p; } text(g, l, x, y, { al: 'c' }); }
export function spool(p: Player) { // carretel de hilo y quesos
  if (U.ghost > p.hp) U.ghost -= 0.04; g.fillStyle = '#0d0818';
  for (let y = -12; y <= 12; y++) { const q = Math.floor(Math.sqrt(156 - y * y)); g.fillRect(18 - q, 18 + y, q * 2 + 1, 1); } // carretel de hilo
  const lv = 10 - (p.soul / MAXSOUL) * 20; for (let y = -10; y <= 10; y++) { const q = Math.floor(Math.sqrt(106 - y * y)); g.fillStyle = y >= lv && p.soul > 0 ? ((y + 20) % 3 === 0 ? '#8a1f38' : p.soul >= COST ? '#e24a58' : '#a83a50') : '#241a34'; g.fillRect(18 - q, 18 + y, q * 2 + 1, 1); }
  g.fillStyle = '#d8b088'; g.fillRect(12, 6, 13, 3); g.fillRect(12, 28, 13, 3); g.fillStyle = '#8a6048'; g.fillRect(12, 8, 13, 1); g.fillRect(12, 30, 13, 1);
  for (let i = 1; i < 3; i++) { g.fillStyle = p.soul >= COST * i ? '#ffc0a8' : '#5a4870'; g.fillRect(5, Math.round(28 - i * 6.67), 2, 1); }
  for (let i = 0; i < p.maxHp; i++) { const j = p.hp === 1 && i === 0 ? Math.round(Math.sin(U.t * 0.3)) : 0; cheese(42 + i * 15, 15 + j, i < p.hp); if (i >= p.hp && i < U.ghost) { if ((U.t >> 2) & 1) cheese(42 + i * 15, 15, true); } }
}
