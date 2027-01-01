import type { Buf, Ramp } from '../../px';
import type { Rnd } from '../biomes';
export type Escena = (f: Buf, m: Buf, n: Buf, R: Rnd) => void;
export const nogal = [0x191021, 0x2e192b, 0x492639, 0x663640, 0x835043];
export const bronce = [0x29182a, 0x50303a, 0x884b3e, 0xb5764b];
export const metal = [0x15142a, 0x292746, 0x414365, 0x63678b, 0x8996b2];

// Halo también sobre los huecos transparentes de una capa de paralaje.
export function halo(b: Buf, x: number, y: number, r: number, color = 0xff8e38, fuerza = 0.35) {
  x = Math.round(x); y = Math.round(y);
  const rojo = color >> 16, verde = color >> 8 & 255, azul = color & 255;
  for (let j = Math.max(0, y - r); j < Math.min(b.h, y + r); j++) {
    const v = (j - y) ** 2;
    for (let i = Math.max(0, x - r); i < Math.min(b.w, x + r); i++) {
      const q = 1 - ((i - x) ** 2 + v) / (r * r); if (q <= 0) continue;
      const k = q ** 3 * fuerza, p = j * b.w + i, d = b.d[p], a = k + (d >>> 24) / 255 * (1 - k);
      const t = k / a, u = 1 - t;
      b.d[p] = (255 * a << 24) | ((d >> 16 & 255) * u + azul * t << 16) | ((d >> 8 & 255) * u + verde * t << 8) | ((d & 255) * u + rojo * t);
    }
  }
}
export function niveles(b: Buf, paso = 152, margen = 48) {
  const total = Math.max(1, Math.round((b.h - margen) / paso));
  return Array.from({ length: total }, (_, i) => Math.round((b.h - margen) * (i + 1) / total));
}
export function tabla(b: Buf, y: number, R: Rnd, h = 14, c: Ramp = nogal) {
  b.rect(0, y, b.w, h, c); b.rect(0, y + 3, b.w, 2, c[0]); b.rect(0, y + 5, b.w, 1, c[2]);
  for (let x = 0; x < b.w; x += R(17, 35)) {
    b.rect(x, y + 1, R(4, 14), 1, c[3]); b.rect(x + 3, y + 7, R(8, 21), 1, c[1]);
  }
}
export function cilindro(b: Buf, x: number, y: number, r: number, h: number, c: Ramp) {
  b.rect(x - r, y - h, 2 * r, h, c[0]);
  for (const [u, w, i] of [[-0.94, 1.75, 1], [-0.8, 1.2, 2], [-0.63, 0.23, 3], [0.9, 0.08, 2]]) b.rect(x + u * r, y - h, r * w, h, c[i]);
  b.ell(x, y - h, r, r * 0.18, c); b.ell(x, y, r, r * 0.12, c[0]);
}
export function frasco(b: Buf, x: number, y: number, r: number, h: number, tipo: number, R: Rnd) {
  const c = [[0x221a32, 0x42223a, 0x6d3248, 0xa34a55], [0x121d29, 0x243437, 0x3b5043, 0x65714c],
    [0x26182b, 0x502a31, 0x794236, 0xaa6841], [0x15172d, 0x222843, 0x343e5c, 0x575e7a]][tipo];
  const t = y - h;
  b.cap(x, t + r, x, y - r, r, r, metal); cilindro(b, x, y - 4, r, h - 10, metal);
  cilindro(b, x, y - 5, r - 2, h - 15, c);
  for (let i = 0; i < h / 3; i++) b.ell(x + R(4 - r, r - 4), y - R(8, h - 13), 3, 2, c, R(-1, 1));
  b.rect(x - r + 2, t - 3, 2 * r - 3, 7, bronce); b.rect(x - r + 3, t - 3, 2 * r - 6, 1, 0xb58058);
  for (let i = 2; i < 2 * r - 5; i += 3) b.rect(x - r + i, t - 1, 1, 3, 0x48243a);
  b.rect(x - r + 4, t + 8, 2, h * 0.27, 0x898299); b.rect(x - r + 4, y - 10, 2, 4, 0x716678);
  b.rect(x - r / 2, y - h * 0.57, r + 3, 11, [0x775046, 0xa27b61]);
  for (let i = 0; i < 3; i++) b.rect(x - r / 2 + 3, y - h * 0.57 + 3 + i * 2, R(4, r - 3), 1, 0x533147);
}
export function ventana(b: Buf, x: number, y: number, r: number, luz = true) {
  b.rect(x - r - 2, y - r - 3, 2 * r + 5, 2 * r + 7, 0x1c1328);
  b.rect(x - r, y - r - 1, 2 * r + 1, 2 * r + 3, luz ? [0xe99956, 0xd16b43, 0x97423a] : [0x554664, 0x312542]);
  b.rect(x, y - r - 1, 1, 2 * r + 3, 0x3a1a2b); b.rect(x - r, y, 2 * r + 1, 1, 0x3a1a2b);
  b.rect(x - r - 3, y + r + 2, 2 * r + 7, 2, bronce);
  if (luz) halo(b, x, y, 5 * r, 0xff8a34, 0.26);
}
