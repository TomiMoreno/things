// Partidas en un archivo: descargar, copiar como código, y cargar en otro navegador o dispositivo.
// Es una ventana HTML por encima del juego, así funcionan el selector de archivos, pegar y el teclado del celu.
import { clock } from './adv/adv';
import { ROOM } from './adv/rooms';
import { PATCH, fresh, load, percent, store as guardar, type Save } from './adv/state';
import { snd } from './audio';
import { BOSSES } from './bosses';

/** Progreso de Solo jefes. */
export interface Jefes { done: string[]; best: Record<string, number>; rush: number }
export interface Archivo { juego: 'El Ratoncito'; formato: number; fecha: string; partida: Save | null; jefes: Jefes }
const FORMATO = 1, MAXIMO = 2e6, AB = ['atk', 'dash', 'cling', 'hook', 'dj', 'slam', 'brasa'];

// ---------- Leer sin confiar: un archivo puede venir cortado, editado o ser de otra cosa ----------
type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => v && typeof v === 'object' && !Array.isArray(v) ? v as Obj : {}, num = (v: unknown, a: number, b: number, d = 0) => typeof v === 'number' && Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d, ent = (v: unknown, a: number, b: number, d = 0) => Math.round(num(v, a, b, d));
const lista = (v: unknown, ok: (s: string) => boolean) => [...new Set((Array.isArray(v) ? v : []).filter((s): s is string => typeof s === 'string' && ok(s)))];
function leerPartida(v: unknown): Save | null {
  const o = obj(v), s = fresh(); if (typeof o.room !== 'string' || !Array.isArray(o.ab) || typeof o.fl !== 'object') return null;
  if (Object.hasOwn(ROOM, o.room) && !ROOM[o.room].boss) { s.room = o.room; s.x = num(o.x, 0, 1e4); s.y = num(o.y, 0, 1e4); }
  s.ab = lista(o.ab, k => AB.includes(k)) as Save['ab']; s.fl = Object.fromEntries(Object.entries(obj(o.fl)).filter(([k, q]) => k.length < 80 && typeof q === 'number' && Number.isFinite(q)).slice(0, 5000)) as Save['fl'];
  s.btn = ent(o.btn, 0, 99999); s.hpUp = ent(o.hpUp, 0, 10); s.cheese = ent(o.cheese, 0, 2); s.iron = ent(o.iron, 0, 99); s.edge = ent(o.edge, 0, 3); s.lost = ent(o.lost, 0, 10); s.slots = ent(o.slots, 3, 12, 3); s.time = ent(o.time, 0, 1e9); s.deaths = ent(o.deaths, 0, 1e6);
  s.patch = lista(o.patch, k => Object.hasOwn(PATCH, k)); let c = 0; s.worn = lista(o.worn, k => s.patch.includes(k)).filter(k => (c += PATCH[k].cost) <= s.slots); s.seen = lista(o.seen, k => Object.hasOwn(ROOM, k));
  const b = obj(o.bag); if (typeof b.room === 'string' && Object.hasOwn(ROOM, b.room)) s.bag = { room: b.room, x: num(b.x, 0, 1e4), y: num(b.y, 0, 1e4), n: ent(b.n, 0, 99999) }; return s;
}
function leerJefes(v: unknown): Jefes { const o = obj(v), ok = (k: string) => BOSSES.some(b => b.id === k); return { done: lista(o.done, ok), best: Object.fromEntries(Object.entries(obj(o.best)).filter(([k, q]) => ok(k) && num(q, 0, 1e9) > 0)) as Record<string, number>, rush: ent(o.rush, 0, 1e9) }; }
/** Entiende el contenido de un archivo o un código pegado. Tira un Error con el motivo para mostrar. */
export function leer(txt: string): Archivo {
  let s = txt.replace(/^\uFEFF/, '').trim(); if (!s) throw new Error('Está vacío.'); if (s.length > MAXIMO) throw new Error('Es demasiado grande para ser una partida.');
  if (s[0] !== '{') try { s = new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(s.replace(/\s+/g, '')), c => c.charCodeAt(0))); } catch { throw new Error('Eso no es una partida, o el código está incompleto.'); }
  let o: Obj; try { o = obj(JSON.parse(s)); } catch { throw new Error('La partida está incompleta o dañada.'); }
  if (o.juego !== 'El Ratoncito') throw new Error('Ese archivo no es una partida de El Ratoncito.'); if (num(o.formato, 0, 1e6) > FORMATO) throw new Error('Es de una versión más nueva del juego. Recargá la página y probá de nuevo.');
  const partida = o.partida ? leerPartida(o.partida) : null; if (o.partida && !partida) throw new Error('La partida está incompleta o dañada.'); const jefes = leerJefes(o.jefes); if (!partida && !jefes.done.length) throw new Error('Ese archivo no tiene ningún progreso.');
  return { juego: 'El Ratoncito', formato: FORMATO, fecha: typeof o.fecha === 'string' ? o.fecha.slice(0, 10) : '', partida, jefes };
}
export const codigo = (a: Archivo) => { let b = ''; for (const c of new TextEncoder().encode(JSON.stringify(a))) b += String.fromCharCode(c); return btoa(b); };
/** Suma el progreso de Solo jefes sin perder lo que ya había acá. */
export function sumar(a: Jefes, b: Jefes) { a.done = [...new Set([...a.done, ...b.done])]; for (const k in b.best) a.best[k] = Math.min(a.best[k] || Infinity, b.best[k]); if (b.rush) a.rush = a.rush ? Math.min(a.rush, b.rush) : b.rush; }

// ---------- La ventana ----------
interface Claude { use(k: string): Promise<{ save(o: { filename: string; data: Blob }): Promise<unknown> } | null> }
const claude = (window as unknown as { claude?: Claude }).claude, marco = (() => { try { return self !== top; } catch { return true; } })();
let d: HTMLDialogElement | null = null, baja: ((n: string, b: Blob) => Promise<unknown>) | null = marco ? null : async (n, b) => { const a = document.createElement('a'), u = URL.createObjectURL(b); a.href = u; a.download = n; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 3e4); };
export const abierto = () => !!d?.open;
const el = <K extends keyof HTMLElementTagNameMap>(k: K, txt = '', cls = '') => { const e = document.createElement(k); e.textContent = txt; e.className = cls; return e; };
const boton = (txt: string, f: () => void, cls = '') => { const b = el('button', txt, cls); b.type = 'button'; b.onclick = f; return b; };
const resumen = (s: Save) => `${percent(s)}% · ${clock(s.time)} h`;
interface Pedido { jefes: Jefes; /** Guarda el progreso de Solo jefes. */ guardaJefes(): void; /** Solo exportar esta partida (desde la pausa). */ solo?: number; cerrar(): void }

export function abrir(q: Pedido) {
  d?.remove(); const w = d = el('dialog'); w.id = 'archivo'; w.setAttribute('aria-labelledby', 'archivo-t'); const h = el('h2', q.solo === undefined ? 'Guardar o cargar archivo' : 'Guardar archivo'); h.id = 'archivo-t'; const cuerpo = el('div'), av = el('p', '', 'aviso'); av.setAttribute('role', 'status');
  const aviso = (s: string, mal = false) => { av.textContent = s; av.classList.toggle('mal', mal); if (s) { snd(mal ? 'no' : 'item'); av.scrollIntoView({ block: 'nearest' }); } };
  const bajar = async (n: string, a: Archivo) => { try { await baja!(n + '.json', new Blob([JSON.stringify(a)], { type: 'application/json' })); aviso(`Listo: buscá ${n}.json en tus descargas.`); } catch { aviso('No se pudo descargar. Probá con Copiar código.', true); } };
  const copiar = async (a: Archivo, tras: HTMLElement) => { const c = codigo(a); w.querySelector('textarea.sale')?.remove(); try { await navigator.clipboard.writeText(c); aviso('Código copiado. Pegalo en un mensaje o una nota y cargalo donde quieras seguir.'); } catch { const t = el('textarea', '', 'sale'); t.readOnly = true; t.value = c; t.setAttribute('aria-label', 'Código de la partida'); tras.after(t); t.focus(); t.select(); aviso('Copiá todo el texto del cuadro.'); } };
  const sale = (partida: Save | null): Archivo => { const f = new Date(); return { juego: 'El Ratoncito', formato: FORMATO, fecha: `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`, partida, jefes: { done: q.jefes.done, best: q.jefes.best, rush: q.jefes.rush } }; };
  const fila = (t: string, det: string, n: string, s: Save | null) => { const r = el('div', '', 'fila'), x = el('div'); x.append(el('strong', t), el('span', det)); r.append(x); if (baja) r.append(boton('Descargar', () => void bajar(n, sale(s)), 'oro')); r.append(boton('Copiar código', () => void copiar(sale(s), r))); return r; };
  const menu = () => {
    const L = [0, 1, 2].map(i => load(i)), sec: HTMLElement[] = []; cuerpo.replaceChildren();
    L.forEach((s, i) => { if (s && (q.solo === undefined || q.solo === i)) sec.push(fila(`Partida ${i + 1}`, resumen(s), `el-ratoncito-partida-${i + 1}-${percent(s)}`, s)); });
    if (q.solo === undefined && q.jefes.done.length) sec.push(fila('Solo jefes', `${q.jefes.done.length} de ${BOSSES.length} vencidos`, 'el-ratoncito-solo-jefes', null));
    if (q.solo === undefined) cuerpo.append(el('h3', 'Guardar')); cuerpo.append(...(sec.length ? sec : [el('p', 'Todavía no hay ninguna partida para guardar.')])); if (sec.length) cuerpo.append(el('p', 'Cada archivo de partida lleva también tu progreso de Solo jefes.' + (q.solo === undefined ? '' : ' Al cargarlo, seguís desde la última cama.'), 'chico'));
    if (q.solo !== undefined) return;
    const inp = el('input'); inp.type = 'file'; inp.accept = '.json,application/json,text/plain'; inp.hidden = true; inp.onchange = async () => { const a = inp.files?.[0]; inp.value = ''; if (!a) return; if (a.size > MAXIMO) { aviso('Es demasiado grande para ser una partida.', true); return; } try { recibe(await a.text()); } catch { aviso('No se pudo leer el archivo.', true); } };
    const t = el('textarea'); t.placeholder = 'O pegá acá el código'; t.setAttribute('aria-label', 'Código de la partida a cargar'); t.spellcheck = false; const usar = boton('Cargar código', () => recibe(t.value)); usar.disabled = true; t.oninput = () => { usar.disabled = !t.value.trim(); };
    const r = el('div', '', 'pegar'); r.append(t, usar); cuerpo.append(el('h3', 'Cargar'), inp, boton('Elegir archivo', () => inp.click(), 'oro'), r);
  };
  const recibe = (txt: string) => { let a: Archivo; try { a = leer(txt); } catch (e) { aviso((e as Error).message, true); return; } aviso(''); if (!a.partida) { sumar(q.jefes, a.jefes); q.guardaJefes(); menu(); aviso('Cargado: tu progreso de Solo jefes está al día.'); return; } destino(a, a.partida); };
  const destino = (a: Archivo, s: Save) => {
    cuerpo.replaceChildren(el('p', `Partida al ${percent(s)}%, con ${clock(s.time)} h de juego${/^\d{4}-\d\d-\d\d$/.test(a.fecha) ? `, guardada el ${a.fecha.split('-').reverse().join('/')}` : ''}.`), el('h3', '¿En qué lugar la ponés?')); let seguro = -1; const B: HTMLButtonElement[] = [];
    const nombre = (i: number) => { const o = load(i); return `Partida ${i + 1}: ${o ? `reemplaza la de ${resumen(o)}` : 'vacía'}`; };
    for (let i = 0; i < 3; i++) { const b = boton(nombre(i), () => { if (load(i) && seguro !== i) { seguro = i; B.forEach((x, k) => { x.textContent = k === i ? `¿Borrar la que está en Partida ${i + 1}? Tocá otra vez` : nombre(k); x.classList.toggle('rojo', k === i); }); snd('no'); return; }
      guardar(i, s); if (JSON.stringify(load(i)) !== JSON.stringify(s)) { aviso('Este navegador no deja guardar partidas (¿ventana privada?).', true); return; } sumar(q.jefes, a.jefes); q.guardaJefes(); menu(); aviso(`Listo: está en Partida ${i + 1}. Entrá a Historia para seguir.`); w.querySelector<HTMLElement>('.cerrar')?.focus(); }, 'ancho'); B.push(b); cuerpo.append(b); }
    cuerpo.append(boton('Cancelar', () => { aviso(''); menu(); })); (B.find((_, i) => !load(i)) ?? B[0]).focus();
  };
  menu(); w.append(h, cuerpo, av, boton('Volver al juego', () => w.close(), 'cerrar')); w.onclose = () => { w.remove(); q.cerrar(); }; document.body.append(w); w.showModal();
  if (marco && !baja) void claude?.use('downloads').then(x => { if (!x) return; baja = (n, b) => x.save({ filename: n, data: b }); if (w.open && w.querySelector('.fila') && !w.querySelector('.fila .oro')) menu(); }, () => { /* queda el código */ });
}
/** Con joystick: arriba y abajo recorren los botones. */
export function mando(a: 'u' | 'd' | 'ok' | 'back') {
  if (!d?.open) return; if (a === 'back') { d.close(); return; } const B = [...d.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')], i = B.indexOf(document.activeElement as HTMLButtonElement);
  if (a === 'ok') B[i]?.click(); else { B[(i + (a === 'd' ? 1 : B.length - 1) + (i < 0 && a === 'u' ? 1 : 0)) % B.length]?.focus(); snd('move'); }
}
