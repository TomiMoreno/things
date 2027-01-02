import { Buf, clamp, lerp, type Ctx, type Ramp } from '../px';
import { Boss, FY, box, finish, stars, type Hit, type World } from '../world';

const FE: Ramp = [0x33201c, 0x5e3c28, 0x8c6038, 0xbc8c54, 0xe8c48c], WG: Ramp = [0x281a1c, 0x4a3024, 0x7a5232, 0xa87848], FA: Ramp = [0xa88858, 0xe0c898, 0xfff0d0], EYE: Ramp = [0xc87814, 0xffb828, 0xffec80];
let B: Buf;

/** 5. Noctúa: domina el aire con picadas, plumas, garras y ráfagas. (x,y) = centro del cuerpo. */
export class Buho extends Boss {
  x0 = 0; y0 = 0; dir = 1; low = 0; n = 0; tilt = 0; ala = 0; fase = 0; edad = 0;
  bits = [0xe8c48c, 0xbc8c54, 0x8c6038];
  constructor() { super(); this.setHp(104); this.stunAt = 20; this.phases = [0.65, 0.32]; this.y = 60; }
  intro(w: World) { this.x = w.W / 2 + 70; this.y = lerp(-50, 86, Math.min(1, this.t / 50)) + Math.sin(this.age * 0.08) * 4; if (this.t === 55) { w.snd('screech'); w.quake(5); } }
  hurt() { return [box(this.x, this.y, 17, 20)]; }
  hits(): Hit[] { if (this.harmless) return []; const r: Hit[] = [box(this.x, this.y, 12, 15)]; if (this.state === 'swoop') r.push(box(this.x, this.y - 2, 26, 7)); if (this.state === 'talon') r.push(box(this.x, this.y + 16, 14, 10)); return r; }
  /** Arranca la picada hacia el otro lado. El punto más bajo siempre queda entre la salida y la llegada. */
  private pica(w: World) { this.x0 = this.x; this.y0 = this.y; const X1 = this.dir > 0 ? w.W - 44 : 44, a = Math.min(this.x0, X1), b = Math.max(this.x0, X1); this.low = clamp(w.p.x, a + 86, b - 86); this.set('swoop'); w.snd('dash'); }
  ai(w: World) {
    const p = w.p, rage = this.stage > 1, S = this.state, G = FY - 21; this.harmless = S === 'stun'; if (S !== 'swoop') this.tilt *= 0.8;
    const drift = (tx: number, ty: number, m: number) => { this.x += clamp((tx - this.x) * 0.06, -m, m); this.y += clamp((ty - this.y) * 0.07, -m, m); };
    const mira = () => { if (Math.abs(p.x - this.x) > 10) this.look(w); }, lado = () => this.dir > 0 ? 44 : w.W - 44; // no se da vuelta a cada rato si te tiene justo abajo
    switch (S) {
      case 'idle': drift(clamp(p.x + (this.x < p.x ? -62 : 62), 50, w.W - 50), 96 + Math.sin(this.age * 0.06) * 9, 2); mira();
        if (this.t > (rage ? 30 : 46)) { this.n = this.stage; this.set(this.pick(w, { tellSwoop: 4, tellFan: 3, tellTalon: 4, gust: 2, ...(rage ? { rain: 2.2, apagon: this.stage > 2 ? 5 : 4 } : {}) })); } break;
      case 'tellSwoop': if (this.t === 1) { this.dir = this.x < p.x ? 1 : -1; w.snd('screech'); } drift(lado(), 62, 4.6); this.face = this.dir; if (this.t > 44 && Math.abs(this.x - lado()) < 24) this.pica(w); break; // recién pica cuando llegó a su rincón
      case 'swoop': { // parábola que pasa por la posición marcada
        const N = rage ? 80 : 84, u = this.t / N, X1 = this.dir > 0 ? w.W - 44 : 44, m = (this.low - this.x0) / (X1 - this.x0), px = this.x, py = this.y; this.x = lerp(this.x0, X1, u); const v = u < m ? 1 - u / m : (u - m) / (1 - m); this.y = lerp(FY - 19, this.y0, v * v);
        this.tilt = Math.atan2(this.y - py, Math.abs(this.x - px)) * 0.8; if (this.t % 5 === 0 && this.y > 130) w.dust(this.x, FY, 4);
        if (rage && this.t % 16 === 8) { w.snd('shoot'); w.add('feather', this.x, this.y, 0, 0.6, { g: 0.05, hw: 3, hh: 4 }); }
        if (u >= 1) { this.n--; if (w.darkTo > 0) { if (this.n > 0) { this.dir *= -1; this.set('ojos'); } else { w.darkTo = 0; this.set('tellTalon'); } break; } this.set(this.n > 0 ? 'tellSwoop' : 'idle'); if (this.n > 0) { this.dir *= -1; this.t = 8; w.snd('screech'); } } break; // vuelve desde donde quedó
      }
      case 'tellFan': if (this.t === 1) w.snd('tell'); drift(this.x, 80, 1.5); mira(); { const c = rage ? 3 : 2; if (this.t >= 28 && (this.t - 28) % 26 === 0 && this.t < 28 + c * 26) { const k = (this.t - 28) / 26, n = 4 + (k & 1), a = Math.atan2(p.y - 8 - this.y, p.x - this.x); w.snd('shoot'); for (let i = 0; i < n; i++) { const q = a + (i - (n - 1) / 2) * 0.3; w.add('feather', this.x, this.y, Math.cos(q) * 3.5, Math.sin(q) * 3.5, { hw: 4, hh: 4 }); } } if (this.t > 34 + c * 26) this.set('idle'); } break;
      case 'tellTalon': if (this.t === 1) w.snd('tell'); drift(p.x, 48, 4.2); if (this.t > (this.n > 1 || !rage ? 38 : 28)) { this.set('talon'); this.vy = 2; w.snd('dash'); } break;
      case 'talon': this.vy = Math.min(8.5, this.vy + 0.9); this.y += this.vy; if (this.y >= G) { this.y = G; w.quake(7); w.snd('boom'); w.dust(this.x, FY, 18); w.shocks(this.x, rage ? 3.2 : 2.7, 7); this.set('stuck'); } break;
      case 'stuck': if (this.t > (rage && this.n > 1 ? 24 : 40)) { this.n--; this.set(rage && this.n > 0 ? 'rise' : 'idle'); } break;
      case 'rise': this.y -= 3.4; if (this.y < 70) this.set('tellTalon'); break;
      case 'gust': { if (this.t === 1) { this.dir = this.x < w.W / 2 ? 1 : -1; w.snd('tell'); } drift(this.dir > 0 ? 40 : w.W - 40, 118, 4); this.face = this.dir;
        if (this.t > 40 && this.t < 150) { w.wind = this.dir * 1.05; if (this.t % 12 === 0) w.snd('dash'); if (this.t % (rage ? 17 : 22) === 0) w.add('feather', this.x + this.dir * 16, w.rnd() < 0.55 ? FY - 9 : FY - w.rr(26, 60), this.dir * 3.3, 0, { hw: 5, hh: 3 }); w.fx(1, w.cam + (this.dir > 0 ? 0 : 384), 40 + (this.t * 37) % 130, [0xd8d0e8], 0.1, 0, 60); if (!w.quiet) { const q = w.parts[w.parts.length - 1]; if (q) q.vx = this.dir * 9; } }
        if (this.t > 170) this.set('idle'); break; }
      case 'apagon': // apaga la noche: solo se ven sus ojos antes de cada picada
        if (this.t === 1) { w.snd('screech'); w.darkTo = 1; this.n = this.stage; } this.y -= Math.min(3.4, this.t * 0.12); if (this.y < -70) { this.dir = w.rnd() < 0.5 ? 1 : -1; this.x = lado(); this.y = -70; this.n = this.stage; this.set('ojos'); this.t = -24; } break; // sale del cuadro por arriba y baja en un rincón
      case 'ojos': if (this.t === 1) w.snd('tell'); this.face = this.dir; drift(lado(), 62, 6); if (this.t > (this.stage > 2 ? 34 : 42)) this.pica(w); break;
      case 'rain': drift(w.W / 2, 52, 3); if (this.t === 1) w.snd('screech'); if (this.t === 30) { const o = w.rr(0, 40); for (let k = 0; k < 2; k++) for (let i = 0; i * 44 + o < w.W; i++) w.add('feather', i * 44 + o + k * 22, -8, 0, 3.6, { delay: 34 + k * 58, hw: 3, hh: 5 }); } if (this.t > 140) this.set('idle'); break;
      case 'stun': this.vy = Math.min(5, this.vy + 0.3); this.y = Math.min(G + 2, this.y + this.vy); if (this.t > 125) this.set('rise2'); break;
      case 'rise2': this.y -= 2.4; if (this.y < 100) this.set('idle'); break;
    }
  }
  onStun(w: World) { this.vy = 0; w.darkTo = 0; }
  onChange(w: World) { w.darkTo = 0; }
  /** Ojos que brillan por encima de la oscuridad. */
  over(g: Ctx, w: World) {
    if (w.dark < 0.4 || (this.state !== 'ojos' && this.state !== 'swoop' && this.state !== 'apagon')) return; const n = this.state === 'swoop' ? 5 : 1;
    for (let i = n - 1; i >= 0; i--) for (const d of [-1, 1]) { const x = Math.round(this.x + d * 6.5 - i * this.dir * 5), y = Math.round(this.y - 12), h = this.state === 'ojos' && this.t > 0 && this.t % 26 < 4 ? 1 : 4 - Math.min(3, i); g.fillStyle = i ? '#b86a14' : '#ffb828'; g.fillRect(x - 3, y - (h >> 1), 7, h + 1); if (!i && h > 1) { g.fillStyle = '#fff4b0'; g.fillRect(x - 1, y - 1, 3, 3); } }
  }
  draw(g: Ctx, w: World) {
    const b = (B ??= new Buf(200, 140, 100, 70)).clear(), n = this.wear, s = this.state, a = this.age, dead = s === 'stun' || s === 'dead', gnd = s === 'stuck' || dead, tell = s.startsWith('tell') || (s === 'intro' && w.pt > 50);
    const fast = s === 'gust' ? 0.42 : s === 'rise' || s === 'rise2' ? 0.34 : 0.15; let f = Math.sin(this.fase += fast * clamp(a - this.edad, 0, 4)); const pasos = clamp(a - this.edad, 0, 4); this.edad = a;
    if (s === 'swoop') f = -0.55 + Math.sin(a * 0.3) * 0.08; if (s === 'talon') f = 1.15; if (s === 'tellTalon') f = 0.9 + Math.sin(a * 0.9) * 0.1; if (gnd) f = dead ? -1.15 : -0.7; f = this.ala += (f - this.ala) * (1 - 0.62 ** pasos); // las alas pasan de una pose a otra sin cortes
    const j = tell ? Math.sin(a * 1.5) * 0.7 : 0, look = clamp((w.p.x - this.x) / 40, -1, 1) * this.face * 2;
    for (const d of [-1, 1]) { // alas de tres capas de plumas
      const A = -f * 0.85, cs = Math.cos(A), sn = Math.sin(A); b.at(j, 0, this.tilt);
      const P = (r: number, q: number): number[] => [d * (9 + r * cs - q * sn * 0.4), -8 + r * sn + q * (0.55 + 0.45 * Math.abs(cs))];
      const sin = (i: number, k: number) => d > 0 ? n > 0 && i === 5 || n > 1 && i === 2 || n > 3 && i === 6 + k : n > 1 && i === 4 || n > 2 && i === 6 || n > 3 && i === 1; // plumas que ya perdió
      for (let i = 0; i < 8; i++) { if (sin(i, 0)) continue; const r = 15 + i * 5.4, len = 27 - i * 1.6; const [x1, y1] = P(r * 0.72, 2), [x2, y2] = P(r + 3, len - i * 1.5); b.cap(x1, y1, x2, y2, 4, 2.6, WG); b.line(x1, y1, x2, y2, 0x281a1c); }
      for (let i = 0; i < 6; i++) { if (n > 2 && sin(i, -3)) continue; const r = 10 + i * 6; const [x1, y1] = P(r * 0.8, 0), [x2, y2] = P(r + 1, 13 - i); b.cap(x1, y1, x2, y2, 3.6, 2.4, FE); }
      const [ax, ay] = P(0, 0), [bx, by] = P(26, -4), [cx, cy] = P(48, 1); b.curve([[ax, ay], [bx, by], [cx, cy]], 5, 2.4, FE);
    }
    b.at(j, 0, this.tilt);
    for (let i = -2; i <= 2; i++) b.cap(i * 2, 14, i * 4.4, 25 - Math.abs(i), 2.6, 2, WG); // cola
    b.ell(0, 3, 16.5, 19, FE); b.ell(0, 7, 11.5, 14, FA); for (let r = 0; r < 4; r++) for (let i = -2; i <= 2; i++) { const x = i * 4.4 + (r & 1) * 2.2, y = r * 5; if (Math.hypot(x / 10, (y - 7) / 13) < 0.95) { b.px(x - 1, y, 0x8c6038); b.px(x, y + 1, 0x8c6038); b.px(x + 1, y, 0x8c6038); } }
    if (n > 1) { b.ell(-7, 1, 4, 5, [0xc88878, 0xf0b8a0]); b.line(-8, 0, -7, 2, 0x8c6038); b.line(-5, 2, -5, 4, 0x8c6038); } if (n > 2) { b.ell(8, 10, 3.6, 4.4, [0xc88878, 0xf0b8a0]); b.tape(8, 10, 0.9); } // peladuras
    const tl = s === 'talon' || s === 'tellTalon' ? 9 : 2; for (const d of [-1, 1]) { b.cap(d * 6, 17, d * 7, 18 + tl, 2.6, 1.8, FA); for (const q of [-3, 0, 3]) b.curve([[d * 7, 18 + tl], [d * 7 + q, 21 + tl], [d * 7 + q * 0.8, 24 + tl]], 1.4, 0.7, [0x4a4038, 0xe8b040, 0xffe890]); }
    b.ell(0, -13, 17, 13, FE); for (const d of [-1, 1]) b.poly(n > 1 && d > 0 ? [[6, -23], [15, -20], [14, -26], [11, -25], [10, -28]] : n > 3 ? [[-6, -23], [-15, -20], [-20, -25]] : [[d * 6, -23], [d * 15, -20], [d * 19, -34]], FE); // cabeza y penachos
    for (const d of [-1, 1]) { b.ell(d * 6.6 + look * 0.5, -12, 8.4, 8.6, FA); const X = d * 6.4 + look; if (dead) { b.line(X - 3, -15, X + 3, -9, 0x5e3c28); b.line(X + 3, -15, X - 3, -9, 0x5e3c28); } else { b.ell(X, -12.5, 5.4, 5.6, 0x33201c); b.ell(X, -12.5, 4.6, 4.8, EYE); const pr = tell || s === 'swoop' ? 1.2 : 2.5; b.ell(X + look * 0.6, -12.3, pr, pr, 0x140c10); b.px(X - 2, -15, 0xffffff); b.px(X - 1, -15, 0xffffff); if (tell || s === 'swoop') b.cap(d * 2 + look, -16, d * 13 + look, -20, 1.6, 1.2, 0x33201c); } }
    if (n > 3) { b.tape(-2, -23, 1.1); if (!dead) { const X = 6.4 + look; b.ell(X, -15, 6, 4, [0x4a2c40, 0x7a5060]); b.line(X - 5, -12, X + 5, -12, 0x140c10); } } if (n > 0) b.scar([[-13, -19], [-9, -22], [-11, -25]], 0x33201c, 0xfff0d0);
    b.poly([[-2.6 + look, -10], [2.6 + look, -10], [look, -2]], [0x8a5a18, 0xe8a830, 0xffe080]);
    finish(b, g, this, this.x, this.y, this.face < 0, w, 0x120a10);
    if (s === 'stun') stars(g, this.x, this.y - 36, this.t, 18);
  }
}
