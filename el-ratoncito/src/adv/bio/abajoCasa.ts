import type { Buf } from '../../px';
import type { Rnd } from '../biomes';
import { bronce, cilindro, frasco, halo, metal, niveles, nogal, tabla, ventana, type Escena } from './abajoObjetos';

function tendal(b: Buf, x: number, y: number, w: number, ropa: boolean, R: Rnd) {
  const curva = (t: number) => y + 84 * t * (1 - t);
  for (let i = 0; i < w; i++) b.raw(x + i, curva(i / w), 0x201225);
  for (let i = 10; i < w - 6; i += ropa ? 20 : 15) {
    const u = x + i, v = Math.floor(curva(i / w));
    if (ropa) {
      const c = [0x764155, 0x556080, 0x976c63, 0x464762][Math.floor(R(4))];
      b.at(u, v, 0.48 - i / w);
      if (R() < 0.5) b.poly([[-4, 0], [-3, 13], [-9, 12], [-9, 16], [-1, 17], [2, 15], [3, 0]], [0x382138, c, c]);
      else b.poly([[-5, 0], [-10, 5], [-7, 8], [-5, 6], [-5, 14], [5, 14], [5, 6], [7, 8], [10, 5], [5, 0]], [0x452039, c, c]);
      b.line(-3, -1, -3, 2, 0xb17b56); b.line(2, -1, 2, 2, 0xb17b56); b.at();
    } else {
      const c = R() < 0.3 ? 0xff7058 : 0xffc067;
      b.rect(u - 1, v, 3, 4, 0x261329); halo(b, u, v + 5, 19, c, 0.4);
      b.ell(u, v + 5, 1.7, 2.2, c); b.raw(u, v + 4, 0xffe39b);
    }
  }
}
function carretel(b: Buf, x: number, y: number, h: number) {
  cilindro(b, x, y, 23, 6, nogal); cilindro(b, x, y - 6, 18, h - 10, [0x281329, 0x471d37, 0x6b2841, 0x853048]);
  for (let i = 9; i < h - 7; i += 3) b.line(x - 17, y - i, x + 16, y - i + (i % 2 ? -2 : 3), 0x441a34);
  cilindro(b, x, y - h + 5, 23, 6, nogal); b.ell(x, y - h - 1, 8, 2, 0x1d1225);
  b.curve([[x + 17, y - 27], [x + 21, y - 7], [x + 31, y - 1], [x + 45, y]], 1, 1, 0x81324a);
}
function casita(b: Buf, x: number, y: number, tipo: number, R: Rnd) {
  const h = Math.floor(R(62, 84)), t = y - h;
  if (tipo === 0) { // caja con etiqueta de fósforos
    b.rect(x - 40, t, 80, h, [0x321c2b, 0x59313b, 0x78433c]); b.rect(x + 26, t, 14, h, 0x301d2e);
    for (let v = t + 4; v < y; v += 4) for (let u = x + 28; u < x + 39; u += 4) b.rect(u + (v % 8 ? 0 : 1), v, 2, 2, 0x563444);
    b.rect(x - 37, t + 3, 60, h - 7, [0x513039, 0x986049]); b.rect(x - 35, t + 5, 56, h - 11, [0x3e2234, 0x6e2e3e]);
    b.ell(x - 7, t + 16, 21, 8, bronce); b.ell(x - 7, t + 16, 18, 6, 0x482136);
    for (let u = -1; u <= 1; u++) {
      b.line(x - 7, t + 21, x - 7 + 6 * u, t + 14, 0xb48560); b.ell(x - 7 + 6 * u, t + 13, 2, 2, 0xc3503f);
    }
    for (let i = 0; i < 5; i++) { b.line(x - 33, t - 2 - i * 2, x + 26, t - 2 - i * 2, 0xa46c49, 2); b.ell(x + 27 + i, t - 2 - i * 2, 4, 2, 0x8c3241); }
    x -= 6;
  } else if (tipo === 1) {
    cilindro(b, x, y, 32, h, [0x18152b, 0x293048, 0x42455b, 0x57576a]);
    for (const v of [t, t + 6, t + 10, y - 10, y - 5]) b.rect(x - 33, v, 67, 4, metal);
    b.ell(x, t, 33, 5, metal); b.ell(x, t, 30, 3, 0x1e192d);
    b.ell(x + 5, t - 10, 29, 6, metal, -0.38);
  } else { // dedal invertido
    b.ell(x, t + 11, 25, 15, metal);
    b.poly([[x - 25, t + 8], [x + 25, t + 8], [x + 32, y], [x - 32, y]], [0x21203b, 0x373757, 0x535575]);
    for (let j = 0; j < 6; j++) for (let i = -3; i <= 3; i++) {
      const u = x + i * 6 + (j % 2) * 3, v = t + 5 + j * 5;
      b.ell(u, v + 1, 2, 1.6, 0x62637e); b.ell(u, v, 2, 1.4, 0x302b47);
    }
    b.rect(x - 33, y - 9, 67, 7, metal);
  }
  for (const d of [-1, 1]) ventana(b, x + d * 18, y - 26, 5, R() < 0.83);
  b.cap(x, y - 17, x, y - 1, 9, 9, 0x1a1021); b.cap(x, y - 17, x, y - 3, 7, 7, nogal);
  b.ell(x + 4, y - 10, 1.4, 1.4, 0xd8944c); b.ell(x, y - 18, 4, 3, 0xeb9347); b.line(x, y - 21, x, y - 15, 0x652a2a);
  b.rect(x - 11, y - 2, 23, 3, bronce); halo(b, x, y - 17, 24, 0xff8a33, 0.3);
}
export const pueblo: Escena = (f, m, n, R) => {
  f.rect(0, 0, f.w, f.h, [0x291529, 0x472639, 0x503047, 0x39263e, 0x241c38]);
  for (let i = 0; i < f.w * f.h / 95; i++) f.ell(R(f.w), R(f.h), R(1, 7), R(1, 3), R() < 0.6 ? 0x41283e : 0x37233b, R(-1, 1));
  for (let x = 24; x < f.w; x += 147) {
    f.rect(x - 10, 0, 43, f.h, 0x221529); f.rect(x - 3, 0, 32, f.h, 0x392032); f.rect(x, 0, 3, f.h, 0x573040);
    for (let y = 15; y < f.h; y += R(47, 71)) {
      f.ell(x + 14, y, 5, 12, 0x27172a); f.ell(x + 14, y, 3, 9, 0x4f2938);
      f.curve([[x + 17, y - 27], [x + 23, y], [x + 15, y + 23]], 1, 0.5, 0x291728);
    }
    for (let y = R(47, 80); y < f.h; y += 157) { // estampilla con las sierras
      const u = x + 84; f.at(u, y, R(-0.14, 0.14));
      for (let i = -24; i <= 24; i += 4) for (const d of [-1, 1]) { f.ell(i, d * 17, 1.6, 2, 0x9a7160); if (Math.abs(i) <= 16) f.ell(24 * d, i, 2, 1.6, 0x9a7160); }
      f.poly([[-24, -17], [24, -17], [24, 17], [-24, 17]], 0x9a7160); f.poly([[-21, -14], [21, -14], [21, 14], [-21, 14]], [0xbf795c, 0x585375]);
      f.ell(10, -6, 5, 5, 0xc08a60); f.poly([[-21, 9], [-6, -8], [4, 3], [11, -1], [21, 9], [21, 14], [-21, 14]], 0x39283d);
      f.line(-11, -3, -6, -8, 0xc48f77); f.line(-6, -8, -2, -3, 0xc48f77); f.at();
    }
  }
  for (const y of niveles(m, 150, 38)) {
    for (let x = 45, i = Math.floor(R(3)); x < m.w + 34; x += R(86, 104), i++) casita(m, Math.round(x), y, i % 3, R);
    tabla(m, y, R, 19);
    for (let x = -21; x < m.w; x += 171) tendal(m, x, y - 137, 171, false, R);
  }
  for (const y of niveles(n, 158, 19)) {
    for (let x = R(-16, 37); x < n.w + 22; x += R(186, 260)) {
      carretel(n, x, y, R(45, 66)); tendal(n, x - 42, y - 125, 110, true, R);
      n.at(x + 38, y - 12, -0.3); n.ell(0, 0, 14, 15, nogal); n.ell(0, 0, 11, 12, 0x33192b);
      for (const u of [-3, 3]) for (const v of [-3, 3]) n.ell(u, v, 1.7, 2, 0x140d20); n.at();
    }
    tabla(n, y, R, 25);
  }
};

function harina(b: Buf, x: number, y: number) {
  b.at(x, y);
  b.poly([[-33, 0], [-28, -10], [-31, -38], [-26, -61], [-13, -71], [-22, -85], [19, -89], [10, -71], [23, -64], [30, -48], [28, -14], [33, 0]], [0x382033, 0x64404a, 0x896456, 0xaa8166]);
  b.poly([[-30, -9], [-27, -50], [-19, -60], [-22, -18]], 0x946650);
  for (const d of [-1, 1]) {
    b.cap(d * 10, -73, d * 16, -83, 1, 3, 0x6b443e); b.cap(d * 28, -8, d * 15, -15, 3, 0.5, 0x422539);
  }
  b.cap(-13, -71, 12, -72, 2, 2, 0x602038); b.ell(0, -35, 18, 22, 0x4e2536); b.ell(0, -35, 16, 20, 0xa57554);
  b.ell(0, -35, 14, 18, 0x642a38);
  for (let j = 0; j < 4; j++) for (const d of [-1, 1]) b.ell(4 * d, -29 - 5 * j, 2, 4, 0xb67f50, d * 0.65);
  b.line(0, -24, 0, -46, 0xc58c60); b.at();
}
function vela(b: Buf, x: number, y: number, h: number) {
  const u = y - h; b.ell(x, y - 2, 24, 5, bronce); cilindro(b, x, y - 4, 9, h - 4, [0x5a2831, 0x935036, 0xba6842, 0xd58b53]);
  for (const [i, j] of [[-7, 9], [-4, 5], [2, 16], [5, 8]]) b.cap(x + i, u, x + i, u + j, 2.7, 1.5, 0xe39453);
  b.line(x, u, x - 1, u - 7, 0x20142a); halo(b, x, u - 11, 97, 0xff7622, 0.48); halo(b, x, u - 11, 38, 0xffad40, 0.5);
  b.cap(x, u - 10, x + 2, u - 23, 5, 0.1, [0xff842a, 0xffc65b, 0xffdd78]); b.ell(x, u - 10, 2.5, 5, 0xffeda4);
}
export const despensa: Escena = (f, m, n, R) => {
  f.rect(0, 0, f.w, f.h, [0x161020, 0x26172b, 0x37233a, 0x1b1529]);
  for (let x = 0; x < f.w; x += 51) {
    f.rect(x, 0, 2, f.h, 0x151122); f.rect(x + 2, 0, 2, f.h, 0x3d2433);
    for (let i = 0; i < 10; i++) f.rect(x + R(6, 44), R(f.h), 1, R(20, 62), 0x271929);
  }
  for (let y = 8; y < f.h + 80; y += 87) {
    for (let x = 14; x < f.w; x += R(29, 47)) {
      const h = R(25, 64); cilindro(f, x, y, 14, h, [0x181022, 0x261928, 0x321e2e, 0x402735]);
      f.rect(x - 14, y - h, 28, 2, 0x533344); f.rect(x - 11, y - h / 2, 17, 7, 0x472a37);
    }
    tabla(f, y, R);
  }
  for (const y of niveles(m, 151, 38)) {
    for (let x = Math.floor(R(-53, 2)); x < m.w; x += 280) {
      harina(m, x + 47, y);
      for (let i = 0; i < 3; i++) frasco(m, x + 106 + 42 * i, y - 1, 18, Math.floor(R(49, 87)), Math.floor(R(4)), R);
      vela(m, x + 239, y, Math.floor(R(48, 71)));
      const u = x + 149, t = y - 146;
      m.curve([[u - 3, t - 7], [u + 2, t + 18], [u - 2, t + 45]], 2.2, 1, nogal);
      for (let i = 0; i < 5; i++) {
        const v = t + i * 8 + 10, p = u + (i % 2 ? 7 : -6);
        m.cap(u, v - 11, p, v, 1, 4, bronce);
        for (const d of [-1, 1, 0]) m.ell(p + d * 4, v, 4, 6, [0x452335, 0x74505a, 0x9b7469, 0xb89878], d * -0.32);
      }
    }
    tabla(m, y, R, 20);
  }
  for (const y of niveles(n, 174, 17)) {
    for (let x = Math.floor(R(-80, 10)); x < n.w; x += 255) {
      cilindro(n, x + 31, y - 2, 25, 62, [0x1d1223, 0x3a162b, 0x552239, 0x6e2e42]);
      for (const v of [y - 66, y - 60, y - 10, y - 5]) n.rect(x + 6, v, 51, 3, nogal);
      n.ell(x + 25, y - 35, 15, 13, bronce); n.ell(x + 25, y - 35, 10, 8, 0x792139);
      n.cap(x + 25, y - 41, x + 30, y - 46, 1, 2, 0x41422c);
      n.at(x + 65, y);
      n.poly([[0, 0], [0, -32], [70, -32], [70, 0]], [0x562636, 0x833c31, 0xa45532]);
      n.poly([[0, -32], [47, -48], [63, -43], [70, -32]], [0xbd7039, 0x9c4932]);
      for (const [u, v, r] of [[12, -22, 4], [24, -10, 5], [38, -24, 3], [54, -14, 7], [44, -38, 4]]) {
        n.ell(u, v + 1, r, r * 0.8, 0xc9763c); n.ell(u, v, r, r * 0.8, 0x562536);
      }
      n.at();
    }
    tabla(n, y, R, 22);
  }
};

function retrato(b: Buf, x: number, y: number, R: Rnd) {
  b.line(x, y - 47, x - 20, y - 24, 0x131724); b.line(x, y - 47, x + 22, y - 24, 0x131724);
  b.ell(x, y - 47, 2, 2, bronce); b.at(x, y, R() < 0.5 ? -0.13 : 0.1);
  for (let i = 0; i < 6; i++) {
    const w = 26 - i, h = 33 - i;
    b.poly([[-w, -h], [w, -h], [w, h], [-w, h]], [0x161321, 0x734139, 0x966442, 0x462535, 0xa77648, 0x2b1b2e][i]);
  }
  b.ell(0, 0, 19, 26, [0x39243b, 0x574058, 0x765469]); // los dueños, según los ratones
  b.ell(0, 17, 14, 9, 0x231a2e);
  b.ell(-2, -6, 11, 12, 0x342038); b.ell(-8, -14, 7, 7, 0x342038);
  b.cap(1, -5, 13, -1, 8, 2.5, 0x342038); b.ell(14, -2, 1.7, 1.7, 0x171227); b.px(5, -7, 0xd3a477);
  b.cap(-2, 5, 0, 11, 6, 4, 0x342038);
  if (R() > 0.5) { b.line(-13, -16, 8, -14, 0x1d1429, 2); b.poly([[-9, -24], [6, -23], [4, -14], [-8, -16]], 0x23162b); }
  else for (let i = -1; i <= 1; i++) b.ell(-8 + i * 4, -16, 3, 3, 0x9a4650);
  for (const d of [-1, 1]) b.ell(4 * d, 11, 5, 3, 0x8f3547, -d * 0.5); b.at();
}
export const escalera: Escena = (f, m, n, R) => {
  f.rect(0, 0, f.w, f.h, [0x13202a, 0x1d3538, 0x263f3c, 0x162831]);
  for (let x = 0; x < f.w; x += 22) {
    f.rect(x, 0, 9, f.h, 0x182c32); f.rect(x + 10, 0, 1, f.h, 0x395043);
    for (let y = 0; y < f.h; y += 24) {
      f.ell(x + 4, y, 1.5, 4, 0x364c40);
      for (const d of [-1, 1]) f.ell(x + 4 + 2 * d, y + 3, 1, 2, 0x364c40, d * 0.68);
    }
  }
  for (let y = f.h - 73; y > 0; y -= 213) {
    f.rect(0, y, f.w, 77, 0x201622);
    for (let x = 3; x < f.w; x += 55) {
      f.rect(x, y + 9, 51, 65, nogal); f.rect(x + 3, y + 12, 45, 59, 0x261a29); f.rect(x + 6, y + 14, 39, 54, [0x221728, 0x3f2832]);
    }
    tabla(f, y, R, 10);
  }
  for (let y = 67; y < m.h + 18; y += 159) {
    for (let x = Math.round(R(-16, 22)); x < m.w + 15; x += 231) {
      retrato(m, x + 39, y + 21, R); retrato(m, x + 111, y - 4, R);
      const u = x + 181;
      m.ell(u, y + 18, 10, 15, bronce); m.ell(u, y + 18, 7, 12, 0x462736);
      m.cap(u, y, u, y + 20, 2, 3, bronce); m.ell(u, y + 21, 4, 4, bronce);
      halo(m, u, y, 101, 0xff9c3d, 0.43);
      m.poly([[u - 19, y + 3], [u - 10, y - 21], [u + 10, y - 21], [u + 19, y + 3]], [0xf5ad51, 0xd97737, 0x9a4131]);
      for (let j = -3; j <= 3; j++) m.line(u + 3 * j, y - 21, u + 5 * j, y + 2, 0xc66634);
      m.ell(u, y + 3, 19, 3, 0x713a30); m.ell(u, y + 3, 16, 2, 0xffcf74); halo(m, u, y + 3, 44, 0xffae4a, 0.48);
      m.line(u + 12, y + 6, u + 12, y + 34, 0x906547); m.ell(u + 12, y + 35, 2, 3, bronce);
    }
  }
  // Tramos enfrentados con pasamanos y balaustres torneados.
  for (let y = n.h - 15, j = 0; y > -80; y -= 202, j++) {
    const dir = j % 2 ? -1 : 1;
    for (let x = 0; x < n.w + 42; x += 336) {
      const u = dir > 0 ? x : x + 336;
      n.at(u, y, 0, dir);
      for (let i = 0; i < 8; i++) {
        const a = i * 42, t = 63 - 21 * i;
        n.poly([[a, t], [a + 42, t], [a + 42, t + 25], [a, t + 46]], [0x110d1e, 0x221528, 0x341b2c]);
        n.cap(a - 2, t, a + 41, t, 3, 3, [0x1a1021, 0x422334, 0x663640]);
        const p = a + 18;
        n.cap(p, t - 68, p, t - 4, 3, 4, nogal); n.ell(p, t - 38, 6, 15, nogal);
        for (const v of [9, 22, 52, 61]) n.cap(p - 5, t - v, p + 5, t - v, 1.7, 1.7, nogal);
      }
      n.cap(0, 4, 336, -164, 6, 6, [0x140f20, 0x331b2c, 0x492436, 0x64333c]);
      n.line(0, 0, 336, -168, 0x784044); n.at();
    }
  }
};
