// Todo el contenido del juego. Los números se afinan con tools/sim.mjs.
const BUILDINGS = [
  { id: 'empleado', name: 'Empleado', plural: 'Empleados', cost: 50, pps: 0.1, desc: 'Hace pizzas. Lento, pero hace.', world: 'La cocina' },
  { id: 'moto', name: 'Moto de delivery', plural: 'Motos', cost: 450, pps: 0.6, desc: 'Llega siempre. A veces a tu casa.', world: 'La calle' },
  { id: 'horno', name: 'Horno a leña', plural: 'Hornos', cost: 4000, pps: 3.5, desc: 'Cuatrocientos grados y cero paciencia.', world: 'La cuadra de hornos' },
  { id: 'local', name: 'Local de barrio', plural: 'Locales', cost: 36000, pps: 20, desc: 'Mesas de fórmica y una tele con el partido.', world: 'El barrio' },
  { id: 'cadena', name: 'Franquicia', plural: 'Franquicias', cost: 4e5, pps: 130, desc: 'La misma pizza en todas las esquinas.', world: 'La avenida' },
  { id: 'fabrica', name: 'Fábrica', plural: 'Fábricas', cost: 5e6, pps: 950, desc: 'Entra harina, sale pizza. No preguntes.', world: 'La zona fabril' },
  { id: 'complejo', name: 'Complejo industrial', plural: 'Complejos', cost: 7e7, pps: 7500, desc: 'Fábricas que fabrican fábricas de pizza.', world: 'El polo muzzarellero' },
  { id: 'ciudad', name: 'Ciudad Pizza', plural: 'Ciudades', cost: 1.2e9, pps: 65000, desc: 'Tres millones de habitantes. Todos amasan.', world: 'Ciudad Pizza' },
  { id: 'provincia', name: 'Provincia', plural: 'Provincias', cost: 2.4e10, pps: 6.2e5, desc: 'Ríos de salsa, montañas de queso.', world: 'La provincia' },
  { id: 'pais', name: 'País', plural: 'Países', cost: 5e11, pps: 6.4e6, desc: 'Himno, bandera y horno propio.', world: 'La República de la Pizza' },
  { id: 'continente', name: 'Continente', plural: 'Continentes', cost: 1.2e13, pps: 7.2e7, desc: 'La deriva continental ahora es al molde.', world: 'Los siete continentes' },
  { id: 'planeta', name: 'Planeta Pizza', plural: 'Planetas', cost: 3.5e14, pps: 9e8, desc: 'Núcleo de muzzarella fundida.', world: 'La órbita' },
  { id: 'sistema', name: 'Sistema solar', plural: 'Sistemas solares', cost: 1.2e16, pps: 1.3e10, desc: 'El sol es el horno. Siempre lo fue.', world: 'El sistema solar' },
  { id: 'galaxia', name: 'Galaxia', plural: 'Galaxias', cost: 5e17, pps: 2.2e11, desc: 'Cien mil millones de porciones.', world: 'La Vía Láctea (descremada)' },
  { id: 'universo', name: 'Universo', plural: 'Universos', cost: 2.5e19, pps: 4.2e12, desc: 'En expansión, como la masa.', world: 'El universo' },
  { id: 'multiverso', name: 'Multiverso', plural: 'Multiversos', cost: 1.5e21, pps: 1e14, desc: 'Todas las pizzas posibles. También la de ananá.', world: 'El multiverso' },
];
const MILESTONES = [25, 50, 100, 150, 200, 250, 300, 350, 400, 450, 500, 600, 700, 800, 900, 1000];
const TIER_REQ = [5, 25, 50, 100, 150];
const TIER_COST = [25, 900, 5e4, 4e7, 4e10];
// Cinco mejoras por edificio (cada una lo duplica)
const TIER_NAMES = [
  [['Gorrito reglamentario', 'Ahora parece que saben lo que hacen.'], ['Mate en la cocina', 'Baja la tensión, sube la producción.'], ['Aguinaldo', 'Dos por año. Lloran de emoción sobre la masa.'], ['Cumbia al palo', 'Amasan en cuatro por cuatro.'], ['Tercer brazo', 'Recursos Humanos prefiere no hablar del tema.']],
  [['Mochila térmica', 'La pizza llega tibia. Un hito histórico.'], ['Atajo por la plaza', 'Las palomas ya firmaron la paz.'], ['Escape deportivo', 'No van más rápido, pero suena que sí.'], ['Semáforos amigos', 'Siempre verdes. Conocemos a alguien.'], ['Motos voladoras', 'El casco sigue siendo obligatorio.']],
  [['Leña de quebracho', 'Quema parejo y con carácter.'], ['Pala de aluminio', 'El nono la odia. Anda mejor.'], ['Piso refractario', 'La base cruje como debe.'], ['Fuego azul', 'El bombero vino, probó y se quedó.'], ['Horno de plasma', 'Cocina la pizza antes de que la pidas.']],
  [['Mesas en la vereda', 'Con papelito doblado bajo la pata.'], ['Fainá de cortesía', 'Nadie la pidió. Todos la comen.'], ['Tele con el partido', 'En diferido, pero no avises.'], ['Mozo de toda la vida', 'No anota nada. No se olvida nada.'], ['Patrimonio histórico', 'Ya no te pueden cerrar. Nunca.']],
  [['Cartel de neón', 'Se ve desde la ruta y desde el sueño.'], ['Combo familiar', 'Alimenta a cuatro o a un adolescente.'], ['Mascota gigante', 'Una porción de dos metros que abraza.'], ['Local arriba del local', 'La vereda ya estaba ocupada.'], ['Franquicias franquiciadas', 'Es legal en once países.']],
  [['Cinta transportadora', 'Con las pizzas mirando al costado.'], ['Turno noche', 'La luna también tiene hambre.'], ['Robots amasadores', 'Sueñan con ovejas de muzzarella.'], ['Queso por cañería', 'Alta presión, alta felicidad.'], ['Fábrica sin techo', 'Las pizzas salen directo para arriba.']],
  [['Tren de harina', 'Doscientos vagones, un solo estornudo.'], ['Silos de orégano', 'Huele a domingo en tres provincias.'], ['Reactor de levadura', 'Se expande de manera controlada.'], ['Inteligencia artesanal', 'Le pone cariño a escala.'], ['Volcán de salsa', 'Domesticado. Más o menos.']],
  [['Subte de muzzarella', 'Línea P, combina con todo.'], ['Edificios al molde', 'Bordes altos, vista linda.'], ['Impuesto a la porción', 'Se paga en porciones.'], ['Hora pico de pizza', 'Es a toda hora.'], ['Alcalde pizzero', 'Ganó con el 100% y dos morrones.']],
  [['Ruta provincial 8 Porciones', 'Peaje: una aceituna.'], ['Vacas motivadas', 'Dan muzzarella directo.'], ['Cosecha de calabresa', 'Se planta en agosto.'], ['Río de salsa navegable', 'Prohibido bañarse. Todos se bañan.'], ['Cordillera de provolone', 'Nieva parmesano en las cumbres.']],
  [['Himno a la pizza', 'Dura lo que tarda el horno.'], ['Moneda: la Porción', 'Ocho hacen una Grande.'], ['Ministerio de Salsa', 'El único que cumple los plazos.'], ['Servicio amasador obligatorio', 'Un año, mucha harina.'], ['Mundial de Pizza', 'Lo ganamos. Por penales, obvio.']],
  [['Puente de masa', 'Une costas y paladares.'], ['Placas tectónicas de pizza', 'El sismo te trae la porción.'], ['Paz mundial al corte', 'Nadie pelea con la boca llena.'], ['Océano de aceite de oliva', 'Extra virgen y muy profundo.'], ['Pangea al molde', 'Volvimos a juntar todo. Estaba mejor así.']],
  [['Anillos de cebolla', 'Astronómicamente crocantes.'], ['Atmósfera de orégano', 'Respirar engorda.'], ['Luna de provoleta', 'Marea alta de chimichurri.'], ['Gravedad al dente', 'Todo cae del lado del queso.'], ['Planeta relleno', 'Tiene jamón hasta el manto.']],
  [['Cinturón de aceitunas', 'Cuidado con los carozos.'], ['Sol a 400 grados', 'Le bajamos la temperatura. Punto justo.'], ['Cometa de parmesano', 'Pasa cada 76 pizzas.'], ['Eclipse de pepperoni', 'Se mira con anteojos y servilleta.'], ['Esfera de Dyson al molde', 'Toda la energía, todo el gratén.']],
  [['Agujero negro limpiaplatos', 'No deja ni las migas.'], ['Brazos espirales de masa', 'Los revolea un nono cósmico.'], ['Nebulosa de harina', 'Ahí nacen las pizzas.'], ['Hiperdelivery', 'Treinta minutos luz o es gratis.'], ['Colisión de galaxias', 'Mitad y mitad.']],
  [['Materia napolitana', 'El 27% del universo y el 100% del sabor.'], ['Constante de muzzarella', 'Resulta que no era tan constante.'], ['Entropía al horno', 'El desorden crece. El orégano también.'], ['Teoría de los hilos de queso', 'Todo vibra cuando estirás la porción.'], ['Universo horneado', 'Trece mil millones de años. Recién está a punto.']],
  [['Pizza de Schrödinger', 'Fría y caliente hasta que abrís la caja.'], ['Portal al horno de al lado', 'El de al lado también sos vos.'], ['Nonos infinitos', 'Todos dicen que la suya es la mejor.'], ['Línea temporal con más queso', 'Es esta. De nada.'], ['La masa que amasa', 'Ya no se sabe quién estira a quién.']],
];
const MANAGERS = [
  { name: 'Norma', desc: 'Con solo mirar, la masa leva.', skin: 1, hair: '#8a8a92', style: 'bun', shirt: '#b23a48' },
  { name: 'El Turco', desc: 'Conoce cada pozo de la ciudad por su nombre.', skin: 2, hair: '#2b2028', style: 'short', shirt: '#2f6f8f' },
  { name: 'Don Brasas', desc: 'No tiene cejas desde 1987.', skin: 2, hair: '#d8d4cc', style: 'bald', shirt: '#c65a1e' },
  { name: 'Marta', desc: 'Sabe tu pedido, tu nombre y tus secretos.', skin: 0, hair: '#c4572a', style: 'long', shirt: '#4a7c3a' },
  { name: 'Licenciado Paz', desc: 'Dice "sinergia" y las ventas suben.', skin: 1, hair: '#3a2a22', style: 'slick', shirt: '#33415f' },
  { name: 'Ingeniera Volt', desc: 'Arregla robots con un repasador.', skin: 3, hair: '#1f1a2a', style: 'bun', shirt: '#d9a21b' },
  { name: 'Mister Harina', desc: 'Es dueño del trigo. De todo el trigo.', skin: 0, hair: '#f0ead8', style: 'slick', shirt: '#5b4a8a' },
  { name: 'La Intendenta', desc: 'Cortó tantas cintas como pizzas.', skin: 2, hair: '#5a2e1a', style: 'long', shirt: '#a8325e' },
  { name: 'Gobernador Fugazza', desc: 'Promete queso y entrega queso. Un caso raro.', skin: 1, hair: '#6b4a2a', style: 'short', shirt: '#2d6a4f' },
  { name: 'Presidente Napo', desc: 'Gobierna por decreto y orégano.', skin: 0, hair: '#4a4a55', style: 'slick', shirt: '#1d3d70' },
  { name: 'La Diplomática', desc: 'Evitó cuatro guerras con una grande de muzza.', skin: 3, hair: '#2a1a1a', style: 'long', shirt: '#7a3fa0' },
  { name: 'Comandante Órbita', desc: 'Flota, grita órdenes y no pierde un morrón.', skin: 1, hair: '#e8b23a', style: 'short', shirt: '#cfd6e4' },
  { name: 'Helio', desc: 'Es literalmente un pedazo de sol. Buena gente.', skin: 4, hair: '#ff7a1a', style: 'spiky', shirt: '#ffcf3f' },
  { name: 'Zorblax', desc: 'Tres ojos, ningún feriado.', skin: 5, hair: '#2f8f5b', style: 'spiky', shirt: '#6a3fd0' },
  { name: 'La Constante', desc: 'Existe desde antes. Prefiere media masa.', skin: 6, hair: '#e8e0ff', style: 'long', shirt: '#2a1f5a' },
  { name: 'Vos (otro)', desc: 'Sos vos, de una línea donde te levantaste temprano.', skin: 1, hair: '#ff3fa4', style: 'spiky', shirt: '#17c3b2' },
];
const MANAGER_MAX = 8;

// ---- Recetas: multiplican el precio y cambian la pizza que hacés ----
const RECIPES = [
  { id: 'muzza', name: 'Muzzarella', cost: 0, mult: 1, desc: 'La de siempre. La que no falla.' },
  { id: 'fugazzeta', name: 'Fugazzeta', cost: 600, mult: 1.6, desc: 'Cebolla, queso y nada de besos.' },
  { id: 'napo', name: 'Napolitana', cost: 7000, mult: 1.6, desc: 'Tomate en rodajas y ajo sin culpa.' },
  { id: 'jamon', name: 'Jamón y morrones', cost: 90000, mult: 1.7, desc: 'El clásico del cumpleaños.' },
  { id: 'calabresa', name: 'Calabresa', cost: 1.1e6, mult: 1.7, desc: 'Longaniza que mancha y enamora.' },
  { id: 'roque', name: 'Roquefort', cost: 1.6e7, mult: 1.8, desc: 'Huele a que hoy cenás solo.' },
  { id: 'cuatro', name: 'Cuatro quesos', cost: 3e8, mult: 1.8, desc: 'El quinto es un secreto.' },
  { id: 'rucula', name: 'Rúcula y crudo', cost: 6e9, mult: 1.9, desc: 'La ensalada que se animó.' },
  { id: 'huevo', name: 'A caballo', cost: 1.3e11, mult: 1.9, desc: 'Con huevos fritos. El caballo está bien.' },
  { id: 'anana', name: 'Ananá', cost: 3e12, mult: 2, desc: 'Perdiste amigos. Ganaste plata.' },
  { id: 'diabla', name: 'La Diabla', cost: 8e13, mult: 2.2, desc: 'Ají puro. Se firma un papel antes.' },
  { id: 'trufa', name: 'Trufa negra', cost: 2.5e15, mult: 2.2, desc: 'La encontró un chancho con posgrado.' },
  { id: 'oro', name: 'Oro 24 quilates', cost: 9e16, mult: 2.4, desc: 'No tiene gusto a nada. Se vende sola.' },
  { id: 'radio', name: 'Radiactiva', cost: 4e18, mult: 2.4, desc: 'Se calienta sola y te ilumina el living.' },
  { id: 'meteoro', name: 'Meteorito', cost: 2e20, mult: 2.6, desc: 'Crocante por fuera, hierro por dentro.' },
  { id: 'negro', name: 'Agujero negro', cost: 1.5e22, mult: 3, desc: 'Te come ella a vos.' },
  { id: 'anti', name: 'Antimateria', cost: 1.5e24, mult: 3.5, desc: 'No la mezcles con la común.' },
  { id: 'glitch', name: 'P1ZZ4.EXE', cost: 3e26, mult: 4, desc: 'Error 404: masa no encontrada. Riquísima.' },
  { id: 'final', name: 'La Pizza Primordial', cost: 1e42, mult: 100, desc: 'La primera. La última. La única.', cosmic: true },
];

// ---- Mejoras sueltas ----
// fx: cp (pasos por clic), hand (x por pizza a mano), pct (segundos de producción por pizza), glob (x), spicy, spicyDur, spicyMax, gold, goldDur, perfect
const UPGRADES = [
  { id: 'h1', kind: 'mano', name: 'Palo de amasar del nono', cost: 120, fx: { cp: 1 }, desc: 'Cada clic avanza un paso más.', fl: 'Tiene marcas de 1954 y una de 1978.' },
  { id: 'h2', kind: 'mano', name: 'Harina en los codos', cost: 700, fx: { hand: 3 }, desc: 'Tus pizzas a mano valen el triple.', fl: 'Señal de profesional.' },
  { id: 'h3', kind: 'mano', name: 'Cucharón doble', cost: 6000, fx: { cp: 1, hand: 2 }, desc: 'Un paso más por clic y pizzas a mano x2.', fl: 'Salsa a dos carriles.' },
  { id: 'h4', kind: 'mano', name: 'Boca a boca', cost: 40000, fx: { pct: .15 }, desc: 'Cada pizza a mano suma 0,15 s de producción.', fl: 'Mi cuñado dice que está buena.' },
  { id: 'h5', kind: 'mano', name: 'Revoleo profesional', cost: 5e5, fx: { cp: 1, pct: .15 }, desc: 'Un paso más por clic y +0,15 s de producción.', fl: 'La masa toca el techo. Baja con telarañas.' },
  { id: 'h6', kind: 'mano', name: 'Termostato', cost: 3e6, fx: { perfect: 1 }, desc: 'La zona "a punto" del horno es el doble de grande.', fl: 'Se acabó el meter la mano para ver.' },
  { id: 'h7', kind: 'mano', name: 'Manos bendecidas', cost: 9e7, fx: { cp: 2, pct: .2 }, desc: 'Dos pasos más por clic y +0,2 s de producción.', fl: 'El cura del barrio pidió dos docenas.' },
  { id: 'h8', kind: 'mano', name: 'Ocho brazos', cost: 3e10, fx: { pct: .3 }, desc: '+0,3 s de producción por pizza a mano.', fl: 'Comprar delantal se complicó.' },
  { id: 'h9', kind: 'mano', name: 'Amasado cuántico', cost: 5e13, fx: { pct: .4 }, desc: '+0,4 s de producción por pizza a mano.', fl: 'Está amasada y sin amasar.' },
  { id: 'h10', kind: 'mano', name: 'Un clic, un mundo', cost: 1e18, fx: { pct: .6 }, desc: '+0,6 s de producción por pizza a mano.', fl: 'Cada clic alimenta a un país chico.' },
  { id: 'h11', kind: 'mano', name: 'La mano invisible', cost: 5e22, fx: { pct: 1 }, desc: '+1 s de producción por pizza a mano.', fl: 'Resulta que era un pizzero.' },

  { id: 's0', kind: 'fuego', name: 'Aceite picante', cost: 1500, fx: { spicy: 1 }, desc: 'Desbloquea el MODO PICANTE: amasá para cargar el ají y prendelo fuego.', fl: 'Dos gotas. Tres, si no querés a nadie.' },
  { id: 's1', kind: 'fuego', name: 'Jalapeño', cost: 2.5e5, fx: { spicyMax: 1 }, desc: 'El modo picante puede subir a nivel 2.', fl: 'Pica al entrar.' },
  { id: 's2', kind: 'fuego', name: 'Habanero', cost: 4e8, fx: { spicyMax: 1, spicyDur: 4 }, desc: 'Nivel picante 3 y +4 s de duración.', fl: 'Pica al entrar y al salir.' },
  { id: 's3', kind: 'fuego', name: 'Ají fantasma', cost: 2e12, fx: { spicyMax: 1 }, desc: 'Nivel picante 4.', fl: 'Lo ves venir y no podés hacer nada.' },
  { id: 's4', kind: 'fuego', name: 'Segador escarlata', cost: 6e16, fx: { spicyMax: 1, spicyDur: 4 }, desc: 'Nivel picante 5 y +4 s de duración.', fl: 'Prohibido en cocinas con techo de madera.' },

  { id: 'g1', kind: 'oro', name: 'Imán de heladera', cost: 25000, fx: { gold: 1.3 }, desc: 'Las pizzas doradas aparecen 30% más seguido.', fl: 'Todos lo tienen. Nadie sabe de dónde salió.' },
  { id: 'g2', kind: 'oro', name: 'Trébol de albahaca', cost: 8e7, fx: { goldDur: 1.5 }, desc: 'Los efectos dorados duran 50% más.', fl: 'Cuatro hojas y un perfume bárbaro.' },
  { id: 'g3', kind: 'oro', name: 'Herradura de fainá', cost: 9e12, fx: { gold: 1.4 }, desc: 'Las pizzas doradas aparecen 40% más seguido.', fl: 'Se cuelga con las puntas para arriba.' },
  { id: 'g4', kind: 'oro', name: 'Gato de la suerte', cost: 4e18, fx: { goldDur: 1.5 }, desc: 'Los efectos dorados duran 50% más.', fl: 'Mueve la patita. Espera una porción.' },

  { id: 'm1', kind: 'mkt', name: 'Volantes en el parabrisas', cost: 2500, fx: { glob: 1.25 }, desc: 'Toda la producción +25%.', fl: 'El 99% termina en el piso. Alcanza.' },
  { id: 'm2', kind: 'mkt', name: 'Pizarrón con tiza', cost: 60000, fx: { glob: 1.25 }, desc: 'Toda la producción +25%.', fl: '"HOY: lo mismo que ayer".' },
  { id: 'm3', kind: 'mkt', name: 'Jingle de la radio', cost: 1.5e6, fx: { glob: 1.35 }, desc: 'Toda la producción +35%.', fl: 'No te lo sacás más de la cabeza.' },
  { id: 'm4', kind: 'mkt', name: 'Video viral', cost: 5e7, fx: { glob: 1.35 }, desc: 'Toda la producción +35%.', fl: 'Es un gato comiendo fugazzeta.' },
  { id: 'm5', kind: 'mkt', name: 'Pasacalles', cost: 2e9, fx: { glob: 1.5 }, desc: 'Toda la producción +50%.', fl: '"Muzza, volvé. Te perdono".' },
  { id: 'm6', kind: 'mkt', name: 'Satélite publicitario', cost: 1e11, fx: { glob: 1.5 }, desc: 'Toda la producción +50%.', fl: 'La noche ya no es oscura, es promo.' },
  { id: 'm7', kind: 'mkt', name: 'Día Mundial de la Pizza', cost: 6e12, fx: { glob: 1.6 }, desc: 'Toda la producción +60%.', fl: 'Es feriado. Es todos los días.' },
  { id: 'm8', kind: 'mkt', name: 'Sueños patrocinados', cost: 7e14, fx: { glob: 1.7 }, desc: 'Toda la producción +70%.', fl: 'Soñaste con esto. Te cobramos.' },
  { id: 'm9', kind: 'mkt', name: 'Mensaje a las estrellas', cost: 1e17, fx: { glob: 1.8 }, desc: 'Toda la producción +80%.', fl: 'Contestaron: "Sin aceitunas".' },
  { id: 'm10', kind: 'mkt', name: 'Publicidad en el Big Bang', cost: 5e19, fx: { glob: 2 }, desc: 'Duplica toda la producción.', fl: 'Eslogan: "Todo empezó con hambre".' },
  { id: 'm11', kind: 'mkt', name: 'Religión napolitana', cost: 1e23, fx: { glob: 2 }, desc: 'Duplica toda la producción.', fl: 'Un solo mandamiento: no uses cubiertos.' },
];
LT(BUILDINGS, TIER_NAMES, UPGRADES); // los nombres se traducen antes de armar las descripciones
// Sinergias: cada "de" potencia a "a"
const SYNERGIES = [
  { id: 'y0', a: 1, de: 0, pct: 1, cost: 30000, name: 'El primo del empleado', fl: 'También tiene moto. También es primo tuyo.' },
  { id: 'y1', a: 3, de: 2, pct: 2, cost: 2e6, name: 'Horno a la vista', fl: 'La gente mira el fuego y pide de más.' },
  { id: 'y2', a: 4, de: 1, pct: 2, cost: 3e7, name: 'Flota unificada', fl: 'Cuatrocientas motos, un solo bocinazo.' },
  { id: 'y3', a: 5, de: 0, pct: 2, cost: 5e8, name: 'Obreros de la masa', fl: 'Ficharon con harina en los dedos.' },
  { id: 'y4', a: 7, de: 3, pct: 3, cost: 1e11, name: 'Un local por cuadra', fl: 'Y dos en la esquina.' },
  { id: 'y5', a: 8, de: 6, pct: 3, cost: 3e12, name: 'Parque industrial provincial', fl: 'Exento de impuestos y de ensalada.' },
  { id: 'y6', a: 10, de: 9, pct: 4, cost: 1.5e15, name: 'Tratado de libre queso', fl: 'Aduanas con olor a gloria.' },
  { id: 'y7', a: 12, de: 11, pct: 5, cost: 1.5e18, name: 'Alineación planetaria', fl: 'En fila, como en la cinta.' },
  { id: 'y8', a: 15, de: 2, pct: 5, cost: 2e23, name: 'El primer horno', fl: 'En cada universo, alguien prende el fuego.' },
];
LT(SYNERGIES);
for (const y of SYNERGIES) UPGRADES.push({ id: y.id, kind: 'sin', name: y.name, cost: y.cost, syn: y, fx: {}, fl: y.fl, desc: L`${BUILDINGS[y.a].plural}: +${y.pct}% por cada ${BUILDINGS[y.de].name.toLowerCase()} que tengas.` });
BUILDINGS.forEach((b, i) => TIER_NAMES[i].forEach(([name, fl], t) => UPGRADES.push({
  id: 'b' + i + '_' + t, kind: 'edif', b: i, tier: t, name, fl, fx: {}, cost: b.cost * TIER_COST[t], desc: L`${b.plural}: producen el doble.`,
})));
UPGRADES.sort((a, b) => a.cost - b.cost);
const UP = Object.fromEntries(UPGRADES.map(u => [u.id, u]));

const SPICY = [
  { name: 'Suave', mult: 1, c: '#7fb83a' }, { name: 'Picantito', mult: 2, c: '#ffb52e' }, { name: 'Jalapeño', mult: 3, c: '#ff8a1f' },
  { name: 'Habanero', mult: 5, c: '#ff5a1f' }, { name: 'Ají fantasma', mult: 8, c: '#ff2f2f' }, { name: 'Segador', mult: 13, c: '#e0126a' },
  { name: 'Aliento de dragón', mult: 21, c: '#b026ff' }, { name: 'Núcleo solar', mult: 40, c: '#4fd8ff' }, { name: 'PICANTE INFINITO', mult: 77, c: '#ffffff' },
];

// ---- Árbol de la Masa Madre (se paga con masa madre) ----
// x,y: posición en la grilla
const TREE = [
  { id: 'raiz', x: 4, y: 0, cost: 1, name: 'Masa madre viva', desc: 'Toda la producción x2. Hay que darle de comer todos los días.', ic: 'masa' },
  { id: 'a1', x: 0, y: 1, req: ['raiz'], cost: 2, name: 'Plata en el colchón', desc: 'Cada partida arranca con $25.000.', ic: 'moneda' },
  { id: 'a2', x: 0, y: 2, req: ['a1'], cost: 12, name: 'Gente de confianza', desc: 'Arrancás con 10 empleados, 10 motos y 5 hornos.', ic: 'b0' },
  { id: 'a3', x: 0, y: 3, req: ['a2'], cost: 150, name: 'Herencia inesperada', desc: 'Arrancás con 25 de cada uno de los primeros cinco negocios.', ic: 'b3' },
  { id: 'a4', x: 0, y: 4, req: ['a3'], cost: 5000, name: 'Imperio en cajas', desc: 'Arrancás con 50 de cada uno de los primeros nueve negocios.', ic: 'b8' },
  { id: 'b1', x: 1, y: 1, req: ['raiz'], cost: 2, name: 'Muñeca entrenada', desc: '+2 pasos por clic, desde el principio.', ic: 'mano' },
  { id: 'b2', x: 1, y: 2, req: ['b1'], cost: 20, name: 'Tacto de nono', desc: '+0,5 s de producción por pizza a mano.', ic: 'mano' },
  { id: 'b3', x: 1, y: 3, req: ['b2'], cost: 200, name: 'Brazo mecánico', desc: 'Un brazo amasa solo: 3 clics por segundo.', ic: 'b5' },
  { id: 'b4', x: 1, y: 4, req: ['b3'], cost: 8000, name: 'Pulpo pizzero', desc: 'El brazo pasa a 8 clics por segundo y +1 s por pizza a mano.', ic: 'mano' },
  { id: 'c1', x: 3, y: 1, req: ['raiz'], cost: 3, name: 'Paladar de fuego', desc: 'El picante se carga 60% más rápido.', ic: 'aji' },
  { id: 'c2', x: 3, y: 2, req: ['c1'], cost: 25, name: 'Leche en la heladera', desc: 'El modo picante dura 10 s más.', ic: 'aji' },
  { id: 'c3', x: 3, y: 3, req: ['c2'], cost: 400, name: 'Aliento de dragón', desc: 'Nivel picante máximo +1. Asegurá las cortinas.', ic: 'aji' },
  { id: 'c4', x: 3, y: 4, req: ['c3'], cost: 12000, name: 'Combustión espontánea', desc: 'El modo picante se prende solo cuando está cargado.', ic: 'aji' },
  { id: 'd1', x: 5, y: 1, req: ['raiz'], cost: 3, name: 'Ojo de lince', desc: 'Pizzas doradas 50% más seguido.', ic: 'dorada' },
  { id: 'd2', x: 5, y: 2, req: ['d1'], cost: 30, name: 'Suerte de kiosco', desc: 'Raspaditas: el doble de seguido y menos tickets perdedores.', ic: 'ticket' },
  { id: 'd3', x: 5, y: 3, req: ['d2'], cost: 500, name: 'Doble o doble', desc: 'Las pizzas doradas tienen 35% de chance de dar dos efectos.', ic: 'dorada' },
  { id: 'd4', x: 5, y: 4, req: ['d3'], cost: 10000, name: 'Perro atrapaporciones', desc: 'Si no agarrás una pizza dorada, el perro la trae.', ic: 'dorada' },
  { id: 'e1', x: 7, y: 1, req: ['raiz'], cost: 4, name: 'Contador creativo', desc: 'Las mejoras y recetas cuestan 20% menos.', ic: 'moneda' },
  { id: 'e2', x: 7, y: 2, req: ['e1'], cost: 40, name: 'Descuento por cantidad', desc: 'Los negocios cuestan 15% menos.', ic: 'b4' },
  { id: 'e3', x: 7, y: 3, req: ['e2'], cost: 600, name: 'Precios congelados', desc: 'El precio de los negocios sube más lento (1,15 → 1,14).', ic: 'b10' },
  { id: 'e4', x: 7, y: 4, req: ['e3'], cost: 15000, name: 'Monopolio amable', desc: 'Los managers cuestan 90% menos.', ic: 'b9' },
  { id: 'f1', x: 8, y: 1, req: ['raiz'], cost: 3, name: 'Turno noche', desc: 'Con el juego cerrado producís al 100% (antes 50%), hasta 24 horas.', ic: 'luna' },
  { id: 'f2', x: 8, y: 2, req: ['f1'], cost: 25, name: 'Managers con iniciativa', desc: 'Cada manager puede comprar solo su negocio (se prende en Managers).', ic: 'b6' },
  { id: 'f3', x: 8, y: 3, req: ['f2'], cost: 250, name: 'Secretaria eficiente', desc: 'Las mejoras y recetas se compran solas (se apaga en Ajustes).', ic: 'b7' },
  { id: 'f4', x: 8, y: 4, req: ['f3'], cost: 6000, name: 'Sucursal en el limbo', desc: 'La producción sin jugar es del 200%, hasta 3 días.', ic: 'luna' },
  { id: 'r2', x: 4, y: 2, req: ['raiz'], cost: 10, name: 'Receta de familia', desc: 'Toda la producción x2.', ic: 'masa' },
  { id: 'r3', x: 4, y: 3, req: ['r2'], cost: 300, name: 'El secreto está en la masa', desc: 'Toda la producción x3.', ic: 'masa' },
  { id: 'r4', x: 4, y: 4, req: ['r3'], cost: 5000, name: 'Fermentación eterna', desc: 'Toda la producción x5.', ic: 'masa' },
  { id: 'r5', x: 4, y: 5, req: ['r4'], cost: 100000, name: 'Singularidad de masa', desc: 'Toda la producción x10. Algo empieza a temblar...', ic: 'bang' },
];
const TR = Object.fromEntries(TREE.map(t => [t.id, t]));

// ---- Ajíes Cósmicos (segunda capa: el Big Bang) ----
const COSMIC = [
  { id: 'k1', cost: 1, name: 'Memoria de la masa', desc: 'Después de cada Big Bang arrancás con 500 de masa madre.', ic: 'masa' },
  { id: 'k2', cost: 1, name: 'Levadura cuántica', desc: 'Ganás el triple de masa madre al ascender.', ic: 'masa' },
  { id: 'k3', cost: 2, name: 'Escala rota', desc: 'Nivel picante máximo +2. Los bomberos renunciaron.', ic: 'aji' },
  { id: 'k4', cost: 2, name: 'Dedos infinitos', desc: '+3 s de producción por pizza a mano.', ic: 'mano' },
  { id: 'k5', cost: 3, name: 'Lluvia de oro', desc: 'Pizzas doradas el doble de seguido y duran el doble.', ic: 'dorada' },
  { id: 'k6', cost: 4, name: 'Efecto mariposa', desc: 'Los multiplicadores por cantidad de negocios pasan de x2 a x2,5.', ic: 'b14' },
  { id: 'k7', cost: 6, name: 'El nono original', desc: 'Toda la producción x1.000.', ic: 'nono' },
  { id: 'k8', cost: 10, name: 'Más allá del queso', desc: 'Toda la producción elevada a la 1,05.', ic: 'bang' },
];

const GOLDEN = [
  { id: 'fiebre', w: 30, name: 'Fiebre de pizza', desc: 'Producción x7', mult: 7, t: 40 },
  { id: 'propina', w: 30, name: 'Propina gorda' },
  { id: 'dios', w: 14, name: 'La mano del nono', desc: 'Pizzas a mano x15', hand: 15, t: 20 },
  { id: 'lluvia', w: 14, name: 'Lluvia de muzza' },
  { id: 'ticket', w: 8, name: 'Raspadita gratis' },
  { id: 'aji', w: 8, name: 'Ají suelto' },
  { id: 'locura', w: 3, name: 'LOCURA TOTAL', desc: 'Producción x77', mult: 77, t: 10 },
];
const PRIZES = [
  { id: 'moneda', w: 26, name: 'Vuelto', desc: '3 minutos de producción' },
  { id: 'pizza', w: 16, name: 'Grande de muzza', desc: '12 minutos de producción' },
  { id: 'dorada', w: 9, name: 'Fiebre de pizza', desc: 'Producción x7 durante 60 s' },
  { id: 'aji', w: 8, name: 'Ají al rojo', desc: 'Modo picante ya, un nivel más' },
  { id: 'estrella', w: 5, name: 'Estrella del crítico', desc: '+3% de producción para siempre' },
  { id: 'jackpot', w: 1.5, name: 'POZO MUZZARELLERO', desc: '1 hora de producción' },
];

// ---- Logros: cada uno suma +2% de producción ----
const ACH = [];
{
  const A = (id, name, desc, ic, test) => ACH.push({ id, name, desc, ic, test });
  const hand = [[1, 'La primera', 'Vendé tu primera pizza.'], [25, 'Ya le agarré la mano'], [100, 'Cien al hilo'], [500, 'Codo de pizzero'], [2000, 'Tendinitis artesanal'], [10000, 'Leyenda de la mesada']];
  hand.forEach(([n, t, d]) => A('hand' + n, t, d || L`Hacé ${n.toLocaleString(LANG === 'en' ? 'en-US' : 'es-AR')} pizzas a mano.`, 'mano', s => s.tot.hand >= n));
  const earn = [[1e3, 'Para el alquiler'], [1e6, 'Millonario de barrio'], [1e9, 'Cotizo en bolsa'], [1e12, 'El FMI me pide a mí'], [1e15, 'Compré el banco'], [1e18, 'Compré los bancos'], [1e21, 'La plata ya no entra'], [1e27, 'Números inventados'], [1e33, 'Se rompió la calculadora'], [1e42, 'Economía post-queso'], [1e54, 'Más plata que átomos']];
  earn.forEach(([n, t]) => A('earn' + n, t, L`Ganá ${n >= 1e33 ? '1e' + Math.round(Math.log10(n)) : '$1' + SUFFIX[Math.round(Math.log10(n) / 3)]} en total.`, 'moneda', s => s.tot.earned >= n));
  const own1 = ['Tengo gente', 'Rueda la rueda', 'Se prendió', 'Con persiana y todo', 'Me copio a mí mismo', 'Olor a progreso', 'El humo es blanco', 'Intendente de facto', 'Pago mis peajes', 'Presidente de la masa', 'Dale la vuelta al mapa', 'Un pequeño paso para la pizza', 'Alrededor del horno', 'Espiral de sabor', 'Todo es pizza', 'Todas las pizzas, todas'];
  BUILDINGS.forEach((b, i) => {
    A('own' + i, own1[i], i ? L`Abrí tu primer negocio de este tipo: ${b.name}.` : 'Contratá tu primer empleado.', 'b' + i, s => s.b[i] >= 1);
    A('cien' + i, L`${b.plural} x100`, L`Llegá a 100 ${b.plural.toLowerCase()}.`, 'b' + i, s => s.b[i] >= 100);
  });
  A('perf1', 'A punto', 'Sacá una pizza en el punto justo.', 'horno', s => s.tot.perfect >= 1);
  A('perf50', 'Reloj biológico', 'Sacá 50 pizzas a punto.', 'horno', s => s.tot.perfect >= 50);
  A('perf500', 'Uno con el horno', 'Sacá 500 pizzas a punto.', 'horno', s => s.tot.perfect >= 500);
  A('gold1', 'Brilla y vuela', 'Agarrá una pizza dorada.', 'dorada', s => s.tot.golden >= 1);
  A('gold25', 'Cazador de porciones', 'Agarrá 25 pizzas doradas.', 'dorada', s => s.tot.golden >= 25);
  A('gold150', 'El rey Midas comía pizza', 'Agarrá 150 pizzas doradas.', 'dorada', s => s.tot.golden >= 150);
  A('spi1', 'Pica, pica', 'Prendé el modo picante.', 'aji', s => s.tot.spicyMax >= 1);
  A('spi3', 'No me pasa nada', 'Llegá al nivel picante 3.', 'aji', s => s.tot.spicyMax >= 3);
  A('spi5', 'Llamen a alguien', 'Llegá al nivel picante 5.', 'aji', s => s.tot.spicyMax >= 5);
  A('spi6', 'Prendí las cortinas', 'Llegá al nivel picante 6.', 'aji', s => s.tot.spicyMax >= 6);
  A('spi8', 'Trasciendo el dolor', 'Llegá al PICANTE INFINITO.', 'aji', s => s.tot.spicyMax >= 8);
  A('scr1', 'Con la uña', 'Raspá una raspadita.', 'ticket', s => s.tot.scratched >= 1);
  A('scr30', 'Cliente del kiosco', 'Raspá 30 raspaditas.', 'ticket', s => s.tot.scratched >= 30);
  A('jack', 'POZO', 'Ganá el pozo muzzarellero.', 'ticket', s => s.tot.jackpot >= 1);
  A('cri1', 'Mis respetos al chef', 'Conformá al crítico.', 'estrella', s => s.tot.critic >= 1);
  A('cri10', 'Diez estrellas', 'Conformá al crítico 10 veces.', 'estrella', s => s.tot.critic >= 10);
  A('pin1', 'Fruta no', 'Rechazá una invasión de ananás.', 'pina', s => s.tot.raids >= 1);
  A('pin10', 'Enemigo público del ananá', 'Rechazá 10 invasiones.', 'pina', s => s.tot.raids >= 10);
  A('hipo', 'Hipócrita', 'Rechazá una invasión vendiendo pizza de ananá.', 'pina', s => s.flags.hipo);
  A('man1', 'Delegar es un arte', 'Contratá a tu primer manager.', 'mgr', s => s.m.some(x => x > 0));
  A('man16', 'Reunión de directorio', 'Contratá a los 16 managers.', 'mgr', s => s.m.every(x => x > 0));
  A('rec5', 'Carta plastificada', 'Juntá 6 recetas.', 'pizza', s => s.recipes.length >= 6);
  A('rec12', 'Menú de doce hojas', 'Juntá 12 recetas.', 'pizza', s => s.recipes.length >= 12);
  A('rec18', 'No hay nada más que inventar', 'Juntá 18 recetas.', 'pizza', s => s.recipes.length >= 18);
  A('asc1', 'Volver a empezar', 'Ascendé por primera vez.', 'masa', s => s.tot.asc >= 1);
  A('asc5', 'La quinta es la vencida', 'Ascendé 5 veces.', 'masa', s => s.tot.asc >= 5);
  A('asc20', 'Rueda del samsara al molde', 'Ascendé 20 veces.', 'masa', s => s.tot.asc >= 20);
  A('bang1', 'Hágase la muzza', 'Provocá un Big Bang.', 'bang', s => s.tot.bang >= 1);
  A('bang5', 'Dios trabaja los domingos', 'Provocá 5 Big Bangs.', 'bang', s => s.tot.bang >= 5);
  A('news', 'Lector voraz', 'Hacé clic 30 veces en el noticiero.', 'diario', s => s.tot.news >= 30);
  A('nono', 'No me toques el bigote', 'Hacele cosquillas al nono 20 veces.', 'nono', s => s.tot.nono >= 20);
  A('noche', 'Trasnochado', 'Hacé una pizza entre las 3 y las 5 de la mañana.', 'luna', s => s.flags.noche);
  A('for4', 'No entra en el delantal', 'Llegá a Nono mamadísimo.', 'nono', s => s.tot.form >= 4);
  A('for6', 'Garantía por dos años', 'Convertí al nono en robot.', 'nono', s => s.forms[6]);
  A('for8', 'Alta en ocho manos', 'Llegá a Nonopulpo.', 'nono', s => s.forms[8]);
  A('for10', 'Levitar no paga alquiler', 'Hacé flotar al nono.', 'nono', s => s.forms[10]);
  A('gato1', 'Se llama Provoleta', 'Acariciá al gato.', 'gato', s => s.tot.cat >= 1);
  A('gato15', 'Ahora el local es suyo', 'Acariciá al gato 15 veces.', 'gato', s => s.tot.cat >= 15);
  A('envio', 'Delivery personal', 'Mandá 50 pizzas a mano desde la vista Mundo.', 'mundo', s => s.tot.sent >= 50);
  A('fin', 'La Pizza Primordial', 'Horneá la pizza que lo empezó todo.', 'pizza', s => s.flags.fin);
}

// ---- Noticiero ---- [etapa mínima (cantidad de tipos de negocio), etapa máxima, texto]
// ---- Evolución del nono: cada mejora de mano lo transforma ----
const FORMS = [
  { name: 'El nono', line: 'Con dos manos alcanza.' },
  { up: 'h1', name: 'Nono arremangado', line: 'Ahora va en serio.' },
  { up: 'h2', name: 'Nono de gimnasio', line: 'La harina también es proteína.' },
  { up: 'h3', name: 'Nono fisicoculturista', line: 'Hoy toca pecho y provolone.' },
  { up: 'h4', name: 'Nono mamadísimo', line: 'La mesada me pidió perdón.' },
  { up: 'h5', name: 'Cibernono', line: 'Me cambié un brazo. Gira solo.' },
  { up: 'h6', name: 'Nono-Tron 3000', line: 'BIP. AL MOLDE. BIP.' },
  { up: 'h7', name: 'Nono de cuatro brazos', line: 'Dos amasan, uno saluda, uno ceba mate.' },
  { up: 'h8', name: 'Nonopulpo', line: 'Ocho brazos y nadie lava los platos.' },
  { up: 'h9', name: 'Nono cuántico', line: 'Estoy acá y en la otra sucursal.' },
  { up: 'h10', name: 'Nono ascendido', line: 'La pizza siempre estuvo en vos.' },
  { up: 'h11', name: 'Nono cósmico', line: 'Yo soy el horno.' },
];
// ---- Niveles de zoom del mundo. b: negocios que lo llenan ----
const ZOOMS = [
  { name: 'La cuadra', b: [0, 1, 2] }, { name: 'El barrio', b: [3, 4] }, { name: 'La ciudad', b: [5, 6, 7] }, { name: 'El país', b: [8, 9] }, { name: 'El planeta', b: [10, 11] },
  { name: 'El sistema solar', b: [12] }, { name: 'La galaxia', b: [13] }, { name: 'El universo', b: [14] }, { name: 'El multiverso', b: [15] },
];

const NEWS = [
  [0, 1, 'Abre un puestito de pizza. El barrio dice: "a ver".'],
  [0, 2, 'Vecina prueba tu pizza y dice que está "rica, che".'],
  [0, 3, 'Paloma se roba una aceituna. Sigue prófuga.'],
  [0, 4, 'Encuesta: 9 de cada 10 personas quieren pizza. La décima ya estaba comiendo.'],
  [1, 4, 'Empleado del mes: el único empleado.'],
  [1, 5, 'Debate nacional: ¿la fainá va arriba o al costado?'],
  [2, 5, 'Motoquero entrega pizza en 4 minutos. La dirección estaba mal.'],
  [2, 6, 'Se corta la luz en el barrio. Se cocina igual: "es a leña, señora".'],
  [3, 7, 'Bomberos visitan tu horno por tercera vez. "Vinimos por la fugazzeta".'],
  [3, 7, 'Se agotó el orégano en la verdulería. Hay sospechosos.'],
  [4, 8, 'Crítico afirma haber llorado con tu muzza. Era la cebolla.'],
  [4, 8, 'Abrió una pizzería al lado de tu pizzería. También es tuya.'],
  [5, 9, 'Sushi en crisis: "la gente quiere borde".'],
  [5, 9, 'La mascota gigante quedó trabada en una puerta. Está bien. Está abrazando la puerta.'],
  [6, 10, 'Vecinos de la fábrica denuncian olor "demasiado rico".'],
  [6, 10, 'Robot amasador pide vacaciones. Quiere conocer Nápoles.'],
  [7, 11, 'Se desborda un silo de orégano: evacuan con baguettes.'],
  [7, 11, 'El reactor de levadura duplicó su tamaño. Era lo esperado. Creemos.'],
  [8, 12, 'Ciudad Pizza inaugura su primer semáforo de tres quesos.'],
  [8, 12, 'Dentistas felices, nutricionistas en huelga.'],
  [9, 12, 'Turistas confunden cordillera con provolone. Tenían razón.'],
  [10, 13, 'La ONU se reúne de urgencia: falta pedir la bebida.'],
  [10, 13, 'La Porción cotiza a ocho por Grande. Mercados estables.'],
  [11, 14, 'Terraplanistas celebran: "es plana, redonda y con borde".'],
  [11, 14, 'El Atlántico amaneció con un leve gusto a oliva.'],
  [12, 15, 'Astronauta reporta que la Luna "gratina lindo".'],
  [12, 15, 'Marcianos piden mitad y mitad. No aclaran mitad de qué.'],
  [13, 16, 'El Sol responde: "¿sale otra grande?"'],
  [13, 16, 'Delivery tarda 4 años luz. Cliente furioso: "venía sin servilletas".'],
  [14, 16, 'Astrónomos descubren que la galaxia tiene 8 porciones iguales.'],
  [14, 16, 'Agujero negro se come una sucursal. Pide la cuenta.'],
  [15, 16, 'Científicos confirman: el universo se expande porque leva.'],
  [15, 16, 'Filósofo se pregunta qué había antes de la pizza. Lo echan del bar.'],
  [16, 16, 'En otro universo, este noticiero habla de empanadas.'],
  [16, 16, 'Tu otro yo te manda saludos y una factura.'],
  [16, 16, 'Se cruzaron dos líneas temporales. Salió una fugazzeta rellena.'],
  [0, 16, 'Horóscopo: hoy vas a hacer clic.'],
  [0, 16, 'Pronóstico: probabilidad de muzza del 100%.'],
  [0, 16, 'Se busca: gato naranja con harina en el bigote. Responde a "Provoleta".'],
  [0, 16, 'El nono dice que antes la masa era mejor. Antes también lo decía.'],
  [3, 16, 'La Liga del Ananá niega estar planeando algo. Nadie había preguntado.'],
  [4, 16, 'Avistan una pizza dorada con alas. Testigo: "y sí, la mordí".'],
];
const ORDERS = ['¡Una grande de muzza!', '¿Sale una pizza?', 'Con mucho queso, ¿eh?', 'Vengo con un hambre...', 'La de siempre, nono.', '¿Tenés cambio de mil?', 'Para llevar, porfa.', 'Me mandó mi vieja.', 'Cortala en ocho.', 'Sin apuro. Mentira.', 'Olía desde mi casa.', '¿Fiado se puede?'];
const THANKS = ['¡Tremenda!', '¡Gracias, nono!', '¡Una locura!', '¡Está que arde!', '¡Diez puntos!', '¡Mamma mía!', '¡Mirá ese queso!', '¡Vuelvo mañana!', '¡Papá!', '¡Qué borde!'];
const SPACE_ORDERS = ['Blip blop. Muzza.', 'Soy de Marte. Sin gravedad.', 'Vengo de muy lejos.', '¿Aceptan zorbles?', 'Tres ojos, una grande.', 'Mi planeta tiene hambre.'];
const STAGES = ['Puesto callejero', 'Pizzería de barrio', 'Cocina industrial', 'Torre Pizza', 'Palacio de Gobierno', 'Estación orbital', 'Crucero galáctico', 'Más allá de todo'];
// cantidad de tipos de negocio -> decorado
const STAGE_AT = [0, 3, 6, 8, 10, 12, 14, 16];
LT(MANAGERS, RECIPES, SPICY, TREE, COSMIC, GOLDEN, PRIZES, NEWS, ORDERS, THANKS, SPACE_ORDERS, STAGES);
// Aplica la tabla de costos generada por tools/calibrar.mjs (balance.js)
function applyBalance(B) {
  B.b.forEach((c, i) => { BUILDINGS[i].cost = c; BUILDINGS[i].pps = B.p[i]; });
  B.r.forEach((c, i) => { RECIPES[i].cost = c; });
  for (const u of UPGRADES) u.cost = u.kind === 'edif' ? BUILDINGS[u.b].cost * TIER_COST[u.tier] : B.u[u.id] || u.cost;
  UPGRADES.sort((a, b) => a.cost - b.cost);
}
