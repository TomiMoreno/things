// Partituras. Cada sección tiene un acorde (o dos, con coma) por compás y partes: [instrumentos, volumen, patrón, opciones].
//   m: melodía   nota/pasos, '-' silencio, '|' separa compases     p: colchón de acordes (notas largas)
//   a: arpegio   0-9 = notas del acorde desde `lo`, '-' liga         c: acordes con ritmo (x fuerte, o suave)
//   b: bajo      r raíz, 3 tercera, 5 quinta, 8 octava, 7 sensible     d: percusión (letras en music.ts)
// `s`/`S`: fase mínima/máxima en la que suena la parte. Así el tema crece con la pelea.
export interface Ev { ins: string; m: number; n: number; v: number; lo: number; hi: number; pan?: number; d?: string; k?: string; ch?: number[] }
export interface Piece { evs: Ev[]; at: Ev[][]; len: number; loop: number; bar: number; spm: number; once: boolean }
interface Opt { s?: number; S?: number; lo?: number; n?: number; leg?: number; pan?: number; o?: number }
type Part = [string, number, string, Opt?];
interface Sec { ch: string; p: Part[] }
export interface Score { bpm: number; beat: number; bar: number; form: string; from?: number; once?: boolean; sec: Record<string, Sec> } // beat: pasos por pulso; from: sección donde vuelve el bucle

const PC: Record<string, number> = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const Q: Record<string, number[]> = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11], dim: [0, 3, 6], o7: [0, 3, 6, 9], sus4: [0, 5, 7], m6: [0, 3, 7, 9], 5: [0, 7], aug: [0, 4, 8], add9: [0, 2, 4, 7], madd9: [0, 2, 3, 7], '7b9': [0, 1, 4, 7, 10], m7b5: [0, 3, 6, 10] };
function chord(s: string) {
  const m = /^([A-G])([#b]?)([^/]*)(?:\/([A-G])([#b]?))?$/.exec(s); if (!m || !Q[m[3]]) throw new Error('Acorde: ' + s);
  const ac = (x: string) => x === '#' ? 1 : x === 'b' ? -1 : 0, r = PC[m[1].toLowerCase()] + ac(m[2]);
  return { r, t: Q[m[3]].map(i => (r + i + 12) % 12), q: Q[m[3]], b: m[4] ? PC[m[4].toLowerCase()] + ac(m[5]) : r };
}
const up = (pc: number, lo: number) => lo + ((((pc - lo) % 12) + 12) % 12);
const ladder = (t: number[], lo: number) => { const b = t.map(x => up(x, lo)).sort((a, z) => a - z); return (i: number) => b[i % b.length] + 12 * Math.floor(i / b.length); };

// Cuánto adelantar la melodía (dB) en las secciones donde el acompañamiento la tapaba; sale de medir la mezcla, no a ojo.
const LEAD: Record<string, Record<string, number>> = {
  title: { A: 4, B: 3, A2: 3, C: 5 }, map: { A: 4, B: 6, C: 8 }, cuca: { A: 1, B: 5, B2: 7 }, arana: { A: 8, B: 7, A2: 9 }, sapo: { B: 1, C: 2 }, rata: { A: 11, B: 5, A2: 6, C: 5 },
  tijeras: { A: 6, B: 1, A2: 5 }, buho: { A: 3, B: 8, A2: 3, C: 3 }, reflejo: { A: 2, A2: 6, C: 4 }, cucu: { A: 2, B: 7, A2: 8 }, polilla: { A: 10, B: 8, A2: 6 }, gato: { I: 5, A: 3, B: 5, A2: 5, D: 4 }, end: { A: 1, B: 5, A2: 6 }, win: { A: 3 },
};

export function compile(s: Score): Piece {
  const lead = LEAD[Object.keys(SCORES).find(k => SCORES[k] === s) ?? ''] ?? {};
  const evs: Ev[] = [], at: Ev[][] = []; let t0 = 0, loop = 0;
  const put = (t: number, e: Ev) => { evs.push(e); (at[t] ??= []).push(e); };
  s.form.split(' ').forEach((name, si) => {
    if (si === (s.from ?? 0)) loop = t0;
    const sec = s.sec[name], bars = sec.ch.trim().split(/\s+/).map(b => b.split(',').map(chord)), N = bars.length * s.bar;
    const chAt = (t: number) => { const b = bars[Math.floor(t / s.bar)]; return b[Math.floor((t % s.bar) / (s.bar / b.length))]; };
    const chEnd = (t: number) => { const w = s.bar / bars[Math.floor(t / s.bar)].length; return Math.floor((t % s.bar) / w) * w + w + Math.floor(t / s.bar) * s.bar; };
    const acc = (t: number) => t % s.bar === 0 ? 1 : t % s.beat === 0 ? 0.88 : 0.76;
    for (const [who, gain, pat, o = {}] of sec.p) {
      const vol = gain * 10 ** ((lead[name] ?? 0) * (pat[0] === 'm' ? 0.65 : -0.35) / 20);
      const k = pat[0], body = pat.slice(2).trim();
      for (const w of who.split('+')) {
        const [ins, tr] = w.split(':'), T = +(tr ?? 0) + (o.o ?? 0), mk = (t: number, m: number, n: number, v: number) => put(t0 + t, { ins, m: m + T, n, v: vol * v, lo: o.s ?? 1, hi: o.S ?? 9, pan: o.pan, k, ch: chAt(t).t });
        if (k === 'm') {
          let t = 0;
          body.split('|').forEach((bar, bi) => { for (const tok of bar.trim().split(/\s+/).filter(Boolean)) { const m = /^(?:([a-g])([#b]?)(\d)|-)\/(\d+)$/.exec(tok); if (!m) throw new Error(`${name}: nota ${tok}`); const n = +m[4]; if (m[1]) mk(t, 12 * (+m[3] + 1) + PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0), n * (o.leg ?? 1.02), Math.min(1, acc(t) + 0.08)); t += n; } if (t !== (bi + 1) * s.bar) throw new Error(`${name}/${ins}: compás ${bi + 1} mide ${t - bi * s.bar} y no ${s.bar}`); });
          if (t !== N) throw new Error(`${name}/${ins}: ${t / s.bar} compases y no ${N / s.bar}`);
        } else if (k === 'p') {
          for (let t = 0; t < N; t = chEnd(t)) { const l = ladder(chAt(t).t, o.lo ?? 55); for (let i = 0; i < (o.n ?? 3); i++) mk(t, l(i), chEnd(t) - t + 0.3, 0.9); }
        } else {
          const rows = body.split('|').map(r => r.replace(/\s/g, '')); for (const r of rows) if (r.length !== s.bar) throw new Error(`${name}/${ins}: patrón "${r}" mide ${r.length}`);
          for (let t = 0; t < N; t++) {
            const row = rows[Math.floor(t / s.bar) % rows.length], i = t % s.bar, c = row[i]; if (c === '.' || c === '-') continue; let n = 1; while (row[i + n] === '-') n++;
            const h = chAt(t), len = n * (o.leg ?? 1);
            if (k === 'd') put(t0 + t, { ins: 'per', m: 0, n: c === 'y' ? s.bar - i : 1, v: vol * acc(t), lo: o.s ?? 1, hi: o.S ?? 9, d: c });
            else if (k === 'a') mk(t, ladder(h.t, o.lo ?? 60)(+c), len, acc(t));
            else if (k === 'c') { const l = ladder(h.t, o.lo ?? 55); for (let j = 0; j < (o.n ?? 3); j++) mk(t, l(j), len, c === 'x' ? 1 : 0.7); }
            else { const lo = o.lo ?? 36, r = up(h.b, lo); mk(t, c === 'r' ? r : c === '8' ? r + 12 : c === '7' ? r - 1 : r + (c === '3' ? h.q[1] : h.q[2] ?? h.q[1]), len, acc(t)); }
          }
        }
      }
    }
    t0 += N;
  });
  return { evs, at, len: t0, loop, bar: s.bar, spm: s.bpm * s.beat, once: !!s.once };
}

// El motivo del Ratoncito es «mi – la – si – do» (sube chiquito y valiente). Aparece en el título, el mapa, el Gato y el final.
export const SCORES: Record<string, Score> = {
  // Canción de cuna para una casa a oscuras
  title: { bpm: 80, beat: 2, bar: 6, form: 'I A B A2 C', from: 1, sec: {
    I: { ch: 'Am F C E', p: [['hrp', 0.62, 'a: 0 2 4 5 4 2', { lo: 45 }], ['vc', 0.34, 'p:', { lo: 45, n: 2 }]] },
    A: { ch: 'Am F C G Am Dm E E7 Am F C G F E Am Am', p: [
      ['fl', 0.8, 'm: e5/2 a5/2 b5/2 | c6/4 a5/2 | g5/4 e5/2 | d5/4 b4/2 | c5/2 e5/2 a5/2 | f5/4 a5/2 | g#5/6 | e5/4 -/2 | e5/2 a5/2 b5/2 | c6/4 d6/2 | e6/4 c6/2 | b5/4 g5/2 | a5/2 c6/2 a5/2 | g#5/2 b5/2 e5/2 | a5/6 | -/6'],
      ['hrp', 0.6, 'a: 0 2 4 5 4 2', { lo: 45 }], ['vc', 0.36, 'p:', { lo: 45, n: 2 }], ['cb', 0.4, 'b: r-----', { lo: 33 }]] },
    B: { ch: 'F G Em Am Dm G C E7', p: [
      ['sol', 0.8, 'm: a5/3 g5/1 f5/2 | g5/3 f5/1 d5/2 | e5/4 b4/2 | c5/6 | f5/3 e5/1 d5/2 | d5/2 g5/2 b5/2 | c6/4 g5/2 | g#5/4 -/2'],
      ['vln', 0.36, 'p:', { lo: 57, n: 3 }], ['vc', 0.45, 'b: r-----', { lo: 40 }], ['cb', 0.4, 'b: r-----', { lo: 31 }], ['hrp', 0.5, 'a: 0 2 3 4 3 2', { lo: 50 }], ['glk', 0.28, 'a: 2.....|......', { lo: 84 }]] },
    A2: { ch: 'Am F C G Am Dm E E7 Am F C G F E Am Am', p: [
      ['vln+vc:-24', 0.62, 'm: e5/2 a5/2 b5/2 | c6/4 a5/2 | g5/4 e5/2 | d5/4 b4/2 | c5/2 e5/2 a5/2 | f5/4 a5/2 | g#5/6 | e5/4 -/2 | e5/2 a5/2 b5/2 | c6/4 d6/2 | e6/4 c6/2 | b5/4 g5/2 | a5/2 c6/2 a5/2 | g#5/2 b5/2 e5/2 | a5/6 | -/6'],
      ['glk', 0.4, 'm: e6/2 a6/2 b6/2 | c7/6 | -/6 | -/6 | c6/2 e6/2 a6/2 | -/6 | -/6 | -/6 | e6/2 a6/2 b6/2 | c7/6 | -/6 | -/6 | -/6 | -/6 | a6/6 | -/6'],
      ['cl', 0.4, 'p:', { lo: 55, n: 2 }], ['hrp', 0.6, 'a: 0 2 4 5 4 2', { lo: 45 }], ['cb', 0.5, 'b: r-----', { lo: 33 }], ['hn', 0.34, 'p:', { lo: 45, n: 2 }]] },
    C: { ch: 'F C/E Dm Am Bb F E E7', p: [
      ['ob', 0.62, 'm: c5/2 f5/2 a5/2 | g5/4 e5/2 | f5/2 e5/2 d5/2 | c5/6 | d5/2 f5/2 bb5/2 | a5/4 f5/2 | e5/2 g#5/2 b5/2 | e5/4 -/2'], ['pno', 0.5, 'a: 0 2 4 3 4 2', { lo: 52 }], ['vc', 0.42, 'b: r-----', { lo: 40 }], ['trm', 0.2, 'p:', { lo: 67, n: 2 }]] },
  } },
  // En puntas de pie por el pasillo
  map: { bpm: 100, beat: 2, bar: 8, form: 'I A B A2 C', from: 1, sec: {
    I: { ch: 'Gm Gm', p: [['vcp', 0.8, 'b: r . 5 . 8 . 5 .', { lo: 43 }], ['per', 0.35, 'd: v . w . v . w w']] },
    A: { ch: 'Gm C Gm D7 Eb F Gm D7', p: [
      ['cl', 0.8, 'm: d5/1 g5/2 a5/1 bb5/3 -/1 | g5/2 e5/1 c5/1 e5/3 -/1 | d5/1 g5/2 a5/1 bb5/2 d6/2 | c6/2 a5/1 f#5/1 d5/3 -/1 | eb5/1 g5/2 bb5/1 a5/2 g5/2 | f5/1 a5/2 c6/1 bb5/2 a5/2 | g5/2 bb5/1 a5/1 g5/2 d5/2 | f#5/4 d5/2 -/2'],
      ['vcp', 0.8, 'b: r . 5 . 8 . 5 .', { lo: 43 }], ['piz', 0.42, 'c: . . x . . . x o', { lo: 62, n: 2 }], ['per', 0.32, 'd: v . w . v . w w'], ['bs', 0.34, 'b: r-------', { lo: 43 }]] },
    B: { ch: 'Cm F Bb Eb Am7b5 D7 Gm G', p: [
      ['ob+glk:12', 0.6, 'm: eb5/3 d5/1 c5/2 g5/2 | f5/3 eb5/1 c5/2 a5/2 | d5/3 c5/1 bb4/2 f5/2 | g5/4 eb5/2 -/2 | c5/2 eb5/2 a5/2 g5/2 | f#5/3 g5/1 a5/2 d5/2 | bb5/3 a5/1 g5/4 | b5/2 g5/2 d5/2 -/2'],
      ['hrp', 0.6, 'a: 0 2 3 4 5 4 3 2', { lo: 48 }], ['vc', 0.42, 'b: r-------', { lo: 38 }], ['vln', 0.3, 'p:', { lo: 60, n: 2 }], ['per', 0.26, 'd: h H h H h H h H']] },
    A2: { ch: 'Gm C Gm D7 Eb F Gm D7', p: [
      ['fl+bss:-24', 0.72, 'm: d5/1 g5/2 a5/1 bb5/3 -/1 | g5/2 e5/1 c5/1 e5/3 -/1 | d5/1 g5/2 a5/1 bb5/2 d6/2 | c6/2 a5/1 f#5/1 d5/3 -/1 | eb5/1 g5/2 bb5/1 a5/2 g5/2 | f5/1 a5/2 c6/1 bb5/2 a5/2 | g5/2 bb5/1 a5/1 g5/2 d5/2 | f#5/4 d5/2 -/2'],
      ['cl', 0.5, 'm: -/4 g4/1 bb4/1 d5/2 | -/4 g4/1 c5/1 e5/2 | -/4 bb4/1 d5/1 g5/2 | f#5/2 -/6 | -/4 bb4/1 eb5/1 g5/2 | -/4 a4/1 c5/1 f5/2 | -/4 bb4/1 d5/1 g5/2 | -/4 c5/1 a4/1 f#4/2'],
      ['vcp', 0.8, 'b: r . 5 . 8 . 5 .', { lo: 43 }], ['piz', 0.42, 'c: . . x . . . x o', { lo: 62, n: 2 }], ['per', 0.32, 'd: v . w . v . w w|v.w.vnww'], ['mar', 0.36, 'a: 0 . 2 . 3 . 2 .', { lo: 67 }]] },
    C: { ch: 'Eb Dm Cm Bb Eb Dm Am7b5 D7', p: [
      ['vln', 0.52, 'm: g5/4 bb5/4 | a5/4 f5/4 | eb5/4 g5/4 | f5/4 d5/4 | g5/4 bb5/2 c6/2 | d6/4 a5/4 | c6/4 a5/2 g5/2 | f#5/6 -/2'], ['hrp', 0.6, 'a: 0 2 3 4 5 4 3 2', { lo: 46 }], ['hn', 0.32, 'p:', { lo: 46, n: 2 }], ['cb', 0.5, 'b: r-------', { lo: 31 }], ['glk', 0.3, 'a: 4 . . . 2 . . .|........', { lo: 80 }]] },
  } },
  // Tarantela de cocina
  cuca: { bpm: 128, beat: 3, bar: 6, form: 'I A A B A C B2', from: 1, sec: {
    I: { ch: 'Em Em Em B7', p: [['vcp', 0.9, 'b: r..5..', { lo: 40 }], ['per', 0.45, 'd: w.vw.v|w.vwww'], ['bss', 0.6, 'm: -/6 | e3/1 f#3/1 g3/1 b3/3 | -/6 | d#4/1 b3/1 a3/1 f#3/3']] },
    A: { ch: 'Em Em Am Em C Am B7 Em', p: [
      ['cls+piz', 0.82, 'm: b4/1 e5/1 f#5/1 g5/2 f#5/1 | e5/1 g5/1 b5/1 e5/3 | a5/1 g5/1 f#5/1 e5/2 c5/1 | b4/1 e5/1 g5/1 b5/3 | c6/1 b5/1 a5/1 g5/2 e5/1 | a5/1 g5/1 f#5/1 e5/2 c5/1 | d#5/1 e5/1 f#5/1 a5/2 f#5/1 | e5/3 -/3'],
      ['vcp', 0.9, 'b: r..5..', { lo: 40 }], ['mar', 0.5, 'c: .xo.xo', { lo: 59, n: 2 }], ['per', 0.42, 'd: k.wo.w|k.wowv'], ['per', 0.5, 'd: j.JjJJ', { s: 2 }], ['spi', 0.55, 'a: 0 2 3 4 3 2', { lo: 64, s: 2 }], ['tbs', 0.55, 'b: r..r..', { lo: 40, s: 2 }]] },
    B: { ch: 'G D Am Em C G F#dim B7', p: [
      ['fl+glk', 0.72, 'm: d5/2 g5/1 b5/2 d6/1 | c6/1 b5/1 a5/1 f#5/3 | c6/2 b5/1 a5/2 e5/1 | g5/1 f#5/1 e5/1 b4/3 | e5/1 g5/1 c6/1 e6/2 c6/1 | d6/1 b5/1 g5/1 d5/3 | c6/1 a5/1 f#5/1 e5/1 f#5/1 a5/1 | b5/3 d#5/3'],
      ['vcp', 0.9, 'b: r..5..', { lo: 40 }], ['piz', 0.5, 'c: .xo.xo', { lo: 62, n: 2 }], ['cl', 0.36, 'p:', { lo: 55, n: 2 }], ['per', 0.4, 'd: k.ho.h|k.hohh'], ['per', 0.4, 'd: j.JjJJ', { s: 2 }], ['vc', 0.5, 'b: r-----', { lo: 40, s: 2 }]] },
    C: { ch: 'Em F Em F Em F B7 B7', p: [
      ['bss+vcs', 0.8, 'm: e3/1 -/1 e3/1 g3/2 b3/1 | a3/1 g3/1 f3/1 c3/3 | e3/1 -/1 e3/1 g3/2 b3/1 | c4/1 a3/1 f3/1 c4/3 | e3/1 g3/1 b3/1 e4/2 b3/1 | c4/1 a3/1 f3/1 a3/3 | b3/1 a3/1 f#3/1 d#3/1 f#3/1 a3/1 | b3/3 -/3'],
      ['hrp', 0.5, 'c: ..x..x', { lo: 64, n: 3 }], ['per', 0.45, 'd: o..v.v|o.vvvv'], ['trm', 0.34, 'p:', { lo: 64, n: 2 }], ['per', 0.5, 'd: m.gmgg', { s: 2 }], ['hns', 0.5, 'c: ..x..x', { lo: 52, n: 2, s: 2 }]] },
    B2: { ch: 'G D Am Em C G F#dim B7', p: [
      ['vln+fl', 0.66, 'm: d5/2 g5/1 b5/2 d6/1 | c6/1 b5/1 a5/1 f#5/3 | c6/2 b5/1 a5/2 e5/1 | g5/1 f#5/1 e5/1 b4/3 | e5/1 g5/1 c6/1 e6/2 c6/1 | d6/1 b5/1 g5/1 d5/3 | c6/1 a5/1 f#5/1 e5/1 f#5/1 a5/1 | b5/3 d#5/3'],
      ['vcp+cb:-12', 0.8, 'b: r..5..', { lo: 40 }], ['piz', 0.5, 'c: .xo.xo', { lo: 62, n: 2 }], ['hn', 0.4, 'p:', { lo: 47, n: 2 }], ['per', 0.5, 'd: k.js.j|k.jsjj'], ['spi', 0.5, 'a: 0 2 3 4 3 2', { lo: 64, s: 2 }]] },
  } },
  // Siete por ocho: la tela nunca cae parada
  arana: { bpm: 288, beat: 1, bar: 7, form: 'I A B A2 C', from: 1, sec: {
    I: { ch: 'Dm Dm Eb Dm', p: [['hrp', 0.75, 'a: 0 2 4 3 5 4 2', { lo: 50 }], ['trm', 0.26, 'p:', { lo: 69, n: 2 }], ['per', 0.6, 'd: T......']] },
    A: { ch: 'Dm Dm Eb Eb Dm Bb Gm A7', p: [
      ['sol', 0.8, 'm: a5/4 bb5/3 | a5/2 f5/2 d5/3 | g5/4 eb5/3 | bb4/7 | d5/2 f5/2 a5/3 | d6/4 bb5/3 | g5/2 a5/2 bb5/3 | c#5/7'],
      ['hrp', 0.75, 'a: 0 2 4 3 5 4 2', { lo: 50 }], ['vcp', 0.85, 'b: r...5.5', { lo: 38 }], ['cb', 0.5, 'b: r------', { lo: 31 }], ['per', 0.5, 'd: T...v.v'], ['vcs', 0.75, 'b: r.rr.r.', { lo: 38, s: 2 }], ['per', 0.6, 'd: ....u.u', { s: 2 }], ['spi', 0.6, 'a: 0 1 2 3 2 1 2', { lo: 62, s: 3 }], ['tbs', 0.6, 'b: r...r..', { lo: 38, s: 3 }]] },
    B: { ch: 'Gm Dm Eb A7 Gm Dm E7 A7', p: [
      ['cl', 0.7, 'm: d5/3 c5/1 bb4/3 | a4/4 f4/3 | g4/2 bb4/2 eb5/3 | c#5/4 e5/3 | g5/3 f5/1 d5/3 | f5/2 e5/2 d5/3 | e5/2 g#5/2 b5/3 | a5/4 g5/3'],
      ['trm', 0.4, 'p:', { lo: 62, n: 3 }], ['piz', 0.65, 'a: 3 . 2 . 1 . 0', { lo: 62 }], ['vc', 0.5, 'b: r------', { lo: 38 }], ['per', 0.45, 'd: o...N.N'], ['per', 0.6, 'd: K..uu.u', { s: 2 }], ['vcs', 0.7, 'a: 0 2 1 2 3 2 1', { lo: 45, s: 2 }], ['hn', 0.5, 'p:', { lo: 46, n: 2, s: 3 }]] },
    A2: { ch: 'Dm Dm Eb Eb Dm Bb Gm A7', p: [
      ['vln', 0.66, 'm: a5/4 bb5/3 | a5/2 f5/2 d5/3 | g5/4 eb5/3 | bb4/7 | d5/2 f5/2 a5/3 | d6/4 bb5/3 | g5/2 a5/2 bb5/3 | c#5/7'], ['ob', 0.5, 'm: f5/4 g5/3 | f5/2 d5/2 a4/3 | eb5/4 bb4/3 | g4/7 | a4/2 d5/2 f5/3 | f5/4 d5/3 | bb4/2 d5/2 g5/3 | e5/7'],
      ['hrp', 0.7, 'a: 0 2 4 3 5 4 2', { lo: 50 }], ['vcp', 0.85, 'b: r...5.5', { lo: 38 }], ['cb', 0.6, 'b: r---5--', { lo: 31 }], ['per', 0.55, 'd: K...v.v'], ['spi', 0.6, 'a: 0 1 2 3 2 1 2', { lo: 62, s: 2 }], ['per', 0.6, 'd: k.m.s.m', { s: 3 }], ['tb', 0.5, 'b: r------', { lo: 38, s: 3 }]] },
    C: { ch: 'Dm Eb Dm Eb C#o7 Dm Eb A7', p: [
      ['vcs+bss', 0.8, 'm: d3/1 a3/1 d3/1 f3/2 d3/2 | eb3/1 bb3/1 eb3/1 g3/2 eb3/2 | d3/1 a3/1 d3/1 a3/2 f3/2 | eb3/1 bb3/1 eb3/1 bb3/2 g3/2 | e3/2 g3/2 bb3/3 | a3/2 f3/2 d3/3 | eb3/2 g3/2 bb3/3 | a3/2 g3/2 e3/3'],
      ['trm', 0.42, 'p:', { lo: 69, n: 3 }], ['glk', 0.35, 'a: 3 . . . 1 . .', { lo: 81 }], ['per', 0.6, 'd: T...T.T|T...T..'], ['per', 0.6, 'd: K.uu.u.', { s: 2 }], ['hns', 0.6, 'c: x...x..', { lo: 50, n: 2, s: 3 }]] },
  } },
  // Marcha pantanosa, pesada y burlona
  sapo: { bpm: 112, beat: 4, bar: 16, form: 'I A A B A2 C', from: 1, sec: {
    I: { ch: 'Am Am', p: [['vcs+bss', 0.9, 'm: a2/3 a2/1 c3/2 d3/2 eb3/2 d3/2 c3/2 a2/2 | a2/3 a2/1 g2/2 a2/4 -/6'], ['per', 0.8, 'd: K.....u.K...u...']] },
    A: { ch: 'Am Am Dm Am F E7 Am E7', p: [
      ['bss+vcs+tbs', 0.8, 'm: a2/3 a2/1 c3/2 d3/2 eb3/2 d3/2 c3/2 a2/2 | a2/3 a2/1 g2/2 a2/4 -/6 | d3/3 d3/1 f3/2 g3/2 ab3/2 g3/2 f3/2 d3/2 | a2/3 a2/1 c3/2 a2/4 -/6 | f3/3 f3/1 a3/2 c4/2 b3/2 a3/2 f3/2 c3/2 | e3/3 e3/1 g#3/2 b3/4 d4/2 b3/4 | a3/3 g3/1 e3/2 d3/2 eb3/2 d3/2 c3/2 a2/2 | e3/4 g#2/4 b2/4 -/4', { leg: 0.9 }],
      ['cb', 0.7, 'b: r---....r---....', { lo: 31 }], ['per', 0.9, 'd: K...s..uK.K.s...|K...s..uK.K.s.uu'], ['piz', 0.55, 'c: ..x...x...x...xo', { lo: 60, n: 3 }], ['mar', 0.45, 'a: ..3...2...3...4.', { lo: 60 }], ['hns', 0.6, 'c: ....x.......x.x.', { lo: 52, n: 3, s: 2 }], ['per', 0.5, 'd: j.J.j.J.j.J.j.J.', { s: 2 }], ['spi', 0.5, 'a: 0.0.2.2.3.3.2.2.', { lo: 64, s: 3 }]] },
    B: { ch: 'F C Dm Am F C E7 E7', p: [
      ['hn+cl:12', 0.7, 'm: c4/6 a3/2 c4/4 f4/4 | e4/6 d4/2 c4/8 | d4/6 f4/2 e4/4 d4/4 | c4/6 b3/2 a3/8 | c4/6 a3/2 c4/4 f4/4 | g4/6 e4/2 c4/8 | b3/4 d4/4 g#3/4 b3/4 | e4/12 -/4'],
      ['vc+cb:-12', 0.6, 'b: r-----5-r-----5-', { lo: 43 }], ['bss', 0.6, 'a: ..2...3...2...1.', { lo: 48 }], ['per', 0.8, 'd: k.....g.s.....gg|k..o..g.s..g..gg'], ['spi', 0.55, 'a: 0.234.320.234.32', { lo: 62, s: 2 }], ['tb', 0.45, 'p:', { lo: 41, n: 2, s: 3 }]] },
    A2: { ch: 'Am Am Dm Am F E7 Am E7', p: [
      ['tbs+vcs+hns:12', 0.8, 'm: a2/3 a2/1 c3/2 d3/2 eb3/2 d3/2 c3/2 a2/2 | a2/3 a2/1 g2/2 a2/4 -/6 | d3/3 d3/1 f3/2 g3/2 ab3/2 g3/2 f3/2 d3/2 | a2/3 a2/1 c3/2 a2/4 -/6 | f3/3 f3/1 a3/2 c4/2 b3/2 a3/2 f3/2 c3/2 | e3/3 e3/1 g#3/2 b3/4 d4/2 b3/4 | a3/3 g3/1 e3/2 d3/2 eb3/2 d3/2 c3/2 a2/2 | e3/4 g#2/4 b2/4 -/4', { leg: 0.9 }],
      ['fl+ob', 0.5, 'm: -/16 | -/6 e5/2 a5/2 g5/2 e5/2 c5/2 | -/16 | -/6 e5/2 a5/2 c6/2 a5/2 e5/2 | f5/8 a5/8 | g#5/8 e5/8 | -/16 | e5/4 g#5/4 b5/4 -/4'],
      ['cb', 0.7, 'b: r---....r---....', { lo: 31 }], ['tim', 0.7, 'b: r.......5.......', { lo: 40 }], ['per', 0.95, 'd: K..us..uK.K.s..u|K..us..uK.K.s.uu'], ['piz', 0.55, 'c: ..x...x...x...xo', { lo: 60, n: 3 }], ['per', 0.5, 'd: j.J.j.J.j.J.j.J.', { s: 2 }], ['spi', 0.5, 'a: 0.0.2.2.3.3.2.2.', { lo: 64, s: 3 }]] },
    C: { ch: 'Am Eb Am Eb Dm Am B7 E7', p: [
      ['bs+vc', 0.7, 'm: a2/8 e3/8 | eb3/8 bb2/8 | a2/8 c3/8 | bb2/8 eb3/8 | f3/8 d3/8 | e3/8 a2/8 | f#3/8 b2/8 | g#2/8 e3/8'],
      ['mar', 0.6, 'a: 0.2.3.2.0.2.3.24', { lo: 57 }], ['trm', 0.36, 'p:', { lo: 64, n: 3 }], ['per', 0.8, 'd: T..T..T.T..T..T.|T..T..T.T.T.uuuu'], ['per', 0.7, 'd: k.......k.......', { s: 2 }], ['hns', 0.55, 'c: x.....x.......x.', { lo: 50, n: 2, s: 2 }], ['spi', 0.5, 'a: 0123012301230123', { lo: 62, s: 3 }]] },
  } },
  // Duelo a la española: palmas, castañuelas y violín
  rata: { bpm: 168, beat: 2, bar: 6, form: 'I A B A2 C', from: 1, sec: {
    I: { ch: 'E F E F', p: [['hrp+piz', 0.7, 'c: x.xxo.', { lo: 56, n: 4 }], ['vcp', 0.9, 'b: r...5.', { lo: 40 }], ['per', 0.5, 'd: l.llll']] },
    A: { ch: 'E F E E Am G F E E F E E Am G F E', p: [
      ['sol', 0.86, 'm: b5/2 c6/1 b5/1 a5/1 g#5/1 | a5/4 f5/2 | g#5/1 a5/1 b5/1 a5/1 g#5/1 f5/1 | e5/6 | a5/2 c6/2 e6/2 | d6/1 c6/1 b5/3 g5/1 | a5/1 b5/1 c6/2 a5/1 f5/1 | g#5/2 e5/4 | b5/2 c6/1 b5/1 a5/1 g#5/1 | a5/4 c6/2 | b5/1 c6/1 d6/1 c6/1 b5/1 a5/1 | g#5/6 | e6/2 c6/2 a5/2 | b5/1 a5/1 g5/3 b5/1 | c6/1 b5/1 a5/1 g5/1 f5/1 a5/1 | g#5/4 -/2'],
      ['hrp', 0.6, 'c: x.xxo.', { lo: 56, n: 4 }], ['piz', 0.6, 'c: ..x.x.', { lo: 60, n: 3 }], ['vcp', 0.95, 'b: r...5.', { lo: 40 }], ['cb', 0.45, 'b: r-----', { lo: 31 }], ['per', 0.45, 'd: l.llll|l.l.ll'], ['per', 0.6, 'd: k...J.|k.J.JJ'], ['spi', 0.55, 'a: 0 2 3 2 3 2', { lo: 64, s: 2 }], ['per', 0.55, 'd: ..m.m.', { s: 2 }], ['hns', 0.6, 'c: x..x..|x...x.', { lo: 52, n: 3, s: 3 }]] },
    B: { ch: 'Am Dm G C F Bdim E E', p: [
      ['vln', 0.64, 'm: c5/2 e5/2 a5/2 | f5/3 e5/1 d5/2 | b4/2 d5/2 g5/2 | e5/3 d5/1 c5/2 | a5/2 g5/1 f5/1 e5/1 f5/1 | d5/2 f5/2 b5/2 | g#5/6 | e5/2 f5/2 g#5/2'],
      ['vc', 0.6, 'm: a3/4 c4/2 | d4/4 f3/2 | g3/4 b3/2 | c4/4 e3/2 | f3/4 a3/2 | b3/4 d4/2 | e3/6 | e3/6'], ['hrp', 0.6, 'a: 0 2 3 4 3 2', { lo: 52 }], ['per', 0.5, 'd: k.j.j.|k.j.jj'], ['cb', 0.6, 'b: r---5-', { lo: 31 }], ['hn', 0.45, 'p:', { lo: 48, n: 2, s: 2 }], ['spi', 0.5, 'a: 0 2 3 4 3 2', { lo: 60, s: 2 }], ['per', 0.6, 'd: s.g.gg', { s: 3 }]] },
    A2: { ch: 'E F E E Am G F E', p: [
      ['hn+hns', 0.76, 'm: b3/2 c4/1 b3/1 a3/1 g#3/1 | a3/4 f3/2 | g#3/1 a3/1 b3/1 a3/1 g#3/1 f3/1 | e3/6 | a3/2 c4/2 e4/2 | d4/1 c4/1 b3/3 g3/1 | a3/1 b3/1 c4/2 a3/1 f3/1 | g#3/2 e3/4'],
      ['sol', 0.7, 'm: -/6 | -/2 c6/1 b5/1 a5/1 g5/1 | -/6 | e6/1 d6/1 c6/1 b5/1 a5/1 g#5/1 | -/6 | -/2 d6/1 c6/1 b5/1 a5/1 | -/6 | e5/1 g#5/1 b5/1 d6/1 c6/1 b5/1'],
      ['piz+hrp', 0.6, 'c: x.xxo.', { lo: 56, n: 4 }], ['vcp', 0.95, 'b: r...5.', { lo: 40 }], ['cb', 0.6, 'b: r-----', { lo: 31 }], ['per', 0.65, 'd: k.l.ll|k.llll'], ['per', 0.6, 'd: s..s..|s.g.gg', { s: 2 }], ['tim', 0.6, 'b: r...r.', { lo: 40, s: 3 }]] },
    C: { ch: 'Am Am F F Dm Dm E E', p: [
      ['cl', 0.65, 'm: e5/6 | c5/2 d5/1 c5/1 b4/1 a4/1 | a4/6 | c5/2 d5/1 c5/1 a4/1 f4/1 | f5/6 | d5/2 e5/1 d5/1 c5/1 b4/1 | b4/6 | g#4/2 b4/2 d5/2'],
      ['per', 0.5, 'd: l..l.l|lllll.'], ['per', 0.6, 'd: x..x..', { s: 3 }], ['vcp', 0.9, 'b: r..5..', { lo: 40 }], ['piz', 0.6, 'a: 0 1 2 3 2 1', { lo: 57 }], ['trm', 0.4, 'p:', { lo: 60, n: 3, s: 2 }], ['vcs', 0.7, 'b: r.rr.r', { lo: 40, s: 2 }]] },
  } },
  // Dos hojas, dos violines: uno pregunta y el otro contesta
  tijeras: { bpm: 144, beat: 4, bar: 16, form: 'I A B A2 C', from: 1, sec: {
    I: { ch: 'Dm Dm', p: [['spi', 0.75, 'a: 0232023202320232', { lo: 62, pan: -0.6 }], ['per', 0.45, 'd: N...N...N.N.N.NN']] },
    A: { ch: 'Dm Dm Gm A7 Dm Bb Gm A7', p: [
      ['sol', 0.86, 'm: d5/2 e5/1 f5/1 a5/2 f5/2 d5/2 a5/2 g#5/2 a5/2 | -/16 | bb5/2 a5/1 g5/1 d5/2 g5/2 bb5/2 d6/2 c6/2 bb5/2 | -/16 | f5/1 e5/1 d5/1 e5/1 f5/2 a5/2 d6/4 a5/4 | -/16 | g5/1 a5/1 bb5/1 a5/1 g5/2 d5/2 bb5/2 a5/2 g5/2 e5/2 | c#5/4 e5/4 a5/4 -/4', { pan: -0.65 }],
      ['sol2', 0.86, 'm: -/16 | f5/2 g5/1 a5/1 d6/2 a5/2 f5/2 d5/2 e5/2 f5/2 | -/16 | c#5/2 e5/1 g5/1 a5/2 g5/2 e5/2 c#5/2 bb4/2 a4/2 | -/16 | d6/1 c6/1 bb5/1 c6/1 d6/2 bb5/2 f5/4 d5/4 | -/16 | e5/1 f5/1 g5/1 a5/1 bb5/2 a5/2 c#6/4 -/4', { pan: 0.65 }],
      ['spi', 0.5, 'a: 0232023202320232', { lo: 57 }], ['vcs', 0.85, 'b: r.rr..r.r.rr..5.', { lo: 38 }], ['cb', 0.4, 'b: r-------r-------', { lo: 31 }], ['per', 0.6, 'd: k...N...k.k.N...'], ['per', 0.7, 'd: ....s..g....s.gg', { s: 2 }], ['hns', 0.55, 'c: x.....x.....x...', { lo: 50, n: 2, s: 2 }], ['tbs', 0.6, 'b: r.....r.....r...', { lo: 38, s: 3 }]] },
    B: { ch: 'F C Gm Dm Bb F E7 A7', p: [
      ['sol', 0.76, 'm: a5/6 g5/2 f5/4 c5/4 | e5/6 f5/2 g5/8 | bb5/6 a5/2 g5/4 d5/4 | f5/6 g5/2 a5/8 | d6/6 c6/2 bb5/4 f5/4 | a5/6 bb5/2 c6/8 | b5/4 g#5/4 e5/4 b5/4 | a5/12 -/4', { pan: -0.6 }],
      ['sol2', 0.7, 'm: f5/6 e5/2 c5/4 a4/4 | c5/6 d5/2 e5/8 | g5/6 f5/2 d5/4 bb4/4 | d5/6 e5/2 f5/8 | bb5/6 a5/2 f5/4 d5/4 | f5/6 g5/2 a5/8 | g#5/4 e5/4 b4/4 g#5/4 | e5/12 -/4', { pan: 0.6 }],
      ['vc', 0.55, 'b: r-------5-------', { lo: 40 }], ['cb', 0.6, 'b: r---------------', { lo: 31 }], ['piz', 0.55, 'a: ..2...3...2...3.', { lo: 62 }], ['per', 0.6, 'd: k.....g.s.....g.'], ['spi', 0.5, 'a: 0121012101210121', { lo: 60, s: 2 }], ['hn', 0.42, 'p:', { lo: 48, n: 2, s: 2 }], ['per', 0.6, 'd: ..m...m...m.m.mm', { s: 3 }]] },
    A2: { ch: 'Dm Dm Gm A7 Dm Bb Gm A7', p: [
      ['sol', 0.8, 'm: d5/2 e5/1 f5/1 a5/2 f5/2 d5/2 a5/2 g#5/2 a5/2 | f5/2 g5/1 a5/1 d6/2 a5/2 f5/2 d5/2 e5/2 f5/2 | bb5/2 a5/1 g5/1 d5/2 g5/2 bb5/2 d6/2 c6/2 bb5/2 | c#6/2 a5/1 g5/1 e5/2 g5/2 a5/4 e5/4 | f5/1 e5/1 d5/1 e5/1 f5/2 a5/2 d6/4 a5/4 | d6/1 c6/1 bb5/1 c6/1 d6/2 bb5/2 f5/4 d5/4 | g5/1 a5/1 bb5/1 a5/1 g5/2 d5/2 bb5/2 a5/2 g5/2 e5/2 | c#5/4 e5/4 a5/4 -/4', { pan: -0.6 }],
      ['sol2', 0.72, 'm: a4/2 c#5/1 d5/1 f5/2 d5/2 a4/2 f5/2 e5/2 f5/2 | d5/2 e5/1 f5/1 a5/2 f5/2 d5/2 a4/2 c#5/2 d5/2 | g5/2 f5/1 d5/1 bb4/2 d5/2 g5/2 bb5/2 a5/2 g5/2 | a5/2 e5/1 e5/1 c#5/2 e5/2 e5/4 c#5/4 | d5/1 c#5/1 a4/1 c#5/1 d5/2 f5/2 a5/4 f5/4 | bb5/1 a5/1 f5/1 a5/1 bb5/2 f5/2 d5/4 bb4/4 | bb4/1 c5/1 d5/1 c5/1 bb4/2 bb4/2 g5/2 f5/2 d5/2 bb4/2 | a4/4 c#5/4 e5/4 -/4', { pan: 0.6 }],
      ['vcs+tbs', 0.75, 'b: r.rr..r.r.rr..5.', { lo: 38 }], ['cb', 0.5, 'b: r-------r-------', { lo: 31 }], ['tim', 0.6, 'b: r.......r...5...', { lo: 40 }], ['per', 0.7, 'd: k...s...k.k.s..g|k...s...k.k.s.ss'], ['spi', 0.5, 'a: 0232023202320232', { lo: 57 }], ['hn', 0.45, 'p:', { lo: 48, n: 2, s: 2 }]] },
    C: { ch: 'Bb A7 Bb A7 Gm C#o7 Dm A7', p: [
      ['vcs+bss', 0.8, 'm: bb2/2 d3/2 f3/2 d3/2 bb2/2 d3/2 f3/2 d3/2 | a2/2 c#3/2 e3/2 c#3/2 a2/2 c#3/2 g3/2 e3/2 | bb2/2 d3/2 f3/2 d3/2 bb3/2 f3/2 d3/2 bb2/2 | a2/2 c#3/2 e3/2 g3/2 a3/4 e3/4 | g3/2 bb2/2 d3/2 g3/2 bb3/4 g3/4 | e3/2 g3/2 bb3/2 c#4/2 bb3/4 g3/4 | f3/2 d3/2 a2/2 d3/2 f3/4 a3/4 | g3/2 e3/2 c#3/2 a2/2 -/8'],
      ['trm', 0.45, 'p:', { lo: 62, n: 3 }], ['per', 0.5, 'd: N.N.NNN.N.N.NNNN'], ['per', 0.8, 'd: K.....K.....K...'], ['per', 0.6, 'd: g.gmg.gmg.gmgmmm', { s: 2 }], ['sol', 0.6, 'a: ....5432....6543', { lo: 62, s: 3, pan: -0.6 }], ['sol2', 0.6, 'a: 2345....3456....', { lo: 62, s: 3, pan: 0.6 }]] },
  } },
  // Oscuridad: tambores lejanos y un llamado que baja
  buho: { bpm: 92, beat: 4, bar: 16, form: 'I A B A2 C', from: 1, sec: {
    I: { ch: 'Bm Bm', p: [['trm', 0.3, 'p:', { lo: 66, n: 2 }], ['cb', 0.7, 'b: r---------------', { lo: 31 }], ['fl', 0.6, 'm: -/4 f#5/3 -/1 d5/8 | -/4 f#5/3 -/1 d5/8'], ['per', 0.9, 'd: K...........T.T.']] },
    A: { ch: 'Bm C Bm Am Bm C Em F#7', p: [
      ['hn', 0.82, 'm: b3/6 d4/2 f#3/8 | g3/6 e3/2 c4/8 | b3/4 d4/4 f#4/6 d4/2 | e4/4 c4/4 a3/8 | b3/6 d4/2 f#4/8 | g4/6 e4/2 c4/8 | b3/4 g3/4 e3/4 b3/4 | a#3/12 -/4'],
      ['vcs', 0.75, 'b: r.r.r.rrr.r.r.5.', { lo: 36 }], ['cb', 0.65, 'b: r---------------', { lo: 31 }], ['trm', 0.34, 'p:', { lo: 66, n: 2 }], ['per', 0.95, 'd: K.....T.K...T.T.|K.....T.K..KT.TT'], ['fl', 0.5, 'm: -/16 | -/16 | -/12 f#5/1 -/1 d5/2 | -/16 | -/16 | -/16 | -/16 | -/4 f#5/3 -/1 d5/8'], ['spi', 0.6, 'a: 0121032101210321', { lo: 59, s: 2 }], ['per', 0.7, 'd: ....s.......s..g', { s: 2 }], ['tb', 0.55, 'b: r-------r-------', { lo: 35, s: 3 }]] },
    B: { ch: 'G F#7 G F#7 Em Bm C F#7', p: [
      ['vln', 0.62, 'm: d5/8 b5/6 a5/2 | a#5/8 f#5/8 | g5/6 a5/2 b5/4 d6/4 | c#6/8 a#5/8 | b5/6 g5/2 e5/8 | d5/6 f#5/2 b5/8 | c6/6 g5/2 e5/8 | f#5/8 a#5/6 -/2'],
      ['vc', 0.6, 'b: r-------5-------', { lo: 38 }], ['cl', 0.5, 'a: 0-1-2-1-0-1-2-3-', { lo: 54 }], ['hrp', 0.5, 'a: 0...2...3...4...', { lo: 47 }], ['per', 0.85, 'd: K.......T.....T.'], ['vcs', 0.7, 'a: 0.0.1.0.2.0.1.0.', { lo: 42, s: 2 }], ['per', 0.7, 'd: ..u..u....u..uuu', { s: 2 }], ['hn', 0.5, 'p:', { lo: 47, n: 2, s: 3 }]] },
    A2: { ch: 'Bm C Bm Am Bm C Em F#7', p: [
      ['tb+hn', 0.72, 'm: b2/6 d3/2 f#3/8 | g3/6 e3/2 c3/8 | b2/4 d3/4 f#3/6 d3/2 | e3/4 c3/4 a2/8 | b2/6 d3/2 f#3/8 | g3/6 e3/2 c4/8 | b3/4 g3/4 e3/4 b3/4 | a#3/12 -/4'],
      ['trm', 0.5, 'a: 3-------2-------', { lo: 66 }], ['vcs+spi:12', 0.7, 'b: r.r.r.rrr.r.r.5.', { lo: 43 }], ['cb', 0.65, 'b: r---------------', { lo: 31 }], ['tim', 0.7, 'b: r.....r.r...r...', { lo: 40 }], ['per', 0.95, 'd: K..T..T.K...T.T.|K..T..T.K..KTTTT'], ['per', 0.75, 'd: ....s..g....s.gg', { s: 2 }], ['org', 0.5, 'p:', { lo: 47, n: 3, s: 3 }]] },
    C: { ch: 'Bm Bm C C Bm Bm C F#7', p: [
      ['bs', 0.65, 'm: b2/2 d3/2 f#3/4 f3/4 d3/4 | b2/12 -/4 | c3/2 e3/2 g3/4 f#3/4 e3/4 | c3/12 -/4 | b3/2 a3/2 f#3/4 f3/4 d3/4 | b2/12 -/4 | c3/2 e3/2 g3/4 c4/8 | a#3/8 f#3/6 -/2'],
      ['glk', 0.34, 'a: ....3.......1...|................', { lo: 81 }], ['trm', 0.42, 'p:', { lo: 59, n: 3 }], ['per', 0.9, 'd: T.........T.....|T.........T.TTTT'], ['fl', 0.6, 'm: -/16 | -/4 f#5/3 -/1 d5/8 | -/16 | -/4 g5/3 -/1 e5/8 | -/16 | -/4 f#5/3 -/1 d5/8 | -/16 | -/16'], ['vcs', 0.75, 'b: r.rrr.r.r.rrr.5.', { lo: 36, s: 2 }], ['per', 0.8, 'd: K...K...K...K...', { s: 3 }]] },
  } },
  // Piano a solas frente al espejo; el chelo toca la melodía al revés
  reflejo: { bpm: 132, beat: 4, bar: 16, form: 'I A B A2 C', from: 1, sec: {
    I: { ch: 'C#m A', p: [['pno', 0.72, 'a: 0.2.3.4.5.4.3.2.', { lo: 49 }], ['trm', 0.22, 'p:', { lo: 68, n: 2 }]] },
    A: { ch: 'C#m A E B C#m A F#m G#7', p: [
      ['pno', 0.92, 'm: g#5/6 e5/2 c#5/8 | c#5/4 e5/4 a5/6 g#5/2 | g#5/8 b4/8 | d#5/4 f#5/4 b5/6 a5/2 | g#5/6 e5/2 c#6/8 | a5/6 e5/2 c#5/8 | f#5/4 a5/4 c#6/4 a5/4 | c6/12 -/4'],
      ['pno', 0.55, 'a: 0.2.3.2.4.2.3.2.', { lo: 49 }], ['vc', 0.45, 'b: r---------------', { lo: 40 }], ['per', 0.5, 'd: o.......o...o...'], ['spi', 0.55, 'a: 0.1.2.1.3.1.2.1.', { lo: 61, s: 2 }], ['per', 0.65, 'd: k...s...k.k.s...', { s: 2 }], ['vcs', 0.7, 'b: r.rrr.r.r.rrr.r.', { lo: 37, s: 3 }]] },
    B: { ch: 'F#m C#m A G#7 F#m C#m D G#7', p: [
      ['sol', 0.84, 'm: a5/6 g#5/2 f#5/4 c#5/4 | e5/6 f#5/2 g#5/8 | c#6/6 b5/2 a5/4 e5/4 | g#5/12 f#5/2 d#5/2 | f#5/4 a5/4 c#6/6 a5/2 | g#5/4 c#6/4 e6/8 | d6/6 a5/2 f#5/8 | g#5/12 -/4'],
      ['vc', 0.62, 'm: f#3/6 g#3/2 a3/4 c#4/4 | c#4/6 b3/2 g#3/8 | a3/6 b3/2 c#4/4 e4/4 | d#4/12 c4/2 g#3/2 | a3/4 f#3/4 c#3/6 f#3/2 | g#3/4 e3/4 c#3/8 | d3/6 f#3/2 a3/8 | g#3/12 -/4'],
      ['pno', 0.6, 'a: 0.2.3.4.5.4.3.2.', { lo: 49 }], ['cb', 0.55, 'b: r---------------', { lo: 31 }], ['per', 0.5, 'd: o.......o.......'], ['vln', 0.36, 'p:', { lo: 61, n: 3, s: 2 }], ['per', 0.6, 'd: k..g..s...k.s..g', { s: 2 }], ['hn', 0.42, 'p:', { lo: 49, n: 2, s: 3 }]] },
    A2: { ch: 'C#m A E B C#m A F#m G#7', p: [
      ['vln', 0.7, 'm: g#5/6 e5/2 c#5/8 | c#5/4 e5/4 a5/6 g#5/2 | g#5/8 b4/8 | d#5/4 f#5/4 b5/6 a5/2 | g#5/6 e5/2 c#6/8 | a5/6 e5/2 c#5/8 | f#5/4 a5/4 c#6/4 a5/4 | c6/12 -/4'],
      ['vc', 0.6, 'm: c#3/6 e3/2 g#3/8 | a3/4 e3/4 c#3/6 e3/2 | e3/8 b3/8 | b3/4 f#3/4 d#3/6 f#3/2 | g#3/6 c#4/2 e3/8 | a3/6 c#4/2 e4/8 | c#4/4 a3/4 f#3/4 a3/4 | g#3/12 -/4'],
      ['pno', 0.72, 'a: 0123432101234321', { lo: 56 }], ['cb', 0.65, 'b: r-------r-------', { lo: 31 }], ['tim', 0.5, 'b: r.......r.......', { lo: 40 }], ['per', 0.65, 'd: k...s...k.k.s...'], ['spi', 0.45, 'a: 0.1.2.1.3.1.2.1.', { lo: 61, s: 2 }], ['tb', 0.4, 'p:', { lo: 44, n: 2, s: 3 }], ['per', 0.5, 'd: ..m...m...m...mm', { s: 3 }]] },
    C: { ch: 'A B G#m C#m A B C#m G#7', p: [
      ['pno+glk:12', 0.72, 'm: e5/2 a5/2 c#6/4 b5/4 a5/4 | d#5/2 f#5/2 b5/8 f#5/4 | b4/2 d#5/2 g#5/4 f#5/4 d#5/4 | e5/12 -/4 | e5/2 a5/2 c#6/4 e6/4 c#6/4 | d#6/4 b5/4 f#5/8 | e5/4 g#5/4 c#6/8 | c6/8 g#5/6 -/2'],
      ['hrp', 0.6, 'a: 0.2.4.2.3.2.4.2.', { lo: 45 }], ['cl', 0.4, 'p:', { lo: 56, n: 2 }], ['vc', 0.42, 'b: r-------5-------', { lo: 40 }], ['vcs', 0.6, 'b: r...r...r...r.r.', { lo: 37, s: 2 }], ['per', 0.6, 'd: k.......k.......', { s: 2 }], ['spi', 0.5, 'a: 0123012301230123', { lo: 61, s: 3 }]] },
  } },
  // Dos tics por segundo, exactos como un reloj
  cucu: { bpm: 120, beat: 4, bar: 16, form: 'I A B A2 C', from: 1, sec: {
    I: { ch: 'Fm Fm', p: [['per', 0.7, 'd: w...v...w...v...'], ['fl', 0.8, 'm: -/16 | c6/2 -/2 ab5/4 c6/2 -/2 ab5/4']] },
    A: { ch: 'Fm C7 Fm Bbm Fm Db Bbm C7', p: [
      ['glk+piz', 0.7, 'm: c5/2 f5/2 ab5/2 f5/2 c6/4 ab5/4 | bb5/2 g5/2 e5/2 g5/2 c5/4 -/4 | ab5/2 g5/2 f5/2 ab5/2 c6/4 f5/4 | f5/2 bb5/2 db6/2 bb5/2 f5/4 -/4 | c6/2 ab5/2 f5/2 ab5/2 c6/2 db6/2 c6/4 | ab5/2 f5/2 db5/2 f5/2 ab5/4 -/4 | bb5/2 ab5/2 f5/2 db5/2 f5/4 bb4/4 | e5/2 g5/2 bb5/2 g5/2 c5/4 -/4', { o: 0 }],
      ['per', 0.65, 'd: w...v...w...v...'], ['vcp', 0.85, 'b: r.......5.......', { lo: 41 }], ['bss', 0.55, 'c: ....x.......x...', { lo: 48, n: 1 }], ['hrp', 0.45, 'a: ..2...3...4...3.', { lo: 56 }], ['spi', 0.6, 'a: 0.1.2.1.0.1.2.1.', { lo: 60, s: 2 }], ['per', 0.65, 'd: k.......k..g..gg', { s: 2 }], ['vcs', 0.75, 'b: r.r.r.r.r.r.r.5.', { lo: 41, s: 3 }], ['per', 0.55, 'd: ....s.......s.gg', { s: 3 }]] },
    B: { ch: 'Db Ab Eb Fm Db Ab G7 C7', p: [
      ['cl', 0.72, 'm: f5/6 ab5/2 db5/8 | eb5/6 c5/2 ab4/8 | g4/4 bb4/4 eb5/6 g5/2 | ab5/4 g5/4 f5/8 | f5/6 ab5/2 db6/8 | c6/6 ab5/2 eb5/8 | d5/4 f5/4 b5/4 g5/4 | c6/8 bb5/6 -/2'],
      ['per', 0.6, 'd: w...v...w...v...'], ['hrp', 0.6, 'a: 0.2.3.2.4.2.3.2.', { lo: 49 }], ['vc', 0.5, 'b: r---------------', { lo: 40 }], ['fl', 0.6, 'm: -/16 | -/16 | -/16 | -/8 c6/2 -/2 ab5/4 | -/16 | -/16 | -/16 | -/16'], ['vln', 0.38, 'p:', { lo: 60, n: 3, s: 2 }], ['mar', 0.6, 'a: 0123210101232101', { lo: 60, s: 2 }], ['per', 0.65, 'd: k..o..k.o..k..uu', { s: 3 }]] },
    A2: { ch: 'Fm C7 Fm Bbm Fm Db Bbm C7', p: [
      ['vln+fl', 0.58, 'm: c5/2 f5/2 ab5/2 f5/2 c6/4 ab5/4 | bb5/2 g5/2 e5/2 g5/2 c5/4 -/4 | ab5/2 g5/2 f5/2 ab5/2 c6/4 f5/4 | f5/2 bb5/2 db6/2 bb5/2 f5/4 -/4 | c6/2 ab5/2 f5/2 ab5/2 c6/2 db6/2 c6/4 | ab5/2 f5/2 db5/2 f5/2 ab5/4 -/4 | bb5/2 ab5/2 f5/2 db5/2 f5/4 bb4/4 | e5/2 g5/2 bb5/2 g5/2 c5/4 -/4'],
      ['hns', 0.6, 'c: ....x.......x.x.', { lo: 53, n: 3 }], ['vcs+cb:-12', 0.7, 'b: r...r...5...5...', { lo: 43 }], ['per', 0.65, 'd: w.wwv.vvw.wwv.vv'], ['per', 0.7, 'd: k.......k.......'], ['glk', 0.4, 'a: 2...3...2...4...', { lo: 80 }], ['spi', 0.55, 'a: 0121012101210121', { lo: 60, s: 2 }], ['per', 0.65, 'd: ....s..g....s.gg', { s: 2 }], ['tb', 0.5, 'b: r-------5-------', { lo: 41, s: 3 }], ['tim', 0.65, 'b: r.......r...r.r.', { lo: 41, s: 3 }]] },
    C: { ch: 'Fm Fm Gb Gb Fm Fm Gb C7', p: [
      ['bss+vcp', 0.75, 'm: f2/4 c3/4 f3/4 c3/4 | ab2/4 c3/4 f3/8 | gb2/4 db3/4 gb3/4 db3/4 | bb2/4 db3/4 gb3/8 | f3/4 c3/4 ab2/4 c3/4 | f2/4 ab2/4 c3/8 | gb2/4 bb2/4 db3/4 gb3/4 | e3/4 c3/4 g2/4 c3/4'],
      ['glk', 0.45, 'a: 0.....2.....3...|....4.......2...', { lo: 80 }], ['per', 0.7, 'd: w...v...w...v...|w...v...w.r.v...'], ['trm', 0.36, 'p:', { lo: 65, n: 3 }], ['fl', 0.62, 'm: -/16 | -/8 c6/2 -/2 ab5/4 | -/16 | -/8 db6/2 -/2 bb5/4 | -/16 | -/8 c6/2 -/2 ab5/4 | -/16 | g5/8 e5/6 -/2'], ['spi', 0.55, 'a: 0.0.1.0.2.0.1.0.', { lo: 58, s: 2 }], ['per', 0.75, 'd: K.....T.K...T.T.', { s: 3 }]] },
  } },
  // Vals de teatro en llamas
  polilla: { bpm: 192, beat: 2, bar: 6, form: 'I A B A2 C', from: 1, sec: {
    I: { ch: 'Bm Bm F#7 F#7', p: [['org', 0.62, 'p:', { lo: 54, n: 4 }], ['vcs', 0.8, 'b: r.5.5.', { lo: 35 }], ['per', 0.7, 'd: k.....|......|k.....|y.....'], ['fl', 0.5, 'm: -/6 | f#5/1 g5/1 a#5/1 b5/1 c#6/1 d6/1 | -/6 | e6/1 d6/1 c#6/1 b5/1 a#5/1 g5/1']] },
    A: { ch: 'Bm Bm G F#7 Em Bm C#dim F#7 Bm Bm G D Em Bm F#7 Bm', p: [
      ['vln', 0.72, 'm: f#5/4 b5/2 | d6/3 c#6/1 b5/2 | b5/4 g5/2 | a#5/6 | g5/4 b5/2 | f#5/3 e5/1 d5/2 | e5/2 g5/2 b5/2 | c#6/4 a#5/2 | f#5/4 b5/2 | d6/3 e6/1 d6/2 | b5/4 d6/2 | a5/4 f#5/2 | g5/2 e5/2 b5/2 | f#5/2 d5/2 b5/2 | a#5/2 c#6/2 e5/2 | b5/4 -/2'],
      ['vcp+cb:-12', 0.8, 'b: r.....', { lo: 43 }], ['piz', 0.62, 'c: ..x.x.', { lo: 59, n: 3 }], ['org', 0.34, 'c: ..x.x.', { lo: 54, n: 3 }], ['per', 0.6, 'd: o...J.|o.J.J.'], ['spi', 0.5, 'a: 0 1 2 3 2 1', { lo: 62, s: 2 }], ['per', 0.65, 'd: k.m.m.|k.m.mm', { s: 2 }], ['hn', 0.45, 'p:', { lo: 47, n: 2, s: 3 }], ['per', 0.5, 'd: i.i.i.', { s: 3 }]] },
    B: { ch: 'G D Em Bm G D C#7 F#7', p: [
      ['ob+cl', 0.58, 'm: d5/3 e5/1 g5/2 | f#5/4 a5/2 | g5/3 f#5/1 e5/2 | d5/4 b4/2 | b4/2 d5/2 g5/2 | a5/4 d5/2 | f5/2 g#5/2 b5/2 | a#5/4 -/2'],
      ['sol', 0.62, 'm: -/4 b5/1 d6/1 | -/4 a5/1 d6/1 | -/4 b5/1 e6/1 | -/4 f#5/1 b5/1 | -/4 d6/1 b5/1 | -/4 f#6/1 d6/1 | -/6 | c#6/1 b5/1 a#5/1 g5/1 f#5/1 e5/1'],
      ['hrp', 0.62, 'a: 0 2 3 4 3 2', { lo: 47 }], ['vc', 0.5, 'b: r-----', { lo: 38 }], ['per', 0.5, 'd: o.n...|o.....'], ['vcs', 0.7, 'b: r.5.5.', { lo: 38, s: 2 }], ['per', 0.6, 'd: k.g.g.', { s: 2 }], ['tb', 0.4, 'p:', { lo: 43, n: 2, s: 3 }]] },
    A2: { ch: 'Bm Bm G F#7 Em Bm C#dim F#7', p: [
      ['hn+vln:12+org:12', 0.66, 'm: f#4/4 b4/2 | d5/3 c#5/1 b4/2 | b4/4 g4/2 | a#4/6 | g4/4 b4/2 | f#4/3 e4/1 d4/2 | e4/2 g4/2 b4/2 | c#5/4 a#4/2'],
      ['fl', 0.52, 'm: b5/1 a#5/1 b5/1 c#6/1 d6/1 e6/1 | f#6/2 -/4 | d6/1 c#6/1 b5/1 a5/1 g5/1 f#5/1 | e5/2 -/4 | e6/1 d6/1 c#6/1 b5/1 a5/1 g5/1 | f#5/2 -/4 | g5/1 b5/1 c#6/1 e6/1 g6/2 | f#6/4 -/2'],
      ['tbs+vcs+cb:-12', 0.72, 'b: r...5.', { lo: 43 }], ['piz', 0.62, 'c: ..x.x.', { lo: 59, n: 3 }], ['tim', 0.65, 'b: r...r.', { lo: 40 }], ['per', 0.75, 'd: k.s.s.|k.s.sg'], ['spi', 0.5, 'a: 0 1 2 3 2 1', { lo: 62, s: 2 }], ['per', 0.45, 'd: c.....|......|......|......', { s: 3 }]] },
    C: { ch: 'Em F#7 Em F#7 G C C#dim F#7', p: [
      ['bs+vcs', 0.75, 'm: e3/2 g3/2 b3/2 | a#3/4 f#3/2 | e3/2 b3/2 g3/2 | f#3/4 a#3/2 | g3/2 b3/2 d4/2 | c4/4 g3/2 | c#3/2 e3/2 g3/2 | f#3/6'],
      ['trm', 0.46, 'p:', { lo: 61, n: 3 }], ['org', 0.36, 'p:', { lo: 42, n: 2 }], ['glk', 0.36, 'a: 0 . 2 . 3 .|3 . 2 . 1 .', { lo: 81 }], ['per', 0.8, 'd: K...T.|K.T.TT'], ['spi', 0.6, 'a: 0 0 1 1 2 2', { lo: 64, s: 2 }], ['per', 0.65, 'd: g.gmgm', { s: 2 }], ['hns', 0.6, 'c: x..x..', { lo: 49, n: 3, s: 3 }]] },
  } },
  // Todo lo anterior era un ensayo: el motivo del Ratoncito contra la orquesta entera
  gato: { bpm: 148, beat: 4, bar: 16, form: 'I A B A2 C D', from: 1, sec: {
    I: { ch: 'Cm Cm Ab G7', p: [['vcs', 0.9, 'b: rr.rr.r.rr.rr.r.', { lo: 36 }], ['tb+tbs', 0.8, 'm: c3/12 -/4 | eb3/8 d3/8 | c3/12 -/4 | b2/16'], ['per', 1, 'd: K.....K.K.....K.|K.....K.K.....K.|K.....K.K.....K.|K...K...y.......'], ['org', 0.5, 'p:', { lo: 48, n: 3 }], ['tim', 0.8, 'b: r.....r.r.....r.', { lo: 40 }]] },
    A: { ch: 'Cm Cm Ab G7 Cm Fm Ddim G7', p: [
      ['hn+tb', 0.78, 'm: g3/4 c4/4 d4/4 eb4/4 | d4/6 c4/2 g3/8 | ab3/4 c4/4 eb4/6 c4/2 | b3/12 -/4 | g3/4 c4/4 d4/4 eb4/4 | f4/6 eb4/2 c4/8 | d4/4 f4/4 ab3/4 d4/4 | b3/8 g3/6 -/2'],
      ['vcs', 0.9, 'b: rr.rr.r.rr.rr.5.', { lo: 36 }], ['spi', 0.6, 'a: 0121032101210321', { lo: 60 }], ['cb', 0.6, 'b: r-------r-------', { lo: 31 }], ['per', 0.95, 'd: k.....k.s.....k.|k.....k.s..k..sg'], ['tim', 0.65, 'b: r.....r.........', { lo: 40 }], ['per', 0.6, 'd: ..g...g...g...gg', { s: 2 }], ['fl+ob', 0.46, 'a: 5---4---3---4---', { lo: 67, s: 2 }], ['org', 0.45, 'p:', { lo: 48, n: 4, s: 3 }]] },
    B: { ch: 'Ab Eb Bb Cm Ab Eb G7 G7', p: [
      ['vln+vc:-12', 0.7, 'm: c5/6 eb5/2 ab5/8 | g5/6 f5/2 eb5/4 bb4/4 | d5/6 f5/2 bb5/8 | g5/6 f5/2 eb5/8 | c5/4 eb5/4 ab5/4 c6/4 | bb5/8 g5/4 eb5/4 | d5/4 g5/4 b5/4 d6/4 | f5/8 d5/6 -/2'],
      ['hrp', 0.6, 'a: 0.2.3.4.5.4.3.2.', { lo: 48 }], ['cb', 0.65, 'b: r---------------', { lo: 31 }], ['hn', 0.42, 'p:', { lo: 48, n: 2 }], ['per', 0.8, 'd: k.......s.......|k.....k.s.....gg'], ['vcs', 0.75, 'b: r.rrr.rrr.rrr.rr', { lo: 36, s: 2 }], ['spi', 0.5, 'a: 0123012301230123', { lo: 60, s: 2 }], ['tb', 0.5, 'b: r-------5-------', { lo: 41, s: 3 }], ['per', 0.6, 'd: i...i...i...i...', { s: 3 }]] },
    A2: { ch: 'Cm Cm Ab G7 Cm Fm Ddim G7', p: [
      ['vln+hn:-12', 0.74, 'm: g4/4 c5/4 d5/4 eb5/4 | d5/6 c5/2 g4/8 | ab4/4 c5/4 eb5/6 c5/2 | b4/12 -/4 | g5/4 c6/4 d6/4 eb6/4 | f5/6 eb5/2 c5/8 | d5/4 f5/4 ab5/4 d5/4 | b5/8 g5/6 -/2'],
      ['tbs+vcs', 0.8, 'b: r..r..r.r..r..5.', { lo: 38 }], ['org', 0.42, 'p:', { lo: 48, n: 3 }], ['cb', 0.7, 'b: r-------r-------', { lo: 31 }], ['spi', 0.5, 'a: 0121032101210321', { lo: 60 }], ['per', 1, 'd: K..k..k.s..k..k.|K..k..k.s..kssss'], ['tim', 0.8, 'b: r..r..r.r..r....', { lo: 40 }], ['per', 0.5, 'd: c...............|................|................|................', { s: 2 }], ['glk', 0.35, 'a: 3...2...4...3...', { lo: 80, s: 3 }]] },
    C: { ch: 'Cm Db Cm Db Fm Cm Db G7', p: [ // el gato acecha
      ['bss+vcp', 0.85, 'm: c3/2 -/2 eb3/2 -/2 g3/2 f#3/2 g3/4 | db3/2 -/2 f3/2 -/2 ab3/2 g3/2 ab3/4 | c3/2 -/2 eb3/2 -/2 g3/2 f#3/2 g3/4 | ab3/2 -/2 f3/2 -/2 db3/8 | f3/2 -/2 ab3/2 -/2 c4/2 b3/2 c4/4 | g3/2 -/2 eb3/2 -/2 c3/8 | db3/2 -/2 f3/2 -/2 ab3/4 f3/4 | d3/4 f3/4 g3/4 -/4'],
      ['trm', 0.44, 'p:', { lo: 60, n: 3 }], ['per', 0.85, 'd: T.....T.T.......|T.....T.T..TT.TT'], ['pno', 0.6, 'a: ....5.......4...', { lo: 72 }], ['vcs', 0.75, 'b: rr.rr.r.rr.rr.r.', { lo: 36, s: 2 }], ['per', 0.65, 'd: g.gmg.gmg.gmgmmm', { s: 2 }], ['hns+tbs', 0.62, 'c: x.....x.......x.', { lo: 48, n: 2, s: 3 }]] },
    D: { ch: 'Ab Bb Cm Eb Ab Bb G7 G7', p: [ // el Ratoncito no se rinde
      ['hn+vln:12', 0.74, 'm: eb4/4 ab4/4 bb4/4 c5/4 | bb4/6 f4/2 d4/8 | eb4/4 g4/4 c5/6 d5/2 | bb4/8 g4/8 | eb4/4 ab4/4 bb4/4 c5/4 | d5/6 c5/2 bb4/8 | b4/8 d5/8 | g4/12 -/4'],
      ['vc', 0.6, 'b: r-------5-------', { lo: 40 }], ['cb', 0.65, 'b: r---------------', { lo: 31 }], ['spi', 0.55, 'a: 0123432101234321', { lo: 60 }], ['tim', 0.7, 'b: r.......r...r.r.', { lo: 40 }], ['per', 0.9, 'd: k...m...k.k.m..g|k...m...k.k.mmmm'], ['tb', 0.5, 'p:', { lo: 46, n: 2, s: 2 }], ['org', 0.45, 'p:', { lo: 48, n: 4, s: 3 }], ['per', 0.5, 'd: c...............|................|........i.i.i.i.|................', { s: 3 }]] },
  } },
  // Amanece: el mismo motivo, ahora en mayor
  end: { bpm: 76, beat: 2, bar: 8, form: 'I A B A2', from: 1, sec: {
    I: { ch: 'A E/G#', p: [['pno', 0.6, 'a: 0 2 4 5 4 2 4 2', { lo: 45 }]] },
    A: { ch: 'A E/G# F#m D A/C# D E A', p: [
      ['pno', 0.86, 'm: e5/2 a5/2 b5/2 c#6/2 | b5/4 g#5/2 e5/2 | a5/3 g#5/1 f#5/2 c#5/2 | d5/4 f#5/4 | e5/2 a5/2 b5/2 c#6/2 | d6/3 c#6/1 b5/2 a5/2 | g#5/3 a5/1 b5/4 | a5/6 -/2'], ['pno', 0.5, 'a: 0 2 4 2 3 2 4 2', { lo: 45 }], ['vc', 0.42, 'b: r-------', { lo: 40 }], ['vln', 0.26, 'p:', { lo: 57, n: 2 }]] },
    B: { ch: 'D A/C# Bm E D A/C# Bm E7', p: [
      ['sol', 0.78, 'm: f#5/3 g#5/1 a5/4 | e5/6 c#5/2 | d5/3 e5/1 f#5/2 b5/2 | g#5/6 -/2 | a5/3 b5/1 d6/4 | c#6/4 a5/2 e5/2 | f#5/2 d5/2 b5/2 a5/2 | g#5/4 b5/4'], ['hrp', 0.62, 'a: 0 2 3 4 5 4 3 2', { lo: 45 }], ['vc', 0.5, 'b: r-------', { lo: 40 }], ['cb', 0.42, 'b: r-------', { lo: 31 }], ['hn', 0.32, 'p:', { lo: 49, n: 2 }], ['cl', 0.34, 'p:', { lo: 57, n: 2 }]] },
    A2: { ch: 'A E/G# F#m D A/C# D E A', p: [
      ['vln+fl', 0.62, 'm: e5/2 a5/2 b5/2 c#6/2 | b5/4 g#5/2 e5/2 | a5/3 g#5/1 f#5/2 c#5/2 | d5/4 f#5/4 | e5/2 a5/2 b5/2 c#6/2 | d6/3 c#6/1 b5/2 a5/2 | g#5/3 a5/1 b5/4 | a5/6 -/2'], ['hrp', 0.62, 'a: 0 2 4 5 4 2 4 2', { lo: 45 }], ['hn', 0.42, 'p:', { lo: 49, n: 3 }], ['vc', 0.55, 'b: r---5---', { lo: 40 }], ['cb', 0.55, 'b: r-------', { lo: 31 }], ['glk', 0.32, 'a: 2...4...|3.......', { lo: 81 }], ['tim', 0.4, 'b: r.......', { lo: 40 }]] },
  } },
  win: { bpm: 112, beat: 4, bar: 16, form: 'A', once: true, sec: { A: { ch: 'F,G A A', p: [
    ['hn+vln:12+tb:-12', 0.72, 'm: a3/4 c4/4 b3/4 d4/4 | c#4/2 e4/2 a4/12 | -/16'], ['spi', 0.55, 'a: 0123012301230123|3...............|................', { lo: 60 }], ['hrp', 0.8, 'a: ................|0123456789......|................', { lo: 57 }], ['glk', 0.5, 'a: ................|....3...........|................', { lo: 81 }], ['tim', 0.9, 'b: r.r.r.r.rrrrrrrr|r---............|................', { lo: 40 }], ['cb+vc:12', 0.7, 'b: r-------r-------|r---------------|r-------........', { lo: 31 }], ['per', 0.8, 'd: y...............|c...............|................'], ['org', 0.36, 'p:', { lo: 57, n: 3 }]] } } },
  lose: { bpm: 66, beat: 2, bar: 8, form: 'A', once: true, sec: { A: { ch: 'Am F E Am', p: [
    ['sol', 0.76, 'm: e5/2 c5/2 b4/2 a4/2 | c5/4 a4/4 | b4/3 a4/1 g#4/4 | a4/8'], ['vc', 0.5, 'p:', { lo: 45, n: 2 }], ['cb', 0.55, 'b: r-------', { lo: 31 }], ['pno', 0.42, 'a: 0-2-4-2-|0-2-4-2-|0-2-4-2-|0-------', { lo: 45 }], ['per', 0.5, 'd: o.......|........|........|o.......']] } } },
};
