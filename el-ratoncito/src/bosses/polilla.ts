import { Buf, clamp, type Ctx, type Ramp } from '../px';
import { Boss, FY, box, finish, glint, stars, type Hit, type World } from '../world';

const CAPE: Ramp = [0x240818, 0x54102c, 0x90203c, 0xd04848], IN: Ramp = [0x5a1420, 0xc84020, 0xff9838, 0xffe890], FUR: Ramp = [0x8a7088, 0xd4bcc8, 0xfff4ec], BODY: Ramp = [0x180c1c, 0x34182e, 0x5c2c48];
let B: Buf;

/** Madame Polilla: elegante, aparece y desaparece, y todo lo que toca arde. (x,y) = pies. */
export class Polilla extends Boss {
  vis = 0; next = 'embestida'; dx = 0; dy = 0; n = 0; spin = 0; wings = 0;
  bits = [0xff9838, 0x54102c, 0xffe890];
  constructor() { super(); this.setHp(146); this.stunAt = 22; this.phases = [0.68, 0.36]; this.x = 320; this.introT = 150; this.changeT = 60; this.vis = 1; }
  intro(w: World) { this.wings = this.t > 60 && this.t < 120 ? Math.min(1, this.wings + 0.08) : this.wings * 0.9; if (this.t === 62) { w.snd('flame'); w.snd('screech'); w.quake(5); w.fx(50, this.x, this.y - 24, [0xff9838, 0xffe890, 0xd04848], 4, -0.03, 50); } }
  hurt() { return this.vis > 0.6 && this.state !== 'globo' ? [box(this.x, this.y - 21, 11, 20)] : []; }
  hits(): Hit[] { if (this.harmless || this.vis < 0.9) return []; const S = this.state; if (S === 'corre') return [{ ...box(this.x + this.face * 6, this.y - 13, 15, 11), par: true }]; if (S === 'gancho' || S === 'cae') return [box(this.x, this.y - 18, 11, 16)]; if (S === 'globo') return [box(this.x, this.y - 22, 21, 21)]; return []; }
  onParry(w: World) { this.punish(w, 7); if (this.state !== 'stun') { this.set('rest'); this.t = -14; } }
  onStun(w: World) { w.beams = []; this.vis = 1; this.vy = 0; }
  onChange(w: World) { w.projs = []; w.beams = []; this.vis = 1; w.snd('flame'); w.fx(60, this.x, this.y - 24, [0xff9838, 0xffe890, 0xd04848], 4, -0.03, 50); }
  changing(w: World) { this.wings = 1; this.y = Math.min(FY, this.y + 4); if (this.t === 59) { this.next = 'globo'; this.vis = 1; this.pasa(w); this.t = 0; this.state = 'pasa'; } }
  private pasa(w: World) { this.set('pasa'); w.snd('dash'); w.fx(20, this.x, this.y - 20, [0xd04848, 0xff9838, 0x240818], 2.4, -0.03, 34); }
  private fuego(w: World, x: number, h: number, warn: number, on = 24) { w.beam('pilar', x, FY, x, FY - h, warn, on, 7); }
  private emb(w: World, vx: number, vy: number, stay = false) { w.add('ember', this.x, this.y - 18, vx, vy, { g: 0.13, a: stay ? 1 : 0, hw: 4, hh: 4 }); }
  ai(w: World) {
    const p = w.p, S = this.state, st = this.stage, W = w.W, C = (x: number) => clamp(x, 24, W - 24); this.harmless = S === 'stun'; this.wings *= 0.92; const quick = st > 2 ? 0.75 : st > 1 ? 0.88 : 1, T = (n: number) => Math.round(n * quick);
    switch (S) {
      case 'idle': this.n = st; this.next = this.pick(w, { embestida: 4, picada: 4, polillas: 3, capa: 3, pilares: st > 1 ? 3.4 : 1.6 }); this.pasa(w); break;
      case 'pasa': // teletransporte
        this.vis = Math.max(0, this.vis - 0.12); if (this.t === T(26)) { const s = p.x < W / 2 ? 1 : -1; this.y = FY; this.vy = 0;
          if (this.next === 'embestida') this.x = C(p.x + (w.rnd() < 0.5 ? -1 : 1) * 120); if (this.next === 'picada') { this.x = C(p.x + (w.rnd() < 0.5 ? -62 : 62)); this.y = 84; } if (this.next === 'polillas') this.x = s > 0 ? W - 40 : 40; if (this.next === 'capa') this.x = C(p.x + (w.rnd() < 0.5 ? -46 : 46)); if (this.next === 'pilares') { this.x = W / 2 + s * 90; this.y = 104; } if (this.next === 'globo') { this.x = W / 2; this.y = 122; }
          this.look(w); w.snd('pop'); w.fx(16, this.x, this.y - 20, [0xd04848, 0xff9838, 0x240818], 2, -0.03, 30); this.set('llega'); } break;
      case 'llega': this.vis = Math.min(1, this.vis + 0.14); if (this.t > 8) this.set(this.next); break;
      case 'embestida': if (this.t === 1) w.snd('tell'); this.wings = 0.3; if (this.t > T(22)) { this.set('corre'); w.snd('dash'); } break;
      case 'corre': this.x += this.face * 6.4; if (st > 1 && this.t % 5 === 0) this.fuego(w, this.x - this.face * 14, 22, 3, 30); if (this.t % 3 === 0) w.dust(this.x, FY, 2); if (this.x < 22 || this.x > W - 22 || this.t > 24) { this.x = clamp(this.x, 22, W - 22); if (this.next === 'picada') this.set('rest'); else { this.set('gancho'); this.vy = -7.2; w.snd('flame'); } } break;
      case 'gancho': this.wings = 1; this.vy += 0.26; this.y += this.vy; if (this.vy > -0.4) { w.snd('shoot'); const N = st > 1 ? 6 : 5; for (let i = 0; i < N; i++) this.emb(w, (i - (N - 1) / 2) * 1.15, -1.4 - (i % 2) * 0.6, st > 1); this.set('rest0'); } break;
      case 'rest0': this.vy = Math.min(4, this.vy + 0.22); if (this.fall(0) || this.y >= FY) { this.y = FY; this.set('rest'); } break;
      case 'rest': this.y = Math.min(FY, this.y + 4); if (this.t > (st > 2 ? 24 : 34)) this.set('idle'); break;
      case 'picada': if (this.t === 1) w.snd('tell'); this.look(w); this.wings = 1; if (this.t > T(20)) { const q = Math.hypot(p.x - this.x, p.y - this.y) || 1; this.dx = ((p.x - this.x) / q) * 7.4; this.dy = Math.max(4, ((p.y - this.y) / q) * 7.4); this.set('cae'); w.snd('dash'); } break;
      case 'cae': this.x = clamp(this.x + this.dx, 22, W - 22); this.y += this.dy; if (this.y >= FY) { this.y = FY; w.quake(5); w.snd('boom'); w.dust(this.x, FY, 14); if (st > 1) for (const s of [-1, 1]) this.fuego(w, this.x + s * 34, 60, 18, 18); this.look(w); this.set('frena'); } break;
      case 'frena': if (this.t > T(16)) { this.set('corre'); w.snd('dash'); } break;
      case 'polillas': { this.look(w); this.wings = 0.7; if (this.t === 1) w.snd('tell'); const E = T(32), N = 3 + st; if (this.t % E === 20 && this.t < E * N) { const i = Math.floor(this.t / E); w.snd('shoot'); w.add('moth', this.x + this.face * 16, i % 2 ? FY - 36 : FY - 13, this.face * 3.2, 0, { hw: 7, hh: 5, ref: i % 2 === 1, pw: 5, brk: i % 2 === 0, floor: 'pass', life: 200 }); if (st > 1 && i % 2) w.add('moth', this.x + this.face * 16, FY - 13, this.face * 2.5, 0, { hw: 7, hh: 5, floor: 'pass', life: 200 }); } if (this.t > E * N + 10) this.set('idle'); break; }
      case 'capa': // se envuelve y brotan púas alternadas: hay que pararse en el hueco
        if (this.t === 1) w.snd('tell'); { const V = st > 1 ? 3 : 2; for (let v = 0; v < V; v++) if (this.t === 6 + v * T(44)) for (let i = -6; i <= 6; i++) { const x = this.x + i * 44 + (v % 2 ? 22 : 0); if (x > 6 && x < W - 6 && Math.abs(x - this.x) > 5) w.beam('pua', x, FY, x, FY - 46, T(36), 14, 7); } if (this.t > 6 + V * T(44) + 12) this.set('rest'); } break;
      case 'pilares': this.wings = 0.8; this.y = 104 + Math.sin(this.t * 0.08) * 5; if (this.t === 1) w.snd('tell'); { const E = T(26), N = 4 + st; if (this.t % E === 8 && this.t < E * N) { this.fuego(w, clamp(p.x + p.vx * 9, 10, W - 10), 170, 34, 22); if (st > 2 && Math.floor(this.t / E) % 2) this.fuego(w, clamp(p.x + (p.x < W / 2 ? 80 : -80), 10, W - 10), 170, 34, 22); } if (this.t > E * N + 34) this.set('rest'); } break;
      case 'globo': { this.wings = 0.4; this.y = 122 + Math.sin(this.t * 0.06) * 4; const E = st > 2 ? 17 : 21; if (this.t === 1) w.snd('roar'); if (this.t > 30 && this.t < 250 && this.t % E === 0) { w.snd('shoot'); const N = 9; this.spin += 0.29; for (let i = 0; i < N; i++) { const a = this.spin + (i / N) * 6.283; w.add('ember', this.x + Math.cos(a) * 18, this.y - 22 + Math.sin(a) * 18, Math.cos(a) * 1.75, Math.sin(a) * 1.75, { hw: 4, hh: 4, floor: 'pass', life: 190 }); } } if (this.t > 286) this.set('rest0'); break; }
      case 'stun': this.y = Math.min(FY, this.y + 4); if (this.t > 120) this.set('idle'); break;
    }
  }
  draw(g: Ctx, w: World) {
    if (this.vis <= 0.05) return; const b = (B ??= new Buf(150, 130, 75, 100)).clear(), n = this.wear, S = this.state, a = this.age, dead = S === 'stun' || S === 'dead', run = S === 'corre', W = this.wings, j = S === 'embestida' || S === 'picada' ? Math.sin(a * 1.4) * 0.7 : 0, fl = Math.sin(a * 0.4), tilt = run ? 0.6 : S === 'cae' ? 0.7 : dead ? 0.22 : S === 'embestida' ? 0.18 : 0, low = dead ? 7 : S === 'embestida' ? 4 : 0;
    if (S === 'globo') { const r = 21 + Math.sin(a * 0.3) * 1.6; b.at(0, -22); for (let i = 0; i < 10; i++) { const q = i * 0.628 + a * 0.03; b.cap(Math.cos(q) * r * 0.8, Math.sin(q) * r * 0.8, Math.cos(q) * (r + 7), Math.sin(q) * (r + 7), 3, 1, CAPE); } b.ell(0, 0, r, r, CAPE); b.ell(0, 2, r * 0.7, r * 0.6, IN); for (const d of [-1, 1]) { b.ell(d * 7, -5, 4.6, 5.4, 0xfff4b0); b.ell(d * 7, -4, 2, 3, 0x54102c); } b.poly([[-6, 6], [6, 6], [0, 11]], 0x54102c); finish(b, g, this, this.x, this.y, false, w, 0x16060e); return; }
    b.at(j, low, tilt, 1, 1, 0, -14);
    // alas como capa: cerradas envuelven, abiertas muestran ojos de fuego
    const wrap = S === 'capa'; for (const d of [-1, 1]) { const o = wrap ? 0 : W, X = d * (9 + o * 30), Y = -36 - o * (8 + fl * 5); if (o > 0.12) { b.poly([[d * 2, -34], [X, Y], [X + d * 3, Y + 12], [d * (10 + o * 16), -20 + fl * 2], [d * 4, -14]], IN); b.ell(X * 0.68, Y + 11, 4 + o * 2, 4 + o * 2, CAPE); b.ell(X * 0.68, Y + 11, 2, 2, 0xffe890); b.poly([[d * 3, -20], [d * (10 + o * 18), -16 + fl * 2], [d * (8 + o * 12), -2 + fl], [d * 3, -6]], CAPE); } b.poly([[d * 1, -33], [d * 8, -31], [d * (9 + (run ? 0 : 2)), -14], [d * 11, -2 + fl], [d * 5, -4], [d * 1, -10]], CAPE); b.line(d * 8, -30, d * 10, -3 + fl, 0xd04848); }
    const hole = (x: number, y: number, r: number) => { b.ell(x, y, r + 1.3, r + 1.3, [0x54102c, 0xff9838]); b.bite(x, y, r); }, o = wrap ? 0 : W; // las alas se le queman
    if (n > 0) hole(-(8 + o * 13), -13 - o * 2, 1.6 + o); if (n > 1) { hole(8 + o * 15, -26 - o * 6, 1.6 + o * 1.4); hole(7, -7, 1.6); } if (n > 2) { hole(-(8 + o * 20), -31 - o * 8, 1.5 + o * 1.6); hole(9 + o * 12, -10, 1.8 + o); } if (n > 3) { hole(-(10 + o * 30), -36 - o * 6, 2 + o * 3); hole(10 + o * 29, -34 - o * 6, 2 + o * 2.4); hole(-8, -4, 2); }
    if (run || S === 'cae') b.poly([[-6, -32], [-30, -28 + fl * 3], [-38, -18 - fl * 2], [-26, -12], [-6, -8]], CAPE);
    if (!wrap) { b.ell(0, -18, 5, 14, BODY); for (let i = 0; i < 4; i++) b.line(-3, -24 + i * 5, 3, -24 + i * 5, 0x90203c); for (const d of [-1, 1]) b.cap(d * 2, -6, d * 3, -1, 1.4, 1, BODY); } else b.ell(0, -17, 10.5, 16, CAPE);
    b.ell(0, -32, 9, 5, FUR); for (let i = -2; i <= 2; i++) b.ell(i * 3.6, -29 + Math.abs(i) * -0.8, 2.6, 3.4, FUR); if (n > 1) b.ell(-6, -31, 2.6, 2, [0x2a1420, 0x5a3a44]); if (n > 2) { b.ell(5, -28, 2.8, 2.2, [0x2a1420, 0x5a3a44]); b.ell(0, -31, 1.6, 1.4, 0x2a1420); } // estola, chamuscada
    b.ell(1, -40, 7.4, 6.6, FUR); for (const d of [-1, 1]) { const x = 1 + d * 3.4; if (dead) { b.line(x - 2, -42, x + 2, -38, 0x54102c); b.line(x + 2, -42, x - 2, -38, 0x54102c); } else { b.ell(x + 0.6, -40, 2.7, 3.2, [0x90203c, 0xe83c38]); b.px(x, -42, 0xffffff); } if (n > 1 && d < 0 || n > 3) { b.curve([[1 + d * 2, -46], [1 + d * 6, -51 + fl], [1 + d * 9, -47 + fl]], 1, 0.6, 0xd4bcc8); continue; } b.curve([[1 + d * 2, -46], [1 + d * 7, -53 + fl], [1 + d * 13, -55 + fl * 2]], 1, 0.6, 0xd4bcc8); for (let i = 0; i < 4; i++) b.line(1 + d * (5 + i * 2.4), -51 - i, 1 + d * (6 + i * 2.6), -47 - i + fl, 0xd4bcc8); }
    if (n > 2) b.tape(-2, -45, 0.8); if (n > 3) b.scar([[4, -46], [6, -42], [4, -37]], 0x90203c, 0xfff4ec);
    if (S === 'polillas' || S === 'pilares') { b.cap(4, -26, 14, -31, 1.6, 1.2, BODY); b.ell(16, -33, 3.4, 4 + fl, IN); } else if (S === 'embestida' || run) b.cap(4, -24, 13, -22, 1.6, 1, BODY);
    if (this.vis < 1) for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (((x * 7 + y * 13) % 17) / 17 > this.vis) b.d[y * b.w + x] = 0;
    finish(b, g, this, this.x, this.y, this.face < 0, w, 0x16060e); if (S === 'embestida' || S === 'frena') glint(g, this.x + this.face * 16, this.y - 20, this.t); if (S === 'stun') stars(g, this.x, this.y - 58, this.t);
  }
}
