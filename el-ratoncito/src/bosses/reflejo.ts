import { GLASS, Player, drawMouse, drawSlash, type Skin } from '../player';
import { Buf, clamp, type Ctx } from '../px';
import { Boss, FY, box, finish, glint, over, stars, type Hit, type World } from '../world';

let B: Buf;
const FAKE: Skin = { ...GLASS, hem: 0x4a60a8 }, REAL: Skin = { ...GLASS, hem: 0xff5a78, cape: [0x3a1030, 0x6a1c44, 0xa03058, 0xe05a78] };
interface Clon { x: number; y: number; face: number; at: number; air: boolean; real: boolean; dead: boolean; vx: number; vy: number }

/** El Reflejo: pelea con tus mismos movimientos. Se cubre, se cura y al final se multiplica. */
export class Reflejo extends Boss {
  m = new Player(); n = 0; cl: Clon[] = []; hid = false; heals = 0; run = 0; cd = 0;
  bits = [0x9cf4ff, 0xffffff, 0x4a60a8];
  constructor() { super(); this.setHp(140); this.stunAt = 24; this.phases = [0.66, 0.33]; this.x = 300; this.changeT = 70; }
  hurt() { return this.hid ? [] : [box(this.x, this.y - 11, 7, 11)]; }
  hits(): Hit[] {
    if (this.harmless || this.hid) return []; const r: Hit[] = [], S = this.state, f = this.face;
    if (S === 'cut' && this.t >= 1 && this.t < 6) r.push({ ...box(this.x + f * 18, this.y - 11, 19, 11), par: true });
    if (S === 'dash' || S === 'embiste') r.push(box(this.x, this.y - 8, 7, 6)); if (S === 'pogo') r.push({ ...box(this.x, this.y + 6, 9, 11), par: true });
    return r;
  }
  damage(w: World, n: number, x: number, y: number) {
    if (this.state === 'guard') { w.snd('parry'); w.hitstop = 8; w.ring(x, y, 0xff5a78, 24); w.p.recoil = -w.p.face * 4; this.set('counter'); return; }
    if (this.state === 'heal') { super.damage(w, n, x, y); if (this.hp > 0 && this.state === 'heal') { this.set('rest'); this.t = -30; this.vy = -2; } return; }
    super.damage(w, n, x, y);
  }
  onParry(w: World) { this.punish(w, 4); if (this.state === 'pogo') { this.vy = -3.5; this.set('air'); } else if (this.state === 'cut' && this.stage > 1 && this.n > 1) w.p.recoil = -w.p.face * 2; else if (this.state !== 'stun') { this.n = 0; this.set('rest'); } }
  onStun() { this.hid = false; this.cl = []; this.vy = -2; }
  onChange(w: World) { this.cl = []; this.hid = false; w.fx(40, this.x, this.y - 10, [0x9cf4ff, 0xffffff, 0x4a60a8], 4); w.snd('screech'); }
  ai(w: World) {
    const p = w.p, d = p.x - this.x, ad = Math.abs(d), st = this.stage, fast = st > 1, S = this.state, W = w.W; this.harmless = S === 'stun'; if (this.cd > 0) this.cd--;
    const wall = () => this.wall(w, 14);
    switch (S) {
      case 'idle': { this.look(w); const v = ad > 84 ? 1.7 : ad < 52 ? -1.6 : 0; this.vx = v * this.face; this.x += this.vx; this.run += Math.abs(v) * 0.17; if (this.fall() && w.rnd() < 0.02) this.vy = -4; wall();
        if (this.t > [24, 15, 9][st - 1] && this.y >= FY) { this.n = st + 1; const heal = this.ratio < 0.72 && this.heals < 3 && ad > 90 && this.cd <= 0;
          this.set(this.pick(w, { tellDash: 4, tellCut: ad < 90 ? 4 : 1.5, leap: 3.4, tellThrow: ad > 70 ? 3 : 1, guard: ad < 95 ? 2.4 : 0.6, ...(heal ? { heal: 6 } : {}), ...(fast ? { espejo: 3.6 } : {}) })); } break; }
      case 'tellDash': if (this.t === 1) { this.look(w); w.snd('tell'); } this.fall(); if (this.t > (fast ? 14 : 19)) { this.set('dash'); w.snd('dash'); w.dust(this.x, FY, 8); } break;
      case 'dash': this.x += this.face * (fast ? 6.2 : 5.6); wall(); if (this.t > 12 || (ad < 26 && this.t > 4)) { this.look(w); this.n = Math.min(this.n, 2); this.set('cut'); w.snd('slash'); } break;
      case 'tellCut': if (this.t === 1) { this.look(w); w.snd('tell'); } this.x += this.face * (ad > 30 ? 1.7 : 0); wall(); this.run += 0.3; if (this.t > (fast ? 12 : 16)) { this.set('cut'); w.snd('slash'); } break;
      case 'cut': if (this.t < 6) this.x += this.face * 1.8; wall(); this.fall(); if (this.t > (fast ? 15 : 18)) { if (--this.n > 0) { this.look(w); this.set('cut'); w.snd('slash'); } else this.set('rest'); } break;
      case 'rest': this.fall(); if (this.t > (st > 2 ? 15 : 23)) this.set('idle'); break;
      case 'leap': if (this.t === 1) { this.look(w); w.snd('tell'); } if (this.t === 12) { this.leap(clamp(p.x, 20, W - 20), 40); this.vy = -5.8; w.snd('jump'); } if (this.t > 12) { this.x += this.vx; wall(); this.vy += 0.25; this.y += this.vy; if (this.vy > 0.5) { this.set('pogo'); w.snd('slash'); } } break;
      case 'pogo': this.vy = Math.min(6, this.vy + 0.35); this.y += this.vy; this.x += clamp(p.x - this.x, -1.2, 1.2); wall(); if (this.y >= FY) { this.y = FY; w.snd('pogo'); w.dust(this.x, FY, 8); if (--this.n > 0) { this.leap(clamp(p.x + p.vx * 10, 20, W - 20), 34); this.vy = -4.6; this.set('air'); } else this.set('rest'); } break;
      case 'air': this.x += this.vx; wall(); this.vy += 0.25; this.y += this.vy; if (this.vy > 0.5) { this.set('pogo'); w.snd('slash'); } break;
      case 'tellThrow': if (this.t === 1) { this.look(w); w.snd('tell'); } if (this.t === 20 || (fast && this.t === 42)) { this.look(w); w.snd('throw'); w.add('nail', this.x + this.face * 14, this.y - 9, this.face * 5.6, 0, { hw: 12, hh: 4, ref: true, brk: false, pogo: true, pw: 6, floor: 'pass' }); } if (this.t > (fast ? 58 : 38)) this.set('idle'); break;
      case 'guard': this.look(w); this.fall(); if (this.t === 1) w.snd('clink'); if (this.t > 48) this.set('rest'); break;
      case 'counter': if (this.t === 6) { this.x = clamp(p.x + p.face * -34, 14, W - 14); this.look(w); w.snd('dash'); w.ring(this.x, this.y - 10, 0xff5a78, 18); } if (this.t > 20) { this.n = 1; this.set('cut'); w.snd('slash'); } break;
      case 'heal': this.fall(); if (this.t % 6 === 0) w.fx(3, this.x + (Math.random() - 0.5) * 20, this.y - 2, [0x9cf4ff, 0xffffff], 0.6, -0.05, 26); if (this.t > 74) { this.hp = Math.min(this.maxHp, this.hp + 9); this.heals++; this.cd = 600; w.snd('heal'); w.ring(this.x, this.y - 9, 0x9cf4ff, 26); this.set('idle'); } break;
      case 'espejo': { // tres copias: la verdadera lleva la capa roja
        if (this.t === 1) { w.snd('freeze'); this.hid = true; w.fx(24, this.x, this.y - 9, [0x9cf4ff, 0xffffff], 3); const r = Math.floor(w.rnd() * 3), c = clamp(p.x, 110, W - 110); this.cl = [0, 1, 2].map(i => ({ x: i < 2 ? c + (i ? 104 : -104) : clamp(p.x + (w.rnd() < 0.5 ? -40 : 40), 20, W - 20), y: i < 2 ? FY : 74, face: i < 2 ? (i ? -1 : 1) : 1, at: 40 + ((i + r) % 3) * (st > 2 ? 18 : 24), air: i === 2, real: i === r, dead: false, vx: 0, vy: 0 })); }
        const a = p.attackBox(); for (const c of this.cl) { if (c.dead) continue; const u = this.t - c.at; if (u < 0) { c.face = p.x < c.x ? -1 : 1; if (this.t < 20 && c.air) c.y = 74; } else if (u === 0) { w.snd('dash'); if (c.air) { const q = Math.hypot(p.x - c.x, p.y - 8 - c.y) || 1; c.vx = ((p.x - c.x) / q) * 6.4; c.vy = Math.max(3.5, ((p.y - 8 - c.y) / q) * 6.4); } else c.vx = c.face * 6.8; } else if (u < 30) { c.x += c.vx; c.y = Math.min(FY, c.y + c.vy); }
          const cb = box(c.x, c.y - 11, 8, 10); if (this.t > 12 && a && !p.atkHit && over(a, cb)) { if (c.real) { p.atkHit = true; p.gain(11); super.damage(w, 1, c.x, c.y - 10); if (this.state !== 'espejo') return; } else { this.rompe(w, c); if (p.atkDir === 'd') p.pogo(w); continue; } } if (u > 0 && u < 30 && over(p.body(), box(c.x + c.face * 4, c.y - 9, 10, 6))) w.hurt(1, c.x); if (!c.real && u >= 30) this.rompe(w, c); }
        const R = this.cl.find(c => c.real)!; this.x = clamp(R.x, 14, W - 14); this.y = R.y; if (this.t > 40 + 2 * 24 + 34) { this.hid = false; this.cl = []; this.vy = 0; if (st > 2) { this.n = 2; this.set('leap'); } else this.set('rest'); } break; }
      case 'stun': this.hid = false; this.fall(); if (this.t > 115) this.set('idle'); break;
    }
  }
  private rompe(w: World, c: Clon) { c.dead = true; w.snd('clink'); w.fx(16, c.x, c.y - 9, [0x9cf4ff, 0xffffff, 0x4a60a8], 3, 0.08); if (this.stage > 2) for (const s of [-1, 1]) w.add('shard', c.x, c.y - 10, s * 1.6, -3, { g: 0.14, hw: 3, hh: 3 }); }
  private pose(x: number, y: number, f: number, o: Partial<Player>) { const m = this.m; Object.assign(m, { x, y, face: f, age: this.age, ground: y >= FY - 0.5, vx: 0, vy: 0, atkT: 0, dashT: 0, spT: 0, healT: 0, hurtT: 0, flip: 0, land: 0, run: this.run, alt: this.n % 2 === 0, atkDir: 's' as const, win: 0 }, o); const T = m.tail, a = -Math.abs(m.vx) * 1.5 - 1, b = clamp(-m.vy * 1.4, -7, 5); m.tail = [T[0] + (a - T[0]) * 0.3, T[1] + (b - T[1]) * 0.3, T[2] + (a * 1.9 - T[2]) * 0.2, T[3] + (b * 1.8 - T[3]) * 0.2]; return m; }
  private put(g: Ctx, w: World, m: Player, k: Skin) { const b = (B ??= new Buf(96, 80, 48, 56)).clear(); drawMouse(b, m, k); this.grietas(b); finish(b, g, this, m.x, m.y, m.face < 0, w, 0x0a0c26); if (m.atkT > 0 && m.atkT < 7) drawSlash(g, m, ['#ffffff', '#ff9cb0', '#a03058']); }
  /** Es un espejo: se raja y le van faltando pedazos. */
  private grietas(b: Buf) {
    const n = this.wear, W = 0xe8fcff, D = 0x141a40; b.at();
    if (n > 0) b.scar([[-8, -12], [-4, -9], [-5, -5], [-1, -2]], W, D); if (n > 1) { b.scar([[2, -22], [0, -17], [4, -14], [3, -10]], W, D); b.scar([[0, -17], [-5, -19]], W); }
    if (n > 2) { b.bite(-9, -8, 2.4); b.bite(-6, -25, 2.6); b.scar([[-5, -5], [2, -6], [6, -3]], W, D); } if (n > 3) { b.bite(-5, -3, 2.2); b.bite(-1, -20, 1.6); b.scar([[-5, -14], [1, -12], [7, -15]], W, D); }
  }
  draw(g: Ctx, w: World) {
    const S = this.state, t = this.t;
    if (this.hid) { for (const c of this.cl) { if (c.dead) continue; const u = t - c.at; if (t < 14 && t & 1) continue; this.put(g, w, this.pose(c.x, c.y, c.face, u > 0 ? { dashT: 5, vx: 5 } : { spT: 4 }), c.real ? REAL : FAKE); } return; }
    const o: Partial<Player> = S === 'cut' ? { atkT: clamp(t, 1, 8) } : S === 'pogo' ? { atkT: clamp(t, 1, 4), atkDir: 'd', vy: 3 } : S === 'dash' ? { dashT: 5, vx: 5 } : S === 'heal' || S === 'change' ? { healT: 1 } : S === 'stun' || S === 'dead' ? { hurtT: 5 } : S === 'air' || (S === 'leap' && t > 12) ? { vy: this.vy, flip: S === 'air' ? clamp(14 - t, 0, 14) : 0 } : S === 'tellCut' || S === 'idle' ? { vx: S === 'idle' ? this.vx : 1.7 } : S === 'guard' || S === 'tellThrow' ? { spT: 4 } : {};
    this.put(g, w, this.pose(this.x + (S.startsWith('tell') ? Math.sin(t * 1.5) * 0.8 : 0), this.y, this.face, o), REAL);
    if (S === 'guard') { g.fillStyle = '#ff5a78'; for (let i = 0; i < 20; i++) { const a = i * 0.314 + t * 0.05; g.fillRect(Math.round(this.x + Math.cos(a) * 17), Math.round(this.y - 11 + Math.sin(a) * 17), 2, 1); } }
    if (S === 'tellCut' || S === 'tellDash') glint(g, this.x + this.face * 14, this.y - 12, t); if (S === 'stun') stars(g, this.x, this.y - 32, t);
  }
}
