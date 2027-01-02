// La gente de la casa: cómo se ve cada uno y qué dice según lo que ya pasó.
import type { Skin } from '../player';
import { Buf, type Ctx } from '../px';
import type { Field } from './field';
import type { Save } from './state';

const skin = (fur: [number, number, number], cape: [number, number, number, number], hem: number, c = 0xfffaf2): Skin => ({
  art: { W: fur[2], w: fur[1], d: fur[0], p: 0xe88a98, P: 0xf8b4b4, c, n: 0xe0566e, b: 0xf6b9b4, e: 0x1c1226, h: 0xffffff }, fur, paw: [0xc86c80, 0xf0a0a4], cape, hem, eye: 0x1c1226,
});
export const SKIN: Record<string, Skin> = {
  hebra: skin([0x7c7c90, 0xa8a8ba, 0xd4d4e0], [0x2c2450, 0x4a3c80, 0x6c5cb0, 0x9a8ad8], 0xe8d8ff),
  tito: skin([0x5a3c2c, 0x8a5e40, 0xb88458], [0x1c4434, 0x2c6c4c, 0x48a06c, 0x80d098], 0xffe08a, 0xf0d8b0),
  filo: skin([0x3a3440, 0x5a5262, 0x807888], [0x4a3420, 0x785430, 0xa87c48, 0xd8ac70], 0xffe0a0, 0xb8b0c0),
  pelusa: skin([0xa88868, 0xd4b490, 0xf4dcb8], [0x8a3a60, 0xc05c88, 0xe888b0, 0xffb8d0], 0xffffff),
  nuez: skin([0x6a5044, 0x94745e, 0xc09c80], [0x7a5420, 0xb07c30, 0xe0a84c, 0xffd888], 0xffffff, 0xf0e0c8),
  chispa: skin([0x8a8078, 0xb8b0a8, 0xe8e4dc], [0x1c4a6a, 0x2c78a0, 0x50a8cc, 0x98dcf0], 0xffffff),
  rufian: skin([0x3c3038, 0x5c4a50, 0x84706c], [0x14141e, 0x26263a, 0x3c3c5a, 0x5c5c84], 0xe8c060, 0xb8a090),
};
export interface NpcDef { name: string; skin?: Skin; low?: boolean; verb?: string; gone?: (s: Save) => boolean; draw?: (g: Ctx, x: number, y: number, face: number, t: number, f: Field) => void; extra?: (g: Ctx, x: number, y: number, face: number, t: number) => void }
const r = (g: Ctx, c: string, x: number, y: number, w: number, h: number) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
let bolita: Buf | undefined;
function bartolo(g: Ctx, x: number, y: number, face: number, t: number) {
  const b = (bolita ??= new Buf(50, 40, 25, 34)).clear(), k = Math.sin(t * 0.05) * 0.6; for (let i = 0; i < 5; i++) b.cap(-9 + i * 4.5, -4, -9 + i * 4.5, 0, 0.9, 0.6, 0x3a4660);
  b.ell(-1, -9 - k * 0.5, 13, 9, [0x2c3650, 0x4a5a80, 0x7a8cb4, 0xb8c8e4]); for (let i = -2; i <= 2; i++) b.curve([[i * 4.6 - 1, -17 + Math.abs(i) * 1.6], [i * 5 - 2.5, -8], [i * 4.6 - 1, -1]], 0.5, 0.5, 0x2c3650);
  b.ell(12, -8 - k, 5, 5, [0x4a5a80, 0x8c9cc4, 0xd0dcf0]); b.px(14, -9 - Math.round(k), 0x150d1e); b.px(14, -8 - Math.round(k), 0x150d1e); b.curve([[13, -13], [17, -17], [20, -16]], 0.5, 0.5, 0x4a5a80); b.ell(-10, -17, 5, 5, [0x7a3a28, 0xb86440, 0xe89868]); b.line(-13, -17, -7, -17, 0xffe0a0); // mochila
  b.outline(0x150d1e); b.blit(g, x, y, face < 0);
}
export const NPCS: Record<string, NpcDef> = {
  hebra: { name: 'Abuela Hebra', skin: SKIN.hebra, extra: (g, x, y, f) => { r(g, '#e8c060', x + f * 3 - 2, y - 17, 5, 1); r(g, '#e8c060', x + f * 3 - 2, y - 14, 5, 1); r(g, '#e8c060', x + f * 3 - 3, y - 16, 1, 2); r(g, '#e8c060', x + f * 3 + 3, y - 16, 1, 2); } },
  tito: { name: 'Tito Carretel', skin: SKIN.tito, verb: 'Comprar', extra: (g, x, y, f) => { r(g, '#150d1e', x - 8 + f, y - 23, 17, 3); r(g, '#8a5a30', x - 7 + f, y - 22, 15, 1); r(g, '#150d1e', x - 5 + f, y - 29, 11, 7); r(g, '#c08848', x - 4 + f, y - 28, 9, 6); r(g, '#e2434c', x - 4 + f, y - 24, 9, 2); } },
  filo: { name: 'Filo', skin: SKIN.filo, extra: (g, x, y, f) => { r(g, '#c8d4f0', x + f * 2 - 4, y - 17, 9, 2); r(g, '#150d1e', x + f * 2 - 4, y - 15, 9, 1); } },
  pelusa: { name: 'Doña Pelusa', skin: SKIN.pelusa, extra: (g, x, y, f) => { r(g, '#ffffff', x - 3 + f * 2, y - 6, 6, 5); r(g, '#e888b0', x - 3 + f * 2, y - 6, 6, 1); } },
  nuez: { name: 'Nuez', skin: SKIN.nuez, extra: (g, x, y, f) => { r(g, '#150d1e', x - 6 + f, y - 24, 13, 4); r(g, '#8a5a2c', x - 5 + f, y - 23, 11, 2); r(g, '#150d1e', x - 4 + f, y - 26, 9, 3); r(g, '#c08c4c', x - 3 + f, y - 25, 7, 2); r(g, '#5a3418', x + f, y - 28, 1, 3); } },
  chispa: { name: 'Chispa', skin: SKIN.chispa, extra: (g, x, y, f) => { r(g, '#150d1e', x - 6 + f, y - 26, 13, 6); r(g, '#2c78a0', x - 5 + f, y - 25, 11, 4); for (const q of [-3, 0, 3]) r(g, '#e8f4fc', x + q + f, y - 25, 1, 2); r(g, '#150d1e', x + (f > 0 ? 3 : -9), y - 21, 7, 2); r(g, '#70c0dc', x + (f > 0 ? 4 : -8), y - 21, 5, 1); } },
  rufian: { name: 'Rufián', skin: SKIN.rufian, low: true, gone: s => !!s.fl['boss.rata'] || !s.fl['boss.cuca'], extra: hat },
  rufian2: { name: 'Rufián', skin: SKIN.rufian, low: true, gone: s => !s.fl['boss.rata'], extra: hat },
  bartolo: { name: 'Bartolo', low: true, draw: bartolo }, bartolo2: { name: 'Bartolo', low: true, draw: bartolo }, bartolo3: { name: 'Bartolo', low: true, draw: bartolo }, bartolo4: { name: 'Bartolo', low: true, draw: bartolo },
};
function hat(g: Ctx, x: number, y: number, f: number) { r(g, '#150d1e', x - 9, y - 23, 19, 3); r(g, '#3c3c5a', x - 8, y - 22, 17, 1); r(g, '#150d1e', x - 5, y - 28, 11, 6); r(g, '#26263a', x - 4, y - 27, 9, 5); r(g, '#d23b4a', x - f * 4, y - 31, 2, 7); r(g, '#f0888a', x - f * 5, y - 32, 2, 4); }
export const BUST = SKIN;
/** Nombre -> si habla grave. Para los que hablan y no son gente del pueblo. */
export const LOW = new Set(['Rufián', 'Bartolo', 'Don Sapo', 'El Gato', 'El Cucú', 'La Noche', 'Noctúa']);
