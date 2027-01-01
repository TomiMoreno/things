// Cómo se ve cada zona de la casa: fondos con paralaje y dibujo de las baldosas.
import type { Grid } from '../grid';
import { Buf, type Ramp } from '../px';
import { ABAJO } from './bio/abajo';
import { ARRIBA } from './bio/arriba';

/** Capa de fondo. Se dibuja en (-cam.x * kx, -cam.y * ky). Debe cubrir al menos VW + (W - VW) * kx por VH + (H - VH) * ky. */
export interface Layer { b: Buf; kx: number; ky: number }
export type Rnd = (a?: number, b?: number) => number; // R() 0..1, R(a) 0..a, R(a, b) entre a y b; siempre igual para el mismo cuarto
export interface Biome {
  name: string; mus: string; // cartel al entrar y partitura
  amb: 'dust' | 'fire' | 'drip' | 'fly' | 'bubble' | 'snow' | 'none'; amc: string; // partículas de ambiente
  liquid: [top: number, body: number]; map: number; // color del líquido '~' y del cuarto en el mapa
  /** Fondos, del más lejano al más cercano. W y H: tamaño del cuarto en píxeles. */
  back(W: number, H: number, R: Rnd, G: Grid): Layer[];
  /** Pinta en un lienzo transparente del tamaño del cuarto las baldosas '#', '=', '^' y 'v'. */
  terrain(b: Buf, G: Grid, R: Rnd): void;
  /** Siluetas por delante de todo (opcional). kx, ky > 1. */
  front?(W: number, H: number, R: Rnd): Layer[];
}
export const size = (W: number, H: number, kx: number, ky: number) => [Math.ceil(384 + (W - 384) * kx), Math.ceil(216 + (H - 216) * ky)] as const;
/** Zona genérica: sirve hasta que cada una tenga su dibujo propio. */
export function plain(name: string, mus: string, map: number, wall: Ramp, tile: Ramp): Biome {
  return { name, mus, map, amb: 'dust', amc: '#8ea8e8', liquid: [0x9ad8f0, 0x2f6fae],
    back(W, H) { const [w, h] = size(W, H, 0.5, 0.5), b = new Buf(w, h); b.dither = 1; b.rect(0, 0, w, h, wall); return [{ b, kx: 0.5, ky: 0.5 }]; },
    terrain(b, G) {
      for (let y = 0; y < G.h; y++) for (let x = 0; x < G.w; x++) { const k = G.at(x, y), X = x * 16, Y = y * 16; if (k === '#') { const top = !G.solid(x, y - 1); b.rect(X, Y, 16, 16, tile[1]); if (top) { b.rect(X, Y, 16, 3, tile[3]); b.rect(X, Y + 3, 16, 1, tile[2]); } if (!G.solid(x - 1, y)) b.rect(X, Y, 1, 16, tile[2]); if (!G.solid(x + 1, y)) b.rect(X + 15, Y, 1, 16, tile[0]); } if (k === '=') { b.rect(X, Y, 16, 5, tile[2]); b.rect(X, Y, 16, 2, tile[3]); } if (k === '^') for (let i = 0; i < 4; i++) b.poly([[X + i * 4, Y + 16], [X + i * 4 + 2, Y + 5], [X + i * 4 + 4, Y + 16]], [0x6a7698, 0xe8f0ff]); if (k === 'v') for (let i = 0; i < 4; i++) b.poly([[X + i * 4, Y], [X + i * 4 + 2, Y + 11], [X + i * 4 + 4, Y]], [0xe8f0ff, 0x6a7698]); }
    } };
}
export const BIOME: Record<string, Biome> = { ...ABAJO, ...ARRIBA };
