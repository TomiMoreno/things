// Efectos sintetizados y el volumen general. La música la toca la orquesta de music.ts.
import { Orchestra } from './music';
let ac: AudioContext | null = null, sfxG: GainNode, musG: GainNode, noise: AudioBuffer;
/** Volumen de 0 a 10. 7 es el de fábrica. */
export const VOL = 7, vol = { sfx: VOL, mus: VOL };
type Ch = keyof typeof vol;
const last = { sfx: VOL, mus: VOL }; let saved = () => {};
export const onVol = (f: () => void) => { saved = f; };
export function setVol(k: Ch, n: number) { n = Math.max(0, Math.min(10, n)); if (n === vol[k]) return; if (!n) last[k] = vol[k]; vol[k] = n; applyVol(); saved(); }
/** Silencia un canal o lo devuelve a donde estaba. */
export const toggleVol = (k: Ch) => setVol(k, vol[k] ? 0 : last[k]);
export function mute() { const on = !(vol.mus || vol.sfx); for (const k of ['mus', 'sfx'] as Ch[]) if (on || vol[k]) setVol(k, on ? last[k] : 0); }
const curve = (n: number) => (n / VOL) ** 2; // el oído no es lineal: así cada paso se nota parecido
let orq: Orchestra | null = null, wanted = '';

export function startAudio() {
  if (ac) { if (ac.state !== 'running') void ac.resume(); return; }
  try { ac = new AudioContext(); } catch { return; }
  const comp = ac.createDynamicsCompressor(); comp.connect(ac.destination);
  sfxG = ac.createGain(); musG = ac.createGain(); sfxG.connect(comp); musG.connect(comp);
  noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  applyVol(); orq = new Orchestra(ac, musG); setInterval(pump, 30); orq.lite = matchMedia('(pointer: coarse)').matches; void orq.play(wanted).then(() => { if (!orq!.lite) return orq!.preload(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) void ac!.suspend(); else void ac!.resume(); });
}
const MUS = 0.8;
export function applyVol() { if (ac) { sfxG.gain.value = 0.5 * curve(vol.sfx); musG.gain.value = MUS * curve(vol.mus); } }

function tone(type: OscillatorType, f0: number, f1: number, dur: number, g: number, at = 0, out = sfxG) {
  if (!ac) return;
  const t = Math.max(ac.currentTime, at || ac.currentTime), o = ac.createOscillator(), a = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(g, t + 0.004); a.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  o.connect(a).connect(out); o.start(t); o.stop(t + dur + 0.02);
}
function hiss(f0: number, f1: number, q: number, dur: number, g: number, at = 0, out = sfxG, type: BiquadFilterType = 'bandpass') {
  if (!ac) return;
  const t = Math.max(ac.currentTime, at || ac.currentTime), s = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain();
  s.buffer = noise; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
  a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  s.connect(f).connect(a).connect(out); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
}
const FX: Record<string, () => void> = {
  slash: () => { hiss(5200, 1600, 1.2, 0.1, 0.5); tone('triangle', 1500, 700, 0.06, 0.12); },
  hit: () => { hiss(2600, 400, 0.8, 0.11, 0.8); tone('square', 320, 110, 0.09, 0.28); },
  parry: () => { tone('triangle', 3100, 2900, 0.3, 0.4); tone('square', 1900, 2400, 0.07, 0.2); tone('triangle', 4600, 4500, 0.22, 0.18); hiss(5000, 2500, 1, 0.07, 0.4); },
  flame: () => { hiss(500, 1800, 0.6, 0.35, 0.7); tone('sawtooth', 120, 70, 0.25, 0.2); },
  tick: () => { tone('square', 1500, 1300, 0.025, 0.16); hiss(4000, 3000, 2, 0.02, 0.2); },
  gong: () => { for (const f of [196, 293, 415]) tone('triangle', f, f * 0.98, 1.1, 0.3); },
  freeze: () => { tone('sine', 1400, 90, 0.7, 0.4); tone('square', 700, 60, 0.6, 0.12); },
  clink: () => { tone('triangle', 2500, 2200, 0.16, 0.3); tone('square', 3700, 3500, 0.06, 0.08); },
  pogo: () => { tone('square', 420, 980, 0.1, 0.22); tone('triangle', 2300, 2000, 0.1, 0.2); },
  jump: () => tone('square', 260, 520, 0.09, 0.12),
  djump: () => { tone('square', 380, 860, 0.12, 0.13); hiss(1500, 4000, 1, 0.12, 0.18); },
  dash: () => hiss(900, 4200, 0.9, 0.18, 0.55),
  land: () => hiss(500, 160, 0.8, 0.07, 0.3),
  hurt: () => { tone('sawtooth', 620, 90, 0.32, 0.42); hiss(1800, 200, 0.6, 0.25, 0.8); },
  heal: () => [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, 0.25, 0.25, ac!.currentTime + i * 0.05)),
  throw: () => { hiss(1200, 6000, 1, 0.22, 0.6); tone('sawtooth', 300, 1200, 0.18, 0.18); },
  tell: () => tone('square', 880, 880, 0.05, 0.1),
  roar: () => { tone('sawtooth', 170, 58, 0.75, 0.5); tone('square', 118, 44, 0.8, 0.3); hiss(900, 200, 0.5, 0.7, 0.7); },
  boom: () => { tone('sine', 130, 32, 0.4, 0.9); hiss(700, 80, 0.5, 0.32, 0.9); },
  shoot: () => { tone('square', 520, 180, 0.12, 0.2); hiss(1400, 500, 1, 0.09, 0.3); },
  pop: () => { tone('triangle', 700, 1500, 0.06, 0.25); hiss(3000, 1200, 1, 0.06, 0.25); },
  croak: () => { for (let i = 0; i < 5; i++) tone('sawtooth', 105, 80, 0.05, 0.4, ac!.currentTime + i * 0.055); },
  screech: () => { tone('sawtooth', 1300, 640, 0.5, 0.25); tone('square', 1370, 610, 0.5, 0.14); },
  meow: () => { tone('sawtooth', 340, 620, 0.2, 0.3); tone('sawtooth', 620, 230, 0.55, 0.32, ac!.currentTime + 0.18); },
  die: () => { for (let i = 0; i < 7; i++) tone('square', 660 / (1 + i * 0.35), 60, 0.22, 0.24, ac!.currentTime + i * 0.09); },
  win: () => [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => { tone('square', f, f, 0.24, 0.16, ac!.currentTime + i * 0.12); tone('triangle', f / 2, f / 2, 0.26, 0.3, ac!.currentTime + i * 0.12); }),
  coin: () => { tone('triangle', 1900, 2100, 0.05, 0.16); tone('triangle', 2800, 2900, 0.08, 0.1, ac!.currentTime + 0.03); },
  item: () => [392, 523, 659, 1047, 1319].forEach((f, i) => { tone('triangle', f, f, 0.5, 0.24, ac!.currentTime + i * 0.09); tone('sine', f * 2, f * 2, 0.6, 0.1, ac!.currentTime + i * 0.09); }),
  lever: () => { tone('square', 240, 120, 0.1, 0.3); hiss(900, 300, 1, 0.12, 0.5); },
  gate: () => { hiss(400, 120, 0.7, 0.5, 0.7); tone('sawtooth', 70, 50, 0.45, 0.3); },
  rest: () => [330, 440, 554].forEach((f, i) => tone('triangle', f, f, 0.6, 0.18, ac!.currentTime + i * 0.13)),
  squeak: () => { tone('sine', 1500, 2400, 0.07, 0.22); tone('sine', 2100, 1700, 0.09, 0.2, ac!.currentTime + 0.08); },
  blip: () => tone('triangle', 700 + Math.random() * 180, 640, 0.03, 0.09),
  blipLow: () => tone('triangle', 230 + Math.random() * 60, 190, 0.045, 0.14),
  train: () => { for (const f of [587, 740, 880]) tone('triangle', f, f, 0.5, 0.14); hiss(1200, 700, 0.6, 0.5, 0.2); },
  motor: () => { tone('sawtooth', 82, 78, 0.34, 0.2); hiss(700, 620, 0.5, 0.34, 0.3); },
  rip: () => { hiss(3000, 900, 0.9, 0.3, 0.6); },
  move: () => tone('square', 520, 520, 0.035, 0.12),
  ok: () => { tone('square', 520, 520, 0.05, 0.16); tone('square', 780, 780, 0.09, 0.16, ac!.currentTime + 0.05); },
  no: () => tone('square', 160, 120, 0.12, 0.2),
};
const lastAt: Record<string, number> = {};
export function snd(n: string) {
  if (!ac || !vol.sfx || ac.state !== 'running') return;
  if (ac.currentTime - (lastAt[n] ?? -1) < 0.035) return;
  lastAt[n] = ac.currentTime; FX[n]?.();
}

// ---------- Música ----------
export const boost = { stage: 1 }; // la fase del jefe suma instrumentos y apura un poco el pulso
export function music(n: string, fade?: number) { if (n === wanted) return; wanted = n; boost.stage = 1; void orq?.play(n, fade); }
function pump() {
  if (!ac || !orq || ac.state !== 'running') return;
  orq.stage = boost.stage; orq.k = 1 + (boost.stage - 1) * 0.04; orq.pump(ac.currentTime + 0.2, !vol.mus);
}
