import { Buf, type Ctx } from '../../px';
import type { Foe } from '../field';

type Pinta = (b: Buf, s: string, i: number, q: number) => void;
const sprites = new Map<Pinta, Map<string, Buf>>();
const tinta = 0x150d1e, luz = 0xfff3c4, oro = [0x6a2823, 0xb95628, 0xf59d37, 0xffda72, luz];
const acero = [0x313956, 0x657097, 0xa2c1d4, 0xe6feff], ola = [0, 1, 0, -1];

// La dirección del vuelo y la pared de apoyo no multiplican la cantidad de sprites.
export function pinta(g: Ctx, e: Foe, dibuja: Pinta, paso: number, pose = e.state, ang = 0) {
  let memo = sprites.get(dibuja);
  if (!memo) { memo = new Map(); sprites.set(dibuja, memo); }
  const i = Math.floor(e.age / paso) & 3, k = pose + i + (e.flash > 3 ? 'f' : '');
  let b = memo.get(k);
  if (!b) {
    b = dibuja === ratero ? new Buf(64, 40, 26, 34) : new Buf(46, 38, 22, 30);
    dibuja(b, pose, i, ola[i]); b.outline(tinta);
    if (e.flash > 3) b.tint(0xffffff);
    b.bake(); memo.set(k, b);
  }
  const h = Math.round(e.h / 2);
  g.save(); g.translate(Math.round(e.x) + 0.5, Math.round(e.y) - h + 0.5);
  if (ang) g.rotate(ang);
  if (e.face < 0) g.scale(-1, 1);
  g.drawImage(b.cv, -b.ox - 0.5, h - b.oy - 0.5); g.restore();
}

function ojo(b: Buf, x: number, y: number, s: string) {
  if (s === 'aturdido') { b.line(x - 1, y - 1, x + 1, y + 1, luz); b.line(x + 1, y - 1, x - 1, y + 1, luz); return; }
  b.ell(x, y, 2.6, 2.7, tinta); b.ell(x, y, 2, 2, s === 'aviso' ? 0xffffff : 0xffda70);
  b.line(x, y, x + 1, y, tinta); b.px(x, y + 1, tinta); b.px(x - 1, y - 1, luz);
  if (s === 'ataque' || s === 'aviso') b.line(x - 2, y - 2, x + 2, y - 1, tinta);
}
function patas(b: Buf, i: number, c: number) {
  for (let j = -1; j <= 1; j++) {
    const x = j * 4, d = ola[(i + j + 1) & 3];
    b.curve([[x, -5], [x + j * 3, -5 - d], [x + j * 5 + d * 2, -1 - Math.max(0, d)]], 1, 0.65, c);
  }
}
export const cuca: Pinta = (b, s, i, q) => {
  const alza = s === 'aviso', corre = s === 'ataque', mareo = s === 'aturdido', c = [0x431224, 0x80252b, 0xb44224, 0xe87c32, 0xffb95e];
  patas(b, i, 0xe6894c);
  if (!mareo) b.curve([[-6, -4], [-10, -6], [-13 + q, -1]], 1, 0.7, 0xc65a31);
  b.at(alza ? q : 0, mareo ? 2 : corre ? 0 : -1 - Math.abs(q), alza ? -0.47 : mareo ? 0.13 : 0, 1, mareo ? 0.8 : 1, -5, -6);
  b.ell(-3, -6, 8.6, 4.8, c); b.line(-11, -5, 2, -8, 0x76202b);
  b.line(-7, -9, -3, -10, luz); b.px(-1, -10, luz);
  for (let j = -7; j <= 0; j += 3) b.line(j, -4, j + 1, -2, 0x5a1d23);
  b.ell(4, -7, 4.5, 5, c); b.ell(8, -6, 4, 3.8, [0x361128, 0x64232a, 0xa64525]);
  ojo(b, 9, -7, s); b.line(10, -4, 12, -3, 0xe9833d);
  for (const j of [0, 1]) {
    const x = corre ? -6 + j * 5 : 16 + j * 2;
    b.curve([[6 + j * 2, -9], [corre ? 3 : 9 + j * 3, -16 + j * 3], [x, -15 + j * 4 + q]], 0.8, 0.6, 0xc06a3f);
    b.px(x, -15 + j * 4 + q, 0xffcf76);
  }
};

export const gorgojo: Pinta = (b, s, i, q) => {
  const bola = s === 'ataque', seCierra = s === 'aviso', mal = s === 'aturdido';
  const lomo = [0x282139, 0x4c3757, 0x785577, 0xb68d99, 0xf5ceb1];
  if (!bola) patas(b, i, 0xbf8661);
  b.at(seCierra ? q : 0, bola ? -8 : seCierra || mal ? -7 : -9 - Math.abs(q), bola ? i * Math.PI / 8 : seCierra ? -0.38 : 0, 1, mal || seCierra ? 0.72 : 1);
  b.ell(-1, 0, 7.7, 7.5, lomo);
  for (let j = 0; j < 4; j++) {
    const a = j * Math.PI / 2, x = Math.cos(a), y = Math.sin(a);
    b.curve([[-1, 0], [x * 3 + y - 1, y * 3 - x], [x * 7 - 1, y * 7]], 0.55, 0.75, 0x382437);
    b.ell(x * 4 - y * 3 - 1, y * 4 + x * 3, 1.5, 1.5, oro);
  }
  if (bola) { b.ell(-1, 0, 2, 2, oro); return; }
  if (seCierra) { b.line(-9, -9, -11, -13, luz); b.line(-5, -11, -5, -16, oro[3]); }
  const x = seCierra ? 2 : 5, y = seCierra ? 2 : 0;
  b.ell(x, y, 4.5, 4.5, lomo); b.cap(x + 2, y + 1, x + 7, y + 4 + q, 1.7, 1.2, oro);
  b.ell(x + 7, y + 4 + q, 1.5, 1.5, 0x472038); ojo(b, x + 1, y - 1, s);
  b.curve([[x, y - 3], [x + 1, y - 6], [x + 5, y - 7 + q]], 0.7, 0.6, 0xd49778);
  b.ell(x + 5, y - 7 + q, 1.25, 1.25, oro);
};

const menta = [0x173345, 0x247076, 0x40afa0, 0x8be1b3, 0xdcffcf];
export const caracol: Pinta = (b, s, i, q) => {
  const va = s === 'ataque', esconde = s === 'aviso', mal = s === 'aturdido';
  const x = va ? 15 : esconde ? 5 : 9, y = va ? -8 : esconde || mal ? -4 : -8 + q;
  b.cap(-10 - q, -2, 6, -3, 1.6, 3.2, menta); b.cap(4, -3, x, y, 3, 3.6, menta);
  b.line(-10 - q, -1, 7, -1, 0x80d29c);
  for (const j of [-1, 1]) {
    const X = x + j * 2 + 1, Y = y - 5 + j + (esconde ? 3 : 0);
    b.cap(x + j, y - 1, X, Y, 1, 0.8, menta);
    ojo(b, X, Y, s);
  }
  b.line(x, y + 1, x + 2, y + 1, tinta);
  if (va) b.cap(x + 1, y, x + 5, y, 1.6, 0.6, acero);
  b.at(esconde ? 2 : 0, -10 + (mal ? 2 : 0), q * 0.09);
  b.ell(-2, 0, 8.8, 8.4, [0x562039, 0x9c3d36, 0xd87337, 0xf5a542, 0xffdb7e]);
  b.curve([[2, 6], [5, 2], [4, -3], [0, -6], [-5, -5], [-8, -1], [-6, 3], [-2, 4], [1, 2], [0, -1], [-3, -2], [-4, 0]], 1.1, 0.8, 0x85243a);
  b.curve([[-6, -6], [-3, -7], [0, -7]], 0.7, 0.6, luz);
  b.line(-6, -1, -5, -3, 0xffda75); b.px(-3, -4, luz); b.px(3, -1, luz);
};

export const babosa: Pinta = (b, s, i, q) => {
  const verde = [0x233149, 0x406553, 0x77ab4f, 0xc6e464, 0xf4ffb2];
  b.cap(-9 + q, -2, 6 + q, -2, 1.6, 2, [0x305143, 0x85bc50, 0xd6f388]);
  b.ell(-2 - q, -5, 6.7, 4 - q, verde); b.cap(1, -4, 5 + q, -7, 3, 3.6, verde);
  b.line(-6 - q, -6 - q, -4 - q, -8 - q, luz);
  for (let j = 0; j < 3; j++) b.ell(-6 + j * 3, -4 - ola[(i + j) & 3], 1, 1, 0x466647);
  for (const d of [-1, 1]) {
    const x = 5 + q + d * 2, y = -12 + d + q;
    b.cap(5 + d + q, -7, x, y, 1.1, 0.7, verde); ojo(b, x, y, s);
  }
  b.px(6 + q, -6, tinta); b.px(7 + q, -6, tinta); b.px(-10 + q, -2, 0xddffb0);
};

export const corcho: Pinta = (b, s, i, q) => {
  const bajo = s === 'aviso' || s === 'caida', sube = s === 'salto', baja = s === 'baja';
  const y = bajo ? -2 : sube ? -7 : baja ? -4 : -5 + q;
  for (const d of [-1, 1]) {
    const x = (bajo ? 7 : sube ? 3 : 5) * d, h = baja ? -3 : -1;
    b.curve([[d * 3, y - 1], [d * 6, y + 1], [x, h]], 1.25, 0.8, 0xaa4b36);
    b.ell(x + 1, h, 2.5, 1.15, oro);
  }
  b.at(bajo ? q : 0, y, sube ? -0.21 : baja ? 0.2 : 0, bajo ? 1.17 : 1, bajo ? 0.68 : 1);
  const c = [0x72352c, 0xb25e32, 0xd9914e, 0xffc77c];
  b.ell(0, -1, 6, 2, c); b.poly([[-7, -14], [7, -14], [6, 0], [-6, 0]], c);
  b.line(-5, -12, -4, -3, 0xffcb77); b.line(5, -12, 5, -3, 0x9d5735);
  b.ell(0, -14, 7.6, 3.3, 0x762e32); b.ell(0, -15, 7.3, 2.6, [0xbc6c42, 0xf3ac64, 0xffdea1]);
  b.ell(-1, -15, 2.7, 1.3, 0x983a32); b.line(-3, -15, 0, -16, 0x743841);
  for (const [x, h] of [[-5, -10], [-3, -3], [4, -11], [2, -2], [-5, -4], [4, -4], [0, -11]]) b.px(x, h, 0x7c422f);
  for (const d of [-1, 1]) {
    b.ell(1 + d * 2.6, -8, 1.25, bajo ? 1 : 2.4, tinta); b.px(d * 2.6 + 1, -9, luz);
    if (bajo) b.line(1 + d * 4, -11, 1 + d, -9, tinta);
  }
  b.ell(1, -4, sube ? 1.6 : 1, sube ? 1.6 : 0.7, tinta);
};

function alas(b: Buf, i: number, x: number, y: number, pliega: boolean) {
  for (const j of [1, 0]) {
    const a = (pliega ? 0.12 : [0.32, 1.12, 0.65, -0.08][i]) + j * 0.55;
    const cx = x - Math.cos(a) * 5.8, cy = y - Math.sin(a) * 5.8;
    b.ell(cx, cy, 6, 2.55, j ? [0x50638c, 0x899cc4, 0xb3e0e4] : [0x6a91af, 0xaedce2, 0xf4fffa], a);
    b.line(x, y, cx - 1, cy, 0x7ba9c5);
  }
}
export const mosca: Pinta = (b, s, i, q) => {
  const cae = s === 'ataque', carga = s === 'aviso';
  b.at(carga ? q : 0, -6, carga ? -0.36 : 0, cae ? 1.1 : 1, carga ? 1.15 : 1);
  for (const d of [-1, 1]) b.curve([[1, 1], [3 * d, 4], [4 * d + q - 2, 6]], 0.85, 0.6, 0x88659a);
  b.ell(-3, 0, 5, 4, [0x221a37, 0x403667, 0x62639c, 0x9a93d0], -0.25);
  b.line(-5, -2, -4, 2, 0x292340); b.px(-6, 0, 0xc4c2e7);
  alas(b, i, -1, -2, cae);
  b.ell(3, -1, 5, 5, 0x241a37);
  for (const j of [1, 0]) {
    const x = j ? 6 : 1, y = j ? -2 : -1;
    b.ell(x, y, j ? 2.5 : 3.6, 4, [0x731a44, 0xc32257, 0xee4564, 0xff8883]);
    b.ell(x + 1, y, 1.55, 2.4, tinta); b.line(x - 1, y - 2, x, y - 2, luz); b.px(x + 1, y - 1, luz);
    if (carga || cae) b.line(x - 2, y - 3, x + 2, y - 1, tinta);
  }
  b.line(5, 2, 7, 4, 0xba8d9a);
  if (carga) b.ell(7, 4, 1.6, 1.6, luz);
};

export const avispa: Pinta = (b, s, i, q) => {
  const lanza = s === 'ataque' || s === 'aviso' || s === 'aturdido', clava = s === 'aturdido';
  b.at(s === 'aviso' ? q : 0, -6, clava ? q * 0.12 : 0, 1, 1, 9, 0);
  const x = lanza ? 4 : -5, y = lanza ? 0 : 1, d = lanza ? 1 : -1;
  b.cap(x + d * 4, y, x + d * 12, y + (lanza ? 0 : 4), 2, 0.55, acero);
  b.ell(x, y, 7.5, 5.4, [0x883228, 0xc66a20, 0xffaf20, 0xffdf4d, luz]);
  for (const j of [-1, 1]) b.cap(x + j * 2 - 1, y - 4, x + j * 2 + 1, y + 4, 1.35, 1.5, [tinta, 0x392338, 0x5a3b44]);
  b.line(x - 3, y - 4, x - 1, y - 4, luz);
  for (const j of [-1, 1]) b.curve([[-2, 0], [3 * j, 5], [4 * j + q - 1, lanza ? 5 : 7]], 1, 0.7, 0x965541);
  const h = lanza ? -6 : 5;
  alas(b, i, h - 1, -3, s === 'ataque');
  b.ell(h, -1, 5.3, 5.3, [0x24182d, 0x492c41, 0x89504c, 0xe6994b]);
  b.curve([[h + 1, -5], [h + 3, -9], [h + 6, -9 + q]], 0.85, 0.55, 0xd29052);
  b.px(h + 6, -9 + q, luz); ojo(b, h + 2, -2, s);
  b.line(h, 2, h + 3, 2, tinta); b.px(h + 2, 3, luz);
};

export const aranita: Pinta = (b, s, i, q) => {
  const cae = s === 'ataque', carga = s === 'aviso', descansa = s === 'reposo';
  const violeta = [0x281931, 0x4a2955, 0x7d488a, 0xad7ac2, 0xe8abdc];
  b.at(0, descansa ? -5 : -8, 0, cae ? 0.88 : 1, descansa ? 0.7 : 1);
  for (const d of [-1, 1]) for (let j = 0; j < 4; j++) {
    const w = ola[(i + j) & 3], x = d * (8 + j), y = -10 + j * 4 + w;
    b.curve([[d * 3, -2 + j], [x, y], [x + 2 * d, y + (cae ? -4 : carga ? 2 : 5)]], 1.25, 0.65, violeta);
    b.px(x, y, 0xf5b5be);
  }
  b.ell(0, -3, 6.6, 6.7, violeta);
  b.poly([[-3, -8], [3, -8], [0, -4]], 0xff685b); b.px(0, -7, luz);
  b.ell(0, 2, 6, 5, [0x20172e, 0x3b2448, 0x583867]);
  for (const d of [-1, 1]) {
    b.ell(d * 4, -1, 1.25, 1.25, 0xff754d);
    b.ell(d * 2, 2, 1.65, carga ? 2.35 : 1.7, carga ? 0xff5746 : 0xffbd60);
    b.px(d * 2, 3, tinta); b.px(d * 2, 1, luz);
    b.cap(d * 3, 5, d * 2, cae ? 10 : 7, 1.15, 0.55, acero);
  }
};

export const ratero: Pinta = (b, s, i, q) => {
  const tira = s === 'ataque', carga = s === 'aviso', mal = s === 'aturdido', abierto = mal || s === 'reposo';
  const pelo = [0x272235, 0x494052, 0x806b77, 0xb19a97], rosa = [0x8a4052, 0xd77276, 0xffb999], tela = [0x261e4c, 0x373375, 0x5159b0, 0x85a0ef];
  const x = tira ? 4 : carga ? -3 : 0, y = mal ? 5 : tira || carga ? 2 : Math.abs(q);
  b.curve([[-4, -7], [-10, -3], [-16, -4 + q], [-20, -10 + q * 2]], 1.3, 0.55, rosa);
  for (const d of [-1, 1]) {
    const p = (tira ? 9 : carga ? 6 : 4 + q * 2) * d;
    b.cap(d * 3, -7, p, -2, 2.2, 1.4, pelo); b.ell(p + 1, -1.5, 3, 1.45, rosa);
  }
  b.at(x, y);
  b.poly([[-4, -17], [1, -13], [-6, -5], [-13, -7 + q]], tela);
  b.ell(0, -11, 5.8, 7.4, pelo); b.ell(2, -10, 3.6, 5, [0x886c74, 0xd3b69c]);
  b.cap(-5, -7, 4, -7, 1.2, 1.2, 0x65312c); b.ell(1, -7, 1.4, 1.4, oro);
  b.ell(0, -19, 6.6, 5.6, pelo); b.poly([[3, -23], [12, -19], [10, -17], [1, -14]], pelo);
  b.ell(11, -19, 1.6, 1.5, rosa); b.line(7, -17, 13, -16, 0xddb8a0); b.px(8, -16, luz);
  b.ell(-1, -24, 7.4, 3.5, tela); b.cap(-5, -23, 7, -23, 1, 0.8, 0xe09b3f); b.ell(1, -25, 1.3, 1.4, oro);
  b.ell(-5, -22, 3.8, 4.1, pelo); b.ell(-5, -22, 2.6, 2.9, rosa);
  ojo(b, 4, -20, s); b.line(1, -22, 6, -21, tinta);
  // Tenedor de postre de tres dientes.
  const hx = tira ? 12 : carga ? -1 : abierto ? 5 : 9, hy = abierto ? -8 : -11;
  b.at(); b.cap(x + 1, -13 + y, hx, hy, 1.8, 1.6, pelo);
  b.at(hx, hy, abierto ? 0.36 : carga || tira ? 0 : -0.74);
  b.cap(-5, 0, 12, 0, 1.1, 0.9, acero); b.line(12, -2, 12, 2, acero[2]);
  for (const j of [-2, 0, 2]) b.line(12, j, 19, j, acero[3]);
  b.ell(0, 0, 2, 2, rosa);
  // Tapa acanalada con una frutilla de la etiqueta.
  b.at(tira ? -5 : abierto ? -6 : 8, abierto ? -5 : tira ? -10 : -8, abierto ? -0.94 : 0.1, 1, 0.9);
  b.ell(-2, 0, 5.5, 8.7, acero);
  for (let j = -6; j <= 6; j += 2) b.line(-6 + Math.abs(j) * 0.25, j, -3, j, 0x363654);
  b.ell(0, 0, 5.7, 8.7, oro); b.ell(0, 0, 4.6, 7.4, [0x672439, 0xb02d3e, 0xe65649]);
  b.ell(0, 0, 3.6, 5.1, [0xd17f50, 0xffdd98, luz]);
  b.ell(0, 1, 2.2, 2.6, [0x9d253b, 0xed434a]); b.line(-1, -1, 1, -2, 0x387759); b.px(-1, 0, luz);
};

export const tizon: Pinta = (b, s, i, q) => {
  const carga = s === 'sopla', bajo = s === 'aviso', salta = s === 'salto';
  const fuego = [0x9e1c36, 0xe53723, 0xff781f, 0xffc331, 0xffec89];
  b.at(bajo ? q : 0, -1, 0, bajo || carga ? 1.15 : 1, bajo ? 0.72 : salta ? 1.18 : 1);
  for (const j of [-1, 0, 1]) {
    const x = j * 5, y = -18 + Math.abs(x) + 2 * ola[(i + j + 1) & 3] - (carga ? 4 : 0);
    b.curve([[x, -7], [x - 1 - q, y + 5], [x + 1 + q, y]], 3.2, 0.55, fuego);
    b.cap(x, -7, x - 1, y + 5, 2.4, 0.65, 0xffbd35);
  }
  b.ell(0, -6, 7.5, 6.8, fuego);
  b.ell(0, -5, 6.7, 5.5, [0x2a1932, 0x4c1d32, 0x832438, 0xc53822]);
  for (const d of [-1, 1]) {
    b.ell(d * 3, -6, 1.4, bajo ? 1 : 2.2, 0xffb130); b.line(d * 3, -7, d * 3, -6, 0xfffcbb);
    b.line(d * 6, -5, d * 5, -3, 0xff5630);
    b.ell(d * 4, salta ? -2 : 0, 2.2, 1.3, fuego);
  }
  b.ell(0, -3, carga || s === 'caida' ? 2.4 : 1, carga ? 2.3 : 1, carga ? luz : tinta);
};
