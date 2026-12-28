// Utilidades compartidas: números, azar, formato.
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const irnd = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
// Azar determinista (para dibujar siempre lo mismo)
function seeded(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const SUFFIX = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc', 'UDc', 'DDc', 'TDc', 'QaDc', 'QiDc', 'SxDc', 'SpDc', 'OcDc', 'NoDc', 'Vg', 'UVg', 'DVg', 'TVg', 'QaVg', 'QiVg', 'SxVg', 'SpVg', 'OcVg', 'NoVg', 'Tg'];
function fmt(n, dec) {
  if (!isFinite(n)) return '∞';
  if (n < 0) return '-' + fmt(-n, dec);
  if (n < 999.5) {
    const d = dec !== undefined ? dec : (n < 10 && n % 1 > 0.004 ? 2 : n < 100 && n % 1 > 0.04 ? 1 : 0);
    return n.toFixed(d).replace('.', ',');
  }
  let e = Math.floor(Math.log10(n) / 3 + 1e-9), v = n / Math.pow(10, e * 3);
  if (v >= 999.5) { v /= 1000; e++; }
  if (Game && Game.S && Game.S.set.sci || e >= SUFFIX.length) {
    const x = Math.floor(Math.log10(n) + 1e-9); return (n / Math.pow(10, x)).toFixed(2).replace('.', ',') + 'e' + x;
  }
  return v.toFixed(v < 9.995 ? 2 : v < 99.95 ? 1 : 0).replace('.', ',') + SUFFIX[e];
}
const money = (n, d) => '$' + fmt(n, d);
function fmtTime(s) {
  s = Math.max(0, Math.round(s));
  if (s < 60) return s + 's';
  if (s < 3600) return Math.floor(s / 60) + 'm ' + (s % 60) + 's';
  if (s < 86400) return Math.floor(s / 3600) + 'h ' + Math.floor(s % 3600 / 60) + 'm';
  return Math.floor(s / 86400) + 'd ' + Math.floor(s % 86400 / 3600) + 'h';
}
