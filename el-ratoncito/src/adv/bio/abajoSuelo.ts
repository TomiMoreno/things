// La textura atraviesa las juntas. Sólo el perfil se calcula por baldosa.
import type { Buf, Ramp } from '../../px';
import type { Grid } from '../../grid';
import type { Rnd } from '../biomes';

// Luz, canto, labio, sombra, lateral, envés, reflejo lateral.
const colores = {
  zocalo: [0xffd593, 0xd78a57, 0x985040, 0x51273a, 0x603447, 0x8b5461, 0xb57559],
  cocina: [0xe1f8f8, 0x9db9d1, 0x62769f, 0x353357, 0x453255, 0x65557b, 0xa48084],
  jardin: [0xd1f28a, 0x75bb62, 0x398661, 0x23404a, 0x533043, 0x795065, 0xa26a50],
  sotano: [0xf3d5b7, 0xb79089, 0x856877, 0x482b40, 0x533043, 0x7b4650, 0xb46b54],
  alacena: [0xffdd96, 0xd99a5d, 0x985537, 0x502636, 0x643444, 0x88484a, 0xc48153],
  pasillo: [0xffc477, 0xc64451, 0x902a47, 0x532036, 0x542437, 0x7d4144, 0xaf6450],
};
export type Zona = keyof typeof colores;
const tinta = 0x10091b;
function fondo(b: Buf, z: Zona, R: Rnd) {
  const { w, h } = b; b.rect(0, 0, w, h, 0x0e0919);
  if (z === 'sotano') {
    for (let y = 0; y < h; y += 13) for (let x = -(y % 2) * 16; x < w; x += 33) {
      b.rect(x, y, 32, 12, R() < 0.5 ? 0x190e20 : 0x150d1d); b.rect(x + 1, y, R(5, 26), 1, 0x221122);
      b.raw(x, y, tinta); b.raw(x + 31, y + 11, tinta);
    }
  } else if (z === 'jardin') {
    for (let i = 0; i < w * h / 140; i++) {
      const x = R(w), y = R(h), r = R(1, 7); b.ell(x, y, r, r * 0.6, [0x110b1b, 0x191122, 0x24172b], R(-1, 1));
      if (i % 5 === 0) b.curve([[x, y], [x + 7, y + 9], [x + 3, y + 21], [x + 9, y + 28]], 1.8, 0.4, 0x231325);
    }
  } else {
    for (let y = 0; y < h; y += 21) {
      b.rect(0, y, w, 20, [0x0e0919, 0x120c1c, 0x180e20]);
      for (let x = R(-70, 0); x < w; x += R(56, 160)) {
        b.rect(x, y, 1, 20, 0x0b0815); b.rect(x + 2, y + 1, R(22, 54), 1, 0x231324);
        const u = x + 30, v = y + R(7, 13);
        b.ell(u, v, 10, 3, 0x201123); b.ell(u, v, 7, 2, 0x10091a);
        for (const d of [-1, 1]) b.curve([[u - 22, v], [u, v + 5 * d], [u + 29, v + 2 * d], [u + 40, v + 2 * d]], 0.7, 0.5, 0x1e1123);
      }
    }
  }
}

// Distintas cubiertas sobre el mismo bisel, de largo independiente de las baldosas.
function piso(b: Buf, z: Zona, l: number, r: number, y: number, R: Rnd) {
  const [a, c, e, s, , , f] = colores[z], w = r - l;
  b.rect(l, y, w, 8, [0x241326, s, e, c]); b.rect(l, y, w, 1, a);
  b.rect(l, y + 5, w, 1, tinta);
  if (z === 'jardin') {
    for (let x = l + 3; x < r - 3; x += R(4, 9)) {
      const h = R(3, 9); b.ell(x, y + 4, 3, h / 2, [s, e, c]);
      if (R() < 0.45) {
        const d = R(-3, 3); b.cap(x, y, x + d, y - R(1, 4), 1.2, 0.4, c); b.px(x - 1, y - 1, a);
      }
      if (R() < 0.3) {
        b.curve([[x, y + 6], [x - 2, y + 9], [x + 1, y + 13]], 1.3, 0.4, 0x6a3c3c);
        b.line(x - 1, y + 10, x + 2, y + 9, 0x6a3c3c);
      } else if (R() < 0.5) b.ell(x, y + 10, 2.5, 1.4, [0x301a2a, 0x533043, f]);
    }
  } else if (z === 'pasillo') {
    b.rect(l, y + 4, w, 1, 0xe49a4b); b.rect(l, y + 1, w, 1, 0xf06254);
    for (let x = l + 3; x < r - 2; x += 9) {
      b.line(x - 2, y + 2, x, y + 3, 0x80213b); b.line(x, y + 3, x + 2, y + 2, 0x80213b); b.raw(x, y + 2, a);
      b.rect(x - 1, y + 5, 2, 2, 0x9d553b);
    }
    b.rect(l, y + 8, w, 1, 0x5e2931);
  } else if (z === 'sotano') {
    for (let x = l + 3; x < r - 3; x += R(4, 12)) {
      b.rect(x, y + R(1, 4), R(1, 3), 1, R() < 0.5 ? e : a);
      if (R() < 0.2) b.line(x, y, x - 2, y + 4, s);
    }
    b.rect(l, y + 6, w, 5, [0x36172a, 0x8c382c, 0xb75734, 0xf19a5a, 0x79312c]);
    for (let x = l + 5; x < r - 5; x += 52) {
      b.rect(x - 2, y + 5, 6, 7, tinta); b.rect(x - 1, y + 5, 3, 7, [s, e, f, a, e]);
    }
  } else {
    for (let x = l + R(4, 24); x < r - 3; x += R(26, 64)) {
      if (z === 'cocina') {
        b.line(x, y, x - 3, y + 3, 0x8397b4); b.line(x - 3, y + 3, x - 6, y + 3, c);
        b.rect(x + 1, y + 1, Math.min(r - x - 1, 7), 1, a);
      } else {
        b.rect(x, y + 1, 1, 5, s); b.raw(x + 1, y + 1, a); b.rect(x - 3, y + 2, 2, 2, s); b.raw(x - 3, y + 2, a);
      }
    }
    for (let x = l + 4; x < r - 4; x += R(14, 32)) {
      b.rect(x, y + 6, Math.min(R(4, 13), r - x - 1), 1, f);
      if (z === 'cocina' || z === 'alacena') {
        b.ell(x, y - 1, R(1, 2), R(0.6, 1.6), [0x915336, 0xe5a059, 0xffda86]); b.raw(x + 3, y - 1, 0xd58953);
      }
      if (z === 'zocalo') b.curve([[x - 3, y], [x, y - 2], [x + 3, y]], 0.7, 0.5, f);
    }
    if (z === 'alacena') for (let x = l + 4; x < r - 8; x += R(42, 91)) {
      b.rect(x, y, 7, 11, [0x522b31, 0x925238, 0xba7846, 0xe5ac63]); b.rect(x, y, 7, 1, a);
      b.line(x + 2, y + 2, x + 5, y, a); b.raw(x + 3, y + 11, 0x522b31);
    }
    if (z === 'zocalo') for (let x = l + 4; x < r - 18; x += R(70, 123)) {
      const n = Math.min(Math.floor(r - x - 3), Math.floor(R(25, 58)));
      b.rect(x, y, n, 6, [0x6c243e, 0xad3852, 0xdf5a54]); b.rect(x, y, n, 1, 0xffb36d);
      b.rect(x + 2, y + 4, n - 4, 1, 0xe08a53);
      for (let i = 1; i < n; i += 4) { b.rect(x + i, y + 5, 1, 3, 0xd08151); b.raw(x + i, y + 2, 0xffbd6e); }
    }
  }
}

function repisa(b: Buf, z: Zona, x: number, y: number, w: number) {
  const [a, c, e, s, , , f] = colores[z];
  b.rect(x - 1, y, w + 2, 6, tinta);
  b.rect(x, y, w, 5, [s, e, c, a]); b.rect(x, y, w, 1, a);
  if (z === 'pasillo') b.rect(x, y + 3, w, 1, 0xe59950);
  if (z === 'sotano') b.rect(x, y + 1, w, 4, [0x522135, 0xcc6036, 0xffab62, 0x994731]);
  if (z === 'jardin') for (let i = 5; i < w; i += 10) {
    b.ell(x + i, y + 5, 4, 2, [s, e, c], -0.4); b.line(x + i - 3, y + 6, x + i, y + 5, e);
  }
  for (const d of [1, -1]) {
    const u = d > 0 ? x + 2 : x + w - 3;
    if (z === 'jardin') b.curve([[u, y + 3], [u + 3 * d, y + 10], [u + d, y + 12]], 1.5, 0.5, e);
    else {
      b.poly([[u, y + 4], [u + 7 * d, y + 4], [u, y + 11]], [tinta, s, f]);
      b.rect(u - 1, y, 3, 6, [s, f, a]); b.raw(u, y + 3, tinta);
      if (z === 'zocalo' || z === 'pasillo') b.cap(u, y + 7, u, y + 10, 0.6, 1.5, c);
    }
  }
}

// El alto del filo coincide con los diez píxeles peligrosos de Grid.bad.
function puas(b: Buf, z: Zona, x: number, y: number, abajo: boolean) {
  const [claro, medio, oscuro] = z === 'jardin' ? [0xfff5cb, 0xff9076, 0xa43a53] :
    z === 'alacena' || z === 'zocalo' ? [0xfff8da, 0xffbb7c, 0xbc5557] : [0xf6ffff, 0xaad9f2, 0x66669f];
  b.at(x, y + (abajo ? 0 : 15), 0, 1, abajo ? -1 : 1);
  const n = z === 'cocina' ? 3 : 2;
  for (let i = 0; i < n; i++) {
    const u = n === 3 ? 3 + i * 5 : 4 + 7 * i, d = i ? 1 : -1;
    const h = i === 0 && (z === 'sotano' || z === 'alacena') ? 8 : 10;
    const t = u + (z === 'jardin' ? -d * 3 : z === 'cocina' || z === 'pasillo' ? 0 : d);
    const w = n === 3 ? 1 : 2;
    b.poly([[u - w - 2, 1], [t - 1, -h], [t, -h - 2], [t + 1, -h], [u + w + 2, 1]], tinta);
    b.poly([[u - w, 0], [t, -h], [u + w, 0]], oscuro);
    b.line(u, -1, t, -h, medio); b.line(u - w, -2, t, -h, claro);
    if (z === 'jardin') b.line(u + d, -4, u + 2 * d, -6, medio);
    if (z === 'sotano' || z === 'alacena') b.line(u, -4, u + 3 * d, -6, claro);
    if (z === 'pasillo') b.ell(u, -1, 2.5, 1.5, [0x8f334d, 0xf84b56, 0xffb66e]);
  }
  if (z === 'cocina') b.cap(2, -1, 14, -1, 1.2, 1.2, [oscuro, medio, claro]);
  if (z === 'jardin') b.cap(1, 0, 14, 0, 1.1, 1.1, [0x482339, 0xb6425d]);
  b.at();
}

export function suelo(z: Zona, b: Buf, G: Grid, R: Rnd) {
  fondo(b, z, R);
  const pared = (x: number, y: number) => G.at(x, y) === '#';
  const [a, c, e, s, lateral, bajo, luz] = colores[z];
  for (let j = 0; j < G.h; j++) for (let i = 0; i < G.w; i++) {
    const x = i * 16, y = j * 16;
    if (!pared(i, j)) {
      for (let p = y * b.w + x, k = 0; k < 16; k++, p += b.w) b.d.fill(0, p, p + 16);
      continue;
    }
    if (!pared(i, j + 1)) {
      b.rect(x, y + 12, 16, 4, [tinta, bajo, lateral, 0x28162b]);
      if (R() < 0.5) b.rect(x + R(2, 6), y + 14, R(2, 7), 1, lateral);
    }
    for (const d of [-1, 1]) if (!pared(i + d, j)) {
      const u = d < 0 ? x : x + 15;
      for (let k = 0; k < 5; k++) b.rect(u - k * d, y, 1, 16, [tinta, d < 0 ? luz : bajo, lateral, s, 0x28162b][k]);
      if (z === 'sotano') b.rect(u - (d < 0 ? 0 : 4) * d, y + (j % 2 ? 1 : 9), 5, 2, tinta);
      if (z === 'jardin') b.ell(u - 4 * d, y + R(4, 11), 3, 4, [s, lateral, bajo]);
      else b.rect(u - 2 * d, y + R(1, 5), 1, R(2, 8), bajo);
    }
  }
  for (let j = 0; j < G.h; j++) for (let i = 0; i < G.w; i++) {
    if (!pared(i, j) || pared(i, j - 1)) continue;
    const ini = i;
    while (i + 1 < G.w && pared(i + 1, j) && !pared(i + 1, j - 1)) i++;
    piso(b, z, ini * 16, (i + 1) * 16, j * 16, R);
  }
  for (let j = 0; j < G.h; j++) for (let i = 0; i < G.w; i++) {
    const k = G.at(i, j), x = i * 16, y = j * 16;
    if (k === '=') {
      const ini = i; while (i + 1 < G.w && G.at(i + 1, j) === '=') i++;
      repisa(b, z, x, y, (i - ini + 1) * 16);
    } else if (k === '^' || k === 'v') puas(b, z, x, y, k === 'v');
    else if (k === '#') for (const dx of [-1, 1]) for (const dy of [-1, 1]) {
      const h = pared(i + dx, j), v = pared(i, j + dy);
      const u = x + (dx > 0 ? 15 : 0), t = y + (dy > 0 ? 15 : 0);
      if (!h && !v) {
        for (let q = 0; q < 3; q++) for (let p = 0; p < 3 - q; p++) b.d[(t - q * dy) * b.w + u - p * dx] = 0;
        b.line(u - 3 * dx, t, u, t - 3 * dy, dy < 0 ? a : tinta);
        b.line(u - 3 * dx, t - dy, u - dx, t - 3 * dy, dy < 0 ? c : bajo);
      } else if (h && v && !pared(i + dx, j + dy)) {
        b.line(u + 4 * dx, t, u, t + 4 * dy, dy < 0 ? a : tinta);
        b.line(u + 3 * dx, t, u, t + 3 * dy, dy < 0 ? c : bajo);
        b.line(u + 2 * dx, t, u, t + 2 * dy, dy < 0 ? e : lateral); b.raw(u + dx, t, s);
      }
    }
  }
}
