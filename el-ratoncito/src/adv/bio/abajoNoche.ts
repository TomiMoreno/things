import type { Buf, Ramp } from '../../px';
import type { Rnd } from '../biomes';
import { bronce, cilindro, frasco, halo, metal, niveles, nogal, tabla, ventana, type Escena } from './abajoObjetos';

function luna(b: Buf, x: number, y: number, r: number) {
  halo(b, x, y, r * 3, 0x789cef, 0.5); halo(b, x, y, r * 2, 0x84e4ff, 0.22);
  b.ell(x, y, r, r, [0x6586be, 0x809acc, 0x9bb4d6, 0xacc4db]);
  for (const [u, v, s] of [[-0.4, -0.23, 0.22], [-0.21, -0.41, 0.13], [0.46, 0.29, 0.21], [0.2, 0.45, 0.11], [0.37, -0.52, 0.16], [-0.29, 0.22, 0.08]])
    b.ell(x + u * r, y + v * r, r * s, r * s, 0x899fcc);
}
function taza(b: Buf, x: number, y: number, c: Ramp) {
  b.at(x, y);
  b.curve([[16, -28], [28, -32], [34, -29], [34, -21], [30, -15], [17, -9]], 3, 3, c);
  b.poly([[-22, -37], [22, -37], [18, -7], [13, 0], [-13, 0], [-18, -7]], c);
  b.ell(0, -37, 22, 4, c[3]); b.ell(0, -37, 20, 3, 0x201931); b.line(-17, -32, -15, -16, c[3], 2);
  b.ell(0, -16, 4, 4, c[1]); b.ell(-4, -20, 3, 3, c[1]); b.ell(4, -20, 3, 3, c[1]); b.at();
}
function pava(b: Buf, x: number, y: number) {
  b.at(x, y);
  const azul = [0x15152e, 0x222945, 0x303d63, 0x3d5880, 0x587ead];
  b.curve([[-23, -43], [-29, -64], [-25, -80], [-15, -87], [5, -89], [22, -81], [29, -67], [26, -43]], 4, 4, metal);
  b.curve([[-26, -79], [-15, -87], [5, -89], [20, -82]], 6, 6, [0x161324, 0x261c32, 0x402f46]);
  b.poly([[-30, -36], [-51, -46], [-64, -61], [-75, -56], [-58, -26], [-34, -9]], azul);
  b.line(-68, -53, -55, -34, 0x658aba, 2); b.ell(-70, -59, 9, 3, metal, -0.42);
  b.ell(0, -23, 42, 32, azul); b.ell(0, -3, 38, 7, azul); b.cap(-35, -3, 35, -3, 3, 3, metal);
  b.ell(0, -50, 27, 6, metal); b.ell(0, -52, 24, 7, azul); b.cap(0, -57, 0, -63, 3, 6, nogal);
  b.ell(-23, -35, 8, 4, 0x759cc2, -0.6); b.ell(-31, -28, 2, 2, 0x8db1c8);
  b.ell(12, -14, 17, 5, 0x1e2343, -0.27); b.ell(26, -44, 4, 4, bronce); b.at();
}
export const cocina: Escena = (f, m, n, R) => {
  f.rect(0, 0, f.w, f.h, 0x141632);
  for (let y = 0; y < f.h; y += 34) for (let x = 0; x < f.w; x += 34) {
    f.rect(x, y, 33, 33, R() < 0.2 ? [0x242742, 0x303654] : [0x1f2443, 0x292e54]);
    f.rect(x + 2, y + 1, 29, 1, 0x404469); f.rect(x + 1, y + 3, 1, 26, 0x353a62);
    if ((x + y) % 102 === 0) for (let i = 0; i < 4; i++) f.ell(x + 16 + Math.cos(i * 1.57) * 5, y + 16 + Math.sin(i * 1.57) * 5, 2.5, 4, 0x373e67, i * 1.57 - 1.57);
  }
  const u = Math.floor(f.w * 0.53), v = Math.floor(f.h * 0.28);
  f.rect(u - 78, v - 91, 156, 148, 0x151730); f.rect(u - 70, v - 87, 140, 136, [0x556e9c, 0x304579, 0x192458, 0x101333]);
  for (let j = 0; j < 63; j++) f.raw(u + R(-68, 68), v + R(-84, 47), 0x92acd6);
  luna(f, u + 33, v - 4, 21);
  for (let x = u - 68; x < u + 67; x += 16) f.rect(x, v + 49, 4, -2, 0x11142b);
  for (const d of [-1, 1]) {
    f.rect(u + 69 * d, v - 87, 3, 137, 0x454872);
    f.poly([[u + 71 * d, v - 87], [u + 34 * d, v - 87], [u + 52 * d, v + 1], [u + 68 * d, v + 30]], [0x1c2044, 0x383869, 0x423a62]);
  }
  f.rect(u - 2, v - 88, 5, 139, 0x1d2348); f.rect(u - 71, v + 20, 142, 4, 0x1d2348);
  f.rect(u - 84, v + 50, 168, 10, metal); halo(f, u, v + 31, 142, 0x5f8adc, 0.36);
  for (let y = 18; y < f.h; y += 154) for (const x of [u - 232, u + 104]) {
    f.rect(x, y, 123, 6, metal);
    for (let j = 0; j < 4; j++) {
      const t = x + 13 + j * 31, h = R(32, 55);
      f.at(t, y + 4, R(-0.11, 0.11)); f.cap(0, 1, 0, h, 2.3, 1.2, metal); f.ell(0, 1, 1.3, 2, 0x16132d);
      f.ell(0, h, j % 2 ? 9 : 12, 12, metal); f.ell(1, h, 7, 9, 0x2c2b4f);
      if (j % 2) for (const p of [-3, 0, 3]) f.line(p, h - 5, p, h + 4, 0x515779);
      f.at();
    }
  }
  const y = Math.min(m.h - 72, 160);
  m.rect(0, y + 6, m.w, m.h, 0x131328);
  for (let j = y + 13; j < m.h; j += 45) for (let x = 0; x < m.w; x += 111) {
    const a = R() < 0.38 ? 11 : 0;
    m.rect(x + 2, j + a, 108, 41, [0x19152d, 0x302341, 0x4e3650]); m.rect(x + 6, j + a + 4, 99, 31, 0x221a34);
    m.rect(x + 8, j + a + 6, 95, 27, [0x2d203b, 0x412f48]); m.cap(x + 38, j + 20 + a, x + 71, j + 20 + a, 3, 3, metal);
    if (a) { m.rect(x + 2, j + a, 108, 2, 0x63506b); m.line(x + 2, j, x + 2, j + a, 0x453046, 3); }
  }
  tabla(m, y, R, 13, metal);
  for (let x = Math.floor(R(-25, 12)); x < m.w; x += 412) {
    pava(m, x + 121, y - 3); taza(m, x + 202, y, [0x331833, 0x542344, 0x743451, 0x9a536c]);
    taza(m, x + 29, y, metal);
    const t = x + 265;
    m.rect(t, 0, 121, m.h, 0x15142b); m.rect(t + 5, 0, 105, m.h, [0x242340, 0x37395a, 0x50577a]);
    m.rect(t + 9, 0, 3, m.h, 0x616587); m.rect(t + 2, 87, 112, 6, 0x17172c);
    for (const v of [54, 106]) m.cap(t + 18, v, t + 18, v + 24, 4, 4, metal);
    m.at(t + 61, 71, -0.16); m.poly([[-19, -21], [19, -21], [19, 22], [-19, 22]], [0x74759a, 0x9491a1]);
    for (let i = 0; i < 5; i++) m.line(-13, i * 5 - 8, R(3, 13), i * 5 - 8, 0x494970);
    m.line(-12, 15, 5, 15, 0x823550); m.ell(0, -20, 6, 6, [0x552139, 0xb24554]); m.at();
    for (const [a, b] of [[88, 34], [83, 119], [45, 143]]) m.ell(t + a, b, 7, 7, a === 83 ? bronce : metal);
    halo(m, x + 88, y - 64, 98, 0x678ce5, 0.19);
  }
  for (let x = R(-70, 0); x < n.w; x += R(218, 307)) {
    const t = n.h - 14;
    for (let i = 0; i < 4; i++) n.ell(x + 36, t - 6 * i, 54 - i * 4, 7, [0x120f21, 0x23213b, 0x353450]);
    taza(n, x + 28, t - 20, [0x161328, 0x231c38, 0x322a48, 0x453d60]);
    n.at(x + 3, 0, -0.09); n.cap(0, -33, 0, 31, 3, 2, 0x141329); n.ell(0, 44, 11, 15, [0x131128, 0x24203b]); n.at();
  }
};

function tela(b: Buf, x: number, y: number, r: number, d: number) {
  b.at(x, y, 0, d);
  const p = (i: number, s: number) => [Math.cos(i * Math.PI / 12) * s, Math.sin(i * Math.PI / 12) * s];
  for (let i = 0; i <= 6; i++) {
    const [u, v] = p(i, r); b.line(0, 0, u, v, 0x544962);
    if (i) for (let s = 9; s < r; s += 9) b.curve([p(i - 1, s), p(i - 0.5, s * 0.93), p(i, s)], 0.52, 0.52, 0x544962);
  }
  b.at();
}
function manometro(b: Buf, x: number, y: number, R: Rnd) {
  b.ell(x, y, 16, 16, bronce); b.ell(x, y, 13, 13, 0x261b30); b.ell(x, y, 11, 11, [0x645068, 0x94746f, 0xb79277]);
  for (let i = -4; i <= 4; i++) {
    b.at(x, y, i * 0.55); b.line(0, -10, 0, -8, i > 1 ? 0x8f2337 : 0x483346);
  }
  b.at(x, y, R(-1.5, 1.5)); b.cap(0, 0, 0, -9, 1.5, 0.5, 0x481c32); b.ell(0, 0, 2, 2, 0x241122); b.at();
}
const cobre = [0x161121, 0x322035, 0x553040, 0x80473f, 0x92584e];
function caldera(b: Buf, x: number, y: number, R: Rnd) {
  b.curve([[x, y - 84], [x, y - 119], [x - 8, y - 127], [x - 58, y - 127], [x - 68, y - 136], [x - 68, y - 174]], 10, 10, cobre);
  for (const u of [-21, -48]) b.rect(x + u, y - 139, 6, 25, cobre);
  b.ell(x, y - 88, 48, 22, cobre); cilindro(b, x, y, 48, 88, [0x161321, 0x281b2c, 0x402536, 0x512d39]);
  for (const v of [-88, -80, -11]) {
    b.rect(x - 49, y + v, 99, 7, cobre);
    for (let u = -44; u <= 44; u += 11) b.ell(x + u, y + v + 3, 1.5, 1.5, bronce);
  }
  manometro(b, x + 17, y - 84, R);
  b.ell(x, y - 41, 36, 28, bronce); b.ell(x, y - 41, 33, 25, 0x1a101f);
  b.ell(x, y - 41, 29, 21, [0xe8722d, 0xc7441d, 0x8c2a23, 0x50182a, 0x2d1224]);
  for (let i = -3; i <= 3; i++) {
    const u = x + i * 6; b.cap(u, y - 31, u + R(-4, 4), y - R(37, 53), 5, 0.3, [0xbb3920, 0xeb5f21, 0xff982e]);
  }
  b.ell(x, y - 31, 21, 6, [0xe1581b, 0xff9231, 0xffc14d]);
  for (let i = -3; i <= 3; i++) {
    const h = Math.sqrt(1 - (i / 3.8) ** 2) * 22;
    b.cap(x + i * 8, y - 41 - h, x + i * 8, y - 41 + h, 1.9, 1.9, 0x2c1420);
  }
  halo(b, x, y - 38, 103, 0xff5618, 0.31); halo(b, x, y - 34, 51, 0xff931c, 0.24);
}
export const sotano: Escena = (f, m, n, R) => {
  f.rect(0, 0, f.w, f.h, 0x161427);
  for (let y = 0; y < f.h; y += 15) for (let x = -18 * (y % 2); x < f.w; x += 37) {
    f.rect(x, y, 36, 14, R() < 0.5 ? [0x21192d, 0x302238] : [0x241d32, 0x39293b]);
    f.rect(x + 1, y + 1, R(7, 32), 1, 0x423047);
    if (R() < 0.3) f.rect(x + R(4, 27), y + 10, 2, R(7, 26), 0x1b1c31);
  }
  for (let x = 25; x < f.w; x += 223) {
    f.cap(x, 0, x, f.h, 8, 8, metal); f.cap(x + 21, 0, x + 21, f.h, 4, 4, metal);
    for (let y = 16; y < f.h; y += 95) f.rect(x - 11, y, 39, 7, metal);
    f.rect(x + 62, 23, 107, 45, 0x121124); f.rect(x + 66, 27, 99, 37, [0x283960, 0x426297, 0x6590b6]);
    for (let i = 0; i < 5; i++) f.rect(x + 74 + i * 20, 26, 4, 39, 0x17152c);
    f.rect(x + 57, 68, 117, 6, metal); halo(f, x + 116, 59, 96, 0x659ed6, 0.35);
  }
  for (const y of niveles(m, 155, 29)) {
    for (let x = Math.floor(R(-51, -13)); x < m.w; x += 315) {
      m.cap(x + 48, y - 32, x + 250, y - 32, 6, 6, cobre);
      caldera(m, x + 120, y, R);
      m.rect(x + 197, y - 121, 7, 121, nogal); m.rect(x + 303, y - 121, 7, 121, nogal);
      for (const v of [y - 6, y - 64]) {
        m.rect(x + 192, v, 122, 8, nogal);
        for (let i = 0; i < 3; i++) frasco(m, x + 221 + i * 30, v, 13, R(31, 47), R() < 0.5 ? 1 : 3, R);
      }
      tela(m, x + 303, y - 55, 41, -1); tela(m, x + 45, y - 117, 43, 1);
    }
    tabla(m, y, R, 16, metal);
  }
  for (let x = Math.floor(R(8, 52)); x < n.w; x += Math.floor(R(249, 357))) {
    n.cap(x, 0, x, n.h, 9, 9, [0x100d1b, 0x211326, 0x3a2030, 0x4e2a35]);
    for (let y = 18; y < n.h; y += 164) {
      n.rect(x - 13, y, 27, 9, cobre); n.rect(x - 13, y + 72, 27, 9, cobre);
      n.cap(x, y + 115, x + 36, y + 115, 5, 5, cobre); manometro(n, x + 36, y + 115, R);
      tela(n, x + 9, y + 7, 55, 1);
    }
  }
  for (let y = n.h - 13; y >= 0; y -= 251) {
    n.rect(0, y, n.w, 15, cobre); for (let x = R(33); x < n.w; x += 118) n.rect(x, y - 3, 10, 21, cobre);
  }
};

function pasto(b: Buf, x: number, y: number, h: number, d: number, c: Ramp) {
  b.poly([[x - 5, y], [x + d * 0.25 - 4, y - h * 0.61], [x + d, y - h], [x + d * 0.25 + 3, y - h * 0.61], [x + 6, y]], c);
}
const hoja = [0x0b1928, 0x10303a, 0x195043, 0x3c7357], pino = [0x0b1325, 0x102233, 0x153242, 0x215153];
function tomatera(b: Buf, x: number, y: number) {
  b.at(x, y);
  b.poly([[-28, -41], [28, -41], [21, 0], [-21, 0]], [0x281828, 0x48303a, 0x723a3f]);
  b.cap(-30, -43, 30, -43, 5, 5, [0x522433, 0x84373a, 0x995044]); b.ell(0, -47, 29, 4, 0x22192a);
  b.curve([[0, -46], [-6, -83], [4, -112], [1, -136]], 3, 1, hoja);
  for (const [u, v, d] of [[-4, -75, 1], [0, -93, -1], [3, -114, 1], [2, -129, -1]]) {
    b.cap(u, v, u + d * 24, v - 12, 1.7, 1, hoja);
    for (let j = 1; j < 4; j++) b.ell(u + d * j * 8, v - 9 - j * 4, 4, 9, hoja, -d * 0.4);
    b.ell(u + d * 31, v - 12, 12, 5, hoja, d * 0.2);
  }
  for (const [u, v] of [[-24, -88], [21, -105], [12, -92]]) {
    b.ell(u, v, 13, 12, [0x38152b, 0x711f39, 0x9b3644, 0xbc504c]); b.ell(u - 5, v - 5, 3, 2, 0xd37466, -0.4);
    for (const d of [-1, 1]) b.ell(u + 4 * d, v - 10, 6, 2, hoja, d * 0.4);
  }
  b.at();
}
function regadera(b: Buf, x: number, y: number) {
  const c = [0x0e1b2a, 0x193143, 0x285366, 0x397387];
  b.at(x, y);
  b.curve([[-24, -39], [-24, -62], [-17, -73], [3, -78], [23, -70], [29, -44]], 3.5, 3.5, c);
  b.curve([[23, -44], [44, -52], [55, -43], [56, -32], [46, -18], [29, -13]], 4, 4, c);
  b.cap(-19, -12, -73, -62, 11, 3, c); b.cap(-74, -62, -81, -68, 4, 13, c);
  b.ell(-83, -70, 5, 15, c, -0.7); b.line(-92, -80, -74, -60, 0x528194);
  for (let i = -3; i <= 3; i++) b.px(-85 + i * 2, -70 + i * 2, 0x182a38); b.at();
  cilindro(b, x, y, 32, 46, c); b.ell(x, y - 46, 29, 4, 0x122439);
  for (const v of [y - 42, y - 9]) b.rect(x - 32, v, 64, 3, c);
  for (let i = 0; i < 6; i++) b.ell(x + 6 * Math.cos(i * 1.047), y - 25 + 6 * Math.sin(i * 1.047), 3, 3, 0x44737e);
  b.ell(x, y - 25, 4, 4, 0x253f55);
}
function hongo(b: Buf, x: number, y: number, r: number) {
  const t = y - r * 1.65;
  b.cap(x + 3, y, x, t, 0.39 * r, 0.22 * r, [0x251e33, 0x504150, 0x887063]);
  b.ell(x, t, r, 0.62 * r, [0x301b33, 0x65213c, 0x963249, 0xba574f]);
  b.ell(x, t + 0.24 * r, r, 0.25 * r, [0x25172b, 0x7d444f, 0x9d6360]);
  for (const d of [-1, 0, 1]) b.ell(x + r * 0.53 * d, t - r * (d ? 0.2 : 0.39), 0.13 * r, 0.09 * r, 0xbe8c7a, d * 0.45);
}
export const jardin: Escena = (f, m, n, R) => {
  f.rect(0, 0, f.w, f.h, [0x142236, 0x23466a, 0x3a5684, 0x314579, 0x273566, 0x172353, 0x0e1338]);
  for (let i = 0; i < f.w; i++) {
    const x = R(f.w), y = R(136); f.raw(x, y, R() < 0.2 ? 0x8fb5e0 : 0x526a99);
    if (i % 49 === 0) { f.line(x - 1, y, x + 1, y, 0x7191cb); f.line(x, y - 1, x, y + 1, 0x7191cb); f.px(x, y, 0xb8d2eb); }
  }
  const u = Math.round(f.w * 0.59), v = Math.floor(f.h * 0.31);
  luna(f, u, v, 40);
  for (let i = 0; i < 10; i++) {
    const x = R(f.w), y = R(26, 125);
    for (let j = 0; j < 4; j++) f.ell(x + R(-25, 25), y - j * 1.7, R(13, 48), R(1, 3), j < 2 ? 0x374d81 : 0x465d90);
  }
  for (let x = 0; x < f.w; x += 16) f.ell(x, 166, R(27, 60), R(25, 50), [0x192945, 0x23385d]);
  const x = Math.round(f.w * 0.29), y = v + 70;
  f.at(x, y);
  f.poly([[-62, 28], [-62, -12], [-31, -43], [53, -43], [70, -14], [70, 28]], [0x121b35, 0x212e50]);
  f.poly([[-39, -42], [51, -42], [78, -14], [-11, -14]], 0x141c3c);
  f.poly([[-68, -10], [-36, -56], [0, -10]], 0x121934); f.poly([[-59, -11], [-36, -45], [-9, -11]], 0x283659);
  f.cap(39, -39, 39, -55, 6, 6, 0x171c36); f.line(32, -56, 45, -56, 0x35446b, 3);
  f.line(-70, -10, -36, -57, 0x536591, 2); f.line(-36, -57, 1, -11, 0x47567a, 2); f.at();
  for (const [dx, dy] of [[-35, -21], [-47, 2], [-22, 2], [16, 2], [45, 2]]) ventana(f, x + dx, y + dy, 4, dx === -35 || dx === 16);
  for (let i = 0; i < f.w; i += 8) f.ell(i, 192, 26, R(34, 47), 0x11203a);
  for (const t of niveles(m, 158, 17)) {
    for (let x = 0; x < m.w; x += 6) pasto(m, x, t, R(34, 85), R(-38, 38), pino);
    for (let x = Math.floor(R(-46, 5)); x < m.w + 42; x += 353) { tomatera(m, x + 61, t); regadera(m, x + 284, t); }
    for (let i = 0; i < m.w; i += 6) pasto(m, i, t + 13, R(17, 43), R(-22, 22), hoja);
    m.rect(0, t + 10, m.w, 14, 0x0b1928);
  }
  for (const t of niveles(n, 171, 6)) {
    for (let x = R(-14, 26); x < n.w + 40; x += R(118, 190)) {
      for (let j = 0; j < 9; j++) pasto(n, x + R(-14, 14), t, R(57, 167), R(-41, 41), j % 3 ? pino : hoja);
      hongo(n, x + 27, t, R(18, 29)); hongo(n, x + 57, t, R(10, 16));
    }
    for (let x = 0; x < n.w; x += 4) pasto(n, x, t + 5, R(14, 38), R(-20, 20), pino);
    for (let i = 0; i < n.w / 24; i++) {
      const x = R(n.w), y = t - R(32, 132); halo(n, x, y, 12, 0xadff62, 0.32); n.ell(x, y, 1, 1, 0xccf579);
    }
  }
};
