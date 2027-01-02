import { Buf, clamp, type Ctx, type Ramp } from '../px';
import { Boss, FY, box, finish, fork, glint, stars, type Hit, type World } from '../world';

const FUR: Ramp = [0x26212e, 0x453c4c, 0x6e6270, 0x9c8e94], CAPE: Ramp = [0x141c44, 0x26367a, 0x4460b4, 0x7c98e0], SKIN: Ramp = [0x8a4a56, 0xc87c80, 0xf0b0a8], HAT: Ramp = [0x101634, 0x1e2a60, 0x3c5098];
let B: Buf;

/** 4. Rufián: duelo de esgrima. Rápido, con combos, estocadas y tenedor bumerán. */
export class Rata extends Boss {
  n = 0; tx = 0; run = 0; armed = true; dx = 0; dy = 0;
  bits = [0x7c98e0, 0x4460b4, 0xf4e8d0];
  constructor() { super(); this.setHp(104); this.stunAt = 20; this.phases = [0.62, 0.3]; }
  hurt() { return [box(this.x, this.y - 17, 11, 17)]; }
  hits(): Hit[] {
    if (this.harmless) return []; const r: Hit[] = [box(this.x, this.y - 14, 7, 12)], f = this.face;
    if (this.state === 'lunge') r.push({ ...box(this.x + f * 26, this.y - 13, 16, 5), par: true });
    if (this.state === 'cut' && this.t >= 1 && this.t < 7) r.push({ ...box(this.x + f * 24, this.y - 16, 19, 16), par: true });
    if (this.state === 'dive') r.push({ ...box(this.x + this.dx * 3, this.y - 6 + this.dy * 2, 9, 9), par: true });
    if (this.state === 'spin') r.push(box(this.x, this.y - 16, 27, 14));
    return r;
  }
  ai(w: World) {
    const p = w.p, d = p.x - this.x, ad = Math.abs(d), rage = this.stage > 1, S = this.state; this.harmless = S === 'stun';
    const wall = () => this.wall(w, 20);
    switch (S) {
      case 'idle': {
        this.look(w); this.fall(); const v = ad > 105 ? 1.5 : ad < 58 ? -1.2 : 0; this.vx = v * this.face; this.x += this.vx; this.run += Math.abs(v) * 0.15; wall();
        if (ad < 50 && this.t > 8 && w.rnd() < 0.05) { this.set('back'); this.vx = -this.face * 4; this.vy = -2.2; break; }
        if (this.t > (rage ? 22 : 34)) { this.n = this.stage; this.set(this.pick(w, { tellLunge: 4, tellLeap: 3.2, tellCut: ad < 100 ? 4 : 1.4, tellThrow: ad > 80 ? 3 : 1, ...(rage ? { tellSpin: 2.6 } : {}) })); } break;
      }
      case 'back': this.x += this.vx; this.vx *= 0.94; wall(); if (this.fall()) this.set(w.rnd() < 0.5 ? 'tellLunge' : 'idle'); break;
      case 'tellLunge': if (this.t === 1) { this.look(w); w.snd('tell'); } this.fall(); this.x -= this.face * 0.5; wall(); if (this.t > (this.n < 2 && rage ? 15 : 24)) { this.set('lunge'); w.snd('dash'); w.dust(this.x, FY, 10); } break;
      case 'lunge': this.x += this.face * 6; if (wall() || this.t > 32) { this.n--; this.set(this.n > 0 ? 'tellLunge' : this.stage > 2 && w.rnd() < 0.5 ? 'tellLeap' : 'rest'); } break;
      case 'rest': this.fall(); if (this.t > (rage ? 26 : 34)) this.set('idle'); break;
      case 'tellLeap': if (this.t === 1) { this.look(w); w.snd('tell'); } if (this.t > 16) { this.leap(clamp(p.x - this.face * 20, 26, w.W - 26), 58); this.vy = -5.6; this.set('up'); w.snd('jump'); } break;
      case 'up': this.x += this.vx; wall(); this.vy += 0.25; this.y += this.vy; if (this.vy > -0.3) { this.set('aim'); w.snd('tell'); } break;
      case 'aim': this.look(w); if (this.t > (rage ? 17 : 21)) { const q = Math.hypot(d, p.y - 6 - this.y) || 1; this.dx = (d / q) * 7; this.dy = Math.max(3.4, ((p.y - 6 - this.y) / q) * 7); this.set('dive'); w.snd('dash'); } break;
      case 'dive': this.x += this.dx; wall(); this.y += this.dy; if (this.y >= FY) { this.y = FY; this.vy = 0; w.quake(4); w.snd('boom'); w.dust(this.x, FY, 12); if (rage) w.shocks(this.x, 3, 6); this.set('stuck'); } break;
      case 'stuck': if (this.t > (rage ? 34 : 42)) this.set('idle'); break;
      case 'tellCut': if (this.t === 1) { this.look(w); this.n = 3; w.snd('tell'); } this.x += this.face * (ad > 34 ? 1.6 : 0.2); wall(); if (this.t > 21) { this.set('cut'); w.snd('slash'); } break;
      case 'cut': if (this.t < 7) this.x += this.face * 2; wall(); if (this.t > (rage ? 17 : 20)) { if (--this.n > 0) { this.look(w); this.set('cut'); w.snd('slash'); } else this.set('rest'); } break;
      case 'tellThrow': if (this.t === 1) { this.look(w); w.snd('tell'); } if (this.t > 22) { this.armed = false; w.snd('throw'); w.add('fork', this.x + this.face * 14, FY - 13, this.face * 5.4, 0, { a: -this.face * 0.092, hw: 11, hh: 8, brk: false, life: 300, floor: 'pass' }); this.set('wait'); } break;
      case 'wait': { const q = w.projs.find(v => v.k === 'fork'); if (rage && this.t === 24) { this.vy = -4.4; w.snd('jump'); } this.fall(); if (!q || (q.vx * this.face < 0 && (q.x - this.x) * this.face < 12)) { if (q) q.life = 0; this.armed = true; w.snd('clink'); this.set('idle'); } break; }
      case 'tellSpin': if (this.t === 1) { this.look(w); w.snd('tell'); } if (this.t > 20) { this.leap(clamp(p.x + d * 0.35, 30, w.W - 30), 56, 0.22); this.set('spin'); w.snd('jump'); } break;
      case 'spin': this.x += this.vx; wall(); if (this.t % 8 === 0) w.snd('slash'); if (this.fall(0.22) && this.t > 5) { w.dust(this.x, FY, 10); w.snd('land'); this.set('rest'); } break;
      case 'stun': this.fall(); if (this.t > 120) this.set('idle'); break;
    }
  }
  /** Desviarlo corta el ataque y le quiebra la postura. */
  onParry(w: World) { this.punish(w, 6); if (this.state === 'stun') return; if (this.state === 'lunge') { this.set('rest'); this.vy = -1.5; } else if (this.state === 'dive') { this.vy = -2; this.set('rest'); } }
  onStun(w: World) { this.armed = true; w.projs = w.projs.filter(q => q.k !== 'fork'); this.vy = -2; }
  draw(g: Ctx, w: World) {
    const b = (B ??= new Buf(170, 120, 85, 90)).clear(), n = this.wear, s = this.state, a = this.age, dead = s === 'stun' || s === 'dead', tell = s.startsWith('tell');
    const air = this.y < FY - 1, mov = s === 'idle' && Math.abs(this.vx) > 0.3, j = tell ? Math.sin(a * 1.5) * 0.7 : 0;
    const lean = s === 'lunge' ? 0.5 : s === 'tellLunge' ? -0.2 : s === 'dive' ? 0.9 : s === 'back' ? -0.25 : dead ? 0.25 : s === 'spin' ? a * 0.55 : 0, bob = mov ? Math.abs(Math.sin(this.run)) * 2 : Math.sin(a * 0.07) * 0.7, low = s === 'tellLeap' || s === 'tellSpin' || dead ? 5 : s === 'stuck' ? 3 : 0;
    const L = s === 'spin' ? -17 : 0; const at = () => b.at(j, L - bob + low * 0.6, lean, 1, 1 - low * 0.02);
    const Y = (y: number) => y - L;
    at(); const wv = Math.sin(a * 0.1) * 2; // cola y capa
    b.curve([[-6, Y(-7)], [-16, Y(-3) + wv * 0.4], [-25, Y(-7) - wv], [-31, Y(-15) - wv]], 1.7, 0.7, SKIN);
    const cx = s === 'lunge' ? -14 : air ? -6 : mov ? -4 : 0; b.poly([[-4, Y(-26)], [4, Y(-25)], [1, Y(-5)], [-9 + cx, Y(-3) + wv * 0.5], [-14 + cx, Y(-6) - wv * 0.6]], CAPE); b.line(-13 + cx, Y(-6), -5, Y(-24), 0x7c98e0);
    if (n > 0) b.bite(-7 + cx * 0.7, Y(-9), 2.2); if (n > 1) b.bite(-12 + cx, Y(-4), 3, 4); if (n > 2) { b.bite(-5 + cx * 0.5, Y(-16), 2); b.bite(-5 + cx * 0.8, Y(-3), 2.4, 4); } if (n > 3) b.bite(-10 + cx * 0.8, Y(-13), 3); // la capa se va haciendo jirones
    // piernas
    if (s !== 'spin') b.at(j, 0); const st = mov ? Math.sin(this.run) * 6 : 0, sp = s === 'lunge' ? 11 : s === 'stuck' || s === 'cut' ? 6 : 3;
    if (air) { at(); b.curve([[-2, Y(-9)], [-7, Y(-5)], [-9, Y(1)]], 2.6, 1.6, FUR); b.curve([[3, Y(-9)], [7, Y(-7)], [4, Y(-1)]], 2.6, 1.6, FUR); }
    else for (const [o, k] of [[-sp, 1], [sp, -1]]) { b.curve([[o * 0.4 + lean * 3, -9], [o + st * k * 0.5, -5], [o + st * k, -1.5]], 2.8, 1.8, FUR); b.ell(o + st * k + 1.5, -1.2, 3.4, 1.5, SKIN); }
    at();
    b.ell(-0.5, Y(-15), 7, 9, FUR); b.ell(2, Y(-13), 4.4, 6.5, [0x6e6270, 0xa89a98, 0xd0c4bc]); b.cap(-6, Y(-10), 6, Y(-9), 1.3, 1.3, 0x8a5a2c); b.px(1, Y(-10), 0xffe27a); b.px(2, Y(-10), 0xffe27a);
    b.ell(-5, Y(-30), 3.6, 4, FUR); b.ell(3, Y(-26), 7.4, 6, FUR); b.poly([[6, Y(-31)], [18, Y(-24)], [16, Y(-21)], [5, Y(-20)]], FUR); // cabeza
    b.ell(17.5, Y(-23.5), 1.7, 1.6, 0xe08088); b.px(13, Y(-20), 0xfff4dc); b.px(13, Y(-19), 0xfff4dc); b.line(12, Y(-22), 18, Y(-18), 0xb0a0a0); b.line(12, Y(-22), 19, Y(-21), 0xb0a0a0);
    b.ell(-3, Y(-31), 3.6, 4, SKIN); b.px(-6, Y(-34), 0x26212e); // oreja mordida
    if (dead) { b.line(5, Y(-28), 8, Y(-25), 0xffe27a); b.line(8, Y(-28), 5, Y(-25), 0xffe27a); } else { b.ell(7, Y(-27), 1.9, 1.7, tell ? 0xffffff : 0xffc83a); b.px(8, Y(-27), 0x26212e); b.line(4, Y(-30), 9, Y(-28.5), 0x26212e); }
    if (n > 0) b.scar([[9, Y(-26)], [13, Y(-22)]], 0xc04a50, 0xf0b0a8); if (n > 1) { b.scar([[11, Y(-27)], [15, Y(-23)]], 0xc04a50, 0xf0b0a8); b.scar([[-3, Y(-19)], [3, Y(-12)]], 0x26212e, 0xd0c4bc); } if (n > 2) b.tape(1, Y(-14), 0.8);
    if (n > 3) { b.ell(3, Y(-33), 4, 3.4, [0xa84a50, 0xe89080, 0xffc0b0]); b.tape(4, Y(-33), 0.8); for (const q of [-3, 0, 7]) b.line(q, Y(-31), q - 2, Y(-35), 0x6e6270); } // sin sombrero y con un chichón
    else { b.ell(3, Y(-32), 11, 2.4, HAT, 0.08); b.ell(1, Y(-35), 6.4, 4, HAT); b.cap(-4, Y(-33), 7, Y(-32.4), 0.9, 0.9, 0xc42a3a); // sombrero y pluma
    b.curve(n > 1 ? [[-3, Y(-35)], [-8, Y(-39) + wv * 0.4], [-9, Y(-33) + wv]] : [[-3, Y(-35)], [-9, Y(-41) + wv * 0.4], [-16, Y(-40) + wv]], 1.8, 0.8, [0xb8a890, 0xf4e8d0, 0xffffff]); if (n > 2) { b.bite(13, Y(-32), 3); b.bite(3, Y(-39), 2.4); } }
    // brazo y tenedor
    let ang = -0.75, hx = 7, hy = -14;
    if (s === 'tellLunge') { ang = 0.12; hx = 0; hy = -15; } else if (s === 'lunge') { ang = -0.5; hx = 11; hy = -15; } else if (s === 'tellCut') { ang = -2.3; hx = 1; hy = -21; }
    else if (s === 'cut') { const k = Math.min(1, this.t / 6), o = this.n % 2; ang = o ? -2.0 + k * 2.5 : 1.0 - k * 2.4; hx = 8; } else if (s === 'aim') { ang = 0.9; hx = 4; hy = -18; } else if (s === 'dive') { ang = 0; hx = 8; } else if (s === 'stuck') { ang = 1.25; hx = 10; hy = -22; } else if (s === 'tellThrow') { ang = -2.7; hx = -3; hy = -22; } else if (s === 'spin') { ang = 0; hx = 6; } else if (dead) { ang = 0.5; hy = -9; }
    b.curve([[-1, Y(-20)], [hx * 0.5, Y(hy + 2)], [hx, Y(hy)]], 2.3, 1.7, FUR);
    if (this.armed) { const c = Math.cos(lean), n = Math.sin(lean), X = hx, V = Y(hy); b.at(j + X * c - V * n, L - bob + X * n + V * c, lean + ang); fork(b, -9, 0); if (n > 2) b.bite(23, -4, 4, 2); if (n > 3) b.bite(25, 0, 2.6, 1.8); at(); } // al tenedor le faltan dientes
    b.ell(hx, Y(hy), 2, 2, SKIN);
    if (s === 'cut' && this.t < 9) for (let y = -22; y <= 20; y++) for (let x = 0; x < 34; x++) { const r = Math.hypot(x, y), e = 36, th = 11 * (1 - this.t / 9) * Math.cos((Math.atan2(y, x) / 1.4) * 1.5); if (r < e && r > e - th && Math.abs(Math.atan2(y, x)) < 1.4) { b.at(); b.px(8 + x, -16 + y, r > e - th / 2 ? 0xffffff : 0xb8c4dc); } }
    finish(b, g, this, this.x, this.y, this.face < 0, w, 0x0c0a16);
    if ((s === 'tellLunge' || s === 'tellCut' || s === 'aim') && this.t > 4) glint(g, this.x + this.face * (s === 'tellLunge' ? 30 : 12), this.y - (s === 'tellLunge' ? 14 : 40), this.t);
    if (s === 'stun') stars(g, this.x, this.y - 44, this.t);
  }
}
