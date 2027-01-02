// El golpe final a un jefe: un instante en silueta, un acercamiento en cámara lenta y de vuelta a la pelea. Vale para los dos modos.
import { clamp, type Ctx } from './px';
import { VH, VW, type World } from './world';

/** Cuántos pasos dura, contados desde el último golpe. */
export const CIERRE = 92;
const ENTERO = new Set(['gato', 'noche']); // no entran en un acercamiento: ocupan toda la pantalla
let A: HTMLCanvasElement | undefined, B: HTMLCanvasElement | undefined;
const lienzo = () => { const c = document.createElement('canvas'); c.width = VW; c.height = VH; c.getContext('2d')!.imageSmoothingEnabled = false; return c; };
function silueta(g: Ctx, col: string, f: (c: Ctx) => void) {
  const c = (A ??= lienzo()).getContext('2d')!; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, VW, VH); c.save(); f(c); c.restore(); c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, VW, VH); g.drawImage(A, 0, 0);
}
/** Se llama después de dibujar el mundo. Devuelve true mientras hay que esconder los marcadores. */
export function cierre(g: Ctx, w: World, id: string) {
  const F = w.fin; if (w.phase !== 'win' || !F || F >= CIERRE) return false;
  const b = w.boss, cam = Math.round(w.cam), h = b.hurt()[0], bx = clamp((h ? h.x + h.w / 2 : b.x) - cam, 0, VW), by = clamp(h ? h.y + h.h / 2 : b.y - 20, 20, 190), px = w.p.x - cam, py = w.p.y - 10;
  if (F <= 11) { // instante congelado: todo negro, el jefe en blanco, el Ratoncito en rojo y el tajo que cruza
    g.fillStyle = F < 8 ? '#0b0813' : '#3a0c20'; g.fillRect(0, 0, VW, VH); const boss = (c: Ctx) => { c.translate(-cam, 0); (b as unknown as { drawBack?(g: Ctx, w: World): void }).drawBack?.(c, w); b.draw(c, w); };
    silueta(g, '#fff4e0', boss); silueta(g, '#e24a58', c => { c.translate(-cam, 0); w.p.draw(c, w); });
    const dx = bx - px || 1, dy = by - py, d = Math.hypot(dx, dy), ux = dx / d, uy = clamp(dy / d, -0.5, 0.5), k = F < 4 ? F / 3 : 1, gr = F < 4 ? 5 : Math.max(1, 6 - (F - 4) * 0.7);
    for (let s = -420 * k; s < 420 * k; s += 1.5) { const q = gr * (1 - Math.abs(s) / 440); g.fillStyle = '#0b0813'; g.fillRect(Math.round(bx + ux * s), Math.round(by + uy * s - q - 1), 2, Math.round(q * 2) + 3); g.fillStyle = '#ffffff'; g.fillRect(Math.round(bx + ux * s), Math.round(by + uy * s - q / 2), 2, Math.max(1, Math.round(q))); }
    g.fillStyle = '#e24a58'; for (let i = 0; i < 12; i++) { const a = i * 0.5236 + 0.2, r = 34 + F * 7 + (i * 29) % 22; for (let j = 0; j < 14; j += 2) g.fillRect(Math.round(bx + Math.cos(a) * (r + j)), Math.round(by + Math.sin(a) * (r + j)), 2, 2); } return true;
  }
  const out = clamp((F - 66) / 14, 0, 1), e = out * out * (3 - 2 * out);
  if (!ENTERO.has(id)) { const k = 2 - e; if (k > 1.01) { const mx = (bx * 2 + px) / 3, my = Math.min(by, 150), c = (B ??= lienzo()).getContext('2d')!; c.clearRect(0, 0, VW, VH); c.drawImage(g.canvas, 0, 0, g.canvas.width, g.canvas.height, 0, 0, VW, VH);
    const W = VW / k, H = VH / k, sx = clamp(mx - W / 2, 0, VW - W), sy = clamp(my - H / 2, 0, VH - H); g.save(); g.imageSmoothingEnabled = false; g.drawImage(B, Math.round(sx), Math.round(sy), W, H, 0, 0, VW, VH); g.restore(); } }
  const fl = 1 - (F - 11) / 7; if (fl > 0) { g.globalAlpha = fl * 0.8; g.fillStyle = '#fff4e0'; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; }
  const bar = Math.round(24 * clamp((F - 11) / 6, 0, 1) * (1 - clamp((F - 76) / 14, 0, 1))); g.fillStyle = '#0b0813'; g.fillRect(0, 0, VW, bar); g.fillRect(0, VH - bar, VW, bar); return true;
}
