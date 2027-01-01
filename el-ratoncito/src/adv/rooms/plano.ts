// Herramienta para describir cuartos con rectángulos en vez de dibujarlos letra por letra.
// Medidas en baldosas de 16 px; cada pantalla mide 24 x 14. El piso normal está en la fila 12 (de la última pantalla).
import type { RoomDef } from '../field';

export class Plan {
  c: string[][]; e: Record<string, string> = {}; private n = 0xe000; W: number; H: number;
  constructor(w: number, h: number) { this.W = w * 24; this.H = h * 14; this.c = Array.from({ length: this.H }, (_, y) => Array.from({ length: this.W }, (_, x) => x === 0 || x === this.W - 1 || y === 0 || y >= this.H - 2 ? '#' : '.')); }
  fill(x: number, y: number, w: number, h: number, k: string) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (this.c[j]?.[i] !== undefined) this.c[j][i] = k; return this; }
  /** Sólido. */ s(x: number, y: number, w: number, h: number) { return this.fill(x, y, w, h, '#'); }
  /** Aire. */ a(x: number, y: number, w: number, h: number) { return this.fill(x, y, w, h, '.'); }
  /** Plataformas: tríos x, y, ancho. */ p(...q: number[]) { for (let i = 0; i < q.length; i += 3) this.fill(q[i], q[i + 1], q[i + 2], 1, '='); return this; }
  /** Púas de piso / de techo. */ k(x: number, y: number, w: number) { return this.fill(x, y, w, 1, '^'); } v(x: number, y: number, w: number) { return this.fill(x, y, w, 1, 'v'); }
  /** Líquido. */ q(x: number, y: number, w: number) { return this.fill(x, y, w, 1, '~'); }
  /** Salidas: izquierda y derecha con los pies en la fila r. */ l(r: number) { return this.a(0, r - 2, 1, 3); } r(r: number) { return this.a(this.W - 1, r - 2, 1, 3); }
  /** Salida por el techo. */ u(x: number, w = 3) { return this.a(x, 0, w, 1); }
  /** Salida por el piso; con tapa de tablas que se atraviesa (abajo + saltar). */ d(x: number, w = 3, cap = true) { this.a(x, this.H - 2, w, 2); return cap ? this.fill(x, this.H - 2, w, 1, '=') : this; }
  /** Argollas. */ o(...q: number[]) { for (let i = 0; i < q.length; i += 2) this.fill(q[i], q[i + 1], 1, 1, 'O'); return this; }
  /** Objeto o bicho, parado en la baldosa (x, y). */ t(s: string, x: number, y: number) { const k = String.fromCharCode(this.n++); this.e[k] = s; return this.fill(x, y, 1, 1, k); }
  gate(f: string, x: number, y: number, w: number, h: number) { this.e.G = f; return this.fill(x, y, w, h, 'G'); } gate2(f: string, x: number, y: number, w: number, h: number) { this.e.H = f; return this.fill(x, y, w, h, 'H'); }
}
export function room(id: string, biome: string, x: number, y: number, w: number, h: number, f: (b: Plan) => void, o: Partial<RoomDef> = {}): RoomDef { const b = new Plan(w, h); f(b); return { id, biome, x, y, map: b.c.map(r => r.join('')), e: b.e, ...o }; }
export const arena = (boss: string, biome: string, x: number, y: number, exits: string): RoomDef => ({ id: 'b_' + boss, biome, x, y, map: [], boss, exits });
