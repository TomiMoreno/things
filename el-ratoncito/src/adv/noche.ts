import type { Scene } from '../arenas';
import type { BossDef } from '../bosses';
import { Buf, clamp, lerp, type Ctx, type Ramp } from '../px';
import { Boss, FY, box, glint, stars, type Hit, type World } from '../world';

export const NOCHE: BossDef = { id: 'noche', name: 'La Noche', title: 'La que no se quería ir', room: 'Adentro del reloj', tip: 'Buscá la luna del pecho. Los destellos celestes se desvían con la aguja.', arena: { W: 400, plats: [] }, make: () => new Noche() };

const OUT = 0x150d1e, ICE = 0x9cf4ff, GOLD = 0xffdc91, MIST = [0x9370ea, 0x80ceff, 0xffedbc];
const sin = Math.sin, cos = Math.cos, round = Math.round, PI = Math.PI, unit = (n: number) => clamp(n, 0, 1);
const sets = [
  ['palmas', 'barrida', 'chasquido', 'parpados'],
  ['constelacion', 'luna', 'lluvia', 'luceros'],
  ['cuca', 'gato', 'cucu', 'polilla'],
  ['estocada', 'picado', 'alza', 'doble']
];
const hand = (x: number) => ({ x, y: 112, pose: 'open', hit: false });
const cutAt: Record<string, number> = { estocada: 25, picado: 30, alza: 27, doble: 23 };

/** En las primeras tres fases (x,y) es la luna. Al amanecer son los pies. */
class Noche extends Boss {
  hands = [hand(84), hand(316)]; side = 0; tx = 0; ty = 0; wheel = 0;
  echo = 0; deck: string[] = []; path: number[][] = [];
  bits = [0xffe6a0, 0xffb070, 0x968dd8];
  constructor() {
    super(); this.x = 200; this.y = 125; this.setHp(230); this.phases = [0.75, 0.48, 0.215]; this.stunAt = 33; this.introT = 138; this.changeT = 76;
  }
  get small() { return this.stage === 4; }
  get dark() { return this.state === 'parpados' && this.t > 22 && this.t < 101; }
  get moon() { return this.state === 'luna' && this.t >= 32 && this.t <= 150; }
  get rush() { return this.state === 'cuca' && this.t >= 30 && this.t < 87; }
  get cut() { return this.t - (cutAt[this.state] ?? 999) - (this.state === 'doble' && this.t >= 38 ? 30 : 0); }
  get slicing() { return this.cut >= 0 && this.cut <= (this.state === 'doble' ? 5 : 11); }
  hurt() {
    if (this.pend || this.state === 'change' || this.state === 'intro' || this.state === 'dead' || this.dark || (this.state === 'tiembla' && this.t < 42)) return [];
    if (this.small) return [box(this.x, this.y - 13, 10, 14)];
    const r = [box(this.x, this.y, 18, 17)];
    for (const h of this.hands) if (h.pose === 'flat') r.push(box(h.x, h.y, 20, 16));
    if (this.state === 'cuca') r.push(box(this.echo, FY - 14, 26, 13));
    return r;
  }
  hits(): Hit[] {
    if (this.harmless || this.pend) return [];
    if (this.rush) return [box(this.echo, FY - 12, 24, 11)];
    if (this.moon) return [box(this.tx, this.ty, 10, 11)];
    if (this.slicing) {
      const down = this.state === 'picado', up = this.state === 'alza';
      return [{ ...box(this.x + (down ? 0 : this.face * (up ? 9 : 15)), this.y - (down ? 3 : up ? 21 : 12), down ? 14 : up ? 15 : 21, down ? 15 : up ? 21 : 11), par: true }];
    }
    return this.hands.filter(h => h.hit).map(h => box(h.x, h.y, 23, 14));
  }
  private clear(w: World) {
    w.darkTo = 0; w.beams = []; w.projs = w.projs.filter(q => q.k === 'needle' || q.own);
    for (const h of this.hands) { h.hit = false; h.pose = 'open'; }
    this.path = []; this.vy = 0;
  }
  damage(w: World, n: number, x: number, y: number) {
    if (!this.hurt().length) return;
    super.damage(w, n, x, y);
    if (this.pend) { this.clear(w); this.set('idle'); }
    else if (this.small && this.hp <= 9 && this.hp > 0 && this.state !== 'tiembla') {
      this.clear(w); this.set('tiembla'); w.snd('freeze'); w.ring(this.x, this.y - 12, GOLD, 30); w.slow = 14;
    }
  }
  canStun() { return super.canStun() && !this.pend && this.state !== 'tiembla' && !(this.small && this.hp <= 9); }
  onStun(w: World) { this.clear(w); }
  onParry(w: World) {
    this.clear(w); this.punish(w, 9);
    if (this.state !== 'stun') { this.set('respiro'); this.vy = -1.5; }
  }
  onReflect(w: World) { this.punish(w, 4); }
  onChange(w: World) {
    this.clear(w); this.deck = []; this.stunAt = this.small ? 22 : 33; w.snd('gong');
    w.fx(44, this.x, this.y, MIST, 3, -0.03, 56);
  }
  changing(w: World) {
    this.home(w, this.small ? 171 : 126);
    if (this.t < 60 && this.t % 12 === 0) { w.snd('tick'); w.ring(this.x, this.y, ICE, 40 + this.t); }
    if (this.small && this.t === 56) { w.snd('freeze'); w.fx(60, this.x, this.y - 12, MIST, 4, -0.04, 65); }
    if (this.small && this.t > 55) this.y = FY;
  }
  intro(w: World) {
    this.y = 125 + Math.max(0, 72 - this.t) ** 2 / 44;
    if (this.t === 22 || this.t === 48 || this.t === 74) { w.snd('gong'); w.ring(this.x, this.y, GOLD, 56); }
  }
  step(w: World) {
    if (this.stage >= 2) this.wheel += [0, 0, 0.002, 0.006, 0.009][this.stage];
    // La arena no tiene grilla. Resolver también el impacto en este piso.
    const p = w.p;
    if (p.ground && p.slam > 0) { p.slam = 0; p.guard = p.land = 10; w.snd('boom'); w.quake(6); w.ring(p.x, FY, GOLD, 30); w.onSlam(p); }
    // No explota. Queda una luz chiquita que asciende hacia el reloj.
    if (this.state === 'dead') {
      this.age++; this.t++; this.y = FY;
      if (w.pt < 120 && w.pt % 6 === 0) w.fx(3, this.x, FY - 12, MIST, 1, -0.04, 60);
      if (w.pt === 60) w.snd('gong');
      return;
    }
    super.step(w);
  }
  private home(w: World, y: number) {
    this.x += (200 + sin(this.age * 0.034) * 24 + clamp((w.p.x - 200) * 0.28, -44, 44) - this.x) * 0.035;
    this.y += (y + 4 * sin(this.age * 0.048) - this.y) * 0.1;
    this.hands.forEach((h, i) => {
      h.hit = false; h.pose = 'open';
      h.x += ((i ? 314 : 86) + cos(this.age * 0.033 + i) * 7 - h.x) * 0.09;
      h.y += (116 + sin(this.age * 0.054 + i * 3) * 7 - h.y) * 0.11;
    });
  }
  private next(w: World) {
    if (!this.deck.length) this.deck = sets[this.stage - 1].slice();
    let i = this.stage === 3 ? 0 : Math.floor(w.rnd() * this.deck.length);
    if (this.deck[i] === this.last) i = (i + 1) % this.deck.length;
    this.last = this.deck.splice(i, 1)[0]; this.set(this.last);
  }
  ai(w: World) {
    const s = this.state, t = this.t;
    if (s === 'stun' || s === 'respiro' || s === 'tiembla') {
      if (this.small) this.fall(0.38); else this.home(w, 159);
      if (s !== 'tiembla' && t >= (s === 'respiro' ? 20 : 51)) { if (s === 'stun') this.stunAcc = 0; this.set('idle'); }
      return;
    }
    if (!this.small) this.home(w, s === 'idle' ? 122 : 110);
    if (s === 'idle') {
      if (this.small) { this.look(w); this.fall(); }
      if (t >= [0, 16, 14, 23, 8][this.stage]) this.next(w);
      return;
    }
    if (t === 1) { this.side = w.p.x < 200 ? 0 : 1; w.snd('tell'); }
    if (this.stage === 1) this.manos(w);
    else if (this.stage === 2) this.cielo(w);
    else if (this.stage === 3) this.recuerdo(w);
    else this.miedo(w);
  }
  private manos(w: World) {
    const t = this.t, p = w.p;
    switch (this.state) {
      case 'palmas': {
        // Dos palmadas alternadas. El blanco se fija antes de que baje la mano.
        for (let i = 0; i < 2; i++) {
          const u = t - 52 * i, h = this.hands[this.side ^ i]; if (u < 1 || u > 78) continue;
          if (u === 1) { w.snd('tick'); this.tx = h.x; }
          if (u <= 29) this.tx += clamp(p.x - this.tx, -10, 10);
          if (u <= 52) h.x = this.tx;
          else h.x = this.echo;
          h.y = u < 22 ? lerp(116, 58, unit(u / 20)) : lerp(58, FY - 16, unit((u - 37) / 10) ** 2);
          h.pose = 'flat'; h.hit = u >= 38 && u <= 51;
          if (u === 47) { this.echo = h.x; w.snd('boom'); w.quake(6); w.shocks(h.x, 3.4, 6); w.dust(h.x, FY, 12); }
        }
        if (t >= 131) this.set('idle'); break;
      }
      case 'barrida': {
        const h = this.hands[1 - this.side], d = this.side ? 1 : -1;
        h.pose = 'flat'; h.y = lerp(106, FY - 16, unit(t / 24)); h.x = 200 + d * (clamp((t - 36) * 6.2, 0, 358) - 179);
        h.hit = t >= 36 && t <= 96;
        if (t === 36) w.snd('dash'); if (h.hit && t % 3 === 0) w.dust(h.x, FY, 3);
        if (t === 97) { w.quake(4); w.snd('boom'); }
        if (t >= 114) this.set('idle'); break;
      }
      case 'chasquido': {
        for (let i = 0; i < 3; i++) {
          const u = t - 39 * i, h = this.hands[1 - (this.side ^ (i % 2))]; if (u <= 0 || u > 37) continue;
          h.pose = u < 27 ? 'pinch' : 'open'; h.y = 78 + Math.max(0, 18 - u) * 2;
          if (u === 27) {
            const a = Math.atan2(p.y - 8 - h.y, p.x - h.x);
            w.snd('clink'); w.ring(h.x, h.y, GOLD, 30);
            for (let j = -2; j <= 2; j++) w.add('shard', h.x, h.y, 4.6 * cos(a + j * 0.20), 4.6 * sin(a + j * 0.20), { brk: false, life: 94 });
          }
        }
        if (t >= 144) this.set('idle'); break;
      }
      case 'parpados':
        if (t === 1) { w.darkTo = 1; w.snd('freeze'); }
        if (t === 26 || t === 60) {
          this.tx = clamp(p.x + p.vx * 5, 14, 386); w.snd('tick');
          if (t === 60) w.beam('hilo', 0, FY - 8, 400, FY - 8, 30, 7, 4);
          for (const d of [-1, 1]) w.beam('hilo', this.x + d * 15, this.y - 64, this.tx + d * 5, FY, 30, 7, 5);
        }
        if (t === 92) w.darkTo = 0;
        if (t >= 120) this.set('idle'); break;
    }
  }
  private cielo(w: World) {
    const t = this.t, p = w.p, d = this.side ? -1 : 1;
    switch (this.state) {
      case 'constelacion': {
        const u = (t - 1) % 71, i = u / 6;
        if (!u) {
          const x = clamp(p.x + p.vx * 7, 12, 388);
          this.path = [[x - 165, 44], [x - 93, FY], [x - 53, 80], [x, FY], [x + 60, 45], [x + 105, FY], [x + 155, 72]];
        }
        if (i % 1 === 0 && i > 0 && i < this.path.length) {
          const [x, y] = this.path[i - 1], [X, Y] = this.path[i];
          w.snd('tick'); w.beam('hilo', x, y, X, Y, 55 - u, 9, 4);
        }
        if (u === 25) w.beam('hilo', 0, FY - 11, 400, FY - 11, 30, 9, 4);
        if (t >= 142) { this.path = []; this.set('idle'); } break;
      }
      case 'luna': {
        const u = unit((t - 32) / 118);
        this.tx = 200 + d * (184 - 368 * sin(PI * u)); this.ty = FY - 14 - 30 * sin(PI * 2 * u) ** 2 * (u < 0.5 ? 0.12 : 1);
        if (t === 24 || t === 74 || t === 123) {
          const a = Math.atan2(p.y - 8 - 42, p.x - this.x);
          for (const i of [-1, 0, 1]) w.add('shard', this.x, 42, 3.8 * cos(a + i * 0.29), 3.8 * sin(a + i * 0.29), { brk: false });
        }
        if (t === 32 || t === 91) { w.snd('throw'); w.ring(this.tx, this.ty, GOLD, 25); }
        if (t >= 155) this.set('idle'); break;
      }
      case 'lluvia': {
        if (t % 39 === 1 && t <= 118) {
          // Cortinas alternadas, dos carriles vacíos por cada cinco.
          w.snd('shoot'); const shift = Math.floor(t / 39) * 2 + this.side;
          for (let i = 0; i < 20; i++) if ((i + shift) % 5 < 3) w.add('shard', i * 20 + 10, 12, 0, 5.6, { delay: 20, brk: false, hh: 6, hw: 5 });
        }
        if (t >= 169) this.set('idle'); break;
      }
      case 'luceros':
        if (t % 33 === 1 && t < 110) {
          const x = p.x < 200 ? 375 : 25, y = FY - (t === 34 ? 43 : 12), v = x > 200 ? -4.7 : 4.7;
          w.add('shard', x, y, v, 0, { ref: true, brk: false, hw: 6, hh: 6, pw: 4, delay: 16 }); w.snd('clink');
        }
        if (t >= 192) this.set('idle'); break;
    }
  }
  private recuerdo(w: World) {
    const t = this.t, p = w.p, d = this.side ? 1 : -1;
    if (t === 1) w.fx(32, this.x, this.y, MIST, 4, -0.02, 40);
    switch (this.state) {
      case 'cuca':
        this.echo = 200 + d * (clamp((t - 29) * 6.1, 0, 344) - 172);
        if (t === 30) w.snd('dash');
        if (this.rush && t % 3 === 0) w.dust(this.echo, FY, 3);
        if (t === 39) w.beam('hilo', 0, FY - 8, 400, FY - 8, 32, 7, 4);
        if (t === 87) { w.shocks(this.echo, 3.8, 6); w.quake(6); w.snd('boom'); }
        if (t >= 114) this.set('idle'); break;
      case 'gato':
        if (t === 1 || t === 43 || t === 85) {
          w.snd(t === 1 ? 'meow' : 'tell');
          if (t === 43) for (const y of [FY - 9, FY - 70]) w.beam('garra', 0, y, 400, y, 34, 7, 5);
          else for (const o of [-84, -42, 0, 42, 84]) w.beam('garra', p.x + o - d * 74, 44, p.x + o, FY, 34, 7, 6);
        }
        if (t >= 129) this.set('idle'); break;
      case 'cucu':
        if (t === 1 || t === 48) {
          w.snd('gong');
          for (let i = 0; i < 9; i++) {
            const a = (i + 0.5) * PI / 9, x = cos(a), y = sin(a);
            w.add('dart', p.x + x * 115, p.y - 8 - y * 115, -x * 5, y * 5, { delay: 24, life: 47, hw: 3, hh: 3 });
          }
        }
        if (t >= 122) this.set('idle'); break;
      case 'polilla':
        if (t % 23 === 1 && t <= 93) {
          const x = clamp(p.x + p.vx * 7, 8, 392);
          for (const o of [-84, 0, 84]) w.beam('pilar', x + o, FY, x + o, 85, 31, 16, 7);
          w.snd('tell');
        }
        if (t >= 144) this.set('idle'); break;
    }
  }
  private miedo(w: World) {
    const t = this.t, s = this.state, p = w.p, u = this.cut;
    if (t === 1 || (s === 'doble' && t === 38)) {
      const d = p.x < 80 ? 1 : p.x > 320 ? -1 : p.x > this.x ? 1 : -1;
      const dx = s === 'picado' ? 0 : s === 'doble' ? 36 : s === 'alza' ? 30 : 70;
      w.fx(14, this.x, this.y - 12, MIST, 2.4, 0, 25);
      this.x = clamp(p.x + d * dx, 15, 385); this.y = s === 'picado' ? 86 : FY; this.face = -d; this.vy = 0;
      w.ring(this.x, this.y - 12, ICE, 23); w.snd('dash');
    }
    if (u === 0) {
      w.snd('slash');
      if (s === 'alza') { this.vy = -5; w.shocks(this.x, 3.9, 6); }
      if (s === 'estocada') w.beam('hilo', this.x, FY - 12, this.x + this.face * 188, FY - 12, 25, 8, 4);
    }
    if (this.slicing) {
      if (s === 'picado') { this.y = Math.min(FY, this.y + 9); if (u === 10) { w.snd('boom'); w.quake(4); w.shocks(this.x, 3.8, 5); } }
      else { this.x += this.face * (s === 'estocada' ? 8 : 3.4); this.wall(w, 14); if (s === 'alza') this.fall(); }
    } else if (u > 0) this.fall(0.4);
    if (t >= (s === 'doble' ? 76 : s === 'alza' ? 70 : 54)) this.set('idle');
  }
  draw(g: Ctx, w: World) { paint(g, w, this); }
  over(g: Ctx, w: World) { if (this.dark) gaze(g, w, this); }
}

// El reloj. Dos cielos pintados una sola vez, con el mismo vidrio y mecanismo.
const memo = new Map<string, Buf>();
function sprite(key: string, w: number, h: number, f: (b: Buf) => void, ox = w >> 1, oy = h >> 1) {
  let b = memo.get(key);
  if (!b) { b = new Buf(w, h, ox, oy); f(b); b.bake(); memo.set(key, b); }
  return b;
}
function put(g: Ctx, b: Buf, x: number, y: number, dir = 1, a = 0) {
  if (dir === 1 && !a) { g.drawImage(b.cv, round(x) - b.ox, round(y) - b.oy); return; }
  g.save(); g.translate(round(x), round(y)); g.rotate(a); g.scale(dir, 1); g.drawImage(b.cv, -b.ox, -b.oy); g.restore();
}
function diamond(b: Buf, x: number, y: number, r: number, c: number) {
  b.poly([[x - r, y], [x, y - r * 1.6], [x + r, y], [x, y + r * 1.6]], c);
}
function twinkle(b: Buf, x: number, y: number, r: number, c: number) {
  b.line(x - r, y, x + r, y, c); b.line(x, y - r - 1, x, y + r + 1, c); b.px(x, y, 0xffffff);
}
const brass = [0x25142a, 0x543044, 0x8e5044, 0xcb794d, 0xecaa60, 0xffdf96];
function gear(b: Buf, x: number, y: number, r: number, n: number, a: number) {
  const c = [0x231832, 0x392443, 0x55304a, 0x805054, 0xa96e55];
  for (let i = 0; i < n; i++) {
    b.at(x, y, a + i * PI * 2 / n);
    b.poly([[-5, 2 - r], [-4, -r - 8], [3, -r - 8], [5, 2 - r]], c);
  }
  b.at(); b.ell(x, y, r, r, c); b.ell(x, y, r - 3, r - 3, c[1]); b.ell(x, y - 1, r - 5, r - 5, c);
  b.ell(x, y, r - 10, r - 10, 0x191831);
  for (let i = 0; i < 6; i++) {
    const q = a + i * PI / 3;
    b.cap(x, y, x + cos(q) * (r - 9), y + sin(q) * (r - 9), 5, 3.4, c);
    b.ell(x + cos(q) * (r - 7), y + sin(q) * (r - 7), 2, 2, c);
  }
  b.ell(x, y, 14, 14, c); b.ell(x, y, 9, 9, c[0]); b.ell(x, y, 6, 6, c);
}
function dial(W: number, day: boolean) {
  return sprite('dial' + day + W, W, FY, b => {
    const X = W / 2, Y = 103;
    b.dither = 0.92;
    b.rect(0, 0, W, FY, day ? [0xffc08b, 0xf48a8e, 0xe37f9c, 0xc56498, 0x975592, 0x704a90, 0x513f80, 0x413675] :
      [0x553665, 0x49386d, 0x363165, 0x25295b, 0x1a2049, 0x151b38, 0x100f29]);
    let seed = 71; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 280; i++) {
      const x = rnd() * W, y = rnd() * FY;
      if (i % 26) b.px(x, y, i % 3 ? 0x79689e : 0xc5b6ca); else twinkle(b, x, y, 1, 0x9894c3);
    }
    for (const d of [-1, 1]) {
      const x = X + d * 181;
      for (let i = 0; i < 16; i++) {
        const y = i * 13 - 4;
        b.ell(x - d * 17, y, 4, 7, brass.slice(0, 4)); b.ell(x - d * 17, y, 2, 5, 0x211530);
        b.cap(x - d * 17, y + 4, x - d * 17, y + 10, 1.3, 1.3, brass.slice(0, 5));
      }
      gear(b, x, 28 + 10 * d, 52, 18, d * 0.3); gear(b, x + d * 14, 116 + 10 * d, 32, 12, d * 0.1);
      gear(b, x - d * 27, 193, 48, 16, 0.18);
    }
    // Biseles, minutos y números romanos sobre el cristal.
    const arc = (r: number, c: number, w = 1) => {
      for (let i = 0; i < 900; i++) {
        const q = i * PI / 450;
        for (let j = 0; j < w; j++) b.px(X + cos(q) * (r + j), Y + sin(q) * (r + j), c);
      }
    };
    arc(137, 0x241630, 13); arc(145, 0x89544b, 2); arc(139, 0x603948, 4); arc(139, 0xce8355);
    const glass = day ? 0xffbd91 : 0xb28b92, faint = day ? 0xbb6790 : 0x58517e;
    arc(135, glass); arc(126, faint); arc(103, faint); arc(100, faint); arc(77, faint);
    for (let i = 0; i < 60; i++) {
      const a = i * PI / 30; b.at(X, Y, a);
      if (i % 5) b.line(0, -133, 0, -129, glass);
      else {
        diamond(b, 0, -130, 3, glass); diamond(b, 0, -130, 1, 0xffd692);
        b.ell(0, -143, 3, 3, brass); b.ell(0, -143, 1, 1, 0x563343);
        const roman = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'][i / 5];
        b.at(X + sin(a) * 115, Y - cos(a) * 115);
        let x = -[...roman].reduce((n, k) => n + (k === 'I' ? 5 : 10), -1) / 2;
        for (const k of roman) {
          if (k === 'I') { b.line(x + 1, -6, x + 1, 6, glass, 2); b.line(x, -6, x + 3, -6, glass); b.line(x, 7, x + 3, 7, glass); x += 5; }
          else { b.line(x, -6, x + (k === 'V' ? 4 : 7), 6, glass, 2); b.line(x + 8, -6, x + (k === 'V' ? 4 : 0), 7, glass); x += 10; }
        }
      }
    }
    b.at(); b.glow(X, day ? FY : Y, 174, day ? 0xffde9a : 0x88adff, day ? 0.72 : 0.32);
    for (const d of [-1, 1]) b.glow(X + d * 155, 159, 71, day ? 0xffb46c : 0xea8367, 0.48);
  }, 0, 0);
}
function clock(g: Ctx, x: number, a: number) {
  for (const n of [96, 73]) {
    const h = sprite('aguja' + n, 126, 18, b => {
      b.poly([[-22, 0], [-16, -4], [0, -2], [n - 19, -2], [n - 14, -5], [n, 0], [n - 14, 5], [n - 19, 2], [0, 2], [-16, 4]], brass);
      b.line(0, -1, n - 6, -1, 0xfbc783); b.ell(n - 15, 0, 2, 2, 0x462444); b.outline(OUT);
    }, 25, 9);
    put(g, h, x, 103, 1, n === 96 ? a - PI / 2 : a / 12);
  }
  put(g, sprite('eje', 28, 28, b => { b.ell(0, 0, 11, 11, brass); b.ell(0, 0, 7, 7, OUT); b.ell(0, 0, 5, 5, brass); b.outline(OUT); }), x, 103);
}
const scenes = new Map<number, Scene>();
export function nocheScene(W: number): Scene {
  let s = scenes.get(W); if (s) return s;
  const b = new Buf(W, 216);
  b.rect(0, FY, W, 32, [0x1b1122, 0x321928, 0x472535]); b.rect(0, FY, W, 7, brass); b.rect(0, FY + 9, W, 2, brass.slice(1, 4));
  for (let x = 0; x <= W; x += 32) {
    b.line(x, FY, x - 3, FY + 5, 0x793b36); b.line(x + 1, FY, x - 2, FY + 5, 0xffbd72);
    b.ell(x, FY + 21, 14, 9, brass.slice(0, 3)); b.ell(x, FY + 22, 12, 8, OUT);
    diamond(b, x, FY + 21, 4, 0x864143); diamond(b, x, FY + 21, 2, 0xffbd72);
    b.ell(x + 16, FY + 15, 3, 3, brass); b.line(x + 15, FY + 16, x + 17, FY + 14, OUT);
  }
  b.glow(W / 2, FY, 133, 0xffb460, 0.32);
  b.bake(); clock(b.cx, W / 2, 0);
  s = { back: [{ b: dial(W, false), k: 1 }, { b, k: 1 }], front: [], amb: 'dust', amc: '#ffdaa0', plat: brass };
  scenes.set(W, s); return s;
}

// Un manto de cielo. Las estrellas se consultan en coordenadas del mundo,
// usando la máscara del sprite horneado. No hace falta componer otro lienzo.
const night: Ramp = [0x100d2b, 0x15123b, 0x20194f, 0x30296d, 0x5652a1, 0xa492d9];
const rim: Ramp = [0x262055, 0x393984, 0x5e65b9, 0x93a4f1, 0xd5dcff];
const skyDots = Array.from({ length: 545 }, (_, i) => [((i * 71 + i * i * 31) % 401), (i * 139 + (i * i % 187)) % 184]);
function cloak() {
  return sprite('manto', 244, 194, b => {
    // Velos largos levantados por el viento, con bordes de hilo de oro.
    for (const d of [-1, 1]) {
      b.at(0, 0, 0, d, 1);
      b.poly([[0, -75], [27, -65], [46, -49], [63, -40], [79, -41], [91, -52], [85, -37], [69, -25], [97, -16], [110, -18], [99, -9], [78, -7], [62, -13], [32, -17], [7, -18]], [0x141133, 0x302168, 0x5c51a3]);
      b.curve([[24, -72], [46, -49], [62, -40], [77, -40], [90, -51]], 2.5, 0.45, rim);
      b.poly([[0, -58], [38, -40], [54, -30], [62, -9], [75, 12], [87, 21], [103, 22], [117, 11], [110, 29], [95, 40], [69, 44], [49, 36], [75, 56], [87, 56], [75, 61], [36, 53], [0, 78]], night);
      b.curve([[30, -44], [51, -30], [63, -3], [73, 12], [89, 22], [105, 21], [116, 12]], 3, 0.4, rim);
      b.curve([[26, -32], [48, -16], [62, 12], [78, 28], [93, 32], [108, 27]], 1.4, 0.45, [0x775076, 0xd8997e, GOLD]);
      for (let i = 0; i < 4; i++) {
        const x = 61 + i * 10, y = 15 + i * (11 - i * 1.8); b.line(x, y, x, y + 6, 0xc48983); diamond(b, x, y + 7, 1.4, GOLD);
      }
    }
    b.at();
    b.poly([[-21, -59], [-44, -22], [-45, 0], [-55, 32], [-69, 50], [-50, 46], [-38, 38], [-46, 65], [-28, 57], [-15, 49], [-16, 72], [0, 81], [22, 61], [38, 58], [49, 49], [58, 46], [47, 19], [43, -11], [22, -59]], [0x15122e, 0x241a50, 0x121335, 0x100e2d]);
    b.ell(0, -65, 39, 36, rim); b.ell(0, -64, 38, 35, night);
    b.ell(0, -61, 33, 30, [0x131037, 0x110e2f, 0x0b0a26]);
    for (const d of [-1, 1]) {
      b.at(0, 0, 0, d, 1);
      b.curve([[2, -98], [15, -94], [30, -82], [38, -61], [39, -43], [50, -32], [61, -29]], 4.8, 0.6, rim);
      b.curve([[0, -92], [12, -90], [23, -83], [30, -69], [33, -46], [40, -34], [49, -31]], 2.5, 0.5, [0x2a2157, 0x514785, 0x9372b4]);
      b.curve([[1, -82], [14, -88], [25, -83], [32, -67], [32, -49]], 0.6, 1, [0x885e81, 0xe3b28e]);
      b.line(33, -55, 33, -30, 0xc39383); diamond(b, 33, -28, 2.7, GOLD);
      b.curve([[42, -41], [29, -34], [23, -23], [26, 1], [36, 23], [49, 36]], 2.7, 0.6, rim);
      b.curve([[32, -40], [21, -28], [16, -19], [9, -14], [0, -12]], 0.7, 0.5, GOLD);
      b.curve([[21, -9], [25, 16], [31, 28], [42, 40]], 1, 0.5, 0x625098);
    }
    b.at(); diamond(b, 0, -82, 2.3, GOLD); b.line(0, -93, 0, -85, GOLD);
    b.curve([[-3, -49], [0, -50], [3, -49]], 0.55, 0.55, 0x7f79b2);
    b.glow(b.ox, b.oy, 43, 0xf98277, 0.58); b.outline(OUT);
  }, 122, 105);
}
/** El manto se rasga con el daño y por los tajos se ve venir el día. */
function torn(n: number) {
  const m = cloak(); if (!n) return m;
  return sprite('manto' + n, m.w, m.h, b => {
    b.d.set(m.d); const rip = (p: number[][], r: number) => { for (let i = 0; i + 1 < p.length; i++) for (const k of [0, 1, 2]) if (k <= r) b.scar([[p[i][0] + k, p[i][1]], [p[i + 1][0] + k, p[i + 1][1]]], [0xffb070, 0xffe6a0, 0xfffbe0][k]); };
    rip([[-34, -14], [-29, 2], [-36, 14], [-31, 30]], 1); rip([[52, -22], [60, -6], [56, 8]], 0);
    if (n > 1) { rip([[-62, -6], [-70, 10], [-64, 24], [-72, 36]], 1); rip([[24, 22], [31, 36], [26, 52]], 1); b.bite(-69, 50, 9, 8); b.bite(75, 56, 9, 7); }
    if (n > 2) { rip([[78, 14], [86, 24], [80, 36]], 2); rip([[-12, 26], [-18, 40], [-10, 54], [-15, 66]], 2); rip([[22, -90], [26, -78], [22, -70]], 1); b.bite(-106, 24, 10, 8); b.bite(1, 80, 9, 9); b.bite(108, -18, 9, 7); }
    if (n > 3) { rip([[-26, -86], [-31, -72], [-27, -58], [-33, -46]], 2); rip([[40, -8], [46, 10], [40, 26], [48, 40]], 2); rip([[-52, 16], [-44, 26], [-50, 40]], 2); b.bite(106, 26, 12, 9); b.bite(-36, 62, 9, 8); b.bite(-88, -46, 9, 8); }
    b.outline(n > 2 ? 0xffc890 : 0x5a4a98);
  }, m.ox, m.oy);
}
function crescent(r: number) {
  return sprite('luna' + r, 2 * r + 8, 2 * r + 8, b => {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      const f = Math.hypot(x, y);
      if (f <= r && Math.hypot(x - r * 0.42, y + r * 0.37) > r * 0.87)
        b.px(x, y, f > r - 1 ? 0xffd27e : y < r * 0.42 ? 0xfffee1 : 0xffe7a0);
    }
    twinkle(b, r * 0.45, -r * 0.42, r > 8 ? 2 : 1, GOLD); b.outline(OUT);
  });
}
function eyes(g: Ctx, w: World, n: Noche, close: number) {
  const x = n.x + clamp((w.p.x - n.x) / 26, -3, 3), y = n.y - 64;
  const b = sprite('ojos' + close, 56, 32, b => {
    for (const d of [-1, 1]) {
      b.at(d * 14, 0, 0, d, 1);
      if (close === 3) { b.curve([[-6, 1], [-2, 3], [3, 3], [7, 1]], 1, 0.5, 0xcdd3f6); continue; }
      b.ell(0, 1, 6.6, 9 - close * 3.4, 0x392f72); b.ell(0, 1, 5.1, 8 - close * 3.4, [0x8dcfff, 0xe3fbff, 0xffffff]);
      b.poly([[-7, -11], [8, -11], [7, -3 + close * 2], [-6, -7 + close * 2]], 0x0c0b2a);
      b.curve([[-7, -10], [-2, -8], [4, -7], [8, -7]], 0.8, 0.45, 0xa2a4e6);
      b.px(4, 7, 0x90d7ff);
    }
  });
  put(g, b, x, y);
  if (!close && n.stage > 1) {
    const q = n.age % 96;
    if (q < 57) { g.fillStyle = '#9ccfff'; g.fillRect(round(x + 17), round(y + 7 + q * q / 133), 1, 3); }
  }
}
function palm(pose: string, lit: boolean) {
  return sprite('mano' + pose + lit, 88, 96, b => {
    const c = lit ? [0x473263, 0x985586, 0xdb8aa2, GOLD] : rim;
    const flat = pose === 'flat', pinch = pose === 'pinch';
    b.at(0, 0, flat ? 1.32 : pinch ? 0.28 : 0.47);
    b.poly([[-12, 7], [10, 7], [12, 23], [19, 36], [8, 31], [4, 39], [-4, 29], [-14, 36], [-10, 20]], night);
    for (let j = 0; j < 4; j++) {
      const x = j * 7 - 11, a = [-21, -28, -31, -26][j], curl = pinch && j < 3;
      const X = x + (j - 1.5) * 3, Y = curl ? -15 : a;
      b.curve([[x, -4], [X, Y + 6], [X + (pinch && j === 3 ? 5 : 2), Y]], 4.3, 2.6, c);
      b.line(X, Y + 6, X + 2, Y, 0xf7dfbd);
    }
    b.ell(0, 1, 15.5, 15.5, c); b.ell(-1, 4, 13, 12, night);
    b.curve([[9, 8], [18, 0], [pinch ? 19 : 25, pinch ? -15 : -5], [pinch ? 18 : 27, pinch ? -25 : -11]], 5.6, 2.8, c);
    b.curve([[-11, 14], [0, 17], [11, 14]], 1.4, 1.4, brass); b.line(-10, 18, 10, 18, GOLD);
    diamond(b, 0, 2, 4, lit ? 0xffffff : GOLD); diamond(b, 0, 2, 2, night[1]);
    for (const d of [-1, 1]) b.px(d * 7, 3, 0xf9dbb9);
    b.outline(OUT);
  });
}
function giant(g: Ctx, w: World, n: Noche) {
  const t = n.t, s = n.state, x = round(n.x), y = round(n.y), b = torn(n.wear), change = s === 'change';
  g.save(); g.beginPath(); g.rect(0, 0, w.W, FY); g.clip();
  if (n.small) { const k = 1 - unit((t - 10) / 46) * 0.9; g.translate(x, y); g.scale(k, k); g.translate(-x, -y); }
  if (n.stage === 3) g.globalAlpha = 0.82;
  put(g, b, x, y);
  for (let i = 0; i < skyDots.length; i++) {
    const [X, Y] = skyDots[i], dx = X - x, dy = Y - y;
    if (Math.abs(dx) > 116 || dy < -100 || dy > 79 || !b.d[(b.oy + dy) * b.w + b.ox + dx] || (dy < -43 && Math.abs(dx) < 25)) continue;
    g.fillStyle = i % 5 === 0 ? '#fff3b4' : i % 3 ? '#968dd8' : '#b1d8ff';
    g.fillRect(X, Y, 1, 1);
    if (i % 11 === 0 && sin(n.age * 0.06 + i) > -0.4) { g.fillRect(X - 1, Y, 3, 1); g.fillRect(X, Y - 2, 1, 5); }
  }
  const shut = n.age % 204;
  eyes(g, w, n, change || s === 'stun' || s === 'intro' && t < 74 ? 3 : s === 'parpados' ? Math.min(3, Math.floor(t / 5)) : shut < 10 ? Math.max(0, 3 - Math.abs(5 - shut)) : 0);
  g.globalAlpha = 1;
  put(g, crescent(14), x, y, 1, 0.14 * sin(n.age * 0.04));
  if (n.flash > 3) { g.fillStyle = '#fffceb'; g.fillRect(x - 18, y, 37, 1); g.fillRect(x, y - 18, 1, 37); }
  for (let i = 0; i < 8; i++) {
    const a = i * PI / 4 + n.age * 0.017, r = 19 + sin(n.age * 0.13);
    g.fillStyle = '#ffe397'; g.fillRect(round(x + cos(a) * r), round(y + sin(a) * r), 1, 1);
  }
  if (n.stage < 3) n.hands.forEach((h, i) => {
    const u = t - (i === n.side ? 0 : 52), falling = s === 'palmas' && u > 0 && u < 47;
    const j = falling && u > 27 && u < 38 ? sin(t * 2) * 2 : 0;
    put(g, palm(h.pose, h.hit || falling || s === 'barrida' && i !== n.side), h.x + j, h.y, i ? -1 : 1);
    if (h.pose === 'pinch') put(g, meteor(false), h.x + (i ? -23 : 23), h.y - 22);
    if (falling) {
      g.fillStyle = t & 4 ? '#ff8893' : '#ffe2a1';
      g.fillRect(round(h.x) - 24, FY - 2, 49, 2);
      for (let k = 0; k < 2; k++) for (let y = round(h.y + 22); y < FY; y += 6) g.fillRect(round(h.x) + (k ? 23 : -23), y, 1, 3);
    }
  });
  g.restore();
  if (s === 'stun') stars(g, x, y - 100, t, 31);
}

function meteor(cold: boolean) {
  return sprite('fugaz' + cold, 23, 25, b => {
    const c = cold ? [0x214b8e, 0x4bbcef, ICE, 0xffffff] : [0xa43c66, 0xfb8a5c, GOLD, 0xffffff];
    b.poly([[0, -11], [3, -3], [10, 0], [3, 3], [0, 11], [-3, 3], [-10, 0], [-3, -3]], c);
    twinkle(b, 0, 0, 6, c[2]); b.outline(OUT);
  });
}
function gaze(g: Ctx, w: World, n: Noche) {
  eyes(g, w, n, 0);
  for (const b of w.beams) {
    const on = b.t >= b.warn; g.fillStyle = on || b.t > 22 && b.t & 2 ? '#ffffff' : '#ffbe98';
    for (let i = 0; i < 142; i += on ? 1 : 5) {
      g.fillRect(round(lerp(b.x1, b.x2, i / 142)), round(lerp(b.y1, b.y2, i / 142)), on ? 3 : 2, on ? 3 : 1);
    }
  }
}
function trail(g: Ctx, x: number, y: number, X: number, Y: number, col = '#ffbe91') {
  const m = Math.hypot(X - x, Y - y) / 6;
  g.fillStyle = col;
  for (let i = 0; i <= m; i++) g.fillRect(round(lerp(x, X, i / m)), round(lerp(y, Y, i / m)), 2, 1);
}
function signs(g: Ctx, w: World, n: Noche) {
  const t = n.t, s = n.state;
  if (s === 'luna' && t <= 150) {
    if (t < 32) trail(g, 12, FY - 14, 388, FY - 14);
    for (let k = 3; k >= 0; k--) {
      g.globalAlpha = k ? 0.4 - k * 0.1 : 1; put(g, crescent(13), n.tx - k * (n.side ? 5 : -5) * cos(PI * (t - 32) / 118), n.ty, 1, (t - k * 2) * 0.13);
    }
  }
  if (s === 'constelacion') {
    const u = (t - 1) % 71;
    for (let i = 0; i < n.path.length && i * 6 <= u; i++) put(g, meteor(false), n.path[i][0], n.path[i][1]);
  }
  for (const q of w.projs) if (q.k === 'shard') {
    if (q.delay) {
      g.globalAlpha = 0.55; trail(g, q.x, q.y, q.x + q.vx * 40, Math.min(FY, q.y + q.vy * 40), q.ref ? '#9cf4ff' : '#ffd196'); g.globalAlpha = 1;
      if (!q.vx) { g.fillStyle = '#ffbe91'; g.fillRect(round(q.x) - 6, FY - 2, 12, 2); }
    } else {
      g.fillStyle = q.ref ? '#83defc' : '#ffbc88';
      for (let i = 1; i <= 7; i++) g.fillRect(round(q.x - q.vx * i * 0.7), round(q.y - q.vy * i * 0.7), i < 4 ? 2 : 1, 2);
    }
    put(g, meteor(q.ref), q.x, q.y);
  }
}
function memory(g: Ctx, n: Noche) {
  const s = n.state, t = n.t, f = n.side ? 1 : -1, q = (t >> 2) % 4, wave = sin(q * PI / 2);
  if (!sets[2].includes(s)) return;
  const b = sprite('eco' + s + q, 150, 100, b => {
    if (s === 'cuca') {
      for (let i = -1; i <= 1; i++) {
        const x = i * 13, dx = wave * (i ? 5 : -5);
        b.curve([[x, 3], [x + 6 * i, 0], [x + 9 * i + dx, 12]], 2, 1, rim);
      }
      b.ell(-9, -2, 24, 11, night); b.curve([[-30, -3], [-17, -7], [5, -8]], 1, 0.5, rim);
      b.ell(12, -3, 12, 10, night); b.ell(24, 0, 7, 6, night); b.ell(26, -1, 2, 3, 0xffffff);
      for (const i of [0, 1]) b.curve([[24, -5], [31, -19], [41, -25 - i * 9], [54, -20 + wave * 3 - i * 8]], 0.9, 0.5, rim);
      b.poly([[14, -7], [12, -16], [27, -14], [28, -7]], rim); diamond(b, 20, -12, 2, GOLD);
    } else if (s === 'gato') {
      for (const d of [-1, 1]) b.poly([[d * 13, -24], [d * 40, -42], [d * 37, -6]], rim);
      b.ell(0, 0, 44, 32, night); b.ell(0, 4, 41, 29, night.slice(0, 3));
      for (const d of [-1, 1]) {
        b.ell(d * 20, -3, 10, 8, 0xfffadd, -d * 0.24); b.ell(d * 20, -3, 2, 8, OUT);
        for (const k of [-1, 0, 1]) b.line(d * 12, 13 + k * 3, d * 59, 12 + k * 9 + wave, 0x9985c7);
      }
      b.poly([[-5, 7], [5, 7], [0, 12]], 0xcc95c3);
    } else if (s === 'cucu') {
      b.poly([[-37, -5], [0, -39], [37, -5], [31, -5], [27, 27], [0, 37], [-27, 27], [-31, -5]], night);
      b.curve([[-41, -3], [0, -40], [41, -3]], 3, 3, rim); b.ell(0, 12, 15, 15, rim); b.ell(0, 12, 13, 13, OUT);
      b.line(0, 12, 10 * wave, 12 - 10 * cos(q * PI / 2), GOLD); b.line(0, 12, 8, 12, GOLD);
      b.ell(0, -11, 13, 12, night); b.ell(8, -16, 3, 3, 0xffffff); b.poly([[12, -16], [24, -12], [12, -10]], GOLD);
    } else {
      for (const d of [-1, 1]) {
        const x = d * (49 + wave * 9);
        b.poly([[0, -14], [x, -38], [x * 0.85, -11], [d * 18, 4], [d * 35, 24], [d * 5, 35]], rim);
        b.ell(x * 0.62, -14, 9, 9, OUT); diamond(b, x * 0.62, -14, 4, GOLD); b.line(0, -19, d * 18, -37, 0xd8bcf1);
      }
      b.ell(0, 7, 9, 23, night); b.ell(0, -14, 13, 11, night);
      for (const d of [-1, 1]) b.ell(d * 5, -15, 2, 4, 0xffffff);
    }
    for (let i = 0; i < 25; i++) {
      const x = i * 47 % 53 - 26, y = i * 31 % 41 - 20;
      if (b.d[(y + b.oy) * b.w + x + b.ox]) b.px(x, y, ICE);
    }
    b.outline(OUT).outline(0x958ad8);
  });
  if (s === 'cuca') { if (t < 30) trail(g, 8, FY - 9, 392, FY - 9); put(g, b, n.echo, FY - 13, f); }
  else { const x = 200 - f * 119; put(g, b, x, 82 + sin(t * 0.09) * 4, f); }
}
function little(g: Ctx, n: Noche, w: World) {
  const s = n.state, t = n.t, low = s === 'tiembla' || s === 'dead' || s === 'stun', down = s === 'picado', up = s === 'alza';
  const x = n.x + (s === 'tiembla' ? round(sin(t * 1.2)) : 0), y = n.y, f = n.face;
  const b = sprite('miedo' + low + n.slicing + (n.flash > 3), 60, 50, b => {
    const k = low ? 5 : 0;
    b.poly([[-5, -17 + k], [-12, -9], [-22, -6], [-13, -3], [-8, -4], [-12, 0], [0, -2], [9, 0], [6, -14 + k]], night);
    b.ell(0, -18 + k, 10, 10, rim); b.ell(1, -17 + k, 9, 9, night.slice(0, 3));
    for (const d of [-1, 1]) {
      b.ell(3 + d * 3, -17 + k, 1.3, low ? 1.5 : 2.7, 0xffffff);
      b.curve([[d * 6, -10 + k], [d * (low ? 3 : 9), -5], [d * (low ? 1 : 11), -7]], 1.8, 1, rim);
    }
    b.px(-10, -6, ICE); b.px(-6, -9, GOLD); diamond(b, 3, -24 + k, 1.2, GOLD); b.ell(1, -7 + k * 0.6, 2.4, 2.4, GOLD); b.ell(2, -8 + k * 0.6, 2, 2, night[0]);
    b.outline(OUT); if (n.flash > 3) b.tint(0xffffff);
  });
  if (n.cut < 0 && cutAt[s]) {
    if (down) trail(g, x, y, x, FY, '#9cf4ff');
    else trail(g, x, y - 10, x + f * (up ? 46 : s === 'doble' ? 53 : 130), y - (up ? 78 : 10), '#9cf4ff');
    glint(g, x + (down ? 0 : f * 14), y - (down ? 0 : 12), t);
  }
  if (n.slicing) {
    const slash = sprite('corte', 84, 50, b => {
      for (const [x, c] of [[0, 0x6964c7], [3, ICE], [6, 0xffffff]]) b.curve([[-7, 15], [14 + x, 10], [26 + x, 0], [22 + x, -9], [5, -16]], 3, 0.5, c);
    });
    put(g, slash, x, y - 12, f, (down ? PI / 2 : up ? -1 : 0) * f);
  }
  if (s === 'stun') stars(g, x, y - 31, t);
  if (s === 'dead') {
    g.globalAlpha = 1 - unit((w.pt - 15) / 55); put(g, b, x, y, f); g.globalAlpha = 1; put(g, crescent(5), x, y - 11 - w.pt * 0.8);
  } else put(g, b, x, y, f);
}
function paint(g: Ctx, w: World, n: Noche) {
  if (n.stage > 1) {
    put(g, dial(w.W, false), 0, 0);
    const k = n.state === 'change' ? unit(n.t / 80) : 1, a = [0, 0, 0.12, 0.35, 1];
    g.globalAlpha = lerp(a[n.stage - 1], a[n.stage], k);
    put(g, dial(w.W, true), 0, 0); g.globalAlpha = 1; clock(g, w.W / 2, n.wheel);
  }
  if (n.small && (n.state !== 'change' || n.t >= 56)) little(g, n, w);
  else {
    if (!n.dark) giant(g, w, n);
    if (n.stage === 3) memory(g, n);
    signs(g, w, n);
  }
}
