// Partida del modo Historia: todo lo que se guarda.
import type { Ab } from '../player';

export interface Save {
  v: number; room: string; x: number; y: number; // última cama: ahí se revive
  ab: Ab[]; fl: Record<string, number>; // habilidades y banderas (jefes, puertas, objetos, charlas)
  btn: number; hpUp: number; cheese: number; iron: number; edge: number; lost: number; // botones, quesos de más, pedazos, limaduras, filo, perdidos
  patch: string[]; worn: string[]; slots: number; seen: string[]; time: number; deaths: number;
  bag: { room: string; x: number; y: number; n: number } | null; // lo que se te cayó al morir
}
export const fresh = (): Save => ({ v: 1, room: 'casita', x: 0, y: 0, ab: [], fl: {}, btn: 0, hpUp: 0, cheese: 0, iron: 0, edge: 0, lost: 0, patch: [], worn: [], slots: 3, seen: [], time: 0, deaths: 0, bag: null });
const KEY = 'ratoncito-historia-';
export function load(i: number): Save | null { try { const s = localStorage.getItem(KEY + i); return s ? Object.assign(fresh(), JSON.parse(s)) : null; } catch { return null; } }
export function store(i: number, s: Save) { try { localStorage.setItem(KEY + i, JSON.stringify(s)); } catch { /* sin almacenamiento se juega igual */ } }
export function wipe(i: number) { try { localStorage.removeItem(KEY + i); } catch { /* ídem */ } }

/** Cuánto de la partida está completo, de 0 a 100. */
export function percent(s: Save) {
  const f = s.fl, bosses = ['cuca', 'sapo', 'arana', 'rata', 'tijeras', 'buho', 'reflejo', 'polilla', 'cucu', 'gato', 'noche'].filter(b => f['boss.' + b]).length;
  return Math.min(100, bosses * 4 + s.ab.length * 2 + s.hpUp * 3 + s.cheese + s.edge * 3 + s.patch.length + s.lost + (s.slots > 4 ? 1 : 0));
}
export const PATCH: Record<string, { name: string; cost: number; text: string; col: number }> = {
  iman: { name: 'Imán', cost: 1, text: 'Los botones sueltos vienen solos.', col: 0x8aa0c8 },
  zurcido: { name: 'Zurcido', cost: 1, text: 'Te curás mucho más rápido.', col: 0xffe28a },
  largo: { name: 'Hilván largo', cost: 2, text: 'La aguja llega más lejos.', col: 0xe8f0ff },
  hilandera: { name: 'Hilandera', cost: 2, text: 'Cada golpe junta más hilo.', col: 0xe24a58 },
  corcho: { name: 'Corcho', cost: 1, text: 'Pegar ya no te empuja para atrás.', col: 0xc89058 },
  brisa: { name: 'Brisa', cost: 2, text: 'El dash vuelve mucho antes.', col: 0x9ad8f0 },
  erizo: { name: 'Erizo', cost: 1, text: 'Si te lastiman, pinchás a los que están cerca.', col: 0x9a7a5a },
  coraje: { name: 'Último coraje', cost: 2, text: 'Con un solo queso pegás mucho más fuerte.', col: 0xd23b4a },
  relleno: { name: 'Relleno', cost: 2, text: 'Un queso más mientras lo lleves puesto.', col: 0xffc83a },
  filoso: { name: 'Punta fina', cost: 3, text: 'La aguja pega más fuerte.', col: 0xb8c4dc },
};
