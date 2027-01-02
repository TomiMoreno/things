import { Buf, clamp, type Ctx, type Ramp } from '../px';
import { Boss, FY, box, finish, stars, type Hit, type World } from '../world';

const SHELL: Ramp = [0x4a1c14, 0x7a3218, 0xb05a24, 0xe09a48, 0xf8d088], DARK: Ramp = [0x34140f, 0x6a2c18, 0x9a4a22], CAP: Ramp = [0x7a1628, 0xc42a3a, 0xf06a60, 0xffc0a8];
let B: Buf;

/** 1. Doña Cuca: embiste, salta y patea migas. Enseña a leer avisos y castigar. */
export class Cuca extends Boss {
  leg = 0; wing = 0; n = 0;
  bits = [0xe09a48, 0x7a3218, 0xf8d088];
  constructor() { super(); this.setHp(56); this.stunAt = 15; this.phases = [0.55]; }
  hurt() { return [box(this.x, this.y - 13, 25, 12)]; }
  hits(): Hit[] { return this.harmless ? [] : [box(this.x, this.y - 11, 20, 9)]; }
  ai(w: World) {
    const p = w.p, d = p.x - this.x, rage = this.stage > 1; this.wing *= 0.85; this.harmless = this.state === 'stun';
    switch (this.state) {
      case 'idle':
        this.look(w); this.fall(); this.vx = this.face * 0.55; this.x += this.vx; this.leg += 0.2; this.wall(w, 30);
        if (this.t > (rage ? 34 : 48)) this.set(this.pick(w, { tellRun: 3, tellHop: 3, tellCrumb: Math.abs(d) > 70 ? 3 : 1, ...(rage ? { tellFly: 3 } : {}) }));
        break;
      case 'tellRun': if (this.t === 1) { this.look(w); w.snd('tell'); } this.leg += 0.6; if (this.t > (rage ? 28 : 36)) { this.set('run'); this.n = rage ? 1 : 0; w.snd('dash'); } break;
      case 'run':
        this.vx = this.face * (rage ? 4.4 : 3.8); this.x += this.vx; this.leg += 0.7; if (this.t % 4 === 0) w.dust(this.x - this.face * 20, FY, 3);
        if (this.wall(w, 30)) { if (this.n-- > 0) { this.face *= -1; this.t = 0; w.quake(4); w.snd('boom'); break; } this.set('bonk'); w.quake(6); w.snd('boom'); this.vy = -2.4; if (rage) for (let i = 0; i < 4; i++) w.add('crumb', w.rr(30, w.W - 30), -8, 0, 0.5, { g: 0.09, delay: 26 + i * 9 }); }
        break;
      case 'bonk': this.fall(); if (this.t < 14) this.x -= this.face * 1.2; if (this.t > (rage ? 46 : 60)) this.set('idle'); break;
      case 'tellHop': if (this.t === 1) { this.look(w); w.snd('tell'); } if (this.t > 24) { this.leap(clamp(p.x, 34, w.W - 34), 40, 0.27); this.set('hop'); w.snd('jump'); } break;
      case 'hop': this.x += this.vx; this.wing = 1; this.wall(w, 30); if (this.fall(0.27) && this.t > 5) { w.quake(5); w.snd('boom'); w.dust(this.x, FY, 14); w.shocks(this.x, rage ? 3 : 2.3, 6); this.set('rest'); } break;
      case 'rest': this.fall(); if (this.t > (rage ? 26 : 36)) this.set('idle'); break;
      case 'tellCrumb': if (this.t === 1) { this.look(w); w.snd('tell'); } this.leg += 0.3;
        if (this.t === 26 || (rage && this.t === 44)) { w.snd('shoot'); for (let i = 0; i < 3; i++) w.add('crumb', this.x + this.face * 22, this.y - 16, clamp(d / 62, -3.4, 3.4) + (i - 1) * 0.8, -3.6 - i * 0.35, { g: 0.13 }); }
        if (this.t > (rage ? 66 : 54)) this.set('idle'); break;
      case 'tellFly': this.wing = 1; if (this.t === 1) w.snd('tell'); this.y = FY - Math.min(1, this.t / 34) * 86; this.x += (this.x < w.W / 2 ? -1 : 1) * 1.8; this.wall(w, 34); this.face = this.x < w.W / 2 ? 1 : -1; if (this.t > 60) this.set('fly'); break;
      case 'fly':
        this.wing = 1; this.x += this.face * 3.1; this.y = FY - 86 + Math.sin(this.t * 0.07) * 12; if (this.t % 17 === 0) { w.add('crumb', this.x, this.y, 0, 0, { g: 0.12 }); w.snd('shoot'); }
        if (this.wall(w, 34)) { this.vy = 0; this.vx = 0; this.set('hop'); } break;
      case 'stun': this.fall(); if (this.t > 115) this.set('idle'); break;
    }
  }
  onStun() { this.vy = -2; }
  draw(g: Ctx, w: World) {
    const b = (B ??= new Buf(170, 110, 80, 84)).clear(), n = this.wear, s = this.state, a = this.age, tell = s === 'tellRun' || s === 'tellCrumb' || s === 'change' || (s === 'intro' && w.pt > 45 && w.pt < 100);
    const down = s === 'stun' || s === 'bonk' && this.t < 40 || s === 'dead', rear = tell ? -0.28 : s === 'run' ? 0.06 : 0, sq = s === 'tellHop' ? 0.75 : s === 'rest' && this.t < 10 ? 0.8 : 1;
    const jig = tell ? Math.sin(a * 1.4) : 0, flip = s === 'stun';
    b.at(jig, flip ? -4 : 0, flip ? Math.PI : rear, 1, sq); if (flip) b.at(0, -24, Math.PI);
    for (const far of [1, 0]) for (let i = 0; i < 3; i++) { // patas
      const ph = this.leg + i * 2.1 + far * 3.1 + (flip ? a * 0.5 : 0), x = -12 + i * 11 + far * 3, k = Math.sin(ph) * (this.vy !== 0 && s === 'hop' ? 1 : 4), up = Math.max(0, Math.cos(ph)) * 3;
      b.curve([[x, -8], [x + (i - 1) * 6 + k * 0.5, -10 - up * 0.4], [x + (i - 1) * 9 + k - 2, -up - (rear ? i * 2.6 : 0)]], 1.7, 0.8, far ? 0x4a1c14 : DARK);
    }
    if (this.wing > 0.3) for (const q of [0, 1]) { const f = Math.sin(a * 1.6 + q) * 0.5; b.ell(-14, -26 - f * 7, 21, 5, [0xa88a78, 0xe8d0b0, 0xfff4dc], 0.35 + f); }
    b.ell(-9, -13, 23, 9, SHELL, 0.05); b.curve([[-31, -11], [-10, -14], [8, -17]], 0.6, 0.6, 0x4a1c14); // élitros
    b.ell(-13, -18, 12, 2, 0xf8d088, -0.05); b.ell(-13, -17.4, 12, 1.7, 0xe09a48, -0.05);
    for (let i = 0; i < 4; i++) b.line(-22 + i * 9, -7, -24 + i * 9, -4, 0x4a1c14);
    if (n > 0) b.scar([[-23, -21], [-17, -17], [-19, -13], [-13, -9]], 0x34140f, 0xf8d088); if (n > 1) b.scar([[-6, -22], [-9, -17], [-3, -14], [-6, -8]], 0x34140f, 0xf8d088);
    if (n > 2) { b.poly([[-31, -10], [-40, -3], [-37, -1], [-27, -6]], [0xa88a78, 0xe8d0b0]); b.bite(-29, -16, 4.5, 3.4); b.scar([[-27, -14], [-22, -13], [-20, -9]], 0x34140f); } if (n > 3) { b.bite(-15, -22, 3.4, 2.4); b.tape(-5, -14, 0.9); }
    b.ell(13, -14, 10, 8.6, [0x6a2c18, 0xa85424, 0xe0a050, 0xf8d890]); b.ell(14, -15, 4, 3, 0x7a3218);
    b.ell(23, -12, 6.4, 6, DARK); // cabeza
    b.ell(25, -14, 2.6, 2.8, down ? 0x34140f : 0xffe27a); if (!down) { b.px(26, -14, 0x34140f); b.px(26, -13, 0x34140f); } else { b.line(24, -15, 26, -13, 0xffe27a); b.line(26, -15, 24, -13, 0xffe27a); }
    b.cap(27, -8, 29 + jig, -6, 1.2, 0.8, 0xb05a24); b.cap(24, -7, 25 - jig, -5, 1.2, 0.8, 0xb05a24);
    // corona: una chapita de botella
    if (n < 4) { const q = n > 2 ? 5 : n > 1 ? 2 : 0; b.poly([[15, -19 + q * 0.3], [28, -18 - q * 0.6], [26.5 - q * 0.8, -25 - q * 0.4], [17 - q, -26 + q * 0.5]], CAP); for (let i = 0; i < 5; i++) b.ell(15.6 + i * 3, -18.4 + q * (0.3 - i * 0.22), 1.4, 1.6, CAP); b.ell(21.5 - q * 0.5, -24, 2, 1.4, 0xffe0c0); if (n > 1) b.scar([[19, -25], [21, -22], [19, -20]], 0x7a1628); } // la corona se abolla, se tuerce y al final se cae
    else { b.ell(19, -20, 4, 3.4, [0xc05a50, 0xf0a080]); b.tape(20, -20, 0.8); b.line(21, -17, 28, -15, 0x34140f); }
    const wv = Math.sin(a * (tell ? 0.7 : 0.1)) * 4; // antenas
    b.curve(n > 1 ? [[25, -17], [33, -28 + wv * 0.4], [38, -30 + wv], [37, -23 + wv]] : [[25, -17], [33, -28 + wv * 0.4], [44, -31 + wv], [54, -24 + wv * 1.4]], 0.7, 0.5, 0x7a3218); b.curve(n > 3 ? [[23, -17], [28, -27], [32, -25 - wv]] : [[23, -17], [30, -32 - wv * 0.4], [40, -38 - wv], [51, -35 - wv]], 0.7, 0.5, 0x4a1c14);
    finish(b, g, this, this.x, this.y, this.face < 0, w);
    if (s === 'stun') stars(g, this.x, this.y - 34, this.t);
  }
}
