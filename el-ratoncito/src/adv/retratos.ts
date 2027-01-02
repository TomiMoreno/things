// Retratos de los diálogos: dibujados a su tamaño final, con el mismo píxel que el resto del juego.
import { Buf, type Ctx, type Ramp } from '../px';
import { MOUSE, type Skin } from '../player';
import { SKIN } from './npcs';

export const RW = 46, RH = 48;
const INK = 0x150d1e, memo = new Map<string, Buf>();
interface Look { s: Skin; bg: Ramp; back?: (b: Buf) => void; top?: (b: Buf) => void; old?: boolean; kid?: boolean; tough?: boolean }
const GOLD: Ramp = [0x8a5a18, 0xe0a840, 0xffe890];

/** Cabeza y hombros mirando a la derecha. `m`: boca abierta; `z`: ojos cerrados. */
function bust(b: Buf, k: Look, m: boolean, z: boolean) {
  const S = k.s, A = S.art, F: Ramp = [A.d, A.w, A.W], hi: Ramp = [A.w, A.W], y = k.kid ? 2 : 0;
  k.back?.(b);
  b.poly([[2, 50], [6, 41], [14, 36], [30, 36], [38, 42], [41, 50]], S.cape); b.curve([[10, 38], [20, 42], [32, 38]], 2.6, 2.2, S.cape.slice(1)); b.curve([[9, 40], [20, 45], [33, 40]], 0.5, 0.5, S.hem); // capa
  const ear = (x: number, Y: number, r: number, q: number) => { b.ell(x, Y, r, r * 1.05, F, q); b.ell(x + 0.8, Y + 1, r * 0.66, r * 0.72, [A.p, A.P], q); b.ell(x - 1, Y - r * 0.2, r * 0.3, r * 0.3, A.P); };
  ear(30, 11 + y, 6.4, 0.2); b.outline(INK);
  b.ell(20, 26 + y, 14.5, 12.5, F); b.ell(31, 29 + y, 9.5, 7, F, 0.12); b.ell(30, 32 + y, 9, 4.8, [A.c, A.c, 0xffffff]); b.ell(18, 33 + y, 9, 5, F.slice(1)); // cabeza, hocico, cachete
  for (const [X, Y] of [[8, 33], [11, 36], [15, 38]]) b.poly([[X, Y + y - 3], [X + 5, Y + y - 1], [X - 2, Y + y + 3]], A.w);
  ear(11, 13 + y, 9.2, -0.25); b.curve([[18, 16 + y], [19, 20 + y]], 0.6, 0.6, A.d);
  b.ell(40, 27 + y, 2.6, 2.2, [A.d, A.n, 0xffb0b8]); b.px(39, 26 + y, 0xffffff); // nariz
  if (m) { b.ell(33, 34.5 + y, 3.4, 2.4, 0x5a1830); b.ell(33, 35.6 + y, 2, 1.1, 0xf08898); } else b.curve([[39, 30 + y], [37, 33 + y], [32, 33.6 + y], [28, 32 + y]], 0.5, 0.5, A.d);
  b.px(36, m ? 33 + y : 34 + y, 0xffffff); b.px(37, m ? 33 + y : 34 + y, 0xffffff); // paletas
  for (const [q, h] of [[28, -1], [31, 2]]) b.line(32, 30.5 + y, 45, q + h + y, A.d); // bigotes
  b.ell(22, 31 + y, 2.8, 1.7, A.b); // rubor
  const r = k.kid ? 1.15 : 1, tone = S.eye;
  if (z) b.curve([[23, 25 + y], [26, 26.5 + y], [29, 25 + y]], 0.6, 0.6, tone);
  else { b.ell(26, 24 + y, 3 * r, 4.2 * r, tone); b.ell(26, 26 + y, 1.9, 1.7, A.e === tone ? 0x54406a : 0xd0f8ff); b.ell(25.2, 22.2 + y, 1.2, 1.3, 0xffffff); b.px(27, 26 + y, 0xffffff); }
  if (k.tough) b.cap(21, 20 + y, 30, 21.5 + y, 1.3, 0.8, A.d); else b.curve([[22, 17.5 + y], [25, 16.4 + y], [28, 17.4 + y]], 0.5, 0.5, A.d); // ceja
  if (k.old) { b.curve([[20, 28.5 + y], [22, 29.5 + y]], 0.5, 0.5, A.d); b.line(30, 27 + y, 31, 28 + y, A.d); }
  b.ell(14, 20 + y, 4, 1.4, hi, -0.5); k.top?.(b); b.outline(INK);
}
const LOOKS: Record<string, Look> = {
  hebra: { s: SKIN.hebra, bg: [0x241a34, 0x3c2c50], old: true, top: b => { // rodete con agujas y anteojos
    b.ell(20, 9, 7, 5.6, [0x8c8ca0, 0xc4c4d4, 0xf4f4fc]); b.curve([[15, 9], [20, 6], [25, 9]], 0.5, 0.5, 0x8c8ca0); b.line(12, 3, 29, 13, 0xe8c060); b.ell(12, 3, 1.6, 1.6, 0xe2506a);
    for (let i = 0; i < 24; i++) { const a = i * 0.262; b.px(26 + Math.cos(a) * 5.6, 24.5 + Math.sin(a) * 5.6, 0xe8c060); } b.line(13, 23, 20, 24, 0xe8c060); b.px(23, 21, 0xffffff); b.px(22, 22, 0xffffff); } },
  tito: { s: SKIN.tito, bg: [0x1c2430, 0x28403c], top: b => { // sombrero y centímetro
    b.ell(21, 15, 17, 3, [0x6a4020, 0xa87038, 0xe0a860], 0.06); b.poly([[11, 14], [13, 2], [29, 3], [31, 15]], [0x6a4020, 0xa87038, 0xd89c58]); b.poly([[11, 14], [11.5, 10], [30.5, 11], [31, 15]], [0xa82c3c, 0xe2434c]);
    b.curve([[9, 40], [13, 46], [13, 52]], 1.8, 1.8, 0xffe08a); for (let i = 0; i < 4; i++) b.px(13, 43 + i * 2, 0x8a5a18); } },
  filo: { s: SKIN.filo, bg: [0x2a1c20, 0x4c3028], tough: true, top: b => { // es ciego: anteojos negros de herrero y una cicatriz
    b.curve([[9, 20], [16, 22], [22, 24]], 1.2, 1.2, 0x4a3420); for (const [x, r] of [[34, 4], [26, 6.4]]) { b.ell(x, 24.5, r, r, GOLD); b.ell(x, 24.5, r - 1.3, r - 1.3, [0x0c0a14, 0x1c1a2c]); } b.line(23, 23, 25, 21, 0x6a7698); b.px(23, 24, 0x6a7698); b.line(18, 27, 21, 32, 0xd8a8a8); b.ell(33, 24, 1.6, 1, 0x2a2430); } },
  pelusa: { s: SKIN.pelusa, bg: [0x30203c, 0x54344c], top: b => { // pañuelo con moño
    b.poly([[8, 20], [13, 12], [24, 11], [33, 16], [31, 19], [20, 16], [11, 23]], [0xc05c88, 0xe888b0, 0xffc8dc]); for (const [x, y] of [[15, 16], [21, 14], [27, 15]]) b.px(x, y, 0xffffff); for (const d of [-1, 1]) b.ell(22 + d * 4, 9, 4, 2.8, [0xc05c88, 0xffb8d0], d * 0.4); b.ell(22, 9.4, 1.6, 1.6, 0xffe8f0); b.line(28, 20, 30, 19, 0x1c1226); } },
  nuez: { s: SKIN.nuez, bg: [0x2c2030, 0x4c3830], kid: true, top: b => { // gorra de bellota
    b.ell(21, 14, 12, 7, [0x5a3418, 0x8a5a2c, 0xc08c4c]); for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) b.px(12 + i * 3.6 + (j & 1) * 1.8, 10 + j * 3, 0x5a3418); b.cap(21, 8, 23, 3, 1.3, 0.9, 0x5a3418); b.curve([[10, 18], [21, 20], [32, 18]], 1.2, 1.2, [0x8a5a2c, 0xe0b070]); } },
  chispa: { s: SKIN.chispa, bg: [0x182438, 0x284860], kid: true, top: b => { // gorra de maquinista
    b.ell(21, 11, 13, 6.4, [0x1c4a6a, 0x2c78a0, 0x70c0dc]); for (let i = 0; i < 5; i++) b.line(12 + i * 4.4, 8 - (i % 4 ? 2 : 0), 11 + i * 5, 15, 0xe8f4fc); b.poly([[9, 14], [33, 14], [33, 18], [9, 18]], [0x1c4a6a, 0x2c78a0]); b.cap(27, 18.6, 39, 20, 1.6, 1.1, [0x14304a, 0x3c88b0]); b.ell(23, 16, 2.4, 2.4, GOLD); } },
  rufian: { s: SKIN.rufian, bg: [0x1c1820, 0x3c2c2c], tough: true, back: b => b.curve([[12, 9], [5, 5], [2, 12]], 2.6, 0.9, [0xa82030, 0xe2434c, 0xffa0a0]), top: b => { // sombrero de mosquetero
    b.ell(22, 15, 19, 3.6, [0x101634, 0x26263a, 0x4c4c78], 0.08); b.ell(20, 9, 11, 7, [0x101634, 0x26263a, 0x5c5c84]); b.curve([[10, 12], [20, 14.4], [31, 13.6]], 1.3, 1.3, [0xa82030, 0xe2434c]); b.ell(13, 12.6, 2, 2, GOLD); b.curve([[36, 31], [31, 33], [27, 31], [25, 28]], 1, 0.5, 0x3c3038); } },
  hero: { s: MOUSE, bg: [0x241c3c, 0x3c3058], top: b => { b.ell(20, 41, 2.2, 2.2, GOLD); } },
};
/** Bartolo, el bicho bolita, con su mochila. */
function bartolo(b: Buf, m: boolean, z: boolean) {
  const P: Ramp = [0x2c3650, 0x4a5a80, 0x7a8cb4, 0xb8c8e4];
  b.ell(8, 27, 9, 11, [0x7a3a28, 0xb86440, 0xe89868]); b.line(3, 24, 14, 24, 0xffe0a0); b.ell(8, 30, 2, 2, GOLD); b.outline(INK);
  for (let i = 4; i >= 0; i--) { b.ell(13 + i * 2.4, 40 - i * 4.6, 18 - i * 1.2, 15 - i, P); b.curve([[4 + i * 3, 46 - i * 6], [10 + i * 3, 29 - i * 3.4], [24 + i * 2, 24 - i * 3]], 0.6, 0.6, 0x2c3650); }
  for (const [x, X, Y] of [[24, 29, 3], [32, 42, 5]]) { b.curve([[x, 16], [x + 2, 8], [X, Y]], 1, 0.7, 0x4a5a80); b.ell(X, Y, 1.5, 1.5, P.slice(1)); }
  b.ell(29, 27, 13, 13, [0x4a5a80, 0x8c9cc4, 0xd0dcf0]); b.ell(31, 34, 8, 4.6, [0xa0b0d4, 0xe0e8f8]);
  for (const x of [25, 35]) { if (z) b.curve([[x - 2.5, 26], [x, 27.4], [x + 2.5, 26]], 0.6, 0.6, INK); else { b.ell(x, 25, 2.8, 4, INK); b.ell(x - 0.8, 23.4, 1.1, 1.2, 0xffffff); b.px(x + 1, 27, 0xffffff); } b.curve([[x - 3, 19], [x, 18], [x + 3, 19.4]], 0.6, 0.6, 0x3a4660); }
  b.ell(21, 31, 2.4, 1.4, 0xd8a0b8); b.ell(39, 31, 2, 1.4, 0xd8a0b8); if (m) { b.ell(31, 34, 3, 2.2, 0x5a1830); b.ell(31, 35.2, 1.8, 0.9, 0xf08898); } else b.curve([[27, 33], [31, 35], [35, 33]], 0.6, 0.6, 0x3a4660);
  b.outline(INK);
}
/** Nombre del que habla -> retrato. */
const WHO: Record<string, string> = { 'Abuela Hebra': 'hebra', 'Tito Carretel': 'tito', Filo: 'filo', 'Doña Pelusa': 'pelusa', Nuez: 'nuez', Chispa: 'chispa', 'Rufián': 'rufian', Bartolo: 'bartolo', 'El Ratoncito': 'hero' };
/** Dibuja el retrato si el personaje tiene uno. Mueve la boca mientras `talk` y pestañea. */
export function portrait(g: Ctx, who: string, x: number, y: number, t: number, talk: boolean) {
  const k = WHO[who]; if (!k) return false;
  const m = talk && t % 12 < 6, z = t % 190 > 182, key = k + m + z; let b = memo.get(key);
  if (!b) {
    const f = new Buf(RW, RH); if (k === 'bartolo') bartolo(f, m, z); else bust(f, LOOKS[k], m, z);
    b = new Buf(RW, RH); b.rect(0, 0, RW, RH, LOOKS[k]?.bg ?? [0x1c2434, 0x30405c]); b.glow(24, 20, 30, 0xffe0b0, 0.16); for (let i = 0; i < f.d.length; i++) if (f.d[i]) b.d[i] = f.d[i];
    memo.set(key, b.bake());
  }
  g.drawImage(b.cv, x, y); g.fillStyle = '#6a5488'; g.fillRect(x - 1, y - 1, RW + 2, 1); g.fillRect(x - 1, y + RH, RW + 2, 1); g.fillRect(x - 1, y, 1, RH); g.fillRect(x + RW, y, 1, RH); return true;
}
