// Después de hablar, cada jefe se va a su manera en vez de explotar. Solo en la Historia.
import { clamp, lerp } from '../px';
import { FY, box, type Boss, type World } from '../world';

interface B extends Boss { leg: number; wing: number; run: number; two: boolean; a: number; open: number; bl: { x: number; y: number; a: number }[]; tilt: number; vis: number; wings: number; hid: boolean; cl: unknown[]; armed: boolean; tong: number }
const ease = (n: number, a: number, k: number) => { const u = clamp((n - a) / k, 0, 1); return u * u * (3 - 2 * u); };
const lejos = (b: B, w: World) => b.x < w.p.x ? -1 : 1; // se van para el lado donde no estás
/** `n`: pasos desde que terminó de hablar (llega hasta unos 150). */
const SALE: Record<string, (b: B, w: World, n: number) => void> = {
  cuca(b, w, n) { // se acomoda y sale corriendo
    if (n < 34) { b.set('idle'); b.face = w.p.x < b.x ? -1 : 1; b.leg += 0.05; if (n > 18) { b.state = 'tellRun'; b.leg += 0.6; } if (n === 18) w.snd('squeak'); b.y = Math.min(FY, b.y + 3); return; }
    if (n === 34) { b.face = lejos(b, w); b.set('run'); w.snd('dash'); } b.leg += 0.8; b.x += b.face * Math.min(4.6, (n - 34) * 0.3); if (n % 4 === 0 && n < 100) w.dust(b.x - b.face * 20, FY, 3);
  },
  sapo(b, w, n) { // se agacha, salta fuera del cuadro y se escucha el chapuzón
    b.y = n < 40 ? Math.min(FY, b.y + 3) : b.y; if (n < 40) { b.state = n < 16 ? 'idle' : 'tellJump'; b.face = lejos(b, w); if (n === 16) w.snd('croak'); return; }
    if (n === 40) { const X = b.face < 0 ? -46 : w.W + 46; b.set('jump'); b.leap(X, 46, 0.3); w.snd('jump'); w.dust(b.x, FY, 16); } if (n <= 86) { b.x += b.vx; b.vy += 0.3; b.y += b.vy; }
    if (n === 86) { b.y = 900; const X = clamp(b.x, 26, w.W - 26); w.snd('boom'); w.snd('pop'); w.quake(6); for (let i = 0; i < 4; i++) w.fx(30, X, FY - 4 - i * 12, [0x8ad0f0, 0xe0f8ff, 0x4a90c0], 3.2 + i * 0.4, 0.12, 60); }
  },
  arana(b, w, n) { // recoge su hilo y sube
    b.set('hang'); if (n === 1) { b.vy = b.y; w.snd('throw'); } if (n === 24 || n === 54) w.snd('squeak'); const y0 = b.vy; b.y = n < 24 ? lerp(y0, Math.min(y0, FY - 34), ease(n, 0, 24)) + Math.sin(n * 0.4) : lerp(Math.min(y0, FY - 34), -90, ease(n, 30, 84)) + Math.sin(n * 0.2) * 2;
  },
  rata(b, w, n) { // reverencia, salto al alféizar y afuera
    b.armed = true; if (n < 62) { b.y = Math.min(FY, b.y + 3); b.vx = 0; b.face = w.p.x < b.x ? -1 : 1; b.state = n > 12 && n < 46 ? 'stuck' : 'idle'; if (n === 12) w.snd('slash'); if (n === 30) w.snd('clink'); return; }
    if (n === 62) { b.face = lejos(b, w); b.set('spin'); b.vx = b.face * clamp(Math.abs((b.face < 0 ? -50 : w.W + 50) - b.x) / 50, 3, 9); b.vy = -6.4; w.snd('jump'); w.dust(b.x, FY, 12); } b.x += b.vx; b.vy += 0.13; b.y = Math.min(FY, b.y + b.vy); if (n % 9 === 0 && n < 100) w.snd('slash');
  },
  tijeras(b, w, n) { // se vuelven a juntar y se van volando, cortando el aire
    b.state = 'idle'; if (b.two) { const X = (b.bl[0].x + b.bl[1].x) / 2; b.bl.forEach((q, i) => { q.x += (X + (i ? 5 : -5) - q.x) * 0.09; q.y += (118 - q.y) * 0.08; q.a += (1.57 - q.a) * 0.12; }); b.x = X; b.y = 118; if (n >= 44) { b.two = false; b.a = 1.57; b.open = 0.1; w.snd('parry'); w.ring(X, 118, 0xffffff, 40); w.fx(30, X, 118, [0xffffff, 0xffe28a, 0xc4d0e8], 3.4); } return; }
    if (n < 46) { b.y += (118 - b.y) * 0.09; b.a += (1.57 - b.a) * 0.1; } b.open = 0.12 + Math.abs(Math.sin(n * 0.3)) * 0.55; if (n > 46 && n < 120 && n % 11 === 0) w.snd('clink');
    if (n > 62) { const d = w.p.x < b.x ? 1 : -1; b.a += (-1.57 + d * 0.5 + (b.a > 0 ? 0 : 0) - b.a) * 0.1; b.x += d * (n - 62) * 0.05; b.y -= (n - 62) * 0.075; }
  },
  buho(b, w, n) { // levanta vuelo despacio y se va a dormir, perdiendo plumas
    b.tilt *= 0.8; if (n < 22) { b.state = 'idle'; return; } b.state = 'rise'; const d = lejos(b, w); b.face = d; if (n === 22) w.snd('throw'); b.y -= Math.min(2.1, (n - 22) * 0.05); b.x += d * Math.max(0, n - 50) * 0.03; if (n % 24 === 0 && n < 110) w.snd('dash'); if (n % 5 === 0 && n < 105) w.fx(2, b.x + Math.sin(n) * 24, b.y + 8, [0xe8d8b8, 0xfff4dc, 0xa07850], 0.8, 0.012, 90);
  },
  reflejo(b, w, n) { // camina hasta vos y vuelve a ser tu reflejo
    const p = w.p, d = p.x - b.x; b.hid = false; b.cl = []; b.y = Math.min(FY, b.y + 3); b.face = d < 0 ? -1 : 1; if (n < 104) { b.state = 'idle'; const v = n < 16 || Math.abs(d) < 5 ? 0 : clamp(Math.abs(d) / Math.max(8, 84 - n), 0.7, 5); b.vx = v * b.face; b.x += b.vx; b.run += v * 0.17; p.face = d < 0 ? 1 : -1; }
    if (n === 104 || (n > 60 && n < 104 && Math.abs(d) < 5 && !b.harmless)) { b.harmless = true; if (b.state === 'ido') return; b.state = 'ido'; b.x = -900; w.snd('parry'); w.snd('heal'); w.ring(p.x, p.y - 10, 0x9cf4ff, 46); w.ring(p.x, p.y - 10, 0xffffff, 28); w.fx(50, p.x, p.y - 10, [0x9cf4ff, 0xffffff, 0x4a60a8], 3.4, 0, 60); p.win = 1; }
  },
  polilla(b, w, n) { // flota y se deshace en brasas
    b.state = 'idle'; b.wings = Math.min(1, b.wings + 0.04); b.vis = 1; b.y -= n < 20 ? 0 : Math.min(0.8, (n - 20) * 0.02); if (n === 24 || n === 74) w.snd('flame');
    if (n > 34 && n < 120) w.fx(3, b.x + Math.sin(n * 1.7) * 20, b.y - 24 + Math.cos(n * 2.3) * 18, [0xff9838, 0xffe890, 0xd04848], 1.1, -0.035, 70); if (n > 84) b.vis = n % 4 < 4 - Math.floor((n - 84) / 9) ? 1 : 0; if (n >= 120) b.vis = 0; if (n === 120) { w.snd('rest'); w.ring(b.x, b.y - 24, 0xffe890, 50); w.fx(40, b.x, b.y - 24, [0xffe890, 0xff9838, 0xffffff], 2.6, -0.03, 70); }
  },
};
export const seVa = (id: string) => id in SALE;
/** Cambia el final explosivo del jefe por su despedida. */
export function despedir(id: string, w: World) {
  const f = SALE[id], b = w.boss as B; if (!f) return; let n = 0; b.harmless = false; b.flash = 0; b.tong = 0;
  b.hurt = () => [box(b.x, b.y - 20, 12, 12)]; b.step = (q: World) => { n++; b.age++; b.t++; f(b, q, n); };
}
