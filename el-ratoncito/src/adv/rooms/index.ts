// El plano de la casa. Cada cuarto ocupa pantallas de 24 x 14 baldosas; las salidas son huecos en el borde que coinciden con el vecino.
import type { RoomDef } from '../field';
import { ABAJO } from './abajo';
import { ARRIBA } from './arriba';
export const ROOMS: RoomDef[] = [...ABAJO, ...ARRIBA];
export const ROOM = Object.fromEntries(ROOMS.map(r => [r.id, r])) as Record<string, RoomDef>;
const CELL = new Map<string, RoomDef>();
export const size = (r: RoomDef) => r.boss ? { w: 1, h: 1 } : { w: Math.round(r.map[0].length / 24), h: Math.round(r.map.length / 14) };
for (const r of ROOMS) { const s = size(r); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) CELL.set(`${r.x + x},${r.y + y}`, r); }
export const cellAt = (x: number, y: number) => CELL.get(`${x},${y}`);
