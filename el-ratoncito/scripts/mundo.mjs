// Verifica el plano de la casa con la física real del ratón: explora cada cuarto desde cada entrada con las
// habilidades que se tienen en cada momento y avisa si algo no se alcanza, si una salida no coincide o si hay un pozo sin vuelta.
//   node scripts/mundo.mjs            todo
//   node scripts/mundo.mjs ver <cuarto>   dibuja el cuarto y lo que se pisa con todas las habilidades
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';

globalThis.document ??= { createElement: () => ({ getContext: () => new Proxy({}, { get: (_, k) => k === 'createImageData' ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }) : () => {}, set: () => true }) }) };
const PRIZE = { cuca: ['dash'], sapo: ['cling'], arana: ['hook'], rata: [], tijeras: ['slam'], buho: ['dj'], reflejo: [], polilla: ['brasa'], cucu: [], gato: [], noche: [] };
const ORDER = ['cuca', 'sapo', 'arana', 'rata', 'tijeras', 'buho', 'reflejo', 'polilla', 'cucu', 'gato', 'noche'];
// Acá no hacen falta los dibujos ni los bichos: se reemplazan por nombres, y compila mucho más rápido.
const BICHOS = 'hormiga cucarachita mosca saltarin caracol avispa babosa aranita ratero gorgojo tizon alfiler boton murcielago pelusa jabon patito polillita soldadito cuerdita sombra engranaje ojo'.split(' ');
const SOLO = { name: 'solo', setup(b) { b.onLoad({ filter: /adv[\\/](foes|biomes|panels|noche)\.ts$/ }, a => ({ contents: `class F { constructor(x, y) { this.x = x; this.y = y; } } export const FOE = Object.fromEntries(${JSON.stringify(BICHOS)}.map(k => [k, F])); export const BIOME = new Proxy({}, { get: () => ({}) }), PANEL = {}, NOCHE = {};` , loader: 'js' })); } };
if (isMainThread) await build({ entryPoints: ['src/sim-historia.ts'], bundle: true, format: 'esm', outfile: '.tmp/simh.mjs', logLevel: 'error', plugins: [SOLO] });
const M = await import('../.tmp/simh.mjs'), { ROOMS, ROOM, cellAt, Field, populate, fresh, noInput } = M, CW = 384, CH = 224, AB = ['atk', 'dash', 'cling', 'hook', 'dj', 'slam', 'brasa'];

/** A dónde lleva una salida: el mismo cálculo que crossing() en adv.ts. */
function cross(d, e) {
  const gx = d.x * CW + (d.boss ? (e.d === 'l' ? -8 : CW + 8) : e.x + (e.d === 'l' ? -6 : e.d === 'r' ? 6 : 0)), gy = d.y * CH + (d.boss ? 200 : e.y + (e.d === 'u' ? -10 : e.d === 'd' ? 4 : -8)), to = cellAt(Math.floor(gx / CW), Math.floor(gy / CH)); if (!to || to === d) return null;
  const edge = { l: 'r', r: 'l', u: 'd', d: 'u' }[e.d]; if ((edge === 'u' || edge === 'd') && !to.boss) { // todas las caídas por el mismo hueco cuentan como una: el centro
    const row = to.map[edge === 'u' ? 0 : to.map.length - 1], tx = Math.floor((gx - to.x * CW) / 16); if (row[tx] !== '#') { let a = tx, b = tx; while (row[a - 1] && row[a - 1] !== '#') a--; while (row[b + 1] && row[b + 1] !== '#') b++; return { room: to.id, edge, x: (a + b + 1) * 8, y: 0 }; } }
  if ((edge === 'l' || edge === 'r') && !to.boss) { const c = to.map.map(l => edge === 'l' ? l[0] : l.at(-1)), y = gy + 8 - to.y * CH; let b = -1, m = 1e9; for (let j = 0; j < c.length; j++) if (c[j] !== '#' && (j + 1 >= c.length || c[j + 1] === '#')) { const e = Math.abs((j + 1) * 16 - y); if (e < m) { m = e; b = j; } } if (b >= 0 && m < 56) return { room: to.id, edge, x: 0, y: (b + 1) * 16 }; }
  if (to.boss) return { room: to.id, edge, x: 0, y: 192 };
  return { room: to.id, edge, x: edge === 'l' || edge === 'r' ? 0 : Math.round((gx - to.x * CW) / 16) * 16, y: Math.round((gy + 8 - to.y * CH) / 16) * 16 };
}
// El estado de un ratón en un arreglo corto: copiarlo es mucho más barato que clonar el objeto.
const K = ['x', 'y', 'vx', 'vy', 'face', 'ground', 'coyote', 'dj', 'airDash', 'dashT', 'dashCd', 'cut', 'wall', 'wallC', 'wj', 'on', 'recoil', 'lx', 'ly'], copy = p => K.map(k => p[k]);
const ZERO = ['jbuf', 'abuf', 'dbuf', 'hurtT', 'atkT', 'atkCd', 'healT', 'spT', 'slam', 'drop', 'flip', 'inv', 'land', 'guard', 'soul'];
/** Explora un cuarto desde una entrada. */
function explore({ room, edge, x, y, ab, fl, draw }) {
  const T0 = Date.now(), d = ROOM[room], S = fresh(); S.ab = ab; S.fl = { ...fl }; const f = new Field(d, S, undefined, undefined, undefined, true); populate(f); f.foes = []; const g = f.grid, p0 = f.p, hit = new Set(), W = f.W;
  for (const k of AB) p0.ab[k] = ab.includes(k); p0.age = 0;
  let ok = true, atajo = []; p0.x = x; p0.y = y;
  if (edge === 'd' && f.shortcut(x)) atajo = [d.e.G];
  if (edge === 'l' || edge === 'r') { const c = edge === 'l' ? 0 : g.w - 1; let best = 1e9; ok = false; for (let j = 0; j < g.h; j++) if (!g.solid(c, j) && (j + 1 >= g.h || g.solid(c, j + 1))) { const q = (j + 1) * 16, e = Math.abs(q - y); if (e < best) { best = e; p0.y = q; ok = e < 9; } } p0.x = c ? W - 9 : 9; }
  else if (edge === 'u') { p0.y = 18; p0.vy = 2; ok = !g.box({ x: p0.x - 4, y: 5, w: 8, h: 12 }); } else if (edge === 'd') { p0.y = f.H - 3; p0.vy = -5.3; p0.cut = true; ok = !g.box({ x: p0.x - 4, y: f.H - 16, w: 8, h: 12 }); }
  p0.ground = edge !== 'u' && edge !== 'd'; if (!ok) return { bad: `${room}: la entrada ${edge} (${x}, ${y}) está tapada` };
  const mv = f.objs.filter(o => o.q && 'oy' in o), cr = f.objs.filter(o => o.q && !('oy' in o)).map(o => o.q), per = mv.length ? +mv[0].a[2] : 1;
  const exits = new Map(), trap = new Set(); let changed = true, feet, first;
  while (changed) { // cada vez que rompe algo, vuelve a empezar con el cuarto abierto
    changed = false; const ids = new Map(), Q = [], succ = [], good = [], rest = []; feet = new Set();
    const P = f.p, q7 = mv.length ? 11 : 7, key = (p, t) => ((((p.x / q7 | 0) * 160 + (p.y / q7 | 0)) * 12 + Math.round(p.vy / 1.5) + 6) * 64 + +p.dj + 2 * p.airDash + 4 * p.cut + 8 * p.ground + 16 * (p.wallC > 0) + 32 * (p.dashCd > 8)) * 60 + (p.wall + 1) * 20 + (mv.length ? t % per / per * 8 | 0 : 0);
    const put = (p, t) => { const k = key(p, t); let i = ids.get(k); if (i === undefined) { i = Q.length; ids.set(k, i); Q.push([copy(p), t]); succ.push([]); rest.push(p.ground && !p.hook ? [p.x, p.y] : null); } return i; };
    if (!first) first = copy(p0); K.forEach((k, i) => { P[k] = first[i]; }); put(P, 0);
    for (let i = 0; i < Q.length && !changed; i++) {
      const [s0, t0] = Q[i], load = () => { for (let i = 0; i < K.length; i++) P[K[i]] = s0[i]; for (const k of ZERO) P[k] = 0; P.hook = null; }; load(); const s = P, A = []; for (const a of [-1, 0, 1]) { A.push([a, 'r']); if (!s.ground && s.vy < 0 && !s.cut) A.push([a, 'h']); if (s.ground || s.coyote > 0 || (s.ab.dj && s.dj) || s.wallC > 0) A.push([a, 'j']); if (a && s.ab.dash && s.dashCd <= 0 && (s.ground || s.airDash)) A.push([a, 'd']); } if (s.ground) A.push([0, 'b']);
      if (s.ab.hook && !s.ground || s.ab.hook) { for (const fc of [-1, 1]) { s.face = fc; if (f.hookAt(s)) A.push([fc, 'o']); } }
      for (const [a, m] of A) {
        load(); const p = P; let t = t0, dead = false; if (m === 'o') p.face = a;
        for (let n = 0; n < 60; n++) {
          const q = noInput(); if (m !== 'o') { q.l = a < 0; q.r = a > 0; } q.jumpH = m === 'j' || m === 'h'; if (!n) { q.jump = m === 'j' || m === 'b'; q.dash = m === 'd'; q.sp = m === 'o'; } if (m === 'b') q.d = true;
          f.plats = cr.slice(); f.pt = t; for (const o of mv) o.update(f); f.hitstop = 0; p.update(f, q); p.inv = 0; t++;
          if (!p.hook && g.bad({ x: p.x - 3, y: p.y - 12, w: 6, h: 11 })) { dead = true; break; }
          let e = null; if (p.x < -1) e = 'l'; else if (p.x > W + 1) e = 'r'; else if (p.y < 0) e = 'u'; else if (p.y > f.H + 12) e = 'd';
          if (e) { good.push(i); exits.set(`${e},${Math.round(p.x / 16)},${Math.round(p.y / 16)}`, { d: e, x: p.x, y: p.y }); dead = true; break; }
          if (n >= 4 && p.dashT <= 0 && !p.hook && (m !== 'o' || n > 8)) break;
        }
        if (dead) continue; const j = put(p, t); if (j !== i) succ[i].push(j);
        if (p.ground) feet.add(`${p.x / 16 | 0},${(p.y - 1) / 16 | 0}`);
        // romper
        if (p.ab.atk || p.ab.slam) { const X = p.x / 16 | 0, Y = (p.y - 8) / 16 | 0; for (const [q, r] of [[1, 0], [-1, 0], [2, 0], [-2, 0], [0, -1], [0, -2]]) { const k = g.at(X + q, Y + r), cx = X + q, cy = Y + r; if (cx < 0 || cy < 0 || cx >= g.w || cy >= g.h) continue; if ((k === 'B' && p.ab.atk) || (k === 'W' && p.ab.brasa)) { f.smash(cx, cy); changed = true; } } if (p.ground && p.ab.slam && g.at(X, (p.y + 2) / 16 | 0) === 'X') { f.smash(X, (p.y + 2) / 16 | 0); changed = true; } if (changed) break; }
        const b = p.body(); for (const o of f.objs) { if (hit.has(o)) continue; const c = o.box(), need = typeof o.hw === 'number' && o.hw > 0; if (!need) continue; const near = b.x < c.x + c.w && b.x + b.w > c.x && b.y < c.y + c.h && b.y + b.h > c.y; if (near && (p.ground || !o.label(f))) { hit.add(o); continue; }
          if (p.ab.atk && /^(perdido|pila|palanca)/.test(o.id.split('.').pop()) && Math.abs(o.x - p.x) < 26 && o.y - 8 < p.y + 6 && o.y > p.y - 34 && g.clear(p.x, p.y - 9, o.x, o.y - 8)) hit.add(o); }
      }
      if (Q.length > 900000) return { bad: `${room}: demasiados estados` };
    }
    if (changed) { f.objs = f.objs.filter(o => !o.gone); continue; }
    feet.n = Q.length; const rev = Q.map(() => []); succ.forEach((l, i) => l.forEach(j => rev[j].push(i))); const G = new Uint8Array(Q.length), st = [...new Set(good)]; st.forEach(i => { G[i] = 1; }); while (st.length) for (const j of rev[st.pop()]) if (!G[j]) { G[j] = 1; st.push(j); }
    rest.forEach((q, i) => { if (q && !G[i]) trap.add(`${q[0] / 16 | 0},${(q[1] - 1) / 16 | 0}`); });
  }
  if (process.env.TIEMPO) console.log(`${room} ${edge} [${ab}] estados ${feet.n} en ${Date.now() - T0} ms`); const res = { exits: [...exits.values()].map(e => ({ ...e, to: cross(d, e) })), objs: [...hit].map(o => o.id), flags: [...hit].filter(o => o.id.includes('.palanca')).map(o => o.a[0]).concat(atajo), broke: Object.keys(S.fl).filter(k => k.startsWith(room + '@')), trap: [...trap] };
  if (draw) res.pic = g.c.map((r, j) => r.map((c, i) => c === '.' && feet.has(`${i},${j}`) ? '·' : c === '.' ? ' ' : c).join('')); return res;
}

if (!isMainThread) { parentPort.on('message', j => { try { parentPort.postMessage({ k: j.k, r: explore(j) }); } catch (e) { parentPort.postMessage({ k: j.k, r: { bad: `${j.room}: ${e.stack}` } }); } }); }
else {
  const pool = Array.from({ length: Math.max(2, Math.round(os.cpus().length * 0.7)) }, () => new Worker(new URL(import.meta.url)));
  // lo ya explorado se guarda: solo se repite si cambió el cuarto, la física o este archivo
  const T00 = Date.now(), md = s => createHash('md5').update(s).digest('hex').slice(0, 10), phys = md(['src/player.ts', 'src/grid.ts', 'src/adv/field.ts', 'scripts/mundo.mjs'].map(f => fs.readFileSync(f, 'utf8').split('if (!isMain' + 'Thread)')[0]).join('')), sig = Object.fromEntries(ROOMS.map(r => [r.id, md(JSON.stringify([r.map, r.e]))])), FILE = '.tmp/mundo-cache.json';
  let old = {}; try { old = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { /* primera vez */ } const cache = new Map(Object.entries(old.phys === phys ? old.c : {})), save = () => fs.writeFileSync(FILE, JSON.stringify({ phys, c: Object.fromEntries(cache) }));
  const LIM = +(process.env.LIMITE ?? 55) * 1000;
  const runAll = jobs => new Promise(ok => { let left = jobs.length, i = 0; if (!left) ok(); const go = w => { if (Date.now() - T00 > LIM) { save(); console.log('Falta explorar; lo hecho quedó guardado: volvé a correrlo para seguir\nHasta acá:\n' + [...errs].join('\n')); process.exit(2); } if (i >= jobs.length) return; const j = jobs[i++]; w.once('message', m => { cache.set(m.k, m.r); if (!--left) ok(); else go(w); }); if (process.env.TIEMPO) console.log('>', j.room, j.edge, String(j.ab)); w.postMessage(j); }; pool.forEach(go); });
  const errs = new Set(), ent = e => `${e.room}|${e.edge}|${e.x}|${e.y}`;
  // 1. letras y nombres
  const all = {}; const warn = console.warn; console.warn = s => errs.add(String(s));
  for (const r of ROOMS) { if (!M.BIOME[r.biome]) errs.add(`${r.id}: no existe el lugar ${r.biome}`); if (r.boss) { all[r.id] = []; continue; } const w = r.map[0].length; r.map.forEach((l, i) => l.length !== w && errs.add(`${r.id}: fila ${i} mide ${l.length}`)); if (w % 24 || r.map.length % 14) errs.add(`${r.id}: medidas ${w}x${r.map.length}`); const S = fresh(), f = new Field(r, S, undefined, undefined, undefined, true); populate(f); all[r.id] = f.objs.filter(o => o.hw > 0).map(o => ({ id: o.id, a: o.a })); for (const o of f.objs) { if (o.id.includes('.npc') || !/nota|cerrado/.test(o.id)) continue; if (!M.TALK[o.a[0]]) errs.add(`${r.id}: no hay texto ${o.a[0]}`); } }
  const seen = new Map(); for (const r of ROOMS) { const s = M.size(r); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const k = `${r.x + x},${r.y + y}`; if (seen.has(k)) errs.add(`${r.id} se superpone con ${seen.get(k)} en ${k}`); seen.set(k, r.id); } }
  console.warn = warn; const count = {}; for (const id in all) for (const o of all[id]) { const k = o.id.split('.').pop().replace(/\d+$/, ''); count[k] = (count[k] ?? 0) + 1; }
  if (process.argv[2] === 'ver') { const r = ROOM[process.argv[3]], ab = process.argv[4]?.split(',') ?? AB; let es = []; for (let i = 0; i < r.map.length; i++) { if (r.map[i][0] === '.' && r.map[i + 1]?.[0] === '#') es.push({ edge: 'l', x: 0, y: (i + 1) * 16 }); if (r.map[i].at(-1) === '.' && r.map[i + 1]?.at(-1) === '#') es.push({ edge: 'r', x: 0, y: (i + 1) * 16 }); } for (const e of es) { const q = explore({ room: r.id, ...e, ab, fl: {}, draw: true }); console.log(e.edge, e.y, q.bad ?? ''); console.log(q.pic?.join('\n'), '\nobjetos', q.objs, 'salidas', [...new Set(q.exits?.map(e => e.d + ' -> ' + e.to?.room))], 'sin vuelta', q.trap); } process.exit(0); }

  // 2. avance en orden
  const ab = [], fl = {}, got = new Map(), rooms = new Map(); let step = 0, start = { room: 'casita', edge: 'x', x: 17 * 16 + 8, y: 192 };
  const beat = new Set(), clock = () => ({ cucu: ['cuerda', 'minutero', 'horaria'].every(k => fl['pieza.' + k]), noche: !!fl['boss.gato'] });
  const relevant = id => Object.fromEntries(Object.entries(fl).filter(([k]) => k.startsWith(id + '@') || Object.values(ROOM[id].e ?? {}).includes(k)));
  let nodes, edges, bad = [];
  async function flood() { // todo lo alcanzable con lo que se tiene ahora
    for (let again = true; again;) { again = false; bad = []; const prev = nodes; nodes = new Map([[ent(start), start]]); edges = new Map(); let front = [start]; const A = [...ab], F = { ...fl }, rel = id => Object.fromEntries(Object.entries(relevant(id)).filter(([k]) => F[k])), use = id => { const m = ROOM[id].map.join(''); return A.filter(k => k === 'hook' ? m.includes('O') : k === 'slam' ? m.includes('X') : k === 'brasa' ? m.includes('W') : true); }, key = e => `${sig[e.room]}|${ent(e)}|${use(e.room)}|${JSON.stringify(rel(e.room))}`;
      if (prev) await runAll([...prev.values()].filter(e => !ROOM[e.room].boss && !cache.has(key(e))).map(e => ({ ...e, ab: use(e.room), fl: rel(e.room), k: key(e) }))); // lo de antes, todo junto y en paralelo
      while (front.length) {
        await runAll(front.filter(e => !ROOM[e.room].boss && !cache.has(key(e))).map(e => ({ ...e, ab: use(e.room), fl: rel(e.room), k: key(e) }))); const nx = [];
        for (const e of front) { const d = ROOM[e.room], out = []; if (!rooms.has(e.room)) rooms.set(e.room, step);
          if (d.boss) { if (fl['boss.' + d.boss]) for (const s of d.exits) { const to = cross(d, { d: s, x: 0, y: 0 }); if (!to) errs.add(`${d.id}: salida ${s} sin destino`); else out.push(to); } }
          else { const r = cache.get(key(e)); if (r.bad) { bad.push(r.bad); continue; } if (r.trap.length) errs.add(`${e.room} desde ${e.edge}${e.x},${e.y} con [${ab}]: sin vuelta en ${r.trap.slice(0, 8).join(' ')}${r.trap.length > 8 ? ' …' : ''}`);
            for (const q of r.exits) { if (!q.to) errs.add(`${e.room}: salida ${q.d} (${q.x | 0},${q.y | 0}) sin destino`); else out.push(q.to); }
            for (const o of r.objs) { if (!got.has(o)) got.set(o, step); const k = all[e.room].find(q => q.id === o); if (k && o.includes('.ab') && !ab.includes(k.a[0])) { ab.push(k.a[0]); again = true; } }
            for (const k of [...r.flags, ...r.broke]) if (!fl[k]) { fl[k] = 1; again = true; }
            if (r.objs.some(o => o.includes('.reloj'))) { if (clock().cucu) { if (!fl['cucu.armado']) { fl['cucu.armado'] = 1; again = true; } out.push({ room: 'b_cucu', edge: 'l', x: 16, y: 192 }); } if (clock().noche) out.push({ room: 'reloj1', edge: 'x', x: 80, y: 416 }); } if (r.objs.some(o => o.includes('.puertita'))) out.push({ room: 'pasillo1', edge: 'x', x: 260, y: 416 }); }
          edges.set(ent(e), out.map(ent)); for (const q of out) if (!nodes.has(ent(q))) { nodes.set(ent(q), q); nx.push(q); } }
        front = nx; } }
    bad.forEach(b => errs.add(b));
    // ¿desde todos lados se puede volver al pueblo?
    const rev = new Map(); for (const [a, l] of edges) for (const b of l) (rev.get(b) ?? rev.set(b, []).get(b)).push(a); const back = new Set(), st = [...nodes.keys()].filter(k => k.startsWith('pueblo|')); st.forEach(k => back.add(k)); while (st.length) for (const a of rev.get(st.pop()) ?? []) if (!back.has(a)) { back.add(a); st.push(a); }
    for (const [k, e] of nodes) if (!back.has(k) && !(ROOM[e.room].boss && !fl['boss.' + ROOM[e.room].boss])) errs.add(`con [${ab}] no se puede volver al pueblo desde ${k}`);
  }
  const t0 = Date.now();
  for (const b of ORDER) { await flood(); const open = ORDER.filter(k => !beat.has(k) && nodes && [...nodes.values()].some(e => ROOM[e.room].boss === k)); if (process.env.CUARTOS) console.log([...rooms].filter(([, v]) => v === step).map(([k]) => k).join(' ')); console.log(`${String(step).padStart(2)}. [${ab}] cuartos ${rooms.size}/${ROOMS.length}, objetos ${got.size}; jefes a mano: ${open.join(', ') || 'ninguno'}`); if (!open.includes(b)) { errs.add(`no se llega a ${b} con [${ab}]`); } step++; beat.add(b); fl['boss.' + b] = 1; for (const k of PRIZE[b]) if (!ab.includes(k)) ab.push(k); if (b === 'rata') fl['pieza.cuerda'] = 1; if (b === 'reflejo') fl['pieza.minutero'] = 1; if (b === 'polilla') fl['pieza.horaria'] = 1; }
  await flood(); for (const r of ROOMS) if (!rooms.has(r.id)) errs.add(`nunca se entra a ${r.id}`); for (const id in all) for (const o of all[id]) if (!got.has(o.id) && !/emboscada|aspiradora/.test(o.id)) errs.add(`no se alcanza ${o.id} (${o.a})`);
  save(); console.log('\nTesoros por momento:'); for (let s = 0; s <= step; s++) { const l = [...got].filter(([k, v]) => v === s && /perdido|queso|lima|parche|ranura|pieza/.test(k)).map(([k]) => k); if (l.length) console.log(`  ${s}: ${l.join(', ')}`); } console.log('\nHay:', JSON.stringify(count), `\n${((Date.now() - t0) / 1000).toFixed(0)} s`);
  console.log(errs.size ? `\n${errs.size} PROBLEMAS\n` + [...errs].join('\n') : '\nEl plano está bien: se puede terminar y no hay pozos sin vuelta'); process.exit(errs.size ? 1 : 0);
}
