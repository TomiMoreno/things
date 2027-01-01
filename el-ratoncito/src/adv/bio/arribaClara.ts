import type { Buf } from '../../px';
import type { Rnd } from '../biomes';
import { caja, estrella, halo, libros, oro, sombra, type Escena } from './arribaUtil';

// Clara está de costado. La lágrima se detuvo en la mejilla a las tres.
function clara(b: Buf, x: number, y: number) {
  const pelo = [0x191126, 0x28132b, 0x3e1e37, 0x59253c], piel = [0x643044, 0x924458, 0xb96061, 0xd58572];
  b.at(x, y);
  b.ell(-17, -8, 48, 40, pelo, 0.18);
  for (const [u, v, r] of [[-59, -8, 16], [-59, 10, 19], [-76, 16, 11], [-41, -29, 19], [-12, -37, 15], [7, -29, 18], [-34, 14, 20]]) b.ell(u, v, r, r, pelo);
  b.ell(2, -1, 32, 32, piel, -0.18); b.ell(12, 12, 22, 17, [0x803c50, 0xa45259, 0xbd6563]);
  b.poly([[28, -9], [39, 3], [38, 6], [30, 9]], [0x944251, 0xcb7867, 0xe29a78]);
  b.ell(9, 11, 10, 5, 0xb7545c, 0.15);
  b.ell(-22, 5, 9, 11, piel); b.curve([[-26, 7], [-26, 2], [-22, 0], [-19, 4]], 1, 0.6, 0x743444);
  b.curve([[7, -11], [14, -14], [21, -13]], 1.1, 0.6, 0x6b3246);
  b.curve([[6, -3], [10, 0], [15, 1], [20, 0], [23, -3]], 1.1, 0.9, 0x32172a);
  b.line(10, 0, 6, 0, 0x32172a); b.line(12, 1, 9, 2, 0x32172a);
  b.curve([[25, 13], [29, 15], [33, 14]], 0.6, 1, 0x783242);
  b.ell(11, 7, 1.8, 2.5, 0xab91a4); b.px(10, 6, 0xffc2ae);
  for (const [u, v, r] of [[-7, -26, 16], [-19, -15, 13], [-31, -8, 10], [-33, 11, 11], [-41, 23, 10], [-14, 24, 7], [6, -32, 11], [17, -29, 7]]) {
    b.ell(u, v, r, r, pelo);
    b.curve([[u - r * 0.65, v], [u - r * 0.45, v - r * 0.55], [u, v - r * 0.7], [u + r * 0.45, v - r * 0.47]], 1, 0.5, 0x743049);
  }
  b.curve([[-21, -13], [-10, -9], [-5, -4], [-6, 3], [-11, 6], [-14, 3], [-12, 0]], 4, 0.7, 0x37162d);
  b.curve([[4, -35], [18, -34], [24, -28], [24, -22], [20, -19], [18, -22]], 4, 0.8, 0x431d33);
  b.cap(67, 23, 27, 31, 9, 6, piel);
  for (let i = 0; i < 3; i++) b.cap(28 + 3 * i, 29 + i, 22 + i * 3, 33 + i, 2.5, 2, piel);
  b.at();
}

function oso(b: Buf, x: number, y: number) {
  const c = [0x281528, 0x492235, 0x6b3540, 0x915044];
  b.at(x, y, -0.13);
  for (const s of [-1, 1]) {
    b.ell(s * 18, -60, 10, 10, c); b.ell(s * 18, -60, 6, 6, 0x422033);
    b.cap(s * 11, -29, s * 24, -14, 8, 7, c);
  }
  b.ell(0, -20, 19, 22, c); b.ell(0, -18, 11, 12, 0x764339);
  for (const s of [-1, 1]) { b.ell(s * 15, -5, 11, 12, c); b.ell(s * 15, -4, 7, 8, 0x864638); }
  b.ell(0, -31, 17, 6, 0x782342); b.ell(0, -45, 24, 20, c);
  for (const s of [-1, 1]) { b.ell(s * 10, -48, 3, 3, sombra); b.px(s * 10 - 1, -49, 0xc78b62); }
  b.ell(0, -39, 10, 8, [0x673542, 0x955548, 0xb06b53]); b.ell(0, -42, 4, 3, sombra);
  b.curve([[-5, -37], [-3, -35], [0, -38], [3, -35], [5, -37]], 0.6, 0.6, sombra); b.at();
}
function velador(b: Buf, x: number, y: number) {
  b.rect(x - 41, y + 4, 82, 100, [0x1e1125, 0x402034, 0x652b3a]);
  b.rect(x - 48, y, 96, 7, oro); b.rect(x - 34, y + 13, 68, 26, [0x401a2e, 0x75343c]);
  b.ell(x, y + 25, 5, 4, oro);
  b.ell(x, y - 3, 22, 6, oro); b.ell(x, y - 23, 13, 18, [0x3b1830, 0x6e2b3d, 0xbf5d43]);
  b.rect(x - 3, y - 54, 6, 24, oro);
  b.at(x, y); b.line(18, -52, 18, -25, 0x854032); b.ell(18, -24, 2, 3, 0xe49b61);
  b.ell(0, -52, 33, 7, 0xe5904f);
  b.poly([[-33, -52], [-20, -90], [20, -90], [33, -52]], [0xffbd63, 0xf2934a, 0xd96c38, 0xb64730]);
  for (let i = -3; i <= 3; i++) b.line(i * 6, -88, i * 10, -53, 0xd97138);
  b.ell(0, -90, 20, 3, 0xdc7846); b.ell(0, -51, 29, 4, 0xffd789); b.at();
  halo(b, x, y - 58, 144, 0xff743a, 0.4);
}

export const dormitorio: Escena = (f, m, n, R) => {
  f.rect(0, 0, f.w, f.h, [0x20132e, 0x462044, 0x4f254a, 0x322048, 0x191934]);
  for (let x = 0; x < f.w; x += 28) f.rect(x, 0, 2, f.h, 0x331e43);
  for (let i = 0; i < f.w / 10; i++) {
    const x = R(f.w), y = R(10, f.h * 0.63);
    if (i % 4) f.px(x, y, 0x947498);
    else { estrella(f, x, y, R(3, 7), 0xc99b84); f.glow(x, y, 23, 0xef966c, 0.23); }
  }
  for (let x = 94; x < f.w; x += 409) {
    f.rect(x - 58, 22, 116, f.h - 42, [0x454984, 0x343568, 0x1c204b]);
    for (let i = 0; i < 61; i++) f.px(x + R(-48, 48), R(26, f.h - 24), 0x747bb4);
    f.ell(x + 16, 58, 13, 13, 0xa2a3cf); f.ell(x + 21, 54, 12, 12, 0x323563);
    f.rect(x - 2, 20, 5, f.h - 15, 0x20172e); f.rect(x - 58, 90, 116, 5, 0x20172e);
    f.glow(x + 16, 60, 98, 0x7f98ff, 0.32);
    for (const s of [-1, 1]) {
      f.at(x, 0, 0, s, 1);
      for (let i = 0; i < 4; i++) {
        const u = i * 11;
        f.poly([[13 + u, 18], [30 + u, 18], [64 + u / 2, 114], [47 + u, f.h], [20 + u, f.h], [44 + u / 2, 114]], [0x28132e, 0x581c40, 0x792b4c, 0x532047]);
        f.line(15 + u, 23, 46 + u / 2, 110, 0x411832, 3);
      }
      f.line(44, 115, 77, 110, 0xa0604f, 4); f.at();
    }
  }
  const x = Math.round(m.w * (m.w > 400 ? 0.64 : 0.52)), y = m.h - 109;
  if (m.h > 284) {
    for (let v = y - 106; v > 25; v -= 115) {
      m.rect(0, v, m.w, 7, [0x27142d, 0x6a3749]);
      for (let u = 50; u < m.w; u += 184) { libros(m, u, v, 4, R); oso(m, u + 71, v - 7); }
    }
  }
  for (const a of [x - 120, m.w - 18]) { m.rect(a - 7, y - 58, 14, 178, [0x30162c, 0x5f283a, 0x823847]); m.ell(a, y - 65, 11, 12, oro); }
  m.rect(x - 120, y + 42, m.w - x + 120, 76, [0x1f1224, 0x4e233d, 0x703049]);
  m.ell(x - 20, y + 28, 98, 24, [0x583453, 0x905374, 0xb57583], 0.03);
  m.ell(x - 65, y + 13, 52, 22, [0x643859, 0x915373, 0xbd7c89], -0.21);
  if (m.w > 400) clara(m, x, y); else oso(m, x - 16, y + 30);
  m.at(x, y);
  const w = m.w - x;
  m.poly([[-107, 55], [-28, 44], [40, 39], [54, 4], [77, -14], [104, -18], [132, -9], [w, -6], [w, 110], [-107, 110]], [0x241128, 0x461633, 0x702146, 0x8c3258, 0xb44962]);
  m.curve([[38, 41], [53, 3], [76, -14], [103, -18], [132, -9], [w, -6]], 5, 3, [0x7f324f, 0xbf5367, 0xd67a73]);
  for (let u = -87; u < w; u += 41) {
    m.cap(u, 49, u - 8, 109, 1, 8, 0x491731); estrella(m, u + 11, 65, 5, 0x9b455c);
    if (u > 53) estrella(m, u, 22, 6, 0xce716c);
  }
  m.at(); velador(m, x - 179, y + 35);
  if (x > 290) { caja(m, 47, y + 85, 102, 73); libros(m, 45, y + 12, 3, R); }
  n.rect(0, n.h - 21, n.w, 21, [sombra, 0x35182a]);
  for (let u = 45; u < n.w; u += 344) {
    const v = n.h - 21; caja(n, u, v, 89, 59); oso(n, u + 33, v - 5); libros(n, u + 92, v, 3, R);
    libros(n, u + 237, v, 2, R);
  }
};

function hogar(b: Buf, x: number, y: number, R: Rnd) {
  b.rect(x - 75, y - 117, 150, 117, 0x241227);
  for (let i = 0; i < 8; i++) for (let u = -74; u < 74; u += 25) {
    const a = u + i % 2 * 12;
    if (a < 74) b.rect(x + a, y - i * 14 - 14, Math.min(24, 74 - a), 13, [0x3d1c29, 0x552432, 0x672f38]);
  }
  b.rect(x - 85, y - 122, 170, 11, [0x321628, 0x613039, 0x8f4b3c]);
  b.rect(x - 79, y - 110, 158, 5, 0x361827);
  for (const i of [0, 6]) {
    const c = i ? 0x190e1b : 0x8c473a;
    b.ell(x, y - 55, 55 - i, 40 - i, c); b.rect(x - 55 + i, y - 55, 111 - 2 * i, 55, c);
  }
  b.ell(x, y - 20, 46, 37, [0x491427, 0x74202a, 0x4a1523, 0x260f1d]);
  for (let i = -36; i <= 36; i += 12) {
    const h = R(24, 53) + (i === 0 ? 17 : 0);
    b.at(x + i, y - 8); b.poly([[-12, 0], [-10, -h * 0.4], [1, -h * 0.72], [-2, -h], [9, -h * 0.64], [7, -h * 0.38], [14, -h * 0.23], [12, 0]], [0xffb949, 0xe67129, 0xc9481f, 0x8a2423]);
    b.cap(0, -6, 3, -h * 0.52, 7, 0.4, [0xff9236, 0xffc45d]); b.at();
  }
  b.cap(x - 36, y - 8, x + 26, y - 19, 7, 7, [0x2a101e, 0x542027, 0x92352a]);
  b.cap(x - 31, y - 19, x + 39, y - 5, 7, 7, [0x231020, 0x4a1a20, 0x892d22]);
  for (let i = 0; i < 23; i++) b.px(x + R(-36, 36), y - R(20, 72), 0xeb8135);
  b.rect(x - 81, y - 2, 162, 26, [0x1c1221, 0x49212b]);
  for (let u = -44; u <= 44; u += 11) b.cap(x + u, y - 1, x + u, y - 20, 2, 1.4, 0x201022);
  b.rect(x - 47, y - 15, 96, 3, 0x2c1220);
  halo(b, x, y - 32, 121, 0xff611d, 0.35);
}
function retrato(b: Buf, x: number, y: number) {
  b.at(x, y, -0.06);
  b.ell(0, 0, 33, 40, oro); b.ell(0, 0, 30, 37, 0x442032); b.ell(0, 0, 28, 35, [0x28182b, 0x473451, 0x605171]);
  b.ell(0, 20, 17, 13, 0x231732);
  for (const s of [-1, 1]) b.poly([[s * 3, -10], [s * 17, -24], [s * 16, -3]], 0x20172e);
  b.ell(0, 0, 19, 14, [0x161227, 0x281936, 0x352347]);
  for (const s of [-1, 1]) {
    b.ell(s * 8, -3, 4, 3, 0xb59355); b.ell(s * 8, -3, 1.5, 3, sombra);
    b.ell(s * 4, 6, 5, 4, 0x8a7380);
    for (const v of [0, 5]) b.line(s * 7, 6, s * 22, 3 + v, 0xa77c7a);
  }
  b.ell(0, 3, 3, 2, 0xb75b66); b.ell(0, 17, 4, 4, oro); b.at();
}
export const living: Escena = (f, m, n, R) => {
  f.rect(0, 0, f.w, f.h, [0x201123, 0x462032, 0x572836, 0x311831]);
  for (let x = 5; x < f.w; x += 33) for (let y = 8; y < f.h; y += 28) {
    f.ell(x, y, 2, 5, 0x673044); f.ell(x, y, 5, 2, 0x673044); f.px(x, y + 8, 0x884050);
  }
  for (let x = 12; x < f.w; x += 343) {
    f.rect(x, 23, 118, f.h, 0x201429);
    for (let y = 25; y < f.h; y += 43) {
      f.rect(x - 3, y - 3, 124, 6, [0x382131, 0x713b39]);
      for (let i = x + 5; i < x + 109;) {
        const w = Math.floor(R(6, 12)), h = R(21, 35);
        f.rect(i, y + 40 - h, w, h, [0x52213b, 0x493153, 0x294050, 0x64403c, 0x54303f][Math.floor(R(5))]);
        for (const v of [y + 44 - h, y + 35]) f.rect(i + 1, v, w - 2, 1, 0x915046);
        i += w + 1;
      }
    }
    const u = x + 219, y = f.h * 0.56;
    f.rect(u - 71, 24, 143, f.h - 51, 0x25172b); f.rect(u - 65, 29, 131, f.h - 63, [0x444076, 0x2b3160, 0x1a2047]);
    f.rect(u - 31, y - 29, 88, 54, 0x17233f); f.rect(u - 30, y - 28, 86, 22, 0x385179);
    f.rect(u - 46, y - 17, 9, 17, 0x17233f); f.rect(u - 41, y - 5, 15, 3, 0x17233f);
    for (const a of [-18, 43]) { f.ell(u + a, y + 8, 6, 4, 0xffd583); f.glow(u + a, y + 9, 43, 0xff9c4d, 0.66); }
    f.rect(u - 3, 25, 6, f.h - 55, 0x25172b); f.rect(u - 68, y - 42, 134, 5, 0x25172b);
    f.rect(u - 76, f.h - 37, 152, 8, oro);
  }
  const y = m.h - 47;
  for (let x = 101; x < m.w + 40; x += 387) {
    hogar(m, x, y, R); retrato(m, x + 229, y - 111);
    for (let v = y - 174; v > 12; v -= 123) {
      m.rect(x - 87, v, 174, 6, oro); libros(m, x - 40, v, 3, R); retrato(m, x + 42, v - 41);
    }
    m.at(x + 216, y);
    const tela = [0x24132a, 0x46142e, 0x671f37, 0x912d42];
    m.cap(-49, -51, 49, -51, 32, 32, tela);
    for (let i = -2; i <= 2; i++) m.ell(20 * i, -55, 2, 2, 0x43142b);
    m.cap(-41, -15, 41, -15, 23, 23, tela); m.cap(-48, -27, 48, -27, 11, 11, tela);
    for (const s of [-1, 1]) m.cap(s * 63, -4, s * 64, -34, 14, 19, tela);
    m.at();
  }
  n.rect(0, n.h - 26, n.w, 26, [0x110d1e, 0x281321]);
  for (let x = 12; x < n.w + 20; x += 289) {
    const v = n.h - 27;
    caja(n, x, v, 80, 63); caja(n, x + 4, v - 63, 65, R(32, 52), 0.04);
    caja(n, x - 64, v + 4, 73, 53); libros(n, x + 70, v + 3, 2, R);
  }
};
