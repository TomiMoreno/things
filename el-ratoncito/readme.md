# El Ratoncito

Juego 2D en pixel art: un ratón con una aguja en una casa donde la noche no termina. Se juega en [things.tomimoreno.com](https://things.tomimoreno.com/el-ratoncito/index.html) o abriendo `index.html` con doble clic, sin internet.

- **Historia**: metroidvania con 52 cuartos conectados, 11 jefes, 23 bichos, 7 habilidades, parches, tienda, mapa, trencito, tres partidas guardadas y cinemáticas.
- **Solo jefes**: diez peleas seguidas, con récords.

- `npm install` y `npm run dev`: juego en http://localhost:5180
- `npm run build`: genera `index.html`, un solo archivo que se abre con doble clic
- `npm test`: un bot juega las diez peleas y falla si alguna no se puede vencer
- `node scripts/bot.mjs 30 4 22`: bot torpe, para medir la dificultad
- `node scripts/bot.mjs historia 10 4 20`: los once jefes con las habilidades y la vida que tienen en la Historia
- `node scripts/mundo.mjs`: comprueba con la física real que se puede terminar la Historia, llegar a cada tesoro y volver de cada pozo. Tarda unos 5 minutos en total: corta a los 55 s y sigue donde quedó (`LIMITE=500` para correrlo entero)
- `node scripts/historia.mjs [base | jefes1 | jefes2 | final]`: recorre la Historia con teclado real, de la intro a los créditos
- `node scripts/volumen.mjs`: el menú de volumen con teclado y con el dedo
- `node scripts/emboscada.mjs`: juega la emboscada 300 veces y falla si las rejas no se abren
- `node scripts/bichos.mjs`: un duelo contra cada bicho
- `node scripts/danio.mjs`: láminas con el daño visible de cada jefe (`wear`) y los retratos
- `node scripts/escenas.mjs [mini | cierre | adios | flujo]`: láminas y pruebas de las escenas cortas
- `node scripts/archivo.mjs`: guardar y cargar partidas en archivo, en escritorio, celular y dentro de un visor
- `node scripts/saltos.mjs`: mide que ningún jefe se teletransporte
- `node scripts/touch.mjs`: los dos modos con toques de varios dedos, en un celular simulado
- `node scripts/e2e.mjs`: recorre el juego con teclado real (usa Chrome y el último build)

## Dónde tocar

- `src/player.ts`: físicas y combate del ratón (salto, dash, pogo, curación) y su dibujo
- `src/bosses/`: un archivo por jefe, con su vida (`setHp`), fases (`phases`), ataques y dibujo
- `src/world.ts`: colisiones, parry (`par` en golpes, `ref` en proyectiles) y ataques de línea (`beam`)
- `src/touch.ts`: palanca y botones del modo celular (`SPOT` tiene posiciones y tamaños)
- `src/arenas.ts`: escenarios. `src/audio.ts`: efectos y música
- `src/archivo.ts`: partidas en un archivo `.json` o como código. Al sumar algo a `Save`, agregarlo también en `leerPartida`
- `src/cierre.ts`: el golpe final a un jefe, en los dos modos
- `src/main.ts`: menús, mapa, HUD y guardado de «Solo jefes»

Modo Historia, en `src/adv/`:

- `rooms/`: los cuartos dibujados con letras (`plano.ts` explica cada una) y su lugar en el plano de la casa
- `story.ts`: diálogos, notas y textos de las cinemáticas. `panels/`: el dibujo de cada cuadro
- `adv.ts`: partida, jefes (`VIDA` ajusta cuánto aguantan), cinemáticas, tienda, mapa y parches
- `escenas.ts`: escenas cortas de cada mejora. `despedidas.ts`: cómo se va cada jefe
- `field.ts`: física sobre bloques. `objs.ts`: camas, portones, palancas, tesoros
- `foes/`: los bichos. `noche.ts`: la jefa final. `bio/`: los escenarios

El arte y los efectos se generan por código. La música la toca una orquesta de muestras reales (`assets/`), incluida dentro del mismo HTML.

## Música

- `src/score.ts`: las partituras (acordes, melodías y ritmos en texto). `s: 2` en una parte significa «entra en la fase 2».
- `src/music.ts`: el muestreador, la sala con reverberación y los fundidos.
- `assets/orquesta.*`: 283 muestras de [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) (Versilian Studios), dominio público (CC0).
  Se regeneran con `python -I scripts/samples.py <carpeta con wav> scripts/samples.txt assets` (requiere ffmpeg y numpy).
