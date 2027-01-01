import type { Inp } from './input';
import { Buf, clamp, type Ctx, type Ramp } from './px';
import { FY, needle, type Box, type World } from './world';

export const MAXHP = 5, MAXSOUL = 99, COST = 33;
const G = 0.25, RUN = 1.95, JUMP = -4.7, DJUMP = -4.2, DASH = 5.2, DASHN = 11;

export class Player {
  x = 60; y = FY; vx = 0; vy = 0; face = 1; ground = true; coyote = 0; jbuf = 0; abuf = 0; dbuf = 0;
  dj = true; airDash = true; dashT = 0; dashCd = 0; atkT = 0; atkCd = 0; atkDir: 's' | 'u' | 'd' = 's'; atkHit = false; alt = false;
  hp = MAXHP; soul = 0; inv = 0; healT = 0; spT = 0; hurtT = 0; recoil = 0; run = 0; land = 0; drop = 0; cut = false; age = 0; win = 0; flip = 0; guard = 0;
  tail = [0, 0, 0, 0];

  body(): Box { return { x: this.x - 4, y: this.y - 14, w: 8, h: 13 }; }
  attackBox(): Box | null {
    if (this.atkT < 1 || this.atkT > 5) return null;
    if (this.atkDir === 's') return { x: this.face > 0 ? this.x - 2 : this.x - 36, y: this.y - 23, w: 38, h: 23 };
    if (this.atkDir === 'u') return { x: this.x - 15, y: this.y - 50, w: 30, h: 36 };
    return { x: this.x - 14, y: this.y - 8, w: 28, h: 32 };
  }
  gain(n: number) { this.soul = Math.min(MAXSOUL, this.soul + n); }
  buffer(i: Inp) { if (i.jump) this.jbuf = 8; if (i.atk) this.abuf = 8; if (i.dash) this.dbuf = 8; }
  pogo(w: World) { this.vy = -4.5; this.dj = true; this.airDash = true; this.dashCd = 0; this.cut = true; w.snd('pogo'); w.ring(this.x, this.y + 6, 0xffffff, 12); }
  hurt(w: World, n: number, fromX: number) {
    this.hp = Math.max(0, this.hp - n); this.inv = 84; this.hurtT = 15; this.dashT = 0; this.healT = 0; this.spT = 0; this.atkT = 0; this.flip = 0;
    this.vx = (this.x < fromX ? -1 : 1) * 3; this.vy = -2.9; this.ground = false; w.snd('hurt');
    w.fx(14, this.x, this.y - 8, [0xffffff, 0xe24a58, 0x2a1838], 2.6); w.ring(this.x, this.y - 8, 0xe24a58, 22);
  }

  update(w: World, i: Inp) {
    this.age++;
    for (const k of ['jbuf', 'abuf', 'dbuf', 'inv', 'coyote', 'atkCd', 'dashCd', 'land', 'drop', 'flip', 'guard'] as const) if (this[k] > 0) this[k]--;
    this.buffer(i);
    if (this.atkT > 0 && ++this.atkT > 8) this.atkT = 0;
    if (w.phase === 'lose') return;
    const dir = (i.r ? 1 : 0) - (i.l ? 1 : 0);
    if (this.hurtT > 0) { this.hurtT--; this.vx *= 0.93; }
    else if (this.dashT > 0) this.dashT--;
    else {
      // Curarse: quieto en el suelo, manteniendo el botón
      if (i.heal && this.ground && this.soul >= COST && this.hp < MAXHP && this.spT <= 0) {
        this.healT++; this.vx = 0;
        if (this.healT % 6 === 0) w.fx(2, this.x + (Math.random() - 0.5) * 20, this.y - 2, [0xffe9a0, 0xffffff], 0.5, -0.05, 26);
        if (this.healT >= 50) { this.healT = 0; this.hp++; this.soul -= COST; w.snd('heal'); w.ring(this.x, this.y - 9, 0xffe9a0, 24); w.fx(16, this.x, this.y - 9, [0xffe9a0, 0xffffff], 2, 0, 30); }
      } else {
        this.healT = 0;
        this.vx = dir * RUN; if (dir && this.atkT === 0) this.face = dir;
        if (this.jbuf > 0) this.tryJump(w, i);
        if (!i.jumpH && this.vy < -1.6 && !this.cut) { this.vy = -1.6; this.cut = true; }
        if (this.dbuf > 0 && this.dashCd <= 0 && (this.ground || this.airDash)) {
          this.dbuf = 0; if (dir) this.face = dir; this.dashT = DASHN; this.dashCd = 27; if (!this.ground) this.airDash = false;
          this.atkT = 0; this.flip = 0; w.snd('dash'); w.dust(this.x - this.face * 4, this.y, 8);
        }
        if (this.abuf > 0 && this.atkCd <= 0 && this.dashT <= 0) {
          this.abuf = 0; this.flip = 0; this.atkT = 1; this.atkCd = 15; this.atkHit = false; this.alt = !this.alt; if (dir) this.face = dir;
          this.atkDir = i.u ? 'u' : i.d && !this.ground ? 'd' : 's'; w.snd('slash');
        }
        if (i.sp && this.soul >= COST && this.spT <= 0) {
          this.soul -= COST; this.spT = 16; this.atkT = 0; this.vy = Math.min(this.vy, 0); w.snd('throw'); w.quake(2);
          if (i.u) w.add('needle', this.x, this.y - 22, 0, -9, { hw: 6, hh: 14, life: 26, brk: false, pogo: false, floor: 'pass' });
          else { w.add('needle', this.x + this.face * 12, this.y - 9, this.face * 9, 0, { hw: 14, hh: 6, life: 26, brk: false, pogo: false, floor: 'pass' }); this.recoil = -this.face * 2; }
        }
      }
    }
    if (this.dashT > 0) { this.vx = this.face * DASH; this.vy = 0; if (!w.quiet && this.dashT % 2 === 0) w.fx(2, this.x - this.face * 5, this.y - 7, [0xe24a58, 0xd8d0e8], 0.5, 0, 16); }
    else if (this.spT > 0) { this.spT--; this.vy = 0; if (!this.ground) this.vx *= 0.3; }
    else this.vy = Math.min(this.vy + G, 5.4);
    this.recoil *= 0.82;
    this.x = clamp(this.x + this.vx + this.recoil + w.wind, 8, w.W - 8);
    const py = this.y, was = this.ground; this.y += this.vy; this.ground = false;
    if (this.y >= FY) { this.y = FY; this.ground = true; }
    else if (this.vy >= 0 && this.drop <= 0) for (const q of w.plats) if (py <= q.y + 0.01 && this.y >= q.y && this.x > q.x - 3 && this.x < q.x + q.w + 3) { this.y = q.y; this.ground = true; }
    if (this.y < 16) { this.y = 16; this.vy = Math.max(this.vy, 0); }
    if (this.ground) { if (!was && this.vy > 1) { w.snd('land'); w.dust(this.x, this.y, 4); this.land = 6; } this.vy = 0; this.coyote = 6; this.dj = true; this.airDash = true; this.cut = false; }
    this.run += Math.abs(this.vx) * 0.17;
    if (!w.quiet) { // bufanda con inercia
      const T = this.tail, tx = -this.vx * this.face * 1.5 - 1, ty = clamp(-this.vy * 1.4, -7, 5) + Math.sin(this.age * 0.16) * 0.9;
      T[0] += (tx - T[0]) * 0.3; T[1] += (ty - T[1]) * 0.3; T[2] += (T[0] * 1.9 - T[2]) * 0.2; T[3] += (T[1] * 1.8 + Math.sin(this.age * 0.16 - 1) - T[3]) * 0.2;
    }
  }
  private tryJump(w: World, i: Inp) {
    if (i.d && this.ground && this.y < FY) { this.drop = 12; this.jbuf = 0; this.ground = false; this.coyote = 0; this.y += 1; return; }
    if (this.ground || this.coyote > 0) { this.vy = JUMP; w.snd('jump'); w.dust(this.x, this.y, 4); }
    else if (this.dj) { this.vy = DJUMP; this.dj = false; this.flip = 14; w.snd('djump'); w.ring(this.x, this.y, 0xbfd8ff, 11); w.fx(8, this.x, this.y, [0xbfd8ff, 0xffffff], 1.4, 0.02, 20); }
    else return;
    this.jbuf = 0; this.coyote = 0; this.ground = false; this.cut = false;
  }

  draw(g: Ctx, w: World) {
    if (w.phase === 'lose' && w.pt > 2) return;
    if (this.inv > 0 && this.hurtT <= 0 && (this.inv >> 2) & 1) g.globalAlpha = 0.45;
    const b = (b0 ??= new Buf(96, 80, 48, 56)).clear(); drawMouse(b, this); b.outline(0x150d1e); if (this.hurtT > 10) b.tint(0xffffff);
    b.blit(g, this.x, this.y, this.face < 0); g.globalAlpha = 1;
    if (this.atkT > 0 && this.atkT < 7) drawSlash(g, this);
    if (this.healT > 0) { g.fillStyle = '#ffe9a0'; const k = this.healT / 50; for (let a = 0; a < 26 * k; a++) { const q = a * 0.2417 - 1.57; g.fillRect(Math.round(this.x + Math.cos(q) * 17), Math.round(this.y - 9 + Math.sin(q) * 17), 2, 2); } }
  }
}
let b0: Buf | undefined;

export interface Skin { art: Record<string, number>; fur: Ramp; paw: Ramp; cape: Ramp; hem: number; eye: number }
const HERO: Skin = {
  art: { W: 0xf4ecec, w: 0xcfc3d2, d: 0x9486a4, p: 0xe88a98, P: 0xf8b4b4, c: 0xfffaf2, n: 0xe0566e, b: 0xf6b9b4, e: 0x1c1226, h: 0xffffff },
  fur: [0x9486a4, 0xcfc3d2, 0xf4ecec], paw: [0xc86c80, 0xf0a0a4], cape: [0x7c1834, 0xb8283f, 0xe2434c, 0xff7a68], hem: 0xffb48c, eye: 0x1c1226,
};
/** Paleta fría para El Reflejo. */
export const GLASS: Skin = {
  art: { W: 0x5a6aa8, w: 0x3c4680, d: 0x262c58, p: 0x6a4a90, P: 0x8c68b0, c: 0x8094cc, n: 0xb0e8ff, b: 0x4c5898, e: 0x9cf4ff, h: 0xffffff },
  fur: [0x262c58, 0x3c4680, 0x5a6aa8], paw: [0x4c5898, 0x8094cc], cape: [0x101430, 0x1c2450, 0x2c3a78, 0x4a60a8], hem: 0x9cf4ff, eye: 0x9cf4ff,
};
const HEAD = [
  '......wwWWWw.......',
  '....wwWWWWWWww.....',
  '...wWWWWWWWWWWw....',
  '..wWWWWWWWWWWWWw...',
  '..wWWWWWWWehWWWWw..',
  '..wWWWWWWWeeWWWccn.',
  '..wwWWWWWWeeWWcccnn',
  '..dwWWWWWWeeWccccc.',
  '...dwWWWbbWWWcccc..',
  '....ddwwWWWWccc....',
  '......ddddwww......',
];
const EAR = ['..wWWw...', '.wWWWWWw.', 'wWWPPPWWw', 'wWPPppPWw', 'wWPppppWw', 'wwPppppWw', '.wwppppw.', '..wwwww..'];
const EAR2 = ['..wwww..', '.wwWWww.', 'dwPPPPww', 'dwPpppww', 'ddppppww', '.ddppww.', '..dddd..'];

/** El Ratoncito, mirando a la derecha, con los pies en el origen. */
export function drawMouse(b: Buf, p: Player, k: Skin = HERO) {
  b.dither = 0;
  const air = !p.ground, dash = p.dashT > 0, heal = p.healT > 0, hurt = p.hurtT > 0, atk = p.atkT > 0, mov = p.ground && Math.abs(p.vx) > 0.3 && !hurt && !dash;
  const st = Math.sin(p.run), ct = Math.cos(p.run), breath = Math.sin(p.age * 0.06), rise = air && p.vy < -1;
  const bob = mov ? Math.round(Math.abs(ct) * 1.8) : 0, sq = p.land > 3 ? 0.8 : p.land > 0 ? 0.92 : heal ? 0.92 : rise && !dash ? 1.08 : 1;
  const spin = p.flip > 0 ? (1 - p.flip / 14) * Math.PI * 2 : 0;
  const tilt = spin || (dash ? 0.3 : hurt ? -0.4 : mov ? 0.1 : air ? clamp(p.vy * 0.03, -0.1, 0.14) : 0);
  const at = () => b.at(0, -bob, tilt, 2 - sq, sq, 0, spin ? -10 : 0);
  const T = p.tail, sway = Math.sin(p.age * 0.08), lag = clamp(-p.vy, -3, 3), curl = p.flip > 0;
  // cola larga, con punta fina
  at(); b.curve(curl ? [[-4, -4], [-9, -5], [-10, -10], [-6, -14]] : [[-3, -3], [-8, -1.5 - lag * 0.4], [-13, -3 - lag + sway], [-16, -7 - lag * 1.5 + sway], [-15, -12 - lag * 1.6 + sway * 2], [-12, -13 - lag * 1.6 + sway * 2]], 1.15, 0.6, k.paw);
  // patas
  if (curl) { b.ell(-2, -2, 2.6, 1.7, k.paw); b.ell(3, -2, 2.6, 1.7, k.paw); }
  else if (dash) { b.cap(-3, -3, -9, -1, 1.7, 1.4, k.paw); b.cap(0, -2.4, -6, 0.6, 1.7, 1.4, k.paw); }
  else if (air) { b.cap(-2, -3, rise ? -4 : -5, rise ? 1 : -1.5, 1.7, 1.5, k.paw); b.cap(2, -3, rise ? 2 : 4, rise ? 0 : -1.5, 1.7, 1.5, k.paw); }
  else if (mov) { b.at(); for (const s of [-1, 1]) { const x = st * s * 5 - 0.5, y = Math.max(0, ct * s) * 3; b.cap(s * 1.2, -4, x, -1.4 - y, 1.5, 1.4, k.paw); b.ell(x + 1, -1 - y, 2.5, 1.4, k.paw); } }
  else { b.at(); const w = atk && p.atkDir === 's' ? 2.5 : 0; b.ell(-3 - w, -1, 2.7, 1.5, k.paw); b.ell(3.4 + w, -1, 2.7, 1.5, k.paw); }
  at();
  const free = !atk && p.spT <= 0 && !dash;
  if (free && !curl) { needle(b, -9, -20, 6, -1); b.px(-10, -21, k.hem); b.px(-11, -20, k.cape[2]); b.px(-12, -20, k.cape[2]); }
  // orejas: se peinan con el movimiento
  const ear = clamp((dash ? -0.35 : mov ? -0.22 : 0) + (air ? p.vy * 0.07 : 0) + (p.age % 170 < 8 ? 0.18 : 0) + (heal ? 0.25 : 0), -0.8, 0.45), hy = heal ? 1 : p.ground && !mov ? Math.round(breath * 0.5) : 0, hx = atk && p.atkDir === 's' ? 1 : 0;
  const head = (dx: number, dy: number, r: number, px: number, py: number) => { if (spin || !r) { at(); b.at(dx, dy - bob, tilt, 2 - sq, sq, 0, spin ? -10 : 0); } else b.at(dx, dy - bob, tilt + r, 2 - sq, sq, px, py); };
  head(hx, hy, ear * 0.7, 6, -18); b.art(EAR2, k.art, 3, -25);
  // cuerpo
  at(); b.ell(0, -5, 4.8, 4.8, k.fur); b.ell(2, -4, 2.6, 3.2, k.art.c);
  // capa: cuelga del cuello y flamea con inercia
  const X = -7 + T[0] * 0.9, Y = -2.5 + T[1] * 0.8, X2 = -9 + T[2] * 1.05, Y2 = -4 + T[3] * 1.1;
  if (curl) b.ell(-1, -7, 5.4, 4.6, k.cape);
  else { b.poly([[-3.5, -10], [3, -10], [1.4, -5], [-2, -2.4], [X, Y], [X2, Y2]], k.cape); b.line(X2, Y2, X, Y, k.hem); b.line(X, Y, -2, -2.4, k.hem); b.line(-2.6, -9, (X + X2) / 2 + 1, (Y + Y2) / 2 - 1, k.cape[0]); }
  // cabeza
  head(hx, hy, 0, 0, 0); b.art(HEAD, k.art, -7, -20);
  const W = k.art.W, E = k.eye;
  if (heal || hurt || p.win > 0) { for (let y = -16; y <= -13; y++) { b.px(3, y, W); b.px(4, y, W); } if (hurt) { b.line(2, -15, 4, -14, E); b.line(4, -14, 2, -13, E); } else { b.px(2, -14, E); b.px(3, -15, E); b.px(4, -15, E); b.px(5, -14, E); } }
  else if (p.age % 190 < 6) { for (let y = -16; y <= -13; y++) { b.px(3, y, W); b.px(4, y, W); } b.line(2, -14, 5, -14, E); }
  else if (atk || dash) { b.px(3, -16, W); b.px(4, -16, W); b.line(2, -17, 5, -16, k.art.d); }
  head(hx - (dash ? 1 : 0), hy + (dash ? 2 : 0), ear, -4, -18); b.art(EAR, k.art, -9, -27);
  // cuello de la capa
  at(); b.curve([[-3.6, -9], [0.5, -8], [4, -9]], 1.5, 1.4, k.cape.slice(1)); b.px(3, -8, 0xffd870); b.px(4, -8, 0xffd870);
  // brazo y aguja
  if (atk) {
    const u = Math.min(1, p.atkT / 3), f = p.alt ? 1 : -1, a = p.atkDir === 's' ? f * (-0.9 + u * 1.5) : p.atkDir === 'u' ? -1.57 + f * (0.8 - u) : 1.57 + f * (0.8 - u), c = Math.cos(a), s = Math.sin(a), x = 4 + c * 5, y = -6 + s * 5;
    needle(b, x - c * 3, y - s * 3, x + c * 20, y + s * 20); b.cap(2, -6.5, x, y, 1.5, 1.5, k.paw);
  } else if (p.spT > 0) b.cap(2, -7, 10, -8, 1.6, 1.5, k.paw);
  else if (dash) { needle(b, 0, -4, 21, -4); b.cap(1, -5, 6, -4, 1.5, 1.5, k.paw); }
  else if (curl) b.ell(4, -5, 1.8, 1.6, k.paw);
  else if (hurt) b.cap(2, -6, 6, -9, 1.5, 1.4, k.paw);
  else b.cap(2, -6, 4 + (mov ? st * 2 : 0), -4 - (heal ? 1.5 : 0) + (air ? -1.5 : 0), 1.5, 1.4, k.paw);
}
/** Medialuna del golpe: nace grande y se afina en 6 frames. */
export function drawSlash(g: Ctx, p: Player, c = ['#ffffff', '#cfe0ff', '#7f8fd0']) {
  const t = p.atkT, k = (t - 1) / 6, d = p.atkDir, R = 31, cx = Math.round(p.x), cy = Math.round(p.y - (d === 's' ? 10 : d === 'u' ? 16 : 6)), up = p.alt ? -1 : 1;
  for (let y = -27; y <= 27; y++) for (let x = 0; x <= R + 6; x++) {
    const a = Math.atan2(y * 1.25, x), r = Math.hypot(x, y * 1.25); if (Math.abs(a) > 1.4) continue;
    const u = (a * up) / 1.4, th = 16 * (1 - k * 0.85) * Math.cos(u * 1.5) * (t < 2 ? clamp(0.9 - u, 0, 1) : clamp(u + 1.6 - k * 1.6, 0, 1)), e = R + k * 5;
    if (r > e || r < e - th) continue;
    if (t > 4 && (x + y) & 1 && r < e - th * 0.35) continue;
    g.fillStyle = r > e - th * 0.35 ? c[0] : r > e - th * 0.7 ? c[1] : c[2];
    if (d === 's') g.fillRect(cx + x * p.face, cy + y, 1, 1); else g.fillRect(cx + y, cy + (d === 'u' ? -x : x), 1, 1);
  }
}
