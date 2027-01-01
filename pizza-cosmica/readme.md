# Pizza Cósmica

Juego incremental de una pizzería en pixel art. Se juega en [things.tomimoreno.com](https://things.tomimoreno.com/pizza-cosmica/index.html) o abriendo `index.html` con doble clic, sin internet.

- `src/`: código del juego (JS sin librerías). `src/js/data.js` tiene todo el contenido: negocios, recetas, mejoras, managers, noticias y logros.
  - `extras.js`: caminos del nono, pizzería rival y sus jefes, equipo y decoración.
  - `en.js`: los textos en inglés. En el código todo se escribe en castellano con `L('texto')`; si acá falta una clave, se ve en castellano.
  - `nono.js`: el pizzero y sus 26 formas (`FORMS`, en `data.js` y `extras.js`).
  - `duel.js`: los duelos contra los jefes. `decor.js`: el local decorado.
  - `world.js`: el dezoom, de la cocina al multiverso (`ZOOMS` en `data.js` dice qué negocios llenan cada nivel).
  - `lab.js` y `bot.js`: el modo testing y el bot que juega solo.
- `node build.mjs .`: vuelve a armar `index.html`, el manifiesto y los íconos después de tocar algo en `src/`.
  - Si cambian los íconos o el manifiesto, subí el número de `CACHE` en `src/web/sw.js`.
- `node tools/calibrar.mjs`: regenera los costos (`src/js/balance.js`). Los minutos en que aparece cada cosa están arriba de todo, en `tB`, `tR` y `tU`.
- `node tools/sim.mjs 8 4`: simula 8 horas de un jugador a 4 clics por segundo y muestra la progresión.

- `node tools/probar.mjs`: pruebas rápidas de la lógica.

## Modo testing

Ajustes, Pruebas, "Modo testing". Acelera hasta 100x (teclas `,` y `.`), saltea hasta 1 hora, regala cosas y deja jugar a un bot. Usa una partida aparte. "Copiar registro" copia una tabla con el momento en que se desbloqueó cada cosa, lista para pegar en una planilla.

La partida se guarda en el navegador. Para pasarla a otro lado: Ajustes, "Copiar código de guardado".

Tipografías: Press Start 2P y Jersey 15, de Google Fonts, con licencia SIL Open Font License 1.1.
