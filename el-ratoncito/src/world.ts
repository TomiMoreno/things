import { snd } from './audio';
import type { Grid } from './grid';
import type { Inp } from './input';
import { Player } from './player';
import { Buf, clamp, hex, type Ctx } from './px';

export const VW = 384, VH = 216, FY = 184;
export interface Box { x: number; y: number; w: number; h: number }
export interface Hit extends Box { dmg?: number; par?: boolean } // par: se puede desviar con la aguja
/** Ataque de línea: avisa `warn` frames y después lastima `on` frames. */
export interface Beam { k: 'hilo' | 'garra' | 'pilar' | 'cola' | 'pua'; x1: number; y1: number; x2: number; y2: number; w: number; t: number; warn: number; on: number }
export const box = (cx: number, cy: number, hw: number, hh: number): Box => ({ x: cx - hw, y: cy - hh, w: hw * 2, h: hh * 2 });
export const over = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

export type PK = 'crumb' | 'web' | 'bubble' | 'fork' | 'feather' | 'shock' | 'drop' | 'hairball' | 'claw' | 'baby' | 'needle' | 'yarn' | 'ball' | 'gear' | 'dart' | 'ember' | 'moth' | 'blade' | 'shard' | 'nail';
export interface Proj {
  k: PK; x: number; y: number; vx: number; vy: number; g: number; hw: number; hh: number; t: number; life: number;
  dmg: number; brk: boolean; pogo: boolean; delay: number; floor: 'die' | 'bounce' | 'pass'; hit: boolean; a: number; ref: boolean; own: boolean; pw: number; // ref: devolvible; own: ya es del ratoncito
}
interface Part { x: number; y: number; vx: number; vy: number; g: number; t: number; life: number; col: number; s: number; k: 'dot' | 'ring' | 'line' }
export interface Plat { x: number; y: number; w: number; vx?: number; vy?: number } // vx, vy: lo que se movió en este paso
export interface Arena { W: number; plats: Plat[] }

export class World {
  p = new Player(); projs: Proj[] = []; beams: Beam[] = []; parts: Part[] = [];
  t = 0; hitstop = 0; shake = 0; cam = 0; phase: 'intro' | 'fight' | 'win' | 'lose' = 'intro'; pt = 0;
  time = 0; taken = 0; wind = 0; slow = 0; dark = 0; darkTo = 0; frozen = 0; parries = 0; fin = 0; // fin: pasos reales desde que cayó el jefe
  W: number; plats: Plat[]; grid: Grid | null = null; camY = 0;
  /** Argolla a la que se puede enganchar el hilo desde acá (solo en los cuartos del modo Historia). */
  hookAt(_p: Player): { x: number; y: number } | null { return null; }
  onSlam(_p: Player) {}
  constructor(public boss: Boss, arena: Arena, public seed = 1, public quiet = false) {
    this.W = arena.W; this.plats = arena.plats; this.p.x = 60;
    boss.init(this); this.cam = this.camGoal();
  }
  rnd() { let t = (this.seed = (this.seed + 0x6d2b79f5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  rr(a: number, b: number) { return a + this.rnd() * (b - a); }
  snd(n: string) { if (!this.quiet) snd(n); }

  add(k: PK, x: number, y: number, vx: number, vy: number, o: Partial<Proj> = {}) {
    const p: Proj = { k, x, y, vx, vy, g: 0, hw: 4, hh: 4, t: 0, life: 300, dmg: 1, brk: true, pogo: true, delay: 0, floor: 'die', hit: false, a: 0, ref: false, own: false, pw: 4, ...o };
    this.projs.push(p); return p;
  }
  beam(k: Beam['k'], x1: number, y1: number, x2: number, y2: number, warn: number, on: number, w = 4) { this.beams.push({ k, x1, y1, x2, y2, w, t: 0, warn, on }); }
  parried(x: number, y: number) {
    const p = this.p; this.parries++; p.guard = 18; p.recoil = p.atkDir === 's' ? -p.face * 1.6 : 0; p.gain(11); this.hitstop = 7; this.quake(3); this.snd('parry');
    this.ring(x, y, 0x9cf4ff, 26); this.fx(12, x, y, [0xffffff, 0x9cf4ff, 0xffe9a0], 3, 0.04, 22); this.spark(x, y, 0.8, 0x9cf4ff); this.spark(x, y, -0.8);
  }
  /** Devuelve un proyectil hacia el jefe. */
  reflect(q: Proj, v = 6) {
    const t = this.boss.aim(), d = Math.hypot(t.x - q.x, t.y - q.y) || 1; q.own = true; q.vx = ((t.x - q.x) / d) * v; q.vy = ((t.y - q.y) / d) * v; q.g = 0; q.floor = 'pass'; q.life = 120; q.t = 0;
    this.parried(q.x, q.y);
  }
  shocks(x: number, v = 2.8, hh = 7) {
    for (const s of [-1, 1]) this.add('shock', x + s * 10, FY - hh, s * v, 0, { hw: 6, hh, brk: false, pogo: false, floor: 'pass', life: 110 });
  }
  fx(n: number, x: number, y: number, cols: number[], sp = 2, g = 0.08, life = 26) {
    if (this.quiet) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28, v = Math.random() * sp;
      this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * 0.2, g, t: 0, life: life * (0.5 + Math.random() * 0.7), col: cols[(Math.random() * cols.length) | 0], s: Math.random() < 0.35 ? 2 : 1, k: 'dot' });
    }
  }
  ring(x: number, y: number, col: number, r = 16) { if (!this.quiet) this.parts.push({ x, y, vx: r, vy: 0, g: 0, t: 0, life: 14, col, s: 1, k: 'ring' }); }
  spark(x: number, y: number, ang: number, col = 0xffffff) { if (!this.quiet) this.parts.push({ x, y, vx: Math.cos(ang) * 16, vy: Math.sin(ang) * 16, g: 0, t: 0, life: 8, col, s: 1, k: 'line' }); }
  dust(x: number, y = FY, n = 6) { this.fx(n, x, y - 2, [0xcdbfae, 0x9a8a80, 0x6f6068], 1.3, -0.01, 24); }
  quake(n: number) { this.shake = Math.max(this.shake, n); }

  camGoal() { return clamp(this.p.x * 0.72 + this.boss.x * 0.28 - VW / 2, 0, this.W - VW); }

  update(inp: Inp) {
    this.t++; this.shake *= 0.86; if (this.phase === 'win' && ++this.fin === 12) this.snd('gong');
    if (!this.quiet) this.updParts();
    if (this.hitstop > 0) { this.hitstop--; this.p.buffer(inp); return; }
    if (this.slow > 0 && this.slow-- % 3) return;
    this.pt++; this.wind *= 0.94; this.dark += (this.darkTo - this.dark) * 0.06;
    if (this.phase === 'fight') this.time++;
    if (this.phase === 'intro' && this.pt > this.boss.introT) { this.phase = 'fight'; this.boss.start(this); }
    this.p.update(this, inp);
    this.boss.step(this);
    this.updProjs(); this.updBeams();
    if (this.phase === 'fight') this.collide();
    this.cam += (this.camGoal() - this.cam) * 0.09;
  }

  protected collide() {
    const p = this.p, body = p.body(), a = p.attackBox();
    if (a && !p.atkHit) for (const h of this.boss.hits()) if (h.par && over(a, h)) { p.atkHit = true; this.parried(clamp(p.x + (p.atkDir === 's' ? p.face * 22 : 0), h.x, h.x + h.w), h.y + h.h / 2); if (p.atkDir === 'd') p.pogo(this); this.boss.onParry(this); break; }
    if (p.inv <= 0 && p.guard <= 0) for (const h of this.boss.hits()) if (over(body, h)) { this.hurt(h.dmg ?? 1, h.x + h.w / 2); break; }
    // Golpe de la aguja
    if (a) {
      let landed = false;
      for (const h of this.boss.hurt()) if (!p.atkHit && over(a, h)) {
        const hx = clamp(p.x + (p.atkDir === 's' ? p.face * 24 : 0), h.x, h.x + h.w), hy = clamp(a.y + a.h / 2, h.y, h.y + h.h);
        p.atkHit = landed = true; this.boss.damage(this, p.power, hx, hy); p.gain(11); break;
      }
      for (const q of this.projs) if (q.k !== 'needle' && !q.own && !q.hit && q.delay <= 0 && (q.brk || q.ref || (q.pogo && p.atkDir === 'd')) && over(a, box(q.x, q.y, q.hw + 1, q.hh + 1))) {
        if (q.ref) { this.reflect(q); this.boss.onReflect(this, q); }
        else if (q.brk) { q.life = 0; this.popFx(q); } else this.snd('clink');
        q.hit = true; if (p.atkDir === 'd' && q.pogo) landed = true; if (q.k === 'baby') p.gain(6);
      }
      if (landed) {
        if (p.atkDir === 'd') p.pogo(this);
        else if (p.atkDir === 's') p.recoil = -p.face * 1.7;
        else if (p.vy < 0) p.vy *= 0.4;
      }
    }
    for (const q of this.projs) {
      if (q.life <= 0 || q.delay > 0) continue;
      const b = box(q.x, q.y, q.hw, q.hh);
      if (q.k === 'needle') {
        if (!q.hit) for (const h of this.boss.hurt()) if (over(b, h)) { q.hit = true; this.boss.damage(this, 3 * p.power, clamp(q.x, h.x, h.x + h.w), clamp(q.y, h.y, h.y + h.h)); this.hitstop = 5; break; }
        for (const o of this.projs) if (o !== q && o.brk && o.life > 0 && o.delay <= 0 && over(b, box(o.x, o.y, o.hw, o.hh))) { o.life = 0; this.popFx(o); }
      } else if (q.own) { if (q.k !== 'ball') for (const h of this.boss.hurt()) if (over(b, h)) { q.life = 0; this.popFx(q); this.boss.damage(this, q.pw * p.power, clamp(q.x, h.x, h.x + h.w), clamp(q.y, h.y, h.y + h.h)); break; }
      } else if (p.inv <= 0 && p.guard <= 0 && over(body, b)) { this.hurt(q.dmg, q.x); if (q.brk) { q.life = 0; this.popFx(q); } }
    }
  }
  protected updBeams() {
    const p = this.p;
    for (const b of this.beams) {
      b.t++; if (b.t === b.warn) { this.snd(b.k === 'pilar' ? 'flame' : b.k === 'cola' || b.k === 'pua' ? 'boom' : 'slash'); if (b.k === 'cola') this.quake(4); }
      if (this.phase !== 'fight' || b.t < b.warn || b.t >= b.warn + b.on || p.inv > 0 || p.guard > 0) continue;
      const X = p.x, Y = p.y - 7, vx = b.x2 - b.x1, vy = b.y2 - b.y1, u = clamp(((X - b.x1) * vx + (Y - b.y1) * vy) / (vx * vx + vy * vy || 1), 0, 1);
      if (Math.hypot(X - b.x1 - vx * u, Y - b.y1 - vy * u) < b.w + 5) this.hurt(1, b.x1 + vx * u);
    }
    this.beams = this.beams.filter(b => b.t < b.warn + b.on + 8);
  }
  popFx(q: Proj) {
    const c: Partial<Record<PK, number[]>> = { web: [0xffffff, 0xc9c4e0], bubble: [0xb8f28a, 0x6fbf5a], feather: [0xe8d8b8, 0xa07850], crumb: [0xe0b070, 0xa87040], baby: [0x6b4a80, 0xe05050], hairball: [0x7a5f95, 0x4f3a6b] };
    this.snd('pop'); this.fx(8, q.x, q.y, c[q.k] ?? [0xffffff], 1.8);
  }
  hurt(n: number, fromX: number) {
    const p = this.p; if (p.inv > 0 || p.guard > 0 || this.phase !== 'fight') return;
    this.taken++; p.hurt(this, n, fromX); this.hitstop = 9; this.quake(6);
    if (p.hp <= 0) { this.phase = 'lose'; this.pt = 0; this.snd('die'); this.fx(40, p.x, p.y - 8, [0xffffff, 0xd8d0e8, 0xd23b4a], 3.2, 0.03, 50); }
  }
  bossDie() {
    this.phase = 'win'; this.pt = 0; this.fin = 0; this.snd('slash'); this.projs = []; this.beams = []; this.darkTo = 0; this.frozen = 0; this.slow = 50; this.hitstop = 14; this.quake(9); this.snd('roar'); this.snd('boom');
  }

  protected updProjs() {
    const p = this.p;
    if (this.frozen > 0) this.frozen--;
    for (const q of this.projs) {
      if (q.delay > 0) { q.delay--; continue; }
      if (this.frozen > 0 && !q.own && q.k !== 'needle') continue;
      q.t++; q.life--; q.vy += q.g; q.x += q.vx; q.y += q.vy;
      if (q.k === 'bubble' && !q.own) { const dx = p.x - q.x, dy = p.y - 9 - q.y, d = Math.hypot(dx, dy) || 1; q.vx = clamp(q.vx + (dx / d) * 0.025, -1.15, 1.15); q.vy = clamp(q.vy + (dy / d) * 0.025, -0.9, 0.9); }
      if (q.k === 'blade' && !q.own) q.vx += q.a;
      if (q.k === 'fork') { q.vx += q.a; if (q.t % 9 === 0) this.snd('slash'); }
      if (q.k === 'baby') {
        if (q.y >= FY - q.hh) { q.y = FY - q.hh; q.vy = 0; q.g = 0.22; q.vx += Math.sign(p.x - q.x) * 0.05; q.vx = clamp(q.vx, -0.95, 0.95); if (q.t % 70 === 0) q.vy = -3; }
        q.hit = false;
      }
      if (q.k === 'moth' && !q.own) q.y += Math.sin(q.t * 0.12) * 0.9;
      if (q.k === 'needle') { q.vx *= 0.955; q.vy *= 0.955; }
      if (q.k !== 'baby' && q.floor !== 'pass' && q.y > FY - q.hh) {
        if (q.floor === 'bounce') { q.y = FY - q.hh; q.vy = -q.a; this.dust(q.x, FY, 3); this.snd('land'); }
        else { q.life = 0; this.fx(6, q.x, FY - 2, [0xffffff, 0xb0a8c0], 1.3); if (q.k === 'drop' || q.k === 'yarn') this.snd('pop'); if (q.k === 'ember' && q.a) this.beam('pilar', q.x, FY, q.x, FY - 26, 1, 34, 3); }
      }
      if (q.k === 'shock' && !this.quiet && q.t % 3 === 0) this.dust(q.x, FY, 1);
      if (q.k === 'gear') { q.hit = false; if (((q.x < 10 && q.vx < 0) || (q.x > this.W - 10 && q.vx > 0)) && q.a-- > 0) { q.vx *= -1; this.snd('clink'); } }
      if (q.k === 'hairball') { q.hit = false; if ((q.x < 12 && q.vx < 0) || (q.x > this.W - 12 && q.vx > 0)) q.vx *= -1; }
      else if (q.k === 'baby') q.x = clamp(q.x, 10, this.W - 10);
      else if (q.k !== 'fork' && q.k !== 'blade' && (q.x < -20 || q.x > this.W + 20 || q.y < -60)) q.life = 0;
    }
    this.projs = this.projs.filter(q => q.life > 0);
  }
  protected updParts() { for (const q of this.parts) { q.t++; if (q.k === 'dot') { q.vy += q.g; q.x += q.vx; q.y += q.vy; q.vx *= 0.97; if (q.g > 0 && (this.grid ? this.grid.hit(q.x, q.y + 1) : q.y > FY - 1)) { if (this.grid) { q.y -= q.vy; q.vx *= 0.6; } else q.y = FY - 1; q.vy *= -0.4; } } } this.parts = this.parts.filter(q => q.t < q.life); }

  drawBeams(g: Ctx) { for (const b of this.beams) drawBeam(g, b); }
  drawProjs(g: Ctx) { for (const q of this.projs) drawProj(g, q, this); }
  drawParts(g: Ctx) {
    for (const q of this.parts) {
      const k = q.t / q.life; g.fillStyle = hex(q.col);
      if (q.k === 'dot') { const s = k > 0.6 ? 1 : q.s; g.fillRect(Math.round(q.x), Math.round(q.y), s, s); }
      else if (q.k === 'ring') { const r = q.vx * (1 - (1 - k) ** 2); for (let i = 0; i < 40; i++) if (Math.random() > k * 0.8) g.fillRect(Math.round(q.x + Math.cos(i * 0.157) * r), Math.round(q.y + Math.sin(i * 0.157) * r), k < 0.4 ? 2 : 1, 1); }
      else for (let i = -8; i <= 8; i++) { const u = (i / 8) * (0.4 + k), th = Math.abs(i) < 4 ? 2 : 1; if (Math.abs(i / 8) >= k * 0.8) g.fillRect(Math.round(q.x + q.vx * u), Math.round(q.y + q.vy * u), th, th); }
    }
  }
}

function drawBeam(g: Ctx, b: Beam) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b.x2 - b.x1), Math.abs(b.y2 - b.y1)))), on = b.t >= b.warn, k = on ? Math.min(1, (b.t - b.warn + 1) / 4) * Math.min(1, (b.warn + b.on + 8 - b.t) / 8) : 0;
  const dot = (u: number, o: number, w: number, c: string) => { const f = Math.abs(b.x2 - b.x1) > Math.abs(b.y2 - b.y1), x = b.x1 + (b.x2 - b.x1) * u, y = b.y1 + (b.y2 - b.y1) * u; g.fillStyle = c; if (f) g.fillRect(Math.round(x), Math.round(y + o - w / 2), 1, w); else g.fillRect(Math.round(x + o - w / 2), Math.round(y), w, 1); };
  if (b.k === 'pilar' || b.k === 'cola' || b.k === 'pua') {
    const x = Math.round(b.x1), h = Math.abs(b.y2 - b.y1), fire = b.k === 'pilar';
    if (!on) { if (b.warn < 5) return; const u = b.t / b.warn; g.fillStyle = (b.t >> 2) & 1 ? (fire ? '#ffb050' : '#fff0c0') : '#c84840'; const w = Math.round((b.w + 2) * u); g.fillRect(x - w, FY - 1, w * 2 + 1, 2); if (!fire) { for (let i = -w; i <= w; i++) g.fillRect(x + i, FY - 1 - Math.round((1 - (i / (w + 1)) ** 2) * 5 * u), 1, 3); } else for (let i = 0; i < 3; i++) g.fillRect(x + (((b.t * 7 + i * 5) % (w * 2 + 1)) - w), FY - 4 - ((b.t * 2 + i * 9) % 14), 1, 2); return; }
    const H = Math.round(h * k);
    for (let j = 0; j < H; j++) { const u = j / Math.max(1, H);
      if (fire) { const w = (b.w + 3) * (1 - u * 0.75) + Math.sin(j * 0.35 - b.t * 0.9) * 1.6; for (const [m, c] of [[1, '#c8381c'], [0.68, '#ff8a28'], [0.36, '#ffe88a']] as const) { const W = Math.max(1, Math.round(w * m)); g.fillStyle = c; g.fillRect(x - W + Math.round(Math.sin(j * 0.2 - b.t * 0.6) * u * 3), FY - j, W * 2, 1); } }
      else if (b.k === 'cola') { const w = 8 - u * 2.5, o = Math.round(Math.sin(j * 0.07 + b.t * 0.12) * 5 * u); g.fillStyle = '#0d0716'; g.fillRect(x - w - 1 + o, FY - j, w * 2 + 2, 1); g.fillStyle = u > 0.82 ? '#e4dcea' : Math.floor(j / 7) % 3 === 0 ? '#241a38' : '#614a84'; g.fillRect(x - w + o, FY - j, w * 2, 1); g.fillStyle = u > 0.82 ? '#ffffff' : '#8c70b0'; g.fillRect(x - w + o, FY - j, 4, 1); }
      else { const w = Math.max(1, Math.round((b.w + 1) * (1 - u))); g.fillStyle = '#e8f0ff'; g.fillRect(x - w, FY - j, w, 1); g.fillStyle = '#8f7fc0'; g.fillRect(x, FY - j, w, 1); } }
    return;
  }
  if (!on) { const u = b.t / b.warn; for (let i = 0; i <= n * Math.min(1, u * 2.5); i++) if (b.k === 'garra' || (i + b.t) % 6 < 4) dot(i / n, 0, 1, u > 0.7 && (b.t >> 1) & 1 ? '#ffffff' : b.k === 'garra' ? '#ff6a78' : '#c9c4e0'); return; }
  for (let i = 0; i <= n; i++) { const u = i / n, w = b.k === 'garra' ? Math.max(1, Math.round((b.w * 2 + 3) * Math.sin(u * Math.PI) * k)) : Math.max(1, Math.round(5 * k)), o = b.k === 'hilo' ? Math.sin(i * 0.5 + b.t * 2) * 1.5 * k : 0; dot(u, o, w + 2, b.k === 'garra' ? '#a02848' : '#8f8ab0'); dot(u, o, w, '#ffffff'); }
}
/** Destello celeste: "esto se puede desviar". */
export function glint(g: Ctx, x: number, y: number, t: number) {
  const r = 3 + Math.round(Math.abs(Math.sin(t * 0.22)) * 4); x = Math.round(x); y = Math.round(y); g.fillStyle = '#9cf4ff'; g.fillRect(x - r, y, r * 2 + 1, 1); g.fillRect(x, y - r, 1, r * 2 + 1); g.fillStyle = '#ffffff'; g.fillRect(x - 1, y - 1, 3, 3);
}
const pb = new Map<string, Buf>();
const OUT = 0x150d1e;
function sprite(key: string, w: number, h: number, f: (b: Buf) => void) { // sprite cacheado, centrado
  let b = pb.get(key); if (!b) { b = new Buf(w, h, w >> 1, h >> 1); f(b); b.bake(); pb.set(key, b); } return b;
}
function put(g: Ctx, b: Buf, x: number, y: number, flip = false) {
  x = Math.round(x); y = Math.round(y);
  if (flip) { g.save(); g.translate(x, y); g.scale(-1, 1); g.drawImage(b.cv, -b.ox, -b.oy); g.restore(); } else g.drawImage(b.cv, x - b.ox, y - b.oy);
}
const q8 = (a: number, n = 16) => ((Math.round((a / (Math.PI * 2)) * n) % n) + n) % n;
function drawProj(g: Ctx, q: Proj, w: World) {
  drawShape(g, q, w); if (q.ref && !q.own && q.delay <= 0) glint(g, q.x + q.hw * 0.5, q.y - q.hh * 0.7, w.t);
}
function drawShape(g: Ctx, q: Proj, w: World) {
  if (q.delay > 0) { // aviso de caída
    if (q.k === 'dart') { const a = Math.atan2(q.vy, q.vx); g.fillStyle = q.delay < 14 && q.delay & 2 ? '#ffffff' : '#7ac8ff'; for (let i = 12; i < 230; i += 5) g.fillRect(Math.round(q.x + Math.cos(a) * i), Math.round(q.y + Math.sin(a) * i), 1, 1); dart(g, q); return; }
    if (q.k === 'drop' || q.k === 'yarn' || q.k === 'crumb' || q.k === 'feather') {
      g.fillStyle = q.t || (q.delay >> 2) & 1 ? '#fff3c4' : '#8c7a9a';
      for (let i = 0; i < 4; i++) g.fillRect(Math.round(q.x), 10 + ((q.delay * 3 + i * 47) % (FY - 14)), 1, 5);
      g.fillRect(Math.round(q.x) - 5, FY - 1, 11, 1); g.fillRect(Math.round(q.x) - 3, FY - 2, 7, 1);
    }
    return;
  }
  const r = q8(q.t * 0.25), ang = q8(Math.atan2(q.vy, q.vx));
  switch (q.k) {
    case 'crumb': return put(g, sprite('crumb' + (r & 7), 14, 14, b => { b.at(0, 0, (r & 7) * 0.8); b.ell(0, 0, 4.5, 3.6, [0x7a4a28, 0xa87040, 0xd8a058, 0xf0cc88]); b.px(1, 0, 0x7a4a28); b.px(-2, 1, 0x7a4a28); b.outline(OUT); }), q.x, q.y);
    case 'web': return put(g, sprite('web' + r, 16, 16, b => { b.at(0, 0, r * 0.39); b.ell(0, 0, 5, 5, [0x8f8ab0, 0xc9c4e0, 0xffffff]); b.line(-4, 0, 4, 0, 0x8f8ab0); b.line(0, -4, 0, 4, 0x8f8ab0); b.outline(OUT); }), q.x, q.y);
    case 'bubble': { const s = 1 + Math.sin(q.t * 0.15) * 0.12; return put(g, sprite('bub' + s.toFixed(1), 20, 20, b => { b.ell(0, 0, 6.5 * s, 6.5 / s, [0x2f7a44, 0x56b050, 0x9be070]); b.ell(0.5, 0.8, 4.4, 4.2, 0x3f9048); b.px(-3, -3, 0xffffff); b.px(-2, -4, 0xffffff); b.px(-3, -2, 0xe8ffd8); b.outline(0x12301f); }), q.x, q.y); }
    case 'fork': { const a = q8(q.t * 0.55); return put(g, sprite('fork' + a, 44, 44, b => { b.at(0, 0, a * 0.3927); fork(b, -17, 0); b.outline(OUT); }), q.x, q.y); }
    case 'feather': return put(g, sprite('fe' + ang, 24, 24, b => { b.at(0, 0, ang * 0.3927); b.ell(0, 0, 8, 2.6, [0x6a4630, 0xa07850, 0xe8d8b8]); b.line(-9, 0, 7, 0, 0xfff4dc); b.outline(OUT); }), q.x, q.y);
    case 'shock': { g.fillStyle = '#fff4dc'; const s = Math.sign(q.vx), h = Math.round(q.hh * 2 * Math.min(1, q.t / 6)); for (let i = 0; i < 9; i++) { const hh = Math.round(h * (1 - i / 9) * (0.75 + 0.25 * Math.sin(q.t + i * 2))); g.fillStyle = i < 2 ? '#fff4dc' : i < 5 ? '#d8b8a0' : '#8c6a78'; g.fillRect(Math.round(q.x + s * (4 - i * 1.6)), FY - hh, 2, hh); } return; }
    case 'drop': return put(g, sprite('drop', 12, 20, b => { b.poly([[0, -8], [4, 2], [-4, 2]], [0x4a90c8, 0x9ad8f0]); b.ell(0, 3, 4.2, 4, [0x2f6fae, 0x5fb0e0, 0xc8f0ff]); b.outline(OUT); }), q.x, q.y);
    case 'yarn': case 'hairball': { const c = q.k === 'yarn' ? [0x7a1f3a, 0xc23b52, 0xf0707a] : [0x33234a, 0x5b4478, 0x9478b0], big = q.k === 'yarn' ? 7 : 8; return put(g, sprite(q.k + r, 22, 22, b => { b.ell(0, 0, big, big, c); b.at(0, 0, r * 0.39); for (let i = -2; i <= 2; i++) b.curve([[-5, i * 2.4], [0, i * 2.4 + 1.5], [5, i * 2.4]], 0.6, 0.6, c[0]); b.outline(OUT); }), q.x, q.y); }
    case 'ball': { const R = q.hw + 1, a = q8(q.x * 0.08, 16), c = q.ref || q.own ? [0x1c5a78, 0x38a8c8, 0xa8f0f4] : [0x7a1f3a, 0xc23b52, 0xf0707a]; const b = sprite('ball' + R + a + c[0], 48, 48, b => { b.ell(0, 0, R, R, c); b.at(0, 0, a * 0.3927); for (let i = -2; i <= 2; i++) { const e = Math.sqrt(1 - (i / 2.8) ** 2) * R; b.curve([[-e, i * R * 0.32], [0, i * R * 0.32 + R * 0.24], [e, i * R * 0.32]], 0.7, 0.7, c[0]); } for (let i = -1; i <= 1; i++) b.curve([[i * R * 0.4, -R * 0.8], [i * R * 0.4 + 2, 0], [i * R * 0.4, R * 0.8]], 0.6, 0.6, c[2]); b.outline(OUT); }); g.fillStyle = hex(c[1]); for (let i = 1; i < 14; i++) g.fillRect(Math.round(q.x - q.vx * i * 0.9), Math.round(q.y + R * 0.5 - q.vy * i * 0.9 + Math.sin(i + q.t * 0.3) * 2), 2, 1); return put(g, b, q.x, q.y); }
    case 'gear': return put(g, sprite('gear' + r, 30, 30, b => { b.at(0, 0, r * 0.3927); for (let i = 0; i < 8; i++) { const a = i * 0.785; b.cap(Math.cos(a) * 6, Math.sin(a) * 6, Math.cos(a) * 10, Math.sin(a) * 10, 2, 1.6, [0x7a5420, 0xc89038]); } b.ell(0, 0, 8, 8, [0x7a5420, 0xc89038, 0xffd878]); b.ell(0, 0, 4, 4, 0x7a5420); b.ell(0, 0, 2, 2, 0x2a1a14); b.outline(OUT); }), q.x, q.y);
    case 'dart': return dart(g, q);
    case 'nail': return put(g, sprite('nl' + ang, 44, 44, b => { b.at(0, 0, ang * 0.3927); needle(b, -14, 0, 14, 0); b.px(-15, 0, 0x4a60a8); b.outline(0x0c1030); }), q.x, q.y);
    case 'shard': return put(g, sprite('sh' + r, 16, 16, b => { b.at(0, 0, r * 0.3927); b.poly([[-5, 3], [0, -6], [5, 2], [1, 5]], [0x4a80b8, 0x9cd8f4, 0xffffff]); b.outline(0x0c1030); }), q.x, q.y);
    case 'ember': return put(g, sprite('em' + (q.t & 4), 18, 18, b => { const f = q.t & 4 ? 1 : 0; b.ell(0, 1, 4.6, 5 + f, [0xa82418, 0xe8501c]); b.ell(0, 1.6, 3, 3.4, [0xff8a28, 0xffb848]); b.ell(0, 2, 1.5, 1.8, 0xfff4b0); b.outline(0x3a0c18); }), q.x, q.y);
    case 'moth': { const f = (q.t >> 2) & 1, cy = q.ref || q.own; return put(g, sprite('mo' + f + cy, 26, 22, b => { const c = cy ? [0x1c5a88, 0x48b8e0, 0xc8f8ff] : [0xa82418, 0xf06820, 0xffd060]; for (const s of [-1, 1]) { b.ell(s * 5, f ? -4 : 2, 5, 3.6, c, s * (f ? -0.6 : 0.6)); } b.ell(0, 0, 4.4, 2.6, cy ? 0xe8ffff : 0xffe8a0); b.px(4, -1, 0x2a0c18); b.outline(cy ? 0x0c2038 : 0x3a0c18); }), q.x, q.y, q.vx < 0); }
    case 'blade': return put(g, sprite('bl' + (q.t % 8 >> 1), 40, 40, b => { b.at(0, 0, (q.t % 8 >> 1) * 0.785); for (const s of [0, 2.094, 4.189]) { const c = Math.cos(s), n = Math.sin(s); b.poly([[c * 3 - n * 3, n * 3 + c * 3], [c * 14 + n * 2, n * 14 - c * 2], [c * 4 + n * 4, n * 4 - c * 4]], [0x8f9cc0, 0xe8f0ff]); } b.ell(0, 0, 4, 4, [0x7a1f3a, 0xe0485a]); b.outline(OUT); }), q.x, q.y);
    case 'claw': return put(g, sprite('claw' + (q.t % 6 < 3), 26, 40, b => { for (let k = 0; k < 3; k++) for (let i = -16; i <= 16; i++) { const e = 1 - (i / 17) ** 2, x = e * 8 - k * 6; for (let j = 0; j < Math.ceil(e * 3); j++) b.px(x - j + (q.t % 6 < 3 ? 0 : 1), i, k === 0 ? 0xffffff : k === 1 ? 0xf0b0d0 : 0xa05a90); } }), q.x, q.y, q.vx < 0);
    case 'baby': return put(g, sprite('baby' + ((q.t >> 2) & 1), 22, 16, b => { const f = (q.t >> 2) & 1; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.curve([[s * 2, 0], [s * (4 + i), -3 - (f ^ (i & 1))], [s * (6 + i * 1.3), 5]], 0.6, 0.6, 0x4a3158); b.ell(0, 0, 4.6, 4, [0x33203f, 0x5a3c6e, 0x8a6aa0]); b.px(-1, 1, 0xff5a5a); b.px(2, 1, 0xff5a5a); b.outline(OUT); }), q.x, q.y);
    case 'needle': {
      const p = w.p; g.fillStyle = '#e24a58'; const n = 22;
      for (let i = 0; i < n; i++) { const u = i / n; g.fillRect(Math.round(p.x + (q.x - p.x) * u), Math.round(p.y - 9 + (q.y - p.y + 9) * u + Math.sin(u * 9 + q.t * 0.6) * 4 * (1 - u) * Math.min(1, q.t / 12)), 2, 1); }
      return put(g, sprite('nd' + ang, 44, 44, b => { b.at(0, 0, ang * 0.3927); needle(b, -16, 0, 16, 0); b.outline(OUT); }), q.x, q.y);
    }
  }
}
function dart(g: Ctx, q: Proj) { const a = q8(Math.atan2(q.vy, q.vx), 32); put(g, sprite('da' + a, 30, 30, b => { b.at(0, 0, (a / 32) * Math.PI * 2); b.poly([[11, 0], [2, -3], [2, 3]], [0xb88020, 0xffd878]); b.line(-10, 0, 3, 0, 0xffd878); b.ell(-9, 0, 2.4, 2.4, [0x7a5420, 0xc89038]); b.outline(OUT); }), q.x, q.y); }
export function needle(b: Buf, x1: number, y1: number, x2: number, y2: number) {
  b.line(x1, y1, x2, y2, 0xe8f0ff); const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
  b.line(x1 - uy, y1 + ux, x1 + dx * 0.72 - uy, y1 + dy * 0.72 + ux, 0x8fa3c8); b.px(x1 + ux * 2, y1 + uy * 2, 0x2a2440); b.px(x1 + ux * 3, y1 + uy * 3, 0x2a2440);
}
export function fork(b: Buf, x: number, y: number) {
  b.cap(x, y, x + 24, y, 1.4, 1, [0x7a86a8, 0xb8c4dc, 0xf4f8ff]);
  b.cap(x + 24, y - 3, x + 24, y + 3, 1, 1, 0xb8c4dc);
  for (const d of [-4, 0, 4]) b.line(x + 24, y + d, x + 34, y + d, d ? 0xd8e0f0 : 0xf4f8ff);
}

export abstract class Boss {
  x = 340; y = FY; vx = 0; vy = 0; face = -1; hp = 1; maxHp = 1; state = 'intro'; t = 0; flash = 0; age = 0;
  stunAcc = 0; stunAt = 14; last = ''; stage = 1; introT = 130; harmless = false;
  /** Umbrales de vida que disparan una nueva fase, y estados en los que puede entrar. */
  phases: number[] = []; pend = false; calm = ['idle']; changeT = 64;
  abstract hurt(): Box[];
  abstract hits(): Hit[];
  abstract ai(w: World): void;
  abstract draw(g: Ctx, w: World): void;
  init(_w: World) {}
  start(_w: World) { this.set('idle'); }
  onParry(w: World) { this.punish(w, 3); }
  onReflect(_w: World, _q: Proj) {}
  onChange(_w: World) {}
  aim() { const h = this.hurt()[0]; return h ? { x: h.x + h.w / 2, y: h.y + h.h / 2 } : { x: this.x, y: this.y - 16 }; }
  /** Suma aturdimiento sin quitar vida. */
  punish(w: World, n: number) { this.stunAcc += n; if (this.stunAcc >= this.stunAt && this.canStun()) this.stagger(w); }
  stagger(w: World) { const a = this.aim(); this.stunAcc = 0; this.set('stun'); w.snd('boom'); w.quake(5); w.ring(a.x, a.y, 0xfff0c0, 34); this.onStun(w); }
  set(s: string) { this.state = s; this.t = 0; }
  setHp(n: number) { this.hp = this.maxHp = n; }
  /** Colores de lo que se le desprende al lastimarse: astillas, plumas, pelusa. */
  bits: number[] = [0xffffff, 0xd8c8b0];
  /** Cuánto se le nota el daño, de 0 a 4. Los escalones caen sobre los cambios de fase y a mitad de camino entre ellos. */
  get wear() {
    const [a = 0.5, b, c] = this.phases, r = this.ratio, T = b === undefined ? [(1 + a) / 2, a, a * 0.6, a * 0.3] : c === undefined ? [(1 + a) / 2, a, (a + b) / 2, b] : [(1 + a) / 2, a, b, (b + c) / 2];
    let n = 0; while (n < 4 && r <= T[n]) n++; return n;
  }
  damage(w: World, n: number, x: number, y: number) {
    const was = this.wear; this.hp -= n; this.flash = 6; this.stunAcc += n; w.hitstop = 3; w.snd('hit');
    if (this.wear > was) { w.fx(22 + this.wear * 7, x, y, this.bits, 3.4, 0.13, 62); w.ring(x, y, this.bits[0], 26); w.snd('rip'); w.quake(4); }
    w.fx(7, x, y, [0xffffff, 0xffe0a0, 0xe8a060], 2.4); w.spark(x, y, w.p.atkDir === 's' ? 0.4 * (w.t % 2 ? 1 : -1) : 1.57 + 0.4 * (w.t % 2 ? 1 : -1));
    if (this.hp <= 0) { this.hp = 0; this.set('dead'); w.bossDie(); return; }
    if (this.ratio <= (this.phases[this.stage - 1] ?? -1)) this.pend = true;
    if (this.stunAcc >= this.stunAt && this.canStun()) this.stagger(w);
  }
  canStun() { return this.state !== 'stun' && this.state !== 'change'; }
  onStun(_w: World) {}
  step(w: World) {
    this.age++; this.t++; if (this.flash > 0) this.flash--;
    if (this.state === 'intro') { this.intro(w); return; }
    if (this.state === 'dead') { this.vx *= 0.9; if (this.y < FY && this.falls()) { this.vy += 0.2; this.y = Math.min(FY, this.y + this.vy); } if (w.pt % 7 === 0 && w.pt < 110) { const b = this.hurt()[0] ?? box(this.x, this.y - 20, 20, 20); w.fx(12, b.x + Math.random() * b.w, b.y + Math.random() * b.h, [0xffffff, 0xffd890, 0xe86a50], 2.6, 0.02, 34); w.snd('hit'); w.quake(2.5); } if (w.pt === 110) { w.snd('boom'); w.ring(this.x, this.y - 20, 0xffffff, 70); w.fx(60, this.x, this.y - 20, [0xffffff, 0xffe0a0, 0xd8c8f0], 4, 0.02, 60); w.quake(8); } return; }
    if (this.pend && this.calm.includes(this.state)) { this.pend = false; this.stage++; this.stunAcc = 0; this.set('change'); this.onChange(w); }
    if (this.state === 'change') { this.harmless = true; if (this.t === 12) { w.snd('roar'); w.quake(8); w.ring(this.aim().x, this.aim().y, 0xffb0a0, 60); } this.changing(w); if (this.t > this.changeT) { this.harmless = false; this.set(this.calm[0]); } return; }
    if (!w.quiet && this.hurt().length && this.age % [1e9, 1e9, 64, 36, 20][this.wear] === 0) { const a = this.aim(); w.fx(1 + (this.wear > 3 ? 1 : 0), a.x + Math.sin(this.age) * 10, a.y - 4, this.bits, 0.9, 0.035, 54); } // se le van cayendo pedacitos
    this.ai(w);
  }
  changing(_w: World) {}
  intro(w: World) { if (this.t === 50) { w.snd('roar'); w.quake(5); } }
  falls() { return true; }
  /** Elige el próximo ataque sin repetir el anterior. */
  pick(w: World, o: Record<string, number>) {
    let tot = 0; for (const k in o) if (k !== this.last) tot += o[k];
    let r = w.rnd() * tot; for (const k in o) if (k !== this.last && (r -= o[k]) <= 0) { this.last = k; return k; }
    return Object.keys(o)[0];
  }
  look(w: World) { this.face = w.p.x < this.x ? -1 : 1; }
  fall(g = 0.25) { this.vy += g; this.y += this.vy; if (this.y >= FY) { this.y = FY; this.vy = 0; return true; } return false; }
  wall(w: World, m: number) { if (this.x < m) { this.x = m; return true; } if (this.x > w.W - m) { this.x = w.W - m; return true; } return false; }
  /** Velocidad vertical y horizontal para caer en tx tras n frames. */
  leap(tx: number, n: number, g = 0.25) { this.vx = (tx - this.x) / n; this.vy = -(g * n) / 2; }
  get ratio() { return this.hp / this.maxHp; }
}
/** Post-proceso común: contorno, destello al recibir daño y volcado a pantalla. */
export function finish(b: Buf, g: Ctx, boss: Boss, x: number, y: number, flip: boolean, w: World, out = OUT) {
  b.outline(out);
  if (boss.flash > 3 || (boss.state === 'dead' && w.pt > 95 && w.pt < 111)) b.tint(0xffffff);
  if (boss.state === 'dead' && w.pt >= 111) return;
  const j = boss.state === 'dead' ? Math.round(Math.sin(w.t * 2) * 1.5) : 0;
  b.blit(g, x + j, y, flip);
}
/** Estrellitas de aturdido. */
export function stars(g: Ctx, x: number, y: number, t: number, r = 14) {
  for (let i = 0; i < 4; i++) { const a = t * 0.09 + i * 1.57; g.fillStyle = i & 1 ? '#ffe28a' : '#ffffff'; const X = Math.round(x + Math.cos(a) * r), Y = Math.round(y + Math.sin(a) * 4); g.fillRect(X - 1, Y, 3, 1); g.fillRect(X, Y - 1, 1, 3); }
}
