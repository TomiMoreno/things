import type { Buf, Ramp } from '../../px';
import { halo, type Escena } from './arribaUtil';

const vuelta = 2 * Math.PI;
function arco(b: Buf, x: number, y: number, r: number, c: number, a = 0, n = vuelta) {
  for (let i = 0; i <= n * r * 1.5; i++) {
    const t = a + i / (r * 1.5);
    b.px(x + r * Math.cos(t), y + r * Math.sin(t), c);
  }
}
export function cadena(b: Buf, x: number, y: number, h: number, c: Ramp) {
  for (let j = y; j < h; j += 18) {
    for (const s of [-1, 1]) b.curve([[x, j - 6], [x + s * 3, j - 4], [x + s * 3, j + 4], [x, j + 6]], 1.6, 1.6, c);
    b.cap(x, j + 4, x, j + 14, 1.5, 1.5, c);
  }
}

function rueda(b: Buf, x: number, y: number, r: number, a: number, c: Ramp) {
  const n = Math.round(r / 3.6), s = r / 80;
  for (let i = 0; i < n; i++) {
    b.at(x, y, a + i * vuelta / n, s, s);
    b.poly([[-7, -73], [-6, -81], [6, -81], [7, -73], [5, -65], [-5, -65]], c[1]);
    b.line(-6, -81, 5, -81, c[3]);
    b.poly([[-13, -72], [13, -72], [10, -57], [-10, -57]], Math.sin(a + i * vuelta / n) > 0.7 ? c[1] : c[2]);
  }
  for (let i = 0; i < 8; i++) {
    b.at(x, y, a + i * vuelta / 8, s, s);
    b.poly([[-14, -60], [14, -60], [6, -52], [4, -27], [10, -14], [-10, -14], [-4, -27], [-6, -52]], c[1]);
    b.line(-5, -53, -3, -22, c[2], 2); b.ell(0, -64, 3, 3, c[0]); b.px(-1, -65, c[3]);
  }
  b.at();
  for (const [d, k] of [[73, 3], [70, 1], [59, 3], [57, 0]]) arco(b, x, y, d * s, c[k]);
  for (const [d, k] of [[22, 0], [20, 3], [18, 1], [12, 2], [8, 0]]) b.ell(x, y, s * d, s * d, c[k]);
  arco(b, x, y, r * 0.15, c[3], 3.2, 1.8);
}
function hora(b: Buf, x: number, y: number, a: number, t: string) {
  b.at(x, y, a);
  let u = -t.length * 5;
  for (const k of t) {
    const c = 0xb28277, d = 0x7c535e;
    b.line(u + 1, -8, u + 8, -8, c); b.line(u + 1, 8, u + 8, 8, d);
    if (k === 'I') b.line(u + 4, -8, u + 4, 7, c, 2);
    else {
      b.line(u + 1, -8, u + (k === 'X' ? 8 : 5), 7, c, 2);
      b.line(u + 9, -8, u + (k === 'X' ? 1 : 6), 7, 0xc89a7b);
    }
    u += 10;
  }
  b.at();
}

export const reloj: Escena = (f, m, n, R) => {
  const x = f.w / 2, y = f.h * 0.48;
  f.rect(0, 0, f.w, f.h, [0x0e0921, 0x191035, 0x271345, 0x1c103c, 0x100c29]);
  for (let j = 0; j < 5; j++) {
    const v = R(f.h), p = R(6.28), t = R(0.01, 0.024);
    for (let u = 0; u < f.w; u++) {
      const h = v + 31 * Math.sin(u * t + p) - u * 0.11, d = Math.floor(18 + 11 * Math.sin(u * t * 1.7 + p));
      f.rect(u, h, 1, d, [0x1b1039, 0x28104d, 0x33185c, 0x43216c]);
      if (u % 15 === 0) f.rect(u, h + d, 1, R(8), 0x241043);
    }
  }
  for (let i = 0; i < f.w * f.h / 140; i++) {
    const u = R(f.w), v = R(f.h);
    f.px(u, v, R() < 0.8 ? 0x644597 : 0xbe86bd);
    if (i % 43 === 0) { f.line(u, v - 2, u, v + 2, 0x9b70bc); f.line(u - 1, v, u + 1, v, 0xf1c09e); }
  }
  for (const r of [56, 87, 90, 124, 130, 174]) arco(f, x, y, r, 0x533064);
  for (let i = 0; i < 60; i++) { f.at(x, y, i * vuelta / 60); f.line(0, -121, 0, i % 5 ? -118 : -112, i % 5 ? 0x5c336e : 0x976274); }
  f.at(); f.glow(x, y, 143, 0x973edd, 0.42);
  f.ell(x, y, 48, 48, [0x0c081b, 0x130921, 0x1e0d36]); arco(f, x, y, 49, 0xb463a1, 2.2, 3.6);
  f.cap(x, y, x, y - 75, 3, 0.6, 0xa26591); f.cap(x, y, x + 45, y, 4, 0.7, 0xc78989);
  f.ell(x, y, 7, 7, [0x854272, 0xd1928a, 0xfee09a]); f.glow(x, y, 34, 0xe167c6, 0.4);
  const bronce = [0x20102b, 0x43203b, 0x67324a, 0xa76156];
  for (let u = 36; u < m.w + 69; u += 296) {
    cadena(m, u + 44, -6, m.h, [0x20122e, 0x4a294c, 0x71445a]);
    for (let v = R(-8, 52); v < m.h + 58; v += 236) {
      rueda(m, u, v, R(77, 105), R(1), bronce);
      rueda(m, u + 91, v + 106, 52, R(1), [0x1b102b, 0x311b3a, 0x522544, 0x8f4a52]);
      halo(m, u - 15, v - 31, 95, 0xea6c5a, 0.13);
    }
  }
  const horas = ['XII', 'III', 'IX', 'VI', 'XI', 'IV', 'I', 'VIII'];
  for (let v = 43; v < m.h; v += 152) for (let u = 55; u < m.w; u += 130) hora(m, u, v + R(-5, 56), R(-0.33, 0.33), horas[Math.floor(R(8))]);
  const oscuro = [0x0c091a, 0x1f1024, 0x32172e, 0x5c2d3e];
  for (let u = 13; u < n.w; u += R(246, 328)) {
    cadena(n, u, -2, n.h, oscuro); cadena(n, u + 12, 3, n.h, oscuro);
    rueda(n, u + 39, n.h + 10, R(84, 122), R(1), oscuro);
    rueda(n, u + 174, -27, R(62, 93), R(1), oscuro);
  }
  // Arena que todavía cae.
  for (let i = 0; i < n.w / 70; i++) {
    const a = R(n.w), v = R(n.h);
    for (let j = 0; j < 90; j++) { const t = R(-59, 68); n.px(a + 0.16 * t + R(-1, 1) * (1 + t * t * 0.004), v + t, j % 6 ? 0x79425d : 0xc08462); }
  }
};
