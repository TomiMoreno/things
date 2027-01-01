// Colisiones por baldosas para los cuartos del modo Historia.
import type { Player } from './player';
import type { Box, Plat, World } from './world';

export const T = 16;
/** '#' sólido  '=' plataforma que se atraviesa desde abajo  '^' 'v' púas  '~' líquido que lastima
 *  'X' piso frágil (Dedal)  'B' pared floja (aguja)  'W' telaraña (Brasa)  'G' reja (palanca o pelea)  '.' aire */
const SOLID = new Set(['#', 'X', 'B', 'W', 'G']), BAD = new Set(['^', 'v', '~']);
export class Grid {
  w: number; h: number; c: string[][];
  constructor(rows: string[]) { this.c = rows.map(r => [...r]); this.h = rows.length; this.w = rows[0].length; }
  /** Fuera del cuarto se repite el borde: una salida sigue abierta y una pared sigue siendo pared. */
  at(x: number, y: number) { return this.c[y < 0 ? 0 : y >= this.h ? this.h - 1 : y][x < 0 ? 0 : x >= this.w ? this.w - 1 : x]; }
  solid(x: number, y: number) { return SOLID.has(this.at(x, y)); }
  /** ¿Es sólido este punto en píxeles? */
  hit(px: number, py: number) { return this.solid(Math.floor(px / T), Math.floor(py / T)); }
  set(x: number, y: number, v: string) { this.c[y][x] = v; }
  /** ¿Toca alguna baldosa sólida esta caja? */
  box(b: Box) { for (let y = Math.floor(b.y / T); y <= Math.floor((b.y + b.h - 0.01) / T); y++) for (let x = Math.floor(b.x / T); x <= Math.floor((b.x + b.w - 0.01) / T); x++) if (this.solid(x, y)) return true; return false; }
  /** Baldosa dañina que toca la caja. Las púas tienen margen: el roce con el borde no cuenta. */
  bad(b: Box) {
    for (let y = Math.floor(b.y / T); y <= Math.floor((b.y + b.h) / T); y++) for (let x = Math.floor(b.x / T); x <= Math.floor((b.x + b.w) / T); x++) {
      const k = this.at(x, y); if (!BAD.has(k)) continue; const X = x * T + 3, Y = y * T + (k === 'v' ? 0 : 6);
      if (b.x < X + T - 6 && b.x + b.w > X && b.y < Y + T - 6 && b.y + b.h > Y) return { x, y, k };
    } return null;
  }
  /** Primer píxel de suelo por debajo de un punto. */
  floor(px: number, py: number) { const x = Math.floor(px / T); let y = Math.max(0, Math.floor(py / T)); while (y < this.h && !this.solid(x, y) && this.at(x, y) !== '=') y++; return y * T; }
  /** Camino libre entre dos puntos (para que un enemigo no vea a través de las paredes). */
  clear(x1: number, y1: number, x2: number, y2: number) { const n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 7); for (let i = 1; i < n; i++) if (this.hit(x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n)) return false; return true; }

  /** Mueve una caja de medio ancho hw y alto h con los pies en (x, y). Devuelve con qué chocó. */
  move(o: { x: number; y: number }, dx: number, dy: number, hw: number, h: number, drop = false, plats: Plat[] = []) {
    let wall = 0, ground = false, roof = false; const e = 0.01;
    if (dx) {
      const s = Math.sign(dx), nx = o.x + dx, tx = Math.floor((nx + s * hw - (s < 0 ? 0 : e)) / T); let hit = false;
      for (let y = Math.floor((o.y - h) / T); y <= Math.floor((o.y - e) / T); y++) if (this.solid(tx, y)) hit = true;
      if (hit) { o.x = s > 0 ? tx * T - hw : (tx + 1) * T + hw; wall = s; } else o.x = nx;
    }
    if (dy) {
      const ny = o.y + dy, x0 = Math.floor((o.x - hw + e) / T), x1 = Math.floor((o.x + hw - e) / T);
      if (dy > 0) {
        const ty = Math.floor((ny - e) / T); let hit = false;
        for (let x = x0; x <= x1; x++) if (this.solid(x, ty) || (!drop && this.at(x, ty) === '=' && ty < this.h && o.y <= ty * T + e)) hit = true;
        let Y = hit ? ty * T : ny; if (hit) ground = true;
        if (!drop) for (const q of plats) if (o.y <= q.y + Math.max(0, q.vy ?? 0) + 0.6 && Y >= q.y && o.x > q.x - 3 && o.x < q.x + q.w + 3) { Y = q.y; ground = true; }
        o.y = Y;
      } else {
        const ty = Math.floor((ny - h) / T); let hit = false; for (let x = x0; x <= x1; x++) if (this.solid(x, ty)) hit = true;
        if (hit) { // si la cabeza apenas roza una esquina, se corre en vez de chocar
          for (const s of [-1, 1]) for (let i = 1; i <= 4; i++) { const X = o.x + s * i; if (hit && !this.box({ x: X - hw + e, y: ny - h, w: hw * 2 - 2 * e, h })) { o.x = X; hit = false; } }
        }
        if (hit) { o.y = (ty + 1) * T + h; roof = true; } else o.y = ny;
      }
    }
    return { wall, ground, roof };
  }
  /** Paredes pegadas al ratón: -1, 0 o 1. */
  side(p: Player) { for (const s of [p.face, -p.face]) if (this.hit(p.x + s * 6, p.y - 4) && this.hit(p.x + s * 6, p.y - 11)) return s; return 0; }
}
export type GridWorld = World & { grid: Grid };
