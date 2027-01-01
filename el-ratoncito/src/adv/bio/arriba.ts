// Zonas de arriba.
import { Buf } from '../../px';
import { size, type Biome, type Layer, type Rnd } from '../biomes';
import { atico, bano, costura } from './arribaCasa';
import { dormitorio, living } from './arribaClara';
import { cadena, reloj } from './arribaReloj';
import { suelo, type Zona } from './arribaSuelo';

const fondos = { costurero: costura, atico, bano, dormitorio, living, reloj };
function capa(W: number, H: number, kx: number, ky = kx): Layer { const b = new Buf(...size(W, H, kx, ky)); b.dither = 0.63; return { b, kx, ky }; }
/** Siluetas del borde: pocas y casi negras. */
function borde(z: Zona, b: Buf, R: Rnd) {
  const c = 0x080612, { w, h } = b;
  for (let x = R(60); x < w + 30; x += R(130, 230)) {
    if (z === 'costurero') { b.rect(x - 13, h - 7, 27, 7, c); b.rect(x - 9, h - 19, 19, 13, c); b.rect(x - 13, h - 23, 27, 5, c); b.line(x + 10, h - 12, x + 30, h - 3, c); }
    else if (z === 'bano') { b.ell(x, h - 4, 12, 10, c); b.ell(x + 14, h - 2, 8, 7, c); b.ell(x - 11, h - 2, 7, 6, c); }
    else if (z === 'dormitorio') { b.ell(x, h - 4, 13, 12, c); b.ell(x - 9, h - 15, 5, 5, c); b.ell(x + 9, h - 15, 5, 5, c); }
    else if (z === 'reloj') { b.ell(x, h + 4, 22, 22, c); for (let i = 0; i < 9; i++) { const a = Math.PI + i * 0.39; b.cap(x + Math.cos(a) * 20, h + 4 + Math.sin(a) * 20, x + Math.cos(a) * 27, h + 4 + Math.sin(a) * 27, 3, 2, c); } }
    else { b.at(x, h, R(-0.1, 0.1)); b.rect(-17, -15, 34, 22, c); b.poly([[-17, -15], [-25, -21], [-4, -17]], c); b.at(); }
  }
  for (const d of [-1, 1]) for (let y = R(40); y < h; y += R(160, 270)) { const x = d === 1 ? 0 : w - 1; if (z === 'reloj') cadena(b, x, y - 40, 90, [c, c, c, c]); else b.curve([[x, y - 34], [x + d * 7, y], [x, y + 40]], 4, 3, c); }
}
function zona(z: Zona, name: string, mus: string, map: number, amb: Biome['amb'], amc: string, liquid: Biome['liquid']): Biome {
  return { name, mus, map, amb, amc, liquid,
    back(W, H, R) { const f = capa(W, H, 0.2), m = capa(W, H, 0.45), n = capa(W, H, 0.7); fondos[z](f.b, m.b, n.b, R); return [f, m, n]; },
    terrain(b, G, R) { suelo(b, G, R, z); },
    front(W, H, R) { const l = capa(W, H, 1.2, 1.12); borde(z, l.b, R); return [l]; },
  };
}
export const ARRIBA: Record<string, Biome> = {
  costurero: zona('costurero', 'El Costurero', 'zcostura', 0xd86878, 'dust', '#ffc4d0', [0xf2a8c0, 0x6a2848]),
  atico: zona('atico', 'El Ático', 'zatico', 0x6878b8, 'dust', '#bcd0ff', [0x9ad8f0, 0x2f6fae]),
  bano: zona('bano', 'El Baño', 'zbano', 0x8ac0c8, 'bubble', '#d8fff8', [0xd8fbff, 0x3a8cae]),
  dormitorio: zona('dormitorio', 'El Dormitorio', 'zdormitorio', 0xe87838, 'dust', '#ffd090', [0xffc0a0, 0x7a2848]),
  living: zona('living', 'El Living', 'zliving', 0xd86c38, 'fire', '#ffa050', [0xffb060, 0x7a2818]),
  reloj: zona('reloj', 'Adentro del Reloj', 'zreloj', 0x8a5ac8, 'snow', '#d8b0ff', [0xb088ff, 0x24104c]),
};
