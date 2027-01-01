import type { Arena, Boss } from '../world';
import { Alfiletero } from './alfiletero';
import { Arana } from './arana';
import { Buho } from './buho';
import { Cuca } from './cuca';
import { Cucu } from './cucu';
import { Gato } from './gato';
import { Polilla } from './polilla';
import { Rata } from './rata';
import { Reflejo } from './reflejo';
import { Sapo } from './sapo';
import { Tijeras } from './tijeras';

export interface BossDef { id: string; name: string; title: string; room: string; tip: string; arena: Arena; make: () => Boss }
const A = (W: number, plats: Arena['plats'] = []): Arena => ({ W, plats });
export const BOSSES: BossDef[] = [
  { id: 'cuca', name: 'Doña Cuca', title: 'Reina de las Migas', room: 'La cocina', tip: 'Cuando embiste, saltala y pegale contra la pared.', arena: A(480), make: () => new Cuca() },
  { id: 'arana', name: 'La Tejedora', title: 'Dama del Hilo Negro', room: 'El sótano', tip: 'Rebotá sobre sus crías para alcanzarla en el aire.', arena: A(480), make: () => new Arana() },
  { id: 'sapo', name: 'Don Sapo', title: 'Señor del Charco', room: 'El jardín', tip: 'Las burbujas con destello celeste se le devuelven.', arena: A(480), make: () => new Sapo() },
  { id: 'rata', name: 'Rufián', title: 'Mosquetero de la Alacena', room: 'La alacena', tip: 'Desviá sus estocadas para quebrarle la postura.', arena: A(440), make: () => new Rata() },
  { id: 'tijeras', name: 'Las Tijeras', title: 'Gemelas del Costurero', room: 'El costurero', tip: 'Saltá a la de abajo y no saltes a la de arriba.', arena: A(400), make: () => new Tijeras() },
  { id: 'buho', name: 'Noctúa', title: 'Vigía del Ático', room: 'El ático', tip: 'En la oscuridad, buscá los ojos antes de moverte.', arena: A(480, [{ x: 88, y: 136, w: 72 }, { x: 320, y: 136, w: 72 }]), make: () => new Buho() },
  { id: 'reflejo', name: 'El Reflejo', title: 'Lo que hay en el Espejo', room: 'El baño', tip: 'Si se cubre, no le pegues. Si se cura, cortala.', arena: A(400), make: () => new Reflejo() },
  { id: 'cucu', name: 'El Cucú', title: 'Guardián de las Horas', room: 'El pasillo', tip: 'Con el tiempo detenido, salí de donde estabas.', arena: A(384), make: () => new Cucu() },
  { id: 'polilla', name: 'Madame Polilla', title: 'La Llama Eterna', room: 'El dormitorio', tip: 'Entre las púas y los pilares siempre hay un hueco.', arena: A(440), make: () => new Polilla() },
  { id: 'gato', name: 'El Gato', title: 'Dueño de Casa', room: 'El living', tip: 'Los ovillos celestes se devuelven. Más de una vez.', arena: A(384), make: () => new Gato() },
];
export const PRACTICE: BossDef = { id: 'practica', name: 'Alfiletero', title: 'Muñeco de práctica', room: 'El costurero', tip: '', arena: A(400, [{ x: 86, y: 142, w: 56 }]), make: () => new Alfiletero() };
