// Controles táctiles: palanca flotante a la izquierda, botones a la derecha. Se dibujan en HTML por encima del juego.
import { Buf } from './px';
import { button, direct, type Act } from './input';

export type Btn = 'jump' | 'atk' | 'dash' | 'sp' | 'heal' | 'pause';
const ACTS: Record<Btn, Act[]> = { jump: ['jump', 'ok'], atk: ['atk'], dash: ['dash'], sp: ['sp'], heal: ['heal'], pause: ['pause', 'back'] };
// posición desde la esquina inferior derecha y diámetro, en unidades de botón
const SPOT: Record<Exclude<Btn, 'pause'>, [number, number, number]> = { jump: [0.72, 0.74, 1.22], atk: [2.02, 0.66, 1.22], dash: [0.68, 2.02, 1], sp: [1.86, 1.9, 0.92], heal: [3.06, 1.42, 0.92] };
const icons = new Map<Btn, Buf>();
/** Ícono de 15 x 15, compartido por los botones y la pantalla de controles. */
export function icon(k: Btn) {
  let b = icons.get(k); if (b) return b; b = new Buf(17, 17, 8, 8); const W = 0xfff4d8, S = 0xb8c4dc, R = 0xe24a58, G = 0xffd070;
  if (k === 'jump') for (const y of [-5, 1]) { b.line(-5, y + 5, 0, y, W); b.line(0, y, 5, y + 5, W); b.line(-5, y + 6, 0, y + 1, W); b.line(0, y + 1, 5, y + 6, W); }
  if (k === 'atk') { b.line(-6, 6, 5, -5, S); b.line(-5, 6, 6, -5, W); b.line(-7, 4, -3, 7, R); b.line(-7, 5, -4, 7, R); b.line(1, 6, 5, 3, G); b.line(5, 3, 7, -1, G); }
  if (k === 'dash') { for (const x of [-1, 4]) { b.line(x - 2, -5, x + 3, 0, W); b.line(x + 3, 0, x - 2, 5, W); b.line(x - 3, -5, x + 2, 0, W); b.line(x + 2, 0, x - 3, 5, W); } b.line(-7, -2, -4, -2, S); b.line(-7, 2, -4, 2, S); }
  if (k === 'sp') { b.line(-2, 0, 7, 0, W); b.line(-2, 1, 4, 1, S); b.line(5, -2, 7, 0, W); b.line(5, 2, 7, 0, W); b.line(-3, 0, -5, -3, R); b.line(-5, -3, -7, 0, R); b.line(-7, 0, -6, 4, R); b.line(-6, 4, -2, 5, R); }
  if (k === 'heal') { b.poly([[-6, 1], [4, -5], [6, 0]], 0xffe680); b.poly([[-6, 1], [6, 0], [6, 6], [-6, 6]], G); b.ell(-2, 4, 1.4, 1.2, 0xb06410); b.ell(3, 3, 1.2, 1.1, 0xb06410); }
  if (k === 'pause') { b.rect(-5, -5, 4, 11, W); b.rect(2, -5, 4, 11, W); }
  icons.set(k, b.bake()); return b;
}

const root = document.createElement('div'); root.id = 'touch'; root.hidden = true; root.setAttribute('aria-hidden', 'true');
const el = {} as Record<Btn, HTMLElement>, pos = {} as Record<Btn, { x: number; y: number; r: number }>, base = document.createElement('i'), knob = document.createElement('i');
base.className = 'base'; knob.className = 'knob'; root.append(base, knob);
for (const k of ['jump', 'atk', 'dash', 'sp', 'heal', 'pause'] as Btn[]) { const d = document.createElement('b'); d.className = k; d.append(icon(k).cv); root.append(d); el[k] = d; }
document.body.append(root);

let home = { x: 0, y: 0 }, R = 40, area = { x: 0, y: 0 }, portrait = false;
/** Ubica todo según dónde quedó la imagen. `top`: dónde empieza la zona libre debajo del juego en vertical (0 en horizontal). */
export function place(W: number, H: number, top: number, safe: { t: number; r: number; b: number; l: number }) {
  portrait = top > 0; const u = Math.max(46, Math.min(portrait ? W * 0.165 : H * 0.175, 86)), free = H - safe.b - top, x0 = W - Math.max(safe.r, 8), y0 = H - safe.b - (portrait ? Math.max(10, (free - u * 2.8) * 0.42) : 8);
  for (const k in SPOT) { const [x, y, d] = SPOT[k as keyof typeof SPOT]; pos[k as Btn] = { x: x0 - x * u, y: y0 - y * u, r: (d * u) / 2 }; }
  const q = u * 0.34; pos.pause = portrait ? { x: W / 2, y: top + q + 14, r: q } : { x: W - Math.max(safe.r, 8) - q, y: Math.max(safe.t, 8) + q, r: q };
  for (const k in el) { const p = pos[k as Btn], s = el[k as Btn].style; s.width = s.height = p.r * 2 + 'px'; s.transform = `translate(${p.x - p.r}px,${p.y - p.r}px)`; }
  R = u * 0.62; home = { x: Math.max(safe.l, 10) + u * 1.15, y: y0 - u * 1.1 }; area = { x: W * 0.46, y: top };
  base.style.width = base.style.height = R * 2 + 'px'; knob.style.width = knob.style.height = R * 0.9 + 'px'; if (!stick) rest();
}
const at = (e: HTMLElement, x: number, y: number, r: number) => { e.style.transform = `translate(${x - r}px,${y - r}px)`; };
const rest = () => { at(base, home.x, home.y, R); at(knob, home.x, home.y, R * 0.45); base.classList.remove('on'); knob.classList.remove('on'); };

let stick: { id: number; x: number; y: number } | null = null; const down = new Map<number, Btn>();
function near(x: number, y: number, slack: number) { let b: Btn | null = null, m = slack; for (const k in pos) { if (el[k as Btn].hidden) continue; const p = pos[k as Btn], d = Math.hypot(x - p.x, y - p.y) / p.r; if (d < m) { m = d; b = k as Btn; } } return b; }
const set = (k: Btn, on: boolean) => { el[k].classList.toggle('on', on); button(k, on ? ACTS[k] : null); };
/** Devuelve true si el dedo cayó sobre un control (y entonces no es un toque de menú). */
export function start(id: number, x: number, y: number) {
  if (root.hidden) return false;
  const b = near(x, y, 1.35); if (b && !(b === 'pause' && root.classList.contains('menu'))) { down.set(id, b); set(b, true); return true; }
  if (y < area.y) return false;
  if (x < area.x && !stick) { stick = { id, x, y }; base.classList.add('on'); knob.classList.add('on'); move(id, x, y); }
  return true;
}
export function move(id: number, x: number, y: number) {
  const k = down.get(id);
  if (k) { const n = near(x, y, 1.05); if (n && n !== k && n !== 'pause' && k !== 'pause') { set(k, false); down.set(id, n); set(n, true); } return; } // el pulgar puede rodar de un botón a otro
  if (stick?.id !== id) return;
  let dx = x - stick.x, dy = y - stick.y; const d = Math.hypot(dx, dy); if (d > R) { const q = 1 - R / d; stick.x += dx * q; stick.y += dy * q; dx = x - stick.x; dy = y - stick.y; } // la palanca sigue al dedo: volver es inmediato
  at(base, stick.x, stick.y, R); at(knob, x, y, R * 0.45);
  const ax = Math.abs(dx), ay = Math.abs(dy), h = ax > R * 0.24 && ax > ay * 0.42, v = ay > R * 0.42 && ay > ax * 0.62, a: Act[] = [];
  if (h) a.push(dx < 0 ? 'l' : 'r'); if (v) a.push(dy < 0 ? 'u' : 'd'); direct(a);
}
export function end(id: number) {
  const k = down.get(id); if (k) { down.delete(id); if (![...down.values()].includes(k)) set(k, false); return true; }
  if (stick?.id === id) { stick = null; direct([]); rest(); return true; } return false;
}
export function release() { for (const id of [...down.keys()]) end(id); if (stick) end(stick.id); }
let shown = false, ready = '', hid = false;
/** En vertical los controles quedan siempre a mano (también manejan los menús); en horizontal, solo al pelear. */
export function show(fighting: boolean, touch: boolean, canSpend: boolean, canHeal: boolean, hx: number, hy: number, ab?: Record<string, boolean>) {
  const on = touch && (fighting || portrait); if (on !== shown) { shown = on; release(); root.hidden = !on; }
  const u = on && fighting && Object.values(pos).some(p => Math.hypot(hx - p.x, hy - p.y) < p.r + 16); if (u !== hid) { hid = u; root.classList.toggle('under', u); } // se aclaran si tapan al ratón
  for (const [k, q] of [['atk', 'atk'], ['dash', 'dash'], ['sp', 'hook']] as const) { const h = !!ab && !ab[q]; if (el[k].hidden !== h) { el[k].hidden = h; if (h) { down.forEach((v, id) => { if (v === k) end(id); }); } } }
  const r = `${fighting}${canSpend}${canHeal}`; if (r !== ready) { ready = r; root.classList.toggle('menu', !fighting); el.sp.classList.toggle('off', !canSpend); el.heal.classList.toggle('off', !canHeal); }
}
