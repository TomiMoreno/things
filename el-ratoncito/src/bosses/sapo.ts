import { Buf, clamp, type Ctx, type Ramp } from '../px';
import { Boss, FY, box, finish, stars, type Box, type Hit, type World } from '../world';

const SKIN: Ramp = [0x16361f, 0x2a5e2c, 0x4f8f38, 0x86c04c, 0xc4e87a], BEL: Ramp = [0x9a8f52, 0xd8cc84, 0xf8f0bc], TNG: Ramp = [0x9a2848, 0xe05a78, 0xffa0a8];
let B: Buf;

/** 3. Don Sapo: saltos con onda de choque, lengüetazo largo y burbujas venenosas. */
export class Sapo extends Boss {
  tong = 0; n = 0; puff = 0; sky = false;
  bits = [0xf08ab0, 0x86c04c, 0xffc4d8];
  constructor() { super(); this.setHp(94); this.stunAt = 18; this.phases = [0.6, 0.28]; }
  hurt(): Box[] { if (this.sky) return []; const r = [box(this.x, this.y - 21, 27, 20)]; if (this.tong > 12) r.push(this.tongue()); return r; }
  hits(): Hit[] { if (this.harmless || this.sky) return []; const r: Hit[] = [box(this.x, this.y - 18, 23, 16)]; if (this.tong > 8) r.push(this.tongue()); return r; }
  tongue(): Box { const x0 = this.x + this.face * 20, x1 = x0 + this.face * this.tong; return { x: Math.min(x0, x1), y: this.y - 23, w: Math.abs(x1 - x0), h: 9 }; }
  ai(w: World) {
    const p = w.p, d = p.x - this.x, rage = this.stage > 1, S = this.state; this.harmless = S === 'stun'; if (S !== 'tongue') this.tong = 0; this.puff *= 0.9;
    switch (S) {
      case 'idle': this.look(w); this.fall(); if (this.t > (rage ? 28 : 42)) { this.n = rage ? 3 : 1; this.set(this.pick(w, { tellJump: 4, tellTongue: Math.abs(d) < 175 ? 4 : 1, tellBub: 2.6, ...(rage ? { croak: 2.4, tellMega: this.stage > 2 ? 5 : 3.4 } : {}) })); } break;
      case 'tellJump': if (this.t === 1) { this.look(w); w.snd('tell'); } if (this.t > (this.n < 3 && rage ? 14 : 27)) { const n = rage ? 42 : 52, g = rage ? 0.3 : 0.26; this.leap(clamp(p.x, 36, w.W - 36), n, g); this.set('jump'); w.snd('jump'); w.dust(this.x, FY, 10); } break;
      case 'jump': this.x += this.vx; this.wall(w, 34); if (this.fall(rage ? 0.3 : 0.26) && this.t > 5) { w.quake(7); w.snd('boom'); w.dust(this.x, FY, 18); w.shocks(this.x, rage ? 3.2 : 2.7, 8); this.n--; this.set(this.n > 0 ? 'tellJump' : 'rest'); } break;
      case 'rest': this.fall(); if (this.t > (rage ? 36 : 44)) this.set('idle'); break;
      case 'tellTongue': if (this.t === 1) { this.look(w); w.snd('tell'); } if (this.t > (rage ? 24 : 32)) { this.set('tongue'); w.snd('throw'); } break;
      case 'tongue': this.tong = this.t < 9 ? this.t * 19 : this.t < 20 ? 165 : Math.max(0, 165 - (this.t - 20) * 9); if (this.t > 40) { if (rage && this.n > 2) { this.n = 1; this.set('tellTongue'); } else this.set('rest'); } break;
      case 'tellBub': if (this.t === 1) { this.look(w); w.snd('croak'); } this.puff = 1; { const n = rage ? 5 : 4; if (this.t >= 28 && (this.t - 28) % 11 === 0 && this.t < 28 + n * 11) { const i = (this.t - 28) / 11; w.snd('shoot'); w.add('bubble', this.x + this.face * 24, this.y - 26, this.face * (0.5 + i * 0.25), -0.9 + i * 0.3, { hw: 5, hh: 5, life: 290, ref: i % 2 === 1, brk: i % 2 === 0, pw: 4 }); } if (this.t > 34 + n * 11) this.set('idle'); } break;
      case 'tellMega': if (this.t === 1) { w.snd('croak'); this.n = this.stage > 2 ? 3 : 2; } if (this.t > 34) { this.set('mega'); this.vy = -11; w.snd('jump'); w.snd('boom'); w.quake(5); w.dust(this.x, FY, 20); } break;
      case 'mega': // salta fuera de pantalla: solo queda la sombra
        if (!this.sky) { this.y += this.vy; if (this.y < -30) { this.sky = true; this.t = 0; } break; }
        if (this.t < 46) this.x += clamp((clamp(p.x, 34, w.W - 34) - this.x) * 0.14, -4.6, 4.6); if (this.t === 46) w.snd('tell'); if (this.t > 60) { this.sky = false; this.y = -20; this.vy = 9; this.set('caida'); } break;
      case 'caida': this.y += this.vy; this.vy = Math.min(13, this.vy + 0.6); if (this.y >= FY) { this.y = FY; this.vy = 0; w.quake(10); w.snd('boom'); w.dust(this.x, FY, 30); w.shocks(this.x, 3.3, 9); if (--this.n > 0) { this.set('tellMega'); this.t = 14; } else { this.set('rest'); this.t = -20; } } break;
      case 'croak': this.puff = 1; if (this.t % 22 === 1 && this.t < 60) { w.snd('croak'); w.quake(3); }
        if (this.t === 24) { const o = w.rr(0, 46); for (let i = 0; i * 46 + o < w.W - 14; i++) w.add('drop', i * 46 + o + 10, -8, 0, 3.4, { delay: 38 + (i % 3) * 16, hw: 3, hh: 6, brk: false, g: 0.06 }); }
        if (this.t > 105) this.set('idle'); break;
      case 'stun': this.fall(); if (this.t > 125) this.set('idle'); break;
    }
  }
  draw(g: Ctx, w: World) {
    if (this.sky) { const k = Math.min(1, this.t / 50); g.fillStyle = this.t > 46 && this.t & 2 ? '#ff8a6a' : '#0a0a14'; for (let i = -1; i < 3; i++) { const q = (30 * k) * Math.sqrt(1 - (i / 3) ** 2); g.fillRect(Math.round(this.x - q), FY + 1 + i, Math.round(q * 2), 1); } return; }
    const b = (B ??= new Buf(420, 130, 80, 100)).clear(), n = this.wear, s = this.state, a = this.age, air = s === 'jump' || s === 'mega' || s === 'caida', tell = s.startsWith('tell') && s !== 'tellBub', dead = s === 'stun' || s === 'dead';
    const br = Math.sin(a * 0.06) * 0.02, sq = tell && (s === 'tellJump' || s === 'tellMega') ? 0.76 : s === 'rest' && this.t < 10 ? 0.75 + this.t * 0.025 : air ? 1.1 : 1 + br, j = tell ? Math.sin(a * 1.4) * 0.8 : 0;
    const puff = Math.max(this.puff, s === 'intro' && w.pt > 45 && w.pt < 95 ? 1 : 0) * (0.8 + 0.2 * Math.sin(a * 0.5)), rot = air ? clamp(this.vy * 0.05, -0.25, 0.25) : 0, open = s === 'tongue' || (s === 'tellTongue' && this.t > 12);
    b.at(j, 0, rot, 2 - sq, sq);
    // pata trasera
    if (air) b.curve([[-16, -12], [-28, -4], [-36, 8], [-44, 10]], 6, 2.4, SKIN); else { b.ell(-17, -10, 13, 10, SKIN, -0.3); b.curve([[-22, -4], [-12, -2], [-2, -1.6]], 3.4, 2.4, SKIN); }
    b.ell(-3, -21, 27, 18, SKIN, -0.18); b.ell(8, -14, 18, 11.5, BEL, -0.1); // cuerpo y panza
    if (n > 0) for (const i of [0, 1, 2]) b.scar([[-20 + i * 5, -28 + i], [-24 + i * 5, -19 + i]], 0x16361f, 0xc4e87a); if (n > 2) { b.ell(-8, -14, 5, 3.6, [0x5a3a6a, 0x7a5a78]); b.scar([[0, -16], [14, -8]], 0x7a5a30); for (let i = 0; i < 4; i++) b.scar([[2 + i * 3.4, -18 + i * 2], [0 + i * 3.4, -13 + i * 2]], 0x7a5a30); } // rasguños, moretón y costura
    if (puff > 0.15) b.ell(15, -13, 8 + puff * 9, 6 + puff * 8, [0xb89a58, 0xf0dc90, 0xfffbd8]);
    b.ell(12, -28, 17, 11, SKIN, 0.05); // cabeza
    for (const [x, y, r] of [[-18, -31, 2.6], [-10, -36, 3], [-23, -23, 2.2], [-3, -33, 2], [-14, -25, 2], [2, -39, 1.8]]) b.ell(x, y, r, r * 0.85, [0x2a5e2c, 0x9ad05c, 0xe0f8a0]);
    if (open) { b.poly([[14, -27], [31, -29], [30, -17], [15, -20]], 0x4a1020); b.line(15, -27, 30, -29, 0xc4e87a); }
    else b.curve([[2, -22], [15, -21], [28, -25]], 0.7, 0.7, 0x16361f);
    if (this.tong > 0) { b.at(); b.cap(20, -19, 20 + this.tong, -19, 3, 2.4, TNG); b.ell(20 + this.tong, -19, 6, 5, TNG); }
    b.at(j, 0, rot, 2 - sq, sq);
    for (const [x, y, r] of [[4, -39, 6], [20, -38, 6.6]]) { b.ell(x, y, r, r, SKIN); if (dead) { b.line(x - 2, y - 2, x + 2, y + 2, 0xffe27a); b.line(x + 2, y - 2, x - 2, y + 2, 0xffe27a); } else { b.ell(x + 0.6, y, r - 2, r - 2, [0xd8901c, 0xffc83a, 0xfff08a]); b.ell(x + 1.4, y + 0.4, 2.6, 1.2, 0x16160a); } }
    if (n > 1) b.scar([[8, -31], [13, -28], [10, -25]], 0x16361f, 0xc4e87a); if (n > 2) b.tape(12, -31, 1.1);
    if (n > 3 && !dead) { b.ell(4, -40, 6.6, 5.4, [0x3a2a50, 0x6a4a78, 0x8a6a90]); b.line(0, -37, 9, -37, 0x16160a); } // ojo en compota
    b.px(29, -29, 0x16361f); b.px(26, -30, 0x16361f);
    if (air) b.curve([[14, -10], [24, -2], [30, 2]], 4, 2, SKIN); else { b.curve([[14, -13], [20, -6], [19, -2]], 4.4, 3, SKIN); b.curve([[15, -1.6], [26, -1.4]], 1.8, 1.4, SKIN); }
    // un nenúfar en flor como sombrero
    b.ell(-1, -45, 8, 2.4, [0x1f6a3a, 0x3fa04a]); for (const [x, y, c] of [[-4, -48, 0xf08ab0], [2, -48, 0xf08ab0], [-1, -50, 0xffc4d8]].slice(Math.min(n, 3))) b.ell(x, y, 2.6, 3.2, [0xc85a88, c]); if (n < 4) b.px(-1, -48, 0xffe27a); if (n > 2) b.bite(-8, -46, 2.6); if (n > 3) b.curve([[-1, -46], [1, -50], [5, -49]], 0.6, 0.5, 0x3fa04a); // va perdiendo los pétalos
    finish(b, g, this, this.x, this.y, this.face < 0, w, 0x0c1a12);
    if (s === 'stun') stars(g, this.x + this.face * 10, this.y - 58, this.t, 18);
  }
}
