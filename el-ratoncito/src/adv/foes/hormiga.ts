import { Buf, type Ctx } from '../../px';
import { Foe, type Field } from '../field';

/** Hormiga obrera: va y viene. El bicho más simple; sirve de ejemplo. */
const memo = new Map<string, Buf>();
export class Hormiga extends Foe {
  leg = 0;
  constructor(x: number, y: number) { super(x, y); this.setHp(3); this.hw = 9; this.h = 11; this.coins = 2; }
  ai(f: Field) { this.walk(f, 0.55); this.leg += 0.25; }
  draw(g: Ctx) {
    const k = (Math.floor(this.leg) & 3) + (this.flash > 3 ? 'f' : ''); let b = memo.get(k);
    if (!b) {
      b = new Buf(44, 30, 22, 24); const s = (Math.floor(this.leg) & 3) * 1.57;
      for (let i = 0; i < 3; i++) for (const d of [0, 1]) { const x = -3 + i * 4, q = Math.sin(s + i * 2 + d * 3.1) * 2; b.curve([[x, -5], [x + (i - 1) * 3 + q * 0.5, -7], [x + (i - 1) * 5 + q, 0]], 0.9, 0.5, d ? 0x3a1810 : 0x6a2c18); }
      b.ell(-8, -7, 6.4, 4.8, [0x4a1810, 0x8a3420, 0xc86038, 0xf0a060], -0.15); b.ell(0, -6, 3.4, 3, [0x6a2418, 0xa84828]); b.ell(7, -8, 4.4, 4, [0x6a2418, 0xa84828, 0xe08850]);
      b.px(9, -9, 0xffe8a0); b.px(9, -8, 0x1c0c0c); b.curve([[8, -11], [11, -15], [15, -15]], 0.5, 0.5, 0x6a2418); b.curve([[7, -11], [8, -16], [12, -18]], 0.5, 0.5, 0x6a2418); b.line(11, -6, 13, -5, 0x3a1810);
      b.outline(0x150d1e); if (this.flash > 3) b.tint(0xffffff); b.bake(); memo.set(k, b);
    }
    g.save(); g.translate(Math.round(this.x), Math.round(this.y)); if (this.face < 0) g.scale(-1, 1); g.drawImage(b.cv, -b.ox, -b.oy); g.restore();
  }
}
