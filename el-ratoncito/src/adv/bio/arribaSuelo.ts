import type { Grid } from '../../grid';
import type { Buf, Ramp } from '../../px';
import type { Rnd } from '../biomes';

export type Zona = 'costurero' | 'atico' | 'bano' | 'dormitorio' | 'living' | 'reloj';
const tinta = 0x100b1c, fondo = 0x0d0918;
// Sombra, canto, bisel, frente, reflejo, luz. Dos materiales por zona.
const roble = [0x2c1624, 0x583039, 0x8d4a3a, 0xb06b46, 0xdf9758, 0xffd18a];
const metal = [0x231628, 0x513046, 0x865039, 0xb87138, 0xeaa94f, 0xffe7a1];
const pal: Record<Zona, Ramp[]> = {
  costurero: [[0x301328, 0x66213f, 0x993657, 0xc44a68, 0xf27f84, 0xffcca0], roble],
  atico: [[0x271a29, 0x4c3441, 0x70505a, 0x95655a, 0xc18c70, 0xf0c09a], [0x211928, 0x453244, 0x6d4951, 0x976052, 0xb87f5e, 0xe7ad76]],
  bano: [[0x112137, 0x23445c, 0x39778a, 0x78b3c0, 0xb0dfdc, 0xf3ffef], [0x172336, 0x25465e, 0x437189, 0x6aa2b8, 0x9cd2df, 0xe5ffff]],
  dormitorio: [[0x211331, 0x462455, 0x773c82, 0xae629d, 0xf69aa4, 0xffd8b1], [0x241327, 0x62233c, 0x993650, 0xbf515c, 0xe97967, 0xffc98a]],
  living: [[0x2f1021, 0x5c1c30, 0x8e2930, 0xb63f38, 0xe47642, 0xffcd76], roble],
  reloj: [metal, metal],
};

// Grandes piezas en penumbra. Coordenadas de mundo, incluso en las uniones.
function interior(z: Zona, x: number, y: number) {
  const h = z === 'bano' ? 41 : z === 'dormitorio' ? 19 : 33;
  const v = y % h, u = (x + Math.floor(y / h) % 2 * (z === 'bano' ? 0 : 39)) % (z === 'bano' ? 41 : 86);
  switch (z) {
    case 'reloj': {
      const r = (x % 114 - 57) ** 2 + (y % 114 - 57) ** 2;
      return r > 2240 && r < 2490 || r > 2000 && r < 2120 ? 0x1c1026 : 0x0c0818;
    }
    case 'bano': return !u || !v ? 0x090918 : u < 3 || v < 3 || u + v === 13 ? 0x142037 : 0x0c101f;
    case 'costurero': return !u || !v ? 0x090615 : v === 2 || u === 2 ? 0x231329 : (u - 43) ** 2 + (v - 15) ** 2 < 16 ? 0x352034 : 0x120b1a;
    case 'dormitorio': return v < 2 || u < 3 ? 0x28122b : (u === 8 || u === 11 || u === 79) && v > 4 && v < 16 ? 0x32182c : fondo;
    default: return !u || !v ? 0x090614 : v === 1 || u === 1 || (z === 'atico' && Math.abs(u - v * 2.6) < 6) ? 0x211324 : (v + (u >> 4)) % 13 === 0 && u < 32 ? 0x1b1020 : 0x110b19;
  }
}

function superficie(z: Zona, c: Ramp, alt: boolean, x: number, y: number) {
  const u = x % 12, j = x % 43;
  if (!y) return c[5];
  if (z === 'bano') {
    if (!j) return c[1];
    if (j === 1 || j === 42) return c[2];
    if (y < 5 && ((j + y) % 32 < 4 || j + y === 6)) return c[5];
    return c[[0, 4, 4, 3, 3, 2, 1, 0][y]];
  }
  if (z === 'reloj') {
    const d = Math.abs(u - 6) + Math.abs(y - 5);
    if (y > 2 && y < 8) return d === 2 ? c[3] : !d ? 0xc986bf : c[0];
    return c[[0, (x % 37 < 11 ? 4 : 3), 1, 0, 0, 0, 0, 0, 2, 0][y]];
  }
  if (!alt && z !== 'atico') {
    if (y === 1) return c[x % 3 ? 4 : 3];
    if (z === 'costurero') {
      const d = Math.abs(u - 6) + Math.abs(y - 5);
      if (y === 8) return x % 5 < 3 ? c[4] : c[1];
      return d === 5 || d === 6 ? c[2] : y > 7 ? c[0] : c[3];
    }
    if (z === 'dormitorio') return y === 7 ? c[1] : y > 7 ? c[0] : c[2 + Number((x + (x % 6 < 3 ? y : -y) + 12) % 3 === 0) + Number(y < 4)];
    const d = Math.abs(u - 6) + Math.abs(y - 4);
    return y === 7 || d === 2 ? c[4] : d < 2 ? c[1] : y < 7 ? c[2] : c[0];
  }
  if (z === 'dormitorio') return [0, c[3], c[1], 0xd29a76, 0xbd816d, 0x99605a, 0x573245, c[2], c[1], c[0]][y];
  if (j === 0 && y < 7) return c[1];
  if (y === 1) return c[4];
  if (y === 3 && j > 6 && j < 24 || y === 5 && j > 26 && j < 39) return c[2];
  return c[[0, 0, 3, 3, 3, 2, 2, 1, 0][y]];
}

function puas(b: Buf, z: Zona, X: number, Y: number, abajo: boolean) {
  b.at(X, Y + (abajo ? 0 : 15), 0, 1, abajo ? 1 : -1);
  const pin = z === 'costurero', oro = z === 'reloj', madera = z === 'atico' || z === 'living';
  for (const x of [4, 12]) {
    const a = x + (x === 4 ? -1 : 1), h = x === 4 ? 12 : 10;
    b.poly([[x - 4, -1], [a - 1, h], [a, h + 2], [a + 1, h], [x + 4, -1]], tinta);
    const d = pin ? 1 : 3;
    b.poly([[x - d, -1], [a, h + 1], [x + d, -1]], madera ? 0xb15843 : oro ? 0xcc772e : 0x657faf);
    b.poly([[x - d, -1], [a, h + 1], [x, -1]], madera || oro ? 0xffd792 : 0xb9eff6);
    b.line(x - 1, 5, a, h, 0xfffae5);
    if (pin || oro) {
      b.ell(x, 1, 3, 3, tinta); b.ell(x, 1, 2, 2, oro ? 0xf5b147 : 0xe74a63);
      b.px(x, 1, oro ? tinta : 0xffddba);
    } else if (z === 'bano') b.line(x - 2, 1, x + 1, 4, 0xffffff);
    else if (z === 'dormitorio') b.line(x - 2, 1, x + 2, 1, 0xf18478);
    else b.line(x, 0, x + 2, 4, 0xe28c58);
  }
  b.at();
}

function pasarela(b: Buf, z: Zona, X: number, Y: number, l: boolean, r: boolean) {
  const c = pal[z][z === 'atico' || z === 'dormitorio' || z === 'bano' ? 1 : 0];
  b.rect(X, Y, 16, 6, tinta); b.rect(X, Y, 16, 1, c[5]);
  b.rect(X, Y + 1, 16, 4, [c[1], c[2], c[3], c[4]]);
  if (z === 'costurero') for (let i = 0; i < 16; i += 4) b.rect(X + i, Y + 3, 2, 1, c[5]);
  if (z === 'dormitorio') b.rect(X, Y + 2, 16, 2, 0xe3ad79);
  if (z === 'reloj') for (const i of [3, 11]) b.ell(X + i, Y + 3, 2, 1, tinta);
  if (z === 'living') for (let i = 1; i < 16; i += 3) b.line(X + i, Y + 4, X + i - 1, Y + 6, c[2]);
  if (z === 'bano') b.rect(X, Y + 3, 16, 1, c[1]);
  for (const s of [-1, 1]) if (s === 1 ? l : r) {
    const x = X + (s === 1 ? 2 : 13);
    if (z === 'atico' || z === 'living') b.line(x, Y + 5, x + s * 4, Y + 9, c[1], 2);
    if (z === 'dormitorio') b.poly([[x - 1, Y + 4], [x + 2, Y + 4], [x + 2, Y + 11], [x, Y + 9], [x - 1, Y + 11]], 0xb02d4d);
    else { b.rect(x - 1, Y + 1, 3, 5, c[1]); b.rect(x - 1, Y + 1, 2, 4, c[3]); b.px(x, Y + 2, c[5]); }
  }
}

export function suelo(b: Buf, g: Grid, R: Rnd, z: Zona) {
  for (let y = 0; y < g.h; y++) {
    let alt = false;
    for (let x = 0; x < g.w; x++) {
      const X = x * 16, Y = y * 16, k = g.at(x, y);
      if (k === '=') pasarela(b, z, X, Y, !x || g.at(x - 1, y) !== '=', x === g.w - 1 || g.at(x + 1, y) !== '=');
      if (k === '^' || k === 'v') puas(b, z, X, Y, k === 'v');
      if (k !== '#') continue;
      const top = !g.solid(x, y - 1), bottom = !g.solid(x, y + 1), left = !g.solid(x - 1, y), right = !g.solid(x + 1, y);
      const tl = !g.solid(x - 1, y - 1), tr = !g.solid(x + 1, y - 1), bl = !g.solid(x - 1, y + 1), br = !g.solid(x + 1, y + 1);
      if (top && (!x || left || !tl || g.at(x - 1, y) !== '#')) alt = R() < 0.46;
      const c = pal[z][top && alt ? 1 : 0], depth = z === 'bano' ? 8 : z === 'atico' || alt && z !== 'dormitorio' && z !== 'reloj' ? 9 : 10;
      for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) {
        const u = i < 8 ? i : 15 - i, v = j < 8 ? j : 15 - j, side = i < 8 ? left : right, end = j < 8 ? top : bottom;
        const diag = j < 8 ? (i < 8 ? tl : tr) : (i < 8 ? bl : br);
        // Bisel exterior y continuación del canto al doblar una esquina cóncava.
        const corner = side && end, inner = !side && !end && diag;
        if (corner && u + v < 2) continue;
        const s = side ? u - (corner ? Math.max(0, 2 - v) : 0) : inner ? u + v : 32;
        const t = top ? j - (corner && j < 8 ? Math.max(0, 2 - u) : 0) : inner && j < 8 ? j + u * 2 + 1 : 32;
        const d = bottom ? 15 - j - (corner && j >= 8 ? Math.max(0, 2 - u) : 0) : inner && j >= 8 ? v + u : 32;
        let color: number;
        if (t < depth && (s > 0 || t < 2)) color = superficie(z, c, alt, X + i, t);
        else if (s < 4 || d < 3) color = !d ? tinta : d === 1 ? c[1] : s === 0 ? c[i < 8 ? 2 : 1] : s === 1 ? c[1] : c[0];
        else color = interior(z, X + i, Y + j);
        b.raw(X + i, Y + j, color);
      }
      if ((left || right) && z === 'bano' && !top) {
        const a = X + (left ? 1 : 11); b.rect(a, Y, 4, 16, 0x1e4054); b.rect(a + 1, Y, 1, 16, 0x45748a);
        if (y % 2) b.rect(a - 1, Y + 6, 6, 4, [0x15263d, 0x548c97]);
      }
      if (!top) continue;
      if ((z === 'atico' || alt && (z === 'living' || z === 'costurero')) && R() < 0.44) {
        b.ell(X + 7, Y + 4, 1.8, 1.8, c[1]); b.rect(X + 6, Y + 3, 2, 1, 0xf1ba91);
      }
      if (z === 'costurero' && alt && !bottom && x % 4 === 1) {
        b.ell(X + 8, Y + 12, 7, 3, 0x472332); b.ell(X + 8, Y + 12, 4, 2, [0x563033, 0xad6843, 0xe09d64]);
      }
      if (R() > 0.29 || g.at(x, y - 1) !== '.') continue;
      const a = X + Math.floor(R(4, 11));
      if (z === 'bano') { b.ell(a, Y - 1, 2, 1, c[3]); b.px(a - 1, Y - 1, c[5]); }
      else if (z === 'costurero' || z === 'dormitorio' || z === 'living' && !alt) b.curve([[a - 3, Y], [a, Y - 2], [a + 2, Y - 2], [a + 2, Y]], 0.65, 0.55, c[3]);
      else { b.rect(a, Y - 1, 3, 1, c[3]); b.px(a + 1, Y - 2, c[4]); b.px(a - 3, Y - 1, c[2]); }
    }
  }
}
