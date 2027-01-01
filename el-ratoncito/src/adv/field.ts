// Un cuarto del modo Historia: baldosas, bichos, objetos y, si corresponde, su jefe.
import { Grid, T } from '../grid';
import type { Inp } from '../input';
import { MAXHP, type Player } from '../player';
import { clamp, hex, type Ctx } from '../px';
import { Boss, FY, VH, VW, World, box, over, type Box, type Hit, type Proj } from '../world';
import type { Save } from './state';

export interface RoomDef {
  id: string; biome: string; x: number; y: number; // posición en el plano, en pantallas (24 x 14 baldosas)
  map: string[]; e?: Record<string, string>; // letra -> 'tipo:argumento:argumento'
  boss?: string; exits?: string; // cuarto de jefe: sin baldosas, salidas 'l' y/o 'r'
  dark?: number; name?: string; mus?: string;
}
export const CW = 24, CH = 14;
/** Nadie: ocupa el lugar del jefe cuando no hay pelea. */
class Nobody extends Boss { constructor() { super(); this.state = 'idle'; this.x = 0; } hurt(): Box[] { return []; } hits(): Hit[] { return []; } ai() {} draw() {} step() {} }

/** Cosa interactiva de un cuarto. */
export abstract class Obj {
  t = 0; gone = false; near = false; hw = 10; hh = 10; front = false;
  constructor(public x: number, public y: number, public a: string[] = [], public id = '') {}
  box(): Box { return { x: this.x - this.hw, y: this.y - this.hh * 2, w: this.hw * 2, h: this.hh * 2 }; }
  init(_f: Field) {}
  update(_f: Field) {}
  draw(_g: Ctx, _f: Field) {}
  /** Dibujo por delante del ratón. */
  over(_g: Ctx, _f: Field) {}
  /** La aguja (o la aguja lanzada) lo tocó. true: cuenta como golpe y rebota en el pogo. */
  struck(_f: Field, _thrown: boolean) { return false; }
  /** Texto del cartelito «arriba para…»; vacío si no se puede usar ahora. */
  label(_f: Field) { return ''; }
  use(_f: Field) {}
  reset(_f: Field) {}
}

/** Bicho común. Con los pies en (x, y); `hw` medio ancho y `h` alto del cuerpo. */
export abstract class Foe {
  vx = 0; vy = 0; face = -1; hp = 3; maxHp = 3; flash = 0; t = 0; age = 0; state = 'idle'; hw = 8; h = 14; dmg = 1; coins = 3; soul = 11; ground = false; dead = false; push = 1; home: { x: number; y: number }; pogo = true;
  constructor(public x: number, public y: number) { this.home = { x, y }; }
  /** Decide y se mueve. Se llama una vez por paso. */
  abstract ai(f: Field): void;
  abstract draw(g: Ctx, f: Field): void;
  setHp(n: number) { this.hp = this.maxHp = n; }
  set(s: string) { this.state = s; this.t = 0; }
  body(): Box { return { x: this.x - this.hw, y: this.y - this.h, w: this.hw * 2, h: this.h }; }
  /** Dónde se lo puede golpear. */
  hurt(): Box[] { return [this.body()]; }
  /** Dónde lastima. `par: true` en un golpe permite desviarlo con la aguja. */
  hits(): Hit[] { return [{ ...this.body(), dmg: this.dmg }]; }
  onParry(f: Field) { this.damage(f, 1, this.x, this.y - this.h / 2, 0); }
  /** dir: hacia dónde lo empuja el golpe (0 si vino de arriba o de abajo). Devolver false = lo bloqueó. */
  damage(f: Field, n: number, x: number, y: number, dir: number): boolean {
    this.hp -= n; this.flash = 6; f.hitstop = Math.max(f.hitstop, 2); f.snd('hit'); f.fx(6, x, y, [0xffffff, 0xffe0a0, 0xe8a060], 2.2); f.spark(x, y, dir ? 0.4 * (f.t % 2 ? 1 : -1) : 1.57);
    this.vx += dir * 1.6 * this.push; if (this.hp <= 0) this.die(f); return true;
  }
  die(f: Field) { if (this.dead) return; this.dead = true; f.snd('pop'); f.fx(18, this.x, this.y - this.h / 2, [0xffffff, 0xffd890, 0x6b4a80, 0x2a1838], 2.8, 0.04, 34); f.ring(this.x, this.y - this.h / 2, 0xfff0c0, 20); f.drop(this.x, this.y - this.h / 2, this.coins); }
  // --- Ayudas de movimiento ---
  /** Gravedad y choque con el cuarto. Devuelve la pared tocada (-1, 0, 1). */
  fall(f: Field, g = 0.25) { this.vy = Math.min(this.vy + g, 5); const m = f.slide(this, this.vx, this.vy); this.ground = m.ground; if (m.ground || m.roof) this.vy = 0; return m.wall; }
  /** Camina hacia `face` a velocidad v y se da vuelta en paredes y bordes. */
  walk(f: Field, v: number) { this.vx += (this.face * v - this.vx) * 0.2; const wall = this.fall(f); if (this.ground && (wall === this.face || !f.ground(this.x + this.face * (this.hw + 3), this.y))) { this.face *= -1; this.vx = 0; } }
  /** Movimiento volador con inercia hacia un punto; choca con las paredes. */
  fly(f: Field, tx: number, ty: number, v: number, k = 0.05) { const dx = tx - this.x, dy = ty - (this.y - this.h / 2), d = Math.hypot(dx, dy) || 1; this.vx += ((dx / d) * v - this.vx) * k; this.vy += ((dy / d) * v - this.vy) * k; const m = f.slide(this, this.vx, this.vy); if (m.wall) this.vx *= -0.6; if (m.ground || m.roof) this.vy *= -0.6; }
  look(f: Field) { this.face = f.p.x < this.x ? -1 : 1; }
  /** ¿Ve al ratón a menos de r píxeles, sin paredes en el medio? */
  sees(f: Field, r: number) { return Math.hypot(f.p.x - this.x, f.p.y - this.y) < r && f.grid!.clear(this.x, this.y - this.h / 2, f.p.x, f.p.y - 8); }
}
export interface Coin { x: number; y: number; vx: number; vy: number; v: number; t: number }

/** Pedidos que el cuarto le hace al modo Historia. */
export interface Host { talk(id: string, o?: Obj): void; get(what: string, o: Obj): void; rest(o: Obj): void; shop(id: string): void; train(o: Obj): void; cine(id: string, then?: () => void): void; note(s: string): void; flag(k: string): void; save(): void }
export const MUTE: Host = { talk() {}, get() {}, rest() {}, shop() {}, train() {}, cine() {}, note() {}, flag() {}, save() {} };

export class Field extends World {
  foes: Foe[] = []; objs: Obj[] = []; coins: Coin[] = []; rings: { x: number; y: number }[] = []; lights: { x: number; y: number; r: number }[] = [];
  H: number; safe = { x: 0, y: 0 }; exit: { d: 'l' | 'r' | 'u' | 'd'; x: number; y: number } | null = null; roam = true; hazT = 0; hookTo: { x: number; y: number } | null = null; chase = false; look = 0;
  shut: [number, number][] = []; use: Obj | null = null; focus: { x: number; y: number; n: number } | null = null; holdUp = false;
  constructor(public def: RoomDef, public S: Save, public host: Host = MUTE, W = def.map[0].length * T, plats: World['plats'] = [], quiet = false) {
    super(new Nobody(), { W, plats: [...plats] }, (Math.random() * 1e9) | 0, quiet); this.phase = 'fight'; this.still = [...plats];
    this.H = def.boss ? VH : def.map.length * T; if (!def.boss) this.grid = new Grid(def.map);
  }
  still: World['plats'] = [];
  flag(k: string) { return this.S.fl[k] ?? 0; }
  setFlag(k: string, v = 1) { this.S.fl[k] = v; this.host.flag(k); }

  // ---------- Consultas del cuarto ----------
  ground(x: number, y: number) { const g = this.grid; if (!g) return true; const ty = Math.floor((y + 2) / T), tx = Math.floor(x / T); return g.solid(tx, ty) || g.at(tx, ty) === '='; }
  slide(o: { x: number; y: number; hw: number; h: number }, dx: number, dy: number) {
    if (this.grid) return this.grid.move(o, dx, dy, o.hw, o.h);
    o.x += dx; o.y += dy; let wall = 0, ground = false; if (o.x < o.hw) { o.x = o.hw; wall = -1; } if (o.x > this.W - o.hw) { o.x = this.W - o.hw; wall = 1; } if (o.y >= FY) { o.y = FY; ground = true; } return { wall, ground, roof: false };
  }
  drop(x: number, y: number, n: number) { while (n > 0) { const v = n >= 25 ? 10 : n >= 10 ? 5 : 1; n -= v; this.coins.push({ x, y, vx: (Math.random() - 0.5) * 3, vy: -2 - Math.random() * 2, v, t: 0 }); } }
  hookAt(p: Player) {
    let best: { x: number; y: number } | null = null, s = 1e9;
    for (const r of this.rings) { const dx = r.x - p.x, dy = r.y - (p.y - 9), d = Math.hypot(dx, dy); if (d > 132 || d < 22 || dy > 30) continue; const q = d + (Math.abs(dx) > 10 && Math.sign(dx) !== p.face ? 90 : 0); if (q < s && this.grid?.clear(p.x, p.y - 9, r.x, r.y)) { s = q; best = r; } } return best;
  }

  // ---------- Paso ----------
  startBoss(b: Boss) { this.roam = false; this.boss = b; this.phase = 'intro'; this.pt = 0; this.time = 0; this.taken = 0; b.init(this); this.projs = []; }
  endBoss() { this.roam = true; this.boss = new Nobody(); this.phase = 'fight'; this.projs = []; this.beams = []; this.dark = this.darkTo = 0; this.wind = 0; this.frozen = 0; this.slow = 0; this.plats = this.still; }
  update(inp: Inp) {
    if (!this.roam) { super.update(inp); this.updCoins(); return; }
    this.t++; this.shake *= 0.86; if (!this.quiet) this.updParts();
    if (this.hitstop > 0) { this.hitstop--; this.p.buffer(inp); return; }
    this.pt++; const p = this.p; this.holdUp = inp.u;
    if (this.phase === 'lose') { p.update(this, inp); return; }
    this.plats = this.still.slice(); for (const o of this.objs) { o.t++; o.update(this); } this.objs = this.objs.filter(o => !o.gone);
    if (this.hazT > 0) { if (--this.hazT === 14) this.recover(); if (this.hazT > 14) return; }
    p.update(this, inp); this.look = p.ground && Math.abs(p.vx) < 0.2 && p.atkT === 0 && (inp.u || inp.d) ? this.look + (inp.d ? 1 : -1) : 0;
    for (const e of this.foes) { e.age++; e.t++; if (e.flash > 0) e.flash--; if (Math.abs(e.x - p.x) < 330 && Math.abs(e.y - p.y) < 260) e.ai(this); if (e.y > this.H + 40) e.dead = true; }
    this.updProjs(); this.updBeams(); this.clash(); this.updCoins();
    this.foes = this.foes.filter(e => { if (e.dead) this.onKill(e); return !e.dead; });
    // usar con arriba
    this.use = null; for (const o of this.objs) { o.near = over(p.body(), o.box()); if (o.near && p.ground && o.label(this)) this.use = o; }
    this.hookTo = p.ab.hook ? this.hookAt(p) : null;
    if (this.grid) {
      const g = this.grid, bad = g.bad({ x: p.x - 3, y: p.y - 12, w: 6, h: 11 });
      if (bad && !p.hook) this.hazard(); else if (p.ground && !p.on && this.hazT <= 0 && [-9, 9].every(o => g.hit(p.x + o, p.y + 2)) && !g.bad({ x: p.x - 20, y: p.y - 14, w: 40, h: 14 }) && "#".includes(g.at(Math.floor(p.x / T), Math.floor((p.y + 2) / T)))) this.safe = { x: p.x, y: p.y };
      if (p.x < -1) this.exit = { d: 'l', x: p.x, y: p.y }; else if (p.x > this.W + 1) this.exit = { d: 'r', x: p.x, y: p.y }; else if (p.y < 0) this.exit = { d: 'u', x: p.x, y: p.y }; else if (p.y > this.H + 12) this.exit = { d: 'd', x: p.x, y: p.y };
    } else { if (p.x <= 8.5 && inp.l && this.def.exits?.includes('l')) this.exit = { d: 'l', x: 0, y: p.y }; if (p.x >= this.W - 8.5 && inp.r && this.def.exits?.includes('r')) this.exit = { d: 'r', x: this.W, y: p.y }; }
    this.follow();
  }
  onKill(_e: Foe) {}
  camTo() {
    const p = this.p, q = this.focus, x = q ? q.x : p.x + p.face * 22, y = q ? q.y : p.y - 22 + (this.look > 36 ? 58 : this.look < -36 ? -58 : 0);
    return { x: clamp(x - VW / 2, 0, Math.max(0, this.W - VW)), y: clamp(y - VH / 2, 0, Math.max(0, this.H - VH)) };
  }
  follow(now = false) { const c = this.camTo(), k = now ? 1 : 0.1; if (this.focus && !now && --this.focus.n <= 0) this.focus = null; this.cam += (c.x - this.cam) * k * (now ? 1 : 0.75); this.camY += (c.y - this.camY) * (Math.abs(this.p.vy) > 4 ? 0.2 : k); }
  /** Púas, agua y demás: lastima y devuelve al último lugar firme. */
  hazard() { if (this.hazT > 0 || this.phase !== 'fight') return; const p = this.p; this.taken++; p.hurt(this, 1, p.x - p.face * 4); this.quake(6); if (p.hp <= 0) { this.fall(); return; } this.hazT = 34; p.hook = null; p.slam = 0; p.vx = p.vy = 0; }
  private recover() { const p = this.p; p.x = this.safe.x; p.y = this.safe.y; p.vx = p.vy = 0; p.hurtT = 0; p.dashT = 0; p.ground = true; p.inv = 70; this.projs = []; this.follow(true); for (const o of this.objs) o.reset(this); }
  fall() { const p = this.p; this.phase = 'lose'; this.pt = 0; this.snd('die'); this.fx(40, p.x, p.y - 8, [0xffffff, 0xd8d0e8, 0xd23b4a], 3.2, 0.03, 50); }
  hurt(n: number, fromX: number) {
    const p = this.p, hp = p.hp; super.hurt(n, fromX);
    if (p.hp < hp && this.S.worn.includes('erizo')) { this.ring(p.x, p.y - 8, 0xe8d0a0, 40); this.fx(14, p.x, p.y - 8, [0xe8d0a0, 0xffffff], 3, 0, 20); for (const e of this.foes) if (Math.hypot(e.x - p.x, e.y - p.y) < 46) e.damage(this, 2 * p.power, e.x, e.y - e.h / 2, Math.sign(e.x - p.x)); if (!this.roam) { const a = this.boss.aim(); if (Math.hypot(a.x - p.x, a.y - p.y) < 60) this.boss.damage(this, 2 * p.power, a.x, a.y); } }
  }

  /** Golpes entre el ratón, los bichos, los proyectiles y los objetos. */
  private clash() {
    const p = this.p, body = p.body(), a = p.attackBox(), dir = p.atkDir === 's' ? p.face : 0; let landed = false, soft = false;
    if (a) {
      if (!p.atkHit) for (const e of this.foes) for (const h of e.hits()) if (h.par && !p.atkHit && over(a, h)) { p.atkHit = true; this.parried(clamp(p.x + dir * 22, h.x, h.x + h.w), h.y + h.h / 2); if (p.atkDir === 'd') p.pogo(this); e.onParry(this); }
      if (p.atkT <= 5 && !p.atkHit) {
        for (const e of this.foes) { const h = e.hurt().find(q => over(a, q)); if (!h || e.dead) continue; const x = clamp(p.x + dir * 24, h.x, h.x + h.w), y = clamp(a.y + a.h / 2, h.y, h.y + h.h); const ok = e.damage(this, p.power, x, y, dir); if (ok) p.gain(e.soul); else { this.snd('clink'); this.spark(x, y, 0.5, 0x9cf4ff); } landed = true; if (!e.pogo) soft = true; }
        for (const o of this.objs) if (over(a, o.box()) && o.struck(this, false)) landed = true;
        if (this.cut(a)) landed = true;
        if (p.atkDir === 'd' && !landed && this.grid) { const q = this.grid.bad({ x: a.x + 4, y: a.y, w: a.w - 8, h: a.h - 8 }); if (q?.k === '^') { landed = true; this.snd('clink'); } }
        if (landed) { p.atkHit = true; if (p.atkDir === 'd') { if (!soft) p.pogo(this); } else if (p.atkDir === 's') p.recoil = -p.face * 1.7; else if (p.vy < 0) p.vy *= 0.4; }
      }
      for (const q of this.projs) if (q.k !== 'needle' && !q.own && !q.hit && q.delay <= 0 && (q.brk || q.ref || (q.pogo && p.atkDir === 'd')) && over(a, box(q.x, q.y, q.hw + 1, q.hh + 1))) {
        if (q.ref) this.bounce(q); else if (q.brk) { q.life = 0; this.popFx(q); } else this.snd('clink'); q.hit = !q.ref; /* devuelto: todavía tiene que pegar */ if (p.atkDir === 'd' && q.pogo) p.pogo(this);
      }
    }
    if (p.inv <= 0 && p.guard <= 0 && !p.hook && this.hazT <= 0) for (const e of this.foes) { const h = e.hits().find(q => (q.dmg ?? 1) > 0 && over(body, q)); if (h) { this.hurt(h.dmg ?? 1, h.x + h.w / 2); break; } }
    for (const q of this.projs) {
      if (q.life <= 0 || q.delay > 0) continue; const b = box(q.x, q.y, q.hw, q.hh);
      if (q.k === 'needle' || q.own) {
        for (const e of this.foes) if (!q.hit && e.hurt().some(h => over(b, h))) { q.hit = true; e.damage(this, (q.k === 'needle' ? 3 : q.pw) * p.power, q.x, q.y, Math.sign(q.vx)); if (q.own) q.life = 0; this.hitstop = 4; }
        if (q.k === 'needle') { for (const o of this.objs) if (over(b, o.box())) o.struck(this, true); this.cut(b); }
      } else if (p.inv <= 0 && p.guard <= 0 && over(body, b)) { this.hurt(q.dmg, q.x); if (q.brk) { q.life = 0; this.popFx(q); } }
    }
  }
  /** Devuelve un proyectil de vuelta por donde vino. */
  private bounce(q: Proj) { q.own = true; const v = Math.max(4.5, Math.hypot(q.vx, q.vy) * 1.5), e = this.foes.slice().sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y))[0], d = e ? Math.hypot(e.x - q.x, e.y - 8 - q.y) || 1 : 1; q.vx = e && d < 260 ? ((e.x - q.x) / d) * v : this.p.face * v; q.vy = e && d < 260 ? ((e.y - 8 - q.y) / d) * v : 0; q.g = 0; q.life = 90; q.t = 0; this.parried(q.x, q.y); }
  /** Baldosas que se rompen con la aguja: paredes flojas siempre, telarañas solo con la Brasa. */
  private cut(a: Box) {
    const g = this.grid; if (!g) return false; let hit = false;
    for (let y = Math.floor(a.y / T); y <= Math.floor((a.y + a.h) / T); y++) for (let x = Math.floor(a.x / T); x <= Math.floor((a.x + a.w) / T); x++) { const k = g.at(x, y); if (x < 0 || y < 0 || x >= g.w || y >= g.h) continue; if (k === 'B') { this.smash(x, y); return true; } if (k === 'W') { if (this.p.ab.brasa) this.smash(x, y); else if (!hit) { this.fx(3, x * T + 8, y * T + 8, [0xffffff, 0xc9c4e0], 1); this.snd('land'); } hit = true; if (this.p.ab.brasa) return true; } } return hit;
  }
  /** Rompe una baldosa y todas las iguales pegadas a ella; queda guardado. */
  smash(x: number, y: number, save = true) {
    const g = this.grid!, k = g.at(x, y), q: [number, number][] = [[x, y]]; if (!'BXW'.includes(k)) return;
    const col = k === 'W' ? [0xffffff, 0xff9040, 0xffd070] : [0xcdbfae, 0x8a7a70, 0x5a4a50]; if (save) { this.S.fl[`${this.def.id}@${x},${y}`] = 1; this.snd(k === 'W' ? 'flame' : 'boom'); this.quake(4); }
    while (q.length) { const [a, b] = q.pop()!; if (a < 0 || b < 0 || a >= g.w || b >= g.h || g.at(a, b) !== k) continue; g.set(a, b, '.'); if (save) this.fx(9, a * T + 8, b * T + 8, col, 2.4, 0.1, 40); q.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); }
  }
  onSlam(p: Player) {
    for (const e of this.foes) if (Math.abs(e.x - p.x) < 44 && Math.abs(e.y - p.y) < 26) e.damage(this, 3 * p.power, e.x, e.y - e.h / 2, Math.sign(e.x - p.x));
    const g = this.grid; if (!g) { const h = this.boss.hurt().find(q => over({ x: p.x - 34, y: p.y - 24, w: 68, h: 26 }, q)); if (h && !this.roam) this.boss.damage(this, 3 * p.power, p.x, p.y - 8); return; }
    for (const o of [-4, 4]) { const x = Math.floor((p.x + o) / T), y = Math.floor((p.y + 2) / T); if (g.at(x, y) === 'X') { this.smash(x, y); p.ground = false; } }
    for (const o of this.objs) if (over({ x: p.x - 26, y: p.y - 20, w: 52, h: 24 }, o.box())) o.struck(this, false);
  }
  /** Llegar desde abajo a una reja cerrada la abre: queda de atajo. */
  shortcut(x: number) { const g = this.grid!, k = this.def.e?.G; if (!k || g.at(Math.floor(x / T), g.h - 1) !== 'G') return false; this.S.fl[k] = 1; for (const r of g.c) for (let i = 0; i < r.length; i++) if (r[i] === 'G') r[i] = '.'; return true; }
  /** Cierra las rejas de una emboscada. */
  lock(on: boolean) { const g = this.grid!; for (const [x, y] of this.shut) { g.set(x, y, on ? 'G' : '.'); this.fx(4, x * T + 8, y * T + 8, [0xcdbfae, 0xffffff], 1.4); } this.snd('boom'); this.quake(5); }

  protected updProjs() {
    const g = this.grid; if (!g || !this.roam) { super.updProjs(); return; }
    for (const q of this.projs) {
      if (q.delay > 0) { q.delay--; continue; }
      q.t++; q.life--; q.vy += q.g; if (q.k === 'needle') { q.vx *= 0.955; q.vy *= 0.955; }
      const nx = q.x + q.vx, ny = q.y + q.vy;
      if (q.floor !== 'pass' || q.k === 'needle' || q.own) {
        if (g.hit(nx, q.y)) { if (q.floor === 'bounce') q.vx *= -0.8; else if (q.k === 'needle') { q.vx = 0; if (q.life > 8) { this.snd('clink'); this.fx(4, nx, q.y, [0xffffff, 0xffe0a0], 1.6); q.life = 8; } } else { q.life = 0; this.fx(5, q.x, q.y, [0xffffff, 0xb0a8c0], 1.3); } }
        if (g.hit(q.x, ny + Math.sign(q.vy) * q.hh)) { if (q.floor === 'bounce') { q.vy = -(q.a || Math.abs(q.vy) * 0.7); this.snd('land'); } else if (q.k === 'needle') q.vy = 0; else { q.life = 0; this.fx(5, q.x, q.y, [0xffffff, 0xb0a8c0], 1.3); } }
      }
      q.x += q.vx; q.y += q.vy; if (q.k === 'gear' || q.k === 'hairball' || q.k === 'baby') q.hit = false;
      if (q.x < -30 || q.x > this.W + 30 || q.y > this.H + 30 || q.y < -80) q.life = 0;
    }
    this.projs = this.projs.filter(q => q.life > 0);
  }
  private updCoins() {
    const p = this.p, mag = this.S.worn.includes('iman');
    for (const c of this.coins) {
      c.t++; const dx = p.x - c.x, dy = p.y - 7 - c.y, d = Math.hypot(dx, dy); if (c.t > 18 && d < (mag ? 110 : 26)) { c.vx += (dx / d) * 0.6; c.vy += (dy / d) * 0.6; c.vx *= 0.92; c.vy *= 0.92; } else c.vy += 0.2;
      const o = { x: c.x, y: c.y + 2, hw: 2, h: 4 }, vy = c.vy, m = this.slide(o, c.vx, c.vy); c.x = o.x; c.y = o.y - 2; if (m.ground) { c.vy = vy > 1 ? -vy * 0.45 : 0; c.vx *= 0.8; } if (m.wall) c.vx *= -0.6; if (m.roof) c.vy = 0;
      if (c.t > 14 && d < 13 && this.phase !== 'lose') { c.t = 1e9; this.S.btn += c.v; this.snd('coin'); this.fx(3, c.x, c.y, [0xffe9a0, 0xffffff], 1, 0, 14); }
    }
    this.coins = this.coins.filter(c => c.t < 1e6 && c.y < this.H + 30);
  }
  drawCoins(g: Ctx) { for (const c of this.coins) { const x = Math.round(c.x), y = Math.round(c.y), col = c.v >= 10 ? [0xffd070, 0xb87818] : c.v >= 5 ? [0x7ac0e8, 0x2c6a98] : [0xd8c0a8, 0x8a6a58], w = [3, 2, 1, 2][(c.t >> 3) & 3]; g.fillStyle = '#150d1e'; g.fillRect(x - w - 1, y - 3, w * 2 + 2, 6); g.fillStyle = hex(col[0]); g.fillRect(x - w, y - 2, w * 2, 4); g.fillStyle = hex(col[1]); if (w > 1) { g.fillRect(x - 1, y - 1, 1, 1); g.fillRect(x, y, 1, 1); } } }
}

/** Aplica al ratón las mejoras de la partida. */
export function dress(p: Player, s: Save) {
  const w = (k: string) => s.worn.includes(k); for (const k of Object.keys(p.ab) as (keyof Player['ab'])[]) p.ab[k] = s.ab.includes(k);
  p.maxHp = MAXHP + s.hpUp + (w('relleno') ? 1 : 0); p.hp = Math.min(p.hp, p.maxHp); p.healN = w('zurcido') ? 32 : 50; p.reach = w('largo') ? 1.28 : 1; p.soulK = w('hilandera') ? 1.5 : 1; p.cork = w('corcho'); p.dashN = w('brisa') ? 18 : 27;
  p.power = (1 + s.edge * 0.3) * (w('filoso') ? 1.25 : 1) * (w('coraje') && p.hp === 1 ? 1.6 : 1);
}
