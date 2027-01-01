// Modo testing: acelera el tiempo hasta 100x, juega solo y salta a cualquier punto. Usa una partida aparte.
const Lab = (() => {
  const $ = id => document.getElementById(id), SPEEDS = [0, 1, 2, 5, 10, 25, 50, 100]; let on = false, speed = 1, bot = null, auto = false, open = true, log = [], ms = 0, fps = 60, lastBang = 0, left = 0;
  const S = () => Game.S, note = (txt) => { if (!on) return; log.push([S().tot.t, S().run.t, txt, Game.D.pps, Game.baseIncome()]); if (log.length > 2000) log.shift(); list(); };
  function list() { const e = $('labLog'); if (!e) return; e.innerHTML = log.slice(-40).reverse().map(l => `<div><b>${fmtTime(l[0])}</b> ${l[2]} <i>${money(l[4])}/s</i></div>`).join(''); }
  function chunk(dt) {
    if (!bot) { Game.tick(dt); return; } bot.step(dt);
    if (auto) { const s = S(); if (Game.ajiGain() >= Math.max(1, s.aji * .6) && s.tot.t - lastBang > 1200) { lastBang = s.tot.t; Game.bigbang(); COSMIC.forEach(k => Game.buyCosmic(k.id)); } else if (Game.mmGain() >= Math.max(12, s.mm * .5) && s.run.t > 420) Game.ascend(); if (Game.mmFree() > 0) TREE.slice().sort((a, b) => a.cost - b.cost).forEach(n => Game.buyTree(n.id)); }
  }
  // Avanza el juego; devuelve false si el modo está apagado. visible: si la cocina debe animar
  function advance(dt, visible) {
    if (!on) return false; const t0 = performance.now(); left += Math.min(dt, .25) * speed; let first = true;
    while (left > 1e-6) { const q = Math.min(.25, left); Scene.on = visible && first; chunk(q); left -= q; first = false; if (performance.now() - t0 > 40) { left = 0; break; } } // si la compu no llega, no se cuelga
    Scene.on = visible; ms = ms * .9 + (performance.now() - t0) * .1; fps = fps * .95 + 1 / Math.max(dt, .001) * .05; return true;
  }
  function skip(sec) { const T = Game.T.hold; Game.T.hold = false; Scene.on = false; for (let i = 0; i < sec / .25; i++) chunk(.25); Scene.on = !UI.view; Game.T.hold = T; note(L('Salto de ') + fmtTime(sec)); }
  function setSpeed(v) { speed = v; for (const b of $('lab').querySelectorAll('[data-sp]')) b.classList.toggle('on', +b.dataset.sp === v); }
  const give = {
    x10: () => { S().money = Math.max(S().money, 100) * 10; S().run.earned = Math.max(S().run.earned, S().money); }, x1000: () => { S().money = Math.max(S().money, 100) * 1e3; S().run.earned = Math.max(S().run.earned, S().money); },
    neg: () => { const i = Math.min(15, Game.D.types), s = S(); s.b[i] += 10; for (let q = 0; q < i; q++) s.b[q] = Math.max(s.b[q], 10); Game.dirty(); Game.emit('buy', { i, n: 10, first: s.b[i] === 10, quiet: true }); }, evo: () => { const n = FORMS[Game.realForm() + 1]; if (n) { S().money += Game.upCost(UP[n.up]); S().run.earned = Math.max(S().run.earned, UP[n.up].cost); S().set.look = -1; Game.buyUp(n.up); } },
    masa: () => { S().mm += Math.max(100, S().mm); Game.dirty(); }, aji: () => { S().aji += 5; S().tot.bang = Math.max(1, S().tot.bang); Game.dirty(); }, ticket: () => Game.giveTicket(), dorada: () => { Game.T.goldT = 0; Game.S.run.earned = Math.max(500, Game.S.run.earned); }, critic: () => { if (!Game.T.event) Game.startEvent('critic'); }, raid: () => { if (!Game.T.event) Game.startEvent('raid'); },
    picante: () => { S().up.s0 = 1; Game.dirty(); Game.spicyOn(1, true); }, local: () => { const k = Game.rivFront(); if (k >= 0) Game.rivPush(1e9); }, jefe: () => { const k = Game.rivFront(); while (k >= 0 && Game.rivNext(k) >= 0) Game.rivPush(1e9, k); if (Game.bossReady(k)) Duel.open(k); }, cine: () => { UI.setView(2); World.play(World.top(), () => { }, -1); }, asc: () => Game.ascend(), bang: () => Game.bigbang(),
  };
  function draw() {
    $('lab').innerHTML = `<header><b>${L`Modo testing`}</b><span id="labT"></span><button type="button" data-l="min" aria-label="${L`Achicar o agrandar`}">${open ? '–' : '+'}</button><button type="button" data-l="exit">${L`Salir`}</button></header>
    <div class="sp">${SPEEDS.map(v => `<button type="button" data-sp="${v}" class="${v === speed ? 'on' : ''}">${v ? v + 'x' : L('Pausa')}</button>`).join('')}</div>
    ${open ? `<div class="g"><button type="button" data-sk="60">${L`+1 min`}</button><button type="button" data-sk="600">${L`+10 min`}</button><button type="button" data-sk="3600">+1 h</button></div>
    <div class="g"><button type="button" data-l="bot" class="${bot ? 'on' : ''}">${L`Bot: ${bot ? bot.cps + L(' clics/s') : 'no'}`}</button><button type="button" data-l="auto" class="${auto ? 'on' : ''}">${L`Bot asciende: ${auto ? L('sí') : L('no')}`}</button></div>
    <div class="g">${[['x10', L('Plata x10')], ['x1000', L('Plata x1000')], ['neg', L('+10 del que sigue')], ['evo', L('Evolucionar')], ['masa', L('+Masa madre')], ['aji', L('+5 ajíes')], ['ticket', L('Raspadita')], ['dorada', L('Dorada')], ['picante', L('Picante')], ['critic', L('Crítico')], ['raid', L('Ananás')], ['local', L('Ganar un local')], ['jefe', L('Pelear con el jefe')], ['cine', L('Dezoom entero')], ['asc', L('Ascender')], ['bang', L('Big Bang')]].map(([k, n]) => `<button type="button" data-g="${k}">${n}</button>`).join('')}</div>
    <div id="labS"></div><div id="labLog"></div><div class="g"><button type="button" data-l="copy">${L`Copiar registro`}</button><button type="button" data-l="clear">${L`Limpiar registro`}</button></div>` : ''}`; list();
  }
  let tk = 0; function frame(dt) { if (!on || (tk += dt) < .25) return; tk = 0; $('labT').textContent = fmtTime(S().tot.t); if (!open) return; const nx = Math.min(15, Game.D.types), c = Game.bCostN(nx, 1), i = Game.income(), left = (c - S().money) / i;
    $('labS').innerHTML = `${L`Partida <b>${fmtTime(S().run.t)}</b> · Masa si asciende <b>+${fmt(Game.mmGain())}</b>`}<br>${BUILDINGS[nx].name}: <b>${left <= 0 ? L('ya alcanza') : i > 0 ? left > 8.64e7 ? L('más de 1000 días') : fmtTime(left) : L('sin ingresos')}</b><br>${L`Cálculo <b>${ms.toFixed(1)} ms</b> · <b>${Math.round(fps)}</b> cuadros/s`}`; }
  function ask() {
    if (on) return; UI.modal(`<h2>${L`Modo testing`}</h2><p>${L`Acelerá el tiempo hasta 100x, dejá que juegue un bot y saltá a donde quieras. Usa una partida aparte: la tuya no se toca.`}</p><div class="acts"><button type="button" class="btn gold" data-from="copia">${L`Copiar mi partida`}</button><button type="button" class="btn" data-from="nueva">${L`Partida nueva`}</button>${Game.hasTest() ? `<button type="button" class="btn" data-from="seguir">${L`Seguir la prueba anterior`}</button>` : ''}</div><div class="acts"><button type="button" class="btn" data-close>${L`Volver`}</button></div>`);
    for (const b of $('box').querySelectorAll('[data-from]')) b.onclick = () => { UI.close(); start(b.dataset.from); };
  }
  function start(from) { Game.test(true, from); on = true; open = innerWidth > 760; log = []; speed = 1; left = 0; lastBang = S().tot.t; UI.clean(); $('lab').hidden = false; draw(); note(L('Empieza la prueba')); }
  function exit() { on = false; bot = null; auto = false; $('lab').hidden = true; Game.test(false); const o = Game.offline(); UI.clean(); if (o) UI.offline(o); }
  function init() {
    $('lab').onclick = e => { const b = e.target.closest('button'); if (!b) return; b.blur(); const d = b.dataset;
      if (d.sp) setSpeed(+d.sp); else if (d.sk) skip(+d.sk); else if (d.g) give[d.g](); else if (d.l === 'exit') exit(); else if (d.l === 'min') { open = !open; draw(); } else if (d.l === 'bot') { const n = !bot ? 4 : bot.cps === 4 ? 8 : bot.cps === 8 ? 0 : -1; bot = n < 0 ? null : Bot(n); draw(); } else if (d.l === 'auto') { auto = !auto; if (auto && !bot) bot = Bot(4); draw(); } else if (d.l === 'clear') { log = []; list(); }
      else if (d.l === 'copy') { const t = L('tiempo total (s)\ttiempo partida (s)\tqué pasó\tpizzas/s\tplata/s\n') + log.map(l => [Math.round(l[0]), Math.round(l[1]), l[2], l[3].toPrecision(4), l[4].toPrecision(4)].join('\t')).join('\n'); const ok = () => { b.textContent = L('Copiado'); }, no = () => { UI.modal(`<h2>${L`Registro`}</h2><textarea readonly>${t}</textarea><div class="acts"><button type="button" class="btn" data-close>${L`Cerrar`}</button></div>`); }; try { navigator.clipboard.writeText(t).then(ok, no); } catch (x) { no(); } } };
    Game.on('buy', e => { if (e.first) note(BUILDINGS[e.i].name); }); Game.on('evolve', e => { if (e.first) note(L('Evolución: ') + FORMS[e.to].name); }); Game.on('recipe', e => note(L('Receta: ') + e.r.name)); Game.on('manager', e => { if (e.lv === 1) note(L('Manager: ') + MANAGERS[e.i].name); }); Game.on('ascend', g => note(L('Ascensión +') + fmt(g))); Game.on('bigbang', g => note(L('Big Bang +') + g)); Game.on('ending', () => note(L('PIZZA PRIMORDIAL'))); Game.on('bossWin', e => note(L`Jefe: ${BOSSES[e.k].name}`)); Game.on('path', p => note(L`Camino: ${PATHS[p].name}`));
  }
  function key(k) { if (!on) return false; const i = SPEEDS.indexOf(speed); if (k === '.') setSpeed(SPEEDS[Math.min(SPEEDS.length - 1, i + 1)]); else if (k === ',') setSpeed(SPEEDS[Math.max(0, i - 1)]); else return false; return true; }
  return { init, advance, frame, ask, start, exit, setSpeed, skip, key, give, get on() { return on; }, get speed() { return on ? speed : 1; }, get bot() { return !!bot; } };
})();
