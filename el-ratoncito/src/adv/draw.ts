// Dibujo de un cuarto: fondos, baldosas, objetos, bichos, oscuridad.
import { T } from '../grid';
import { Buf, hex, type Ctx } from '../px';
import { VH, VW } from '../world';
import { vignette } from '../arenas';
import { BIOME, type Biome, type Layer, type Rnd } from './biomes';
import type { Field } from './field';
import { drawRing } from './objs';

interface Look { back: Layer[]; ter: Buf; front: Layer[]; bio: Biome }
const made = new Map<string, Look>();
export function look(f: Field): Look {
  let l = made.get(f.def.id); if (l) { made.delete(f.def.id); made.set(f.def.id, l); return l; }
  let s = 7; for (const c of f.def.id) s = (s * 31 + c.charCodeAt(0)) % 2147483647; const R: Rnd = (a = 1, b = 0) => { s = (s * 16807) % 2147483647; return b + (s / 2147483647) * (a - b); };
  const bio = BIOME[f.def.biome], ter = new Buf(f.W, f.H); ter.dither = 0.8; l = { bio, back: bio.back(f.W, f.H, R, f.grid!), ter, front: bio.front?.(f.W, f.H, R) ?? [] };
  bio.terrain(ter, f.grid!, R); for (const q of [...l.back, ...l.front]) q.b.bake(); ter.bake(); for (const q of [...l.back, ...l.front, { b: ter }]) { q.b.img = null as never; q.b.d = null as never; } // ya están en el lienzo: se libera la copia
  made.set(f.def.id, l); while (made.size > 4) made.delete(made.keys().next().value!); return l;
}
const tiles = new Map<string, Buf>();
/** Baldosas que pueden desaparecer: se dibujan en cada cuadro. */
function tile(g: Ctx, k: string, x: number, y: number, v: number, c: number) {
  const id = k + v + c; let b = tiles.get(id);
  if (!b) {
    b = new Buf(16, 16); const d = (n: number, q: number) => { const f = (s: number) => Math.min(255, Math.round(((n >> s) & 255) * q)) << s; return f(16) | f(8) | f(0); };
    if (k === 'B') { b.rect(0, 0, 16, 16, [d(c, 0.5), d(c, 0.72)]); b.rect(0, 0, 16, 2, d(c, 0.9)); b.line(3, 0, 7, 6, 0x0d0818); b.line(7, 6, 4, 11, 0x0d0818); b.line(4, 11, 9, 15, 0x0d0818); b.line(7, 6, 13, 8, 0x0d0818); if (v) { b.line(13, 8, 15, 14, 0x0d0818); b.line(12, 2, 15, 5, 0x0d0818); } }
    if (k === 'X') { b.rect(0, 0, 16, 16, 0x1a1018); b.rect(0, 0, 16, 7, [0x6a4030, 0xa87048]); b.rect(0, 8, 16, 7, [0x54302a, 0x8a5838]); b.rect(0, 0, 16, 1, 0xe0b078); b.rect(v ? 5 : 11, 0, 1, 7, 0x3a2024); b.rect(v ? 12 : 4, 8, 1, 7, 0x3a2024); b.line(2, 3, 6, 5, 0x3a2024); b.px(v ? 3 : 13, 3, 0xffe08a); b.px(v ? 8 : 2, 11, 0xffe08a); }
    if (k === 'W') { for (const q of [[0, 0, 15, 15], [15, 0, 0, 15], [7, 0, 8, 15], [0, 7, 15, 8]]) b.line(q[0], q[1], q[2], q[3], 0xb8b0d0); for (const r of [3, 6]) { b.line(8 - r, 8, 8, 8 - r, 0xe8e4f4); b.line(8, 8 - r, 8 + r, 8, 0xe8e4f4); b.line(8 + r, 8, 8, 8 + r, 0xe8e4f4); b.line(8, 8 + r, 8 - r, 8, 0xe8e4f4); } }
    if (k === 'G') { b.rect(2, 0, 4, 16, [0x8a5a28, 0xffd878]); b.rect(10, 0, 4, 16, [0x8a5a28, 0xffd878]); b.rect(0, 6, 16, 3, [0x7a4c20, 0xe0a848]); b.rect(3, 0, 1, 16, 0xfff0b8); b.rect(11, 0, 1, 16, 0xfff0b8); }
    b.bake(); tiles.set(id, b);
  }
  g.drawImage(b.cv, x, y);
}
function ambient(g: Ctx, b: Biome, cx: number, cy: number, t: number) {
  if (b.amb === 'none') return; g.fillStyle = b.amc; const n = b.amb === 'drip' ? 7 : 26;
  for (let i = 0; i < n; i++) {
    const h = (i * 97.13) % 1000; let x = (((h * 7 + Math.sin(t * 0.008 + i) * 30 - cx * 0.8) % VW) + VW) % VW, y = (((h * 3 + Math.cos(t * 0.011 + i * 2) * 16 - cy * 0.8) % VH) + VH) % VH;
    if (b.amb === 'fire' || b.amb === 'bubble') y = (((h * 3 - t * (0.3 + (i % 5) * 0.1) - cy * 0.8) % VH) + VH) % VH; if (b.amb === 'snow') y = (((h * 3 + t * (0.18 + (i % 5) * 0.07) - cy * 0.8) % VH) + VH) % VH; if (b.amb === 'drip') { y = ((t + h * 3) % 260) * 2.2 - 20; x = (((h * 7 - cx) % VW) + VW) % VW; }
    const a = b.amb === 'fly' ? Math.max(0, Math.sin(t * 0.04 + i * 2)) : 0.22 + 0.26 * Math.sin(t * 0.03 + i * 3); if (a <= 0.02) continue; g.globalAlpha = a; x = Math.round(x); y = Math.round(y);
    if (b.amb === 'bubble') { g.fillRect(x, y - 1, 2, 1); g.fillRect(x - 1, y, 1, 2); g.fillRect(x + 2, y, 1, 2); g.fillRect(x, y + 2, 2, 1); } else g.fillRect(x, y, i % 4 ? 1 : 2, b.amb === 'drip' ? 5 : i % 4 ? 1 : 2);
  } g.globalAlpha = 1;
}
let dk: HTMLCanvasElement | undefined;
/** Oscuridad con agujeros de luz. */
function shade(g: Ctx, f: Field, cx: number, cy: number, a: number) {
  if (!dk) { dk = document.createElement('canvas'); dk.width = VW; dk.height = VH; } const c = dk.getContext('2d')!; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, VW, VH); c.fillStyle = `rgba(6,4,14,${a})`; c.fillRect(0, 0, VW, VH); c.globalCompositeOperation = 'destination-out';
  const hole = (x: number, y: number, r: number) => { if (x < -r || y < -r || x > VW + r || y > VH + r) return; for (const [k, m] of [[1, 0.3], [0.8, 0.45], [0.55, 0.85]]) { c.fillStyle = `rgba(0,0,0,${m})`; c.beginPath(); c.arc(x, y, r * k, 0, 7); c.fill(); } };
  hole(f.p.x - cx, f.p.y - 10 - cy, (f.p.ab.brasa ? 118 : 50) + Math.sin(f.t * 0.1) * 2); for (const l of f.lights) hole(l.x - cx, l.y - cy, l.r + Math.sin(f.t * 0.13 + l.x) * 2); for (const q of f.projs) if (q.delay <= 0) hole(q.x - cx, q.y - cy, 18); g.drawImage(dk, 0, 0);
}
export function drawField(g: Ctx, f: Field) {
  const L = look(f), G = f.grid!, sh = () => f.shake > 0.3 ? Math.round((Math.random() - 0.5) * f.shake) : 0, cx = Math.round(f.cam), cy = Math.round(f.camY), t = f.t;
  g.fillStyle = '#0b0813'; g.fillRect(0, 0, VW, VH); g.save(); g.translate(sh(), sh());
  for (const l of L.back) g.drawImage(l.b.cv, Math.round(-cx * l.kx), Math.round(-cy * l.ky)); ambient(g, L.bio, cx, cy, t);
  g.translate(-cx, -cy); for (const o of f.objs) if (o.x > cx - 260 && o.x < cx + VW + 260) o.draw(g, f);
  const x0 = Math.max(0, Math.floor(cx / T)), x1 = Math.min(G.w - 1, x0 + 25), y0 = Math.max(0, Math.floor(cy / T)), y1 = Math.min(G.h - 1, y0 + 14);
  for (const r of f.rings) drawRing(g, r, f.hookTo === r, t);
  for (const e of f.foes) if (e.x > cx - 60 && e.x < cx + VW + 60) e.draw(g, f);
  f.p.draw(g, f);
  g.drawImage(L.ter.cv, cx, cy, VW, VH, cx, cy, VW, VH); // el suelo va por delante de los pies
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const k = G.at(x, y); if ('BXWG'.includes(k)) tile(g, k, x * T, y * T, (x * 7 + y * 3) & 1, k === 'B' ? L.bio.map : 0);
    else if (k === '~') { const top = G.at(x, y - 1) !== '~', [a, b] = L.bio.liquid, X = x * T, Y = y * T; g.globalAlpha = 0.8; g.fillStyle = hex(b); g.fillRect(X, Y + (top ? 5 : 0), T, top ? T - 5 : T); g.globalAlpha = 1; if (top) { g.fillStyle = hex(a); for (let i = 0; i < T; i += 2) g.fillRect(X + i, Y + 4 + Math.round(Math.sin((X + i) * 0.09 + t * 0.05) * 1.6), 2, 2); } else if ((x * 5 + y * 3 + (t >> 5)) % 7 === 0) { g.fillStyle = hex(a); g.globalAlpha = 0.5; g.fillRect(X + 4, Y + 7, 5, 1); g.globalAlpha = 1; } } }
  f.drawCoins(g); f.drawProjs(g); f.drawBeams(g);
  const h = f.p.hook; if (h) { g.fillStyle = '#e24a58'; const n = 30, k = Math.min(1, h.t / 6), ax = f.p.x, ay = f.p.y - 10, bx = ax + (h.x - ax) * k, by = ay + (h.y - ay) * k; for (let i = 0; i < n; i++) { const u = i / n; g.fillRect(Math.round(ax + (bx - ax) * u), Math.round(ay + (by - ay) * u + Math.sin(u * 9) * 3 * (1 - k)), 2, 2); } g.fillStyle = '#e8f0ff'; g.fillRect(Math.round(bx) - 2, Math.round(by) - 2, 4, 4); }
  for (const o of f.objs) o.over(g, f); f.drawParts(g); g.restore();
  for (const l of L.front) g.drawImage(l.b.cv, Math.round(-cx * l.kx), Math.round(-cy * l.ky));
  const dark = f.def.dark ?? 0; if (dark > 0) shade(g, f, cx, cy, dark); vignette(g);
  if (f.flag('boss.noche')) { g.globalAlpha = 0.13; g.fillStyle = '#ffd080'; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; }
}
