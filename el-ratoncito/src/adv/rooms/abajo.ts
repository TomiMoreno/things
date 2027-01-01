// Zócalo, cocina, jardín, alacena y sótano.
import type { RoomDef } from '../field';
import { arena, room } from './plano';

export const ABAJO: RoomDef[] = [
  // ---------- El Zócalo ----------
  room('casita', 'zocalo', 9, 5, 1, 1, b => b.l(11).r(11).gate('boss.gato', 22, 9, 1, 3).s(22, 1, 1, 8)
    .p(3, 8, 4, 13, 7, 5).t('pila:12', 4, 7).t('cama', 17, 11).t('npc:hebra', 11, 11).t('vela', 7, 11).t('vela', 15, 6)),
  room('pueblo', 'zocalo', 7, 5, 2, 1, b => b.l(11).r(11).u(30).gate('pozo', 40, 12, 3, 2)
    .p(21, 10, 4, 26, 8, 5, 33, 6, 4, 27, 4, 4, 30, 2, 3, 5, 8, 4, 10, 6, 4).t('cama', 4, 11).t('npc:tito', 10, 11).t('npc:filo', 16, 11).t('npc:nuez', 24, 11).t('npc:chispa', 29, 11).t('tren', 35, 11).t('npc:pelusa', 44, 11).t('npc:rufian2', 28, 7).t('pila:18', 12, 5).t('vela', 7, 11).t('vela', 19, 11).t('vela', 39, 11), { name: 'El Zócalo' }),
  room('alfiletero', 'zocalo', 6, 5, 1, 1, b => b.l(11).r(11).s(7, 10, 3, 2).s(10, 8, 5, 4).s(15, 10, 3, 2).s(2, 1, 1, 8).fill(2, 9, 1, 3, 'B')
    .t('ab:atk', 12, 7).t('nota:n_aguja', 20, 11).t('vela', 8, 9).t('vela', 16, 9).t('pila:10', 5, 11)),

  // ---------- La Cocina ----------
  room('cocina1', 'cocina', 4, 5, 2, 1, b => b.l(11).r(11).s(38, 10, 4, 2).a(18, 12, 9, 1).k(18, 12, 9).s(21, 11, 3, 2).gate('rejilla', 8, 12, 3, 2)
    .s(13, 3, 1, 7).s(3, 4, 7, 1).t('palanca:rejilla', 5, 3).s(33, 3, 1, 7).s(35, 5, 9, 1).t('perdido', 40, 4).t('pila:20', 8, 3)
    .p(28, 10, 3).t('hormiga', 44, 11).t('hormiga', 31, 11).t('hormiga', 15, 11).t('cucarachita', 6, 11).t('nota:n_pogo', 30, 11).t('pila:10', 40, 9)),
  room('cocina2', 'cocina', 3, 4, 1, 2, b => b.l(25).r(25).r(11).a(3, 26, 7, 1).q(3, 26, 7).s(9, 1, 2, 22)
    .p(13, 24, 4, 18, 22, 4, 12, 20, 4, 18, 18, 4, 12, 16, 4, 11, 14, 3).s(15, 12, 8, 2).t('cama', 18, 11).s(1, 8, 4, 1).t('queso', 2, 7)
    .t('hormiga', 20, 25).t('cucarachita', 15, 25).t('mosca', 16, 15).t('pila:12', 20, 17)),
  room('cocina3', 'cocina', 4, 4, 2, 1, b => b.l(11).r(11).a(16, 12, 4, 1).k(16, 12, 4).s(24, 10, 3, 2).u(34).s(33, 1, 1, 9).s(37, 1, 1, 9)
    .p(7, 9, 4, 12, 7, 4, 27, 8, 4).t('pila:20', 13, 6).t('nota:n_lista', 5, 11).t('nota:n_cocina', 44, 11).t('cucarachita', 11, 11).t('hormiga', 22, 11).t('mosca', 28, 5).t('cucarachita', 30, 11).t('npc:rufian', 41, 11).t('pila:10', 29, 7)),
  arena('cuca', 'cocina', 6, 4, 'l'),

  // ---------- El Jardín ----------
  room('jardin1', 'jardin', 1, 5, 2, 1, b => b.l(11).r(11).d(8).t('tren', 41, 11).t('cama', 35, 11).s(25, 10, 5, 2).a(14, 12, 4, 1).k(14, 12, 4).p(19, 8, 4, 24, 6, 4)
    .t('pila:20', 26, 5).t('caracol', 31, 11).t('caracol', 21, 11).t('mosca', 16, 7).t('nota:n_jardin', 32, 11).t('caracol', 4, 11), { name: 'El Jardín' }),
  room('jardin2', 'jardin', 0, 4, 1, 2, b => b.r(25).r(11).p(4, 24, 4, 10, 22, 4, 4, 20, 4, 10, 18, 4, 5, 16, 4, 10, 14, 3).s(14, 12, 9, 2).s(1, 8, 4, 1).t('lima', 2, 7)
    .t('caracol', 17, 25).t('avispa', 14, 19).t('saltarin', 18, 11).t('pila:15', 5, 15)),
  room('jardin3', 'jardin', 1, 4, 2, 1, b => b.l(11).u(38).t('npc:bartolo', 7, 11).a(13, 12, 5, 1).q(13, 12, 5).s(22, 10, 4, 2).p(32, 10, 4, 37, 8, 4, 32, 6, 4, 37, 4, 4, 38, 2, 3)
    .s(43, 1, 1, 8).fill(43, 9, 1, 3, 'B').t('perdido', 45, 11).t('avispa', 20, 6).t('saltarin', 29, 11).t('avispa', 35, 3).t('caracol', 23, 9)),
  room('jardin4', 'jardin', 1, 3, 2, 1, b => b.l(11).d(38).t('cama', 29, 11).t('nota:n_sapo', 8, 11).s(18, 10, 7, 2).s(20, 8, 2, 2).a(12, 12, 4, 1).q(12, 12, 4).s(42, 5, 5, 1).t('queso', 44, 4)
    .t('saltarin', 26, 11).t('avispa', 16, 5).p(24, 6, 4).t('pila:18', 25, 5)),
  arena('sapo', 'jardin', 0, 3, 'r'),
  room('hormiguero', 'hormiguero', 1, 6, 3, 1, b => b.u(8).r(11).p(4, 10, 3, 8, 8, 3, 4, 6, 3, 8, 4, 3, 8, 2, 3).s(14, 1, 10, 6).s(16, 10, 5, 2).s(26, 6, 14, 1).a(29, 12, 6, 1).k(29, 12, 6).s(31, 11, 2, 2)
    .s(24, 1, 1, 9).t('perdido', 36, 5).s(40, 1, 2, 8).s(58, 1, 2, 8).fill(42, 9, 1, 3, 'g').fill(57, 9, 1, 3, 'g').t('emboscada:hormiga,hormiga,hormiga/cucarachita,hormiga,cucarachita', 50, 11).t('parche:largo', 50, 4).p(48, 5, 5, 45, 10, 3, 52, 7, 3, 45, 8, 0)
    .s(62, 4, 2, 8).t('hormiga', 18, 9).t('hormiga', 22, 11).t('babosa', 27, 11).t('hormiga', 38, 11).t('hormiga', 30, 5).t('babosa', 67, 11).t('vela', 2, 11), { dark: 0.35 }),

  // ---------- La Alacena ----------
  room('alacena1', 'alacena', 5, 3, 1, 1, b => b.d(10).l(11).r(11).s(16, 9, 4, 3).t('nota:n_caja', 5, 11).t('gorgojo', 21, 11).p(3, 8, 3).t('pila:20', 4, 7).t('vela', 14, 11)),
  room('alacena2', 'alacena', 3, 3, 2, 1, b => b.r(11).u(6).s(5, 1, 1, 9).s(9, 1, 1, 9).s(19, 8, 7, 1).s(28, 3, 1, 7).s(30, 4, 7, 1).t('queso', 34, 3).s(38, 10, 4, 2).a(20, 12, 5, 1).k(20, 12, 5)
    .t('ratero', 32, 11).t('gorgojo', 15, 11).t('babosa', 22, 7).t('nota:n_harina', 13, 11).t('gorgojo', 44, 11).t('vela', 27, 11)),
  room('alacena3', 'alacena', 3, 2, 1, 1, b => b.d(6).r(11).t('cama', 17, 11).s(13, 3, 1, 7).s(15, 5, 6, 1).t('perdido', 18, 4).t('ratero', 11, 11).t('vela', 2, 11)),
  arena('rata', 'alacena', 4, 2, 'l'),
  room('alacena4', 'alacena', 6, 3, 1, 1, b => b.l(11).r(11).s(21, 1, 1, 8).gate('atajo.alacena', 21, 9, 1, 3).t('palanca:atajo.alacena', 18, 11).s(9, 3, 1, 7).s(2, 5, 6, 1).t('lima', 4, 4).t('ratero', 13, 11).t('pila:30', 15, 11).t('vela', 7, 11)),

  // ---------- El Sótano ----------
  room('sotano1', 'sotano', 4, 6, 1, 1, b => b.u(8).l(11).r(11).s(7, 1, 1, 9).s(11, 1, 1, 9).t('nota:n_sotano', 15, 11).t('tizon', 18, 11).t('vela', 3, 11)),
  room('sotano2', 'sotano', 5, 6, 2, 1, b => b.l(11).r(11).t('npc:bartolo2', 4, 11).t('vapor:5:60:80:0', 11, 11).t('vapor:5:60:80:70', 16, 11).a(21, 12, 6, 1).q(21, 12, 6).s(33, 9, 4, 3).s(29, 1, 2, 4).t('vapor:6:60:80:30', 41, 11).t('vapor:6:60:80:100', 44, 11)
    .t('babosa', 34, 8).t('tizon', 30, 11).p(12, 6, 4, 18, 5, 4).t('pila:25', 19, 4)),
  room('sotano3', 'sotano', 7, 6, 1, 2, b => b.l(11).l(25).r(11).s(1, 12, 7, 2).s(17, 12, 6, 2).o(12, 7).p(8, 14, 3, 12, 16, 4, 7, 18, 4, 13, 20, 4, 8, 22, 4, 14, 24, 4).t('cama', 19, 25)
    .t('tizon', 9, 25).t('aranita', 14, 9).t('aranita', 10, 15).t('pila:20', 21, 21).p(19, 22, 4)),
  room('sotano4', 'sotano', 5, 7, 2, 1, b => b.l(11).r(11).s(37, 10, 4, 2).a(28, 12, 5, 1).k(28, 12, 5).p(14, 9, 4).s(24, 3, 1, 7).s(17, 5, 6, 1).t('queso', 19, 4).t('nota:n_tela', 9, 11)
    .t('aranita', 34, 4).t('aranita', 27, 6).t('aranita', 20, 9).t('babosa', 39, 9).t('tizon', 23, 11).t('vela', 44, 11).t('vela', 5, 11), { dark: 0.82 }),
  arena('arana', 'sotano', 4, 7, 'r'),
  room('sotano5', 'sotano', 8, 6, 2, 1, b => b.l(11).u(16).a(5, 12, 9, 1).q(5, 12, 9).o(9, 6).s(15, 1, 1, 9).s(19, 1, 1, 9).t('palanca:pozo', 22, 11).t('tren', 28, 11).d(37).t('tizon', 33, 11).t('babosa', 43, 11).s(32, 7, 3, 1).t('pila:30', 33, 6), { name: 'El Sótano' }),
  room('sotano6', 'sotano', 8, 7, 2, 1, b => b.u(37).p(33, 10, 3, 37, 8, 3, 33, 6, 3, 37, 4, 3, 37, 2, 3).s(30, 1, 1, 8).fill(30, 9, 1, 3, 'W').a(10, 12, 16, 1).k(10, 12, 16).p(24, 9, 2, 17, 6, 3, 11, 9, 2).t('perdido', 18, 5).t('parche:hilandera', 4, 11)
    .t('aranita', 21, 3).t('aranita', 14, 3).t('tizon', 43, 11).t('babosa', 28, 11), { dark: 0.86 }),
];
