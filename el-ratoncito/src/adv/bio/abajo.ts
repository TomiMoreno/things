// Zonas de abajo.
import { Buf } from '../../px';
import { size, type Biome, type Layer, type Rnd } from '../biomes';
import { suelo, type Zona } from './abajoSuelo';
import { pueblo, despensa, escalera } from './abajoCasa';
import { cocina, sotano } from './abajoNoche';
import { cueva, jardin } from './abajoJardin';

const fondos = { zocalo: pueblo, cocina, jardin, sotano, alacena: despensa, pasillo: escalera };
function capa(W: number, H: number, kx: number, ky = kx): Layer {
  const b = new Buf(...size(W, H, kx, ky)); b.dither = 0.63; return { b, kx, ky };
}
function borde(z: Zona, b: Buf, R: Rnd) {
  const c = 0x080612, { w, h } = b;
  for (let x = 0; x < w + 35; x += R(112, 204)) {
    if (z === 'jardin') {
      for (let j = 0; j < 9; j++) b.cap(x + R(-24, 24), h, x + R(-40, 40), h - R(7, 24), 5, 0.1, c);
    } else if (z === 'sotano') {
      b.curve([[x - 39, h], [x - 25, h - 12], [x + 10, h - 12], [x + 29, h]], 6, 6, c);
      b.rect(x - 11, h - 20, 7, 16, c);
    } else if (z === 'pasillo') {
      b.ell(x, h - 9, 10, 12, c); b.rect(x - 14, h - 6, 29, 7, c);
    } else {
      b.at(x, h, R(-0.2, 0.2)); b.cap(-8, 0, 8, 0, 12, 12, c);
      b.cap(-21, -13, 21, -13, 3, 3, c); b.at();
    }
  }
  for (const d of [-1, 1]) for (let y = R(30); y < h; y += R(140, 250)) {
    const x = d === 1 ? 0 : w - 1;
    if (z === 'jardin') {
      b.cap(x, y + 51, x + d * 7, y - 16, 3, 1, c);
      for (let i = 0; i < 4; i++) b.ell(x + 9 * d, y + i * 11, 12, 4, c, -d * 0.58);
    } else {
      b.curve([[x, y - 30], [x + d * 6, y], [x, y + 37]], 4, 3, c);
      b.ell(x, y, 13, 6, c);
    }
  }
}
function zona(z: Zona, name: string, mus: string, map: number, amb: Biome['amb'], amc: string, liquid: Biome['liquid'], fondo = fondos[z]): Biome {
  return { name, mus, map, amb, amc, liquid,
    back(W, H, R) {
      const f = capa(W, H, 0.2, z === 'jardin' ? 0.045 : 0.21), m = capa(W, H, 0.45), n = capa(W, H, 0.71);
      fondo(f.b, m.b, n.b, R); return [f, m, n];
    },
    terrain(b, G, R) { suelo(z, b, G, R); },
    front(W, H, R) { const l = capa(W, H, 1.2, 1.12); borde(z, l.b, R); return [l]; },
  };
}
export const ABAJO: Record<string, Biome> = {
  zocalo: zona('zocalo', 'El Zócalo', 'zocalo', 0xc89058, 'dust', '#ffce89', [0xe7b377, 0x66354a]),
  cocina: zona('cocina', 'La Cocina', 'zcocina', 0x7488c0, 'dust', '#98c6eb', [0xbbf7ff, 0x346ca3]),
  jardin: zona('jardin', 'El Jardín', 'zjardin', 0x3c8858, 'fly', '#e0ff80', [0x9fe8ce, 0x166065]),
  hormiguero: zona('jardin', 'El Hormiguero', 'zjardin', 0x2c6048, 'dust', '#a8ffe0', [0x9fe8ce, 0x166065], cueva),
  sotano: zona('sotano', 'El Sótano', 'zsotano', 0x9a5a3c, 'drip', '#84ccec', [0x73b5c8, 0x13283e]),
  alacena: zona('alacena', 'La Alacena', 'zalacena', 0xc88848, 'dust', '#ffcc80', [0xffbd58, 0x883d28]),
  pasillo: zona('pasillo', 'El Pasillo', 'zpasillo', 0xa87838, 'dust', '#ffe39a', [0xe4b982, 0x733146]),
};
