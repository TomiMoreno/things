// Los cuadros de Clara puertas adentro, el sueño en la caja de fósforos y La Noche sentada.
import { text, type Buf, type Ramp } from '../../px';
import { boards, ease, frame, gold, ink, layer, light, motes, put, ramp, random, round, sin, cos, spark, sprite, windowPane, PI } from './paint';
import { clara, mouse, skin, torso } from './cast';

const wood = [0x1b132c, 0x382038, 0x572938, 0x844143, 0xba6750], calido = [0x3a1c34, 0x6a3040, 0x9c4c48, 0xcc7a50, 0xf0aa66], rojo = [0x7c1834, 0xb8283f, 0xe2434c, 0xff7a68];
const cuerpo = (k: number, day: boolean) => sprite('torso' + k + day, round(90 * k), round(130 * k), round(45 * k), 0, b => { b.at(0, 0, 0, k, k); torso(b, day); b.at(); }, true);
function mano(b: Buf, x: number, y: number, d: number, k = 1) { b.at(x, y, 0, d * k, k); b.ell(0, 0, 8, 6, skin); for (let i = 0; i < 3; i++) b.cap(4, -3 + i * 3, 11, -2 + i * 3, 2, 1.7, skin); b.cap(2, -5, 9, -8, 2.2, 1.7, skin); b.at(); }
function carretel(b: Buf, x: number, y: number, c: Ramp) { b.rect(x - 14, y - 4, 28, 4, calido); b.rect(x - 11, y - 20, 22, 16, c); for (let i = 0; i < 5; i++) b.line(x - 11, y - 18 + i * 3, x + 10, y - 17 + i * 3, c[0]); b.rect(x - 14, y - 24, 28, 4, calido); }

export const costura = frame((g, t) => {
  put(g, layer('taller', b => {
    b.rect(0, 0, 384, 216, ramp(0x4a2a4c, 0x281634)); for (let x = 8; x < 384; x += 26) for (let y = 8 + (x % 4) * 5; y < 130; y += 26) { b.ell(x, y, 2.4, 2.4, 0x5c3656); b.ell(x + 4, y + 3, 1.3, 1.3, 0x5c3656); }
    windowPane(b, 22, 8, 74, 92, false); b.rect(292, 62, 92, 6, wood); for (const [x, c] of [[304, 0x3c7c8c], [326, 0xb88a3c], [350, 0x8c4464]]) { b.rect(x, 44, 14, 18, [c, c]); b.rect(x - 2, 41, 18, 4, calido); b.rect(x - 2, 59, 18, 3, calido); }
  }));
  clara(g, t, 176, 72 + sin(t / 47), 0.92, 'smile', 0.06); put(g, cuerpo(0.92, false), 174, 72); clara(g, t, 176, 72 + sin(t / 47), 0.92, 'smile', 0.06);
  put(g, layer('mesa', b => {
    b.rect(0, 142, 384, 74, calido); b.rect(0, 142, 384, 2, 0xffd08c); const R = random(9); for (let i = 0; i < 60; i++) b.rect(R(384), 147 + R(50), 8 + R(40), 1, calido[1 + Math.floor(R(3))]);
    b.rect(61, 138, 34, 5, gold); b.cap(78, 138, 76, 74, 2.4, 2, gold); b.poly([[56, 76], [66, 48], [90, 48], [100, 76]], [0xfff0b0, 0xffc060, 0xd87838]); b.rect(55, 75, 46, 3, 0xfff4c8); carretel(b, 278, 150, [0x2c4a7a, 0x4a7ab0, 0x8ab8e0]); for (const [x, y, c] of [[240, 156, 0xe2605c], [252, 161, 0x7ac0e8], [120, 158, 0xffd070], [318, 158, 0x9ad05c]]) { b.ell(x, y, 5, 2.6, [c, c]); b.px(x - 1, y, ink); b.px(x + 1, y, ink); }
  }));
  const u = sin(t / 15), hx = 205 + u * 5, hy = 128 - Math.abs(u) * 9;
  put(g, sprite('capita', 70, 46, 35, 20, b => { b.poly([[-20, -6], [16, -12], [26, 12], [6, 17], [-26, 13]], rojo); b.line(-26, 13, 26, 12, 0xffb48c); b.line(-26, 14, 26, 13, 0xffb48c); for (let i = 0; i < 7; i++) b.rect(-20 + i * 6, 8, 3, 1, 0x8ab8e0); b.ell(-4, 0, 4, 4, 0x8ab8e0); b.ell(-2, -1, 3.4, 3.4, rojo[2]); }, true), 176, 136);
  put(g, sprite('izq', 40, 30, 20, 15, b => mano(b, 0, 0, 1, 0.95), true), 148, 136, 1, 1, 1, 0.1); put(g, sprite('der', 40, 30, 20, 15, b => mano(b, 0, 0, -1, 0.95), true), hx + 6, hy, 1, 1, 1, -0.2);
  g.fillStyle = '#e8f0ff'; for (let i = 0; i < 13; i++) g.fillRect(round(hx - 5 - i * 0.9), round(hy + i * 0.8), 1, 1); g.fillStyle = '#8ab8e0'; for (let i = 0; i < 20; i++) g.fillRect(round(hx - 5 + (186 - hx + 5) * i / 20), round(hy + sin(i / 20 * PI) * 9 + (142 - hy) * i / 20), 1, 1);
  mouse(g, t, 279, 126, 1.5, 'sit'); light(g, 78, 84, 150, 0xffb050, 0.5 + sin(t / 23) * 0.03); light(g, 120, 140, 130, 0xff9040, 0.22, 46); spark(g, hx - 16, hy + 10, Math.max(0, -u), '#ffffff', 3); motes(g, t, 40, 260);
});

export const dormido = frame((g, t) => {
  put(g, layer('nido', b => {
    b.rect(0, 0, 384, 216, ramp(0x2c1830, 0x4c2838)); for (const x of [18, 142, 322]) { b.rect(x, 0, 26, 216, wood); b.line(x + 9, 0, x + 13, 216, wood[1]); } const R = random(4); for (let i = 0; i < 50; i++) b.rect(R(384), R(150), 6 + R(26), 1, 0x5c3040);
    b.rect(196, 34, 62, 46, [0xfff0d0, 0xe0c8a0]); b.rect(200, 38, 54, 38, [0x4a88b8, 0xf0b070]); b.poly([[200, 76], [218, 52], [232, 66], [242, 56], [254, 76]], 0x7a4060); for (let i = 0; i < 11; i++) { b.px(196 + i * 6, 33, 0xe0c8a0); b.px(196 + i * 6, 80, 0xe0c8a0); }
    b.curve([[0, 22], [90, 44], [200, 20], [384, 34]], 0.8, 0.8, 0x2a1428); boards(b, 158, calido, 15); b.ell(190, 166, 122, 9, 0x4a2038); b.rect(304, 128, 40, 32, rojo); b.rect(300, 124, 48, 5, calido); b.rect(300, 157, 48, 5, calido);
    b.rect(318, 104, 12, 20, [0xc8b8a0, 0xfff4dc]);
  }));
  const col = [0xffc050, 0xff7068, 0x7ac0e8, 0x9ad05c]; for (let i = 0; i < 13; i++) { const x = 14 + i * 30, y = 30 + sin(i * 1.1) * 7; g.fillStyle = '#' + col[i % 4].toString(16); g.fillRect(x, round(y), 3, 4); light(g, x + 1, y + 2, 17, col[i % 4], 0.25 + 0.2 * sin(t / 30 + i * 2)); }
  const up = ease(t, 150, 30), br = sin(t / 34) * (1 - up);
  put(g, sprite('caja', 190, 90, 95, 80, b => { b.rect(-84, -58, 12, 58, calido); b.ell(-78, -60, 7, 7, gold); b.rect(74, -40, 12, 40, calido); b.ell(80, -42, 7, 7, gold); b.rect(-76, -32, 154, 30, [0xffe0a8, 0xe0a060, 0xb06848]); b.rect(-76, -24, 154, 14, rojo); for (let i = 0; i < 9; i++) b.rect(-70 + i * 17, -20, 9, 6, 0xffd070); b.rect(-76, -37, 154, 6, [0xfff8e8, 0xe8d0c0]); b.ell(-50, -41, 24, 9, [0xb8a8c0, 0xf4ecf4, 0xffffff]); }, true), 190, 160);
  if (up < 0.5) mouse(g, t, 168, 126, 2.4, 'sleep', -1.05); else mouse(g, t, 156, 128 - up * 4, 2.4, 'hero');
  put(g, sprite('manta', 150, 60, 30, 40, b => { b.poly([[-16, -18], [10, -27], [60, -24], [102, -18], [108, 4], [-20, 4]], [0x8ac0dc, 0x4a88b8, 0x2c5a8a]); for (let i = 0; i < 5; i++) b.line(-4 + i * 22, -22 + Math.abs(i - 2) * 2, -8 + i * 23, 4, 0xffe0a0); b.curve([[-16, -18], [10, -27], [60, -24], [102, -18]], 2.4, 2, 0xfff4e0); }, true), 160, 130 + br, 1, 1, 1 + br * 0.03);
  if (up < 0.1) for (let i = 0; i < 3; i++) { const u = (t / 110 + i / 3) % 1; text(g, 'z', 196 + u * 26 + sin(u * 9) * 4, 92 - u * 42, { k: 2, col: 0xbfd8ff, alpha: sin(u * PI) * 0.9 }); }
  const fl = 3 + sin(t / 5) * 0.7; g.fillStyle = '#ffb030'; g.fillRect(322, round(98 - fl), 4, round(5 + fl)); g.fillStyle = '#ffffd0'; g.fillRect(323, 99, 2, 4); light(g, 324, 98, 110, 0xff9a40, 0.42 + sin(t / 7) * 0.03); motes(g, t, 60, 280);
});

export const migas = frame((g, t) => {
  put(g, layer('alacena', b => {
    b.rect(0, 0, 384, 216, ramp(0x6a3a38, 0x3a2038)); for (let x = 0; x < 384; x += 48) { b.rect(x, 0, 1, 150, 0x4a2836); b.rect(x + 1, 0, 1, 150, 0x7c4a40); }
    b.rect(0, 34, 384, 8, calido); for (const [x, h, c] of [[16, 26, 0x6a8a4c], [42, 22, 0xa84a48], [344, 28, 0xc89038]]) { b.rect(x, 34 - h, 20, h, [c, c]); b.rect(x - 1, 32 - h, 22, 4, gold); }
  }));
  const pk = ease(t, 40, 50); clara(g, t, 284, 170 - pk * 48 + sin(t / 50), 1, t > 130 ? 'joy' : 'smile', -0.09);
  put(g, layer('frente', b => {
    b.rect(0, 148, 384, 68, calido); b.rect(0, 148, 384, 3, 0xffd89c); const R = random(3); for (let i = 0; i < 40; i++) b.rect(R(384), 155 + R(40), 10 + R(40), 1, calido[1 + Math.floor(R(3))]);
    b.poly([[22, 50], [104, 46], [112, 152], [16, 152]], [0xb8a890, 0xe8dcc4, 0xfff8e8]); b.poly([[24, 50], [36, 38], [92, 36], [104, 47]], [0xe8dcc4, 0xfffaf0]); b.line(24, 51, 104, 47, 0xa89478); b.rect(32, 82, 64, 32, [0xb8483a, 0x8a2c38]); b.bake(); text(b.cx, 'HARINA', 64, 94, { al: 'c', col: 0xfff4d8 });
    b.cx.fillStyle = '#4a2038'; b.cx.globalAlpha = 0.5; b.cx.beginPath(); b.cx.ellipse(184, 166, 72, 9, 0, 0, 7); b.cx.fill(); b.cx.globalAlpha = 1;
  }, true));
  if (pk > 0.6) for (const d of [-1, 1]) put(g, sprite('dedos' + d, 30, 20, 15, 10, b => { for (let i = 0; i < 4; i++) b.cap(-7 + i * 4.6, -2, -7 + i * 4.6, 4, 2.3, 2.3, skin); }, true), 284 + d * 36, 149);
  put(g, sprite('plato', 140, 34, 70, 20, b => { b.ell(0, 2, 64, 11, [0x7a88b0, 0xc8d4ec]); b.ell(0, 0, 64, 10, [0xd8e4f8, 0xffffff]); b.ell(0, 1, 46, 6.4, [0xb8c8e4, 0xe8f0ff]); for (let i = 0; i < 20; i++) b.ell(-30 + ((i * 17) % 62), -2 - ((i * 5) % 7) * (1 - Math.abs(-30 + ((i * 17) % 62)) / 50), 3.4, 2.6, [0xb87838, 0xf0c070]); }, true), 188, 160);
  const c = t % 26 < 13 ? 0 : 1; mouse(g, t, 168, 158 + c, 2.3, 'sit'); put(g, sprite('miga', 12, 12, 6, 6, b => b.ell(0, 0, 4, 3.4, [0xb87838, 0xffd890]), true), 184, 145 + c); if (c) { g.fillStyle = '#f0c070'; g.fillRect(190 + t % 7, 150 + t % 5, 1, 1); g.fillRect(186 + t % 9, 153, 1, 1); }
  light(g, 300, 60, 150, 0xffb060, 0.36); light(g, 190, 160, 90, 0xffc070, 0.16, 30); motes(g, t, 100, 270, '#fff0d0');
});

export const espejo = frame((g, t) => {
  const az = [0x1a3448, 0x2a5464, 0x448088, 0x78b4b0];
  put(g, layer('bano', b => {
    b.rect(0, 0, 384, 216, ramp(0x3a7480, 0x1c3a50)); for (let y = 0; y < 170; y += 20) for (let x = 0; x < 384; x += 20) { b.rect(x, y, 19, 19, (x * 3 + y * 7) % 11 < 3 ? [0x4a8a90, 0x2c5868] : [0x42808a, 0x285264]); b.rect(x + 1, y + 1, 16, 1, 0x64a4a4); }
    b.ell(212, 84, 92, 76, gold); b.ell(212, 84, 87, 71, [0x4a2c34, 0x9a5c40]); b.ell(212, 84, 83, 67, ramp(0xbfe8e0, 0x5a98a4)); b.line(160, 42, 190, 22, 0xeafcf4, 3); b.line(164, 54, 206, 24, 0xd8f4ee);
  }));
  const u = ease(t % 300, 60, 40) * (1 - ease(t % 300, 200, 40)), m = u > 0.5 ? 'try' : 'sad';
  g.save(); g.beginPath(); g.ellipse(212, 84, 83, 67, 0, 0, 7); g.clip(); put(g, cuerpo(0.95, true), 214, 78); clara(g, t, 214, 78 + sin(t / 50), 0.95, m); g.fillStyle = '#c8f4ec'; g.globalAlpha = 0.13; g.fillRect(100, 0, 240, 160); g.restore();
  put(g, layer('pileta', b => { b.rect(66, 152, 318, 64, [0xe8f8f4, 0xa8d0d0, 0x6a9ca4]); b.rect(66, 151, 318, 3, 0xffffff); b.ell(222, 166, 76, 9, az); b.rect(212, 138, 12, 18, [0xe8f0ff, 0x8a9cc0]); b.cap(218, 139, 234, 146, 4, 3.4, [0x8a9cc0, 0xe8f0ff]); b.rect(316, 122, 26, 32, [0xff9a8c, 0xc2505c]); b.line(320, 124, 320, 150, 0xffc8b8, 2); b.cap(323, 124, 314, 88, 2, 2, 0x7ac0e8); b.rect(309, 80, 8, 12, 0xffffff); b.cap(334, 124, 342, 92, 2, 2, 0xffd070); b.rect(339, 84, 8, 12, 0xffffff); }));
  mouse(g, t, 356, 152, 1.5, 'sit', 0); put(g, cuerpo(1.25, true), 64, 108); clara(g, t, 66, 112 + sin(t / 50), 1.25, 'back', 0.04);
  const d = t % 90; if (d < 26) { g.fillStyle = '#dff8ff'; g.fillRect(234, 149 + round(d * d * 0.018), 1, 3); } else if (d < 46) { g.globalAlpha = 1 - (d - 26) / 20; g.strokeStyle = '#dff8ff'; g.beginPath(); g.ellipse(234, 166, (d - 24) * 1.4, (d - 24) * 0.3, 0, 0, 7); g.stroke(); g.globalAlpha = 1; } light(g, 212, 20, 130, 0xd0fff0, 0.3); motes(g, t, 90, 240, '#eafffa', 18);
});

function pieza(b: Buf, dia: boolean) {
  b.rect(0, 0, 384, 216, dia ? ramp(0xf0b080, 0xa85c5c) : ramp(0x241a44, 0x3c2c5c)); const R = random(12); for (let i = 0; i < 46; i++) { const x = R(384), y = R(128), c = dia ? 0xffd0a0 : 0x4a3c74; b.px(x, y, c); b.rect(x - 1, y + 1, 3, 1, c); b.px(x, y + 2, c); }
  windowPane(b, 26, 2, 104, 104, dia); b.rect(0, 130, 384, 7, dia ? [0xffe8c0, 0xd89c70] : [0x6a5890, 0x3c2c5c]); boards(b, 137, dia ? [0x6a3040, 0x9c4c48, 0xcc7a50, 0xf0aa66] : [0x181030, 0x281c44, 0x3c2c5c, 0x54407a], 14);
}
function cama1(b: Buf, dia: boolean) {
  const m = dia ? calido : wood, s = dia ? [0xc89890, 0xffe8d0, 0xffffff] : [0x5c5488, 0x9c94c4, 0xd0c8e8], k = dia ? [0x2c6a80, 0x4a9cb0, 0x8ad4d8] : [0x1c2c58, 0x304880, 0x4c6ca8];
  b.rect(322, 62, 12, 110, m); b.ell(328, 60, 9, 9, gold); b.rect(122, 116, 12, 58, m); b.ell(128, 114, 8, 8, gold); b.rect(300, 74, 24, 70, m); b.rect(128, 142, 198, 24, m); b.ell(290, 120, 36, 15, s); b.rect(134, 126, 190, 20, s); b.poly([[130, 124], [180, 116], [262, 120], [272, 160], [130, 162]], k); for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { const x = 146 + i * 25, y = 132 + j * 17; b.ell(x, y, 4, 4, gold[3]); b.ell(x + 2, y - 1, 3.4, 3.4, k[1]); }
}
export const cama = frame((g, t) => {
  put(g, layer('pieza', b => { pieza(b, false); b.glow(70, 48, 130, 0x8ab0ff, 0.42); cama1(b, false); b.ell(228, 172, 110, 6, 0x181030); b.ell(44, 158, 21, 25, ink); b.rect(23, 158, 43, 26, ink); b.curve([[22, 184], [22, 150], [30, 134], [44, 131], [58, 134], [66, 150], [66, 184]], 2, 2, wood[3]); }));
  const a = sin(t / 64), bx = 96 + a * 62, by = 176; put(g, cuerpo(0.62, false), 226, 74); clara(g, t, 226, 74 + sin(t / 52), 0.62, 'sad', -0.06 + a * 0.05);
  put(g, sprite('sabana', 120, 50, 60, 20, b => { b.poly([[-54, -4], [-20, -14], [26, -12], [52, 0], [54, 24], [-56, 24]], [0x4c6ca8, 0x304880, 0x1c2c58]); b.curve([[-54, -4], [-20, -14], [26, -12], [52, 0]], 2.6, 2.6, 0xd0c8e8); }, true), 224, 130);
  const lx = 196, ly = 116; g.save(); g.globalCompositeOperation = 'lighter'; for (const [w, al] of [[30, 0.07], [22, 0.08], [13, 0.1]]) { g.globalAlpha = al; g.fillStyle = '#ffe8a0'; g.beginPath(); g.moveTo(lx, ly); g.lineTo(bx - w, by); g.lineTo(bx + w, by); g.fill(); g.beginPath(); g.ellipse(bx, by, w, w * 0.2, 0, 0, 7); g.fill(); } g.restore();
  put(g, sprite('linterna', 40, 30, 20, 15, b => { b.cap(8, -4, -3, 3, 3.4, 3.4, [0x8a2c38, 0xe2605c]); b.cap(-4, 3, -8, 6, 5, 6, [0xc89038, 0xfff0b0]); b.ell(9, -3, 5, 4.4, skin); }, true), lx + 7, ly - 4);
  const see = Math.abs(bx - 44) < 30, bl = t % 130 > 122; if (!bl) { const q = see ? 1 : 0; for (const d of [-5, 5]) { g.fillStyle = '#fff4d8'; g.fillRect(44 + d - 2, 160 + q, 4, 5 - q * 2); g.fillStyle = '#150d1e'; g.fillRect(44 + d + (see ? 1 : 0), 161 + q, 2, 3 - q); } } motes(g, t, 30, 220, '#cfe0ff', 24);
});
export const despierta = frame((g, t) => {
  const u = ease(t, 20, 160), w = t > 110; put(g, layer('pieza-dia', b => { pieza(b, true); cama1(b, true); b.ell(228, 172, 110, 6, 0x6a3040); b.poly([[40, 106], [126, 106], [250, 176], [96, 176]], 0xffdc9c); b.poly([[46, 137], [120, 137], [176, 176], [100, 176]], 0xf8c884); cama1(b, true); }));
  const y = w ? 74 - ease(t, 110, 30) * 4 : 104; if (w) { put(g, cuerpo(0.62, false), 250, y); clara(g, t, 250, y + sin(t / 52), 0.62, t > 220 ? 'smile' : 'try'); } else clara(g, t, 284, 104 + sin(t / 40), 0.62, 'asleep', 0.5);
  put(g, sprite('acolchado', 130, 54, 65, 22, b => { b.poly([[-58, 0], [-20, -14], [30, -13], [56, 0], [58, 28], [-62, 28]], [0x8ad4d8, 0x4a9cb0, 0x2c6a80]); b.curve([[-58, 0], [-20, -14], [30, -13], [56, 0]], 2.8, 2.8, 0xffffff); }, true), 242, w ? 130 : 128);
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = '#ffd880'; for (let i = 0; i < 4; i++) { g.globalAlpha = (0.05 + 0.02 * sin(t / 40 + i)) * (0.4 + u); g.beginPath(); g.moveTo(34 + i * 24, 8); g.lineTo(52 + i * 24, 8); g.lineTo(200 + i * 46, 200); g.lineTo(150 + i * 46, 200); g.fill(); } g.restore();
  light(g, 78, 50, 150, 0xffd070, 0.25 + u * 0.3); light(g, 190, 140, 150, 0xffb060, 0.1 + u * 0.16, 60); for (let i = 0; i < 3; i++) { const x = (t * 0.5 + i * 40) % 150 - 10; if (x > 34 && x < 120) { g.fillStyle = '#5a3a58'; const f = round(sin(t / 5 + i) * 2); g.fillRect(round(x), 24 + i * 7, 2, 1); g.fillRect(round(x) - 2, 24 + i * 7 - f, 2, 1); g.fillRect(round(x) + 2, 24 + i * 7 - f, 2, 1); } } motes(g, t, 60, 300, '#fff4c8', 42);
});

export const lista = frame((g, t) => {
  const k = 1 + ease(t, 0, 500) * 0.04; g.save(); g.translate(192, 100); g.scale(k, k); g.translate(-192, -100);
  put(g, layer('heladera', b => {
    b.rect(0, 0, 384, 216, ramp(0xa8c4d8, 0x5c7c9c)); b.rect(0, 0, 384, 4, 0xd8ecf4); b.rect(330, 20, 12, 120, [0xe8f4fc, 0x7c9cb8]); b.rect(333, 24, 2, 112, 0xffffff); b.glow(70, 30, 170, 0xffe8b0, 0.4);
    b.at(192, 94, -0.035); b.poly([[-77, -78], [83, -78], [83, 92], [-77, 92]], 0x4c6884); b.poly([[-82, -84], [78, -84], [78, 86], [-82, 86]], [0xfffaf0, 0xf8ecd0, 0xe8d4b0]); for (let i = 0; i < 9; i++) b.line(-74, -52 + i * 15, 70, -52 + i * 15, 0xc8d4e0); b.line(-60, -84, -60, 86, 0xf0a8a0);
    b.at(); for (const [x, y, c] of [[58, 52, 0xffd070], [64, 130, 0x7ac05c], [300, 156, 0xe2605c]]) { b.ell(x + 2, y + 3, 12, 11, 0x4c6884); b.ell(x, y, 12, 11, [c, c]); b.ell(x - 4, y - 4, 3, 2, 0xffffff); }
    b.ell(190, 14, 10, 9, [0x8a1f38, 0xe2434c, 0xff9a88]); b.ell(187, 11, 3, 2, 0xffffff); b.bake(); const c = b.cx; c.save(); c.translate(192, 94); c.rotate(-0.035); text(c, 'Mudanza', -52, -70, { k: 2, col: 0x3c4868 }); ['las cajas de la cocina', 'los libros', 'las plantas', 'avisar al cartero'].forEach((s, i) => { text(c, s, -50, -43 + i * 15, { col: 0x4c5878 }); c.fillStyle = '#4c5878'; c.fillRect(-52, -38 + i * 15, textWidth(s), 1); }); c.restore();
  }, true));
  const u = ease(t, 50, 60), v = ease(t, 120, 22), w2 = ease(t, 150, 22); g.save(); g.translate(192, 94); g.rotate(-0.035); g.beginPath(); g.rect(-60, 20, 150 * u, 50); g.clip(); text(g, 'y al Gato', -52, 38, { k: 2, col: 0xd23b4a }); g.restore(); g.save(); g.translate(192, 94); g.rotate(-0.03); g.fillStyle = '#d23b4a'; g.fillRect(-53, 58, 110 * v, 2); g.fillRect(-49, 63, 102 * w2, 2); g.restore(); g.restore();
  light(g, 60, 20, 170, 0xffe0a0, 0.16 + sin(t / 60) * 0.03); motes(g, t, 30, 320, '#ffffff', 20);
});
const textWidth = (s: string) => s.length * 6;

export const noche = frame((g, t) => {
  put(g, layer('reloj-adentro', b => {
    b.rect(0, 0, 384, 216, ramp(0x0c0a24, 0x2c1c44)); for (const [x, y, r] of [[30, 40, 48], [356, 60, 62], [318, 166, 40], [70, 150, 34]]) { for (let i = 0; i < 16; i++) { const a = i * PI / 8; b.cap(x + cos(a) * r * 0.9, y + sin(a) * r * 0.9, x + cos(a) * r * 1.12, y + sin(a) * r * 1.12, 4, 3, 0x3c2838); } b.ell(x, y, r, r, [0x2a1c30, 0x4c3038]); b.ell(x, y, r * 0.72, r * 0.72, 0x140e28); for (let i = 0; i < 3; i++) b.cap(x - cos(i * PI / 3) * r * 0.8, y - sin(i * PI / 3) * r * 0.8, x + cos(i * PI / 3) * r * 0.8, y + sin(i * PI / 3) * r * 0.8, 3, 3, 0x3c2838); b.ell(x, y, r * 0.2, r * 0.2, [0x4c3038, 0x8a5a40]); }
    b.rect(0, 156, 384, 60, [0x6a4438, 0x3c2434, 0x1c1228]); b.rect(0, 156, 384, 2, 0xc89058); b.ell(196, 164, 150, 8, 0x140e24);
  }));
  const r = round(sin(t / 56) * 2), yb = 158;
  put(g, sprite('giganta', 300, 190, 150, 168, b => {
    const c = [0x141040, 0x241c64, 0x3c3090, 0x5c50b8]; b.ell(0, -44, 92, 62, c); b.poly([[-92, -44], [-116, 2], [118, 2], [92, -44]], c); b.ell(-30, -92, 56, 50, c); b.ell(-62, -116, 46, 40, c); // espalda encorvada y cabeza caída
    b.curve([[40, -90], [84, -64], [96, -30], [64, -4]], 17, 12, c); b.curve([[-20, -74], [-52, -46], [-74, -26], [-60, -8]], 15, 11, c); b.ell(58, -6, 24, 9, c); b.ell(-62, -6, 23, 9, c);
    const R = random(21); for (let i = 0; i < 260; i++) { const x = round(-120 + R(240)), y = round(-155 + R(155)), p = (y + 168) * b.w + x + 150; if (b.d[p] >>> 24) b.px(x, y, [0xffffff, 0x9cb8ff, 0xffe0b0, 0x7c70d0][Math.floor(R(4))]); }
    for (const [x, y, q] of [[22, -60, 26], [-14, -96, 20], [54, -30, 15]]) for (let i = 0; i < 46; i++) { const a = i * 0.31, d = q * i / 46, X = round(x + cos(a) * d), Y = round(y + sin(a) * d * 0.55), p = (Y + 168) * b.w + X + 150; if (b.d[p] >>> 24) b.px(X, Y, i < 16 ? 0xfff0d0 : 0x8c7ce0); }
  }, false), 214, yb + r);
  for (let i = 0; i < 24; i++) spark(g, 120 + (i * 53) % 190, 30 + (i * 37) % 118 + r, Math.max(0, sin(t / 24 + i * 1.7)) * 0.8, i % 3 ? '#cfe0ff' : '#ffe8b0', 2);
  const bl = t % 210 > 198; for (const d of [-1, 1]) put(g, sprite('ojo' + bl + d, 40, 40, 20, 20, b => { if (bl) b.curve([[-9, 0], [0, 4], [9, 0]], 1.4, 1.4, 0xeef4ff); else { b.poly([[-10 * d, 1], [-7 * d, -5], [0, -4], [6 * d, 0], [10 * d, 6], [5 * d, 10], [-2 * d, 11], [-8 * d, 7]], [0xffffff, 0xdfe8ff, 0xb8c8ff]); b.curve([[-12 * d, -2], [-5 * d, -7], [4 * d, -4], [12 * d, 5]], 1.5, 1, 0x141040); b.curve([[-6 * d, 12], [0, 14], [6 * d, 12]], 0.8, 0.8, 0x9cb8ff); } }), 150 + d * 17, 46 + r);
  const q = (t % 170) / 170; g.globalAlpha = q < 0.8 ? 0.9 : 0; g.fillStyle = '#bfe8ff'; g.fillRect(136, round(60 + q * q * 130), 2, 3); g.globalAlpha = 1;
  mouse(g, t, 74, 156, 1.6, 'bare'); const f = round(sin(t / 20) * 1.5); put(g, sprite('capa' + f, 50, 46, 25, 30, b => { b.poly([[-14, -20], [14, -20], [17 + f, 8], [-15 + f, 10]], rojo); b.poly([[-12, -18], [12, -18], [14 + f, 6], [-13 + f, 8]], [0xffc8a8, 0xe89080]); b.ell(0, -5, 7, 7, 0x3c78c0); b.ell(3, -7, 6, 6, 0xf4b098); for (let i = 0; i < 5; i++) b.px(-10 + i * 5, 4, 0x3c78c0); }, true), 100, 150); light(g, 100, 146, 52, 0xffd890, 0.45 + sin(t / 30) * 0.08); light(g, 190, 80, 130, 0x7c6cff, 0.24); motes(g, t, 60, 300, '#dfe8ff', 40);
});
