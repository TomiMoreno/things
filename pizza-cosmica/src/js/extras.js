// Caminos del nono, pizzería rival, equipo y decoración. Todo lo que no es "comprar más negocios".

// ---- Formas propias de cada camino (las 12 comunes están en data.js) ----
FORMS.push(
  { name: 'Nono mecha', line: 'PILOTO: YO. COPILOTO: TAMBIÉN YO.' }, { name: 'Nono ex machina', line: 'Bajé del techo con poleas y milanesas.' },
  { name: 'Nono titán', line: 'La heladera la muevo con un dedo.' }, { name: 'Nono doble pecho', line: 'Cuatro brazos. Cuatro días de brazos.' }, { name: 'Nono de granito', line: 'Ahora la mesada soy yo.' }, { name: 'Nono volcán', line: 'Transpiro salsa. En serio, no toques.' }, { name: 'Nono de oro', line: 'Primer puesto. No había otros.' }, { name: 'Nono Atlas', line: 'Sostengo el mundo. Pesa menos que la masa.' }, { name: 'Hércules de muzza', line: 'Trece trabajos. El último, lavar los platos.' },
  { name: 'Nono monje', line: 'Hice voto de silencio. Uy.' }, { name: 'Nono levitante', line: 'No piso el piso recién baldeado.' }, { name: 'Nono fantasma', line: 'Atravieso paredes. El queso, no.' }, { name: 'San Nono', line: 'Patrono de la media masa.' }, { name: 'Nono iluminado', line: 'Vi la luz. Era el horno.' },
);
// forms: qué forma toca desde la quinta evolución en adelante
const PATHS = {
  mus: { name: 'Músculo', ic: 'pesa', c: '#d6342f', desc: 'Para el que hace clic. Pizzas a mano x3, +2 pasos por clic, +1 s de producción por pizza. Pegás el doble contra la pizzería rival.', forms: { 5: 14, 6: 15, 7: 16, 8: 17, 9: 18, 10: 19, 11: 20 } },
  rob: { name: 'Robot', ic: 'robot', c: '#3a7ccb', desc: 'Para el que mira crecer. Toda la producción x1,5, amasa solo 4 veces por segundo y los managers cuestan la mitad.', forms: { 5: 5, 6: 6, 7: 7, 8: 8, 9: 9, 10: 12, 11: 13 } },
  esp: { name: 'Espíritu', ic: 'loto', c: '#9a6fd8', desc: 'Para el que tiene suerte. El doble de pizzas doradas, efectos 50% más largos y +25% de masa madre al ascender.', forms: { 5: 21, 6: 22, 7: 23, 8: 24, 9: 25, 10: 10, 11: 11 } },
};
const PATH_MAX = 20; // tope de maestría por camino

// ---- Pizza Veloz: un jefe por nivel de zoom ----
const BOSSES = [
  { name: 'Cacho Congelado', say: 'Del freezer a la mesa. Sin escalas ni sabor.', lose: 'Me estoy... descongelando...' },
  { name: 'La Dos por Uno', say: 'Llevás dos y te arrepentís dos veces.', lose: 'La promo... venció...' },
  { name: 'Franky Franquicia', say: 'Mi pizza está en todos lados. Como la humedad.', lose: 'Esto va al informe trimestral.' },
  { name: 'Ministro Recalentado', say: 'La pizza de ayer es la pizza del futuro.', lose: '¡Renuncio! Indeclinablemente.' },
  { name: 'Don Microondas', say: 'Dos minutos. Centro frío. Bordes de goma.', lose: 'Piiip. Piiip. Piiip.' },
  { name: 'Capitán Cartón', say: 'Comete la caja. Es la mejor parte.', lose: '¡Me mojé! ¡Me mojé!' },
  { name: 'Lord Kétchup', say: 'Yo le pongo kétchup. Y vos también le vas a poner.', lose: 'Se me... acabó... el pomo.' },
  { name: 'La Mayonesa Eterna', say: 'Antes de la luz hubo mayonesa.', lose: 'Me corté. Me cortaste.' },
  { name: 'El otro nono', say: 'En mi universo, la masa se compra hecha.', lose: 'Entonces... ¿era con levadura?' },
];
const RIVAL_NAMES = ['Pizza Veloz', 'Pizza Rápida', 'Pizza Ya', 'Pizza Ayer', 'Pizza Antes del Tiempo'];
const RIVAL_SHOPS = 5;

// ---- Equipo: lo suelta cada jefe. Se usa uno por lugar y sube de nivel si le volvés a ganar ----
const SLOTS = [['gorro', 'Gorro'], ['delantal', 'Delantal'], ['pala', 'Pala']];
const GEAR_MAX = 5;
const GEAR = [
  { id: 'p1', slot: 'pala', name: 'Pala escarchada', fl: 'Saca la pizza caliente y la mano fría.', fx: n => ({ hand: 1 + .5 * n }), desc: n => L`Pizzas a mano +${50 * n}%.` },
  { id: 'g1', slot: 'gorro', name: 'Gorro dúplex', fl: 'Arriba hay un inquilino.', fx: n => ({ glob: 1 + .1 * n }), desc: n => L`Toda la producción +${10 * n}%.` },
  { id: 'd1', slot: 'delantal', name: 'Delantal ejecutivo', fl: 'Con corbata. La salsa no respeta nada.', fx: n => ({ bCost: 1 - .05 * n }), desc: n => L`Los negocios cuestan ${5 * n}% menos.` },
  { id: 'p2', slot: 'pala', name: 'Bastón de mando', fl: 'Firma decretos y estira masa.', fx: n => ({ pct: .5 * n }), desc: n => L`+${fmt(.5 * n)} s de producción por pizza a mano.` },
  { id: 'g2', slot: 'gorro', name: 'Casco microondas', fl: 'Tres minutos y tenés una idea.', fx: n => ({ heat: 1 + .3 * n, spicyDur: 3 * n }), desc: n => L`El picante se carga ${30 * n}% más rápido y dura ${3 * n} s más.` },
  { id: 'd2', slot: 'delantal', name: 'Capa de cartón', fl: 'Vuela poco, pero abriga.', fx: n => ({ gold: 1 + .2 * n }), desc: n => L`Pizzas doradas ${20 * n}% más seguido.` },
  { id: 'p3', slot: 'pala', name: 'Sable de orégano', fl: 'Hace "fzzzum" y condimenta.', fx: n => ({ riv: 1 + .5 * n, hand: 1 + .25 * n }), desc: n => L`Golpe contra la rival +${50 * n}% y pizzas a mano +${25 * n}%.` },
  { id: 'g3', slot: 'gorro', name: 'Corona de mayonesa', fl: 'No la dejes al sol.', fx: n => ({ glob: 1 + .2 * n }), desc: n => L`Toda la producción +${20 * n}%.` },
  { id: 'd3', slot: 'delantal', name: 'Delantal del otro nono', fl: 'Te queda perfecto. Da un poco de miedo.', fx: n => ({ glob: 1 + .1 * n, mm: 1 + .05 * n }), desc: n => L`Toda la producción +${10 * n}% y +${5 * n}% de masa madre.` },
];
const GEARS = Object.fromEntries(GEAR.map(g => [g.id, g]));

// ---- Decoración: se compra una vez, queda para siempre y suma 1% cada una ----
const DECOR_CATS = [['cartel', 'Cartel'], ['luz', 'Luces'], ['pared', 'Pared'], ['mesa', 'Mesada'], ['piso', 'Piso']];
const DECOR = [
  { id: 'c_madera', cat: 'cartel', name: 'De chapa', cost: 2e3 }, { id: 'c_pizarra', cat: 'cartel', name: 'Pizarra', cost: 5e6 }, { id: 'c_neon', cat: 'cartel', name: 'Neón', cost: 5e11 }, { id: 'c_oro', cat: 'cartel', name: 'Dorado', cost: 1e21 }, { id: 'c_holo', cat: 'cartel', name: 'Holograma', cost: 1e32 },
  { id: 'l_guirnalda', cat: 'luz', name: 'Guirnalda', cost: 1e4 }, { id: 'l_farol', cat: 'luz', name: 'Faroles de papel', cost: 1e8 }, { id: 'l_banderin', cat: 'luz', name: 'Banderines', cost: 1e14 }, { id: 'l_disco', cat: 'luz', name: 'Bola de boliche', cost: 1e24 }, { id: 'l_lampara', cat: 'luz', name: 'Medusas', cost: 1e36 },
  { id: 'w_nona', cat: 'pared', name: 'Foto de la nona', cost: 3e4 }, { id: 'w_diez', cat: 'pared', name: 'La diez enmarcada', cost: 1e10 }, { id: 'w_cucu', cat: 'pared', name: 'Reloj de fugazzeta', cost: 1e17 }, { id: 'w_anana', cat: 'pared', name: 'Ananá embalsamado', cost: 1e7, req: s => s.tot.raids > 0, hint: 'Rechazá una invasión de ananás.' }, { id: 'w_veloz', cat: 'pared', name: 'Cartel de Pizza Veloz', cost: 1e6, req: s => s.tot.boss > 0, hint: 'Ganale a un jefe de Pizza Veloz.' },
  { id: 'm_mate', cat: 'mesa', name: 'Mate y termo', cost: 4e3 }, { id: 'm_planta', cat: 'mesa', name: 'Albahaca', cost: 2e7 }, { id: 'm_radio', cat: 'mesa', name: 'Radio del nono', cost: 1e12 }, { id: 'm_gato', cat: 'mesa', name: 'Gato de la suerte', cost: 1e19 }, { id: 'm_copa', cat: 'mesa', name: 'Copa del mundo', cost: 1e28, req: s => s.tot.boss >= 9, hint: 'Ganale a los nueve jefes.' },
  { id: 'f_damero', cat: 'piso', name: 'Damero', cost: 1e5 }, { id: 'f_verde', cat: 'piso', name: 'Cancha', cost: 2e9 }, { id: 'f_celeste', cat: 'piso', name: 'Celeste y blanco', cost: 1e15 }, { id: 'f_rosa', cat: 'piso', name: 'Flamenco', cost: 1e22 }, { id: 'f_vip', cat: 'piso', name: 'Alfombra roja', cost: 1e34 },
];
const DEC = Object.fromEntries(DECOR.map(d => [d.id, d]));

// ---- Logros y noticias de lo nuevo ----
{
  const A = (id, name, desc, ic, test) => ACH.push({ id, name, desc, ic, test }); const fin = ACH.splice(ACH.findIndex(a => a.id === 'fin'), 1)[0];
  A('riv1', 'Competencia leal', 'Quitale un local a la pizzería rival.', 'veloz', s => s.tot.shops >= 1);
  A('riv45', 'Limpieza de cuadra', 'Quitale 45 locales.', 'veloz', s => s.tot.shops >= 45);
  A('jefe1', 'Descongelado', 'Ganale a tu primer jefe.', 'veloz', s => s.tot.boss >= 1);
  A('jefe5', 'Mitad más uno', 'Ganale a 5 jefes.', 'veloz', s => s.tot.boss >= 5);
  A('jefe9', 'El único nono', 'Ganale al otro nono.', 'veloz', s => s.tot.boss >= 9);
  A('invicto', 'Ni una mancha', 'Ganá un duelo sin que te peguen.', 'estrella', s => s.flags.invicto);
  A('cam1', 'Encontré mi camino', 'Elegí un camino para el nono.', 'loto', s => s.forms[14] || s.forms[21] || Object.values(s.maes).some(x => x) || s.path);
  A('cam3', 'Los tres caminos', 'Ascendé al menos una vez con cada camino.', 'loto', s => Object.values(s.maes).every(x => x > 0));
  A('pinta', 'Con toda la pinta', 'Equipá gorro, delantal y pala.', 'gorro', s => SLOTS.every(([k]) => s.eq[k]));
  A('dec5', 'Le di un toque', 'Comprá 5 decoraciones.', 'planta', s => Object.keys(s.dec.own).length >= 5);
  A('dec20', 'Revista de decoración', 'Comprá 20 decoraciones.', 'planta', s => Object.keys(s.dec.own).length >= 20);
  A('marca', 'Marca registrada', 'Ponele nombre a tu pizzería.', 'planta', s => s.dec.name);
  ACH.push(fin);
}
NEWS.push(
  [1, 16, 'Pizza Veloz abre a media cuadra. Su eslogan: "Ya está. Comé".'], [3, 16, 'Pizza Veloz entrega en 5 minutos. El cliente tarda 40 en masticarla.'], [5, 16, 'Detectan queso en una Pizza Veloz. La empresa pide disculpas.'],
  [7, 16, 'Empleado de Pizza Veloz visto comiendo en tu local. "No le digan a nadie".'], [9, 16, 'Pizza Veloz lanza la pizza sin masa, sin salsa y sin queso. Es una caja.'],
);
LT(FORMS, ZOOMS, PATHS, BOSSES, RIVAL_NAMES, SLOTS, GEAR, DECOR_CATS, DECOR, ACH, NEWS.slice(-5));
