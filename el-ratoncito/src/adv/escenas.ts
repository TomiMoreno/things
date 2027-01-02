// Escenas cortas (1 a 5 segundos) para cada mejora: conseguir una habilidad, afilar la aguja, sumar un queso, coser un parche...
// Cada una es una función pura del tiempo `t` (en pasos de 1/60 s), más una lista de sonidos.
import { MOUSE, drawSlash, type Player } from '../player';
import { Buf, clamp, lerp, text, type Ctx, type Ramp } from '../px';
import { NPCS, SKIN } from './npcs';
import { folk, gift } from './objs';

export interface Escena { n: number; d: (g: Ctx, t: number) => void; s?: [number, string][]; pie?: string }
const W = 384, H = 216, FL = 176, { sin, cos, round, abs, PI, max, min, floor } = Math;
const memo = new Map<string, Buf>();
const pic = (k: string, w: number, h: number, f: (b: Buf) => void, ox = w >> 1, oy = h >> 1, out = true) => { let b = memo.get(k); if (!b) { b = new Buf(w, h, ox, oy); f(b); if (out) b.outline(0x150d1e); memo.set(k, b.bake()); } return b; };
const put = (g: Ctx, b: Buf, x: number, y: number, a = 0, k = 1) => { g.save(); g.imageSmoothingEnabled = false; g.translate(round(x), round(y)); if (a) g.rotate(a); if (k !== 1) g.scale(k, k); g.drawImage(b.cv, -b.ox, -b.oy); g.restore(); };
/** Avance suavizado de 0 a 1 entre `a` y `a + n`. */
const ease = (t: number, a: number, n: number) => { const u = clamp((t - a) / n, 0, 1); return u * u * (3 - 2 * u); }, lin = (t: number, a: number, n: number) => clamp((t - a) / n, 0, 1);
const css = (c: number) => '#' + c.toString(16).padStart(6, '0');

function fondo(g: Ctx, k: string, c: Ramp, luz: number, x = 192, y = 110) {
  g.drawImage(pic('f.' + k, W, H, b => { b.dither = 1; b.rect(0, 0, W, H, c); b.glow(x, y, 190, luz, 0.5); b.rect(0, FL, W, H - FL, [0x0d0818, 0x1c1230]); b.rect(0, FL, W, 1, luz); b.rect(0, FL + 1, W, 1, 0x2a1f3c); }, 0, 0, false).cv, 0, 0);
}
function rayos(g: Ctx, x: number, y: number, t: number, col: number, r0: number, r1: number, a = 1) { g.globalAlpha = a; g.fillStyle = css(col); for (let i = 0; i < 14; i++) { const q = i * 0.4488 + t * 0.011, R = r1 * (i & 1 ? 0.72 : 1); for (let r = r0; r < R; r += 4) g.fillRect(round(x + cos(q) * r), round(y + sin(q) * r), 2, 2); } g.globalAlpha = 1; }
function anillo(g: Ctx, x: number, y: number, r: number, col: number, a = 1) { if (a <= 0 || r <= 0) return; g.globalAlpha = a; g.fillStyle = css(col); const n = max(12, r * 2); for (let i = 0; i < n; i++) { const q = (i / n) * 2 * PI; g.fillRect(round(x + cos(q) * r), round(y + sin(q) * r), 2, 2); } g.globalAlpha = 1; }
/** Estallido de chispas que empezó hace `t` pasos. */
function chispas(g: Ctx, x: number, y: number, t: number, n: number, v: number, cols: number[], grav = 0.05, life = 40) { if (t < 0 || t > life) return; for (let i = 0; i < n; i++) { const q = i * 2.3999, s = v * (0.35 + ((i * 37) % 65) / 100), X = x + cos(q) * s * t, Y = y + sin(q) * s * t + grav * t * t, k = 1 - t / life; if (k < ((i * 13) % 50) / 100) continue; g.fillStyle = css(cols[i % cols.length]); const z = k > 0.5 ? 3 : 2; g.fillRect(round(X), round(Y), z, z); } }
/** Partículas que entran en espiral hacia un punto. */
function absorbe(g: Ctx, x: number, y: number, t: number, cols: number[], n = 30, R = 120) { for (let i = 0; i < n; i++) { const u = ((t * 1.3 + i * 11) % 46) / 46, r = R * (1 - u) ** 1.4, q = i * 2.4 + u * 3; g.fillStyle = css(cols[i % cols.length]); g.fillRect(round(x + cos(q) * r), round(y + sin(q) * r * 0.8), u > 0.6 ? 2 : 3, u > 0.6 ? 2 : 3); } }
const destello = (g: Ctx, a: number, col = '#fff8e0') => { if (a <= 0) return; g.globalAlpha = min(1, a); g.fillStyle = col; g.fillRect(0, 0, W, H); g.globalAlpha = 1; };
type Pose = Partial<Player>; const con = { atk: true } as never;
/** El Ratoncito en grande. */
function raton(g: Ctx, x: number, y: number, t: number, o: Pose = {}, k = 3, face = 1, a = 1) { g.save(); g.imageSmoothingEnabled = false; g.globalAlpha = a; g.translate(round(x), round(y)); g.scale(k, k); folk(g, 0, 0, face, t, MOUSE, { ab: con, ...o }); g.restore(); }
function sombra(g: Ctx, x: number, r: number) { g.globalAlpha = 0.4; g.fillStyle = '#07040e'; for (let i = -2; i <= 2; i++) { const q = r * Math.sqrt(1 - (i / 3) ** 2); g.fillRect(round(x - q), FL + 2 + i, round(q * 2), 1); } g.globalAlpha = 1; }
function objeto(g: Ctx, k: string, x: number, y: number, s: number, a = 0) { g.save(); g.imageSmoothingEnabled = false; g.translate(round(x), round(y)); if (a) g.rotate(a); g.scale(s, s); gift(g, k, 0, 0); g.restore(); }

// ---------- Habilidades ----------
interface Tema { c: Ramp; luz: number; cols: number[]; n: number; s: [number, string][]; demo: (g: Ctx, u: number, t: number) => void }
const T0 = 84; // hasta acá baja el objeto y el Ratoncito lo absorbe; después lo estrena
const viento = (x: number) => ({ dashT: 5, vx: 5, tail: [-8, 0, -14, -1] as number[], ground: true, age: x });
const TEMA: Record<string, Tema> = {
  atk: { c: [0x140e28, 0x241a44, 0x3c2c68], luz: 0xc8d8ff, cols: [0xffffff, 0xc8d4f0, 0xe24a58], n: 84, s: [[8, 'slash'], [24, 'slash'], [42, 'throw'], [44, 'parry']], demo: (g, u, t) => {
    const k = u < 8 ? -1 : u < 24 ? 0 : u < 42 ? 1 : 2, a = k < 0 ? 0 : floor((u - [8, 24, 42][k]) * 0.8) + 1, on = k >= 0 && a <= 8, x = 192 + (k < 0 ? 0 : [10, 22, 40][k] * ease(u, [8, 24, 42][max(0, k)], 8)), o = on ? { atkT: a, atkDir: 's' as const, alt: k === 1, vx: 0 } : {};
    sombra(g, x, 24); raton(g, x, FL, t, o); if (on && a < 7) { g.save(); g.translate(round(x), FL); g.scale(k > 1 ? 4 : 3, k > 1 ? 4 : 3); drawSlash(g, { atkT: a, atkDir: 's', alt: k === 1, face: 1, x: 0, y: 0 } as Player); g.restore(); } if (u > 42) { chispas(g, x + 110, 140, u - 44, 34, 3.2, [0xffffff, 0xc8d4f0, 0xffe0a0]); destello(g, 0.5 - (u - 42) * 0.07); } } },
  dash: { c: [0x0c1a2c, 0x14364c, 0x1f6480], luz: 0x8ae8f4, cols: [0xa8f0f4, 0xffffff, 0x3aa0c8], n: 92, s: [[10, 'dash'], [34, 'dash'], [58, 'dash'], [72, 'land']], demo: (g, u, t) => {
    const P = (q: number) => q < 10 ? 192 : q < 26 ? 192 + (q - 10) * 17 : q < 34 ? -80 : q < 52 ? -80 + (q - 34) * 30 : q < 58 ? -90 : -90 + 282 * (1 - (1 - lin(q, 58, 16)) ** 2), y = (q: number) => q >= 34 && q < 58 ? FL - 44 : FL, run = u >= 10 && u < 72;
    g.fillStyle = '#a8f0f4'; if (run) for (let i = 0; i < 22; i++) { const X = W - ((u * (13 + i % 5 * 4) + i * 71) % (W + 90)), Y = 24 + (i * 37) % 146; g.globalAlpha = 0.25 + (i % 3) * 0.2; g.fillRect(round(X), Y, 26 + i % 4 * 14, i % 3 ? 1 : 2); } g.globalAlpha = 1;
    if (run) for (let i = 5; i > 0; i--) raton(g, P(u - i * 1.3), y(u - i * 1.3), t, viento(t), 3, 1, 0.13 * (6 - i)); sombra(g, P(u), 24); raton(g, P(u), y(u), t, run ? viento(t) : u < 10 ? { land: 5 } : { land: u < 80 ? 5 : 0, tail: [6, -2, 9, -3] }); chispas(g, 236, FL - 4, u - 70, 16, 2.4, [0xcdbfae, 0xa8f0f4], 0.01, 22); } },
  cling: { c: [0x0c1c18, 0x163a2a, 0x2a6a40], luz: 0xb0f090, cols: [0x86c04c, 0xd0f8a0, 0xffffff], n: 100, s: [[8, 'jump'], [22, 'pop'], [34, 'jump'], [48, 'pop'], [60, 'jump'], [74, 'pop']], demo: (g, u, t) => {
    const L = pic('pared', 60, 216, b => { b.rect(0, 0, 60, 216, [0x1a3a2c, 0x2c5a3c]); for (let y = 0; y < 216; y += 24) for (let x = -(y % 48) / 2; x < 60; x += 30) { b.rect(x, y, 28, 22, [0x24503a, 0x3a7450]); } }, 0, 0, false); g.drawImage(L.cv, 62, 0); g.drawImage(L.cv, 262, 0);
    const A = [[192, FL], [248, 142], [136, 112], [248, 84]], seg = u < 8 ? -1 : u < 22 ? 0 : u < 34 ? 1 : u < 48 ? 2 : u < 60 ? 3 : u < 74 ? 4 : 5, j = [0, 1, 2][seg >> 1] ?? 0, fly = seg >= 0 && seg % 2 === 0, q = fly ? lin(u, [8, 34, 60][j], 14) : 0, a = A[j], b = A[min(3, j + 1)];
    for (const [i, m] of [[1, 22], [2, 48], [3, 74]]) if (u >= m) { const s = i & 1 ? 1 : -1; for (const [x, y, r] of [[0, 0, 5], [0, -12, 4], [0, 10, 3]]) { g.fillStyle = y ? '#86c04c' : '#d0f8a0'; g.fillRect(A[i][0] + s * 11 - (s > 0 ? 0 : r), round(A[i][1] - 20 + y + min(14, (u - m) * 0.15 * (r - 2))), r, r + 4); } }
    if (seg < 0) { sombra(g, 192, 16); raton(g, 192, FL, t, { land: 5 }, 2); } else if (fly) { const x = lerp(a[0], b[0], q), y = lerp(a[1], b[1], q) - sin(q * PI) * 22; raton(g, x, y, t, { ground: false, vy: -3 + q * 4 }, 2, b[0] > a[0] ? 1 : -1); } else { const k = (seg + 1) >> 1, c = A[k], s = k & 1 ? 1 : -1; raton(g, c[0], c[1] + sin(u * 0.4), t, { ground: false, slide: true, vy: 0.4 }, 2, s); chispas(g, c[0] + s * 12, c[1] - 20, u - [0, 22, 48, 74][k], 12, 1.6, [0xd0f8a0, 0x86c04c], 0.06, 24); } } },
  hook: { c: [0x200c18, 0x44142a, 0x7a2440], luz: 0xff9a90, cols: [0xe24a58, 0xffc0a8, 0xffffff], n: 92, s: [[10, 'throw'], [22, 'clink'], [26, 'dash'], [56, 'djump'], [78, 'land']], demo: (g, u, t) => {
    const R = [300, 52], r = pic('argolla', 40, 40, b => { for (let i = 0; i < 60; i++) { const q = i * 0.1047; b.ell(cos(q) * 12, sin(q) * 12, 2.6, 2.6, [0x7a5420, 0xe0a840, 0xfff0b0]); } }); g.fillStyle = '#8a7088'; g.fillRect(299, 0, 3, 40); put(g, r, R[0], R[1] + (u > 22 && u < 50 ? sin(u) * 1.5 : 0));
    const go = ease(u, 26, 22), fall = lin(u, 50, 28), x = u < 50 ? lerp(120, 284, go) : lerp(284, 200, fall), y = u < 50 ? lerp(FL, 108, go) + sin(go * PI) * 26 : lerp(108, FL, fall * fall) - sin(fall * PI) * 16, hx = x + 20, hy = y - 26, f = lin(u, 10, 12);
    if (u >= 10 && u < 50) { const X = lerp(hx, R[0], f), Y = lerp(hy, R[1] + 12, f), n = 46; for (let i = 0; i <= n; i++) { const q = i / n, w = sin(q * PI) * sin(q * 9 - u * 0.5) * 9 * (1 - lin(u, 14, 12)); g.fillStyle = i & 1 ? '#ff8a7a' : '#e24a58'; g.fillRect(round(lerp(hx, X, q)), round(lerp(hy, Y, q) + w), 3, 3); } }
    if (u > 26 && u < 50) for (let i = 3; i > 0; i--) { const g2 = ease(u - i * 2, 26, 22); raton(g, lerp(120, 284, g2), lerp(FL, 108, g2) + sin(g2 * PI) * 26, t, { ground: false, spT: 5, vy: -2 }, 3, 1, 0.16); }
    if (y >= FL - 1) sombra(g, x, 24); raton(g, x, y, t, u < 10 ? {} : u < 26 ? { spT: 5 } : u < 50 ? { ground: false, spT: 5, vy: -2 } : u < 78 ? { ground: false, vy: 1, flip: 14 * (1 - fall) } : { land: 5 }); chispas(g, R[0], R[1] + 12, u - 22, 16, 2.4, [0xffffff, 0xffe0a0]); } },
  dj: { c: [0x14122c, 0x2a2858, 0x5a5090], luz: 0xfff0d0, cols: [0xfff4dc, 0xe0b880, 0xffffff], n: 96, s: [[8, 'jump'], [30, 'djump'], [78, 'land']], demo: (g, u, t) => {
    const a = lin(u, 8, 22), b = lin(u, 30, 48), y = u < 30 ? FL - sin(a * PI * 0.6) * 32 : lerp(FL - 30, FL, b * b) - sin(b * PI) * 52, x = 192 + sin(u * 0.02) * 8;
    if (u > 28 && u < 72) for (const s of [-1, 1]) { const f = sin((u - 30) * 0.42) * 0.5, k = min(1, (u - 28) / 6) * (1 - lin(u, 58, 14)); g.globalAlpha = k; for (let i = 0; i < 7; i++) { const A = -0.5 + f - i * 0.22, r = 62 - i * 5; g.fillStyle = ['#ffffff', '#fff4dc', '#e0b880'][i % 3]; for (let j = 12; j < r; j += 2) g.fillRect(round(x + s * cos(A) * j), round(y - 26 + sin(A) * j + (j * j) * 0.004), 3, 3); } g.globalAlpha = 1; }
    anillo(g, x, FL - 52, (u - 30) * 3.4, 0xfff4dc, 1 - lin(u, 30, 18)); for (let i = 0; i < 12; i++) { const q = u - 30 - i; if (q > 0) { const X = x - 90 + (i * 53) % 180 + sin(q * 0.08 + i) * 12, Y = 62 + q * 0.9 + (i * 29) % 50; if (Y < FL) put(g, pic('pluma', 14, 14, p => { p.ell(0, 0, 5, 1.8, [0xa07850, 0xfff4dc], 0.5); p.line(-4, -3, 4, 3, 0xffffff); }), X, Y, sin(q * 0.08 + i) * 0.8); } }
    if (y > FL - 8) sombra(g, x, 24); raton(g, x, y, t, u < 8 ? { land: 5 } : u < 30 ? { ground: false, vy: -2.5 + a * 2 } : u < 48 ? { ground: false, vy: -2, flip: 14 * (1 - lin(u, 30, 18)) } : u < 78 ? { ground: false, vy: 2 } : { land: u < 88 ? 5 : 0 }); } },
  slam: { c: [0x181a28, 0x343a54, 0x66708c], luz: 0xffe08a, cols: [0xf4f8ff, 0xffe08a, 0xb0bcd4], n: 92, s: [[8, 'jump'], [40, 'boom'], [41, 'clink'], [48, 'boom']], demo: (g, u, t) => {
    const up = ease(u, 8, 20), dn = lin(u, 33, 7), hit = u >= 40, y = u < 33 ? FL - up * 74 : lerp(FL - 74, FL, dn * dn), q = u - 40, sh = hit ? sin(u * 2.4) * max(0, 7 - q * 0.35) : 0; g.save(); g.translate(0, round(sh));
    if (u >= 28 && !hit) for (let i = 0; i < 9; i++) { g.fillStyle = i & 1 ? '#ffffff' : '#b0bcd4'; g.fillRect(168 + i * 6, 20 + (i * 17) % 30, 2, round(max(0, y - 60 - (i * 17) % 30))); }
    if (hit) { for (let i = -6; i <= 6; i++) { const X = 192 + i * 24, v = 3.4 - abs(i) * 0.35, Y = FL - v * q + 0.13 * q * q; if (abs(i) * 2.2 < q + 3) put(g, pic('tabla', 30, 12, b => b.rect(-12, -3, 24, 6, [0x6a4630, 0xb07a4c, 0xe0b070])), X + i * q * 0.35, Y + 4, i * q * 0.03); } g.globalAlpha = max(0, 1 - q / 26); g.fillStyle = '#fff4d8'; for (const s of [-1, 1]) for (let j = 0; j < 30; j++) g.fillRect(round(192 + s * (q * 6 + j * 2)), round(FL - 2 - max(0, 24 - j) * (1 - q / 26)), 2, round(max(0, 24 - j))); g.globalAlpha = 1; anillo(g, 192, FL, q * 5, 0xffe08a, 1 - q / 30); chispas(g, 192, FL - 6, q, 40, 4.2, [0xffffff, 0xffe08a, 0xcdbfae], 0.08, 44); }
    sombra(g, 192, hit || u < 8 ? 24 : 12); raton(g, 192, y, t, u < 8 ? { land: 5 } : u < 28 ? { ground: false, vy: -3 } : !hit ? { ground: false, slam: 8, vy: 5 } : u < 58 ? { land: 5, atkT: 4, atkDir: 'd' } : {}); g.restore(); destello(g, hit ? 0.7 - q * 0.12 : 0); } },
  brasa: { c: [0x0a0610, 0x160a16, 0x24101c], luz: 0xff8a30, cols: [0xff9a38, 0xffe890, 0xe8501c], n: 100, s: [[8, 'flame'], [44, 'slash'], [50, 'flame'], [66, 'flame']], demo: (g, u, t) => {
    const k = ease(u, 4, 30), R = 30 + k * 130 + sin(u * 0.3) * 3; for (let r = 4; r >= 1; r--) { g.globalAlpha = 0.1; g.fillStyle = r > 2 ? '#a83a18' : '#ff9a38'; const q = (R * r) / 4; for (let y = -q; y < q; y += 2) { const w = Math.sqrt(q * q - y * y); if (150 + y < FL) g.fillRect(round(178 - w), round(140 + y), round(w * 2), 2); } } g.globalAlpha = 1;
    const B = u - 50, web = pic('tela', 110, 130, b => { for (let i = 0; i < 9; i++) { const q = i * 0.33 - 1.32; b.line(54, 0, 54 - cos(q) * 104, sin(q) * 62, 0xd8d0ec); } for (let r = 16; r < 100; r += 14) for (let i = 0; i < 8; i++) { const q = i * 0.33 - 1.32, k = q + 0.165, m = r * 0.9; b.curve([[54 - cos(q) * r, sin(q) * r * 0.6], [54 - cos(k) * m, sin(k) * m * 0.6], [54 - cos(q + 0.33) * r, sin(q + 0.33) * r * 0.6]], 0.5, 0.5, 0xb0a8cc); } for (let y = -60; y < 60; y += 5) b.line(52, y, 54, y + 4, 0xffffff); }, 55, 65, false);
    if (B < 40) { const c = web.cv, e = max(0, B) * 3.4; for (let y = 0; y < 130; y += 2) { const q = e - abs(y - 76) * 0.5 - (y * 7 % 9), w = max(0, 110 - max(0, q)); if (w > 0) { g.drawImage(c, 110 - w, y, w, 2, 320 - w + 30, 48 + y, w, 2); if (q > 0) { g.fillStyle = (y + u) % 6 < 3 ? '#ffe890' : '#ff7a28'; g.fillRect(round(350 - w), 48 + y, 5, 3); } } } }
    const a = u >= 44 && u < 53 ? u - 43 : 0, x = 178 + ease(u, 40, 8) * 24; sombra(g, x, 24); raton(g, x, FL, t, a ? { atkT: a, atkDir: 's' } : {}); if (a && a < 7) { g.save(); g.translate(round(x), FL); g.scale(3, 3); drawSlash(g, { atkT: a, atkDir: 's', alt: false, face: 1, x: 0, y: 0 } as Player, ['#fff4b0', '#ffb848', '#e8501c']); g.restore(); }
    for (let i = 0; i < 16; i++) { const q = (u * (0.8 + (i % 4) * 0.25) + i * 17) % 70; g.fillStyle = i % 3 ? '#ff9a38' : '#ffe890'; if (u > 6) g.fillRect(round(x - 34 + (i * 23) % 68 + sin(q * 0.15 + i) * 5), round(FL - 8 - q * 1.5), q < 40 ? 3 : 2, q < 40 ? 3 : 2); } } },
};
function habilidad(k: string): Escena {
  const T = TEMA[k], arma = k !== 'atk'; return { n: T0 + T.n, s: [[2, 'rest'], [52, 'parry'], [54, 'heal'], ...T.s.map(([a, b]) => [a + T0, b] as [number, string])], d: (g, t) => {
    fondo(g, k, T.c, T.luz); const u = t - T0;
    if (u >= 0) { T.demo(g, u, t); destello(g, 0.5 - u * 0.1); return; }
    const d = ease(t, 0, 44), y = lerp(-20, 92, d) + sin(t * 0.1) * 2 * d, abs1 = ease(t, 44, 10); // baja, lo mira y lo absorbe
    rayos(g, 192, y, t, T.luz, 26, 30 + 78 * d, 0.5 * (1 - abs1)); sombra(g, 192, 24);
    raton(g, 192, FL, t, { win: t > 20 ? 1 : 0, ab: (arma || t > 54 ? { atk: true } : { atk: false }) as never, ...(t > 50 ? { healT: 1 } : {}) });
    if (t < 54) objeto(g, k, 192, lerp(y, FL - 40, abs1), 3 * (1 - abs1 * 0.8), abs1 * 2);
    if (t >= 52) { const q = t - 52; anillo(g, 192, FL - 32, q * 5, T.luz, 1 - q / 30); anillo(g, 192, FL - 32, q * 3.2, 0xffffff, 1 - q / 26); absorbe(g, 192, FL - 30, t, T.cols); chispas(g, 192, FL - 32, q, 30, 3, T.cols); destello(g, 0.85 - q * 0.09); }
  } };
}

// ---------- La aguja ----------
/** Aguja grande, acostada, con la punta a la derecha. `h`: 0 fría, 1 a 3 al rojo; `lv`: terminación. */
function aguja(h: number, lv: number) {
  return pic(`aguja${h}.${lv}`, 150, 26, b => { const C: Ramp = h ? [[0x8a2418, 0xe8501c, 0xffa040], [0xc84818, 0xff9030, 0xffe070], [0xff9030, 0xffe890, 0xffffff]][h - 1] : [[0x5a6484, 0x9aa6c4, 0xd0d8ec], [0x5a6e9c, 0xa8c0e8, 0xffffff], [0x4a90b8, 0xa8ecff, 0xffffff], [0xc88a28, 0xffe08a, 0xffffff]][lv];
    b.cap(-58, 0, 20, 0, 4, 3.4, C); b.cap(20, 0, 66, 0, 3.4, 0.4, C); b.ell(-56, 0, 6, 5.2, C); b.ell(-56, 0, 3.4, 1.8, 0x150d1e); b.line(-46, -2, 58, -1, 0xffffff); b.curve([[-56, 1], [-62, 5], [-68, 2], [-73, 7]], 1.2, 0.8, [0xa82c3c, 0xff6a68]); if (!h && lv > 1) for (let i = 0; i < 3; i++) b.line(-40 + i * 5, -3, -40 + i * 5, 3, lv > 2 ? 0xa86a18 : 0x2c6a98); }, 75, 13);
}
function filo(lv: number): Escena {
  const G = [36, 64, 92], F = 116, C = 172; return { n: 226, pie: `La aguja: filo ${lv} de 3`, s: [...G.map(a => [a, 'clink'] as [number, string]), ...G.map(a => [a + 1, 'land'] as [number, string]), [F, 'parry'], [F + 4, 'item'], [C, 'throw'], [C + 4, 'slash'], [C + 8, 'parry']], d: (g, t) => {
    const hit = G.filter(a => t >= a).length, last = hit ? t - G[hit - 1] : 99, sh = last < 8 ? sin(t * 2.5) * (4 - last / 2) : 0;
    if (t < C) { g.save(); g.translate(0, round(sh)); fondo(g, 'fragua', [0x1a0c14, 0x3a1a1c, 0x5c2c20], 0xff8a38, 300, 130);
      g.drawImage(pic('horno', 90, 100, b => { b.rect(0, 0, 90, 100, [0x2a1a20, 0x54343a]); for (let y = 0; y < 100; y += 12) for (let x = -(y % 24) / 2; x < 90; x += 24) b.rect(x, y, 22, 10, [0x3c2428, 0x6a444a]); b.ell(45, 74, 28, 34, 0x140810); b.rect(17, 74, 57, 26, 0x140810); }, 0, 0, false).cv, -14, FL - 100); for (let i = 0; i < 12; i++) { const h = 10 + abs(sin(t * 0.17 + i * 1.9)) * 26; g.fillStyle = ['#e8501c', '#ff9a38', '#ffe070'][i % 3]; g.fillRect(6 + i * 4, round(FL - h * (i % 3 ? 0.7 : 1)), 4, round(h)); }
      const up = ease(t, F - 12, 16); put(g, pic('yunque', 120, 60, b => { b.poly([[-44, -16], [40, -16], [54, -11], [36, -4], [14, 2], [12, 16], [26, 26], [-28, 26], [-14, 16], [-16, 2], [-40, -4]], [0x1c2030, 0x3a4258, 0x6a7698, 0xb0bcd4]); b.line(-42, -15, 38, -15, 0xd8e4f8); }, 60, 30), 208, FL - 26);
      const A = -2.15, B = -0.56; let a = A; for (const s of G) if (t > s - 20 && t <= s) a = lerp(A - 0.2, B, lin(t, s - 7, 7) ** 2); else if (t > s && t < s + 14) a = lerp(B, A, ease(t, s + 3, 11)); // martillazos
      g.save(); g.imageSmoothingEnabled = false; g.translate(96, FL); g.scale(3, 3); folk(g, 0, last < 5 ? 1 : 0, 1, t, SKIN.filo, t < F - 8 ? { spT: 5 } : { win: 1 }); NPCS.filo.extra?.(g, 0, 0, 1, t); g.restore();
      if (t < F - 4) put(g, pic('martillo', 90, 40, b => { b.cap(0, 0, 44, 0, 2, 2, [0x6a4020, 0xc08848]); b.poly([[38, -12], [52, -12], [52, 10], [38, 10]], [0x3a4258, 0x8a96b4, 0xe8f0ff]); }, 10, 20), 128, FL - 25, a);
      raton(g, 328, FL - (last < 12 ? sin((last / 12) * PI) * 14 : 0), t, { ab: { atk: false } as never, win: t > F ? 1 : 0, ground: !(last < 12), vy: -1 }, 3, -1);
      if (up < 1) put(g, aguja(t < F - 8 ? min(3, max(1, hit)) : 0, lv), 208, FL - 48 + (last < 4 ? 2 : 0)); if (hit) { chispas(g, 178, FL - 50, last, 30 + hit * 6, 3.6, [0xffffff, 0xffe070, 0xff8a30], 0.1, 32); destello(g, 0.28 - last * 0.07, '#ffb060'); }
      if (up > 0) { g.globalAlpha = 0.72 * up; g.fillStyle = '#0a0614'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; const y = lerp(FL - 48, 92, up), q = t - F; const nx = lerp(208, 192, up); rayos(g, nx, y, t, [0xc8d8ff, 0xa8ecff, 0xffe08a][lv - 1], 40, 130, 0.5 * up); put(g, aguja(0, lv), nx, y, -0.45 * up, t > F + 4 ? 2 : 1 + up); const m = (q - 14) * 9 - 130; if (q > 12) { g.fillStyle = '#ffffff'; const X = 192 + m * cos(-0.45), Y = y + m * sin(-0.45); if (abs(m) < 126) { g.fillRect(round(X) - 9, round(Y), 19, 1); g.fillRect(round(X), round(Y) - 9, 1, 19); g.fillRect(round(X) - 3, round(Y) - 3, 7, 7); } } chispas(g, 192, y, q, 40, 3.4, [0xffffff, 0xa8ecff, 0xffe08a], 0.01, 44); destello(g, q >= 0 ? 0.8 - q * 0.1 : 0);
        for (let i = 0; i < 3; i++) put(g, pic('pip' + (i < lv), 16, 16, b => b.poly([[-5, 0], [0, -6], [5, 0], [0, 6]], i < lv ? [0x9a7a28, 0xffe08a, 0xffffff] : [0x1c1630, 0x3a3050])), 168 + i * 24, 156, 0, i === lv - 1 && q > 10 ? 1 + max(0, 1 - (q - 10) / 12) : 1); }
      g.restore(); return; }
    const u = t - C; fondo(g, 'filoso', [0x0c0a1c, 0x1c1840, 0x383078], 0xc8d8ff); const a = u < 3 ? 0 : floor((u - 3) * 0.7) + 1, on = a > 0 && a <= 8, x = 110 + ease(u, 2, 7) * 90; for (let i = 3; i > 0 && u < 12; i--) raton(g, x - i * 22, FL, t, viento(t), 3, 1, 0.15); sombra(g, x, 24); raton(g, x, FL, t, on ? { atkT: a, atkDir: 's' } : {}); if (on && a < 7) { g.save(); g.translate(round(x), FL); g.scale(4, 4); drawSlash(g, { atkT: a, atkDir: 's', alt: false, face: 1, x: 0, y: 0 } as Player, lv > 2 ? ['#ffffff', '#ffe08a', '#c88a28'] : lv > 1 ? ['#ffffff', '#a8ecff', '#4a90b8'] : undefined); g.restore(); }
    if (u > 7) { const s = lin(u, 7, 4), o = 7 * (1 - lin(u, 22, 24)) * s, c = g.canvas; tajo ??= new Buf(W, H); tajo.cx.clearRect(0, 0, W, H); tajo.cx.drawImage(c, 0, 0); g.fillStyle = '#0b0813'; g.fillRect(0, 0, W, H); for (const k of [-1, 1]) { g.save(); g.beginPath(); if (k < 0) { g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, 40); g.lineTo(0, 170); } else { g.moveTo(0, 170); g.lineTo(W, 40); g.lineTo(W, H); g.lineTo(0, H); } g.clip(); g.drawImage(tajo.cv, round(k * o), round(k * o * 0.4)); g.restore(); } g.fillStyle = '#ffffff'; const w = max(0, 5 - (u - 7) * 0.22); if (w > 0) for (let X = 0; X < W * s; X += 2) g.fillRect(X, round(170 - X * 0.3386 - w / 2), 2, max(1, round(w))); destello(g, 0.6 - (u - 7) * 0.1); } // corta la pantalla
  } };
}
let tajo: Buf | undefined;

// ---------- Vida, parches y piezas ----------
function queso(hp: number): Escena {
  return { n: 156, pie: 'Un queso más de vida', s: [[14, 'pop'], [28, 'pop'], [42, 'pop'], [62, 'parry'], [64, 'item'], [100, 'heal']], d: (g, t) => {
    fondo(g, 'queso', [0x24140c, 0x54300e, 0x98601c], 0xffe08a); rayos(g, 192, 88, t, 0xffd870, 44, 60 + ease(t, 60, 20) * 80, 0.5); const j = t - 60;
    if (j < 0) for (let i = 0; i < 3; i++) { const u = ease(t, i * 14, 26), c = ease(t, 48, 12), q = i * 2.094 - 1.57 + t * 0.03, r = lerp(210, 50, u) * (1 - c * 0.85); objeto(g, 'queso', 192 + cos(q) * r, 88 + sin(q) * r * 0.75, 2.5, sin(t * 0.08 + i) * 0.3); }
    else { const k = 1 + max(0, sin(min(PI, j * 0.16))) * 0.16 + (j > 40 ? max(0, sin(j * 0.2)) * 0.03 : 0); put(g, pic('horma', 120, 90, b => { b.ell(0, 12, 46, 24, [0xa8600c, 0xe89a1c, 0xffc83a]); b.poly([[-46, -6], [46, -6], [46, 12], [-46, 12]], [0xe08a1c, 0xffb830]); b.ell(0, -6, 46, 22, [0xffc83a, 0xffe070, 0xfff4b0]); for (const [x, y, r] of [[-20, -10, 7], [14, -14, 5], [22, 0, 8], [-4, 4, 5], [-30, 2, 4]]) { b.ell(x, y, r, r * 0.55, [0xa8600c, 0xd88a18]); } for (const [x, y, r] of [[-28, 18, 5], [4, 26, 6], [30, 18, 4]]) b.ell(x, y, r, r, 0xa8600c); }), 192, 84, 0, k); anillo(g, 192, 88, j * 5, 0xfff4b0, 1 - j / 30); chispas(g, 192, 88, j, 44, 3.8, [0xffe070, 0xffffff, 0xffb830], 0.05, 50); destello(g, 0.9 - j * 0.1); }
    const n = min(10, hp), on = t - 100; for (let i = 0; i < n; i++) { const mine = i === n - 1; if (mine && on < 0) { g.globalAlpha = 0.35; } objeto(g, 'queso', 192 + (i - (n - 1) / 2) * 24, 154 - (on > i * 2 && on < i * 2 + 14 ? sin(((on - i * 2) / 14) * PI) * 8 : 0), mine && on >= 0 ? 1 + max(0, 1 - on / 14) : 1); g.globalAlpha = 1; if (mine) chispas(g, 192 + (i - (n - 1) / 2) * 24, 154, on, 18, 2, [0xffffff, 0xffe070]); }
  } };
}
const tela = (g: Ctx) => g.drawImage(pic('capa', W, H, b => { b.rect(0, 0, W, H, [0x7c1834, 0xa02038, 0xb8283f]); for (let y = 0; y < H; y += 4) for (let x = (y >> 2) & 1 ? 2 : 0; x < W; x += 4) b.raw(x, y, (x * 7 + y * 13) % 5 ? 0xc83448 : 0x8c1c36); for (const [x, w] of [[40, 26], [150, 18], [318, 30]]) for (let y = 0; y < H; y++) for (let i = 0; i < w; i++) if ((i * 5 + y * 3) % w > i) b.raw(x + i + round(sin(y * 0.02) * 10), y, 0x741630); }, 0, 0, false).cv, 0, 0);
/** La aguja cosiendo un borde: puntadas que aparecen una por una. */
function cose(g: Ctx, P: number[][], t: number, a: number, paso: number, col: number) {
  const q = (t - a) / paso, n = floor(q), pt = (i: number) => P[clamp(i, 0, P.length - 1)]; for (let i = 0; i < min(n, P.length - 1); i++) { const [x, y] = pt(i), [X, Y] = pt(i + 1); for (let j = 0; j <= 10; j++) { const u = 0.14 + (j / 10) * 0.72; g.fillStyle = '#5a1020'; g.fillRect(round(lerp(x, X, u)), round(lerp(y, Y, u)) + 2, 3, 2); g.fillStyle = css(col); g.fillRect(round(lerp(x, X, u)), round(lerp(y, Y, u)), 3, 2); } }
  if (q < -2 || q > P.length + 3) return; const u = clamp(q - n, 0, 1), A = pt(n), B = pt(n + 1), x = lerp(A[0], B[0], u), y = lerp(A[1], B[1], u) - sin(u * PI) * 12, out = max(0, q - P.length + 1) * 50; const c = pt(max(0, n)); g.fillStyle = css(col); if (q >= 0 && !out) for (let i = 0; i < 20; i++) { const k = i / 20; g.fillRect(round(lerp(c[0], x + 60, k)), round(lerp(c[1], y - 42, k) + sin(k * PI) * 14), 2, 2); } put(g, aguja(0, 1), x + 42 + out, y - 30 - out, 2.53);
}
function parche(k: string): Escena {
  const P: number[][] = []; const r = 40; for (let i = 0; i < 4; i++) P.push([192 - r + i * (r / 2), 108 - r]); for (let i = 0; i < 4; i++) P.push([192 + r, 108 - r + i * (r / 2)]); for (let i = 0; i < 4; i++) P.push([192 + r - i * (r / 2), 108 + r]); for (let i = 0; i <= 4; i++) P.push([192 - r, 108 + r - i * (r / 2)]);
  return { n: 142, s: [[16, 'land'], ...[26, 42, 58, 74, 90].map(a => [a, 'pogo'] as [number, string]), [108, 'parry'], [110, 'item']], d: (g, t) => { tela(g); const d = lin(t, 0, 16); g.globalAlpha = 0.35; g.fillStyle = '#3a0c1c'; g.fillRect(150 + round((1 - d) * 20), 68 + round((1 - d) * 30), 90, 90); g.globalAlpha = 1; objeto(g, k, 192, 108, lerp(9, 5, d * d), (1 - d) * 0.6); cose(g, P, t, 24, 5, 0xfff4d8); const q = t - 108; if (q > 0) { anillo(g, 192, 108, 40 + q * 4, 0xfff4d8, 1 - q / 26); chispas(g, 192, 108, q, 34, 3.6, [0xffffff, 0xffe08a]); destello(g, 0.5 - q * 0.08); } } };
}
function ranura(): Escena {
  const P: number[][] = []; for (let i = 0; i <= 12; i++) P.push([192 + cos(i * 0.5236 - 1.57) * 42, 108 + sin(i * 0.5236 - 1.57) * 42]);
  return { n: 118, pie: 'Una puntada más para tus parches', s: [[12, 'pogo'], [34, 'pogo'], [56, 'pogo'], [80, 'parry'], [82, 'item']], d: (g, t) => { tela(g); g.globalAlpha = 0.3 * ease(t, 0, 20); g.fillStyle = '#3a0c1c'; for (let y = -40; y < 40; y += 2) { const w = Math.sqrt(1600 - y * y); g.fillRect(round(192 - w), 108 + y, round(w * 2), 2); } g.globalAlpha = 1; cose(g, P, t, 8, 5.4, 0x9ad8f0); const q = t - 80; if (q > 0) { objeto(g, 'ranura', 192, 108, 4 + max(0, 2 - q * 0.2)); anillo(g, 192, 108, 42 + q * 4, 0xc0f0ff, 1 - q / 26); chispas(g, 192, 108, q, 30, 3.4, [0xffffff, 0x9ad8f0]); destello(g, 0.5 - q * 0.08); } } };
}
function pieza(k: string, otras: string[]): Escena {
  const A: Record<string, number[]> = { cuerda: [0, 42, 0], minutero: [0, -26, 0.16], horaria: [18, 8, 1.9] }, M = A[k];
  return { n: 138, s: [[4, 'rest'], [46, 'clink'], [47, 'gong'], [80, 'tick'], [95, 'tick'], [110, 'tick']], d: (g, t) => {
    fondo(g, 'reloj', [0x140c24, 0x2a1c48, 0x4a3470], 0xffd878, 192, 100); const q = t - 46, sh = q > 0 && q < 10 ? sin(t * 2.4) * (5 - q / 2) : 0, y = 100 + round(sh), n = otras.length + 1; rayos(g, 192, y, t, 0xffd878, 82, q > 0 ? 130 : 96, 0.4);
    put(g, pic('esfera', 170, 170, b => { b.ell(0, 0, 76, 76, [0x7a5420, 0xc89038, 0xffe08a]); b.ell(0, 0, 68, 68, [0xd0bc8c, 0xf0e0b8, 0xfff8e0]); for (let i = 0; i < 12; i++) { const a = i * 0.5236; b.cap(sin(a) * 60, -cos(a) * 60, sin(a) * 54, -cos(a) * 54, i % 3 ? 1 : 2.2, i % 3 ? 1 : 2.2, 0x54302a); } b.ell(0, 0, 4, 4, [0x7a5420, 0xffe08a]); }), 192, y);
    for (const o of ['cuerda', 'minutero', 'horaria']) { const [X, Y, a] = A[o]; if (o === k) continue; if (!otras.includes(o)) g.globalAlpha = 0.16; objeto(g, o, 192 + X, y + Y, 2.4, a); g.globalAlpha = 1; }
    const u = ease(t, 0, 46); objeto(g, k, lerp(330, 192 + M[0], u), lerp(20, y + M[1], u) - sin(u * PI) * 30, lerp(5, 2.4, u), M[2] + (1 - u) * 5); if (q >= 0) { anillo(g, 192 + M[0], y + M[1], q * 5, 0xfff4b0, 1 - q / 28); chispas(g, 192 + M[0], y + M[1], q, 36, 3.4, [0xffffff, 0xffe08a, 0xc89038]); destello(g, 0.6 - q * 0.08); }
    for (let i = 0; i < 3; i++) put(g, pic('luz' + (i < n && (i < n - 1 || q > 0)), 18, 18, b => b.ell(0, 0, 5, 5, i < n && (i < n - 1 || q > 0) ? [0xc89038, 0xffe08a, 0xffffff] : [0x1c1630, 0x3a3050])), 340, 76 + i * 22, 0, i === n - 1 && q > 0 && q < 14 ? 2 - q / 14 : 1);
  } };
}
/** Un chico vuelve corriendo con Doña Pelusa. */
function chicos(n: number): Escena {
  return { n: 130, s: [[4, 'squeak'], [30, 'squeak'], [56, 'squeak'], [60, 'heal'], [84, 'squeak']], d: (g, t) => {
    fondo(g, 'chicos', [0x2a1428, 0x54284a, 0x8a4a68], 0xffc8a0); const X = (i: number) => lerp(-30 - i * 34, 176 - i * 30, ease(t, i * 5, 54)), m = min(4, n), j = t - 58; sombra(g, 214, 26);
    g.save(); g.imageSmoothingEnabled = false; g.translate(214, FL); g.scale(3, 3); folk(g, 0, 0, -1, t, SKIN.pelusa, { win: t > 40 ? 1 : 0, spT: j > 0 ? 5 : 0 }); g.restore();
    for (let i = 0; i < m; i++) { const x = X(i), h = abs(sin(t * 0.2 + i)) * (j > 0 ? 14 : 9); put(g, pic('bebe', 22, 20, b => { b.curve([[-4, -2], [-8, -3], [-9, -7]], 0.7, 0.5, 0xe88a98); b.ell(0, -4, 4.6, 4, [0xa08890, 0xe0d0d4, 0xfff4f0]); b.ell(-2, -9, 2.6, 2.8, [0xe88a98, 0xf8b4b4]); b.ell(3, -9, 2.6, 2.8, [0xe88a98, 0xf8b4b4]); b.px(2, -5, 0x1c1226); b.px(2, -4, 0x1c1226); b.px(5, -4, 0xe0566e); }, 11, 16), x, FL - 2 - h, 0, 3); }
    raton(g, 316, FL, t, { win: j > 0 ? 1 : 0 }, 3, -1); if (j > 0) for (let i = 0; i < 9; i++) { const q = j - i * 5; if (q > 0 && q < 56) { g.globalAlpha = 1 - q / 56; put(g, pic('corazon', 18, 18, b => { b.ell(-3, -2, 3.6, 3.6, [0xc2303f, 0xff8a98]); b.ell(3, -2, 3.6, 3.6, [0xc2303f, 0xff8a98]); b.poly([[-6.4, -0.6], [6.4, -0.6], [0, 7]], 0xe2506a); }), 196 + sin(i * 2.1) * 46 + sin(q * 0.1 + i) * 5, 120 - q * 1.2); g.globalAlpha = 1; } }
  } };
}
/** Escena para un premio, o null si no lleva. `v`: nivel o cantidad; `l`: piezas que ya estaban. */
export function escena(k: string, v = 0, l: string[] = []): Escena | null {
  if (k.startsWith('ab.')) return TEMA[k.slice(3)] ? habilidad(k.slice(3)) : null; if (k.startsWith('parche.')) return parche(k.slice(7));
  return k === 'filo' ? filo(v) : k === 'queso' ? queso(v) : k === 'ranura' ? ranura() : k === 'chicos' ? chicos(v) : k === 'cuerda' || k === 'minutero' || k === 'horaria' ? pieza(k, l) : null;
}
/** Dibuja un cuadro: escena, bandas negras, pie y fundidos. */
export function cuadro(g: Ctx, e: Escena, t: number, skip: string) {
  e.d(g, t); g.fillStyle = '#0b0813'; g.fillRect(0, 0, W, 18); g.fillRect(0, H - 18, W, 18); if (e.pie) text(g, e.pie, W / 2, H - 13, { al: 'c', col: 0xffd070, alpha: lin(t, 12, 14) }); if (t > 20) text(g, skip, W - 8, 5, { al: 'r', col: 0x6a5f80 });
  const a = max(1 - t / 9, 1 - (e.n - t) / 9); if (a > 0) destello(g, a, '#0b0813');
}
