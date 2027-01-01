// Escenarios: la casa de noche vista a escala de ratón. Cada capa se dibuja una vez y se mueve con paralaje.
import { Buf, lerp, type Ctx, type Ramp } from './px';
import { FY, VH, VW, type Plat, type World } from './world';

interface Layer { b: Buf; k: number }
export interface Scene { back: Layer[]; front: Layer[]; amb: 'dust' | 'fire' | 'drip' | 'fly' | 'none'; amc: string; plat: Ramp }
const mix = (a: number, b: number, t: number) => { const f = (s: number) => Math.round(lerp((a >> s) & 255, (b >> s) & 255, t)) << s; return f(16) | f(8) | f(0); };
const ramp = (a: number, b: number, n: number): Ramp => Array.from({ length: n }, (_, i) => mix(a, b, i / (n - 1)));
let seed = 7; const R = (a = 1, b = 0) => { seed = (seed * 16807) % 2147483647; return b + (seed / 2147483647) * (a - b); };
const mk = (w: number, bg?: Ramp) => { const b = new Buf(w, VH); b.dither = 1; if (bg) b.rect(0, 0, w, VH, bg); return b; };

function wood(b: Buf, w: number, c: Ramp, y = FY) { // piso de tablas en perspectiva plana
  b.rect(0, y, w, VH - y, c.slice(0, 3)); b.rect(0, y, w, 2, c[4]); b.rect(0, y + 2, w, 1, c[3]);
  for (let r = 0; r < 3; r++) { const yy = y + 9 + r * 9; b.rect(0, yy, w, 1, c[0]); for (let x = R(50); x < w; x += R(90, 60)) b.rect(x, yy - 8, 1, 8, c[0]); }
  for (let i = 0; i < w / 14; i++) b.rect(R(w), y + 4 + R(26), R(16, 5), 1, R() < 0.5 ? c[0] : c[2]);
}
function moon(b: Buf, x: number, y: number, r: number) { b.ell(x, y, r, r, [0xd8d0c0, 0xf0ead8, 0xfffbec]); b.ell(x - r * 0.3, y - r * 0.2, r * 0.22, r * 0.2, 0xd8d0c0); b.ell(x + r * 0.3, y + r * 0.3, r * 0.28, r * 0.24, 0xd8d0c0); b.ell(x + r * 0.25, y - r * 0.45, r * 0.13, r * 0.12, 0xd8d0c0); }
function sky(b: Buf, x: number, y: number, w: number, h: number) { b.rect(x, y, w, h, [0x3a4a86, 0x2a3468, 0x1c224c, 0x141636]); for (let i = 0; i < (w * h) / 160; i++) b.raw(x + R(w), y + R(h * 0.85), R() < 0.3 ? 0xffffff : 0x9aa8dc); }
function jar(b: Buf, x: number, y: number, w: number, h: number, c: Ramp, lid = 0x8a6a4a) { b.rect(x, y - h, w, h, [c[0], c[1]]); b.rect(x + 1, y - h * 0.72, w - 2, h * 0.72 - 1, [c[1], c[2]]); b.rect(x + 2, y - h + 2, 2, h - 5, c[3]); b.rect(x - 1, y - h - 4, w + 2, 5, [mix(lid, 0, 0.4), lid]); b.rect(x + w * 0.25, y - h * 0.5, w * 0.5, h * 0.24, mix(c[3], 0xffffff, 0.2)); }
function web(b: Buf, x: number, y: number, r: number, d: number, c: number) { for (let i = 0; i <= 4; i++) { const a = (i / 4) * 1.57; b.line(x, y, x + d * Math.cos(a) * r, y + Math.sin(a) * r, c); } for (let q = 1; q <= 4; q++) for (let i = 0; i < 4; i++) { const a = (i / 4) * 1.57, e = ((i + 1) / 4) * 1.57, k = (q / 4.4) * r; b.line(x + d * Math.cos(a) * k, y + Math.sin(a) * k, x + d * Math.cos(e) * k, y + Math.sin(e) * k, c); } }

function cocina(W: number): Scene {
  const f = mk(W, ramp(0x18203c, 0x34406a, 6)); // pared de azulejos
  for (let y = 0; y < FY; y += 24) for (let x = 0; x < W; x += 24) { b2(f, x, y, 23, 23, R() < 0.12 ? 0x3c4a78 : 0x2b3560, 0x1a2140); if (R() < 0.05) f.ell(x + 11, y + 11, 5, 5, 0x5a6aa0); }
  sky(f, 300, 18, 92, 84); moon(f, 358, 46, 15); f.rect(296, 14, 100, 4, 0x5a4a5c); f.rect(296, 102, 100, 6, 0x6e5a68); f.rect(296, 14, 4, 90, 0x5a4a5c); f.rect(392, 14, 4, 90, 0x5a4a5c); f.rect(344, 14, 3, 90, 0x5a4a5c); f.rect(296, 58, 100, 3, 0x5a4a5c);
  f.poly([[296, 14], [326, 14], [306, 60], [296, 78]], [0x6a2c44, 0x8c4058]); f.poly([[396, 14], [370, 14], [388, 60], [396, 78]], [0x6a2c44, 0x8c4058]);
  f.rect(20, 34, 240, 3, 0x4a4060); // barral con cacharros
  for (const [x, r] of [[48, 15], [96, 20], [150, 13], [196, 17]]) { f.rect(x - 1, 36, 2, 12, 0x4a4060); f.ell(x, 50 + r, r, r, [0x2a2a4a, 0x46486c, 0x6c7090, 0xa0a4c0]); f.ell(x, 50 + r, r * 0.68, r * 0.68, 0x33345a); }
  f.glow(350, 60, 130, 0x8ea8e8, 0.34);
  const m = mk(W); // mueble, horno y patas gigantes
  m.rect(0, 112, 190, 72, [0x3a2434, 0x4e3040, 0x5e3a48]); m.rect(0, 106, 196, 7, [0x6a4450, 0x9a6a68]); for (const x of [8, 70, 132]) { m.rect(x, 120, 54, 58, 0x3a2434); m.rect(x + 2, 122, 50, 54, [0x452a3a, 0x563444]); m.ell(x + 46, 148, 2.6, 2.6, 0xc89a68); }
  m.rect(24, 82, 26, 24, [0x5a2c3a, 0x8a4450, 0xb05c5c]); m.rect(22, 80, 30, 4, 0xb05c5c); m.rect(52, 88, 7, 3, 0x8a4450); m.rect(56, 88, 3, 12, 0x8a4450); // taza
  jar(m, 90, 106, 16, 26, [0x3a4460, 0x9a7048, 0xc89858, 0xe8d0a0]); jar(m, 112, 106, 13, 18, [0x3a4460, 0x7a3a48, 0xa85058, 0xe0a0a0]);
  m.rect(404, 60, 76, 124, [0x3a4058, 0x4a5270, 0x5c668a]); m.rect(410, 92, 64, 56, 0x1a1626); m.rect(413, 95, 58, 50, [0x3c1c20, 0x7a3420]); m.rect(410, 86, 64, 3, 0x9aa4c4); for (const x of [416, 432, 448, 464]) m.ell(x, 72, 4, 4, [0x2a2a40, 0xb0b8d0]); m.glow(442, 130, 60, 0xff8a3a, 0.4);
  wood(m, W, [0x2c1c30, 0x4a2e40, 0x6a4450, 0x94645c, 0xc89474]); m.glow(330, 190, 90, 0x8ea8e8, 0.2);
  for (let i = 0; i < 26; i++) m.ell(R(W), FY + 1, R(2.2, 0.8), 1, [0xa87040, 0xe0b070]);
  const fr = mk(W + 60); fr.poly([[2, 0], [22, 0], [16, VH], [6, VH]], [0x0c0a18, 0x141024]); fr.poly([[486, 0], [518, 0], [512, VH], [494, VH]], [0x0c0a18, 0x141024]);
  return { back: [{ b: f, k: 0.5 }, { b: m, k: 1 }], front: [{ b: fr, k: 1.25 }], amb: 'dust', amc: '#8ea8e8', plat: [0x4a2e40, 0x94645c, 0xc89474] };
}
function b2(b: Buf, x: number, y: number, w: number, h: number, c: number, e: number) { b.rect(x, y, w, h, c); b.rect(x, y, w, 1, mix(c, 0xffffff, 0.1)); b.rect(x + w - 1, y, 1, h, e); b.rect(x, y + h - 1, w, 1, e); }

function sotano(W: number): Scene {
  const f = mk(W, ramp(0x140f1c, 0x2a2434, 5));
  for (let r = 0; r < 23; r++) for (let x = -(r % 2) * 11; x < W; x += 22) { const c = mix(0x2c2638, 0x3e3444, R()); b2(f, x, r * 8, 21, 7, c, 0x181320); }
  f.rect(0, 20, W, 9, [0x2a1f2a, 0x5a4048, 0x846058]); for (const x of [70, 210, 330]) { f.rect(x, 17, 6, 15, [0x4a3440, 0x9a7060]); } f.rect(206, 26, 10, 158, [0x4a3440, 0x5a4048]);
  f.rect(208, 26, 2, 158, 0x846058); sky(f, 372, 38, 54, 26); for (const x of [385, 398, 411]) f.rect(x, 38, 3, 26, 0x1c1626); f.rect(368, 34, 62, 4, 0x4a4050); f.rect(368, 64, 62, 5, 0x5a5060); f.glow(399, 70, 110, 0x8c9ce0, 0.4);
  const m = mk(W); // caldera, estantes, telarañas
  m.rect(24, 84, 78, 100, [0x2c1c22, 0x4a2c2c, 0x70443a]); m.ell(63, 84, 39, 15, [0x4a2c2c, 0x70443a, 0x9a6048]); m.rect(54, 24, 16, 50, [0x3a2428, 0x5c3830]); m.rect(38, 122, 50, 38, 0x1a0c10); m.rect(41, 125, 44, 32, [0xffc850, 0xe06a1c, 0x8a2410]); for (let x = 45; x < 85; x += 8) m.rect(x, 122, 3, 38, 0x1a0c10); for (const y of [98, 108]) for (let x = 32; x < 100; x += 11) m.ell(x, y, 1.5, 1.5, 0xb87a58); m.glow(63, 142, 100, 0xff7a2a, 0.5);
  for (const y of [98, 140]) { m.rect(262, y, 150, 5, [0x33222c, 0x70504c]); for (let x = 268; x < 398; x += 24) jar(m, x, y, 14 + R(4), 16 + R(12), R() < 0.5 ? [0x2a2440, 0x4c3c50, 0x6a5264, 0xa890a0] : [0x24302e, 0x3c5044, 0x587054, 0xa0b890]); } for (const x of [262, 408]) m.rect(x, 70, 5, 114, [0x33222c, 0x5a4040]);
  web(m, 0, 0, 74, 1, 0x7a7088); web(m, W, 0, 90, -1, 0x7a7088); web(m, 262, 103, 28, 1, 0x685e78); web(m, 216, 29, 34, 1, 0x685e78);
  m.rect(0, FY, W, 32, [0x1a1522, 0x2a2430, 0x3a323e]); m.rect(0, FY, W, 2, 0x8a7a80); for (let x = 0; x < W; x += R(46, 26)) { m.rect(x, FY + 2, 1, 14, 0x1a1522); } m.rect(0, FY + 15, W, 1, 0x1a1522); m.ell(170, FY + 6, 30, 3, [0x3a4668, 0x6a7ab0]); m.glow(63, FY + 4, 80, 0xff7a2a, 0.35);
  const fr = mk(W + 60); web(fr, 0, 0, 60, 1, 0x2a2434); fr.poly([[440, VH], [446, 150], [500, 140], [540, VH]], [0x0c0912, 0x15101c]); fr.poly([[0, VH], [0, 170], [40, 176], [52, VH]], [0x0c0912, 0x15101c]);
  return { back: [{ b: f, k: 0.6 }, { b: m, k: 1 }], front: [{ b: fr, k: 1.2 }], amb: 'drip', amc: '#7a90d0', plat: [0x33222c, 0x70504c, 0xa07868] };
}
function jardin(W: number): Scene {
  const f = mk(W); sky(f, 0, 0, W, VH); moon(f, 300, 48, 26); f.glow(300, 48, 110, 0xc8d4ff, 0.4); for (const [x, y, r] of [[120, 60, 26], [150, 66, 20], [92, 68, 18]]) f.ell(x, y, r, r * 0.3, [0x2c3870, 0x46549a]);
  f.poly([[0, 130], [60, 100], [130, 124], [220, 96], [330, 130], [420, 108], [W, 126], [W, VH], [0, VH]], [0x10203a, 0x1a2c4c]);
  f.poly([[30, 130], [30, 92], [58, 70], [86, 92], [86, 130]], [0x141a34, 0x1e2444]); f.rect(50, 98, 14, 13, 0xffd070); f.rect(56, 98, 2, 13, 0x1e2444); f.rect(50, 104, 14, 1, 0x1e2444); // la casa a lo lejos
  const h = mk(W); for (let x = 0; x < W; x += 24) { h.poly([[x, 190], [x, 92], [x + 10, 80], [x + 20, 92], [x + 20, 190]], [0x1c3040, 0x2c4654]); } h.rect(0, 112, W, 6, [0x1c3040, 0x34505c]);
  const m = mk(W); const blade = (x: number, n: number, d: number, c: Ramp) => m.curve([[x, FY + 4], [x + d * 0.3, FY - n * 0.5], [x + d, FY - n]], 3.2, 0.6, c);
  for (let i = 0; i < 70; i++) blade(R(W), R(80, 24), R(24, -24), R() < 0.5 ? [0x14382c, 0x1f5236] : [0x1a4630, 0x2c6a3c]);
  for (const [x, y, r] of [[58, 40, 22], [84, 22, 13], [408, 48, 26]]) { m.rect(x - r * 0.2, FY - y, r * 0.4, y, [0xa09080, 0xd8c8a8]); m.ell(x, FY - y, r, r * 0.62, [0x6a1f38, 0xa83448, 0xe06058]); m.rect(x - r, FY - y + r * 0.2, r * 2, r * 0.5, 0); for (let i = -1; i <= 1; i++) m.ell(x + i * r * 0.5, FY - y - r * 0.24, r * 0.13, r * 0.1, 0xffe8d0); }
  for (let i = 0; i < m.d.length; i++) if (m.d[i] === 0xff000000) m.d[i] = 0;
  m.poly([[178, FY], [172, 124], [232, 124], [226, FY]], [0x6a3428, 0x9a4e38, 0xc87048]); m.rect(168, 116, 68, 10, [0x9a4e38, 0xd88858]); m.poly([[196, 126], [204, 150], [198, 170], [202, 150]], 0x4a2420); for (const [x, d] of [[186, -20], [200, 4], [214, 22]]) { m.curve([[202, 118], [x, 96], [x + d, 78]], 1.6, 1, [0x1f5236, 0x3f8a48]); m.ell(x + d, 74, 7, 7, [0x7a3a8a, 0xb868c0, 0xf0b0e8]); m.ell(x + d, 74, 2.5, 2.5, 0xffe27a); }
  m.rect(0, FY, W, 32, [0x120f1c, 0x241c28, 0x3a2c30]); m.rect(0, FY, W, 3, [0x2c6a3c, 0x68b050]); for (let x = 0; x < W; x += 3) m.rect(x, FY - R(4), 1, 5, R() < 0.5 ? 0x4f9048 : 0x2c6a3c); for (let i = 0; i < 40; i++) m.ell(R(W), FY + 8 + R(20), R(4, 1), R(2.4, 1), [0x3a2c30, 0x5a4848]);
  m.ell(316, FY + 8, 62, 5, [0x24407a, 0x4a78b8, 0xa8c8f0]); m.glow(300, 150, 120, 0xa8bcf8, 0.16);
  const fr = mk(W + 80); for (let i = 0; i < 34; i++) { const x = R(W + 80); fr.curve([[x, VH + 4], [x + R(6, -6), VH - R(12, 7)], [x + R(16, -16), VH - R(25, 14)]], 3, 0.7, [0x060d14, 0x0c1a1e]); }
  return { back: [{ b: f, k: 0.15 }, { b: h, k: 0.5 }, { b: m, k: 1 }], front: [{ b: fr, k: 1.3 }], amb: 'fly', amc: '#e8ff8a', plat: [0x2c6a3c, 0x4f9048, 0x9ad05c] };
}
function alacena(W: number): Scene {
  const f = mk(W, ramp(0x1c1018, 0x3c2428, 6)); for (let x = 0; x < W; x += 34) { f.rect(x, 0, 1, FY, 0x1a0e16); f.rect(x + 1, 0, 1, FY, 0x4a2e30); for (let i = 0; i < 6; i++) f.rect(x + 4 + R(26), R(FY), 1, R(30, 8), 0x2a181e); }
  const CS: Ramp[] = [[0x33222c, 0x7a3a30, 0xb05c3c, 0xf0b080], [0x24302e, 0x4a6440, 0x789050, 0xd0dc98], [0x33222c, 0x8a6430, 0xc89848, 0xffe0a0], [0x2a2440, 0x5a3c60, 0x885a80, 0xd8a8cc]];
  for (const y of [52, 104]) { let x = 8; while (x < W - 24) { const w = R(24, 13); jar(f, x, y, w, R(36, 18), CS[Math.floor(R(4))].map(c => mix(c, 0x2a181e, 0.35)), 0x6a4838); x += w + R(16, 5); } f.rect(0, y, W, 6, [0x3a2024, 0x7a4c3c]); f.rect(0, y + 6, W, 5, 0x140a12); }
  const m = mk(W); m.poly([[10, FY], [4, 130], [18, 108], [58, 106], [74, 130], [70, FY]], [0x7a6450, 0xb89c78, 0xdcc8a0]); m.curve([[20, 110], [38, 118], [58, 108]], 2, 2, 0x7a4a38); m.rect(26, 138, 28, 18, 0xa8885c); m.ell(40, 147, 6, 5, 0x7a5a40); // bolsa de harina
  m.poly([[338, FY], [338, 146], [404, 124], [420, 140], [420, FY]], [0xa86a1c, 0xe0a030, 0xffd860]); m.poly([[338, 146], [404, 124], [420, 140]], 0xffec98); for (const [x, y, r] of [[354, 164, 6], [380, 156, 8], [402, 172, 5], [370, 176, 4], [404, 150, 4]]) { m.ell(x, y, r, r * 0.9, 0xa86a1c); m.ell(x + 0.6, y + 1, r * 0.75, r * 0.65, 0xc88424); } // queso
  m.rect(212, 146, 16, 38, [0xc8b8a0, 0xf0e4c8]); m.curve([[213, 146], [211, 158]], 2, 1.5, 0xfff4dc); m.ell(220, 146, 8, 2.4, 0xfff4dc); m.rect(219, 139, 2, 6, 0x3a2024); m.ell(220, 134, 3.6, 7, [0xe0601c, 0xffb030, 0xffffd0]); m.ell(220, FY - 1, 18, 3, [0x7a5a40, 0xc8a070]); // vela
  wood(m, W, [0x24141c, 0x44282c, 0x683e38, 0x9a6448, 0xd89c68]); m.glow(220, 134, 170, 0xffa040, 0.42); f.glow(220, 120, 200, 0xffa040, 0.3);
  const fr = mk(W + 60); fr.ell(6, 206, 40, 46, [0x0e080e, 0x180e16]); fr.poly([[440, VH], [450, 150], [500, 150], [500, VH]], [0x0e080e, 0x180e16]);
  return { back: [{ b: f, k: 0.6 }, { b: m, k: 1 }], front: [{ b: fr, k: 1.25 }], amb: 'dust', amc: '#ffc880', plat: [0x44282c, 0x9a6448, 0xd89c68] };
}
function atico(W: number): Scene {
  const f = mk(W, ramp(0x161220, 0x2c2438, 6)); for (let i = 0; i < 16; i++) { f.line(W / 2, -60, i * 40 - 60, FY, 0x1c1628, 2); f.line(W / 2 + 2, -60, i * 40 - 57, FY, 0x3a3048); }
  sky(f, 186, 18, 108, 100); moon(f, 262, 56, 20); for (let y = 10; y < 126; y++) for (let x = 176; x < 304; x++) { const r = Math.hypot(x - 240, y - 68); if (r > 48 && r < 90 && x >= 184 && x < 296 && y > 16 && y < 120) f.raw(x, y, r < 54 ? 0x7a5a50 : 0x241c30); } f.rect(238, 20, 4, 96, 0x5a4240); f.rect(192, 66, 96, 4, 0x5a4240);
  f.poly([[200, 116], [280, 116], [400, FY], [150, FY]], 0x2a2844); f.glow(240, 80, 190, 0x98acf0, 0.4);
  const m = mk(W); m.rect(0, 0, W, 9, [0x2a1c26, 0x4c343a]); for (const x of [36, 432]) { m.rect(x, 0, 13, FY, [0x2a1c26, 0x3c2a34, 0x5a4044]); m.poly([[x, 40], [x + 13, 40], [x + (x < 200 ? 56 : -43), 6], [x + (x < 200 ? 40 : -27), 6]], [0x2a1c26, 0x4c343a]); }
  const crate = (x: number, y: number, w: number, h: number) => { m.rect(x, y - h, w, h, [0x3a2830, 0x5c4040]); for (const [a, c, e, d] of [[0, 0, w, 3], [0, h - 3, w, 3], [0, 0, 3, h], [w - 3, 0, 3, h]]) m.rect(x + a, y - h + c, e, d, 0x7a5a50); m.line(x + 3, y - 4, x + w - 4, y - h + 3, 0x7a5a50, 2); };
  crate(98, FY, 46, 40); crate(108, FY - 40, 28, 8); crate(334, FY, 44, 40); m.rect(180, FY - 26, 56, 26, [0x4a2430, 0x70343c]); m.ell(208, FY - 26, 28, 10, [0x4a2430, 0x70343c, 0x9a4c48]); m.rect(180, FY - 26, 56, 3, 0xc89a50); m.rect(204, FY - 28, 8, 9, 0xe8c070); // baúl
  m.rect(262, FY - 58, 4, 58, 0x5a4240); m.ell(264, FY - 58, 13, 20, [0x6a5060, 0x9a7c80, 0xc8a8a0]); m.ell(264, FY - 82, 4, 5, 0x9a7c80); m.rect(252, FY - 3, 24, 3, 0x5a4240); // maniquí
  wood(m, W, [0x1c1420, 0x342430, 0x50383e, 0x7a584e, 0xa88068]); m.glow(240, FY, 130, 0x98acf0, 0.3);
  const fr = mk(W + 60); web(fr, 0, 0, 70, 1, 0x241e30); web(fr, W + 60, 0, 70, -1, 0x241e30);
  return { back: [{ b: f, k: 0.5 }, { b: m, k: 1 }], front: [{ b: fr, k: 1.2 }], amb: 'dust', amc: '#a8b8f0', plat: [0x3a2830, 0x7a5a50, 0xb89070] };
}
function living(W: number): Scene {
  const f = mk(W, ramp(0x200f1a, 0x4a2028, 6)); for (let y = 6; y < FY; y += 26) for (let x = (y % 52 < 26 ? 0 : 15); x < W; x += 30) { f.ell(x, y, 3, 4, 0x5a2a30); f.px(x, y - 6, 0x5a2a30); f.px(x - 5, y, 0x5a2a30); f.px(x + 5, y, 0x5a2a30); }
  f.rect(112, 26, 160, 158, [0x3a2028, 0x54303a, 0x6c4044]); f.rect(100, 18, 184, 10, [0x6a4040, 0xa87058]); f.rect(134, 74, 116, 110, 0x120608); f.rect(140, 90, 104, 94, [0xffc040, 0xe87818, 0xa8380c, 0x501408, 0x240a08]); for (let i = 0; i < 9; i++) f.poly([[142 + i * 11, FY], [148 + i * 11, 100 - (i % 3) * 14], [156 + i * 11, FY]], [0xfff0b0, 0xffc848, 0xf08a20, 0xc84810]); // hogar
  for (let i = 0; i < 40; i++) if (i % 4 === 0 || i % 4 === 3) b2(f, 112 + (i % 4 ? 139 : 0), 28 + Math.floor(i / 4) * 16, 20, 15, 0x5a343c, 0x3a2028);
  f.rect(16, 30, 74, 154, [0x2c1820, 0x442630]); for (const y of [62, 98, 134, 170]) { f.rect(16, y, 74, 5, 0x6a4038); let x = 20; while (x < 84) { const w = R(8, 4), h = R(26, 17); f.rect(x, y - h, w, h, [0x4a2434, 0x6a3a3a, 0x3a4058, 0x6a5a3c, 0x3c4a40][Math.floor(R(5))]); f.rect(x, y - h + 4, w, 1, 0xc8a068); x += w + 1; } }
  f.rect(304, 30, 60, 44, 0x8a5a3c); f.rect(308, 34, 52, 36, [0x2a3a5a, 0x5a7090]); f.ell(334, 60, 11, 9, 0x241a30); f.poly([[326, 54], [329, 44], [333, 52]], 0x241a30); f.poly([[335, 52], [339, 44], [342, 54]], 0x241a30); // retrato
  f.rect(318, 110, 66, 74, [0x33182a, 0x54283c, 0x743c4c]); f.ell(322, 128, 13, 15, [0x54283c, 0x8c4c58]); f.glow(192, 150, 170, 0xff7a28, 0.45);
  const m = mk(W); m.rect(0, FY, W, 32, [0x2a0f1c, 0x54182c, 0x7a2438]); m.rect(0, FY, W, 3, [0xc87048, 0xf0b068]); for (let x = 0; x < W; x += 22) { m.poly([[x + 11, FY + 7], [x + 19, FY + 14], [x + 11, FY + 21], [x + 3, FY + 14]], 0xc87048); m.poly([[x + 11, FY + 10], [x + 15, FY + 14], [x + 11, FY + 18], [x + 7, FY + 14]], 0x3a1428); } for (let x = 0; x < W; x += 4) m.rect(x, VH - 4, 2, 4, 0xc87048);
  return { back: [{ b: f, k: 1 }], front: [], amb: 'fire', amc: '#ffb050', plat: [0x54182c, 0xc87048, 0xf0b068], ...{ floor: m } } as Scene & { floor: Buf };
}
function costurero(W: number): Scene {
  const f = mk(W, ramp(0x2a1a34, 0x4c3050, 6)); for (let y = 4; y < FY; y += 14) for (let x = (y / 14) % 2 < 1 ? 6 : 16; x < W; x += 20) { f.px(x, y, 0x6a486a); f.px(x + 1, y + 1, 0x6a486a); f.px(x - 1, y + 1, 0x6a486a); }
  f.rect(30, 24, 120, 84, [0x7a5038, 0xb07a4c]); f.rect(34, 28, 112, 76, [0x6a5030, 0x927048]); const HC = [0xd23b4a, 0x4a9ad0, 0xe8b040, 0x6ab058, 0xb868c0]; for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) { const x = 46 + i * 20, y = 42 + r * 24, c = HC[(r * 2 + i) % 5]; f.rect(x - 5, y - 7, 11, 3, 0xd8b088); f.rect(x - 4, y - 4, 9, 9, [mix(c, 0xffffff, 0.2), c, mix(c, 0, 0.35)]); f.rect(x - 5, y + 5, 11, 3, 0xa87850); } // carreteles
  sky(f, 236, 22, 60, 70); moon(f, 272, 44, 11); f.rect(232, 18, 68, 4, 0x8a6058); f.rect(232, 90, 68, 5, 0x8a6058); f.rect(264, 22, 3, 70, 0x8a6058); f.glow(266, 60, 110, 0xa8a8f0, 0.3);
  const m = mk(W); m.rect(226, 108, 150, 7, [0x7a4c38, 0xb07850]); for (const x of [234, 360]) m.rect(x, 115, 7, 69, [0x4a2c28, 0x6a4034]); // mesa con maquina de coser
  m.rect(262, 98, 78, 10, [0x14141e, 0x2c2c40]); m.rect(318, 62, 18, 38, [0x14141e, 0x2c2c40, 0x4a4a68]); m.rect(270, 58, 62, 14, [0x1c1c2a, 0x34344c, 0x5a5a80]); m.ell(272, 68, 9, 12, [0x1c1c2a, 0x34344c, 0x5a5a80]); m.rect(270, 78, 2, 20, 0xc4d0e8); m.ell(342, 72, 9, 9, [0x5a4020, 0xc89038, 0xffd878]); m.ell(342, 72, 5, 5, 0x2c2c40); m.rect(288, 63, 26, 3, 0xe8c060); m.rect(300, 50, 6, 8, [0xe0485a, 0x9a2838]);
  m.poly([[226, 112], [262, 108], [258, 150], [240, 160], [222, 140]], [0x5a1a34, 0x9a3048, 0xd05860]); m.rect(20, 150, 60, 34, [0x6a4030, 0xa06a48]); for (let i = 0; i < 6; i++) m.line(22, 154 + i * 5, 78, 154 + i * 5, 0x5a3428); for (const [x, c] of [[32, 0x4a9ad0], [50, 0xd23b4a], [68, 0xe8b040]]) { m.ell(x, 148, 11, 10, [mix(c, 0, 0.5), c, mix(c, 0xffffff, 0.35)]); m.curve([[x - 8, 146], [x, 150], [x + 8, 145]], 0.6, 0.6, mix(c, 0, 0.4)); }
  wood(m, W, [0x24182c, 0x443044, 0x6a4c58, 0x9a7468, 0xd0a488]); for (const [x, c] of [[120, 0xd23b4a], [186, 0x4a9ad0], [330, 0xe8b040]]) { m.ell(x, FY + 7, 5, 2, c); m.px(x - 1, FY + 7, 0x24182c); m.px(x + 1, FY + 7, 0x24182c); } m.glow(300, 90, 120, 0xffc890, 0.2);
  const fr = mk(W + 60); fr.curve([[0, 30], [20, 50], [10, 90], [4, 140]], 3, 2, 0x140c1a);
  return { back: [{ b: f, k: 0.7 }, { b: m, k: 1 }], front: [{ b: fr, k: 1.2 }], amb: 'dust', amc: '#e8b8d8', plat: [0x4a2c28, 0x9a6448, 0xd8a878] };
}
function bano(W: number): Scene {
  const f = mk(W, ramp(0x16323c, 0x2c5a64, 6)); for (let y = 0; y < FY; y += 16) for (let x = 0; x < W; x += 16) b2(f, x, y, 15, 15, y > 104 ? mix(0x2c6470, 0x24505c, R()) : mix(0x7a9ca0, 0x688a90, R() * 0.8), y > 104 ? 0x123038 : 0x4a6a70); f.rect(0, 100, W, 6, [0x9ac0c0, 0x4a7a80]); for (let i = 0; i < f.d.length; i++) if (i % f.w < f.w && Math.floor(i / f.w) < 100) { const v = f.d[i]; f.d[i] = (0xff000000 | (((v >> 16) & 255) * 0.62) << 16 | (((v >> 8) & 255) * 0.55) << 8 | ((v & 255) * 0.45)) >>> 0; }
  const m = mk(W); // espejo rajado, lavatorio y bañera
  m.ell(200, 66, 62, 52, [0x7a5420, 0xc89038, 0xffd878]); m.ell(200, 66, 56, 46, [0x18284a, 0x34588a, 0x6a9cc4]); m.ell(186, 52, 26, 18, [0x34588a, 0x7ab0d0], -0.5); for (const [a, b, c, d] of [[212, 60, 252, 40], [212, 60, 240, 92], [212, 60, 186, 98], [212, 60, 176, 34], [232, 50, 236, 82], [200, 80, 226, 78]]) { m.line(a, b, c, d, 0xd8f4ff); m.line(a + 1, b + 1, c + 1, d + 1, 0x18284a); }
  m.rect(150, 124, 100, 9, [0xe8f0f0, 0xa8bcc0]); m.poly([[158, 133], [242, 133], [226, 152], [174, 152]], [0x6a8890, 0xb0c8c8]); m.rect(192, 152, 16, 32, [0x8aa4a8, 0x6a8890]); m.rect(197, 112, 5, 12, 0xd8b050); m.rect(197, 110, 14, 4, 0xffd878); // canilla
  m.rect(290, 134, 110, 50, [0xf0f4f0, 0xb8ccd0, 0x8aa4ac]); m.rect(284, 128, 120, 8, [0xffffff, 0xc8d8d8]); for (let i = 0; i < 9; i++) m.ell(298 + i * 12, 126 - (i % 3) * 3, 7, 6, [0xb8d8e8, 0xe8f8ff]); m.ell(330, 118, 8, 6, [0xd89018, 0xffd040, 0xfff090]); m.ell(336, 111, 5, 5, [0xd89018, 0xffd040, 0xfff090]); m.px(338, 110, 0x201020); m.rect(340, 111, 4, 2, 0xf07020); // patito
  m.rect(20, 86, 74, 4, 0xc89038); m.rect(28, 88, 40, 52, [0xe0889c, 0xb85a78, 0x8a3c5c]); m.rect(28, 128, 40, 4, 0xf4d0d8); m.rect(14, 150, 40, 34, [0xc8d8d8, 0x8aa4ac]); m.ell(34, 150, 22, 6, [0xa8bcc0, 0xf0f4f0]);
  for (let y = FY; y < VH; y += 8) for (let x = 0; x < W; x += 16) m.rect(x + (((y - FY) / 8) % 2) * 8, y, 8, 8, 0x24404c); for (let y = FY; y < VH; y += 8) for (let x = 0; x < W; x += 16) m.rect(x + 8 - (((y - FY) / 8) % 2) * 8, y, 8, 8, 0x54787c); m.rect(0, FY, W, 2, 0xb8d8d8); m.glow(200, 66, 130, 0x9cd8ff, 0.25);
  const fr = mk(W + 60); fr.poly([[0, 0], [30, 0], [22, 70], [28, 140], [16, VH], [0, VH]], [0x0a1a20, 0x122a30]);
  return { back: [{ b: f, k: 0.8 }, { b: m, k: 1 }], front: [{ b: fr, k: 1.2 }], amb: 'drip', amc: '#a8e0f0', plat: [0x24505c, 0x7aa0a4, 0xc8e0e0] };
}
function pasillo(W: number): Scene {
  const f = mk(W, ramp(0x14201c, 0x2c4034, 6)); for (let x = 0; x < W; x += 16) { f.rect(x, 0, 7, 118, [0x2c4438, 0x223a30]); if ((x / 16) % 2) for (let y = 12; y < 110; y += 26) f.ell(x + 3, y, 2, 4, 0x4a6a50); }
  f.rect(0, 116, W, 5, [0x8a5a3c, 0x5a3828]); f.rect(0, 121, W, 63, [0x4a2c24, 0x341e1c]); for (let x = 6; x < W; x += 44) { f.rect(x, 128, 34, 48, 0x2c1818); f.rect(x + 2, 130, 30, 44, [0x5a382c, 0x40261f]); }
  for (const [x, y, w, h, c] of [[24, 34, 40, 50, 0x5a4a6a], [74, 48, 26, 32, 0x6a4a3a], [290, 40, 30, 38, 0x3a5a6a], [330, 30, 36, 46, 0x6a3a44]]) { f.rect(x - 3, y - 3, w + 6, h + 6, [0xd8a850, 0x8a5a28]); f.rect(x, y, w, h, [mix(c, 0xffffff, 0.15), c]); f.ell(x + w / 2, y + h * 0.4, w * 0.2, w * 0.22, 0xd8b0a0); f.ell(x + w / 2, y + h * 0.95, w * 0.36, h * 0.32, mix(c, 0, 0.5)); }
  for (const x of [118, 262]) { f.rect(x, 76, 3, 14, 0xc89038); f.poly([[x - 7, 76], [x + 9, 76], [x + 5, 62], [x - 3, 62]], [0xffc860, 0xfff0b0]); f.glow(x, 68, 70, 0xffc060, 0.45); }
  const m = mk(W); m.rect(0, FY, W, 32, [0x4a1c28, 0x341420]); m.rect(0, FY, W, 2, 0xd8a850); m.rect(0, FY + 5, W, 2, 0xa87038); m.rect(0, FY + 25, W, 2, 0xa87038); for (let x = 8; x < W; x += 24) { m.ell(x, FY + 15, 6, 4, 0x8a3040); m.ell(x, FY + 15, 3, 2, 0xd8a850); }
  return { back: [{ b: f, k: 1 }, { b: m, k: 1 }], front: [], amb: 'dust', amc: '#ffe0a0', plat: [0x4a2c24, 0x8a5a3c, 0xd8a850] };
}
function dormitorio(W: number): Scene {
  const f = mk(W, ramp(0x1c0c22, 0x44183a, 7)); for (let x = 0; x < W; x += 22) f.rect(x, 0, 1, FY, 0x54204a);
  sky(f, 40, 20, 64, 96); moon(f, 84, 48, 12); f.rect(36, 16, 72, 4, 0x8a5a4a); f.rect(70, 20, 3, 96, 0x8a5a4a); f.poly([[28, 12], [58, 12], [44, 80], [30, 130]], [0x4a1030, 0x7a1c40, 0xa83050]); f.poly([[116, 12], [90, 12], [102, 80], [114, 130]], [0x4a1030, 0x7a1c40, 0xa83050]); f.rect(24, 8, 98, 4, 0xc89038);
  const m = mk(W); m.rect(238, 92, 180, 92, [0x5a2440, 0x34142c]); m.rect(230, 62, 12, 122, [0x8a5238, 0x5a3028]); m.rect(408, 62, 12, 122, [0x8a5238, 0x5a3028]); for (const x of [236, 414]) m.ell(x, 58, 8, 8, [0x8a5238, 0xe0a870]); m.poly([[238, 128], [412, 122], [412, FY], [238, FY]], [0x5a1838, 0x8a2848, 0xb84458]); for (let i = 0; i < 6; i++) m.curve([[246 + i * 28, 130], [252 + i * 28, 150], [244 + i * 28, 182]], 1, 0.6, 0x5a1838); m.ell(268, 116, 28, 13, [0xa890a8, 0xf0e0e4]); m.ell(326, 114, 28, 13, [0xa890a8, 0xf0e0e4]); // cama
  m.rect(150, 132, 56, 52, [0x7a4834, 0x4a2824]); m.rect(146, 126, 64, 7, [0xb87850, 0x8a5238]); m.rect(156, 142, 44, 14, 0x3a1e1c); m.rect(156, 162, 44, 14, 0x3a1e1c); m.ell(178, 149, 2, 2, 0xffd878); m.ell(178, 169, 2, 2, 0xffd878); m.rect(175, 104, 6, 22, [0xffd878, 0x8a5a28]); m.poly([[160, 104], [196, 104], [188, 76], [168, 76]], [0xe87838, 0xffc060, 0xfff0b0]); m.glow(178, 94, 170, 0xff9040, 0.5); f.glow(178, 94, 180, 0xff9040, 0.35); // velador
  wood(m, W, [0x200c1c, 0x3c1828, 0x5e2a38, 0x8c4c48, 0xc88460]); m.rect(120, FY + 4, 210, 14, [0x7a1c40, 0x5a1030]); m.rect(120, FY + 4, 210, 1, 0xe8a060);
  const fr = mk(W + 60); fr.poly([[0, 0], [34, 0], [24, 60], [12, VH], [0, VH]], [0x12060e, 0x240a1a]); fr.poly([[W + 60, 0], [W + 20, 0], [W + 34, 60], [W + 46, VH], [W + 60, VH]], [0x12060e, 0x240a1a]);
  return { back: [{ b: f, k: 0.7 }, { b: m, k: 1 }], front: [{ b: fr, k: 1.15 }], amb: 'fire', amc: '#ff9850', plat: [0x3c1828, 0x8c4c48, 0xc88460] };
}
const MAKE: Record<string, (w: number) => Scene> = { cuca: cocina, arana: sotano, sapo: jardin, rata: alacena, buho: atico, gato: living, tijeras: costurero, reflejo: bano, cucu: pasillo, polilla: dormitorio, practica: costurero };
const made = new Map<string, Scene & { floor?: Buf }>();
export function scene(id: string, W: number) { const k = id + W; let s = made.get(k); if (!s) { seed = 7; s = MAKE[id](W); for (const l of [...s.back, ...s.front]) l.b.bake(); s.floor?.bake(); made.set(k, s); } return s; }

export function drawBack(g: Ctx, s: Scene, cam: number, t: number) {
  for (const l of s.back) g.drawImage(l.b.cv, Math.round(-cam * l.k), 0);
  const n = s.amb === 'none' ? 0 : s.amb === 'drip' ? 5 : 26; g.fillStyle = s.amc;
  for (let i = 0; i < n; i++) {
    const h = (i * 97.13) % 1000; let x: number, y: number;
    if (s.amb === 'fire') { y = VH - ((t * (0.35 + (i % 5) * 0.12) + h * 3) % VH); x = 110 + ((h * 7) % 170) + Math.sin(t * 0.03 + i) * 12; }
    else if (s.amb === 'drip') { y = 28 + (((t + h * 3) % 260) * 2.2); x = (h * 7) % 480 - cam; if (y > FY) continue; }
    else { x = (((h * 7 + Math.sin(t * 0.008 + i) * 30 - cam * 0.8) % VW) + VW) % VW; y = 20 + ((h * 3 + Math.cos(t * 0.011 + i * 2) * 16) % 160); }
    const a = s.amb === 'fly' ? Math.max(0, Math.sin(t * 0.04 + i * 2)) : 0.25 + 0.3 * Math.sin(t * 0.03 + i * 3); if (a <= 0.02) continue; g.globalAlpha = a; g.fillRect(Math.round(x), Math.round(y), i % 4 ? 1 : 2, s.amb === 'drip' ? 5 : i % 4 ? 1 : 2);
  }
  g.globalAlpha = 1;
}
export function drawFloor(g: Ctx, s: Scene) { const f = (s as Scene & { floor?: Buf }).floor; if (f) g.drawImage(f.cv, 0, 0); }
export function drawPlats(g: Ctx, s: Scene, ps: Plat[]) { for (const p of ps) { const c = s.plat.map(v => '#' + v.toString(16).padStart(6, '0')); g.fillStyle = '#120a14'; g.fillRect(p.x - 1, p.y - 1, p.w + 2, 9); g.fillStyle = c[1]; g.fillRect(p.x, p.y, p.w, 7); g.fillStyle = c[2]; g.fillRect(p.x, p.y, p.w, 2); g.fillStyle = c[0]; g.fillRect(p.x, p.y + 5, p.w, 2); for (let i = 14; i < p.w; i += 19) g.fillRect(p.x + i, p.y + 2, 1, 5); } }
export function drawFront(g: Ctx, s: Scene, cam: number) { for (const l of s.front) g.drawImage(l.b.cv, Math.round(-cam * l.k - 10), 0); }
let dk: HTMLCanvasElement | undefined;
function oscuridad(g: Ctx, w: World, cam: number) { // solo queda la luz que rodea al ratoncito
  if (w.dark < 0.02) return; if (!dk) { dk = document.createElement('canvas'); dk.width = VW; dk.height = VH; } const c = dk.getContext('2d')!; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, VW, VH); c.fillStyle = `rgba(6,4,14,${w.dark * 0.95})`; c.fillRect(0, 0, VW, VH); c.globalCompositeOperation = 'destination-out';
  const luz = (x: number, y: number, r: number, a: number) => { for (const [k, m] of [[1, 0.35], [0.75, 0.5], [0.5, 0.8]]) { c.fillStyle = `rgba(0,0,0,${a * m})`; c.beginPath(); c.arc(x, y, r * k, 0, 7); c.fill(); } };
  luz(w.p.x - cam, w.p.y - 10, 62 + Math.sin(w.t * 0.1) * 2, 1); for (const q of w.projs) if (q.delay <= 0) luz(q.x - cam, q.y, 18, 0.8); g.drawImage(dk, 0, 0);
}
let vig: HTMLCanvasElement | undefined;
export function vignette(g: Ctx) {
  if (!vig) { vig = document.createElement('canvas'); vig.width = VW; vig.height = VH; const c = vig.getContext('2d')!; const q = c.createRadialGradient(VW / 2, VH * 0.55, 90, VW / 2, VH * 0.55, 250); q.addColorStop(0, 'rgba(8,4,16,0)'); q.addColorStop(1, 'rgba(8,4,16,.72)'); c.fillStyle = q; c.fillRect(0, 0, VW, VH); }
  g.drawImage(vig, 0, 0);
}
export const drawWorld = (g: Ctx, w: World, s: Scene, id: string) => {
  const sx = w.shake > 0.3 ? Math.round((Math.random() - 0.5) * w.shake) : 0, sy = w.shake > 0.3 ? Math.round((Math.random() - 0.5) * w.shake) : 0, cam = Math.round(w.cam);
  g.save(); g.translate(sx, sy); drawBack(g, s, cam, w.t); g.translate(-cam, 0);
  if (id === 'gato') (w.boss as unknown as { drawBack(g: Ctx, w: World): void }).drawBack(g, w);
  drawFloor(g, s); drawPlats(g, s, w.plats); w.boss.draw(g, w); w.drawProjs(g); w.drawBeams(g); w.p.draw(g, w); w.drawParts(g); g.restore();
  drawFront(g, s, cam); vignette(g); oscuridad(g, w, cam); g.save(); g.translate(-cam, 0); (w.boss as unknown as { over?(g: Ctx, w: World): void }).over?.(g, w); g.restore();
};
