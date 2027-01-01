// Lógica pura del juego: no toca el DOM (corre también en Node para simular el balance).
const Game = (() => {
  const N = BUILDINGS.length, MAIN_KEY = 'pizza-cosmica-v1', TEST_KEY = MAIN_KEY + '-prueba'; let SAVE_KEY = MAIN_KEY;
  const STEPS = 6;                 // 3 amasar, salsa, queso, toppings
  const BAKE = 1.5, SLIDE = 0.55;  // segundos de horno y de entrega
  const MM_DIV = 5e11, MM_EXP = 0.15, HEAT_MAX = 100;
  const listeners = {};
  const on = (e, f) => (listeners[e] = listeners[e] || []).push(f);
  const emit = (e, d) => { const l = listeners[e]; if (l) for (const f of l) f(d); };

  const freshRun = () => ({
    money: 0, b: Array(N).fill(0), m: Array(N).fill(0), up: {}, recipes: ['muzza'], recipe: 'muzza',
    run: { earned: 0, pizzas: 0, hand: 0, t: 0 }, prog: 0, heat: 0, path: '',
  });
  const freshRival = s => ({ s, p: Array(ZOOMS.length * RIVAL_SHOPS).fill(0), b: Array(ZOOMS.length).fill(0) }); // s: temporada, p: avance de cada local, b: jefes vencidos
  const fresh = () => ({
    v: 1, ...freshRun(),
    tot: { earned: 0, pizzas: 0, hand: 0, clicks: 0, perfect: 0, golden: 0, spicyMax: 0, scratched: 0, jackpot: 0, critic: 0, raids: 0, asc: 0, bang: 0, news: 0, nono: 0, t: 0, bestRun: 0, form: 0, cat: 0, sent: 0, shops: 0, boss: 0 },
    mm: 0, mmSpent: 0, tree: {}, aji: 0, ajiSpent: 0, cos: {}, stars: 0, tickets: 0, ticketProg: 0,
    hist: { iv: 1, p: [] }, forms: { 0: 1 }, maes: { mus: 0, rob: 0, esp: 0 }, riv: freshRival(0), gear: {}, eq: { gorro: '', delantal: '', pala: '' },
    dec: { own: {}, cartel: '', luz: '', pared: '', mesa: '', piso: '', name: '' },
    ach: {}, flags: {}, auto: Array(N).fill(false), seen: {},
    set: { sfx: .7, music: .45, sci: false, autoUp: true, shake: true, parts: true, buy: 1, look: -1, cine: true }, last: Date.now(),
  });
  let S = fresh();
  const T = { buffs: [], spicy: null, golden: null, event: null, oven: [], goldT: 70, eventT: 200, idle: 99, streak: 0, autoAcc: 0, slow: 0, combo: 0 };
  let D = null;

  const has = id => !!S.up[id], tr = id => !!S.tree[id], co = id => !!S.cos[id];

  // ---------- Valores derivados ----------
  function compute() {
    const d = { cp: 1, hand: 1, pct: 0, glob: 1, spicyDur: 18, spicyMax: 1, gold: 1, goldDur: 1, perfect: 0, spicy: 0, riv: 1, heat: 1, mm: 1 }; let gCost = 1, rob = 0;
    for (const id in S.up) {
      const f = UP[id] && UP[id].fx; if (!f) continue;
      if (f.cp) d.cp += f.cp; if (f.hand) d.hand *= f.hand; if (f.pct) d.pct += f.pct; if (f.glob) d.glob *= f.glob;
      if (f.spicy) d.spicy = 1; if (f.spicyDur) d.spicyDur += f.spicyDur; if (f.spicyMax) d.spicyMax += f.spicyMax;
      if (f.gold) d.gold *= f.gold; if (f.goldDur) d.goldDur *= f.goldDur; if (f.perfect) d.perfect = 1;
    }
    for (const [k] of SLOTS) { const g = GEARS[S.eq[k]], f = g && S.gear[g.id] && g.fx(S.gear[g.id]); if (!f) continue; for (const q of ['hand', 'glob', 'heat', 'gold', 'riv', 'mm']) if (f[q]) d[q] *= f[q]; d.pct += f.pct || 0; d.spicyDur += f.spicyDur || 0; gCost *= f.bCost || 1; }
    if (S.path === 'mus') { d.hand *= 3; d.cp += 2; d.pct += 1; d.riv *= 2; } if (S.path === 'rob') { d.glob *= 1.5; rob = 4; } if (S.path === 'esp') { d.gold *= 2; d.goldDur *= 1.5; d.mm *= 1.25; }
    if (tr('b1')) d.cp += 2; if (tr('b2')) d.pct += .5; if (tr('b4')) d.pct += 1; if (co('k4')) d.pct += 3;
    if (tr('c2')) d.spicyDur += 10; if (tr('c3')) d.spicyMax++; if (co('k3')) d.spicyMax += 2;
    d.spicyMax = Math.min(d.spicyMax, SPICY.length - 1);
    if (tr('d1')) d.gold *= 1.5; if (co('k5')) { d.gold *= 2; d.goldDur *= 2; }
    d.auto = rob + (tr('b4') ? 8 : tr('b3') ? 3 : 0);
    d.achN = Object.keys(S.ach).length;
    d.mAch = 1 + d.achN * .02; d.mStar = 1 + S.stars * .03;
    d.mRiv = 1 + S.tot.shops * .005 + S.tot.boss * .05; d.mDec = 1 + Object.keys(S.dec.own).length * .01; d.mPath = 1 + (S.maes.mus + S.maes.rob + S.maes.esp) * .03; d.mFlat = d.mAch * d.mStar * d.mRiv * d.mDec * d.mPath;
    d.mMM = mmBonus(S.mm); d.mAji = Math.pow(1 + S.aji, 1.5);
    d.mTree = (tr('raiz') ? 2 : 1) * (tr('r2') ? 2 : 1) * (tr('r3') ? 3 : 1) * (tr('r4') ? 5 : 1) * (tr('r5') ? 10 : 1) * (co('k7') ? 1000 : 1);
    d.glob *= d.mFlat * d.mMM * d.mAji * d.mTree;
    d.price = 10; for (const r of RECIPES) if (S.recipes.includes(r.id)) d.price *= r.mult;
    d.growth = tr('e3') ? 1.14 : 1.15;
    d.bCost = (tr('e2') ? .85 : 1) * gCost; d.uCost = tr('e1') ? .8 : 1; d.mCost = (tr('e4') ? .1 : 1) * (rob ? .5 : 1);
    const mil = co('k6') ? 2.5 : 2;
    d.bm = []; d.bp = []; let sum = 0;
    for (let i = 0; i < N; i++) {
      let m = Math.pow(2, S.m[i]);
      for (const k of MILESTONES) if (S.b[i] >= k) m *= mil;
      for (let t = 0; t < 5; t++) if (S.up['b' + i + '_' + t]) m *= 2;
      for (const y of SYNERGIES) if (y.a === i && S.up[y.id]) m *= 1 + S.b[y.de] * y.pct / 100;
      d.bm[i] = m * d.glob; d.bp[i] = BUILDINGS[i].pps * d.bm[i]; sum += d.bp[i] * S.b[i];
    }
    d.exp = 1; if (co('k8') && sum > 1) { const p = Math.pow(sum, 1.05); d.exp = p / sum; sum = p; }
    sum = Math.min(sum, 1e250); d.pps = sum; d.types = S.b.filter(x => x > 0).length;
    d.stage = 0; STAGE_AT.forEach((a, i) => { if (d.types >= a) d.stage = i; });
    D = d; return d;
  }
  const dirty = () => { compute(); emit('dirty'); };

  function buffMult() { let m = 1; for (const b of T.buffs) if (b.mult) m *= b.mult; if (T.spicy) m *= SPICY[T.spicy.lv].mult; return m; }
  function buffHand() { let m = 1; for (const b of T.buffs) if (b.hand) m *= b.hand; return m; }
  const pps = () => D.pps * buffMult();
  const income = () => pps() * D.price;
  const baseIncome = () => D.pps * D.price;
  const handPizzas = () => (D.hand * D.mFlat * (1 + Math.log10(1 + D.mMM * D.mAji * D.mTree)) * (T.spicy ? SPICY[T.spicy.lv].mult : 1) + pps() * D.pct) * buffHand();

  function earn(m, pizzas = 0) {
    if (!(m >= 0)) return;
    S.money = Math.min(S.money + m, 1e300); S.run.earned = Math.min(S.run.earned + m, 1e300); S.tot.earned = Math.min(S.tot.earned + m, 1e300);
    S.run.pizzas += pizzas; S.tot.pizzas += pizzas;
  }

  // ---------- Pizza a mano ----------
  function click(auto) {
    if (!auto) {
      S.tot.clicks++; T.idle = 0; T.combo = Math.min(T.combo + 1, 999);
    }
    addHeat((auto ? .25 : 1.7) * (tr('c1') ? 1.6 : 1));
    const from = S.prog; S.prog += D.cp; const done = S.prog >= STEPS;
    emit('step', { from, to: Math.min(S.prog, STEPS), auto });
    if (done) {
      const h = new Date().getHours(); if (!auto && h >= 3 && h < 5) S.flags.noche = 1;
      S.prog = 0;
      const p = { t: 0, perfect: false, recipe: S.recipe, id: Math.random() };
      if (T.oven.length < 14) { T.oven.push(p); emit('toOven', p); } else sell(p, true);
    }
  }
  function zone() { return D.perfect ? [.35, 1.2] : [.6, 1.05]; }
  // Sacar la pizza del horno en el momento justo
  function ovenClick() {
    const [a, b] = zone(); let hit = 0, any = false;
    for (const p of T.oven) if (p.t < BAKE && !p.early) { any = true; if (p.t >= a && p.t <= b) { p.perfect = true; p.t = BAKE; hit++; } }
    T.idle = 0;
    if (hit) { S.tot.perfect += hit; T.streak++; addHeat(7); emit('perfect', { n: hit, streak: T.streak }); }
    else if (any) { // si te apurás, esa pizza ya no puede salir a punto: aporrear el horno no sirve
      const p = T.oven.find(p => p.t < BAKE && !p.early); const soon = p.t < a; p.early = true; T.streak = 0; emit('early', soon); }
    return hit;
  }
  const perfectMult = () => 2 + Math.min(T.streak, 20) * .1;
  function sell(p, silent) {
    const n = handPizzas() * (p.perfect ? perfectMult() : 1), m = n * D.price;
    earn(m, n); S.run.hand++; S.tot.hand++; rivPush(D.riv);
    // una raspadita cada tanto, pero solo si estás cocinando
    if (S.ticketProg >= (tr('d2') ? 110 : 220) && S.run.hand > 5) { S.ticketProg = 0; giveTicket(); }
    if (T.event && T.event.type === 'critic') { T.event.made++; if (T.event.made >= T.event.need) endEvent(true); }
    emit('sold', { p, money: m, n, silent });
  }

  // ---------- Modo picante ----------
  function addHeat(h) {
    if (!D.spicy) return; h *= D.heat;
    if (T.spicy) {
      if (T.spicy.lv >= D.spicyMax) return;
      T.spicy.charge += h / (1 + T.spicy.lv * .35);
      if (T.spicy.charge >= HEAT_MAX) { T.spicy.charge = 0; T.spicy.lv++; T.spicy.t = T.spicy.dur; S.tot.spicyMax = Math.max(S.tot.spicyMax, T.spicy.lv); emit('spicyLevel', T.spicy.lv); }
      return;
    }
    const was = S.heat; S.heat = Math.min(HEAT_MAX, S.heat + h);
    if (was < HEAT_MAX && S.heat >= HEAT_MAX) { emit('spicyReady'); if (tr('c4')) spicyOn(); }
  }
  function spicyOn(lv = 1, free) {
    if (!free && (S.heat < HEAT_MAX || T.spicy)) return false;
    if (T.spicy) { T.spicy.lv = Math.min(T.spicy.lv + 1, D.spicyMax); T.spicy.t = T.spicy.dur; T.spicy.charge = 0; }
    else { S.heat = 0; T.spicy = { lv: Math.min(lv, Math.max(1, D.spicyMax)), t: D.spicyDur, dur: D.spicyDur, charge: 0 }; }
    S.tot.spicyMax = Math.max(S.tot.spicyMax, T.spicy.lv); emit('spicyOn', T.spicy.lv); return true;
  }

  // ---------- Compras ----------
  const bCostN = (i, n) => BUILDINGS[i].cost * D.bCost * Math.pow(D.growth, S.b[i]) * (Math.pow(D.growth, n) - 1) / (D.growth - 1);
  function maxN(i) { const c = BUILDINGS[i].cost * D.bCost * Math.pow(D.growth, S.b[i]); return Math.max(0, Math.floor(Math.log(S.money * (D.growth - 1) / c + 1) / Math.log(D.growth) + 1e-9)); }
  function buyN(i) { const q = S.set.buy; if (q === 'max') return Math.max(1, maxN(i)); if (q === 'hito') { const nx = MILESTONES.find(k => k > S.b[i]); return nx ? nx - S.b[i] : 1; } return q; }
  function buy(i, n = buyN(i), quiet) {
    const c = bCostN(i, n); if (!(S.money >= c) || n < 1) return false;
    const before = S.b[i]; S.money -= c; S.b[i] += n; const stage = D.stage;
    const miles = MILESTONES.filter(k => before < k && S.b[i] >= k);
    dirty(); emit('buy', { i, n, first: before === 0, quiet }); if (miles.length) emit('milestone', { i, k: miles[miles.length - 1] });
    if (D.stage > stage) emit('stage', D.stage);
    return true;
  }
  const upCost = u => u.cost * D.uCost;
  const upAvail = u => {
    if (S.up[u.id]) return false;
    if (u.kind === 'edif') return S.b[u.b] >= TIER_REQ[u.tier];
    if (u.kind === 'sin') return S.b[u.syn.a] > 0 && S.b[u.syn.de] > 0;
    if (u.id[0] === 's' && u.id !== 's0' && !S.up.s0) return false;
    return S.run.earned >= u.cost * .25;
  };
  const upgradesAvail = () => UPGRADES.filter(upAvail);
  function buyUp(id, quiet) { const u = UP[id], c = upCost(u); if (!upAvail(u) || S.money < c) return false; const was = form(); S.money -= c; S.up[id] = 1; dirty(); emit('upgrade', { u, quiet }); if (u.kind === 'mano') evolve(was, quiet); return true; }
  // forma del nono: la mejora de mano más avanzada, o la que elijas en el vestuario
  const realForm = () => { let f = 0; FORMS.forEach((q, i) => { if (q.up && S.up[q.up]) f = i; }); return f; }; // escalón 0..11
  const autoForm = () => { const f = realForm(); return f >= PATH_AT && S.path ? PATHS[S.path].forms[f] : f; }; // cómo se ve, según el camino
  const form = () => S.set.look >= 0 && S.forms[S.set.look] ? S.set.look : autoForm();
  function evolve(was, quiet) { const to = autoForm(), first = !S.forms[to]; S.tot.form = Math.max(S.tot.form, realForm()); S.forms[to] = 1; if (form() !== was) emit('evolve', { from: was, to: form(), first, quiet }); }
  const PATH_AT = 5, canPath = () => !S.path && realForm() >= PATH_AT;
  function setPath(p) { if (!PATHS[p] || !canPath()) return false; const was = form(); S.path = p; dirty(); emit('path', p); evolve(was); return true; }

  // ---------- La pizzería rival ----------
  // Cada nivel de zoom tiene cinco locales y un jefe. Los locales caen solos de a poco, y mucho más rápido si cocinás o les mandás pizzas.
  const zoomTop = () => { let m = 0; ZOOMS.forEach((q, k) => { if (q.b.some(i => S.b[i] > 0)) m = k; }); return m; };
  const rivNeed = k => (40 + k * 12) * (1 + .5 * S.riv.s), rivAt = (k, i) => S.riv.p[k * RIVAL_SHOPS + i];
  const rivNext = k => { for (let i = 0; i < RIVAL_SHOPS; i++) if (rivAt(k, i) < 1) return i; return -1; };
  const rivFront = () => { if (D.types < 1) return -1; const t = zoomTop(); for (let k = 0; k <= t; k++) if (!S.riv.b[k]) return k; return -1; };
  const bossReady = k => k >= 0 && k <= zoomTop() && !S.riv.b[k] && rivNext(k) < 0;
  function rivPush(pts, k = rivFront(), i) {
    if (k < 0 || k > zoomTop() || S.riv.b[k]) return 0; if (i === undefined) i = rivNext(k); if (i < 0 || rivAt(k, i) >= 1) return 0; const j = k * RIVAL_SHOPS + i; S.riv.p[j] += pts / rivNeed(k);
    if (S.riv.p[j] >= 1) { S.riv.p[j] = 1; S.tot.shops++; const m = lump(10); earn(m); dirty(); emit('shop', { k, i, m, boss: bossReady(k) }); } return 1;
  }
  const rivClick = (k, i) => rivPush(1.5 * D.riv * (T.spicy ? Math.sqrt(SPICY[T.spicy.lv].mult) : 1), k, i);
  function rivMoto(hit) { const k = rivFront(), i = k < 0 ? -1 : rivNext(k); if (i < 0) return 0; if (hit) { rivPush(6 * D.riv, k, i); const m = lump(10); earn(m); return m; } S.riv.p[k * RIVAL_SHOPS + i] = Math.max(0, rivAt(k, i) - .15); return 0; }
  function bossWin(k, clean) {
    if (!bossReady(k)) return null; const g = GEAR[k], first = !S.gear[g.id]; S.riv.b[k] = 1; S.tot.boss++; S.gear[g.id] = Math.min(GEAR_MAX, (S.gear[g.id] || 0) + 1); if (!S.eq[g.slot]) S.eq[g.slot] = g.id; if (clean) S.flags.invicto = 1;
    const season = S.riv.b.every(x => x); if (season) S.riv = freshRival(S.riv.s + 1); dirty(); save(); const r = { k, g, first, season }; emit('bossWin', r); return r;
  }
  function equip(id) { const g = GEARS[id]; if (!g || !S.gear[id]) return false; S.eq[g.slot] = S.eq[g.slot] === id ? '' : id; dirty(); return true; }

  // ---------- Decoración ----------
  const decAvail = d => !d.req || d.req(S);
  function decor(id) { const d = DEC[id]; if (!d) return false; if (!S.dec.own[id]) { if (!decAvail(d) || S.money < d.cost) return false; S.money -= d.cost; S.dec.own[id] = 1; S.dec[d.cat] = id; dirty(); emit('decor', d); return true; } S.dec[d.cat] = S.dec[d.cat] === id ? '' : id; emit('dirty'); return true; }
  const cleanName = s => String(s || '').toUpperCase().replace(/[^A-Z0-9ÁÉÍÓÚÑÜ '&.!-]/g, '').slice(0, 11).trim();
  function petCat() { S.tot.cat++; const m = lump(20); earn(m); return m; }
  const recCost = r => r.cost * (r.cosmic ? 1 : D.uCost);
  const recNext = () => RECIPES.find(r => !S.recipes.includes(r.id) && (!r.cosmic || S.tot.bang > 0));
  function buyRecipe(quiet) {
    const r = recNext(); if (!r || S.money < recCost(r)) return false;
    S.money -= recCost(r); S.recipes.push(r.id); S.recipe = r.id; dirty(); emit('recipe', { r, quiet });
    if (r.id === 'final' && !S.flags.fin) { S.flags.fin = 1; emit('ending'); }
    return true;
  }
  const mgrCost = i => BUILDINGS[i].cost * 120 * Math.pow(20000, S.m[i]) * D.mCost;
  const mgrReq = 10;
  function hire(i) { const c = mgrCost(i); if (S.b[i] < mgrReq || S.m[i] >= MANAGER_MAX || S.money < c) return false; S.money -= c; S.m[i]++; dirty(); emit('manager', { i, lv: S.m[i] }); return true; }

  // ---------- Buffs, doradas, eventos ----------
  function addBuff(g) {
    const t = g.t * D.goldDur, e = T.buffs.find(b => b.id === g.id);
    if (e) { e.t += t; e.dur = Math.max(e.dur, e.t); } else T.buffs.push({ id: g.id, name: g.name, desc: g.desc, mult: g.mult, hand: g.hand, t, dur: t });
  }
  // los premios se calculan sin buffs: si no, uno chico durante una fiebre pagaba días de producción
  const plainHand = () => D.hand * D.mFlat * (1 + Math.log10(1 + D.mMM * D.mAji * D.mTree));
  const lump = sec => Math.max(baseIncome() * sec, plainHand() * D.price * 8);
  function goldenEffect(g) {
    let txt = g.desc || '';
    if (g.t) addBuff(g);
    if (g.id === 'propina') { const m = Math.min(lump(300), S.money * .15 + lump(60)); earn(m); txt = '+' + money(m); }
    if (g.id === 'lluvia') { T.rain = 9 * D.goldDur; txt = L('¡Atrapá las porciones!'); emit('rain'); }
    if (g.id === 'ticket') { giveTicket(); txt = L('Para el bolsillo'); }
    if (g.id === 'aji') { if (D.spicy) { spicyOn(2, true); txt = L('¡Se prendió!'); } else { const m = lump(300); earn(m); txt = '+' + money(m); } }
    emit('goldenFx', { g, txt });
  }
  function clickGolden(dog) {
    if (!T.golden) return; T.golden = null; T.goldT = rnd(80, 170) / D.gold; S.tot.golden++;
    if (!dog) T.idle = 0;
    const roll = () => { const list = S.tot.golden <= 1 ? [GOLDEN[0]] : GOLDEN, w = list.reduce((a, g) => a + g.w, 0); let r = Math.random() * w; for (const g of list) if ((r -= g.w) <= 0) return g; return list[0]; };
    emit('goldenClick', { dog }); goldenEffect(roll());
    if (tr('d3') && Math.random() < .35) goldenEffect(roll());
  }
  function catchSlice() { const m = lump(8); earn(m); return m; }
  function giveTicket() { if (S.tickets >= 20) return; S.tickets++; emit('ticket'); }

  function startEvent(type) {
    if (type === 'critic') T.event = { type, need: Math.max(8, Math.round(95 / Math.ceil(STEPS / D.cp))), made: 0, t: 40, dur: 40 };
    else T.event = { type, need: 12, made: 0, t: 20, dur: 20 };
    emit('event', T.event);
  }
  function smash() { if (!T.event || T.event.type !== 'raid') return 0; const m = lump(5); earn(m); T.event.made++; if (T.event.made >= T.event.need) endEvent(true); return m; }
  function endEvent(win) {
    const e = T.event; if (!e) return; T.event = null; T.eventT = rnd(260, 420); let txt;
    if (win) {
      if (e.type === 'critic') { S.stars++; S.tot.critic++; dirty(); addBuff({ id: 'critica', name: L('Crítica soñada'), desc: L('Producción x3'), mult: 3, t: 60 }); txt = L('+1 estrella: +3% para siempre. Producción x3 por un rato.'); }
      else { S.tot.raids++; if (S.recipe === 'anana') S.flags.hipo = 1; const m = lump(120); earn(m); giveTicket(); txt = '+' + money(m) + L(' y una raspadita.'); }
    } else txt = e.type === 'critic' ? L('"Le falta alma", escribió. Otro día será.') : L('Se escaparon algunos ananás. Volverán.');
    emit('eventEnd', { e, win, txt });
  }

  // ---------- Raspaditas ----------
  function newTicket() {
    if (S.tickets < 1) return null; S.tickets--; S.tot.scratched++;
    const lose = tr('d2') ? 18 : 34; let w = lose + PRIZES.reduce((a, p) => a + p.w, 0), r = Math.random() * w, prize = null;
    for (const p of PRIZES) if ((r -= p.w) <= 0) { prize = p; break; }
    if (S.tot.scratched === 1) prize = PRIZES[1];
    const ids = PRIZES.map(p => p.id), cells = []; const cnt = {};
    if (prize) { cells.push(prize.id, prize.id, prize.id); cnt[prize.id] = 3; }
    while (cells.length < 9) { const id = pick(ids); if ((cnt[id] || 0) < 2) { cells.push(id); cnt[id] = (cnt[id] || 0) + 1; } }
    for (let i = 8; i > 0; i--) { const j = irnd(0, i);[cells[i], cells[j]] = [cells[j], cells[i]]; }
    S.pend = prize ? prize.id : null; return { cells, prize };
  }
  function claim(t) {
    if (!t || t.done) return ''; t.done = true; S.pend = null; const p = t.prize; if (!p) return '';
    let m;
    if (p.id === 'moneda') m = lump(180); if (p.id === 'pizza') m = lump(720); if (p.id === 'jackpot') { m = lump(3600); S.tot.jackpot++; }
    if (m) { earn(m); return '+' + money(m); }
    if (p.id === 'dorada') { addBuff({ id: 'fiebre', name: L('Fiebre de pizza'), desc: L('Producción x7'), mult: 7, t: 60 }); return L('Producción x7'); }
    if (p.id === 'aji') { if (D.spicy) { spicyOn(3, true); return L('¡Modo picante!'); } m = lump(600); earn(m); return '+' + money(m); }
    if (p.id === 'estrella') { S.stars++; dirty(); return L('+1 estrella'); }
    return '';
  }

  // ---------- Ascensión y Big Bang ----------
  const mmMul = () => (co('k2') ? 3 : 1) * D.mm, mmGain = () => Math.floor(Math.pow(S.run.earned / MM_DIV, MM_EXP) * mmMul());
  // cuánta plata falta para la próxima masa madre
  const mmNext = () => Math.pow((mmGain() + 1) / mmMul(), 1 / MM_EXP) * MM_DIV;
  const mmBonus = mm => 1 + Math.pow(mm, .75) * .04;
  const mmFree = () => S.mm - S.mmSpent;
  const treeAvail = t => !S.tree[t.id] && (!t.req || t.req.every(r => S.tree[r]));
  function buyTree(id) { const t = TR[id]; if (!treeAvail(t) || mmFree() < t.cost) return false; S.mmSpent += t.cost; S.tree[id] = 1; dirty(); emit('tree', t); return true; }
  function startBonus() {
    if (tr('a1')) S.money = 25000;
    if (tr('a2')) { S.b[0] = 10; S.b[1] = 10; S.b[2] = 5; }
    if (tr('a3')) for (let i = 0; i < 5; i++) S.b[i] = 25;
    if (tr('a4')) for (let i = 0; i < 9; i++) S.b[i] = 50;
  }
  function resetRun() { Object.assign(S, freshRun()); S.hist = { iv: 1, p: [] }; T.buffs = []; T.spicy = null; T.event = null; T.oven = []; T.golden = null; T.rain = 0; T.goldT = 45; T.eventT = 200; T.streak = 0; }
  function ascend() {
    const g = mmGain(); if (g < 1) return false;
    S.mm += g; S.tot.asc++; if (S.path) S.maes[S.path] = Math.min(PATH_MAX, S.maes[S.path] + 1); S.tot.bestRun = Math.max(S.tot.bestRun, S.run.earned);
    resetRun(); startBonus(); dirty(); save(); emit('ascend', g); return true;
  }
  const ajiGain = () => tr('r5') ? 1 + Math.floor(Math.max(0, Math.log10((S.mm + mmGain()) / 1e5)) * 2) : 0;
  const ajiFree = () => S.aji - S.ajiSpent;
  function bigbang() {
    const g = ajiGain(); if (g < 1) return false;
    S.aji += g; S.tot.bang++; S.mm = 0; S.mmSpent = 0; S.tree = {};
    if (co('k1')) S.mm = 500;
    resetRun(); dirty(); save(); emit('bigbang', g); return true;
  }
  function buyCosmic(id) { const k = COSMIC.find(c => c.id === id); if (S.cos[id] || ajiFree() < k.cost) return false; S.ajiSpent += k.cost; S.cos[id] = 1; if (id === 'k1') S.mm += 500; dirty(); emit('tree', k); return true; }

  // ---------- Reloj ----------
  // Los saltos largos (pestaña en segundo plano) se simulan de a pasitos para que todo venza en orden
  function tick(dt, live = true) {
    while (dt > .15) { step(.1, live); dt -= .1; }
    if (dt > 0) step(dt, live);
  }
  function step(dt, live) {
    S.run.t += dt; S.tot.t += dt; T.idle += dt; S.ticketProg += dt; if (T.idle > 1.3) T.combo = 0;
    // si pasó mucho tiempo de golpe, los buffs solo cuentan lo que duraban
    let left = dt;
    while (left > 1e-9) {
      let h = left; for (const b of T.buffs) h = Math.min(h, b.t); if (T.spicy) h = Math.min(h, T.spicy.t);
      h = Math.max(h, 1e-3); const n = pps() * h; earn(n * D.price, n);
      for (const b of T.buffs) b.t -= h; T.buffs = T.buffs.filter(b => b.t > 1e-3);
      if (T.spicy) { T.spicy.t -= h; if (T.spicy.t <= 1e-3) { T.spicy = null; emit('spicyOff'); } }
      left -= h;
    }
    if (!T.spicy && T.idle > 3 && S.heat < HEAT_MAX) S.heat = Math.max(0, S.heat - dt * 1.2);
    for (let i = 0; i < T.oven.length; i++) { const p = T.oven[i], was = p.t; p.t += dt; if (was < BAKE && p.t >= BAKE) emit('ready', p); if (p.t >= BAKE + SLIDE) { T.oven.splice(i--, 1); sell(p); } }
    if (D.auto) { T.autoAcc += dt * D.auto; let k = Math.min(20, Math.floor(T.autoAcc)); T.autoAcc -= Math.floor(T.autoAcc); while (k-- > 0) click(true); }
    if (T.rain > 0) T.rain -= dt;
    {
      if (T.golden) { if (!T.hold) T.golden.t += dt; if (T.golden.t > 13) { if (tr('d4')) clickGolden(true); else { T.golden = null; T.goldT = rnd(80, 170) / D.gold; emit('goldenGone'); } } }
      else if (live && (S.run.earned > 400 || S.tot.asc)) { T.goldT -= dt; if (T.goldT <= 0) { T.golden = { t: 0, seed: Math.random() }; emit('golden'); } }
      if (T.event) { if (!T.hold) T.event.t -= dt; if (T.event.t <= 0) endEvent(false); }
      else if (live && D.types >= 3) { T.eventT -= dt; if (T.eventT <= 0 && T.idle < 15) startEvent(D.types >= 4 && Math.random() < .5 ? 'raid' : 'critic'); }
    }
    rivPush(.25 * dt); T.slow += dt; history(dt);
    if (T.slow >= .5) { T.slow = 0; slowTick(); }
  }
  // Historial de producción para el gráfico: guarda siempre la partida entera, cada vez con menos detalle
  let histT = 0;
  function history(dt) {
    histT += dt; const h = S.hist; if (histT < h.iv) return; histT = 0; h.p.push(D.pps);
    if (h.p.length > 96) { h.p = h.p.filter((_, i) => i & 1); h.iv *= 2; }
  }
  function slowTick() {
    if (tr('c4') && !T.spicy && S.heat >= HEAT_MAX) spicyOn();
    for (const a of ACH) if (!S.ach[a.id] && a.test(S)) { S.ach[a.id] = 1; dirty(); emit('ach', a); }
    if (tr('f2')) for (let i = N - 1; i >= 0; i--) if (S.auto[i] && S.m[i] > 0) { let n = 0; for (const k of [100, 25, 10, 1]) if (bCostN(i, k) <= S.money * .1) { n = k; break; } if (n) buy(i, n, true); }
    if (tr('f3') && S.set.autoUp) {
      for (const u of UPGRADES) if (upAvail(u) && upCost(u) <= S.money * .5) buyUp(u.id, true);
      const r = recNext(); if (r && !r.cosmic && recCost(r) <= S.money * .5) buyRecipe(true);
    }
  }

  // ---------- Guardado ----------
  const store = () => { try { return localStorage; } catch (e) { return null; } };
  // Una sola pestaña guarda: la última que se abrió. Las demás quedan en pausa.
  const TAB_KEY = MAIN_KEY + '-pestana'; let tabId = null;
  function claimTab() { tabId = Math.random().toString(36).slice(2) + Date.now(); try { store().setItem(TAB_KEY, tabId); } catch (e) { } }
  function ownsTab() { if (!tabId) return true; try { const o = store().getItem(TAB_KEY); return !o || o === tabId; } catch (e) { return true; } }
  function save() { if (!ownsTab()) return true; S.last = Date.now(); try { store().setItem(SAVE_KEY, JSON.stringify(S)); return true; } catch (e) { return false; } }
  const enc = () => { S.last = Date.now(); return btoa(unescape(encodeURIComponent(JSON.stringify(S)))); };
  function adopt(o) {
    if (!o || typeof o !== 'object' || !Array.isArray(o.b) || !o.tot || !o.run) throw new Error('save');
    const okN = v => typeof v === 'number' && isFinite(v) && v >= 0;
    if (o.v !== 1 || !Array.isArray(o.m) || !Array.isArray(o.recipes) || o.b.length !== N || o.m.length !== N || ![o.money, o.mm, o.stars, o.last, o.tot.earned, o.tot.pizzas, o.tot.hand, o.run.earned, ...o.b, ...o.m].every(okN)) throw new Error('save');
    const f = fresh(), num = (v, d, max = 1e300) => okN(v) ? Math.min(v, max) : d;
    const s = { ...f, ...o };
    for (const k of ['run', 'tot', 'set']) { s[k] = { ...f[k] }; for (const q in f[k]) if (typeof (o[k] || {})[q] === typeof f[k][q] || q === 'buy') s[k][q] = (o[k] || {})[q] ?? f[k][q]; }
    for (const k of ['run', 'tot']) for (const q in s[k]) s[k][q] = num(s[k][q], 0);
    for (const k of ['money', 'mm', 'mmSpent', 'aji', 'ajiSpent', 'stars', 'tickets', 'ticketProg', 'prog', 'heat']) s[k] = num(o[k], 0);
    s.mm = Math.min(s.mm, 1e40); s.mmSpent = Math.min(s.mmSpent, s.mm); s.aji = Math.min(Math.floor(s.aji), 1e6); s.ajiSpent = Math.min(s.ajiSpent, s.aji); s.stars = Math.min(s.stars, 1e6);
    s.tickets = Math.min(Math.floor(s.tickets), 20); s.heat = Math.min(s.heat, HEAT_MAX); s.prog = Math.min(s.prog, STEPS - 1); s.tot.spicyMax = Math.min(Math.floor(s.tot.spicyMax), SPICY.length - 1);
    s.set.sfx = clamp(s.set.sfx, 0, 1); s.set.music = clamp(s.set.music, 0, 1); if (![1, 10, 100, 'hito', 'max'].includes(s.set.buy)) s.set.buy = 1;
    for (const k of ['b', 'm']) s[k] = f[k].map((_, i) => Math.floor(num(o[k][i], 0, 6000)));
    s.m = s.m.map(x => Math.min(x, MANAGER_MAX)); s.auto = f.auto.map((_, i) => !!(o.auto || [])[i]);
    for (const k of ['up', 'tree', 'cos', 'ach', 'flags', 'seen']) s[k] = o[k] && typeof o[k] === 'object' ? { ...o[k] } : {};
    for (const id in s.up) if (!UP[id]) delete s.up[id]; for (const id in s.tree) if (!TR[id]) delete s.tree[id]; for (const id in s.ach) if (!ACH.some(a => a.id === id)) delete s.ach[id]; for (const id in s.cos) if (!COSMIC.some(k => k.id === id)) delete s.cos[id];
    s.recipes = RECIPES.map(r => r.id).filter(id => id === 'muzza' || (o.recipes || []).includes(id)); if (!s.recipes.includes(s.recipe)) s.recipe = 'muzza';
    s.set.look = clamp(Math.floor(s.set.look), -1, FORMS.length - 1); s.tot.form = Math.min(11, Math.floor(s.tot.form)); FORMS.forEach((q, i) => { if (q.up && s.up[q.up]) s.tot.form = Math.max(s.tot.form, i); });
    const ob = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, has = (t, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(t, k);
    s.path = has(PATHS, o.path) ? o.path : ''; s.maes = {}; for (const k in f.maes) s.maes[k] = Math.floor(num(ob(o.maes)[k], 0, PATH_MAX));
    s.forms = { 0: 1 }; FORMS.forEach((_, i) => { if (ob(o.forms)[i] || !o.forms && i <= s.tot.form) s.forms[i] = 1; });
    const ri = ob(o.riv); s.riv = freshRival(Math.floor(num(ri.s, 0, 1e4))); for (const k of ['p', 'b']) if (Array.isArray(ri[k])) s.riv[k] = s.riv[k].map((_, i) => k === 'b' ? +!!ri.b[i] : num(ri.p[i], 0, 1));
    s.gear = {}; for (const g of GEAR) { const n = Math.floor(num(ob(o.gear)[g.id], 0, GEAR_MAX)); if (n) s.gear[g.id] = n; } s.eq = { ...f.eq }; for (const k in f.eq) { const id = ob(o.eq)[k]; if (has(s.gear, id) && GEARS[id].slot === k) s.eq[k] = id; }
    const de = ob(o.dec); s.dec = { ...f.dec, own: {} }; for (const d of DECOR) if (ob(de.own)[d.id]) s.dec.own[d.id] = 1; for (const [k] of DECOR_CATS) if (has(s.dec.own, de[k]) && DEC[de[k]].cat === k) s.dec[k] = de[k]; s.dec.name = cleanName(de.name);
    s.hist = o.hist && Array.isArray(o.hist.p) && okN(o.hist.iv) && o.hist.iv >= 1 ? { iv: o.hist.iv, p: o.hist.p.slice(-96).map(v => num(v, 0)) } : { iv: 1, p: [] };
    s.last = num(o.last, Date.now()); s.pend = null;
    const old = S; S = s; api.S = S; compute();
    if (![D.pps, D.price, D.hand, income(), handPizzas() * D.price].every(okN)) { S = old; api.S = S; compute(); throw new Error('save'); }
    resetTemp(); const pr = PRIZES.find(p => p.id === o.pend); if (pr) T.settled = pr.name + ' ' + claim({ prize: pr }); // raspadita a medio raspar
  }
  function resetTemp() { T.buffs = []; T.spicy = null; T.golden = null; T.event = null; T.oven = []; T.rain = 0; T.goldT = 45; T.eventT = 160; T.idle = 99; T.streak = 0; T.combo = 0; T.autoAcc = 0; T.slow = 0; T.settled = null; }
  function load() { let raw; try { raw = store().getItem(SAVE_KEY); } catch (e) { } if (!raw) { compute(); return false; } try { adopt(JSON.parse(raw)); return true; } catch (e) { try { store().setItem(SAVE_KEY + '-rota', raw); } catch (x) { } compute(); return false; } }
  function dec(str) { adopt(JSON.parse(decodeURIComponent(escape(atob(str.trim()))))); }
  function offline() {
    const dt = (Date.now() - S.last) / 1000; S.last = Date.now(); if (!(dt > 60) || D.pps <= 0) return null;
    const cap = tr('f4') ? 259200 : tr('f1') ? 86400 : 28800, rate = tr('f4') ? 2 : tr('f1') ? 1 : .5, t = Math.min(dt, cap), n = D.pps * t * rate;
    earn(n * D.price, n); return { dt, t, rate, n, m: n * D.price, capped: dt > cap };
  }
  // Modo testing: juega sobre otra partida, la de verdad queda como estaba
  let testing = false;
  const hasTest = () => { try { return !!store().getItem(TEST_KEY); } catch (e) { return false; } };
  function test(on, from) {
    if (on === testing) return; if (on) { save(); const copy = JSON.stringify(S); testing = true; SAVE_KEY = TEST_KEY; if (from === 'copia') adopt(JSON.parse(copy)); else if (from !== 'seguir' || !load()) wipe(); }
    else { save(); testing = false; SAVE_KEY = MAIN_KEY; if (!load()) { S = fresh(); api.S = S; resetTemp(); compute(); } }
    emit('dirty');
  }
  function wipe() { S = fresh(); api.S = S; resetTemp(); compute(); save(); emit('dirty'); }

  const api = {
    S, T, N, STEPS, BAKE, SLIDE, HEAT_MAX, get D() { return D; }, on, emit, compute, dirty, has, tr, co, pps, income, baseIncome, buffMult, buffHand, handPizzas, earn, click, zone, ovenClick, perfectMult,
    spicyOn, bCostN, maxN, buyN, buy, upCost, upAvail, upgradesAvail, buyUp, recCost, recNext, buyRecipe, mgrCost, mgrReq, hire, clickGolden, catchSlice, giveTicket, startEvent, smash, endEvent, newTicket, claim, lump, goldenEffect,
    mmGain, mmBonus, mmNext, mmFree, treeAvail, buyTree, ascend, ajiGain, ajiFree, bigbang, buyCosmic, tick, save, load, enc, dec, offline, wipe, slowTick, claimTab, ownsTab, form, realForm, autoForm, canPath, setPath, zoomTop, rivAt, rivNext, rivFront, rivNeed, rivPush, rivClick, rivMoto, bossReady, bossWin, equip, decor, decAvail, cleanName, petCat, test, hasTest, get testing() { return testing; },
  };
  return api;
})();
