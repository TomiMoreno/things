// Pasillo, costurero, ático, baño, dormitorio, living y el interior del reloj.
import type { RoomDef } from '../field';
import { arena, room } from './plano';

export const ARRIBA: RoomDef[] = [
  // ---------- El Pasillo: el hueco de la escalera ----------
  room('pasillo1', 'pasillo', 7, 3, 2, 2, b => b.d(30).u(20).l(11).r(11).r(25).gate('boss.cucu', 46, 23, 1, 3).s(46, 14, 1, 9).gate2('cucu.armado', 46, 9, 1, 3).s(46, 1, 1, 8)
    .t('reloj', 14, 25).t('cama', 21, 25).t('cerrado:puerta:boss.cucu', 44, 25).p(34, 24, 4, 39, 22, 4).o(33, 17, 15, 9).p(26, 16, 5, 20, 14, 4, 26, 12, 4, 21, 10, 4, 26, 8, 4, 21, 6, 4, 26, 4, 4, 20, 2, 3)
    .s(1, 12, 9, 2).s(38, 12, 8, 2).t('pila:25', 42, 11).t('vela', 5, 11).t('vela', 27, 25).t('murcielago', 32, 5), {}),
  room('pasillo2', 'pasillo', 7, 1, 2, 2, b => b.d(20).l(25).r(25).u(30).p(28, 24, 4, 33, 22, 4).o(40, 17, 31, 11).s(42, 16, 5, 1).p(24, 10, 4, 30, 8, 4, 25, 6, 4, 30, 4, 4, 30, 2, 3, 34, 14, 4)
    .s(42, 7, 5, 1).t('perdido', 44, 6).s(1, 10, 6, 1).t('queso', 3, 9).o(13, 12).p(14, 17, 4).t('murcielago', 36, 3).t('murcielago', 18, 4).t('pelusa', 38, 25).t('pelusa', 10, 25).t('vela', 24, 25)),
  arena('cucu', 'pasillo', 9, 3, 'l'),

  // ---------- El Costurero ----------
  room('costurero1', 'costurero', 9, 2, 2, 1, b => b.l(11).r(11).t('cama', 5, 11).t('nota:n_costura', 9, 11).a(13, 12, 10, 1).k(13, 12, 10).o(18, 6).s(26, 10, 3, 2).s(29, 8, 3, 4).s(34, 3, 1, 7).s(36, 4, 6, 1).t('lima', 39, 3)
    .t('alfiler', 38, 11).t('boton', 33, 11).t('alfiler', 44, 11).t('pila:25', 30, 7)),
  room('costurero2', 'costurero', 11, 1, 1, 2, b => b.l(25).l(11).r(18).s(13, 1, 1, 18).s(18, 19, 5, 1).p(2, 24, 3, 7, 24, 3, 11, 23, 3).o(6, 19).s(1, 12, 4, 1).s(14, 7, 4, 1).t('perdido', 15, 6)
    .t('alfiler', 18, 25).t('boton', 8, 25).t('pila:20', 21, 25)),
  arena('tijeras', 'costurero', 10, 1, 'r'),

  // ---------- El Ático ----------
  room('atico1', 'atico', 8, 0, 1, 1, b => b.d(6).l(11).r(11).t('cama', 14, 11).t('murcielago', 18, 3).t('vela', 3, 11).p(10, 8, 4)),
  room('atico2', 'atico', 6, 0, 2, 1, b => b.l(11).r(11).a(29, 12, 12, 1).k(29, 12, 12).o(38, 6, 31, 6).s(33, 11, 2, 2).t('nota:n_atico', 25, 11).s(18, 9, 4, 3).s(8, 3, 1, 7).s(10, 4, 5, 1).t('perdido', 12, 3).t('murcielago', 22, 2).t('pelusa', 14, 11).t('murcielago', 34, 2).t('pelusa', 24, 11)),
  room('atico3', 'atico', 4, 0, 2, 1, b => b.l(11).r(11).fill(34, 12, 3, 2, 'X').s(24, 10, 4, 2).s(26, 8, 2, 2).a(12, 12, 8, 1).k(12, 12, 8).o(16, 6).t('cama', 6, 11).t('pelusa', 40, 11).t('murcielago', 30, 2).t('pila:25', 27, 7).t('murcielago', 21, 2)),
  arena('buho', 'atico', 3, 0, 'r'),
  room('atico4', 'atico', 9, 0, 3, 1, b => b.l(11).a(6, 12, 36, 1).k(6, 12, 36).p(10, 9, 3, 18, 7, 3, 26, 9, 2).o(33, 5).s(38, 9, 2, 4).s(42, 10, 5, 2).s(24, 3, 4, 1).t('queso', 26, 2).t('murcielago', 14, 2).t('murcielago', 32, 2)
    .s(50, 1, 2, 8).t('npc:bartolo3', 56, 11).t('tren', 63, 11).t('parche:filoso', 46, 3).s(44, 4, 5, 1).t('pelusa', 53, 11).t('vela', 67, 11), { name: 'El Ático' }),

  // ---------- El Baño ----------
  room('bano1', 'bano', 5, 1, 1, 1, b => b.u(10).r(11).d(4).t('cama', 17, 11).t('nota:n_bano', 13, 11).p(10, 2, 3, 14, 4, 3, 9, 6, 3, 14, 8, 3, 9, 10, 3).t('jabon', 20, 11)),
  room('bano2', 'bano', 5, 2, 2, 1, b => b.u(4).r(11).p(4, 2, 3, 8, 4, 3, 3, 6, 3, 8, 8, 3, 3, 10, 3).a(13, 12, 9, 1).q(13, 12, 9).p(16, 9, 3).s(25, 9, 3, 3).a(31, 12, 7, 1).q(31, 12, 7).s(28, 4, 5, 1).t('queso', 30, 3).s(45, 1, 1, 8).gate('atajo.bano', 45, 9, 1, 3)
    .t('palanca:atajo.bano', 43, 11).t('jabon', 11, 11).t('patito', 29, 11).t('jabon', 40, 11).t('patito', 26, 8).t('pila:30', 17, 8)),
  arena('reflejo', 'bano', 6, 1, 'l'),

  // ---------- El Dormitorio ----------
  room('dormitorio1', 'dormitorio', 12, 2, 2, 1, b => b.l(4).r(11).s(1, 5, 5, 1).p(7, 7, 3, 5, 10, 3).d(20).t('nota:n_dorm', 12, 11).t('cerrado:clara:nunca', 32, 11).s(38, 9, 3, 3).s(16, 5, 4, 1).t('perdido', 17, 4).t('polillita', 15, 7).t('polillita', 28, 6).t('polillita', 42, 5).t('pelusa', 27, 11).t('vela', 24, 11)),
  room('dormitorio2', 'dormitorio', 14, 1, 1, 2, b => b.l(25).l(11).t('cama', 19, 25).t('tren', 11, 25).p(3, 22, 3, 9, 18, 3, 16, 14, 3, 9, 12, 2).s(1, 12, 4, 1).t('polillita', 13, 16).t('polillita', 6, 8).t('pila:30', 17, 13).t('vela', 15, 25), { name: 'El Dormitorio' }),
  arena('polilla', 'dormitorio', 13, 1, 'r'),
  room('dormitorio3', 'dormitorio', 12, 3, 2, 1, b => b.u(20).p(20, 2, 3, 16, 4, 3, 21, 6, 3, 16, 8, 3, 21, 10, 3).s(12, 1, 1, 8).fill(12, 9, 1, 3, 'W').t('pieza:ranura', 4, 11).s(36, 9, 4, 3).s(42, 5, 5, 1).t('queso', 44, 4).t('pelusa', 8, 11).t('pelusa', 29, 11).t('pelusa', 33, 11).t('polillita', 39, 4), { dark: 0.82 }),

  // ---------- El Living ----------
  room('living1', 'living', 9, 4, 1, 1, b => b.l(11).r(11).t('cama', 7, 11).t('npc:bartolo4', 12, 11).s(18, 1, 1, 8).fill(18, 9, 1, 3, 'W').t('nota:n_living', 15, 11)),
  room('living2', 'living', 10, 4, 4, 1, b => b.l(11).r(11).t('aspiradora', 2, 11).s(20, 10, 3, 2).a(28, 12, 3, 1).k(28, 12, 3).s(36, 10, 2, 2).s(38, 8, 3, 4).s(45, 1, 3, 8).a(52, 12, 5, 1).k(52, 12, 5).p(60, 9, 4).s(66, 10, 3, 2).s(74, 9, 2, 3).a(80, 12, 4, 1).k(80, 12, 4).t('pila:30', 61, 8)),
  room('living3', 'living', 14, 4, 1, 2, b => b.l(11).l(25).s(1, 12, 8, 2).p(10, 15, 4, 16, 18, 4, 9, 20, 4, 15, 23, 4).s(18, 8, 5, 1).t('lima', 20, 7).o(13, 6).t('cama', 18, 25).t('tren', 11, 25).t('soldadito', 17, 17).t('cuerdita', 6, 25).t('pila:30', 10, 19), { name: 'El Living' }),
  room('living4', 'living', 11, 5, 3, 1, b => b.l(11).r(11).s(60, 10, 4, 2).a(50, 12, 7, 1).k(50, 12, 7).s(40, 9, 4, 3).s(32, 3, 1, 7).s(34, 4, 5, 1).t('queso', 36, 3).s(22, 1, 2, 8).s(14, 5, 6, 1).t('perdido', 16, 4).p(9, 8, 3).a(26, 12, 4, 1).k(26, 12, 4)
    .t('soldadito', 62, 9).t('cuerdita', 46, 11).t('soldadito', 36, 11).t('cuerdita', 18, 11).t('boton', 24, 11).t('vela', 5, 11)),
  arena('gato', 'living', 10, 5, 'lr'),

  // ---------- Adentro del Reloj ----------
  room('reloj1', 'reloj', 11, 6, 1, 2, b => b.r(11).t('puertita', 3, 25).t('nota:n_reloj', 7, 25).t('cama', 11, 25).p(16, 23, 3, 9, 20, 3).o(5, 15).p(10, 12, 3).t('pendulo:6:190:0', 15, 14).s(19, 12, 4, 2).t('engranaje', 20, 11).t('sombra', 12, 17).t('pila:30', 2, 18).p(1, 19, 3)),
  room('reloj2', 'reloj', 12, 6, 2, 1, b => b.l(11).r(11).a(5, 12, 38, 1).q(5, 12, 38).t('cae:3', 7, 10).t('cae:3', 13, 8).p(19, 9, 2).t('pendulo:6:180:40', 16, 2).o(26, 5).t('plat:6:0:230:3', 29, 9).t('pendulo:6:180:110', 34, 2).t('cae:2', 40, 10).t('ojo', 24, 3).t('sombra', 38, 6)),
  room('reloj3', 'reloj', 14, 6, 1, 2, b => b.l(11).l(25).s(1, 12, 5, 1).t('cae:3', 9, 13).p(16, 15, 3, 8, 18, 3, 17, 21, 3).t('pendulo:7:200:0', 12, 8).t('ojo', 18, 9).t('engranaje', 9, 17).t('sombra', 15, 19).t('cama', 15, 25).t('engranaje', 20, 25)),
  arena('noche', 'reloj', 13, 7, 'r'),
];
