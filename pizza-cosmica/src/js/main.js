// Arranque y bucle principal
if (LANG === 'en') { // los pocos textos que están escritos en index.html
  document.documentElement.lang = 'en'; document.title = L('Pizza Cósmica'); for (const e of document.querySelectorAll('#app [aria-label]')) e.setAttribute('aria-label', L(e.getAttribute('aria-label'))); document.querySelector('[data-z=all]').textContent = L('Ver todo');
}
if (document.querySelector('link[rel=manifest]') && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));
(() => {
  const cv = document.getElementById('cv'), ctx = cv.getContext('2d'); let sc = 3, last = performance.now(), saveT = 0, saveOk = true, paused = false;
  function resize() { // escala entera en píxeles físicos para que el pixel art quede nítido
    const r = cv.parentElement.getBoundingClientRect(), d = devicePixelRatio || 1, w = Math.round(r.width * d), h = Math.round(r.height * d); if (w < 8 || h < 8) return;
    sc = Math.min(w / 285, h / 186); sc = Math.max(1, r.width < 760 ? sc : Math.floor(Math.min(w / 296, h / 186))); /* en el celular, aprovecha todo el ancho */ const W = Math.ceil(w / sc), H = Math.ceil(h / sc); if (cv.width === W && cv.height === H) return;
    cv.width = W; cv.height = H; cv.style.width = W * sc / d + 'px'; cv.style.height = H * sc / d + 'px'; ctx.imageSmoothingEnabled = false; Scene.resize(W, H); Empire.resize(W, H); World.resize(W, H); paint(0);
  }
  const paint = v => { if (UI.view === 1) Empire.draw(ctx, v); else if (UI.view === 2) World.draw(ctx, v); else Scene.draw(ctx, v); };
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * cv.width, (e.clientY - r.top) / r.height * cv.height]; };
  function loop(now) {
    const dt = Math.max(0, (now - last) / 1000); last = now;
    Game.T.hold = UI.modalOpen; if (paused) return; if (!Game.ownsTab()) { paused = true; UI.blocked(); return; }
    if (Lab.advance(dt, !UI.view && !document.hidden)) { }
    else if (dt > 600) { Game.S.last = Date.now() - dt * 1000; const o = Game.offline(); if (o) UI.offline(o); } // la compu durmió: cuenta como tiempo sin jugar
    else if (dt > 0) { const bulk = dt > 1 || document.hidden; if (bulk) Scene.on = false; Game.tick(dt, dt <= 5); if (bulk) Scene.on = !UI.view; }
    const v = Math.min(dt, .05); if (!document.hidden) paint(v); UI.frame(v); Lab.frame(dt);
    saveT += dt; if (saveT > 15) { saveT = 0; const ok = Game.save(); if (!ok && saveOk) UI.toast(L('No se puede guardar'), L('Este navegador no deja. Copiá el código desde Ajustes.'), 'diario'); saveOk = ok; }
  }
  const raf = n => { loop(n); requestAnimationFrame(raf); };
  Promise.race([Promise.all([document.fonts.load('8px PS2P'), document.fonts.load('16px Jersey')]), new Promise(r => setTimeout(r, 2500))]).catch(() => { }).then(() => {
    Game.claimTab(); const had = Game.load(); UI.init(); Lab.init(); Sound.setVolumes(Game.S.set.sfx, Game.S.set.music); if (matchMedia('(prefers-reduced-motion: reduce)').matches && !had) Game.S.set.shake = false;
    const off = had && Game.offline(); resize(); UI.reset(); if (off) UI.offline(off); UI.settled();
    addEventListener('resize', resize); new ResizeObserver(resize).observe(cv.parentElement);
    const wake = () => { Sound.init(); UI.theme(); }; addEventListener('pointerdown', wake, { once: true }); addEventListener('keydown', wake, { once: true });
    let drag = null; cv.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); if (UI.view === 2) World.click(...at(e)); else if (UI.view) { drag = e.clientY; cv.setPointerCapture(e.pointerId); } else Scene.click(...at(e)); });
    cv.addEventListener('pointermove', e => { if (drag !== null) { Empire.scrollBy((e.clientY - drag) / cv.getBoundingClientRect().height * cv.height); drag = e.clientY; } }); addEventListener('pointerup', () => { drag = null; }); addEventListener('pointercancel', () => { drag = null; });
    cv.addEventListener('wheel', e => { e.preventDefault(); const d = Math.sign(e.deltaY); if (UI.view === 1) Empire.scrollBy(-d * 44); else if (UI.view === 2) { World.wheel(d * .34); if (d < 0 && World.z < -.9) UI.setView(0); } else if (d > 0 && Game.S.b.some(x => x)) { UI.setView(2, -1); World.go(0); } }, { passive: false }); cv.addEventListener('contextmenu', e => e.preventDefault());
    let nav = false; addEventListener('pointerdown', () => { nav = false; }, true); // con Tab, Espacio activa el botón enfocado
    addEventListener('keydown', e => {
      if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; if (e.key === 'Tab') { nav = true; return; } if (e.key === 'Escape') { if (!paused) UI.close(); return; } if (Duel.on && e.code === 'Space') { e.preventDefault(); if (!e.repeat) Duel.key(); return; } if (UI.modalOpen || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase(); if (e.code === 'Space') { if (nav && document.activeElement && document.activeElement.tagName === 'BUTTON') return; e.preventDefault(); if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); if (!UI.view) Game.click(); else if (UI.view === 2) World.click(rnd(30, cv.width - 30), rnd(30, cv.height - 40)); } else if (Lab.key(e.key)) { } else if (k === 'e') Game.ovenClick(); else if (k === 'q') Game.spicyOn(); else if (k === 'v') UI.setView([2, 0, 1][UI.view]); else if (k >= '1' && k <= '7' && Game.S.tot.hand) UI.setTab([0, 6, 1, 2, 3, 4, 5][+k - 1]);
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) Game.save(); }); addEventListener('pagehide', () => Game.save());
    setInterval(() => { if (document.hidden) loop(performance.now()); }, 1000); // sigue produciendo en segundo plano
    last = performance.now(); requestAnimationFrame(raf);
  });
})();
