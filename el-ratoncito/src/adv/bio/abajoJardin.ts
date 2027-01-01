import type { Buf, Ramp } from '../../px';
import { halo, metal, niveles, ventana, type Escena } from './abajoObjetos';

function hongo(b: Buf, x: number, y: number, h: number, r: number, c: Ramp, puntos: number) {
  b.cap(x, y, x + 2, y - h, r * 0.2, r * 0.15, [0x2a2a40, 0x4a4c60, 0x74788a]);
  b.ell(x + 2, y - h + 1, r * 0.8, r * 0.16, 0x1c1c30); b.poly([[x + 2 - r, y - h], [x + 2 - r * 0.72, y - h - r * 0.52], [x + 2, y - h - r * 0.74], [x + 2 + r * 0.72, y - h - r * 0.52], [x + 2 + r, y - h]], c);
  for (const [u, v, s] of [[-0.5, -0.28, 0.11], [0.05, -0.5, 0.13], [0.5, -0.25, 0.1], [-0.1, -0.17, 0.08]]) b.ell(x + 2 + u * r, y - h + v * r, s * r, s * r * 0.7, puntos);
}
const pasto = (b: Buf, x: number, y: number, h: number, d: number, w: number, c: Ramp | number) => b.curve([[x, y], [x + d * 0.15, y - h * 0.5], [x + d * 0.5, y - h * 0.85], [x + d, y - h]], w, 0.3, c);
function maceta(b: Buf, x: number, y: number, s: number, c: Ramp) {
  b.poly([[x - 26 * s, y - 42 * s], [x + 26 * s, y - 42 * s], [x + 19 * s, y], [x - 19 * s, y]], c); b.rect(x - 30 * s, y - 50 * s, 60 * s, 10 * s, c); b.rect(x - 30 * s, y - 50 * s, 60 * s, 1, c[c.length - 1]); b.rect(x - 24 * s, y - 39 * s, 48 * s, 2, c[0]);
}
function tomate(b: Buf, x: number, y: number, h: number, R: (a?: number, b?: number) => number) {
  const verde = [0x10262c, 0x1a3c36, 0x2a5642]; b.line(x + 5, y, x + 5, y - h, 0x352a3c, 2); b.curve([[x, y], [x - 5, y - h * 0.35], [x + 7, y - h * 0.66], [x + 2, y - h]], 2.4, 1, verde);
  for (let i = 0; i < h / 17; i++) { const Y = y - 14 - i * 17, d = i % 2 ? 1 : -1, X = x + d * R(14, 25); b.curve([[x + 1, Y], [(x + X) / 2, Y - 5], [X, Y]], 1, 0.6, verde); for (const o of [0, 7, 14]) b.ell(X - d * o * 0.7, Y + (o === 7 ? -4 : 2), 7, 3.6, verde, d * 0.5); if (R() < 0.55) { const t = X - d * 7; b.ell(t, Y + 11, 7, 6.5, [0x3a1830, 0x6a2438, 0x963c42]); b.ell(t - 2, Y + 8, 1.6, 1, 0xb8665c); b.line(t - 3, Y + 5, t + 3, Y + 5, 0x2a5642); } }
}
function regadera(b: Buf, x: number, y: number) {
  b.curve([[x + 24, y - 44], [x + 52, y - 50], [x + 50, y - 12], [x + 24, y - 10]], 3, 3, metal); b.curve([[x - 20, y - 48], [x - 6, y - 74], [x + 14, y - 70], [x + 20, y - 48]], 2.6, 2.6, metal);
  b.cap(x - 20, y - 14, x - 64, y - 52, 6, 4, metal); b.at(x - 66, y - 54, -0.85); b.ell(0, 0, 11, 4, metal); b.at(); b.rect(x - 26, y - 48, 52, 48, metal); b.ell(x, y - 48, 26, 5, metal); b.ell(x, y - 48, 21, 3.4, 0x14142a); b.rect(x - 26, y - 30, 52, 2, 0x292746);
}
/** Noche al aire libre: la luna quieta, la casa a lo lejos y el pasto altísimo. */
export const jardin: Escena = (f, m, n, R) => {
  f.rect(0, 0, f.w, f.h, [0x38507e, 0x2b4272, 0x203262, 0x182450, 0x12193e, 0x0f1230]);
  for (let i = 0; i < f.w * 0.36; i++) { const y = R(f.h * 0.72), k = R(); f.raw(R(f.w), y, k < 0.2 ? 0xc8dcff : k < 0.5 ? 0x7f9ccc : 0x4d6698); }
  const lx = Math.floor(Math.min(f.w - 90, 268)), ly = 62, r = 37; halo(f, lx, ly, 150, 0x7fa4f0, 0.42); halo(f, lx, ly, 74, 0xb8d8ff, 0.3);
  f.ell(lx, ly, r, r, [0x8ba6ce, 0xa9c2de, 0xc4d8e8, 0xd8e6ee]); for (const [u, v, s] of [[-0.38, -0.2, 0.22], [-0.1, -0.52, 0.12], [0.42, 0.2, 0.2], [0.1, 0.5, 0.13], [0.3, -0.42, 0.1], [-0.42, 0.34, 0.1]]) f.ell(lx + u * r, ly + v * r, s * r, s * r * 0.9, 0x93aed0);
  for (let i = 0; i < 4; i++) { const y = 42 + i * 21, x = R(f.w); for (let j = 0; j < 6; j++) f.ell(x + j * 19 - 48, y + R(-3, 3), R(20, 34), R(2, 4.4), 0x2a3e6c); }
  // la casa, con luz en algunas ventanas
  const hy = f.h - 26, hx = 76; f.poly([[hx - 66, hy - 84], [hx - 8, hy - 126], [hx + 62, hy - 84]], [0x1a2148, 0x141938]); f.rect(hx - 56, hy - 84, 110, 90, [0x222b56, 0x1a2147]); f.rect(hx + 24, hy - 122, 12, 30, 0x171c3e); f.rect(hx - 68, hy - 85, 132, 3, 0x2e396a);
  for (const [u, v, l] of [[-34, -60, 1], [0, -60, 0], [34, -60, 0], [-34, -24, 0], [34, -24, 1]] as const) ventana(f, hx + u, hy + v, 8, !!l); f.rect(hx - 7, hy - 34, 15, 40, 0x10142e); f.ell(hx - 8, hy - 99, 6, 6, 0x0e1230);
  for (const [k, c] of [[0, 0x1b2b50], [1, 0x162542], [2, 0x111d36]] as const) for (let x = -20; x < f.w + 20; x += R(13, 27)) f.ell(x, f.h - 15 + k * 9, R(14, 26), R(13, 32 - k * 6), c);
  for (let x = 4; x < f.w; x += 15) { const y = f.h - 44; f.poly([[x, y + 50], [x, y + 4], [x + 5, y], [x + 10, y + 4], [x + 10, y + 50]], [0x1d2a4a, 0x16203c]); } f.rect(0, f.h - 30, f.w, 3, 0x22304f);
  // huerta
  const claro = [0x14283a, 0x1c3a48, 0x285056]; for (const y of niveles(m, 168, 20)) {
    for (let x = 0; x < m.w; x += 5) pasto(m, x + R(4), y + 4, R(20, 62), R(-16, 16), 1.7, claro);
    for (let x = Math.floor(R(-30, 30)); x < m.w; x += 318) {
      tomate(m, x + 42, y, 112, R); tomate(m, x + 96, y, 88, R); maceta(m, x + 168, y, 1, [0x2c1a32, 0x4a2a3e, 0x6c3e48, 0x8a5650]); for (let i = 0; i < 6; i++) { const d = (i - 2.5) * 12; pasto(m, x + 168 + d * 0.3, y - 48, R(32, 56), d, 2.4, [0x153036, 0x23504a, 0x386a54]); } for (const [u, v] of [[-22, -92], [14, -104], [32, -84]]) { for (let i = 0; i < 5; i++) m.ell(x + 168 + u + Math.cos(i * 1.257) * 5, y + v + Math.sin(i * 1.257) * 5, 3.6, 3.6, [0x4a3a70, 0x7a62a0]); m.ell(x + 168 + u, y + v, 2.4, 2.4, 0xb89a68); }
      regadera(m, x + 258, y); hongo(m, x + 214, y, 31, 17, [0x3a1c3c, 0x682c48, 0x8c4450], 0xa8a0b0);
    }
    for (let j = 0; j < 4; j++) m.rect(0, y + j * 5, m.w, m.h, [0x1c3038, 0x18222f, 0x151828, 0x120f20][j]); for (let x = 0; x < m.w; x += 4) pasto(m, x, y + 5, R(6, 17), R(-5, 5), 1.2, 0x1e3c40);
  }
  // tallos en primer plano
  const o = [0x0b1826, 0x102530, 0x17343a]; for (let x = -8; x < n.w; x += R(34, 78)) { const h = R(90, Math.min(n.h, 260)), d = R(-46, 46); pasto(n, x, n.h, h, d, 3.6, o); pasto(n, x + 9, n.h, h * 0.66, -d * 0.7, 3, o); pasto(n, x - 8, n.h, h * 0.45, d * 1.2, 2.6, o); }
  for (let x = R(40, 130); x < n.w; x += R(230, 360)) { hongo(n, x, n.h, R(42, 78), R(22, 32), [0x1e1430, 0x3a1e40, 0x54304c], 0x6c6480); hongo(n, x + 36, n.h, R(20, 32), 14, [0x1e1430, 0x3a1e40, 0x54304c], 0x6c6480); }
  for (let y = n.h - 250; y > -60; y -= 200) for (let x = R(60); x < n.w; x += R(190, 320)) { const d = R() < 0.5 ? -1 : 1; n.curve([[x, y - 60], [x + d * 24, y], [x + d * 10, y + 50], [x + d * 40, y + 96]], 2.6, 1, o); for (let i = 0; i < 5; i++) n.ell(x + d * (16 + (i % 2) * 15), y - 32 + i * 26, 12, 5.5, o, d * (i % 2 ? 0.5 : -0.5)); }
};
/** El hormiguero: tierra adentro, con galerías, raíces y hongos que dan luz. */
export const cueva: Escena = (f, m, n, R) => {
  f.rect(0, 0, f.w, f.h, [0x2a1c30, 0x23172c, 0x1a1124]); for (let i = 0; i < f.w * f.h / 260; i++) { const x = R(f.w), y = R(f.h), r = R(2, 9); f.ell(x, y, r, r * 0.7, R() < 0.5 ? [0x1e1428, 0x2e2034] : [0x2a1c2e, 0x3a2838]); }
  for (let i = 0; i < f.w / 60; i++) { const x = R(f.w), y = R(f.h), r = R(16, 34); f.ell(x, y, r + 3, r * 0.62 + 3, 0x3c2a3c); f.ell(x, y, r, r * 0.62, 0x100a1a); f.ell(x + r * 1.1, y + 6, r * 0.7, r * 0.34, 0x100a1a); }
  const raiz = [0x24162a, 0x3c2636, 0x583a42]; for (let x = R(40); x < m.w; x += R(60, 120)) { const h = R(m.h * 0.3, m.h * 0.8), d = R(-40, 40); m.curve([[x, -5], [x + d * 0.4, h * 0.4], [x - d * 0.3, h * 0.7], [x + d, h]], 5, 0.6, raiz); for (let i = 0; i < 3; i++) { const v = h * (0.25 + i * 0.22); m.curve([[x + d * 0.2, v], [x + R(-20, 20), v + 14], [x + R(-46, 46), v + 30]], 1.8, 0.4, raiz); } }
  for (const y of niveles(m, 168, 24)) for (let x = R(20, 90); x < m.w; x += R(120, 210)) { const c = R() < 0.5 ? 0x58e0c0 : 0x8a9cff, h = R(22, 48), r = R(12, 20); hongo(m, x, y, h, r, c === 0x58e0c0 ? [0x184048, 0x2c7470, 0x4cb89c] : [0x282858, 0x484c94, 0x7480d0], 0xd8fff0); hongo(m, x + 22, y, h * 0.55, r * 0.6, [0x184048, 0x2c7470, 0x4cb89c], 0xd8fff0); halo(m, x + 2, y - h, 74, c, 0.34); m.rect(x - 40, y, 90, 30, [0x2c1c2c, 0x160e1e]); }
  for (let x = R(30); x < n.w; x += R(150, 260)) { n.curve([[x, -6], [x + 14, n.h * 0.3], [x - 12, n.h * 0.6], [x + 20, n.h + 4]], 7, 4, [0x120c1a, 0x221626, 0x342430]); for (let i = 0; i < 6; i++) n.ell(x + R(-40, 60), n.h - R(4, 14), R(8, 18), R(6, 11), [0x120c1a, 0x221626]); }
};
