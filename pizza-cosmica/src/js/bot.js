// Un jugador razonable: hace clic, agarra doradas y compra lo que se paga más rápido.
// Lo usan el modo testing y las simulaciones de tools/.
function Bot(cps = 4) {
  let acc = 0, sec = 0, duel = 0;
  const api = { cps, t: 0, buys: 0, last: 0, step };
  function shop() {
    let g = 0;
    while (g++ < 80) {
      const S = Game.S, D = Game.D, hand = api.cps / Math.ceil(6 / D.cp) * Game.handPizzas() * D.price, inc = Game.baseIncome() + hand, c = [];
      for (let i = 0; i < 16; i++) {
        if (i && !S.b[i - 1]) break;
        const one = D.bp[i] * D.price; let v = one; const nx = MILESTONES.find(k => k > S.b[i]);
        if (nx && nx - S.b[i] <= 10) v += one * S.b[i] / (nx - S.b[i]); if (!S.b[i]) v *= 4;
        const k = Game.bCostN(i, 1); c.push([k / v, k, () => Game.buy(i, 1, true)]);
        if (S.b[i] >= 10 && S.m[i] < MANAGER_MAX) { const m = Game.mgrCost(i); c.push([m / (one * S.b[i]), m, () => Game.hire(i)]); }
      }
      for (const u of Game.upgradesAvail()) {
        let v = inc * .25; if (u.kind === 'edif') v = D.bp[u.b] * S.b[u.b] * D.price; else if (u.kind === 'mkt') v = inc * (u.fx.glob - 1); else if (u.kind === 'sin') v = D.bp[u.syn.a] * S.b[u.syn.a] * D.price * S.b[u.syn.de] * u.syn.pct / 100;
        const k = Game.upCost(u); c.push([k / (v + 1e-9), k, () => Game.buyUp(u.id, true)]);
      }
      const r = Game.recNext(); if (r) { const k = Game.recCost(r); c.push([k / (inc * (r.mult - 1) + .1), k, () => Game.buyRecipe(true)]); }
      const ok = c.filter(q => isFinite(q[1])).sort((a, b) => a[0] - b[0]).slice(0, 4).find(q => q[1] <= S.money);
      if (!ok || !ok[2]()) { const d = DECOR.find(d => !S.dec.own[d.id] && Game.decAvail(d) && d.cost < S.money * .05); if (d) Game.decor(d.id); return; } api.buys++; api.last = api.t;
    }
  }
  // Avanza el juego dt segundos jugando
  function step(dt = .25) {
    api.t += dt; acc += api.cps * dt; while (acc >= 1) { acc--; Game.click(); } if (Math.random() < .1) Game.ovenClick();
    if (Game.T.golden && Game.T.golden.t > 2) Game.clickGolden(); if (Game.S.heat >= 100 && !Game.T.spicy) Game.spicyOn();
    if (Game.T.event && Game.T.event.type === 'raid' && Math.random() < .2) Game.smash();
    if (Game.S.tickets) Game.claim(Game.newTicket());
    if (Game.canPath()) Game.setPath(['rob', 'mus', 'esp'][Game.S.tot.asc % 3]);
    const k = Game.rivFront(); if (Game.bossReady(k)) { if ((duel += dt) > 40) { duel = 0; Game.bossWin(k); } } // un duelo lleva unos 40 segundos
    Game.tick(dt); sec += dt; if (sec >= (Game.S.run.t > 3600 ? 3 : 1)) { sec = 0; shop(); }
  }
  return api;
}
