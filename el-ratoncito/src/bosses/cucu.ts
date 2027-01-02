import { Buf, clamp, type Ctx, type Ramp } from '../px';
import { Boss, FY, box, finish, stars, type Hit, type World } from '../world';

const WOOD: Ramp = [0x2c1620, 0x54302a, 0x8a5438, 0xc08850], GOLD: Ramp = [0x7a5420, 0xc89038, 0xffd878, 0xfff4c0], BIRD: Ramp = [0x14406a, 0x2a78b0, 0x5cc0e0, 0xc0f4ff], CX = 192, CY = 66;
let A: Buf, B: Buf;

/** El Cucú: un reloj de pared que detiene el tiempo. A medianoche se rompe y el pájaro queda suelto. */
export class Cucu extends Boss {
  bx = CX; by = CY; tx = 0; ty = 0; n = 0; pen = 0; ang = 0; stop = 0; loose = false; drop = 0; penT = 0; bounces = 0;
  bits = [0xc08850, 0x5cc0e0, 0xffd878];
  constructor() { super(); this.setHp(86); this.stunAt = 15; this.x = CX; this.y = CY; this.phases = [0.66, 0.33]; this.introT = 150; this.changeT = 90; }
  intro(w: World) { if (this.t % 24 === 1 && this.t < 100) w.snd('tick'); if (this.t === 100) { w.snd('gong'); w.quake(5); } this.by = this.t > 100 ? CY + 30 : CY; }
  aim() { return { x: this.bx, y: this.by }; }
  private out() { return this.loose || Math.hypot(this.bx - CX, this.by - CY) > 14; }
  private bob() { return { x: CX + Math.sin(this.ang) * 158, y: 40 + Math.cos(this.ang) * 134 }; }
  hurt() { return this.out() ? [box(this.bx, this.by, 13, 12)] : []; }
  hits(): Hit[] { if (this.harmless || this.state === 'change') return []; const r: Hit[] = []; if (this.pen > 0 && this.pen < 1e6) { const b = this.bob(); r.push(box(b.x, b.y, 11, 10)); } if (this.state === 'dispara') r.push({ ...box(this.bx, this.by, 9, 8), par: true }); if (this.loose && this.state === 'rebota') r.push({ ...box(this.bx, this.by, 9, 8), par: true }); return r; }
  onParry(w: World) { this.punish(w, 5); if (this.state === 'dispara') { this.set('clavado'); this.t = -24; } else if (this.state === 'rebota') { this.vx *= -1; this.vy = -4; } }
  onStun() { this.pen = 0; this.stop = 0; this.vy = 0; }
  onChange(w: World) { w.projs = []; w.beams = []; this.pen = 0; this.stop = 0; w.snd('gong'); if (this.stage === 3) this.loose = true; }
  changing(w: World) { this.harmless = false; if (this.t % 16 === 0) w.snd(this.t % 32 ? 'tick' : 'gong'); if (this.loose) { this.drop = Math.min(FY - 34 - CY, this.drop + (this.t > 30 ? 7 : 0)); if (this.t === 47) { w.quake(11); w.snd('boom'); w.dust(CX, FY, 40); w.fx(30, CX, FY - 30, [0xffd878, 0xc89038, 0x8a5438], 4); } this.bx = CX; this.by = this.t < 47 ? CY : Math.max(70, this.by - 2.5); } else { this.bx += (CX - this.bx) * 0.2; this.by += (CY - this.by) * 0.2; } }
  ai(w: World) {
    const p = w.p, S = this.state, fast = this.stage > 1, home = (k = 0.16) => { this.bx += (CX - this.bx) * k; this.by += (CY - this.by) * k; };
    if (this.stop > 0) this.stop--;
    if (this.pen > 0 && this.stop <= 0) { this.pen--; const t = this.age * (fast ? 0.043 : 0.038); const a = this.ang; this.ang = Math.sin(t) * 1.02 * Math.min(1, this.pen / 50, this.penT++ / 70); if (a * this.ang < 0) w.snd('slash'); } else if (this.pen <= 0) this.ang *= 0.94;
    if (this.loose) { this.libre(w); return; }
    switch (S) {
      case 'idle': home(); if (this.t % 20 === 1) w.snd('tick'); if (this.t > (fast ? 22 : 34)) { this.n = fast ? 3 : 1; if (fast && this.pen <= 0 && w.rnd() < 0.5) { this.pen = 380; this.penT = 0; } this.set(this.pick(w, { apunta: 5, canto: 3.4, paro: 3.4, ...(fast ? { doce: 3 } : { pendulo: 3 }) })); } break;
      case 'apunta': if (this.t === 1) w.snd('tell'); home(0.3); if (this.t < (fast ? 20 : 26)) { this.tx = clamp(p.x + p.vx * 6, 16, 368); this.ty = clamp(p.y - 9, 60, FY - 11); } if (this.t > (fast ? 30 : 38)) { const d = Math.hypot(this.tx - CX, this.ty - CY) || 1; this.vx = ((this.tx - CX) / d) * 13; this.vy = ((this.ty - CY) / d) * 13; this.set('dispara'); w.snd('throw'); } break;
      case 'dispara': this.bx += this.vx; this.by += this.vy; if (Math.hypot(this.bx - this.tx, this.by - this.ty) < 13 || this.t > 24) { this.bx = this.tx; this.by = this.ty; w.quake(4); w.snd('hit'); if (this.by > FY - 14) { w.dust(this.bx, FY, 10); if (fast) w.shocks(this.bx, 2.8, 6); } this.set('clavado'); } break;
      case 'clavado': if (this.t > (this.n > 1 ? 20 : 62)) { if (--this.n > 0) { this.set('apunta'); this.t = 10; } else this.set('idle'); } break;
      case 'pendulo': if (this.t === 1) { w.snd('tell'); this.pen = 430; this.penT = 0; } home(); if (this.t > 50) this.set('canto'); break;
      case 'canto': // sale a cantar: se lo alcanza de un salto, con engranajes rodando debajo
        this.bx += (CX - this.bx) * 0.2; this.by += (138 + Math.sin(this.t * 0.12) * 5 - this.by) * 0.12; if (this.t === 1) w.snd('tell'); if (this.t % 40 === 24 && this.t < 40 * (fast ? 3 : 2)) { const s = p.x < CX ? 1 : -1; w.snd('gong'); w.add('gear', s > 0 ? 374 : 10, FY - 9, -s * (fast ? 2.6 : 2.1), 0, { hw: 8, hh: 8, a: 1, brk: false, floor: 'pass', life: 400 }); } if (this.t > (fast ? 130 : 112)) this.set('idle'); break;
      case 'paro': { // detiene el tiempo y deja las agujas apuntando a donde estabas
        home(); if (this.t === 1) w.snd('gong'); const V = fast ? 2 : 1; for (let v = 0; v < V; v++) if (this.t === 26 + v * 40) { w.snd('freeze'); this.stop = 68; const N = fast ? 7 : 5, off = v * 0.2; for (let i = 0; i < N; i++) { const a = Math.PI + off + ((i + 0.5) / N) * Math.PI, R = 84 + (i % 2) * 14, x = p.x + Math.cos(a) * R, y = p.y - 8 + Math.sin(a) * R; w.add('dart', x, y, -Math.cos(a) * 5, -Math.sin(a) * 5, { delay: 56 + (i % 2) * 14, hw: 3, hh: 3, life: 70 }); } } if (this.t === 26 + V * 40 + 14) w.snd('tick'); if (this.t > 60 + V * 40) this.set(w.rnd() < 0.6 ? 'canto' : 'idle'); break; }
      case 'doce': home(); if (this.t === 1) { w.snd('gong'); const s = p.x < CX ? 1 : -1; for (let i = 0; i < 12; i++) { const x = CX - s * 176 + s * i * 32; w.beam('pua', x, FY, x, FY - 30, 40 + i * 8, 12, 5); } } if (this.t === 70) w.snd('gong'); if (this.t === 60) { this.set('apunta'); this.n = 1; } break;
      case 'stun': this.bx += (CX - this.bx) * 0.1; this.by += (FY - 24 - this.by) * 0.12; if (this.t > 125) this.set('idle'); break;
    }
  }
  private libre(w: World) { // fase 3: pajarito desquiciado que rebota por todo el pasillo
    const p = w.p;
    switch (this.state) {
      case 'idle': this.set('rebota'); this.bounces = 0; this.vx = p.x < this.bx ? -3 : 3; this.vy = 0; break;
      case 'rebota': this.vy += 0.24; this.bx += this.vx; this.by += this.vy; if ((this.bx < 14 && this.vx < 0) || (this.bx > 370 && this.vx > 0)) { this.vx *= -1; w.snd('clink'); w.quake(2); }
        if (this.by > FY - 11) { this.by = FY - 11; this.bounces++; w.snd('pogo'); w.dust(this.bx, FY, 8); const alto = this.bounces % 2; this.vy = alto ? -6.7 : -4.6; this.vx = Math.sign(p.x - this.bx || 1) * (alto ? 2.5 : 3.5); if (this.bounces % 3 === 0) { w.shocks(this.bx, 3, 6); w.quake(4); } if (this.bounces >= 7) { this.vy = -3; this.set('mareado'); } } if (this.bounces === 4 && this.t % 90 === 0) this.stop = 0; break;
      case 'mareado': this.vy += 0.25; this.by = Math.min(FY - 10, this.by + this.vy); if (this.t > 78) { if (w.rnd() < 0.55) this.set('paro3'); else this.set('idle'); } break;
      case 'paro3': this.by += (80 - this.by) * 0.1; this.bx += (CX - this.bx) * 0.08; if (this.t === 1) w.snd('gong'); if (this.t === 24 || this.t === 56) { w.snd('freeze'); this.stop = 56; const v = this.t > 30; for (let i = 0; i < 9; i++) { const x = p.x - 120 + i * 30 + (v ? 15 : 0); if (x > 4 && x < 380) w.add('dart', x, 26, 0, 5.5, { delay: 42, hw: 3, hh: 4, life: 60 }); } } if (this.t > 104) this.set('idle'); break;
      case 'stun': this.vy += 0.25; this.by = Math.min(FY - 10, this.by + this.vy); if (this.t > 120) this.set('idle'); break;
    }
  }
  draw(g: Ctx, w: World) {
    const a = this.age, S = this.state, gone = S === 'dead' && w.pt > 111;
    if (this.stop > 0) { g.fillStyle = `rgba(90,130,220,${0.3 * Math.min(1, this.stop / 10)})`; g.fillRect(-10, -10, 420, 240); }
    const b = (A ??= new Buf(384, 216)).clear(), Y = CY + this.drop, tilt = this.loose ? 0.12 : 0; // caja del reloj
    if (this.pen > 0 || Math.abs(this.ang) > 0.02) { const q = this.bob(); b.at(); b.cap(CX, 60, q.x, q.y, 1.2, 1.2, [0x7a5420, 0xc89038]); b.ell(q.x, q.y, 12, 12, GOLD); b.ell(q.x, q.y, 7, 7, [0xc89038, 0xffd878]); }
    b.at(CX, Y, tilt); if (!this.loose) for (const [x, l] of [[-16, 44 + Math.sin(a * 0.03) * 5], [16, 52 - Math.sin(a * 0.03) * 5]]) { for (let i = 28; i < l; i += 3) b.px(x, i, 0xc89038); b.ell(x, l + 5, 3.6, 7, [0x4a5a3a, 0x8aa05a]); }
    b.poly([[-34, 28], [-34, -18], [34, -18], [34, 28]], WOOD); b.poly([[-44, -14], [0, -46], [44, -14], [36, -10], [-36, -10]], WOOD.slice(0, 3)); b.line(-44, -14, 0, -46, 0xc08850); b.line(44, -14, 0, -46, 0xc08850);
    for (const s of [-1, 1]) { b.ell(s * 34, 6, 7, 5, [0x24482c, 0x4f8a44, 0x9ac860], s); b.ell(s * 30, -20, 7, 5, [0x24482c, 0x4f8a44, 0x9ac860], -s * 0.6); b.ell(s * 26, 28, 7, 4, [0x24482c, 0x4f8a44, 0x9ac860]); }
    b.ell(0, 10, 19, 17, GOLD); b.ell(0, 10, 16, 14.4, [0xe0cc98, 0xfff4d4]); for (let i = 0; i < 12; i++) b.px(Math.sin(i * 0.5236) * 13, 10 - Math.cos(i * 0.5236) * 11.6, 0x54302a);
    const h = this.stop > 0 ? 3 : a * (this.stage > 1 ? 0.12 : 0.05); b.line(0, 10, Math.sin(h) * 11, 10 - Math.cos(h) * 10, 0x2c1620); b.line(0, 10, Math.sin(h / 12 - 0.2) * 7, 10 - Math.cos(h / 12 - 0.2) * 7, 0xb8283f); b.ell(0, 10, 1.6, 1.6, 0x2c1620);
    b.ell(0, -20, 10, 10, 0x140a12); b.poly([[-10, -20], [10, -20], [10, -9], [-10, -9]], 0x140a12); for (const s of [-1, 1]) b.poly([[s * 10, -28], [s * 18, -31], [s * 18, -11], [s * 10, -9]], [0x54302a, 0x8a5438]); // puertita
    if (this.out() && !this.loose) { const x0 = CX, y0 = CY - 18, dx = this.bx - x0, dy = this.by - y0, L = Math.hypot(dx, dy), n = Math.max(4, L / 2); b.at(); for (let i = 0; i < n; i++) { const u = i / n, k = Math.sin(i * 1.3) * 3.4; b.px(x0 + dx * u - (dy / L) * k, y0 + dy * u + (dx / L) * k, i & 1 ? 0xc4d0e8 : 0x8794b8); b.px(x0 + dx * u - (dy / L) * k + 1, y0 + dy * u + (dx / L) * k, 0x8794b8); } }
    const n = this.wear; b.at(CX, Y, tilt); // se raja el vidrio, se astilla la madera y salta un resorte
    if (n > 0) { b.scar([[-12, 2], [-5, 7], [-7, 13], [-1, 20]], 0x5c6a80, 0xffffff); b.scar([[-5, 7], [4, 4]], 0x5c6a80, 0xffffff); } if (n > 1) { b.scar([[-30, -18], [-26, -8], [-29, 2], [-24, 12]], 0x2c1620, 0xc08850); b.bite(-41, -15, 4, 3); b.scar([[4, 4], [10, 8], [9, 17]], 0x5c6a80, 0xffffff); }
    if (n > 2) { b.ell(6, 16, 5, 4, 0x2c1620); b.bite(22, -32, 4.4, 3.4); b.tape(-26, 18, 1.3); b.scar([[30, -16], [25, -4], [29, 6]], 0x2c1620, 0xc08850); } if (n > 3) { b.bite(-16, -36, 4.6, 3.4); b.bite(34, 24, 4); for (let i = 0; i < 20; i++) b.px(8 + i * 0.9 + Math.sin(i * 1.5) * 2.4, 16 + i * 0.7 + Math.cos(i * 1.5) * 2.4 + Math.sin(a * 0.2) * i * 0.1, i & 1 ? 0xffffff : 0x8794b8); }
    b.at(); b.outline(0x140a12); if (!gone) b.blit(g, 0, 0);
    if (S === 'apunta') { g.fillStyle = this.t & 2 ? '#ff8a6a' : '#ffe28a'; const n = 24; for (let i = 2; i < n; i++) g.fillRect(Math.round(CX + (this.tx - CX) * (i / n)), Math.round(CY - 14 + (this.ty - CY + 14) * (i / n)), 2, 2); }
    const q = (B ??= new Buf(60, 60, 30, 30)).clear(), dizzy = S === 'stun' || S === 'mareado' || S === 'dead', f = this.loose ? this.vx < 0 : w.p.x < this.bx, fl = Math.sin(a * (S === 'canto' ? 0.5 : 0.9)) * 4, inn = !this.out(), X = 0, V = inn ? -16 : 0; // pájaro
    q.at(X, V, this.loose && S === 'rebota' ? clamp(this.vy * 0.07, -0.5, 0.5) : 0); q.poly([[-8, -2], [-19, -8 + fl * 0.4], [-18, 0], [-9, 4]], BIRD.slice(0, 3)); q.ell(-1, 1, 11, 9.6, BIRD); q.ell(2, 4, 7, 6, [0xe0cc98, 0xfff4d4]); q.ell(-4, 1 - fl * 0.5, 7, 4.4, BIRD.slice(0, 3), -0.5 + fl * 0.1); q.ell(4, -6, 8, 7, BIRD);
    for (const [x, y] of [[0, -14], [3, -16], [6, -14]].slice(n > 3 ? 2 : n > 1 ? 1 : 0)) q.cap(4, -11, x, y, 1.3, 1, [0xb8283f, 0xff6a58]); const o = S === 'canto' || S === 'dispara' || S === 'change' ? 3 : 0; q.poly([[10, -8], [19, -5 - o * 0.4], [10, -4]], GOLD); q.poly([[10, -4], [17, -3 + o], [9, -1 + o * 0.4]], GOLD.slice(0, 2));
    if (n > 1) q.scar([[-8, 2], [-4, 5]], 0x14406a, 0xc0f4ff); if (n > 2) q.tape(-3, -2, 0.8); if (n > 3) { q.bite(-17, -6, 3); q.bite(-15, 2, 1.8); }
    if (dizzy) { q.line(4, -9, 7, -5, 0x140a12); q.line(7, -9, 4, -5, 0x140a12); } else { q.ell(6, -7.4, 3, 3.2, 0xffffff); q.ell(7, -7, 1.4, 1.8, 0x140a12); q.line(3, -11, 9, -9, 0x14406a); }
    if (!inn || S === 'intro') finish(q, g, this, this.bx, this.by, f, w, 0x0c1424); if (dizzy && S !== 'dead') stars(g, this.bx, this.by - 20, this.t);
  }
}
