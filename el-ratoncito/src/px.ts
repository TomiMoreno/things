// Mini librería de pixel art: formas sombreadas por rampas de color, contorno automático y texto bitmap.
export type Ramp = readonly number[]; // de oscuro a claro, 0xRRGGBB
export type Fill = Ramp | number;
export type Ctx = CanvasRenderingContext2D;

const abgr = (h: number) => (0xff000000 | ((h & 255) << 16) | (h & 0xff00) | (h >> 16)) >>> 0;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);
const bay = (x: number, y: number) => BAYER[(y & 3) * 4 + (x & 3)];
export const hex = (n: number) => '#' + n.toString(16).padStart(6, '0');
export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export class Buf {
  d: Uint32Array; img: ImageData; cv: HTMLCanvasElement; cx: Ctx;
  private X = 0; private Y = 0; private c = 1; private s = 0; private a = 0; private sx = 1; private sy = 1; private px0 = 0; private py0 = 0;
  dither = 0.5;
  constructor(public w: number, public h: number, public ox = 0, public oy = 0) {
    this.cv = document.createElement('canvas'); this.cv.width = w; this.cv.height = h;
    this.cx = this.cv.getContext('2d')!;
    this.img = this.cx.createImageData(w, h);
    this.d = new Uint32Array(this.img.data.buffer);
  }
  clear() { this.d.fill(0); this.at(); return this; }
  /** Origen, rotación y escala para las formas siguientes. */
  at(x = 0, y = 0, rot = 0, sx = 1, sy = 1, px = 0, py = 0) { // (px,py): pivote del giro y la escala
    this.X = x + px; this.Y = y + py; this.px0 = px; this.py0 = py; this.a = rot; this.c = Math.cos(rot); this.s = Math.sin(rot); this.sx = sx; this.sy = sy; return this;
  }
  private tx(x: number, y: number) { x -= this.px0; y -= this.py0; return this.ox + this.X + x * this.sx * this.c - y * this.sy * this.s; }
  private ty(x: number, y: number) { x -= this.px0; y -= this.py0; return this.oy + this.Y + x * this.sx * this.s + y * this.sy * this.c; }
  raw(x: number, y: number, col: number) {
    x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = abgr(col);
  }
  px(x: number, y: number, col: number) { this.raw(Math.round(this.tx(x, y)), Math.round(this.ty(x, y)), col); }
  private shade(f: Fill, l: number, x: number, y: number) {
    if (typeof f === 'number') return abgr(f);
    const i = Math.floor(clamp(l * f.length + bay(x, y) * this.dither, 0, f.length - 0.01));
    return abgr(f[i]);
  }
  ell(cx: number, cy: number, rx: number, ry: number, f: Fill, rot = 0) {
    const x0 = this.tx(cx, cy), y0 = this.ty(cx, cy); rx *= Math.abs(this.sx); ry *= Math.abs(this.sy);
    const a = rot + this.a, c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry) + 1;
    // cada fila de la elipse es un tramo: se resuelve la cuadrática y se recorre solo eso
    const A = (c * c) / (rx * rx) + (s * s) / (ry * ry), B = c * s * (1 / (rx * rx) - 1 / (ry * ry)), C = (s * s) / (rx * rx) + (c * c) / (ry * ry);
    for (let y = Math.max(0, Math.floor(y0 - R)); y <= Math.min(this.h - 1, y0 + R); y++) {
      const dy = y - y0, D = (B * dy) ** 2 - A * (C * dy * dy - 1); if (D < -1e-6) continue; const m = x0 - (B * dy) / A, e = Math.sqrt(Math.max(0, D)) / A + 0.01;
      for (let x = Math.max(0, Math.ceil(m - e)), X = Math.min(this.w - 1, m + e); x <= X; x++) {
        const dx = x - x0, u = (dx * c + dy * s) / rx, v = (-dx * s + dy * c) / ry, q = u * u + v * v;
        if (q > 1) continue;
        const nx = u * c - v * s, ny = u * s + v * c;
        this.d[y * this.w + x] = this.shade(f, 0.42 - nx * 0.22 - ny * 0.42 + Math.sqrt(1 - q) * 0.22, x, y);
      }
    }
  }
  /** Pixel art escrito a mano; (x,y) = esquina superior izquierda. Admite giro y escala. */
  art(rows: readonly string[], pal: Record<string, number>, x: number, y: number) {
    const W = Math.max(...rows.map(r => r.length)), H = rows.length, P = [[x, y], [x + W, y], [x, y + H], [x + W, y + H]].map(([a, b]) => [this.tx(a, b), this.ty(a, b)]);
    const x0 = Math.floor(Math.min(...P.map(p => p[0]))) - 1, x1 = Math.max(...P.map(p => p[0])) + 1, y0 = Math.floor(Math.min(...P.map(p => p[1]))) - 1, y1 = Math.max(...P.map(p => p[1])) + 1;
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const dx = i - this.ox - this.X, dy = j - this.oy - this.Y, u = Math.round((dx * this.c + dy * this.s) / this.sx + this.px0 - x), v = Math.round((-dx * this.s + dy * this.c) / this.sy + this.py0 - y);
      const ch = rows[v]?.[u]; if (ch && ch !== '.') this.raw(i, j, pal[ch] ?? 0xff00ff);
    }
  }
  /** Cápsula (extremidad) con radio variable. */
  cap(ax: number, ay: number, bx: number, by: number, r1: number, r2: number, f: Fill) {
    const x1 = this.tx(ax, ay), y1 = this.ty(ax, ay), x2 = this.tx(bx, by), y2 = this.ty(bx, by);
    const k = (Math.abs(this.sx) + Math.abs(this.sy)) / 2; r1 *= k; r2 *= k;
    const vx = x2 - x1, vy = y2 - y1, L = vx * vx + vy * vy || 1e-6, R = Math.max(r1, r2) + 1;
    for (let y = Math.max(0, Math.floor(Math.min(y1, y2) - R)); y <= Math.min(this.h - 1, Math.max(y1, y2) + R); y++) {
      // solo el pedazo del eje que está a menos de R de esta fila puede pintarla
      let t0 = 0, t1 = 1; if (Math.abs(vy) > 1e-6) { const a = (y - R - y1) / vy, b = (y + R - y1) / vy; t0 = Math.max(0, Math.min(a, b)); t1 = Math.min(1, Math.max(a, b)); if (t0 > t1) continue; }
      const xa = x1 + vx * t0, xb = x1 + vx * t1;
      for (let x = Math.max(0, Math.floor(Math.min(xa, xb) - R)), X = Math.min(this.w - 1, Math.max(xa, xb) + R); x <= X; x++) {
        const t = clamp(((x - x1) * vx + (y - y1) * vy) / L, 0, 1), dx = x - x1 - vx * t, dy = y - y1 - vy * t;
        const r = r1 + (r2 - r1) * t, q = (dx * dx + dy * dy) / (r * r);
        if (q > 1) continue;
        this.d[y * this.w + x] = this.shade(f, 0.45 - (dx / r) * 0.22 - (dy / r) * 0.42 + Math.sqrt(1 - q) * 0.18, x, y);
      }
    }
  }
  /** Curva: lista de puntos unidos por cápsulas. */
  curve(p: number[][], r1: number, r2: number, f: Fill) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) this.cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], lerp(r1, r2, i / n), lerp(r1, r2, (i + 1) / n), f);
  }
  poly(p: number[][], f: Fill) {
    const q = p.map(([x, y]) => [this.tx(x, y), this.ty(x, y)]);
    const ys = q.map(v => v[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
    for (let y = Math.max(0, Math.ceil(y0)); y <= Math.min(this.h - 1, y1); y++) {
      const xs: number[] = [];
      for (let i = 0; i < q.length; i++) {
        const a = q[i], b = q[(i + 1) % q.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
      }
      xs.sort((a, b) => a - b);
      const l = 1 - (y - y0) / (y1 - y0 || 1);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.max(0, Math.round(xs[i])); x <= Math.min(this.w - 1, Math.round(xs[i + 1])); x++) this.d[y * this.w + x] = this.shade(f, l, x, y);
    }
  }
  line(ax: number, ay: number, bx: number, by: number, col: number, th = 1) {
    const x1 = this.tx(ax, ay), y1 = this.ty(ax, ay), x2 = this.tx(bx, by), y2 = this.ty(bx, by);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(lerp(x1, x2, i / n)), y = Math.round(lerp(y1, y2, i / n));
      for (let j = 0; j < th; j++) for (let k = 0; k < th; k++) this.raw(x + j, y + k, col);
    }
  }
  /** Marca (rasguño, grieta) que solo pinta donde ya hay dibujo. `lit`: borde claro de un lado. */
  scar(p: number[][], col: number, lit?: number) {
    const put = (x: number, y: number, c: number) => { if (x >= 0 && y >= 0 && x < this.w && y < this.h && this.d[y * this.w + x]) this.d[y * this.w + x] = abgr(c); };
    for (let i = 0; i + 1 < p.length; i++) {
      const x1 = this.tx(p[i][0], p[i][1]), y1 = this.ty(p[i][0], p[i][1]), x2 = this.tx(p[i + 1][0], p[i + 1][1]), y2 = this.ty(p[i + 1][0], p[i + 1][1]), n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
      for (let j = 0; j <= n; j++) { const x = Math.round(lerp(x1, x2, j / n)), y = Math.round(lerp(y1, y2, j / n)); if (lit !== undefined) put(x + 1, y + 1, lit); put(x, y, col); }
    }
  }
  /** Mordisco: borra lo dibujado en un óvalo. Usar antes del contorno, que bordea el agujero. */
  bite(cx: number, cy: number, r: number, ry = r) {
    const X = this.tx(cx, cy), Y = this.ty(cx, cy);
    for (let y = Math.max(0, Math.ceil(Y - ry)); y <= Math.min(this.h - 1, Y + ry); y++) for (let x = Math.max(0, Math.ceil(X - r)); x <= Math.min(this.w - 1, X + r); x++) if (((x - X) / r) ** 2 + ((y - Y) / ry) ** 2 <= 1) this.d[y * this.w + x] = 0;
  }
  /** Curita en cruz. */
  tape(x: number, y: number, k = 1) { for (const d of [-1, 1]) this.cap(x - 3 * k, y - 2 * k * d, x + 3 * k, y + 2 * k * d, 1.3 * k, 1.3 * k, [0xc89070, 0xf0c8a0, 0xffe4c4]); this.px(x, y, 0xa86848); }
  /** Rectángulo sin transformar (para escenarios). */
  rect(x: number, y: number, w: number, h: number, f: Fill) {
    x = Math.round(x + this.ox); y = Math.round(y + this.oy);
    for (let j = Math.max(0, y); j < Math.min(this.h, y + h); j++)
      for (let i = Math.max(0, x); i < Math.min(this.w, x + w); i++) this.d[j * this.w + i] = this.shade(f, 1 - (j - y) / h, i, j);
  }
  /** Resplandor tramado que aclara lo que ya hay dibujado. */
  glow(cx: number, cy: number, r: number, col: number, k: number) {
    const cr = col >> 16, cg = (col >> 8) & 255, cb = col & 255;
    for (let y = Math.max(0, Math.floor(cy - r)); y < Math.min(this.h, cy + r); y++)
      for (let x = Math.max(0, Math.floor(cx - r)); x < Math.min(this.w, cx + r); x++) {
        const q = 1 - Math.hypot(x - cx, y - cy) / r; if (q <= 0) continue;
        const m = (Math.floor(q * 6 + bay(x, y) * 0.9) / 6) * k; if (m <= 0) continue;
        const v = this.d[y * this.w + x]; if (!(v >>> 24)) continue;
        const R = v & 255, G = (v >> 8) & 255, B = (v >> 16) & 255;
        this.d[y * this.w + x] = (0xff000000 | (lerp(B, cb, m) << 16) | (lerp(G, cg, m) << 8) | lerp(R, cr, m)) >>> 0;
      }
  }
  outline(col: number) {
    const { w, h, d } = this, o = abgr(col), n = d.length, edge: number[] = [];
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      if (d[i]) { // pintado: sus vecinos vacíos son borde
        if (x > 0 && !d[i - 1]) edge.push(i - 1); if (x < w - 1 && !d[i + 1]) edge.push(i + 1); if (i >= w && !d[i - w]) edge.push(i - w); if (i + w < n && !d[i + w]) edge.push(i + w);
      }
    }
    for (const i of edge) d[i] = o; return this;
  }
  tint(col: number) { const c = abgr(col), d = this.d; for (let i = 0; i < d.length; i++) if (d[i]) d[i] = c; return this; }
  bake() { this.cx.putImageData(this.img, 0, 0); return this; }
  blit(g: Ctx, x: number, y: number, flip = false) {
    this.bake(); x = Math.round(x); y = Math.round(y);
    if (flip) { g.save(); g.translate(x, y); g.scale(-1, 1); g.drawImage(this.cv, -this.ox - 1, -this.oy); g.restore(); }
    else g.drawImage(this.cv, x - this.ox, y - this.oy);
  }
}

// ---------- Texto ----------
const F = '0000000000,00005F0000,0007000700,147F147F14,242A7F2A12,2313086462,3649562050,0000070000,001C224100,0041221C00,2A1C7F1C2A,08083E0808,0080703000,0808080808,0000606000,2010080402,3E5149453E,00427F4000,7249494946,2141494D33,1814127F10,2745454539,3C4A494931,4121110907,3649494936,464949291E,0000140000,0040340000,0008142241,1414141414,0041221408,0201590906,3E415D594E,7C1211127C,7F49494936,3E41414122,7F4141413E,7F49494941,7F09090901,3E41415173,7F0808087F,00417F4100,2040413F01,7F08142241,7F40404040,7F021C027F,7F0408107F,3E4141413E,7F09090906,3E4151215E,7F09192946,2649494932,03017F0103,3F4040403F,1F2040201F,3F4038403F,6314081463,0304780403,6159494D43,007F414141,0204081020,004141417F,0402010204,4040404040,0003070800,2054547840,7F28444438,3844444428,384444287F,3854545418,00087E0902,18A4A49C78,7F08040478,00447D4000,2040403D00,7F10284400,00417F4000,7C04780478,7C08040478,3844444438,FC18242418,18242418FC,7C08040408,4854545424,04043F4424,3C4040207C,1C2040201C,3C4030403C,4428102844,4C9090907C,4464544C44,0008364100,0000770000,0041360800,0201020402'.split(',');
const ACC: Record<string, [string, 'a' | 'n']> = { á: ['a', 'a'], é: ['e', 'a'], í: ['i', 'a'], ó: ['o', 'a'], ú: ['u', 'a'], ñ: ['n', 'n'], Á: ['A', 'a'], É: ['E', 'a'], Í: ['I', 'a'], Ó: ['O', 'a'], Ú: ['U', 'a'], Ñ: ['N', 'n'], ü: ['u', 'n'] };
const EXTRA: Record<string, string> = { '«': '0814081408', '»': '1408140800', '…': '4000400040', '—': '0808080808', '°': '0006090906' };
const TOP = 3; // filas extra para acentos en mayúsculas
const HGT = 12;
interface Glyph { w: number; on: boolean[] }
const glyphs = new Map<string, Glyph>();
function glyph(ch: string): Glyph {
  let g = glyphs.get(ch); if (g) return g;
  if (ch === ' ') { g = { w: 3, on: Array(3 * HGT).fill(false) }; glyphs.set(ch, g); return g; }
  const inv = ch === '¡' ? '!' : ch === '¿' ? '?' : '', acc = ACC[ch], base = inv || (acc ? acc[0] : ch);
  const code = EXTRA[base] ?? F[base.charCodeAt(0) - 32] ?? F[31];
  const pts: number[][] = [];
  for (let c = 0; c < 5; c++) {
    const v = parseInt(code.substr(c * 2, 2), 16);
    for (let r = 0; r < 8; r++) if (v & (1 << r)) {
      if (ch === 'í' && r === 0) continue;
      pts.push(inv ? [4 - c, 7 - r + TOP] : [c, r + TOP]);
    }
  }
  if (acc) {
    const y = ch === ch.toUpperCase() ? 0 : TOP;
    if (acc[1] === 'a') pts.push([3, y], [2, y + 1]); else pts.push([1, y], [2, y], [3, y]);
  }
  const x0 = Math.min(...pts.map(p => p[0])), w = Math.max(...pts.map(p => p[0])) - x0 + 1;
  const on = Array(w * HGT).fill(false); for (const [x, y] of pts) on[y * w + x - x0] = true;
  g = { w, on }; glyphs.set(ch, g); return g;
}
export const textW = (s: string, k = 1) => ([...s].reduce((a, c) => a + glyph(c).w + 1, 0) - 1) * k;

function scale2(on: boolean[], w: number, h: number) { // Scale2x: bordes suaves en títulos
  const at = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && on[y * w + x], o = Array(w * h * 4).fill(false);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const e = at(x, y), b = at(x, y - 1), d = at(x - 1, y), f = at(x + 1, y), v = at(x, y + 1), i = y * 2 * w * 2 + x * 2, W = w * 2;
    const m = b !== v && d !== f;
    o[i] = m && d === b ? d : e; o[i + 1] = m && b === f ? f : e; o[i + W] = m && d === v ? d : e; o[i + W + 1] = m && v === f ? f : e;
  }
  return o;
}
export interface TextOpt { col?: number; col2?: number; k?: 1 | 2 | 4; al?: 'l' | 'c' | 'r'; out?: number; alpha?: number }
const cache = new Map<string, HTMLCanvasElement>();
/** Dibuja texto; y es el borde superior de las mayúsculas. col2 = color inferior del degradado. */
export function text(g: Ctx, s: string, x: number, y: number, o: TextOpt = {}) {
  const k = o.k ?? 1, col = o.col ?? 0xf4ead8, key = [s, k, col, o.col2, o.out].join('|');
  let c = cache.get(key);
  if (!c) {
    let w = textW(s) + 2, h = HGT + 2, on: boolean[] = Array(w * h).fill(false), px = 1;
    for (const ch of s) { const q = glyph(ch); for (let j = 0; j < HGT; j++) for (let i = 0; i < q.w; i++) if (q.on[j * q.w + i]) on[(j + 1) * w + px + i] = true; px += q.w + 1; }
    for (let q = 1; q < k; q *= 2) { on = scale2(on, w, h); w *= 2; h *= 2; }
    const b = new Buf(w, h);
    const top = (TOP + 1) * k, bot = top + 7 * k;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (on[j * w + i]) b.raw(i, j, o.col2 !== undefined && (j - top) / (bot - top) + bay(i, j) * 0.3 > 0.5 ? o.col2 : col);
    if (o.out !== undefined) b.outline(o.out);
    c = b.bake().cv; if (cache.size > 400) cache.clear(); cache.set(key, c);
  }
  const W = c.width - 2 * k, X = o.al === 'c' ? x - W / 2 : o.al === 'r' ? x - W : x;
  if (o.alpha !== undefined) g.globalAlpha = clamp(o.alpha, 0, 1);
  g.drawImage(c, Math.round(X - k), Math.round(y - (TOP + 1) * k));
  g.globalAlpha = 1;
}
