import { Player, drawMouse } from '../../player';
import { type Buf, type Ctx } from '../../px';
import { ink, gold, put, sprite, sin, cos, round } from './paint';

export const skin = [0xa94f54, 0xe57c62, 0xffaa75, 0xffcd91, 0xffe2a6];
export const nightie = [0xa35b4d, 0xda9155, 0xfac265, 0xffe392, 0xfff5c4];
export const mint = [0x214659, 0x276661, 0x399778, 0x75c889, 0xc2e690];
const hair = [0x211329, 0x361c32, 0x51263a, 0x803b41];
export const fur = [0x191329, 0x241a38, 0x36284e, 0x513d70, 0x786098];
export function mouse(g: Ctx, t: number, x: number, y: number, k = 1, pose: 'hero' | 'sit' | 'sleep' | 'bare' | 'happy' = 'hero', angle = 0) {
  const phase = Math.floor(t / 10) % 10, blink = t % 200 > 193 || pose === 'sleep';
  const b = sprite('mouse' + pose + phase + blink, 42, 36, 22, 31, b => {
    const p = new Player(); p.ab.atk = false; p.ground = true; p.sit = pose === 'sit';
    p.age = blink ? 2 : phase * 10 + 11; p.tail = [-1, 0, -4, sin(phase * 0.628) * 1.7];
    if (pose === 'happy') p.win = 1;
    drawMouse(b, p);
    if (pose === 'sit' || pose === 'bare') {
      // Antes de que Clara le termine la capa.
      for (let j = 0; j < b.d.length; j++) {
        const v = b.d[j], r = v & 255, green = v >> 8 & 255;
        if (j % b.w < b.ox + 6 && r > green * 1.95) b.d[j] = 0;
      }
      b.at(); b.ell(0, -4, 4.7, 4.1, [0x9486a4, 0xcfc3d2, 0xf4ecec]); b.ell(2, -4, 2.6, 3, 0xfffaf2);
      b.cap(1, -6, 4, -4, 1.5, 1.3, [0xc86c80, 0xf0a0a4]);
    }
  }, true);
  put(g, b, x, y, 1, k, Math.abs(k), angle);
}

// Cabeza con el origen entre los ojos. Horquilla de luna y mechón rebelde en todas las poses.
export function clara(g: Ctx, t: number, x: number, y: number, k: number, mood: 'back' | 'sad' | 'try' | 'smile' | 'asleep' | 'joy', angle = 0) {
  const closed = mood === 'asleep' || t % 250 > 242, back = mood === 'back';
  const b = sprite('clara' + mood + closed + k, 2 * Math.ceil(k * 48), 2 * Math.ceil(k * 47), Math.ceil(k * 48), Math.ceil(k * 47), b => {
    b.at(0, 0, 0, k, k); b.dither = 0.1;
    const curl = (cx: number, cy: number, r: number) => {
      b.ell(cx, cy, r, r * 0.97, hair);
      b.ell(cx + 0.7, cy + 0.8, r * 0.84, r * 0.79, 0x361c32);
      b.curve([[cx - r * 0.7, cy], [cx - r * 0.56, cy - r * 0.4], [cx - r * 0.19, cy - r * 0.57]], 0.5, 1.15, 0x954445);
    };
    // de frente, los rulos caen a los costados y dejan libre el mentón
    b.ell(0, back ? -4 : -9, 34, back ? 34 : 29, hair);
    for (let i = 0; i < 17; i++) if (back || sin(i * 0.37) < 0.72) curl(30 * cos(i * 0.37), -4 + 27 * sin(i * 0.37), 9.7 + sin(i * 4.2) * 2.7);
    b.curve([[-11, -33], [-7, -39], [0, -43], [7, -43], [9, -40], [7, -39]], 2.2, 0.6, hair);
    if (back) { for (let i = 0; i < 9; i++) curl(19 * cos(i * 2.2), -6 + 18 * sin(i * 2.2), 11); curl(0, -4, 14); }
    else {
      for (const d of [-1, 1]) { b.ell(d * 25, 6, 6, 6, skin); b.ell(d * 26, 6, 2, 3, 0xcd6657); }
      b.ell(0, 1, 26, 24, skin); b.ell(0, 6, 25.4, 18, 0xffb47d);
      b.ell(-2, 5, 22.5, 17, 0xffc68e);
      for (const d of [-1, 1]) {
        const ex = 11 * d;
        b.ell(16 * d, 8, 5.4, 2.9, 0xfa9073);
        for (const j of [0, 2, 4]) b.px(d * (14 + j), 7 + (j === 2 ? 1 : 0), 0xc05b52);
        const m = mood === 'smile' || mood === 'joy' || mood === 'asleep' ? 0 : 3;
        b.curve([[ex - 4 * d, -7 - m], [ex, -8], [ex + 4 * d, -7 + m / 2]], 1.1, 0.7, 0x562738);
        if (closed || mood === 'joy') {
          const r = mood === 'joy' ? -2 : 1.7;
          b.curve([[ex - 3.7, 1], [ex, 1 + r], [ex + 3.7, 1]], 1.1, 1, ink);
        } else {
          b.ell(ex, 1, 2.9, 4.25, ink); b.ell(ex, 3, 1.6, 1.1, 0x864036);
          b.ell(ex - 0.85, -0.65, 1, 1, 0xfff7dd); b.line(ex, -2, ex + d * 3.4, -2, ink);
        }
      }
      b.cap(-1, 7, 1, 7, 0.8, 1, 0xdb795b);
      const m = mood === 'sad' ? 1.7 : mood === 'asleep' ? 0 : mood === 'try' ? -1.3 : -2.3;
      b.curve([[-4.3, 14 + m], [-1.5, 14], [1.9, 14], [4.3, 14 + (mood === 'try' ? 0.3 : m)]], 0.87, 0.83, 0x743039);
      for (const [u, v, r] of [[-27,-11,8],[-22,-20,10],[-11,-24,11],[1,-24,9],[12,-23,10],[22,-17,9],[27,-8,7]]) curl(u, v, r);
      b.curve([[-13,-20],[-10,-14],[-6,-12],[-1,-13],[0,-16],[-2,-17]], 3, 0.7, 0x381b2c);
    }
    const u = back ? -27 : 27;
    b.ell(u, -16, 4.5, 4.5, gold); b.ell(u + 1.8, -17.4, 3.9, 3.9, 0x361c32);
    b.ell(u - 4, -13, 1, 1, 0xfff4b3);
  }, true);
  put(g, b, x, y, 1, 1, 1, angle);
}
export function torso(b: Buf, day: boolean) {
  const c = day ? mint : nightie;
  b.cap(0, 38, 0, 85, 22, 28, c); b.cap(0, 16, 0, 32, 8, 8, skin);
  if (day) { b.curve([[-21, 28],[-12, 34],[0, 39],[12, 34],[21, 28]], 7, 4, c); }
  else for (const d of [-1, 1]) { b.ell(d * 8, 30, 9, 5, [0xffcf80, 0xfff3c6], -d * 0.42); b.ell(0, 41, 1.6, 1.6, gold); }
}
export function cat(g: Ctx, t: number, x: number, y: number, k: number, mood: 'tired' | 'stern' | 'nap' | 'alert', angle = 0) {
  const blink = t % 250 > 238 || mood === 'nap', sad = mood === 'tired';
  const w = Math.ceil(88 * k), h = Math.ceil(72 * k);
  const b = sprite('cat' + mood + blink + k, w * 2, h * 2, w, h, b => {
    b.at(0, 0, 0, k, k); b.dither = 0.15;
    for (const d of [-1, 1]) {
      const a = d * (sad ? 66 : 55), z = sad ? -51 : -65;
      b.poly([[d * 14,-31],[a,z],[d * 55,-6]], fur);
      b.poly([[d * 27,-33],[a - d * 7,z + 10],[d * 50,-16]], [0x562e52, 0xa0516e, 0xf28289]);
      b.line(a, z, d * 25, -33, 0xb296bd);
    }
    b.ell(0, 0, 59, 43, fur); b.ell(0, 3, 58, 40, [0x171227,0x231933,0x302345,0x42315d]);
    for (const i of [-1, 0, 1]) b.cap(i * 13, -38, i * 10, i ? -28 : -24, 3.6, 0.9, 0x20162f);
    for (const d of [-1, 1]) {
      for (const u of [0, 8]) b.cap(d * 56, u, d * 46, u + 3, 2, 0.7, ink);
      const ex = d * 26;
      if (blink) b.curve([[ex - 12, 0],[ex - 6, 3],[ex + 4, 4],[ex + 12, 0]], 1.6, 1.2, 0x9987b3);
      else {
        b.ell(ex, -3, 15, 13, ink); b.ell(ex, -3, 13.3, 11.6, [0x819835,0xd8db49,0xffff99]);
        const pupil = ex - (sad ? 4 : 0);
        b.ell(pupil, -2, sad ? 8.4 : 4, 10, 0x100c22);
        b.ell(pupil - 2, -5, 2.6, 2.6, 0xffffff); b.ell(pupil + 3, 1, 1.2, 1.2, 0xfff8d7);
        const z = sad ? 7 : mood === 'stern' ? -5 : 0;
        b.poly([[ex - d * 16,-23],[ex + d * 17,-23],[ex + d * 17,-10 + z],[ex - d * 16,-10 - z]], 0x392950);
        if (sad) b.curve([[ex - 7, 6],[ex, 8],[ex + 6, 6]], 0.8, 0.8, 0xc7e8ed);
      }
      b.ell(d * 10, 21, 16, 12, [0x766587,0xbeb0cc,0xeadcec]);
      for (let i = -1; i <= 1; i++) b.line(d * 19, 21 + i * 3, d * (73 - i * 3), 19 + i * 12, 0xe5d8e1);
    }
    b.poly([[-7,12],[7,12],[0,19]], [0xb34667,0xffacaa]); b.curve([[-10,24],[-5,25],[0,21],[5,25],[10,24]], 1, 1, 0x42233c);
  }, true);
  put(g, b, x, y, 1, 1, 1, angle);
}
export function sitting(g: Ctx, t: number, x: number, y: number, k: number, stern: boolean) {
  const p = round(3 * sin(t * 0.032));
  put(g, sprite('tail' + p, 67, 43, 5, 35, b => {
    b.curve([[0,-9],[21,-3],[41,-4],[52,-10],[54,-19 + p],[49,-24 + p]], 6, 3, fur);
  }, true), x, y, 1, k / 0.45);
  put(g, sprite('body', 65, 61, 32, 55, b => {
    b.cap(0, -13, 0, -38, 20, 14, fur);
    for (const d of [-1, 1]) { b.ell(16 * d, -9, 8, 10, fur); b.cap(8 * d, -23, 7 * d, -4, 5, 4, fur); b.ell(8 * d, -3, 6, 3, fur); }
    b.poly([[-10,-34],[0,-19],[10,-34]], [0x837899,0xd2c1d9]);
  }, true), x, y, 1, k / 0.45);
  const head = y - round(k * 101) + round(sin(t * 0.04));
  cat(g, t, x, head, k, stern ? 'stern' : 'alert');
  return head;
}
