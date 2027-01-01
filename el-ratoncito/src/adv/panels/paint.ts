import { Buf, clamp, hex, lerp, type Ctx, type Ramp } from '../../px';

export type Panel = (g: Ctx, t: number) => void;
export const ink = 0x150d1e, gold = [0x6f3843, 0xb3653c, 0xe79949, 0xffd984, 0xfff0b0];
export const { sin, cos, round, PI } = Math;
export const ease = (t: number, delay: number, n: number) => { const u = clamp((t - delay) / n, 0, 1); return u * u * (3 - 2 * u); };
export function mix(a: number, b: number, t: number) {
  const c = (s: number) => round(lerp(a >> s & 255, b >> s & 255, t)) << s;
  return c(16) | c(8) | c(0);
}
export const ramp = (a: number, b: number, n = 9) => Array.from({ length: n }, (_, i) => mix(a, b, i / (n - 1)));
export function random(seed = 71) { return (n = 1) => (seed = seed * 16807 % 2147483647) / 2147483647 * n; }

// Se conservan sólo las capas y las poses del cuadro actual.
const memo = new Map<string, Buf>();
let current: Panel | undefined;
export function frame(draw: Panel): Panel {
  return (g, t) => {
    if (current !== draw) { memo.clear(); current = draw; }
    g.save(); g.imageSmoothingEnabled = false;
    draw(g, t); g.drawImage(layer('bordes', b => {
      const grad = b.cx.createRadialGradient(192, 98, 65, 192, 98, 223);
      grad.addColorStop(0, '#10092100'); grad.addColorStop(1, '#10092180');
      b.cx.fillStyle = grad; b.cx.fillRect(0, 0, 384, 216);
    }, true).cv, 0, 0);
    g.restore();
  };
}
export function sprite(id: string, w: number, h: number, x: number, y: number, paint: (b: Buf) => void, outline = false, canvas = false) {
  let b = memo.get(id);
  if (!b) {
    b = new Buf(w, h, x, y); b.dither = 0.32; paint(b);
    if (outline) b.outline(ink);
    if (!canvas) b.bake();
    memo.set(id, b);
  }
  return b;
}
export const layer = (id: string, draw: (b: Buf) => void, canvas = false) => sprite(id, 384, 216, 0, 0, draw, false, canvas);
export function put(g: Ctx, b: Buf, x = 0, y = 0, alpha = 1, k = 1, ky = k, angle = 0) {
  if (alpha <= 0) return;
  g.save(); g.globalAlpha = alpha; g.translate(round(x), round(y)); if (angle) g.rotate(angle);
  g.scale(k, ky); g.drawImage(b.cv, -b.ox, -b.oy); g.restore();
}
export function light(g: Ctx, x: number, y: number, r: number, c: number, alpha: number, ry = r) {
  const b = sprite('l' + c, 96, 96, 48, 48, b => {
    const l = b.cx.createRadialGradient(48, 48, 0, 48, 48, 48);
    l.addColorStop(0, hex(c)); l.addColorStop(0.5, hex(c) + '58'); l.addColorStop(1, hex(c) + '00');
    b.cx.fillStyle = l; b.cx.fillRect(0, 0, 96, 96);
  }, false, true);
  g.save(); g.globalCompositeOperation = 'lighter'; put(g, b, x, y, alpha, r / 48, ry / 48); g.restore();
}
export function motes(g: Ctx, t: number, x = 0, w = 384, c = '#ffdfaa', n = 33, drift = 0) {
  g.save(); g.fillStyle = c;
  for (let i = 0; i < n; i++) {
    const a = t / 44 + i * 7.1, u = (i * 0.617 + t * (0.0004 + i % 4 * 0.00013)) % 1;
    g.globalAlpha = (0.45 + 0.36 * sin(a)) * sin(PI * u);
    g.fillRect(round(x + (i * 0.391 % 1) * w + 6 * sin(a / 2) + drift * u), round(13 + u * 174), i % 6 ? 1 : 2, 1);
  }
  g.restore();
}
export function spark(g: Ctx, x: number, y: number, a: number, col = '#fffcd6', r = 2) {
  if (a < 0.05) return;
  g.save(); g.fillStyle = col; g.globalAlpha = a; x = round(x); y = round(y);
  const s = round(a * r); g.fillRect(x - s, y, s * 2 + 1, 1); g.fillRect(x, y - s, 1, s * 2 + 1); g.restore();
}
export function boards(b: Buf, y: number, color: Ramp, n = 16) {
  const R = random();
  b.rect(0, y, 384, 216 - y, color);
  for (let j = y; j < 216; j += n) {
    b.rect(0, j, 384, 1, color[0]); b.rect(0, j + 1, 384, 1, color[color.length - 1]);
    for (let i = 0; i < 24; i++) b.rect(R(384), j + 2 + R(n - 3), 3 + R(28), 1, color[Math.floor(R(color.length))]);
    for (let x = R(120); x < 384; x += 97 + R(70)) { b.rect(x, j, 1, n, color[0]); b.px(x - 3, j + 4, color[0]); }
  }
}
export function frameBox(b: Buf, x: number, y: number, w: number, h: number, cols: Ramp, inside: Ramp | number) {
  b.rect(x, y, w, h, cols[0]); b.rect(x + 1, y + 1, w - 2, h - 3, cols);
  b.rect(x + 4, y + 4, w - 8, h - 7, cols[cols.length - 1]); b.rect(x + 4, y + 4, w - 8, h - 8, cols[0]);
  b.rect(x + 5, y + 6, w - 10, h - 11, inside);
}
export function windowPane(b: Buf, x: number, y: number, w: number, h: number, day: boolean) {
  const f = day ? [0x9c5252, 0xd88962, 0xffd185] : [0x191735, 0x454071, 0x929ed6], R = random();
  frameBox(b, x, y, w, h, f, day ? ramp(0xfff6c6, 0x73cedc) : ramp(0xc084ba, 0x333575));
  for (let i = 0; i < 40; i++) b.px(x + 6 + R(w - 12), y + 6 + R(h - 14), day ? 0xfffbea : 0xc8eafa);
  if (!day) { b.glow(x + w * 0.32, y + h * 0.4, 43, 0x8ae8ff, 0.54); b.ell(x + w * 0.32, y + h * 0.4, w * 0.13, w * 0.13, [0xb9e9f6, 0xfff9df]); }
  for (let i = 6; i < w - 6; i += 7) {
    const z = 5 + R(h * 0.17); b.rect(x + i, y + h - z - 5, 6, z, day ? 0xefac7f : 0x474578);
  }
  b.rect(x + w / 2 - 2, y + 3, 4, h - 6, f[0]); b.rect(x + w / 2 + 1, y + 3, 1, h - 6, f[2]);
  b.rect(x + 3, y + h * 0.55, w - 6, 4, f); b.rect(x - 4, y + h - 3, w + 8, 6, f);
  for (const d of [-1, 1]) {
    const X = x + (d < 0 ? w : 0);
    for (let i = 0; i < 3; i++) {
      const u = X - d * i * 5;
      b.poly([[u - d * 9, y - 5], [u + d * w * 0.26, y - 5], [u + d * 4, y + h * 0.66], [u + d * 11, y + h + 13], [u - d * 10, y + h + 10]], day ? [0xe98268, 0xfaa87d, 0xffdd9c] : [0x302249, 0x453268, 0x614678]);
    }
    b.rect(X - 12, y + h * 0.65, 17, 4, gold);
  }
}
