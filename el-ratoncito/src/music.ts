// Orquesta: muestras reales (VSCO 2 CE, dominio público), sala con reverberación y partituras con capas por fase.
import MAN from '../assets/orquesta.json';
import { compile, SCORES, type Ev, type Piece } from './score';

type Smp = { m: number; buf: AudioBuffer; off: number; pk: number; ls: number; le: number; sus: boolean };
// ganancia, paneo (como se sienta una orquesta), envío a la sala, ataque, caída al soltar
const MIX: Record<string, [number, number, number, number, number]> = {
  vln: [0.62, -0.35, 0.5, 0.05, 0.28], spi: [0.8, -0.35, 0.32, 0, 0.12], trm: [0.5, -0.3, 0.5, 0.08, 0.35], piz: [0.8, -0.25, 0.4, 0, 0.3],
  vc: [0.72, 0.32, 0.42, 0.04, 0.28], vcs: [0.85, 0.3, 0.28, 0, 0.14], vcp: [0.9, 0.25, 0.32, 0, 0.35], cb: [0.8, 0.42, 0.25, 0.04, 0.22],
  sol: [0.74, -0.1, 0.42, 0.03, 0.22], sol2: [0.7, 0.45, 0.42, 0.03, 0.22], hrp: [0.8, -0.45, 0.45, 0, 0.9], pno: [0.85, 0.08, 0.34, 0, 0.35], org: [0.42, 0, 0.6, 0.03, 0.3],
  glk: [0.42, 0.2, 0.55, 0, 0.9], mar: [0.72, 0.22, 0.35, 0, 0.3], hn: [0.72, -0.2, 0.6, 0.04, 0.25], hns: [0.75, -0.2, 0.5, 0, 0.15], tb: [0.66, 0.22, 0.5, 0.03, 0.2], tbs: [0.72, 0.24, 0.42, 0, 0.15],
  fl: [0.62, -0.06, 0.48, 0.03, 0.2], cl: [0.62, 0.1, 0.42, 0.03, 0.18], cls: [0.72, 0.1, 0.36, 0, 0.1], ob: [0.56, 0.04, 0.45, 0.03, 0.18], bs: [0.66, 0.16, 0.38, 0.03, 0.18], bss: [0.76, 0.16, 0.34, 0, 0.1],
  tim: [0.95, 0.12, 0.45, 0, 0.8], per: [0.8, 0, 0.36, 0, 0.4],
};
const DRUM: Record<string, [string, number, number]> = { // muestra, volumen, paneo
  k: ['bdrum_ff_1', 1, 0], o: ['bdrum_mp_1', 0.8, 0], s: ['snare1_f_1', 0.62, -0.1], S: ['snare1_rimshot_f', 0.6, -0.1], g: ['snare1_p_1', 0.26, -0.1], m: ['snare1_mp_1', 0.42, -0.1],
  t: ['tenor_ff_1', 0.85, 0.25], u: ['tenor_mf_1', 0.6, 0.3], K: ['EthnicLargeMallet_hit_ff_1', 1, 0.05], T: ['EthnicLargeMallet_hit_mf_1', 0.75, -0.1],
  c: ['crash_hit_ff_loose', 0.55, 0.15], y: ['susp_hit_softmall_roll2_cresc', 0.6, -0.15], z: ['susp_hit_softmall_mp', 0.4, -0.2], i: ['susp_hit_woodmall_mp', 0.22, -0.25], G: ['gong_hit_f', 0.7, 0.2],
  n: ['triangle1_hit_mp', 0.22, -0.4], N: ['triangle1_hit_mp_muted1', 0.18, -0.4], w: ['wood_click_f', 0.42, 0.3], v: ['wood_click_mp', 0.4, -0.3], l: ['claves_mf', 0.3, 0.35],
  j: ['tambourine_Down', 0.34, 0.3], J: ['tambourine_up', 0.2, 0.3], x: ['slapstick1', 0.5, -0.3], r: ['ratchet1', 0.36, 0.3], h: ['shake1', 0.26, -0.35], H: ['shake2', 0.16, -0.35],
};
const ALIAS: Record<string, string> = { sol2: 'sol' }, RR: Record<string, string> = { spi: 'spi2', vcs: 'vcs2' }, RRD: Record<string, string> = { snare1_f_1: 'snare1_f_2', tenor_ff_1: 'tenor_ff_2', tenor_mf_1: 'tenor_mf_2' };
const bank = new Map<string, Smp[]>(), loading = new Map<string, Promise<void>>();
let raw: Uint8Array | null = null;
type Row = [string, number | null, string, number, number, number];

function bytes() {
  if (raw) return raw;
  const el = document.getElementById('orquesta'), s = atob(el?.textContent?.trim() ?? ''); raw = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) raw[i] = s.charCodeAt(i);
  if (el) el.textContent = ''; return raw;
}
/** Funde el final de una nota sostenida con su comienzo para poder repetirla sin que se note. */
function seam(b: AudioBuffer, off: number) {
  const d = b.getChannelData(0), r = b.sampleRate; let end = d.length - 1; while (end > 0 && Math.abs(d[end]) < 0.002) end--;
  const le = end - Math.floor(0.07 * r), ls = off + Math.floor(1.0 * r), n = Math.floor(0.42 * r); if (le - ls < n * 2) return [0, 0];
  for (let i = 0; i < n; i++) { const k = i / n; d[le - n + i] = d[le - n + i] * Math.cos(k * Math.PI / 2) + d[ls - n + i] * Math.sin(k * Math.PI / 2); }
  return [ls / r, le / r];
}
function load(ac: BaseAudioContext, key: string) {
  let p = loading.get(key); if (p) return p;
  p = Promise.all((MAN as unknown as Row[]).filter(r => r[0] === key).map(async ([, m, k, at, len, pk]) => {
    const buf = await ac.decodeAudioData(bytes().slice(at, at + len).buffer), d = buf.getChannelData(0);
    let off = 0; const lim = 0.08 * buf.sampleRate; while (off < lim && Math.abs(d[off]) < 0.0015) off++;
    const sus = k === 's', [ls, le] = sus ? seam(buf, off) : [0, 0];
    return { m: m ?? 60, buf, off: off / buf.sampleRate, pk, ls, le, sus };
  })).then(l => { bank.set(key, l.sort((a, b) => a.m - b.m)); });
  loading.set(key, p); return p;
}
const keysOf = (ins: string) => { const k = ALIAS[ins] ?? ins; return RR[k] ? [k, RR[k]] : [k]; };
function needs(p: Piece) {
  const s = new Set<string>(['bdrum_ff_1', 'crash_hit_ff_loose', 'susp_hit_softmall_roll2_cresc']);
  for (const e of p.evs) if (e.d) { const n = DRUM[e.d][0]; s.add(n); if (RRD[n]) s.add(RRD[n]); } else keysOf(e.ins).forEach(k => s.add(k));
  return [...s];
}
const pieces: Record<string, Piece> = {};
export const piece = (n: string) => (pieces[n] ??= compile(SCORES[n]));

/** Sala de conciertos chica: reflexiones tempranas y una cola que se oscurece al apagarse. */
function room(ac: BaseAudioContext) {
  const r = ac.sampleRate, n = Math.floor(2.3 * r), b = ac.createBuffer(2, n, r); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 1073741823.5 - 1;
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c); let lp = 0, hp = 0;
    for (let i = Math.floor(0.018 * r); i < n; i++) { const t = i / r, x = rnd(), a = 0.62 * Math.exp(-t * 2.6) + 0.07; lp += (x - lp) * a; hp += (lp - hp) * 0.02; d[i] = (lp - hp) * Math.exp(-t * 3.1) * Math.min(1, (t - 0.018) * 40); }
    for (const [t, g] of [[0.013, 0.5], [0.021, -0.36], [0.029, 0.3], [0.041, -0.24], [0.053, 0.18]]) d[Math.floor((t + c * 0.0037) * r)] += g;
  }
  return b;
}

export class Orchestra {
  stage = 1; k = 1;
  lite = false; // en celulares se guardan solo los instrumentos de la pieza actual: toda la orquesta ocupa unos 100 MB
  private bus: GainNode | null = null; private ch: Record<string, AudioNode> = {}; private wet: ConvolverNode; private cur: Piece | null = null; private step = 0; private next = 0; private lastStage = 1; private flip = 0; private token = 0; private pend = false;
  constructor(private ac: BaseAudioContext, private out: AudioNode) {
    this.wet = ac.createConvolver(); this.wet.normalize = true; this.wet.buffer = room(ac); const g = ac.createGain(); g.gain.value = 1.15; this.wet.connect(g).connect(out);
  }
  /** Cambia de pieza con un fundido; las notas largas que quedan se apagan solas en la sala. */
  async play(n: string, fade = 0.7) {
    const my = ++this.token, old = this.bus, t = this.ac.currentTime; this.cur = null; this.bus = null; this.ch = {};
    if (old) { old.gain.setValueAtTime(1, t); old.gain.setTargetAtTime(0, t, fade / 3); if ('close' in this.ac) setTimeout(() => old.disconnect(), fade * 2000 + 400); }
    if (!SCORES[n]) return;
    const p = piece(n); if (this.lite) { const keep = new Set([...needs(p), ...needs(piece('map')), ...needs(piece('lose')), ...needs(piece('win'))]); for (const k of [...bank.keys()]) if (!keep.has(k)) { bank.delete(k); loading.delete(k); } }
    await Promise.all(needs(p).map(k => load(this.ac, k))); if (my !== this.token) return;
    this.bus = this.ac.createGain(); this.bus.connect(this.out); this.wetBus = this.ac.createGain(); this.wetBus.connect(this.wet);
    this.cur = p; this.step = 0; this.stage = this.lastStage = 1; this.k = 1; this.pend = false; this.next = this.ac.currentTime + 0.06;
  }
  private wetBus!: GainNode;
  /** Decodifica el resto de los instrumentos de a poco, para que cambiar de pieza sea instantáneo. */
  async preload() { for (const n of Object.keys(SCORES)) for (const k of needs(piece(n))) await load(this.ac, k); }
  private chan(ins: string, pan?: number) {
    const id = ins + (pan ?? ''); let c = this.ch[id]; if (c) return c;
    const [g, p, w] = MIX[ins], a = this.ac.createGain(), pn = this.ac.createStereoPanner(), s = this.ac.createGain(); a.gain.value = g; pn.pan.value = pan ?? p; s.gain.value = w;
    a.connect(pn); pn.connect(this.bus!); pn.connect(s).connect(this.wetBus); this.ch[id] = a; return a;
  }
  pump(until: number, silent = false) {
    const p = this.cur; if (!p) return;
    if (this.next < this.ac.currentTime - 0.4) this.next = this.ac.currentTime + 0.05;
    while (this.next < until) {
      if (this.step >= p.len) { if (p.once) { this.cur = null; return; } this.step = p.loop; }
      const len = 60 / (p.spm * this.k);
      if (this.step % p.bar === 0 && this.stage !== this.lastStage) { if (this.stage > this.lastStage) this.pend = true; this.lastStage = this.stage; }
      if (!silent) {
        if (this.pend) { this.drum('c', 1, this.next, 0); this.drum('k', 1, this.next, 0); }
        for (const e of p.at[this.step] ?? []) if (this.lastStage >= e.lo && this.lastStage <= e.hi) this.note(e, this.next, len);
      }
      this.pend = false; this.next += len; this.step++;
    }
  }
  private note(e: Ev, at: number, len: number) {
    const t = Math.max(this.ac.currentTime, at + (e.d ? Math.random() * 0.004 : (Math.random() - 0.3) * 0.012)), v = e.v * (0.93 + Math.random() * 0.12);
    if (e.d) this.drum(e.d, v, t, len * e.n); else this.tone(e.ins, e.m, t, e.n * len, v, e.pan);
  }
  private drum(d: string, v: number, t: number, dur: number) {
    let [n, g, pan] = DRUM[d]; if (RRD[n] && this.flip++ & 1) n = RRD[n]; const s = bank.get(n)?.[0]; if (!s) return;
    const src = this.ac.createBufferSource(), a = this.ac.createGain(); src.buffer = s.buf; a.gain.value = v * g * 1.5; src.connect(a).connect(this.chan('per', pan));
    if (d === 'y') { const skip = Math.max(0, s.pk - dur), T = t + Math.max(0, dur - s.pk); a.gain.setValueAtTime(0.0001, T); a.gain.linearRampToValueAtTime(v * g * 1.5, T + 0.3); a.gain.setValueAtTime(v * g * 1.5, t + dur); a.gain.setTargetAtTime(0, t + dur, 0.25); src.start(T, s.off + skip); }
    else src.start(t, s.off);
  }
  private tone(ins: string, m: number, t: number, dur: number, v: number, pan?: number) {
    const ks = keysOf(ins), l = bank.get(ks[this.flip++ % ks.length]); if (!l) return; let s = l[0]; for (const x of l) if (Math.abs(x.m - m) < Math.abs(s.m - m)) s = x;
    const src = this.ac.createBufferSource(), a = this.ac.createGain(), [, , , atk, rel] = MIX[ins], rate = 2 ** ((m - s.m) / 12); src.buffer = s.buf; src.playbackRate.value = rate;
    let head: AudioNode = src; if (v < 0.75) { const f = this.ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1800 + 14000 * v * v; f.Q.value = 0.3; src.connect(f); head = f; } // tocar suave también es tocar más oscuro
    head.connect(a).connect(this.chan(ins, pan));
    const end = t + dur;
    if (s.sus) {
      const A = Math.min(atk, dur * 0.3); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v * 0.86, t + A); a.gain.linearRampToValueAtTime(v, t + Math.max(A + 0.01, dur * 0.45)); a.gain.setValueAtTime(v, end); a.gain.setTargetAtTime(0, end, rel / 2.4);
      if (s.le) { src.loop = true; src.loopStart = s.ls; src.loopEnd = s.le; } src.start(t, s.off); src.stop(end + rel * 2.2);
    } else { a.gain.setValueAtTime(v, t); a.gain.setValueAtTime(v, end); a.gain.setTargetAtTime(0, end, rel / 2); src.start(t, s.off); src.stop(end + rel * 3); }
  }
}
