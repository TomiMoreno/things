import { Buf, clamp, type Ctx, type Ramp } from '../px';
import { Boss, FY, box, finish, glint, stars, type Box, type Hit, type World } from '../world';

const STEEL: Ramp = [0x4c5678, 0x8794b8, 0xc4d0e8, 0xffffff], RED: Ramp = [0x6a1430, 0xb8283f, 0xf0585c, 0xffa090], BLUE: Ramp = [0x14305a, 0x2a62a8, 0x50a0e0, 0xa8e0ff];
let B: Buf;
interface Blade { x: number; y: number; a: number; v: number; s: 'libre' | 'corre' | 'cae' | 'clavada' }
const turn = (a: number, b: number, k: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

/** Las Tijeras: primero una sola; al partirse, dos hojas que atacan coordinadas. */
export class Tijeras extends Boss {
  a = 1.57; open = 0.3; dir = 1; n = 0; two = false;
  bl: Blade[] = [{ x: 0, y: 0, a: 1.57, v: 0, s: 'libre' }, { x: 0, y: 0, a: 1.57, v: 0, s: 'libre' }];
  bits = [0xc4d0e8, 0xffffff, 0xa85a38];
  constructor() { super(); this.setHp(118); this.stunAt = 22; this.phases = [0.6, 0.28]; this.x = 280; this.y = 110; }
  intro(w: World) { this.y = 112 + Math.max(0, 40 - this.t) * -4; this.open = this.t > 48 ? 0.3 + Math.abs(Math.sin(this.t * 0.35)) * 0.5 : 0.1; if (this.t > 48 && this.t % 9 === 0) w.snd('clink'); if (this.t === 50) w.quake(4); }
  hurt(): Box[] { if (this.two) return this.bl.map(q => this.bx(q.x, q.y, q.a, 25)); return [this.bx(this.x, this.y, this.a, 26)]; }
  private bx(x: number, y: number, a: number, r: number) { const c = Math.abs(Math.cos(a)); return box(x, y, 10 + (r - 10) * c, 10 + (r - 10) * (1 - c)); }
  hits(): Hit[] {
    if (this.harmless || this.state === 'stun') return [];
    if (this.two) return this.bl.filter(q => q.s === 'corre' || q.s === 'cae').map(q => ({ ...this.bx(q.x, q.y, q.a, 24), h: q.s === 'corre' ? 9 : 34, y: q.s === 'corre' ? q.y - 4 : q.y - 8, par: q.s === 'corre' }));
    const S = this.state; if (S === 'run') return [{ ...box(this.x + this.dir * 8, this.y, 22, 6), par: true }]; if (S === 'stab') return [box(this.x, this.y + 6, 8, 18)]; if (S === 'saw') return [box(this.x, this.y, 16, 15)]; return [];
  }
  onParry(w: World) { if (this.two) { const q = this.bl.filter(b => b.s === 'corre').sort((a, b) => Math.abs(a.x - w.p.x) - Math.abs(b.x - w.p.x))[0]; if (q) { q.s = 'clavada'; q.v = -3; } this.punish(w, 6); } else { this.punish(w, 6); if (this.state !== 'stun') this.set('rest'); } }
  onChange(w: World) { if (!this.two) { this.two = true; this.bl[0] = { x: this.x - 8, y: this.y, a: 1.57, v: 0, s: 'libre' }; this.bl[1] = { x: this.x + 8, y: this.y, a: 1.57, v: 0, s: 'libre' }; w.fx(40, this.x, this.y, [0xffffff, 0xffe28a, 0xf0585c], 4); } w.beams = []; }
  changing(w: World) { this.hover(w, 0.05); if (this.t === 14) w.snd('clink'); }
  private hover(w: World, k: number) { const c = clamp(w.p.x, 110, w.W - 110); this.bl.forEach((q, i) => { q.s = 'libre'; q.x += (c + (i ? 74 : -74) - q.x) * k; q.y += (120 + Math.sin(this.age * 0.06 + i * 3) * 7 - q.y) * k; q.a = turn(q.a, 1.57 + (i ? 0.25 : -0.25), 0.1); }); this.x = (this.bl[0].x + this.bl[1].x) / 2; this.y = 120; }
  ai(w: World) {
    const p = w.p, S = this.state, fast = this.stage > 2, W = w.W;
    if (S === 'stun') { const G = FY - 9; if (this.two) for (const [i, q] of this.bl.entries()) { q.s = 'libre'; q.y = Math.min(G, q.y + 4); q.a = turn(q.a, i ? 3.0 : 0.14, 0.2); } else { this.y = Math.min(G, this.y + 4); this.a = turn(this.a, 0.1, 0.2); this.open = 0.6; } if (this.t > 120) this.set('idle'); return; }
    if (this.two) { this.duo(w, fast); return; }
    switch (S) {
      case 'idle': this.x += clamp(p.x + (this.x < p.x ? -66 : 66) - this.x, -1.8, 1.8); this.y += (116 + Math.sin(this.age * 0.07) * 6 - this.y) * 0.08; this.a = turn(this.a, 1.57, 0.12); this.open = 0.22 + Math.sin(this.age * 0.1) * 0.12; if (this.t > 36) this.set(this.pick(w, { tellRun: 4, tellStab: 4, tellSaw: 3 })); break;
      case 'tellRun': if (this.t === 1) { this.dir = this.x < p.x ? 1 : -1; w.snd('tell'); } this.x += ((this.dir > 0 ? 34 : W - 34) - this.x) * 0.1; this.y += (FY - 15 - this.y) * 0.13; this.a = turn(this.a, this.dir > 0 ? 0 : Math.PI, 0.15); this.open = 0.5 + Math.sin(this.t * 0.7) * 0.1; if (this.t % 10 === 0) w.snd('clink'); if (this.t > 40) { this.set('run'); w.snd('dash'); } break;
      case 'run': this.x += this.dir * 6; this.open = Math.abs(Math.sin(this.t * 0.45)) * 0.6; if (this.t % 7 === 0) { w.snd('slash'); w.dust(this.x, FY, 3); } if (this.x < 28 || this.x > W - 28) { this.x = clamp(this.x, 28, W - 28); w.quake(4); w.snd('boom'); this.set('rest'); } break;
      case 'rest': this.open = 0.1; if (this.t > 34) this.set('idle'); break;
      case 'tellStab': if (this.t === 1) { w.snd('tell'); this.n = 2; } this.x += clamp((p.x - this.x) * 0.2, -4.6, 4.6); this.y += (62 - this.y) * 0.15; this.a = turn(this.a, 1.57, 0.3); this.open = 0.05; if (this.t > 28) { this.set('stab'); this.vy = 3; w.snd('dash'); } break;
      case 'stab': this.vy = Math.min(10, this.vy + 1); this.y += this.vy; if (this.y >= FY - 28) { this.y = FY - 28; w.quake(5); w.snd('boom'); w.dust(this.x, FY, 12); w.shocks(this.x, 2.6, 6); this.set('stuck'); } break;
      case 'stuck': this.open = 0.05; if (this.t > (this.n > 1 ? 20 : 44)) { if (--this.n > 0) { this.set('tellStab'); this.t = 4; this.n = 1; } else this.set('idle'); } break;
      case 'tellSaw': if (this.t === 1) { this.dir = this.x < p.x ? 1 : -1; w.snd('tell'); } this.y += (FY - 19 - this.y) * 0.12; this.a += this.t * 0.012 * this.dir; this.open = 0.9; if (this.t > 34) { this.set('saw'); this.n = 1; w.snd('throw'); } break;
      case 'saw': this.a += 0.5 * this.dir; this.x += this.dir * 3.7; if (this.t % 9 === 0) w.snd('slash'); if (this.t % 4 === 0) w.dust(this.x, FY, 2); if ((this.x < 24 && this.dir < 0) || (this.x > W - 24 && this.dir > 0)) { if (this.n-- > 0) { this.dir *= -1; w.snd('clink'); w.quake(3); } else this.set('rest'); } break;
    }
  }
  private duo(w: World, fast: boolean) {
    const p = w.p, W = w.W, t = this.t, k = fast ? 0.8 : 1; const T = (n: number) => Math.round(n * k);
    switch (this.state) {
      case 'idle': this.hover(w, 0.07); if (t > T(32)) { this.n = w.rnd() < 0.5 ? 0 : 1; this.set(this.pick(w, { cruz: 4, lluvia: 4, discos: 3, pinza: 3.4 })); } break;
      case 'cruz': // una por abajo, la otra a media altura: saltar una y quedarse abajo con la otra
        for (const [i, q] of this.bl.entries()) { const low = i === this.n, go = T(low ? 38 : 64), d = i ? -1 : 1; if (t === 1) w.snd('tell'); if (t < go) { q.s = 'libre'; q.x += ((i ? W - 26 : 26) - q.x) * 0.13; q.y += ((low ? FY - 9 : FY - 40) - q.y) * 0.13; q.a = turn(q.a, i ? Math.PI : 0, 0.2); } else if (t === go) { q.s = 'corre'; w.snd('dash'); } if (q.s === 'corre') { q.x += d * (fast ? 7 : 6.2); if (q.x < 24 || q.x > W - 24) { q.s = 'clavada'; q.v = 0; w.quake(3); w.snd('clink'); } } this.settle(q); }
        if (t > T(64) + 84) this.set('idle'); break;
      case 'lluvia': { const E = T(36), N = fast ? 6 : 4, i = Math.floor(t / E) % 2, u = t % E; this.bl.forEach((q, j) => { const mine = j === i && t < E * N; if (mine && u < E - 12) { q.s = 'libre'; q.x += clamp((p.x - q.x) * 0.26, -8, 8); q.y += (58 - q.y) * 0.26; q.a = turn(q.a, 1.57, 0.4); if (u === 1) w.snd('tell'); } else if (mine && u === E - 12) { q.s = 'cae'; q.v = 4; w.snd('dash'); } if (q.s === 'cae') { q.v += 1; q.y += q.v; if (q.y >= FY - 26) { q.y = FY - 26; q.s = 'clavada'; q.v = 0; w.quake(4); w.snd('boom'); w.dust(q.x, FY, 10); if (fast) w.shocks(q.x, 3, 6); } } }); if (t > E * N + 34) this.set('idle'); break; }
      case 'discos': this.bl.forEach((q, i) => { const d = i ? -1 : 1, at = T(i === this.n ? 34 : 58); q.s = 'libre'; q.x += ((i ? W - 22 : 22) - q.x) * 0.12; q.y += (FY - 34 - q.y) * 0.12; q.a = t < at ? turn(q.a, 1.57 - d * 0.9, 0.15) : turn(q.a, i ? Math.PI : 0, 0.4); if (t === 1) w.snd('tell'); if (t === at || (fast && t === at + 50)) { w.snd('throw'); const low = i === this.n; w.add('blade', q.x + d * 12, low ? FY - 10 : FY - 46, d * 6, 0, { a: -d * 0.088, hw: 9, hh: 7, brk: false, ref: !low, pw: 6, floor: 'pass', life: 150 }); } }); if (t > T(58) + 116) this.set('idle'); break;
      case 'pinza': { if (t === 1) w.snd('tell'); if (t < T(26)) this.x = clamp(p.x, 100, W - 100); this.bl.forEach((q, i) => { const d = i ? -1 : 1; if (t < T(42)) { q.s = 'libre'; q.x += (this.x - d * 92 - q.x) * 0.2; q.y += (FY - 9 - q.y) * 0.16; q.a = turn(q.a, i ? Math.PI : 0, 0.25); } else if (t === T(42)) { q.s = 'corre'; if (!i) w.snd('dash'); } if (q.s === 'corre') { q.x += d * 7; if ((this.x - q.x) * d < 14) { q.s = 'clavada'; q.v = 0; if (!i) { w.quake(5); w.snd('clink'); w.snd('hit'); w.ring(this.x, FY - 10, 0xffffff, 26); } } } this.settle(q); }); if (t > T(42) + 52) this.set('idle'); break; }
    }
    if (this.state !== 'pinza') this.x = (this.bl[0].x + this.bl[1].x) / 2;
  }
  private settle(q: Blade) { if (q.s === 'clavada') { q.v += 0.3; q.y = Math.min(Math.max(FY - 9, q.y > FY - 9 ? q.y : 0), q.y + q.v); } }
  private hoja(b: Buf, x: number, y: number, a: number, flip: number, col: Ramp) {
    b.at(x, y, a, 1.3, flip * 1.3); b.poly([[-6, -3.4], [16, -3], [27, 1.6], [16, 2.2], [-6, 2.4]], STEEL.slice(0, 3)); b.line(-4, 1.6, 26, 1.6, 0xffffff); b.line(-2, -2.6, 15, -2.2, 0x8794b8);
    b.cap(-6, 0, -12, 3, 2.4, 2, col); b.ell(-18, 6, 8, 6, col, 0.3); b.ell(-18, 6, 4.4, 2.8, 0, 0.3); b.px(-13, 1, 0xffffff); const n = this.wear; // melladas, oxidadas, vendadas y sin punta
    if (n > 1) { for (const [X, r] of [[4, 2.2], [13, 1.8]]) { b.ell(X, -1, r, r * 0.6, [0x7a3a24, 0xb86a3c]); } b.scar([[19, -2], [16, 1]], 0x3a4060, 0xffffff); } if (n > 2) { for (const q of [0, 2.4, 4.8]) b.scar([[-11 + q, -3], [-12 + q, 5]], 0xf0c8a0, 0xffe4c4); b.scar([[-24, 3], [-21, 6], [-23, 9]], 0x1a1020); }
    if (n > 0) b.bite(9, 2.6, 1.7); if (n > 1) b.bite(17, 2.6, 2); if (n > 3) { b.bite(27, 1, 4.6); b.bite(2, 2.8, 1.5); }
  }
  draw(g: Ctx, w: World) {
    const one = (x: number, y: number, f: (b: Buf) => void) => { const b = (B ??= new Buf(140, 140, 70, 70)).clear(); f(b); for (let i = 0; i < b.d.length; i++) if (b.d[i] === 0xff000000) b.d[i] = 0; finish(b, g, this, x, y, false, w, 0x10101e); };
    const eye = (b: Buf, x: number, y: number, c: number) => { b.at(x, y); b.ell(0, 0, 3.4, 3.4, 0xfff4dc); b.ell(clamp((w.p.x - this.x) * 0.03, -1.2, 1.2), 0.6, 1.5, 1.7, 0x1a1020); b.line(-4, -4, 4, -3, c, 1); };
    if (this.two) this.bl.forEach((q, i) => { one(q.x, q.y, b => { this.hoja(b, 0, 0, q.a, i ? -1 : 1, i ? BLUE : RED); eye(b, -Math.cos(q.a) * 4, -Math.sin(q.a) * 4, i ? 0x14305a : 0x6a1430); }); if (this.state !== 'stun' && ((this.state === 'cruz' || this.state === 'pinza') && q.s !== 'clavada')) glint(g, q.x + Math.cos(q.a) * 32, q.y + Math.sin(q.a) * 32, this.age); });
    else { const j = this.state.startsWith('tell') ? Math.sin(this.age * 1.4) * 0.8 : 0; one(this.x + j, this.y, b => { this.hoja(b, 0, 0, this.a + this.open * 0.5, 1, RED); this.hoja(b, 0, 0, this.a - this.open * 0.5, -1, BLUE); b.at(); b.ell(0, 0, 4.6, 4.6, [0x8a5a18, 0xe8b040, 0xffe890]); eye(b, 0, 0, 0x4a1020); }); if (this.state === 'tellRun') glint(g, this.x + this.dir * 34, this.y, this.age); }
    if (this.state === 'stun') stars(g, this.two ? this.bl[0].x : this.x, FY - 26, this.t); if (this.state === 'stun' && this.two) stars(g, this.bl[1].x, FY - 26, this.t);
  }
}
