import { Buf, clamp, type Ctx, type Ramp } from '../px';
import { Boss, FY, box, stars, type Box, type Hit, type Proj, type World } from '../world';

const LIT: Ramp = [0x241a38, 0x3e2e5a, 0x614a84, 0x8c70b0, 0xc0a4dc], DIM: Ramp = [0x1a1228, 0x271c3a, 0x36284e, 0x483664], PAD: Ramp = [0xa04a68, 0xe08098, 0xffb8c0], EYE: Ramp = [0x7a9a10, 0xc8dc28, 0xf4ff8a], WHT: Ramp = [0xa89cb8, 0xe4dcea, 0xffffff];
let A: Buf;
interface Paw { x: number; y: number; s: 'up' | 'aim' | 'fall' | 'floor' | 'sweep'; t: number }

/**
 * El Gato: siempre gigante, detrás de la alfombra. Tres fases:
 * 1. Patas y mordisco. 2. Juega: ovillos que hay que saltar o devolver (peloteo), aplauso y cola.
 * 3. Furioso: zarpazos que cruzan la pantalla, bolas de pelo y golpes en ráfaga.
 */
export class Gato extends Boss {
  paw: Paw[] = [{ x: 64, y: 96, s: 'up', t: 0 }, { x: 320, y: 96, s: 'up', t: 0 }];
  hx = 192; hy = 80; n = 0; cur = 0; open = 0; rally = 0; swat = 0;
  bits = [0x8c70b0, 0xc0a4dc, 0x614a84];
  constructor() { super(); this.setHp(205); this.stunAt = 24; this.x = 192; this.introT = 160; this.phases = [0.68, 0.34]; this.changeT = 100; }
  intro(w: World) { this.hy = 80 + Math.max(0, 60 - this.t) * 2; if (this.t === 70) { w.snd('meow'); w.snd('roar'); w.quake(8); } this.open = this.t > 68 && this.t < 125 ? 1 : this.open * 0.8; }
  private low() { return this.state === 'bitten' || this.state === 'stun'; }
  aim() { return { x: this.hx, y: this.hy + 4 }; }
  hurt(): Box[] { const r = this.paw.filter(q => q.s === 'floor' || q.s === 'sweep').map(q => box(q.x, FY - 16, 23, 16)); if (this.low() || this.state === 'bite') r.push(box(this.hx, this.hy + 8, 42, 36)); return r; }
  hits(): Hit[] { if (this.harmless) return []; const r: Hit[] = this.paw.filter(q => q.s === 'fall' || q.s === 'sweep').map(q => box(q.x, q.y - 14, 19, 13)); if (this.state === 'bite') r.push(box(this.hx, this.hy + 10, 34, 34)); return r; }
  canStun() { return super.canStun() && this.state !== 'rally' && this.state !== 'bitten'; }
  onStun(w: World) { this.hx = clamp(this.hx, 90, 294); w.beams = []; }
  onChange(w: World) { w.projs = w.projs.filter(q => q.own); w.beams = []; for (const q of this.paw) { q.s = 'up'; q.t = 0; } w.snd('meow'); w.darkTo = this.stage === 3 ? 0.3 : 0; }
  changing(w: World) { this.harmless = false; this.open = 1; this.home(w); if (this.t % 18 === 0) w.quake(6); if (this.t === 50) w.snd('roar'); }
  private home(w: World) { this.hx += (192 + clamp((w.p.x - 192) * 0.12, -20, 20) - this.hx) * 0.05; this.hy += (80 + Math.sin(this.age * 0.04) * 2 - this.hy) * 0.06; for (const [i, q] of this.paw.entries()) if (q.s === 'up') { q.x += ((i ? 322 : 62) - q.x) * 0.07; q.y += (100 + Math.sin(this.age * 0.05 + i * 2) * 5 - q.y) * 0.07; } }
  private slam(i: number) { const q = this.paw[i]; q.s = 'aim'; q.t = 0; this.cur = i; }
  private toSide(i: number, x: number) { const q = this.paw[i]; q.s = 'floor'; q.t = 0; q.x += (x - q.x) * 0.13; q.y += (FY - q.y) * 0.13; }

  ai(w: World) {
    const p = w.p, st = this.stage, fast = st > 1, S = this.state, near = p.x < 192 ? 0 : 1; this.open *= 0.88; if (this.swat > 0) this.swat--;
    if (!['bite', 'bitten', 'stun', 'tellBite'].includes(S)) this.home(w);
    else for (const [i, q] of this.paw.entries()) if (q.s === 'up') { q.x += ((i ? 322 : 62) - q.x) * 0.07; q.y += (100 - q.y) * 0.07; }
    for (const q of this.paw) { q.t++;
      if (q.s === 'aim') { q.x += clamp((p.x - q.x) * 0.17, -4.8, 4.8); q.y += (56 - q.y) * 0.15; if (q.t > (S === 'frenesi' ? 24 : fast ? 29 : 36)) { q.s = 'fall'; q.t = 0; w.snd('dash'); } }
      if (q.s === 'fall') { if (q.t > 6) q.y += Math.min(11, (q.t - 6) * 2.4); else q.y -= 1; if (q.y >= FY) { q.y = FY; q.s = 'floor'; q.t = 0; w.quake(7); w.snd('boom'); w.dust(q.x, FY, 16); if (fast && S !== 'frenesi') w.shocks(q.x, 2.8, 6); } }
      if (q.s === 'floor' && q.t > (S === 'frenesi' ? 30 : 50)) { q.s = 'up'; q.t = 0; } }
    switch (S) {
      case 'idle': if (this.t > [44, 26, 15][st - 1] && this.paw.every(q => q.s === 'up')) { this.n = fast ? 4 : 3;
        this.set(this.pick(w, st === 1 ? { slam: 4, tellSweep: 3, tellBite: 3 } : st === 2 ? { bolas: 4, tellBall: 4, tellClap: 3, cola: 2.6, slam: 2, tellBite: 1.6 } : { garras: 4, tellBall: 3.4, frenesi: 3, pelos: 2.4, bolas: 2.4, tellClap: 2, cola: 2 })); } break;
      case 'slam': if (this.t % (fast ? 40 : 50) === 1) { if (this.n-- > 0) { this.slam(this.n === (fast ? 3 : 2) ? near : 1 - this.cur); w.snd('tell'); } else this.set('idle'); } break;
      case 'tellSweep': if (this.t === 1) { this.cur = 1 - near; w.snd('tell'); } this.toSide(this.cur, this.cur ? 352 : 32); if (this.t > 40) { const q = this.paw[this.cur]; q.y = FY; q.s = 'sweep'; w.snd('dash'); this.set('sweep'); } break;
      case 'sweep': { const q = this.paw[this.cur], d = this.cur ? -1 : 1; q.x += d * Math.min(5, this.t * 0.6); if (this.t % 3 === 0) w.dust(q.x, FY, 3); if (q.x < 30 || q.x > 354) { q.s = 'floor'; q.t = 8; w.quake(3); this.set('idle'); } break; }
      case 'tellBite': if (this.t === 1) w.snd('meow'); this.open = 1; this.hx += clamp((clamp(p.x, 80, 304) - this.hx) * 0.09, -3.2, 3.2); this.hy += (62 - this.hy) * 0.1; if (this.t > (fast ? 40 : 48)) { this.set('bite'); this.vy = 1; } break;
      case 'bite': this.vy += 0.75; this.hy += this.vy; if (this.hy >= FY - 44) { this.hy = FY - 44; this.open = 0; w.quake(8); w.snd('boom'); w.dust(this.hx, FY, 24); if (fast) for (const s of [-1, 1]) w.add('shock', this.hx + s * 40, FY - 7, s * 2.8, 0, { hw: 6, hh: 7, brk: false, pogo: false, floor: 'pass' }); this.set('bitten'); } break;
      case 'bitten': this.hy += (FY - 44 - this.hy) * 0.14; if (this.t > (fast ? 60 : 74)) this.set('idle'); break;
      // Fase 2: jugar con la comida
      case 'tellBall': if (this.t === 1) { this.cur = 1 - near; w.snd('tell'); this.rally = st === 2 ? 1 : 2; } this.toSide(this.cur, this.cur ? 348 : 36); if (this.t === 44) { this.bat(w, true, 3.4); this.set('rally'); } break;
      case 'bolas': { // tres ovillos: rodando, a los saltos y uno celeste para devolver
        if (this.t === 1) { this.cur = 1 - near; w.snd('tell'); this.rally = 0; } if (this.t < 150) this.toSide(this.cur, this.cur ? 348 : 36); const e = fast && st === 3 ? 38 : 46;
        if (this.t === 38 || this.t === 38 + e) this.bat(w, false, this.t === 38 ? 3.8 : 2.9, this.t !== 38); if (this.t === 38 + e * 2) { this.bat(w, true, 4); this.set('rally'); } break; }
      case 'rally': { for (const o of w.projs) if (o.k === 'ball' && !o.own && o.g === 0 && o.y > FY - 11) { o.y = FY - 11; o.vy = 0; o.vx = (o.vx < 0 ? -1 : 1) * Math.max(3.4, Math.abs(o.vx)); }
        const q = w.projs.find(o => o.k === 'ball' && (o.ref || o.own)); if (!q) { if (this.t > 20) this.set('idle'); break; } if (q.own) this.volley(w, q); break; }
      case 'tellClap': if (this.t === 1) w.snd('tell'); this.toSide(0, 30); this.toSide(1, 354); if (this.t > 42) { for (const q of this.paw) { q.y = FY; q.s = 'sweep'; } w.snd('dash'); this.set('clap'); } break;
      case 'clap': for (const [i, q] of this.paw.entries()) q.x += (i ? -1 : 1) * Math.min(5.6, this.t * 0.5); if (this.t % 3 === 0) for (const q of this.paw) w.dust(q.x, FY, 2); if (this.paw[0].x > 168) { for (const q of this.paw) { q.s = 'floor'; q.t = -14; } w.quake(8); w.snd('boom'); w.ring(192, FY - 16, 0xffffff, 40); this.set('idle'); this.t = -30; } break;
      case 'cola': if (this.t === 1) w.snd('meow'); if (this.t % 30 === 10 && this.t < 30 * (st + 2)) w.beam('cola', clamp(p.x + p.vx * 8, 14, 370), FY, clamp(p.x + p.vx * 8, 14, 370), FY - 84, 32, 24, 7); if (this.t === 70) this.slam(near); if (this.t > 30 * (st + 2) + 40) this.set('idle'); break;
      // Fase 3: furia
      case 'garras': { const e = 50; if (this.t === 1) w.snd('meow'); if (this.t % e === 6 && this.t < e * 3) { const k = Math.floor(w.rnd() * 3), G = (a: number, b: number, c: number, d: number) => w.beam('garra', a, b, c, d, 40, 8, 5); w.snd('tell'); if (k === 0) { G(60, 20, 330, FY); G(324, 20, 54, FY); } else if (k === 1) { G(-10, FY - 8, 394, FY - 16); G(-10, FY - 70, 394, FY - 62); } else { const o = clamp(p.x, 60, 324); for (const d of [-88, 0, 88]) G(o + d - 14, 14, o + d + 14, FY); } } this.swat = this.t % e > 40 ? 8 : this.swat; if (this.t === e * 3 + 6) { this.slam(0); this.slam(1); this.paw[0].x = 90; this.paw[1].x = 294; } if (this.t > e * 3 + 40) { this.set('idle'); this.t = -30; } break; }
      case 'frenesi': if (this.t % 25 === 1) { if (this.t < 25 * 6) { this.slam(1 - this.cur); w.snd('tell'); } else if (this.t > 25 * 7) this.set('tellBite'); } break;
      case 'pelos': if (this.t === 1) w.snd('croak'); if (this.t > 24 && this.t < 90) this.open = 1; if (this.t === 32 || this.t === 54 || this.t === 76) { w.snd('shoot'); const i = (this.t - 32) / 22, d = p.x < this.hx ? -1 : 1; w.add('hairball', this.hx, this.hy + 26, d * (1.2 + i * 0.75), -1.5, { g: 0.15, a: 3.6 + i * 0.4, floor: 'bounce', hw: 6, hh: 6, brk: false, life: 260 }); } if (this.t === 70) this.slam(near); if (this.t > 120) this.set('idle'); break;
      case 'stun': this.hy += (FY - 42 - this.hy) * 0.15; for (const q of this.paw) if (q.s !== 'floor') q.s = 'up'; if (this.t > 130) this.set('idle'); break;
    }
  }
  private bat(w: World, ref: boolean, v: number, hop = false) { const d = this.cur ? -1 : 1, q = this.paw[this.cur]; this.swat = 8; w.snd('throw'); w.dust(q.x + d * 20, FY, 8); w.add('ball', q.x + d * 26, FY - 11, d * v, hop ? -3.6 : 0, { hw: 10, hh: 10, ref, brk: false, floor: hop ? 'bounce' : 'pass', g: hop ? 0.18 : 0, a: 3.9, life: 220 }); }
  /** Peloteo: el ovillo devuelto vuela a la cara; el gato lo manotea hasta que no llega. */
  private volley(w: World, q: Proj) {
    const dx = this.hx - q.x, dy = this.hy + 4 - q.y, d = Math.hypot(dx, dy) || 1; q.vx = (dx / d) * 7.5; q.vy = (dy / d) * 7.5; if (d > 36) return;
    if (this.rally > 0) { this.rally--; this.swat = 10; q.own = false; q.ref = true; q.hit = false; q.life = 240; const X = w.p.x - q.x, Y = FY - 11 - q.y, L = Math.hypot(X, Y) || 1, v = this.rally ? 4.2 : 4.9; q.vx = (X / L) * v; q.vy = (Y / L) * v; w.snd('hit'); w.snd('throw'); w.quake(4); w.ring(q.x, q.y, 0xffffff, 20); }
    else { q.life = 0; w.popFx(q); w.fx(30, this.hx, this.hy, [0xa8f0f4, 0xffffff, 0x38a8c8], 3.4); this.set('bitten'); this.t = -70; this.damage(w, 9, this.hx, this.hy); w.hitstop = 10; w.quake(9); w.snd('meow'); }
  }
  /** Capa de fondo: la cabeza gigante y las patas de la etapa 1. */
  drawBack(g: Ctx, w: World) {
    const gone = this.state === 'dead' ? w.pt * w.pt * 0.012 : 0; if (gone > 170) return;
    const b = (A ??= new Buf(384, 216)).clear(), n = this.wear, dead = this.state === 'stun' || this.state === 'dead', lit = this.low() || this.state === 'dead' || this.state === 'bite', C = lit ? LIT : DIM, X = this.hx, Y = this.hy + gone, a = this.age, IR: Ramp = this.stage === 3 ? [0xa83010, 0xf08018, 0xffe060] : EYE;
    b.at(X * 0.4 + 115, 206); b.ell(0, 0, 98, 82, DIM); b.at(); b.cap(X, Math.min(Y + 14, 170), X * 0.4 + 115, 176, 38, 62, DIM); // lomo y cuello
    b.at(X, Y);
    for (const d of [-1, 1]) { b.poly([[d * 18, -34], [d * 56, -14], [d * 54, -66]], C); b.poly([[d * 30, -34], [d * 50, -22], [d * 50, -54]], lit ? PAD : [0x4a2844, 0x5e3450]); }
    b.ell(0, 0, 60, 43, C); for (const x of [-12, 0, 12]) b.cap(x, -40, x * 0.7, -26, 2.4, 1, C[0]); for (const d of [-1, 1]) for (const y of [0, 9]) b.cap(d * 58, y, d * 45, y + 2, 1.8, 0.8, C[0]);
    b.ell(-12, 21, 17, 13, lit ? WHT : [0x4a3f5c, 0x685a7c]); b.ell(12, 21, 17, 13, lit ? WHT : [0x4a3f5c, 0x685a7c]);
    const o = this.open * 15; if (o > 1.5) { b.ell(0, 27, 15, o, 0x4a1028); b.ell(0, 27 + o * 0.5, 9, o * 0.4, PAD); for (const d of [-1, 1]) { b.poly(n > 3 && d > 0 ? [[6, 20], [13, 20], [11, 24], [8, 23]] : [[d * 6, 20], [d * 13, 20], [d * 9.5, 32]], 0xffffff); } } else { b.curve([[-13, 25], [-6, 28], [0, 23], [6, 28], [13, 25]], 0.9, 0.9, 0x241a38); for (const d of n > 3 ? [-1] : [-1, 1]) b.poly([[d * 7, 27], [d * 11, 26], [d * 9, 32]], 0xffffff); }
    b.poly([[-6, 12], [6, 12], [0, 18]], PAD);
    for (const d of [-1, 1]) { for (const k of [-1, 0, 1]) if (n > 1 && d > 0 && k === 0 || n > 2 && d < 0 && k < 0) b.line(d * 20, 20 + k * 3, d * 38, 18 + k * 5, 0xd8d0e8); else b.line(d * 20, 20 + k * 3, d * 72, 17 + k * 9 + Math.sin(a * 0.05 + k) * 2, 0xd8d0e8); const ex = d * 27; if (dead) { b.cap(ex - 9, -12, ex + 9, 4, 1.7, 1.7, 0xf4ff8a); b.cap(ex + 9, -12, ex - 9, 4, 1.7, 1.7, 0xf4ff8a); continue; }
      b.ell(ex, -4, 16.5, 14, 0x150d22); b.ell(ex, -4, 14.5, 12, IR); const lx = clamp((w.p.x - X - ex) / 18, -6, 6), ly = clamp((w.p.y - Y) / 26, -3, 4), wide = this.state === 'tellBite' || this.state === 'bite' ? 7 : 3; b.ell(ex + lx, -4 + ly, wide, 9.5, 0x120a1c); b.ell(ex + lx - 3, -9 + ly, 2, 2, 0xffffff); b.poly([[ex - 19, -24], [ex + 19, -24], [ex + 19, d > 0 ? -15 : -6], [ex - 19, d > 0 ? -6 : -15]], [C[1], C[2]]); }
    b.at(X, Y); const R = lit ? 0xd86a80 : 0xb0506c, L = C[C.length - 1]; // oreja mordida, arañazos, curitas y un ojo morado
    if (n > 0) for (const i of [0, 1, 2]) b.scar([[-50 + i * 6, 8 + i], [-42 + i * 6, 20 + i]], R, L); if (n > 1) { b.bite(56, -50, 6, 5); b.scar([[46, -26], [50, -36]], R, L); }
    if (n > 2) { b.tape(3, -29, 2); if (!dead) { b.ell(27, -11, 17, 8, lit ? [0x4a2050, 0x7a3a6a] : [0x2a1634, 0x4a2448]); b.line(11, -4, 43, -4, 0x150d22, 2); } for (const i of [0, 1]) b.scar([[20 + i * 7, 10], [27 + i * 7, 22]], R, L); }
    if (n > 3) { b.bite(-54, -36, 5, 6); b.bite(50, -62, 7, 6); b.tape(-42, -22, 1.7); b.scar([[-34, -24], [-27, -6], [-21, 14]], R, L); }
    b.outline(0x0d0716); if (this.flash > 3 && lit) b.tint(0xffffff); b.blit(g, 0, 0);
    if (this.state === 'stun') stars(g, X, Y - 52, this.t, 40);
  }
  private drawPaws(g: Ctx, w: World) {
    const gone = this.state === 'dead' ? w.pt * w.pt * 0.012 : 0;
    const b = A.clear(), a = this.age;
    for (const [i, q] of this.paw.entries()) { const act = q.s !== 'up', C = act ? LIT : DIM, sx = this.hx * 0.4 + 115 + (i ? 78 : -78), j = q.s === 'aim' && q.t > 14 ? Math.sin(a * 1.5) : 0; b.at(); const flat = q.s === 'sweep' || ['tellSweep', 'tellBall', 'bolas'].includes(this.state) && i === this.cur || this.state === 'tellClap', jy = (this.swat > 0 && i === this.cur ? -Math.sin((this.swat / 10) * 3.14) * 16 : 0) + gone;
      if (flat) b.curve([[i ? 420 : -36, FY - 34], [(q.x + (i ? 420 : -36)) / 2, FY - 24], [q.x, q.y - 14 + jy]], 17, 15, C); else b.curve([[sx, 190], [(sx + q.x) / 2 + (i ? 26 : -26), Math.min(120, q.y - 10)], [q.x, q.y - 24], [q.x, q.y - 14]], 21, 16, C);
      b.at(q.x + j, q.y + jy); b.ell(0, -14, 23, 15, C); for (let k = -1; k <= 1; k++) { b.ell(k * 13, -7, 8, 7, C); b.poly([[k * 13 - 2.4, -4], [k * 13 + 2.4, -4], [k * 13, 2]], act ? 0xffffff : 0x6a5a80); } for (const k of [-0.5, 0.5]) b.line(k * 13, -14, k * 13, -3, C[0]); const n = this.wear; if (n > (i ? 2 : 0)) for (const k of [0, 1, 2]) b.scar([[-12 + k * 6, -25], [-8 + k * 6, -16]], act ? 0xd86a80 : 0xb0506c, C[C.length - 1]); if (n > (i ? 3 : 1)) b.tape(i ? -6 : 9, -19, 1.5); }
    b.outline(0x0d0716); if (this.flash > 3 && !this.low()) b.tint(0xffffff); g.save(); g.beginPath(); g.rect(0, 0, 384, FY + 3); g.clip(); b.blit(g, 0, 0); g.restore();
  }
  draw(g: Ctx, w: World) { if (this.state !== 'dead' || w.pt < 110) this.drawPaws(g, w); }
}
