import type { Buf, Ramp } from '../../px';
import type { Rnd } from '../biomes';
import { caja, halo, oro, red, sombra, type Escena } from './arribaUtil';

const hilos = [[0x341833, 0x6c2143, 0x9c3655, 0xd05566], [0x172038, 0x22455e, 0x316c7e, 0x529293], [0x391d2f, 0x723c38, 0x9e5c36, 0xc78b47], [0x261833, 0x52295e, 0x774080, 0xa5578e]];
function carretel(b: Buf, x: number, y: number, w: number, h: number, c: Ramp) {
  for (const v of [y, y - h]) {
    b.ell(x, v, w + 4, w / 4, 0x311a2a); b.ell(x, v - 3, w + 4, w / 4, [0x4b2934, 0x754339, 0x9c6250]);
    b.ell(x, v - 3, w * 0.35, w * 0.11, sombra);
  }
  for (let i = 0; i < w * 2; i++) b.rect(x - w + i, y - h + 3, 1, h - 5, c[i < w * 0.2 ? 1 : i < w * 0.65 ? 2 : i < w * 1.32 ? 1 : 0]);
  for (let i = 4; i < h - 3; i += 3) {
    b.line(x - w, y - i, x + w - 1, y - i - (i % 2 ? 1 : -2), c[1]);
    b.line(x - w * 0.82, y - i, x - w * 0.48, y - i + 1, c[3]);
  }
  b.line(x - w + 1, y - h + 8, x + w, y - h / 3, c[2]);
  b.line(x - w, y - 11, x + w, y - h + 6, c[2]);
}
function maquina(b: Buf, x: number, y: number) {
  b.at(x, y);
  const lac = [0x100e20, 0x1c172b, 0x2d253e, 0x483554];
  for (const r of [22, 18, 8]) b.ell(63, -51, r * 0.67, r, r === 18 ? 0x28182b : oro);
  for (let i = -2; i <= 2; i++) b.line(63, -51, 63 + Math.cos(i * 1.27) * 12, -51 + Math.sin(i * 1.27) * 18, 0x985e47, 2);
  b.cap(-67, -5, 60, -5, 7, 7, lac); b.line(-67, -9, 58, -9, 0x925343);
  b.poly([[9, -10], [16, -19], [19, -35], [13, -44], [0, -48], [-41, -48], [-45, -64], [-7, -62], [24, -70], [44, -69], [52, -56], [48, -24], [56, -10]], lac);
  b.curve([[-42, -60], [-8, -58], [26, -66], [42, -65], [48, -57]], 1, 0.6, 0x936147);
  b.ell(32, -50, 10, 12, oro); b.ell(32, -50, 8, 10, lac);
  for (let i = 0; i < 6; i++) b.ell(32 + Math.cos(i * 1.05) * 4, -50 + Math.sin(i * 1.05) * 5, 1.7, 2.5, 0xa3684f, i);
  b.line(24, -29, 21, -17, 0x754539); b.line(21, -17, 45, -17, 0x754539);
  b.cap(-46, -59, -46, -36, 12, 8, lac); b.cap(-49, -58, -49, -37, 5, 3, [0x4c3043, 0x825251, 0xaf7b59]);
  b.cap(-49, -32, -49, -19, 2, 1, 0x916c6a); b.line(-49, -19, -49, -10, 0xe0a884);
  b.line(-43, -35, -43, -14, 0x71505e, 2); b.line(-50, -14, -43, -14, 0xd29c6f);
  b.line(20, -82, -52, -72, 0x94516a); b.line(-52, -72, -54, -60, 0xa75a6c);
  b.at(); carretel(b, x + 21, y - 68, 5, 13, hilos[0]);
  b.rect(x - 98, y, 195, 11, [0x241225, 0x502639, 0x794141]);
  for (const u of [-87, 80]) b.rect(x + u, y + 10, 10, 88, [0x201227, 0x452137]);
  b.at(x, y); b.poly([[-98, 38], [-96, 5], [-73, -12], [-38, -12], [-56, 0], [-51, 29], [-63, 48], [-84, 39]], [0x331429, 0x6b1f42, 0xa63c52]);
  b.curve([[-65, 39], [-63, 24], [-68, 4], [-55, -10]], 2.5, 0.7, 0x541936); b.at();
  halo(b, x - 49, y - 19, 73, 0xff8849, 0.36);
}

export const costura: Escena = (f, m, n, R) => {
  f.rect(0, 0, f.w, f.h, [0x20152e, 0x34203f, 0x45274e, 0x39234a, 0x241935]);
  for (let i = 0; i < f.w; i += 38) {
    f.rect(i, 0, 2, f.h, 0x31203e);
    for (let j = 0; j < f.h; j += 38) {
      f.ell(i + 19, j, 2, 5, 0x51305c); for (const s of [-1, 1]) f.ell(i + 19 + s * 4, j + 4, 2, 4, 0x51305c, s * 0.8);
      f.px(i + 19, j + 11, 0x71446e);
    }
  }
  for (let y = 53; y < f.h; y += 154) for (let x = R(38, 110); x < f.w; x += R(165, 240)) {
    f.at(x, y, R(-0.25, 0.26));
    f.poly([[-44, -28], [37, -28], [37, 46], [-44, 46]], [0x513349, 0x69435e, 0x80546b]);
    f.poly([[-12, -17], [-24, -8], [-17, 1], [-33, 28], [16, 27], [1, 1], [10, -9], [-1, -17], [-5, -11]], 0x54324d);
    for (let j = -14; j <= 30; j += 5) f.line(23, j, 23, j + 2, 0x442840);
    f.ell(0, -25, 2, 2, 0x9d4356); f.at();
  }
  f.glow(f.w * 0.38, 96, 144, 0xe97c82, 0.29);
  const y = m.h - 73;
  for (let x = 0; x < m.w; x += 351) {
    const a = x + R(66, 93);
    m.rect(a - 3, y - 132, 6, 231, [0x28142a, 0x5f3641]); m.ell(a, y - 134, 5, 6, oro);
    m.at(a, y - 120);
    m.poly([[-8, -7], [8, -7], [9, 0], [28, 8], [23, 32], [14, 51], [25, 77], [26, 88], [-26, 88], [-25, 77], [-14, 51], [-23, 32], [-28, 8], [-9, 0]], [0x50283e, 0x734159, 0x93596b]);
    m.curve([[-8, -2], [-6, 21], [-13, 41], [-24, 79]], 3.2, 2.5, 0xb27958);
    for (let i = 0; i < 15; i++) m.line(-6 - Math.max(0, i - 4) * 1.5, i * 5, -8 - Math.max(0, i - 4) * 1.5, i * 5, 0x5a2f49);
    m.line(0, 0, 0, 87, 0x5b2d47); m.line(-14, 51, 14, 51, 0x4a2238, 2); m.at();
    maquina(m, x + 237, y);
  }
  for (let v = y - 172; v > 0; v -= 112) {
    m.rect(0, v, m.w, 8, [0x241427, 0x6a3545]);
    for (let x = 26; x < m.w; x += R(49, 73)) carretel(m, x, v - 3, 18, R(36, 70), hilos[Math.floor(R(4))]);
  }
  for (let x = R(27, 71); x < n.w; x += R(194, 286)) {
    const h = R(55, n.h * 0.57);
    n.at(x, 0, R(-0.14, 0.14)); n.poly([[-7, -1], [7, -1], [7, h], [-7, h]], [0x674038, 0xb0784c, 0x603643]);
    for (let j = 0; j < h - 5; j += 4) n.line(-7, j, j % 20 ? -4 : 2, j, 0x34182b);
    n.line(-6, h - 2, 6, h - 2, 0x452337, 2); n.at();
  }
  n.rect(0, n.h - 29, n.w, 29, [sombra, 0x4a2334]);
  for (let x = 18; x < n.w; x += R(118, 191)) {
    const y = n.h - 34, c = hilos[Math.floor(R(4))];
    carretel(n, x, y, R(19, 30), R(52, 90), c);
    n.curve([[x, y - 27], [x + 25, y - 10], [x + 39, y + 3], [x + 79, y - 1], [x + 104, y + 9]], 1, 0.6, c[2]);
    for (const u of [x + 44, x + 75]) {
      const r = R(12, 17), t = hilos[Math.floor(R(4))];
      n.at(u, y - r + 6, R(-0.4, 0.4)); n.ell(0, 0, r, r, t); n.ell(0, 0, r - 3, r - 3, t[0]); n.ell(0, 0, r - 4, r - 4, t);
      for (const a of [-3, 3]) for (const j of [-3, 3]) n.ell(a, j, 1.8, 2, sombra); n.at();
    }
  }
};

function baul(b: Buf, x: number, y: number) {
  b.at(x, y);
  b.ell(0, -36, 43, 19, [0x271729, 0x462433, 0x673544, 0x854853]);
  b.poly([[-44, -36], [44, -36], [44, 0], [-44, 0]], [0x211525, 0x402034, 0x612f40]);
  b.line(-44, -35, 43, -35, 0x1c1225, 3); b.line(-44, -37, 43, -37, 0x9a6151);
  for (const s of [-1, 1]) {
    const a = s * 30; b.line(a, -49, a, -6, 0x302138, 4); b.line(a, -49, a, -6, 0x8d5952);
    for (let j = -45; j < 0; j += 12) b.px(a + 2, j, 0xaf7863);
    b.ell(s * 39, -6, 5, 5, oro);
  }
  b.ell(0, -33, 7, 8, oro); b.ell(0, -34, 2.5, 2.5, sombra); b.line(-1, -33, -1, -29, sombra, 2); b.at();
}

export const atico: Escena = (f, m, n, R) => {
  const a = f.w / 2 + R(-38, 38), h = f.h * 0.36;
  f.rect(0, 0, f.w, f.h, [0x15122a, 0x232039, 0x302742]);
  for (let j = -30; j < f.h; j += 25) for (let x = -25; x < f.w + 30; x += 38) {
    f.at(x + (j % 2) * 19, j); f.poly([[-17, 0], [18, 0], [18, 17], [12, 23], [-12, 23], [-17, 17]], [0x252138, 0x322842, 0x282238]); f.at();
  }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const x = a + s * (43 + i * 130);
    f.line(x, -19, x + s * 234, f.h, 0x141329, 14); f.line(x, -17, x + s * 234, f.h, 0x483450, 2);
  }
  for (const [r, c] of [[66, 0x17172f], [61, 0x534059], [58, 0x261d3b], [53, 0x141737]]) f.ell(a, h, r, r, c);
  f.ell(a, h, 51, 51, [0x405487, 0x2d3c70, 0x1b224e, 0x191d43]);
  for (let i = 0; i < 90; i++) { const t = R(6.28), r = R(49); f.px(a + r * Math.sin(t), h + r * Math.cos(t), 0x8095bd); }
  f.ell(a + 19, h - 20, 16, 16, [0x8999c9, 0xb4c4da, 0xd9d6d8]);
  for (const [x, y, r] of [[12, -24, 3], [16, -29, 1.5], [22, -13, 4]]) f.ell(a + x, h + y, r, r, 0x98aed5);
  f.rect(a - 52, h - 2, 105, 5, 0x171830); f.rect(a - 2, h - 52, 5, 105, 0x171830);
  f.rect(a - 52, h + 2, 105, 1, 0x495780); f.rect(a + 2, h - 52, 1, 105, 0x495780);
  // Polvo suspendido entre los travesaños.
  for (const [dx, w] of [[-26, 13], [-6, 27], [29, 6]]) {
    const x = a + dx, y = h + 44, dy = f.h - y;
    f.poly([[x, y], [x + w, y], [x + w - dy * 0.32, f.h], [x - dy * 0.54, f.h]], [0x211e38, 0x343255, 0x485280]);
    for (let i = 0; i < 65; i++) { const v = R(dy); f.px(x + R(w) - v * R(0.33, 0.5), y + v, R() < 0.2 ? 0xb4b8d9 : 0x686d9d); }
  }
  f.glow(a + 18, h - 19, 150, 0x82b5ff, 0.43);
  for (let y = 9; y < m.h; y += 193) {
    m.rect(0, y - 9, m.w, 13, [0x181326, 0x2c2134, 0x49354a]);
    for (let x = 25; x < m.w + 32; x += 307) {
      m.rect(x, y, 17, 193, 0x1a1529); m.rect(x + 14, y, 3, 193, 0x493047);
      for (const s of [-1, 1]) {
        m.line(x + 2, y + 81, x + 88 * s, y, 0x21182c, 12); m.line(x + 4, y + 90, x + 88 * s, y + 9, 0x3c2c40, 2);
      }
      m.ell(x + 9, y + 83, 3, 3, [sombra, 0x745464]);
      red(m, x + 17, y + 5, 1, R(46, 80), 0x514565);
    }
  }
  for (let x = R(60, 100); x < m.w + 50; x += 291) {
    const y = m.h - 31;
    m.at(x, y, -0.09);
    m.poly([[-45, 0], [-39, -100], [35, -100], [43, 0]], [0x2c1a2b, 0x603d47, 0x8a5b4f]);
    m.poly([[-37, -9], [-32, -92], [29, -92], [34, -9]], [0x282036, 0x3b3049]);
    m.poly([[-53, -6], [-39, -101], [-22, -106], [37, -101], [49, -36], [38, -58], [32, -46], [8, -63], [-12, -71], [-24, -31], [-37, -18]], [0x282238, 0x403856, 0x5b5877, 0x736d88]);
    for (const u of [-32, -21, 16, 30]) m.cap(u, -97, u * 1.31, u < 0 ? -38 : -55, 0.7, 4, 0x403953); m.at();
    caja(m, x + 78, y, 72, 54); baul(m, x + 155, y);
  }
  n.rect(0, n.h - 30, n.w, 30, [0x110e1c, 0x28192b]);
  for (let x = 31; x < n.w + 60; x += R(222, 299)) {
    const y = n.h - 30;
    caja(n, x, y, 86, 67); caja(n, x + 5, y - 67, 61, 38, -0.04);
    baul(n, x + 76, y + 6); red(n, x + 44, y - 67, 1, 42, 0x55465c);
  }
};

const cromo = [0x101a32, 0x26435c, 0x3b6179, 0x7799a6];
function grifo(b: Buf, x: number, y: number) {
  b.at(x, y);
  b.curve([[0, 0], [0, -21], [5, -30], [15, -32], [22, -26], [22, -20]], 4, 3, cromo);
  b.line(-9, -10, 8, -10, 0x779198, 3);
  for (const i of [-8, 9]) b.ell(i, -9, 4, 4, cromo);
  b.ell(22, -13, 1.5, 2.5, 0x8fb4c8); b.at();
}
function frasco(b: Buf, x: number, y: number, c: Ramp, r: number) {
  b.ell(x, y - r, r, r * 1.17, c); b.ell(x, y - r * 0.92, r * 0.57, r * 0.52, c[1]);
  b.ell(x, y - r, 3, 4, c[3]); b.rect(x - 5, y - r * 2.25, 10, 6, oro);
  b.ell(x, y - r * 2.3 - 4, 7, 6, c); b.ell(x - r * 0.6, y - r * 1.48, 1.5, 4, c[3], 0.4);
  b.rect(x - r * 0.55, y - 2, r * 1.1, 3, c[1]);
}
export const bano: Escena = (f, m, n, R) => {
  f.rect(0, 0, f.w, f.h, 0x15293f);
  for (let y = -16; y < f.h; y += 38) for (let x = -8; x < f.w; x += 38) {
    const c = R() < 0.2 || y > f.h * 0.58 ? [0x183543, 0x1f434d, 0x214955] : [0x1a3550, 0x25475e, 0x2a5065];
    f.rect(x, y, 36, 36, c); f.rect(x + 1, y, 33, 1, 0x396175); f.rect(x, y + 1, 1, 34, 0x31566a);
    if (R() < 0.28) f.line(x + 4, y + 16, x + 13, y + 4, 0x345b70, 2);
  }
  for (let x = 34; x < f.w + 20; x += 312) {
    f.rect(x, 11, 68, 4, cromo);
    for (let i = 0; i < 5; i++) {
      const u = x + i * 15;
      f.ell(u, 17, 3, 8, cromo); f.rect(u - 7, 20, 15, f.h - 58, 0x17283f);
      f.rect(u - 5, 20, 9, f.h - 58, 0x28435b); f.rect(u - 4, 20, 3, f.h - 58, 0x36556b);
      f.ell(u, f.h - 39, 7, 5, 0x254560);
      for (let y = 40; y < f.h - 50; y += 40) f.ell(u - 2, y + i % 2 * 14, 2, 5, 0x426483);
    }
  }
  f.glow(f.w / 2, 60, 149, 0x6cbcca, 0.22);
  for (let x = R(100, 138); x < m.w + 100; x += 358) {
    const y = m.h - 81;
    for (let v = y - 64; v > -40; v -= 169) {
      m.ell(x, v, 65, 62, cromo); m.ell(x, v, 60, 58, 0x142137);
      m.ell(x, v, 57, 55, [0x19283b, 0x213752, 0x284767, 0x366082]);
      m.at(x, v); m.poly([[-53, 17], [-15, -51], [2, -54], [-45, 32]], 0x48718d);
      m.line(-38, 36, 11, -51, 0x54849d, 3); m.line(2, 51, 50, -21, 0x325678, 5);
      m.curve([[10, -45], [29, -36], [42, -22]], 1.4, 0.5, 0x5f94ac); m.at();
      for (const s of [-1, 1]) {
        m.ell(x + s * 76, v, 6, 11, [0x42718a, 0x78adbd, 0xb9dcd0]);
        halo(m, x + s * 76, v, 62, 0x78d5e3, 0.32);
      }
    }
    m.rect(x - 12, y + 19, 24, 80, cromo); grifo(m, x - 10, y);
    m.ell(x, y + 2, 62, 27, cromo); m.rect(x - 64, y - 4, 128, 8, cromo);
    const a = x + 175;
    grifo(m, a - 66, y + 20);
    m.ell(a, y + 23, 90, 49, [0x183045, 0x234562, 0x365c72, 0x537c87]);
    m.rect(a - 93, y + 15, 186, 10, cromo);
    for (let u = -81; u < 84; u += 6) m.ell(a + u, y + R(10, 16), R(6, 10), R(4, 10), [0x325678, 0x53839a, 0x80a4ab]);
    m.ell(a, y + 3, 13, 8, oro); m.ell(a + 8, y - 6, 7, 7, oro); m.ell(a + 15, y - 4, 5, 2, 0xb6573a);
    m.ell(a + 10, y - 7, 1.4, 1.4, sombra); m.ell(a - 4, y + 2, 6, 3, 0x91543c);
  }
  const y = n.h - 34;
  n.rect(0, y, n.w, 34, [0x0e1324, 0x13253c, 0x234459]);
  for (let x = 5; x < n.w; x += 243) {
    n.rect(x, 0, 14, y, 0x17263b); n.rect(x + 3, 0, 5, y, 0x2f5067); n.rect(x + 4, 0, 1, y, 0x54748b);
    for (let j = 33; j < y; j += 87) n.rect(x - 3, j, 20, 9, cromo);
    frasco(n, x + 31, y, [0x261531, 0x532750, 0x803859, 0xb9627b], R(14, 22));
    frasco(n, x + 66, y, [0x101932, 0x173554, 0x26616b, 0x519997], R(10, 16));
    n.ell(x + 112, y - 3, 32, 6, cromo); n.cap(x + 101, y - 10, x + 121, y - 10, 8, 8, [0x482c50, 0x885072, 0xb37b93]);
    for (let i = 0; i < 5; i++) { const a = x + R(78, 148), v = y - R(15, 57), r = R(2, 7); n.ell(a, v, r, r, 0x55839e); n.ell(a, v, r - 1, r - 1, 0x284860); n.px(a - 1, v - r + 1, 0xc3dce5); }
  }
};
