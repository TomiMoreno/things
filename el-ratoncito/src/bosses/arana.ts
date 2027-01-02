import { Buf, clamp, lerp, type Ctx, type Ramp } from '../px';
import { Boss, FY, box, finish, stars, type Hit, type World } from '../world';

const BODY: Ramp = [0x1e1430, 0x3a2752, 0x5e437a, 0x8d6ca8, 0xc4a4d4], LEG: Ramp = [0x1e1430, 0x46305e, 0x7a5a94], BTN: Ramp = [0x8a1f38, 0xd23b4a, 0xff8a7a];
let B: Buf;

/** 2. La Tejedora: cuelga del techo, cae, se hamaca y teje proyectiles. (x,y) = centro del cuerpo. */
export class Arana extends Boss {
  tx = 0; dir = 1; ang = 0; av = 0;
  bits = [0xffffff, 0xc4a4d4, 0xd23b4a];
  constructor() { super(); this.setHp(74); this.stunAt = 17; this.phases = [0.6, 0.28]; this.calm = ['hang']; this.y = -40; }
  start() { this.y = 78; this.set('hang'); }
  intro(w: World) { this.x = w.W / 2 + 60; this.y = lerp(-40, 78, Math.min(1, this.t / 45)) + Math.sin(this.t * 0.2) * 3; if (this.t === 55) { w.snd('screech'); w.quake(4); } }
  hurt() { return [box(this.x, this.y, 15, 14)]; }
  hits(): Hit[] { return this.harmless ? [] : [box(this.x, this.y, 12, 11)]; }
  falls() { return true; }
  ai(w: World) {
    const p = w.p, rage = this.stage > 1, G = FY - 15; this.harmless = this.state === 'stun';
    switch (this.state) {
      case 'hang':
        this.x += clamp(p.x - this.x, -0.95, 0.95); this.y += (82 + Math.sin(this.age * 0.05) * 7 - this.y) * 0.08; this.wall(w, 36);
        if (this.t > (rage ? 42 : 58)) this.set(this.pick(w, { ...(rage ? { tela: this.stage > 2 ? 5 : 3.4 } : {}), tellDrop: 4, web: 3, tellSwing: 2.6, ...(w.projs.filter(q => q.k === 'baby').length < 2 ? { eggs: 2 } : {}) })); break;
      case 'tellDrop': if (this.t === 1) w.snd('tell'); this.x += clamp((p.x - this.x) * 0.16, -3.2, 3.2); this.y += (52 - this.y) * 0.14; this.wall(w, 26); if (this.t > (rage ? 26 : 32)) { this.set('drop'); this.vy = 3; w.snd('dash'); } break;
      case 'drop': this.vy = Math.min(8, this.vy + 0.8); this.y += this.vy; if (this.y >= G) { this.y = G; w.quake(6); w.snd('boom'); w.dust(this.x, FY, 16); w.shocks(this.x, rage ? 3.1 : 2.5, 6); this.set('down'); } break;
      case 'down': this.y = G; if (this.t > (rage ? 40 : 54)) { this.dir = p.x < this.x ? -1 : 1; this.set(rage && w.rnd() < 0.55 ? 'tellSkit' : 'climb'); } break;
      case 'tellSkit': if (this.t === 1) w.snd('tell'); this.y = G + 2; if (this.t > 20) { this.set('skit'); w.snd('dash'); } break;
      case 'skit': this.y = G; this.x += this.dir * 3.9; if (this.wall(w, 26) || this.t > 80) this.set('climb'); break;
      case 'climb': this.y -= 2.1; if (this.y < 84) this.set('hang'); break;
      case 'web': {
        if (this.t === 1) w.snd('tell'); const n = rage ? 5 : 3, at = [24, ...(rage ? [54] : [])];
        if (at.includes(this.t)) { w.snd('shoot'); const a = Math.atan2(p.y - 8 - this.y, p.x - this.x); for (let i = 0; i < n; i++) { const q = a + (i - (n - 1) / 2) * 0.32; w.add('web', this.x, this.y + 8, Math.cos(q) * 2.3, Math.sin(q) * 2.3, { hw: 4, hh: 4 }); } }
        if (this.t > (rage ? 78 : 50)) this.set('hang'); break;
      }
      case 'tela': { // tensa hilos que cruzan el sótano y después los hace chasquear
        this.y += (56 - this.y) * 0.08; this.x += (w.W / 2 - this.x) * 0.05; const v = this.stage > 2 ? 3 : 2; if (this.t === 1) w.snd('screech');
        if (this.t % 56 === 12 && this.t < 56 * v) { const x = p.x, H = (a: number, b: number, c: number, d: number) => w.beam('hilo', a, b, c, d, 40, 12, 3); w.snd('tell'); if (Math.floor(this.t / 56) % 2 === 0) { H(x - 90, 0, x + 60, FY); H(x + 90, 0, x - 60, FY); H(x + 150, 0, x + 150, FY); H(x - 150, 0, x - 150, FY); } else { H(0, FY - 12, w.W, FY - 12); H(0, FY - 74, w.W, FY - 74); H(x + 70, 0, x + 70, FY); H(x - 70, 0, x - 70, FY); } }
        if (this.t > 56 * v + 20) this.set('hang'); break; }
      case 'eggs': if (this.t === 1) w.snd('tell'); if (this.t === 26) { w.snd('pop'); for (const s of [-1, 1]) w.add('baby', this.x + s * 8, this.y + 8, s * 1.4, -1.5, { g: 0.2, hw: 5, hh: 5, life: 900 }); } if (this.t > 44) this.set('hang'); break;
      case 'tellSwing': {
        if (this.t === 1) { this.dir = this.x < w.W / 2 ? 1 : -1; w.snd('tell'); } const L = 175, X = w.W / 2 - this.dir * Math.sin(1.02) * L, Y = -14 + Math.cos(1.02) * L;
        this.x += (X - this.x) * 0.1; this.y += (Y - this.y) * 0.1; if (this.t > 46) { this.set('swing'); this.ang = -1.02 * this.dir; this.av = 0; w.snd('dash'); } break;
      }
      case 'swing': { // péndulo que pasa rozando el piso
        this.av -= Math.sin(this.ang) * 0.00185; this.ang += this.av; this.x = w.W / 2 + Math.sin(this.ang) * 175; this.y = -14 + Math.cos(this.ang) * 175;
        if (this.t > 20 && this.ang * this.dir > 0 && this.av * this.dir < 0.003) { if (rage && !this.tx) { this.tx = 1; this.dir *= -1; this.t = 0; } else { this.tx = 0; this.set('hang'); } } break;
      }
      case 'stun': this.vy = Math.min(5, this.vy + 0.3); this.y = Math.min(G + 2, this.y + this.vy); if (this.t > 125) this.set('climb'); break;
    }
  }
  onStun() { this.vy = 0; }
  draw(g: Ctx, w: World) {
    const b = (B ??= new Buf(170, 130, 85, 64)).clear(), n = this.wear, s = this.state, a = this.age, y = this.y;
    const gnd = s === 'down' || s === 'tellSkit' || s === 'skit' || s === 'stun' || s === 'dead', thread = !gnd && s !== 'drop';
    if (thread || s === 'drop') { g.fillStyle = '#d8d0ec'; const ax = s === 'swing' ? w.W / 2 : this.x, n = Math.max(1, Math.round(y + 14)); for (let i = 0; i < n; i++) g.fillRect(Math.round(ax + (this.x - ax) * (i / n)), Math.round(-14 + i), 1, 1); }
    const tell = s.startsWith('tell') || s === 'tela' || s === 'change' || s === 'web' && this.t < 24, j = tell ? Math.sin(a * 1.5) * 0.8 : 0, dead = s === 'stun' || s === 'dead';
    for (let i = 0; i < 4; i++) for (const d of [-1, 1]) { // ocho patas articuladas
      const ph = a * (s === 'skit' ? 0.8 : 0.08) + i * 1.7 + d; let kx, ky, fx, fy;
      if (gnd) { const st = s === 'skit' ? Math.sin(ph) * 5 : 0, up = s === 'skit' ? Math.max(0, Math.cos(ph)) * 5 : 0; kx = 14 + i * 7; ky = -13 - (i === 1 || i === 2 ? 5 : 0); fx = 18 + i * 10 + st; fy = 15 - up; if (dead) { kx = 10 + i * 3; ky = -14 - i * 2; fx = 5 + i * 3; fy = -22 - i * 2 + Math.sin(ph) * 2; } }
      else if (s === 'drop') { kx = 9 + i * 3; ky = -14 - i * 4; fx = 13 + i * 4; fy = -30 - i * 5; }
      else if (s === 'tellDrop') { kx = 15 + i * 2; ky = -10 + i * 5; fx = 8 + i * 1.5; fy = 8 + i * 6; }
      else { kx = 16 + i * 5; ky = -16 + i * 6 + Math.sin(ph) * 2; fx = 24 + i * 5 + Math.sin(ph) * 2; fy = -4 + i * 9 + Math.cos(ph) * 2; }
      const cut = n > 1 && i === 3 && d < 0 || n > 3 && i === 2 && d > 0; if (cut) { fx = kx + (fx - kx) * 0.3; fy = ky + (fy - ky) * 0.3; } // patas cortadas, con un hilo suelto
      b.at(j, 0); b.curve([[d * 6, i * 2 - 3], [d * kx, ky], [d * fx, fy]], 2, 0.8, i % 2 ? LEG : LEG.slice(0, 2)); b.ell(d * kx, ky, 1.8, 1.8, 0x8d6ca8);
    }
    const flipY = gnd ? -1 : 1; b.at(j, 0);
    b.ell(0, -7 * flipY - (gnd ? 12 : 0), 14, 13, BODY); // abdomen con un botón de costura
    const cy = -7 * flipY - (gnd ? 12 : 0) - 1, v = flipY; // se descose: primero la costura, después el relleno
    if (n > 0) { b.scar([[-12, cy - 5 * v], [-7, cy - 2 * v], [-9, cy + 4 * v]], 0x140a20, 0xc4a4d4); for (const q of [-4, -1, 2]) b.scar([[-12, cy + q * v], [-7, cy + (q + 1) * v]], 0xe8d8ff); }
    if (n > 2) { for (const [x, y, r] of [[11, -5, 4], [14, -8, 3], [9, -9, 3]]) b.ell(x, cy + y * v, r, r * 0.9, [0xb0a4c8, 0xe8e0f4, 0xffffff]); } if (n > 3) for (const [x, y, r] of [[-11, 5, 4], [-14, 2, 3]]) b.ell(x, cy + y * v, r, r * 0.9, [0xb0a4c8, 0xe8e0f4, 0xffffff]);
    if (n > 3) { b.ell(0, cy, 5, 4.6, 0x140a20); b.scar([[-3, cy - 2], [3, cy + 2]], 0xe8d8ff); b.curve([[1, cy], [7, cy + 3], [6, cy + 7 + Math.sin(a * 0.1)]], 0.5, 0.5, 0xe8d8ff); b.ell(6, cy + 10 + Math.sin(a * 0.1), 5, 4, BTN); b.px(5, cy + 10, 0x3a0f1c); b.px(7, cy + 10, 0x3a0f1c); }
    else { if (n > 1) b.at(j, 0, 0.3, 1, 1, 0, cy); b.ell(0, cy, 6.4, 6, BTN); b.ell(0, cy, 4.4, 4, 0xd23b4a); for (const [x, q] of [[-2, -2], [1, -2], [-2, 1], [1, 1]]) b.px(x, cy + q, 0x3a0f1c); b.line(-1, cy - 1, 1, cy + 1, 0xffd0c0); if (n > 1) b.scar([[-6, cy - 3], [-1, cy - 1], [1, cy + 5]], 0x3a0f1c); b.at(j, 0); }
    b.ell(0, gnd ? 5 : 9, 9, 7.5, BODY.slice(0, 4)); // cabeza
    const ey = gnd ? 4 : 9, col = dead ? 0x6a5a7a : tell ? 0xffffff : 0xffd84a;
    for (const d of [-1, 1]) { if (n > 2 && d > 0) { b.ell(3.2, ey, 2.6, 2.6, 0x140a20); b.line(2, ey - 1, 5, ey + 1, 0xe8d8ff); b.line(5, ey - 1, 2, ey + 1, 0xe8d8ff); } else { b.ell(d * 3.2, ey, 2.3, 2.5, col); b.px(d * 3.2, ey + 1, 0x1e1430); } b.ell(d * 7, ey - 2, 1.2, 1.3, col); b.px(d * 2, ey - 4, col); b.cap(d * 2.6, ey + 5, d * 1.6, ey + 9 + (tell ? 1.5 : 0), 1.4, 0.7, 0xe8d8c8); }
    finish(b, g, this, this.x, this.y, false, w, 0x0e0818);
    if (s === 'stun') stars(g, this.x, this.y - 20, this.t);
  }
}
