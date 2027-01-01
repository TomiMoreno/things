# El Ratoncito

Boss rush 2D en pixel art: un ratón con una aguja contra diez jefes en una casa de noche. Se juega en [things.tomimoreno.com](https://things.tomimoreno.com/el-ratoncito/index.html) o abriendo `index.html` con doble clic, sin internet.

- `npm install` y `npm run dev`: juego en http://localhost:5180
- `npm run build`: genera `index.html`, un solo archivo que se abre con doble clic
- `npm test`: un bot juega las diez peleas y falla si alguna no se puede vencer
- `node scripts/bot.mjs 30 4 22`: bot torpe, para medir la dificultad
- `node scripts/touch.mjs`: lo mismo con toques de varios dedos, en un celular simulado
- `node scripts/e2e.mjs`: recorre el juego con teclado real (usa Chrome y el último build)

## Dónde tocar

- `src/player.ts`: físicas y combate del ratón (salto, dash, pogo, curación) y su dibujo
- `src/bosses/`: un archivo por jefe, con su vida (`setHp`), fases (`phases`), ataques y dibujo
- `src/world.ts`: colisiones, parry (`par` en golpes, `ref` en proyectiles) y ataques de línea (`beam`)
- `src/touch.ts`: palanca y botones del modo celular (`SPOT` tiene posiciones y tamaños)
- `src/arenas.ts`: escenarios. `src/audio.ts`: efectos y música
- `src/main.ts`: menús, mapa, HUD y guardado

El arte y los efectos se generan por código. La música la toca una orquesta de muestras reales (`assets/`), incluida dentro del mismo HTML.

## Música

- `src/score.ts`: las partituras (acordes, melodías y ritmos en texto). `s: 2` en una parte significa «entra en la fase 2».
- `src/music.ts`: el muestreador, la sala con reverberación y los fundidos.
- `assets/orquesta.*`: 283 muestras de [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) (Versilian Studios), dominio público (CC0).
  Se regeneran con `python -I scripts/samples.py <carpeta con wav> scripts/samples.txt assets` (requiere ffmpeg y numpy).
