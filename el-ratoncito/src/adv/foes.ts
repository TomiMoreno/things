// Registro de bichos.
import type { Foe } from './field';
import { Hormiga } from './foes/hormiga';
import { ABAJO } from './foes/abajo';
import { ARRIBA } from './foes/arriba';

export type FoeKind = new (x: number, y: number) => Foe;
export const FOE: Record<string, FoeKind> = { hormiga: Hormiga, ...ABAJO, ...ARRIBA };
