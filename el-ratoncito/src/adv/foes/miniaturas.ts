// Miniaturas de los pisos altos. Las poses miran a la derecha y apoyan en (0, 0).
import { Buf, type Ctx } from '../../px';
import type { Foe } from '../field';

const tinta = 0x150d1e, luz = 0xfff8db;
const oro = [0x67302a, 0xb36629, 0xeda443, 0xffdc77, 0xfff2b0];
const plata = [0x2c2747, 0x53567d, 0x899bc2, 0xcfe7ef, 0xffffff];
const rojo = [0x551431, 0xad203f, 0xec4156, 0xff8170];
const azul = [0x191635, 0x2e345c, 0x485786, 0x8e9ed0];
const pulso = [0, 1, 0, -1];
type Pose = (b: Buf, s: string, i: number, a: number) => void;

const alfiler: Pose = (b, s, i) => {
  const aviso = s === 'apunta', va = s === 'estoca', aire = s === 'salta';
  const x = aviso ? -3 : va ? 4 : aire ? 1 : 0, y = aviso ? 3 : va ? 2 : aire ? -1 : s === 'descanso' ? 3 + pulso[i] : pulso[i];
  for (const d of [-1, 1]) {
    const pie = d * (va ? 7 : aire ? 5 : 3), alto = aire && d < 0 ? -4 : -1;
    b.cap(x, y - 8, pie, alto, 1.2, 0.9, plata); b.ell(pie + 1, alto, 2.3, 1.2, azul);
  }
  b.poly([[x - 3, y - 15], [x + 3, y - 14], [x + 4, y - 7], [x - 5, y - 6]], azul);
  b.line(x - 4, y - 7, x + 3, y - 8, oro[2]);
  b.ell(x, y - 18, 6.5, aviso ? 5.5 : 6.3, rojo);
  b.ell(x - 2, y - 21, 2, 1, luz, -0.55);
  b.cap(x, y - 17, x + 5, y - 18, 2, 1.6, tinta);
  for (const j of [1, 4]) b.line(x + j, y - 18, x + j, y - 17, aviso ? 0xffbb4a : luz);
  b.cap(x - 4, y - 12, x + 3, y - 12, 1.5, 1.1, oro);
  // El contrapeso de la lanza es otro alfiler.
  const mano = aviso ? -1 : va ? 12 : 4, punta = aviso ? 15 : va ? 33 : 21, h = aviso || va ? -9 : s === 'descanso' ? -3 : -11 + y;
  b.line(mano - 9, -8, punta - 4, h + 1, 0x6e7498); b.line(mano - 9, -9, punta, h, 0xf1fbff);
  b.ell(mano - 9, -9, 2.4, 2.4, rojo); b.ell(mano + 2, -9, 1, 3, oro);
  b.cap(x - 2, y - 11, mano, -9, 1.6, 1.8, plata); b.ell(mano, -9, 1.7, 1.9, oro);
  if (va) { b.line(-14, -12, -5, -12, 0x92b9e0); b.line(-10, -6, -3, -6, 0xeeeaff); }
};

const boton: Pose = (b, s, i) => {
  const mar = [0x142947, 0x205577, 0x2697a8, 0x67dbca, 0xd3fff0], k = s === 'rebote' ? 0.88 : s === 'tiembla' ? 1 + pulso[i] * 0.06 : 1;
  const a = i * Math.PI / 16;
  b.at(0, 0, 0, 1 / k, k);
  b.ell(-1, -13, 12, 13, [0x191f3a, 0x293360, 0x487088, 0x8ad2da]); b.ell(1, -13, 12, 13, mar);
  b.ell(1, -13, 9.6, 10.1, [0x8cedd7, 0x309aab, 0x1b516c, 0x142947]);
  b.ell(1, -13, 8.4, 9, [0x183859, 0x206384, 0x289dad, 0x5fd5c4]);
  for (let j = 0; j < 4; j++) {
    const t = a + j * 1.5708 + 0.7854, x = Math.cos(t), y = Math.sin(t);
    b.ell(1 + 4.5 * x, -12 + y * 5, 2.2, 2.3, mar[3]); b.ell(1 + x * 4.5, -13 + y * 5, 2.1, 2.2, tinta);
    b.ell(1 + x * 10.6, -13 + y * 11.6, 1, 1, j ? oro[3] : 0xff6d66);
  }
  b.line(-7, -21, -4, -23, 0xffffff); b.px(-8, -19, 0xffffff);
};

const murcielago: Pose = (b, s, i) => {
  const sueno = s === 'duerme', abre = s === 'abre', va = s === 'picada', a = pulso[i];
  const piel = [0x221535, 0x402355, 0x67478a, 0xa888c6], ala = [0x291433, 0x522047, 0x863358, 0xdb6472];
  if (sueno || abre) for (const d of [-1, 1]) b.cap(d * 2, -15, d * 2, -10, 0.7, 1.2, oro);
  const y = sueno ? -6 : abre ? -4 : -8 + a;
  b.ell(0, y - (sueno ? 3 : -2), 4, 5, piel);
  for (const d of [-1, 1]) {
    if (sueno) b.ell(4 * d, -8, 2.6, 6 + a * 0.6, piel, -d * 0.28);
    else {
      const h = abre ? -7 + a * 2 : -9 + a * 8, w = abre ? 12 : 15;
      b.poly([[d * 2, -8], [d * 9, h - 4], [d * w, h - 1], [d * (w + 1), h + 5], [d * 12, h + 3], [d * 9, h + 7], [d * 7, h + 4], [d * 3, -3]], ala);
      b.line(d * 3, -8, d * 9, h - 4, piel[3]); b.line(d * 9, h - 4, d * w, h - 1, piel[2]); b.line(d * 9, h - 3, d * 9, h + 5, piel[1]);
    }
    const oreja = sueno ? y + 6 : y - 8;
    b.poly([[d, y], [d * 6, oreja], [d * 5, y]], piel);
    b.line(d * 5, oreja + (sueno ? -2 : 2), d * 4, y, 0xef8497);
  }
  b.ell(0, y, 5.4, 4.3, piel); b.ell(0, y + 2, 2.6, 1.7, 0xc794af);
  for (const d of [-1, 1]) {
    if (sueno) b.line(d, y, d * 3, y - 1, tinta);
    else { b.ell(d * 2.4, y - 1, 1.4, abre ? 1.8 : 1.2, 0xffc355); b.px(d * 2, y - 1, luz); }
    if (va || abre) b.line(d, y + 3, d, y + 4, luz);
  }
  b.px(0, y + 1, tinta);
};

function pelusa(chica: boolean): Pose {
  return (b, s, i) => {
    const k = chica ? 0.62 : 1, agacha = s === 'agacha', salta = s === 'salta', a = pulso[i];
    const esc = agacha ? 0.7 + a * 0.04 : salta ? 1.08 : 1 + a * 0.06;
    const lana = [0x403045, 0x716082, 0xa697b2, 0xd8c7c9, 0xffedd6];
    b.at(0, 0, 0, k / esc, k * esc);
    b.ell(0, -10, 10, 9.8, lana);
    for (let j = 0; j < 11; j++) {
      const q = j * 0.571 + i * 0.14, x = Math.cos(q), y = Math.sin(q);
      b.ell(x * 8, y * 7 - 10, 3.7, 3.1, lana);
      if (j % 2) b.line(x * 10, y * 9 - 10, x * 14 + a, y * 11 - 10, lana[2]);
    }
    b.ell(1, -10, 8.2, 7.6, lana); b.ell(2, -10, 6.8, 5.2, 0x49394e);
    for (const d of [-1, 1]) {
      const x = 2 + d * 3.2;
      b.ell(x, -10, 2.6, agacha ? 1.2 : 3.4, luz); b.ell(x + 1, -10, 1.2, agacha ? 1 : 2, tinta);
    }
    if (salta) b.ell(3, -5, 1.3, 1.6, tinta);
    b.curve([[-5, -16], [-7, -21], [-4, -23], [-2, -21], [-4, -20]], 0.8, 0.65, 0xe5d6c9);
  };
}

const jabon: Pose = (b, s, i) => {
  const a = pulso[i], y = s === 'suelta' ? 2 : a, menta = [0x215268, 0x388f89, 0x69cc92, 0xb9ed9e, 0xf0ffc0];
  b.ell(0, -3, 13 + a, 3, [0x32788c, 0x60d8bd, 0xddffec]);
  b.cap(-11 - a, -4, 3, -8 + y, 1.7, 6, menta); b.ell(6, -9 + y, 5.6, 5.3, menta);
  for (const d of [-1, 1]) {
    const x = 7 + d * 3;
    b.line(x, y - 10, x + a, y - 15, 0x89d894); b.ell(x + a, y - 15, 2.5, 2.7, luz);
    b.ell(x + a + 1, y - 15, 1.3, 1.6, tinta);
  }
  b.line(7, y - 7, 9, y - 7, tinta); b.px(6, y - 8, tinta);
  for (const [x, h, r] of [[-9, -8, 3], [-5, -11, 4], [0, -10, 3], [-7, -15, s === 'sopla' ? i + 3 : 1.7]]) {
    b.ell(x, h, r, r, [0x418594, 0x7adab4, 0xe6fff4]); b.ell(x, h, r - 1, r - 1, menta[1]); b.px(x - r * 0.5, h - r * 0.5, 0xffffff);
  }
};

const patito: Pose = (b, s, i) => {
  const sol = [0xa74d20, 0xe28d15, 0xffcb25, 0xffeb57, 0xfff7ae], pico = [0xa62d21, 0xe9521e, 0xff9935];
  const va = s === 'chorro', k = s === 'infla' ? i + 1 : 0, a = pulso[i], y = (va ? 1 : -k + a * 0.5) - 15;
  b.poly([[-5, -3], [-11, -5], [-14, -12 + a], [-6, -9], [0, -8]], sol);
  b.ell(-1, -7 - k * 0.5, 11 + k * 0.55, 7 + k * 0.6, sol);
  b.ell(-4, -7 - k, 5.8, 3.6, sol, 0.3 + k * 0.1);
  b.ell(4, y, 7.2 + k * 0.32, 6.8 + k * 0.36, sol);
  b.line(0, y - 4, 3, y - 5, luz);
  b.ell(6, y - 1, 1.8, va ? 1 : 2.1, tinta); b.px(6, y - 2, 0xffffff); b.line(3, y + 2, 5, y + 2, 0xff9b40);
  b.ell(11, y + (va ? 3 : 2), 3.5, 1.3, pico); b.ell(12, y + (va ? -1 : 1), 4.1, 1.6, pico, -0.13);
  b.px(12, y, 0xb33620);
};

const polillita: Pose = (b, s, i) => {
  const a = pulso[i], carga = s === 'carga', va = s === 'polvo';
  const fuego = [0x631534, 0xad2b43, 0xf37040, 0xffbe58, 0xffefaa], piel = [0x855064, 0xd59682, 0xffedd0];
  for (const d of [-1, 1]) {
    const x = d * (carga ? 6 : 10 + a), y = va ? -9 : -12 + (carga ? a : a * 6);
    b.ell(x * 0.8, -4, 4.7, 4.4, rojo, d * 0.5);
    b.ell(x, y, 5.6, 7.4, fuego, d * 0.78);
    b.line(d * 4, -9, x, y + 5, 0x97223c);
    b.ell(x + d, y, 3.4, 3.4, 0x5c1932); b.ell(x + d, y, 1.8, 1.8, carga ? 0xffffff : 0xffce64);
    for (let j = 0; j < 3; j++) b.px(x + (j + 2) * d, y - 5 + j, luz);
    b.curve([[d, -12], [d * 3, -17], [d * 6, -18 + a]], 0.8, 0.65, piel[2]);
    if (carga) { b.px(d * 12, -6 + i, luz); b.px(d * 9, -19 + i, 0xffbf65); b.px(d * 5, -1 - i, luz); }
  }
  b.ell(0, -6, 3, 5.5, rojo); b.line(-2, -4, 2, -4, oro[3]);
  b.ell(0, -9, 5, 3.4, piel); b.ell(0, -12, 4.4, 4.1, piel);
  for (const d of [-1, 1]) { b.ell(d * 2, -12, 1.25, 1.7, 0x561031); b.px(d * 2, -13, 0xff8941); }
};

const soldadito: Pose = (b, s, i) => {
  const marcha = s === 'idle', a = pulso[i], retro = s === 'tiro' ? i - 3 : 0;
  const y = marcha ? -Math.abs(a) : 5;
  for (const d of [-1, 1]) {
    const pie = marcha ? d * 2 + a * d * 3 : d * 5, h = marcha && (d > 0 ? i === 0 : i === 2) ? -4 : -1;
    b.curve([[d * 2, y - 9], [marcha ? pie : d * 5 + 2, marcha ? -5 : d > 0 ? -5 : -2], [pie, h]], 1.9, 1.2, azul);
    b.ell(pie + 1, h, 2.5, 1.3, tinta); b.line(pie, h - 1, pie + 1, h - 1, plata[2]);
  }
  b.at(retro, y);
  b.cap(0, -9, 0, -14, 4.4, 4.8, rojo); b.line(-4, -9, 4, -9, oro[3]);
  b.line(-2, -16, 4, -10, luz); b.line(4, -16, -2, -10, luz);
  b.ell(1, -19, 5.2, 4.9, [0x99504a, 0xeaa375, 0xffd593]); b.ell(6, -18, 1.6, 1.3, 0xe0795d);
  b.ell(3, -19, 1, 1.5, tinta); b.ell(4, -16.5, 2.4, 0.9, 0x4c2020);
  b.poly([[-5, -21], [-6, -28], [5, -28], [5, -20]], azul); b.ell(0, -28, 5.8, 1.5, azul);
  b.line(-5, -22, 5, -22, oro[2]); b.ell(2, -25, 1.7, 2, oro); b.ell(3, -21, 4.8, 1, tinta);
  b.ell(-3, -15, 2.7, 1.5, oro);
  const x = marcha ? 12 : 16, h = marcha ? -23 : -14;
  b.cap(marcha ? 4 : -3, -11, x, h, 1.7, 1.1, plata); b.ell(x, h, 1.2, 1.9, plata);
  b.cap(marcha ? 1 : -5, -10, marcha ? 7 : 3, marcha ? -16 : -14, 1.7, 1.2, [0x5c2c27, 0xb86d3e]);
  b.cap(-4, -14, 1, -12, 1.8, 1.5, rojo); b.ell(2, -13, 1.9, 1.9, plata);
  if (!marcha) b.ell(8, -13, 1.7, 1.6, plata);
};

const cuerdita: Pose = (b, s, i) => {
  const a = pulso[i], corre = s === 'corre', llave = s === 'llave', y = corre ? a : llave ? 0 : 2;
  const lata = [0x343052, 0x62638b, 0x939cc4, 0xd2e4ea], w = llave ? [4, 2, 0, 2][i] : 3;
  b.curve([[-8, -5], [-13, -5], [-16, -8 + a], [-14, -11 + a]], 1, 0.6, 0xd87364);
  b.at(0, y);
  b.cap(-4, -11, -4, -20, 1.4, 1.2, oro);
  for (const d of [-1, 1]) {
    b.ell(-4 + d * w, -20, w * 0.75 + 1, 3.5, oro);
    if (w > 1) b.ell(-4 + d * w, -20, w * 0.48, 1.7, tinta);
  }
  b.ell(-2, -8, 9.4, 6.3, lata); b.poly([[3, -13], [13, -7], [6, -4], [-2, -5]], lata);
  b.ell(1, -14, 4.2, 4.2, lata); b.ell(1, -14, 2.8, 2.8, rojo);
  b.ell(12, -7, 1.8, 1.6, rojo); b.line(-9, -7, 2, -7, azul[1]);
  if (corre || llave) { b.ell(6, -10, 1.6, 1.7, tinta); b.px(6, -10, 0xff593d); } else b.line(5, -10, 7, -9, tinta);
  b.at();
  for (const x of [-6, 5]) { b.ell(x, -3, 3.2, 3.2, tinta); b.ell(x, -3, 2.2, 2.2, rojo); b.px(x + (corre ? a : 0), -3, oro[3]); }
  if (corre) { b.line(-17, -4, -12, -4, oro[2]); b.line(-20, -9, -17, -9, oro[3]); }
  if (llave) b.line(-11 + a, -22, -13 + a, -24, luz);
};

const noche = [0x0e0922, 0x211343, 0x3a2370, 0x7860bd];
const sombra: Pose = (b, s, i) => {
  const a = pulso[i], va = s === 'solida', h = va ? -13 + a : -15 + a;
  for (let j = -2; j <= 2; j++) {
    const x = j * 3.5, y = -1 - (j + 2 + i) % 4;
    b.curve([[x, h], [x - 1, -7], [x + (va ? -8 : a * 2), y], [x + (va ? -13 : a * 3), y - 2]], 3, 0.5, noche);
  }
  b.ell(0, h, 9.6, va ? 8.8 : 10, noche); b.ell(2, h + 1, 7.8, 7.3, 0x100a23);
  b.cap(-6, h - 6, -2, h - 9, 0.8, 1, 0xa58af2);
  for (const d of [-1, 1]) {
    const x = 2 + d * 3.4;
    b.ell(x, h, 1.8, va ? 2.6 : 3.9, 0xffffff, va ? d * 0.5 : 0);
    b.ell(d * 10 - i, -4 - (i * 3 + d * 2 + 5) % 9, 1, 1.4, 0x825ac1);
    if (!va) b.line(d * 11, h - 4 + a, d * 14, h - 7 + a, 0xe8d4ff);
  }
};

const engranaje: Pose = (b, s, i) => {
  const pausa = s === 'pausa', a = pausa ? pulso[i] * 0.09 : i * Math.PI / 32;
  for (let j = 0; j < 8; j++) {
    const t = a + j * Math.PI / 4;
    b.at(0, -8, t); b.poly([[-2, -6], [-1.4, -11], [1.4, -11], [2, -6]], oro);
    b.line(-1, -11, 1, -11, oro[4]);
  }
  b.at(0, -8); b.ell(0, 0, 7.9, 7.9, oro); b.ell(0, 0, 6.4, 6.4, 0x773725);
  for (let j = 0; j < 4; j++) { const t = a + j * Math.PI / 2; b.ell(Math.sin(t) * 7, Math.cos(t) * 7, 1, 1, luz); }
  b.ell(0, 0, 5.8, 5.8, tinta); b.ell(0, 0, 4.4, pausa ? 2.6 : 4.4, pausa ? 0xff8452 : 0xffe5a0);
  b.ell(Math.sin(a * 4) * 1.7, -Math.cos(a * 4), 2, 3, tinta); b.px(0, -2, 0xffffff);
};

const ojo: Pose = (b, s, i, a) => {
  const dx = Math.cos(a * Math.PI / 8), dy = Math.sin(a * Math.PI / 8), q = pulso[i];
  const rojoVivo = s === 'rojo', cierra = s === 'disparo', h = cierra ? 2.6 : 7.8 + q * 0.45;
  b.at(0, -8);
  for (const d of [-1, 1]) {
    for (let j = -1; j < 2; j++) b.curve([[6 * d, j * 4], [d * 11, j * 5 + q], [d * (14 - Math.abs(j) * 2), j * 8 - q]], 2, 0.5, noche);
    b.cap(3 * d, -5, d * 7, -12 + q, 2.4, 0.6, noche);
  }
  b.ell(0, 0, 11, h + 2.7, noche);
  b.ell(0, 0, 9.2, h, rojoVivo ? rojo : [0x836593, 0xd0b2cd, 0xffeddb, 0xfffbe9]);
  if (cierra) { b.line(-8, 0, 8, 0, tinta); return; }
  const x = 4 * dx, y = 3 * dy;
  b.ell(x, y, 5, 5.6, rojoVivo ? 0x850f31 : 0x341939);
  b.ell(x, y, 4.2, 4.8, rojoVivo ? [0xe62731, 0xff7c45, 0xffeb89] : [0x312250, 0x6242ae, 0xc785ff]);
  b.ell(x, y, rojoVivo ? 1 : 2.4, 4, tinta); b.ell(x - 1, y - 2, 1.3, 1.3, 0xffffff); b.px(x + 2, y + 2, luz);
};

const poses = { alfiler, boton, murcielago, pelusa: pelusa(false), pelusita: pelusa(true), jabon, patito, polillita, soldadito, cuerdita, sombra, engranaje, ojo };
const memo = new Map<string, Buf>();
export function pinta(g: Ctx, e: Foe, cual: keyof typeof poses, estado: string, i: number, espejo = e.face < 0, ang = 0) {
  const flash = e.flash > 3, id = [cual, estado, i, ang, +flash].join('/');
  let b = memo.get(id);
  if (!b) {
    b = new Buf(cual === 'alfiler' ? 60 : 46, 40, 23, 33);
    poses[cual](b, estado, i, ang); b.outline(tinta); if (flash) b.tint(0xffffff);
    memo.set(id, b.bake());
  }
  const x = Math.round(e.x), y = Math.round(e.y);
  if (espejo) { g.save(); g.translate(x, y); g.scale(-1, 1); g.drawImage(b.cv, -b.ox - 1, -b.oy); g.restore(); }
  else g.drawImage(b.cv, x - b.ox, y - b.oy);
}
