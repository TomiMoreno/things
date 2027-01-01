import { Buf, type Ctx } from '../px';
import { Boss, box, finish, type Hit, type World } from '../world';
let B: Buf;
/** Muñeco de práctica: un alfiletero que no se rinde. */
export class Alfiletero extends Boss {
  wob = 0; combo = 0; since = 0;
  constructor() { super(); this.setHp(999999); this.stunAt = 1e9; this.x = 260; this.introT = 5; }
  hurt() { return [box(this.x, this.y - 13, 17, 13)]; }
  hits(): Hit[] { return []; }
  aim() { return { x: this.x, y: this.y - 14 }; }
  ai(w: World) { this.wob *= 0.9; if (this.t % 200 === 150) { w.snd('throw'); this.wob = 1; const d = w.p.x < this.x ? -1 : 1; w.add('ball', this.x + d * 18, this.y - 12, d * 2.3, 0, { hw: 7, hh: 7, ref: true, brk: false, dmg: 0, floor: 'pass' }); }
    const q = w.projs.find(o => o.k === 'ball' && o.own); if (q && Math.abs(q.x - this.x) < 14) { q.life = 0; w.popFx(q); this.damage(w, 3, this.x, this.y - 12); } if (++this.since > 90) this.combo = 0; }
  damage(w: World, n: number, x: number, y: number) { super.damage(w, n, x, y); this.wob = 1; this.combo++; this.since = 0; }
  draw(g: Ctx, w: World) {
    const b = (B ??= new Buf(70, 60, 35, 52)).clear(), k = Math.sin(this.age * 0.7) * this.wob; b.at(0, 0, k * 0.08, 1 + k * 0.1, 1 - k * 0.1);
    b.ell(0, -12, 18, 12.5, [0x7a1628, 0xb82a3c, 0xe0545a, 0xff9a90]); for (const x of [-12, -6, 0, 6, 12]) b.curve([[x * 0.2, -24], [x, -13], [x * 0.7, -1]], 0.6, 0.6, 0x7a1628);
    b.ell(0, -24, 6, 2.6, [0x2f7a3a, 0x5fb850]); for (const [x, c] of [[-9, 0xffd84a], [8, 0x7ac8ff], [2, 0xffffff]]) { b.line(x, -20, x * 1.4, -31, 0xb8c4dc); b.ell(x * 1.4, -32, 1.9, 1.9, c); }
    b.px(-5, -12, 0x2a0a14); b.px(-5, -11, 0x2a0a14); b.px(5, -12, 0x2a0a14); b.px(5, -11, 0x2a0a14); b.line(-2, -8, 2, -8, 0x2a0a14);
    finish(b, g, this, this.x, this.y, false, w);
  }
}
