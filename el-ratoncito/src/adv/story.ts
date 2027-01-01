// Guion del modo Historia: charlas, notas, peleas y textos de las cinemáticas.
import type { Save } from './state';

export type Line = [who: string, text: string];
/** `do`: lo que pasa al terminar la charla. */
export interface Talk { l: Line[]; do?: string; set?: string }
const M = 'El Ratoncito';
const PIEZAS = ['cuerda', 'minutero', 'horaria'];
export const pieces = (s: Save) => PIEZAS.filter(k => s.fl['pieza.' + k]).length;
const first = (s: Save, k: string, a: Line[], b: Line[]): Talk => s.fl[k] ? { l: b } : { l: a, set: k };

export const TALK: Record<string, (s: Save) => Talk> = {
  hebra: s => {
    const H = 'Abuela Hebra', f = s.fl;
    if (f['boss.noche']) return { l: [[H, '¿Sentís eso en los bigotes? Es sol, mi vida.'], [H, 'Hacía tanto que no amanecía que me había olvidado de tener sueño.']] };
    if (f['boss.gato']) return { l: [[H, 'El reloj está abierto y adentro no hay engranajes. Hay noche.'], [H, 'No le tengas bronca. Ella también se quedó porque alguien se lo pidió.'], [H, 'Pero andá, y volvé. Las dos cosas.']] };
    if (f['boss.cucu']) return { l: [[H, 'Así que fue Clara la que pidió el deseo… pobrecita.'], [H, 'Queda el living. El Gato duerme contra la puerta de calle desde que se paró el reloj.'], [H, 'Nadie le preguntó nunca por qué.']] };
    if (pieces(s) === 3) return { l: [[H, '¡Las tres piezas! Llevalas al reloj del pasillo.'], [H, 'Y cuidado con el que vive adentro. Está viejo, pero nunca perdió la hora de una pelea.']] };
    if (!f['hebra.1']) return { set: 'hebra.1', l: [[H, '¡Te despertaste! Vení, dejame mirarte la capa.'], [H, 'Está entera. Clara cose mejor que yo, y eso que tiene dedos de gigante.'], [H, 'Escuchá… ¿oís algo? Nada, ¿no? Ese es el problema.'], [H, 'El reloj del pasillo se paró a las tres, y desde entonces no amanece. La casa entera se está poniendo rara.'], [H, 'Los de las paredes tienen miedo. Los de afuera se volvieron malos. Y a los chicos los encerraron en frascos.'], [M, '…'], [H, 'Ya sé. Sos chiquito. Pero sos el único que tiene capa.'], [H, 'Tu aguja quedó clavada en el alfiletero, camino a la cocina, a la izquierda. Empezá por ahí.']] };
    if (!s.ab.includes('atk')) return { l: [[H, 'La aguja está hacia la izquierda, en el alfiletero. No se te ocurra salir sin ella.']] };
    if (!f['boss.cuca']) return { l: [[H, 'Por la cocina no pasa nadie: Doña Cuca se coronó reina con una chapita.'], [H, 'Antes era buena. Me traía azúcar los domingos.']] };
    if (!f['hebra.2']) return { set: 'hebra.2', l: [[H, '¿Le ganaste a la Cuca? ¡Ay, mi vida!'], [H, 'Entonces te lo puedo contar: al reloj le faltan tres piezas. Se las llevaron la noche que se paró.'], [H, 'La Cuerda la tiene una rata en la alacena. El Minutero está en el baño, del lado de adentro del espejo.'], [H, 'Y la aguja de las horas está en el dormitorio, donde duerme Clara.'], [H, 'Traé las tres y vemos si este reloj se acuerda de andar.']] };
    const go: [boolean, string][] = [[!f['boss.sapo'], 'Con ese botón de viento llegás al jardín, a la izquierda de la cocina. El sapo de la fuente trepaba mejor que nadie.'], [!f['boss.arana'], 'Si ya trepás, mirá bajo la pileta de la cocina: hay un caño que baja al sótano. La Tejedora tiene un hilo que no se corta.'], [!f['boss.rata'], 'La alacena está arriba de la cocina. Trepá por el lado de la heladera.'], [!f['boss.tijeras'] || !f['boss.buho'], 'En el hueco de la escalera hay argollas viejas. Con el hilo llegás al costurero, y más arriba, al ático.'], [!f['boss.reflejo'], 'El baño quedó tapado con tablas. Haría falta caerles encima con algo muy duro.'], [!f['boss.polilla'], 'El dormitorio de Clara está del otro lado del costurero, bien alto. Entrá despacito, que está dormida.']];
    return { l: [[H, go.find(q => q[0])?.[1] ?? 'Ya casi, mi vida.']] };
  },
  tito: s => s.fl['tito.1'] ? { l: [['Tito Carretel', '¿Botones tenés? Yo tengo de todo lo demás.']], do: 'shop' } : { set: 'tito.1', do: 'shop', l: [['Tito Carretel', '¡Cliente! ¡Un cliente! ¿Sabés hace cuánto que es la misma noche y no vendo nada?'], ['Tito Carretel', 'Parches para la capa, queso bien guardado, limaduras… Todo por botones. Los bichos los juntan, vaya uno a saber por qué.'], ['Tito Carretel', 'Los parches se cosen descansando en una cama.']] },
  filo: s => {
    const F = 'Filo', need = s.edge + 1;
    if (!s.ab.includes('atk')) return { l: [[F, 'No veo nada, pero escucho. Y vos no traés aguja.']] };
    if (s.edge >= 3) return { l: [[F, 'Esa aguja ya corta el silencio. No puedo mejorarla.']] };
    if (s.iron >= need) return { do: 'edge', l: [[F, `${need === 1 ? 'Una limadura' : need + ' limaduras'} de hierro. Justo lo que pide.`], [F, 'Prestame la aguja. No mires, que me pongo nervioso.']] };
    return first(s, 'filo.1', [[F, 'Soy Filo. Ciego de nacimiento y afilador de oficio. No, no es gracioso.'], [F, `Traeme limaduras de hierro y te dejo la aguja que da miedo. Para la próxima necesito ${need === 1 ? 'una' : need}.`]], [[F, `Para la próxima necesito ${need === 1 ? 'una limadura' : need + ' limaduras'}. Tenés ${s.iron}.`]]);
  },
  pelusa: s => {
    const P = 'Doña Pelusa', got = s.fl['pelusa.n'] ?? 0;
    if (s.lost > got) return { do: 'kids', l: [[P, s.lost - got > 1 ? `¡Volvieron ${s.lost - got}! ¡Mirá cómo corren!` : '¡Volvió uno! ¡Vení para acá, sinvergüenza!']] };
    if (s.lost >= 10) return { l: [[P, 'Los diez. Están los diez. No tengo palabras, así que tengo sopa.']] };
    return first(s, 'pelusa.1', [[P, '¿Viste a mis chicos? Diez son. Se fueron a jugar a las escondidas y… alguien los guardó en frascos.'], [P, 'Si escuchás un chillidito, buscá bien. Un golpe con la aguja y el vidrio se rompe.']], [[P, `Me faltan ${10 - s.lost}. Si escuchás un chillidito, buscá bien.`]]);
  },
  nuez: s => s.fl['boss.noche'] ? { l: [['Nuez', '¡Amaneció! ¿Y ahora qué hago con todos los planes que dejé para mañana?']] } : s.fl['boss.cucu'] ? { l: [['Nuez', 'Dicen que el Gato llora. Los gatos no lloran. ¿O sí?']] } : first(s, 'nuez.1', [['Nuez', 'Yo iba a ordenar todo mañana. Es la mejor noche de mi vida.'], ['Nuez', 'Un consejo: si mantenés abajo mirás para abajo. Me salvó de caerme dos veces. De tres.']], [['Nuez', 'Si saltás sobre un enemigo y pegás para abajo, rebotás. Queda muy elegante.']]),
  chispa: s => s.fl['boss.noche'] ? { l: [['Chispa', '¿Me prestás la capa un ratito? ¿Un ratito nomás?']] } : first(s, 'chispa.1', [['Chispa', '¡Sos el de la capa! Cuando sea grande voy a tener una aguja más larga que la tuya.'], ['Chispa', 'El trencito anda solo, ¿sabías? Si encontrás otra estación, la anota y después te lleva.']], [['Chispa', s.ab.includes('brasa') ? '¿Eso es fuego? ¿FUEGO? ¡Hebra, tiene FUEGO!' : 'Algunas paredes están flojas. Yo les pego a todas, por las dudas.']]),
  rufian: s => first(s, 'rufian.1', [['Rufián', '¡Alto! ¿Vos volteaste a la Cuca? ¿Vos, que entrás en una taza?'], ['Rufián', 'Soy Rufián, mosquetero de la alacena. Lo que hay arriba es mío: el queso, la harina y cierta llave de bronce.'], [M, '…'], ['Rufián', 'Hablás poco. Me gusta. Si aprendés a trepar, subí, y arreglamos esto como caballeros.']], [['Rufián', 'Arriba, cuando trepes. Traé la aguja limpia.']]),
  rufian2: s => s.fl['boss.noche'] ? { l: [['Rufián', 'Un amanecer. Con permiso, tengo algo en el ojo.']] } : first(s, 'rufian.2', [['Rufián', 'Me ganaste de frente. Hace mucho que nadie hacía nada de frente en esta casa.'], ['Rufián', 'La llave me la dio el reloj para que la escondiera, ¿sabés? Me dijo: «que nadie me haga andar».'], ['Rufián', 'Yo tampoco entendí. Preguntale vos.']], [['Rufián', 'Cuidá el parry, ratón. Lo que brilla celeste se devuelve. Casi todo en la vida es así.']]),
  bartolo: s => first(s, 'bartolo.1', [['Bartolo', 'Uf. Buenas. Bartolo, viajero. Di la vuelta a la cocina en lo que dura una noche. Claro que la noche no termina.'], ['Bartolo', 'Te dejo un dato de caminante: si un pasillo no te deja pasar, no está cerrado. Está esperando que aprendas algo.']], [['Bartolo', 'Andá vos adelante. Yo voy a hacerme bolita un rato.']]),
  bartolo2: s => first(s, 'bartolo.2', [['Bartolo', '¡El de la capa! Mirá ese caño. Por adentro corre el agua y suena igual que antes. Es lo único que suena igual.'], ['Bartolo', '¿Sabés qué extraño? Que se haga tarde. Ahora siempre es la misma hora.']], [['Bartolo', 'El vapor sale cada tanto. Contá hasta dos y pasá.']]),
  bartolo3: s => first(s, 'bartolo.3', [['Bartolo', 'Llegué al techo de la casa. Yo, que soy bajito hasta para ser bicho bolita.'], ['Bartolo', 'Desde acá se ve la calle. Hay un camión parado en la puerta, con las luces prendidas. Lleno de cajas.'], ['Bartolo', 'Ni se mueve. Está esperando que sea mañana.']], [['Bartolo', 'Un camión. ¿Quién se va, ratón?']]),
  bartolo4: s => first(s, 'bartolo.4', [['Bartolo', 'Hasta acá llego. Detrás de esa puerta está el Gato, y yo ya vi todo lo que quería ver.'], ['Bartolo', 'Mentira. Me falta ver el sol. ¿Me hacés ese favor?']], [['Bartolo', 'El sol, acordate. Redondo. Como yo.']]),
  reloj: s => s.fl['boss.noche'] ? { l: [['', 'Tic. Tac. Tic. Tac.']] } : s.fl['boss.gato'] ? { l: [['', 'La puertita del péndulo está abierta. Del otro lado no se ve nada, y esa nada respira.']], do: 'noche' } : pieces(s) === 3 ? { do: 'cucu', l: [['', 'Ponés la Cuerda, el Minutero y la aguja de las horas. Encajan como si nunca se hubieran ido.'], ['', 'La puertita de arriba se abre de un golpe.']] } : { l: [['', `El reloj marca las tres. Le faltan piezas: tenés ${pieces(s)} de 3.`], ...(pieces(s) ? [] : [['', 'Adentro, muy bajito, alguien cuenta: uno, dos, tres. Uno, dos, tres.'] as Line])] },
  salir: () => ({ l: [], do: 'volver' }),
  puerta: () => ({ l: [['', 'La puerta del living. Del otro lado se escucha un ronroneo triste.'], ['', 'Está trabada desde adentro con el mecanismo del reloj.']] }),
  clara: s => ({ l: s.fl['boss.polilla'] ? [['', 'Clara duerme. Tiene una lágrima a mitad de camino, quieta, desde las tres.'], [M, '…'], ['', 'Le acomodás un rulo. Es del tamaño de tu brazo.']] : [['', 'Es Clara. Duerme tan quieta que parece dibujada.']] }),
  // Notas y carteles
  n_aguja: () => ({ l: [['Nota de Hebra', 'Alfiletero público. Se ruega no dejar agujas clavadas. Salvo esa, que es del chico.']] }),
  n_pogo: () => ({ l: [['Cartel', 'ABAJO y AGUJA en el aire: rebotás sobre bichos, púas y otras desgracias.']] }),
  n_cocina: () => ({ l: [['Decreto de Doña Cuca', 'Toda miga caída es de la corona. Todo el que la levante, también.']] }),
  n_lista: () => ({ l: [['Papel en la heladera', 'Cosas para llevar: platos (envueltos), la pava, los imanes. Lo demás se queda.'], ['Papel en la heladera', 'Abajo, con letra de nena: «y al Gato. Y AL GATO.» Subrayado dos veces.']] }),
  n_jardin: () => ({ l: [['Estaca de madera', 'Tomates de Clara. «No pisar, por favor, bichos.»']] }),
  n_sapo: () => ({ l: [['Piedra grabada', 'El que trepa no llega antes. Llega más arriba. — Don Sapo']] }),
  n_sotano: () => ({ l: [['Cartel en el caño', 'PELIGRO: vapor. Esperar la pausa. Las pausas también son parte del viaje.']] }),
  n_tela: () => ({ l: [['Hilo bordado', 'Tejo porque mañana va a hacer frío. Tejo porque mañana. Tejo porque.']] }),
  n_caja: () => ({ l: [['Caja de cartón', 'Dice «ALACENA - FRÁGIL». Está cerrada con cinta. ¿Quién guarda una casa en cajas?']] }),
  n_harina: () => ({ l: [['Marca en la harina', 'Huellas de una nena, un plato con migas y huellas chiquitas alrededor. Comían juntos.']] }),
  n_costura: () => ({ l: [['Molde de papel', 'Capa, talle ratón. «Roja, para que no se pierda.»']] }),
  n_atico: () => ({ l: [['Baúl', 'Un cuaderno: «Papá dice que la casa nueva tiene balcón. Yo le dije que esta tiene ratones.»']] }),
  n_bano: () => ({ l: [['Espejo empañado', 'Alguien escribió con el dedo: «no me quiero ir». Otra mano, del lado de adentro, escribió: «quedate».']] }),
  n_dorm: () => ({ l: [['Almanaque', 'Todos los días están tachados menos uno. Ese dice «MUDANZA».']] }),
  n_living: () => ({ l: [['Transportadora', 'Una jaulita con una manta adentro. La puerta está mordida. El Gato no quiere ni mirarla.']] }),
  n_reloj: () => ({ l: [['', 'Grabado en el bronce: «Yo solo quería que durmiera un ratito más».']] }),
};

/** Lo que dicen los jefes antes y después de pelear. */
export const BEFORE: Record<string, Line[]> = {
  cuca: [['Doña Cuca', '¿Quién pisa mi azulejo sin permiso?'], ['Doña Cuca', 'Mañana iban a barrer, ¿sabías? Pero mañana no viene más. ¡Y ahora reino yo!']],
  sapo: [['Don Sapo', 'Croac. El charco está quieto. La luna está quieta. Yo estaba quieto.'], ['Don Sapo', 'Vos, en cambio, te movés. Eso molesta.']],
  arana: [['La Tejedora', 'Shhh. Estoy contando los hilos de la noche. Uno, dos, uno, dos…'], ['La Tejedora', 'Si amanece, hay que empezar de nuevo. No voy a empezar de nuevo.']],
  rata: [['Rufián', 'Viniste. Y trepando por la pared, como corresponde.'], ['Rufián', 'La Cuerda es del que se la gane. ¡En guardia, ratón!']],
  tijeras: [['Las Tijeras', '¿Qué es eso rojo?'], ['Las Tijeras', 'Es la capa. La última capa. ¡Está mal terminada!'], ['Las Tijeras', '¡Cortemos! ¡Cortemos! ¡Cortemos!']],
  buho: [['Noctúa', 'Una noche eterna. El sueño de todo búho, ¿verdad?'], ['Noctúa', 'Hace tres mil horas que tengo hambre y no puedo dormir. Vení, pequeño. Terminemos con una de las dos cosas.']],
  reflejo: [['El Reflejo', '…'], [M, '…'], ['El Reflejo', 'Vos te podés ir. Yo me quedo en el vidrio. No me parece justo.']],
  polilla: [['Madame Polilla', 'Bajá la voz. La nena duerme.'], ['Madame Polilla', 'Mientras dure la noche, la lámpara no se apaga. ¿Entendés lo que me estás pidiendo?'], ['Madame Polilla', 'Que se haga de día. Que yo no sea nada.']],
  cucu: [['El Cucú', '¡Cu-cú! Son las tres. Siempre son las tres.'], ['El Cucú', 'No me des cuerda, ratón. Por favor. Si ando, ella se va.'], ['El Cucú', '¡Cu-cú! ¡Entonces te detengo a vos también!']],
  gato: [['El Gato', 'Otra vez el ruidito de uñas chiquitas.'], ['El Gato', 'Vi la jaula. Vi las cajas. Sé lo que pasa mañana: se van, y yo me quedo mirando la puerta.'], ['El Gato', 'Así que mañana no viene. Nadie pasa por acá. Nadie.']],
  noche: [['La Noche', 'Qué chiquito sos. Cabés entero en mi primera hora.'], ['La Noche', 'Me pidieron que me quedara. ¿Sabés cuánto hacía que nadie me pedía que me quedara?'], ['La Noche', 'No me voy a ir.']],
};
export const AFTER: Record<string, Line[]> = {
  cuca: [['Doña Cuca', 'Ay… mi corona. Era una chapita, ¿no? Siempre fue una chapita.'], ['Doña Cuca', 'Llevate el botón de viento. Yo voy a barrer un poco. Por si mañana viene alguien.']],
  sapo: [['Don Sapo', 'Croac. Mirá: hiciste olitas.'], ['Don Sapo', 'Tomá mi baba de trepar. No pongas esa cara. Con eso subís cualquier pared.']],
  arana: [['La Tejedora', 'Se cortó. Y no pasó nada… Se puede empezar de nuevo.'], ['La Tejedora', 'Este es mi mejor hilo. Ataselo a la aguja. Donde haya una argolla, hay un camino.']],
  rata: [['Rufián', '¡Ja! ¡Touché! Hacía una noche entera que no me divertía.'], ['Rufián', 'La Cuerda es tuya. Nos vemos en el zócalo, compañero.']],
  tijeras: [['Las Tijeras', 'El dobladillo… está perfecto. Lo hizo ella.'], ['Las Tijeras', 'Llevate el dedal. Nosotras ya no queremos pinchar a nadie.']],
  buho: [['Noctúa', 'Por fin… tengo sueño.'], ['Noctúa', 'Tomá una pluma. El aire también es un piso, si uno lo pisa con confianza.']],
  reflejo: [['El Reflejo', 'Entonces, cuando te vayas… ¿me voy con vos?'], [M, '…'], ['El Reflejo', 'En cada charco. En cada cuchara. Está bien. Tomá el Minutero.']],
  polilla: [['Madame Polilla', 'Qué raro. Me apagué y sigo acá.'], ['Madame Polilla', 'Guardá mi brasa, y guardá la aguja de las horas. Y dejala dormir un ratito más.']],
  cucu: [], gato: [], noche: [],
};
/** Textos que acompañan cada cuadro de las cinemáticas. Cada entrada: [cuadro, texto]. */
export const CINE: Record<string, { mus?: string; p: [panel: string, text: string][] }> = {
  intro: { mus: 'prologo', p: [
    ['casa', 'Había una casa al final de la calle, y en la casa vivía una nena llamada Clara.'], ['costura', 'Clara no les tenía miedo a los ratones. A uno hasta le cosió una capa.'], ['costura', 'Roja, para que no se perdiera.'],
    ['cajas', 'Una tarde la casa se llenó de cajas. Nadie le explicó nada a los de las paredes.'], ['deseo', 'Esa noche, Clara miró el reloj del pasillo y pidió un deseo, bajito.'], ['reloj', 'Y a las tres en punto, el reloj se paró.'],
    ['ojos', 'La luna no se movió más. La casa se quedó a oscuras, y las cosas de la casa empezaron a olvidarse de quiénes eran.'], ['dormido', 'El Ratoncito dormía. Lo despertó el silencio.']] },
  m_cuerda: { mus: 'recuerdo', p: [['migas', 'La Cuerda está tibia. Te acordás de algo.'], ['migas', 'Clara dejaba un plato con migas detrás de la harina. Siempre decía que se le habían caído.'], ['migas', 'Siempre se le caían a la misma hora.']] },
  m_minutero: { mus: 'recuerdo', p: [['espejo', 'El Minutero tiembla. Te acordás de algo.'], ['espejo', 'Clara practicaba sonrisas en el espejo del baño. «Me encanta la casa nueva», le decía al vidrio.'], ['espejo', 'Probó siete veces. Ninguna le salió.']] },
  m_horaria: { mus: 'recuerdo', p: [['cama', 'La aguja de las horas pesa más que vos. Te acordás de algo.'], ['cama', 'La última noche te buscó por todos los cuartos para despedirse.'], ['cama', 'Estabas escondido. Tenías miedo de que fuera en serio.']] },
  cucu2: { mus: 'recuerdo', p: [['deseo', '«Ojalá esta noche no termine nunca», dijo Clara.'], ['deseo', 'Lo dijo llorando, y yo soy un reloj viejo. Nunca supe decirle que no.'], ['reloj', 'Me paré. Era un regalo. Pero una noche que no termina empieza a tener hambre.'], ['ojos', 'Se metió en los cajones, en los bichos, en mí. Ya no es una noche. Es La Noche.'], ['puerta', 'El living está abierto. El Gato sabe dónde se esconde. Él la deja entrar: le prometió que la puerta no se iba a abrir jamás.']] },
  gato2: { mus: 'recuerdo', p: [['gatito', 'El Gato está cansado. De cerca, es un gato nomás.'], ['gatito', '«La escuché llorar atrás de la puerta», dice. «Pensé que lloraba porque me dejaba.»'], ['lista', 'Le contás de la lista en la heladera. Cosas para llevar. «Y al Gato. Y AL GATO.» Subrayado dos veces.'], ['gatito', 'El Gato no dice nada un rato largo. Después corre la cola y deja libre el camino al reloj.'], ['gatito', '«Andá», dice. «Que se haga de día.»']] },
  final: { mus: 'amanecer', p: [
    ['noche', 'La Noche se sienta. Es enorme y está cansada.'], ['noche', '«Si me voy, ¿alguien me va a pedir que vuelva?»'], ['noche', 'Le mostrás la capa: adentro, cosida con hilo azul, hay una luna chiquita. Clara también la quería a ella.'], ['amanece', '«Entonces vuelvo mañana», dice La Noche. Y por primera vez, hay un mañana.'],
    ['amanece', 'Tic.'], ['despierta', 'Clara se despierta. Le duele un poco la panza, como duelen los días importantes.'], ['valija', 'Baja con la valija. Y arriba de la valija, muy serio, está sentado el Gato.'], ['valija', 'Y arriba del Gato, con su capa roja, hay alguien más.'],
    ['camion', 'Clara dejó una sola caja sin cerrar. Le hizo agujeritos, y le escribió: «FRÁGIL: PUEBLO».'], ['nueva', 'La casa nueva tiene un balcón, es cierto.'], ['nueva', 'También tiene ratones.']] },
};
/** Carteles al conseguir algo: nombre y explicación. {k} se cambia por la tecla o el botón. */
export const GOT: Record<string, [string, string, string?]> = {
  'ab.atk': ['La Aguja', 'Es tuya desde siempre. {atk} para pegar.', 'Con arriba pegás para arriba. En el aire, con abajo, rebotás sobre lo que golpees.'],
  'ab.dash': ['Botón de Viento', '{dash} para hacer un dash, también en el aire.', 'Un salto y un dash cruzan huecos que antes no llegabas.'],
  'ab.cling': ['Baba de Trepar', 'En el aire, empujá contra una pared para agarrarte.', '{jump} desde la pared para saltar y seguir subiendo.'],
  'ab.hook': ['Hilo que no se Corta', '{sp} cerca de una argolla: el hilo te lleva volando.', 'Lejos de una argolla, {sp} lanza la aguja. Gasta hilo y pega fuerte.'],
  'ab.dj': ['Pluma de Noctúa', '{jump} en el aire para saltar otra vez.', 'Rebotar, trepar y engancharte te devuelven el salto.'],
  'ab.slam': ['Dedal', 'En el aire, abajo y {dash}: caés como un martillo.', 'Rompe los pisos de tablas flojas y sacude a los que estén cerca.'],
  'ab.brasa': ['Brasa Eterna', 'Ilumina la oscuridad por vos.', 'Y la aguja ahora quema las telarañas que tapan el paso.'],
  cuerda: ['La Cuerda', 'Una de las tres piezas del reloj.'], minutero: ['El Minutero', 'Una de las tres piezas del reloj.'], horaria: ['La Aguja de las Horas', 'Una de las tres piezas del reloj.'],
};
export const CREDITS = ['El Ratoncito', '', 'Una historia sobre una noche', 'que no se quería ir.', '', 'Con', 'Abuela Hebra, Tito Carretel, Filo,', 'Doña Pelusa y sus diez chicos,', 'Nuez, Chispa, Bartolo y Rufián.', '', 'Y también', 'Doña Cuca, Don Sapo, La Tejedora,', 'Las Tijeras, Noctúa, El Reflejo,', 'Madame Polilla, El Cucú y El Gato.', '', 'Música tocada con muestras de', 'VSCO 2 Community Edition.', '', 'Gracias por jugar.', '', 'Buenos días.'];
