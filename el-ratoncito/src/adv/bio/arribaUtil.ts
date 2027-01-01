import { Buf, type Ramp } from '../../px';
import type { Rnd } from '../biomes';

export type Escena = (f: Buf, m: Buf, n: Buf, R: Rnd) => void;
export const oro = [0x392137, 0x744041, 0x995945, 0xd58a59], sombra = 0x161124;

// Luz en su propio plano de paralaje, también sobre los huecos del lienzo.
export function halo(b: Buf, x: number, y: number, r: number, c: number, k: number) {
  const R = c >> 16, G = c >> 8 & 255, B = c & 255, x0 = Math.max(0, Math.floor(x - r)), x1 = Math.min(b.w, Math.ceil(x + r));
  for (let j = Math.max(0, Math.floor(y - r)); j < Math.min(b.h, y + r); j++) for (let i = x0; i < x1; i++) {
    const q = 1 - ((i - x) ** 2 + (j - y) ** 2) / (r * r); if (q <= 0) continue;
    const a = Math.floor(q * q * k * 26 + ((i ^ j) & 1) * 0.5) / 26; if (a <= 0) continue;
    const p = i + j * b.w, d = b.d[p], n = a + (d >>> 24) / 255 * (1 - a), t = a / n, u = 1 - t;
    b.d[p] = (Math.round(255 * n) << 24) | ((d >> 16 & 255) * u + B * t << 16) | ((d >> 8 & 255) * u + G * t << 8) | ((d & 255) * u + R * t);
  }
}

export function estrella(b: Buf, x: number, y: number, r: number, c: number) {
  b.poly(Array.from({ length: 10 }, (_, i) => {
    const a = i * Math.PI / 5, d = i % 2 ? r * 0.47 : r;
    return [x + d * Math.sin(a), y - d * Math.cos(a)];
  }), c);
}

export function caja(b: Buf, x: number, y: number, w: number, h: number, rot = 0) {
  b.at(x, y, rot);
  const a = w * 0.31;
  b.poly([[-w / 2, 0], [-w / 2, -h], [a, -h], [a, 0]], [0x241627, 0x3b2430, 0x523039, 0x603940]);
  b.poly([[a, 0], [a, -h], [w / 2, 4 - h], [w / 2, 0]], [0x1a1222, 0x34202d]);
  b.line(-w / 2, -h, a, -h, 0x8a5146); b.line(a, -h, w / 2, 4 - h, 0x56313a);
  b.poly([[-10, -h], [1, -h], [1, 12 - h], [-2, 10 - h], [-5, 13 - h], [-10, 12 - h]], 0x95604e);
  b.line(-9, -h, -9, 8 - h, 0xbc7857);
  b.cap(-10, -h * 0.55, 1, -h * 0.55, 2, 2, sombra);
  b.line(-10, 2 - h * 0.55, 1, 2 - h * 0.55, 0x76453e);
  for (const i of [a - 12, a - 7]) { b.line(i, -7, i, -13, 0x271423); b.poly([[i - 2, -11], [i, -15], [i + 2, -11]], 0x271423); }
  b.line(a - 15, -5, a - 4, -5, 0x271423); b.at();
}

export function libros(b: Buf, x: number, y: number, count: number, R: Rnd) {
  const cs: Ramp[] = [[0x36172b, 0x72273d, 0xa84652], [0x13182e, 0x1e3654, 0x395774], [0x141c2a, 0x224451, 0x386353], [0x311a32, 0x543160, 0x7b4367]];
  for (let j = 0; j < count; j++) {
    const w = R(55, 87), h = Math.floor(R(12, 20)), a = x - w / 2 + R(-9, 9), c = cs[j % 4];
    y -= h;
    b.rect(a, y, w, h, c); b.rect(a, y + 1, w, 1, c[2]); b.rect(a + 3, y + 2, 2, h - 4, c[0]);
    if (j % 3 === 1) { b.rect(a + 6, y + 3, w - 7, h - 6, [0x49303d, 0x785060]); b.rect(a + 12, y + 5, w - 13, 1, 0x573345); b.rect(a + 18, y + 4, 5, h, 0x8b3043); }
    else { for (const u of [9, 12, w - 10, w - 7]) b.rect(a + u, y + 2, 1, h - 5, 0x916049); estrella(b, a + w / 2, y + h / 2, 4, 0xa97456); }
  }
}

// Esquinas de una telaraña combada.
export function red(b: Buf, x: number, y: number, d: number, r: number, c: number) {
  b.at(x, y, 0, d, 1);
  const p = (a: number, s: number) => [Math.cos(a * 0.314) * s, Math.sin(a * 0.314) * s * 0.78];
  for (let i = 0; i <= 5; i++) { const [u, v] = p(i, r); b.line(0, 0, u, v, c); }
  for (let s = 7; s < r; s *= 1.6) for (let i = 0; i < 5; i++) {
    const [u, v] = p(i, s), [a, h] = p(i + 0.5, s * 0.87), [j, k] = p(i + 1, s);
    b.line(u, v, a, h, c); b.line(a, h, j, k, c);
  }
  b.at();
}
