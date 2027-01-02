export interface Inp { l: boolean; r: boolean; u: boolean; d: boolean; jump: boolean; jumpH: boolean; atk: boolean; dash: boolean; sp: boolean; heal: boolean }
export const noInput = (): Inp => ({ l: false, r: false, u: false, d: false, jump: false, jumpH: false, atk: false, dash: false, sp: false, heal: false });

export type Act = 'l' | 'r' | 'u' | 'd' | 'jump' | 'atk' | 'dash' | 'sp' | 'heal' | 'ok' | 'back' | 'pause' | 'mute' | 'map';
const KEYS: Record<string, Act[]> = {
  ArrowLeft: ['l'], KeyA: ['l'], ArrowRight: ['r'], KeyD: ['r'], ArrowUp: ['u'], KeyW: ['u'], ArrowDown: ['d'], KeyS: ['d'],
  KeyZ: ['jump', 'ok'], Space: ['jump', 'ok'], KeyK: ['jump', 'ok'], KeyX: ['atk', 'back'], KeyJ: ['atk'],
  KeyC: ['dash'], ShiftLeft: ['dash'], ShiftRight: ['dash'], KeyL: ['dash'], KeyV: ['sp'], KeyI: ['sp'], KeyF: ['heal'], KeyU: ['heal'],
  Enter: ['ok'], Escape: ['pause', 'back'], KeyP: ['pause'], KeyM: ['mute'], Delete: ['r'], Tab: ['map'], KeyQ: ['map'],
};
const PAD: Record<number, Act[]> = { 0: ['jump', 'ok'], 1: ['heal', 'back'], 2: ['atk'], 3: ['sp'], 4: ['sp'], 5: ['dash'], 7: ['dash'], 8: ['map'], 9: ['pause'], 12: ['u'], 13: ['d'], 14: ['l'], 15: ['r'] };

const key = new Set<string>();
let pad = new Set<Act>();
const pressed = new Set<Act>();
export let device: 'key' | 'pad' | 'touch' = globalThis.matchMedia?.('(pointer: coarse) and (hover: none)').matches ? 'touch' : 'key';
let onAny = () => {};
export const onFirstInput = (f: () => void) => { onAny = f; };

/** La ventana de archivos maneja sus propias teclas y toques. */
const ventana = (_: Event) => !!document.querySelector('dialog[open]');
export function initInput(el: HTMLElement) {
  addEventListener('keydown', e => {
    const a = KEYS[e.code]; if (ventana(e) || !a || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault(); onAny(); device = 'key';
    if (!e.repeat) { key.add(e.code); a.forEach(v => pressed.add(v)); }
  });
  addEventListener('keyup', e => key.delete(e.code));
  addEventListener('blur', () => { key.clear(); blurred = true; });
  // Dedos y mouse: si no cae en un control, al soltar cuenta como un toque en la pantalla del juego
  const taps = new Map<number, [number, number]>();
  addEventListener('pointerdown', e => { if (ventana(e)) return; if (e.pointerType !== 'mouse') device = 'touch'; el.focus(); onAny(); if (e.button === 0 && !pads?.start(e.pointerId, e.clientX, e.clientY)) taps.set(e.pointerId, [e.clientX, e.clientY]); });
  addEventListener('pointermove', e => pads?.move(e.pointerId, e.clientX, e.clientY));
  const up = (e: PointerEvent) => {
    onAny(); const p = taps.get(e.pointerId); taps.delete(e.pointerId); if (pads?.end(e.pointerId) || !p || e.type === 'pointercancel') return;
    const r = el.getBoundingClientRect(); if (Math.hypot(e.clientX - p[0], e.clientY - p[1]) < 24) touchAt = { x: ((e.clientX - r.left) / r.width) * 384, y: ((e.clientY - r.top) / r.height) * 216 };
  };
  addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('touchend', () => onAny()); // iOS y Android solo habilitan el audio al levantar el dedo
  addEventListener('touchstart', e => { if (e.cancelable && !ventana(e)) e.preventDefault(); }, { passive: false }); addEventListener('contextmenu', e => { if (device === 'touch' && !ventana(e)) e.preventDefault(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { key.clear(); pads?.release(); blurred = true; } });
}
interface Pads { start(id: number, x: number, y: number): boolean; move(id: number, x: number, y: number): void; end(id: number): boolean; release(): void }
let pads: Pads | null = null; export const usePads = (p: Pads) => { pads = p; };
const btn = new Map<string, Act[]>(); let dir: Act[] = [];
export function button(k: string, a: Act[] | null) { if (a) { btn.set(k, a); a.forEach(v => pressed.add(v)); } else btn.delete(k); }
export function direct(a: Act[]) { for (const v of a) if (!dir.includes(v)) pressed.add(v); dir = a; }
let touchAt: { x: number; y: number } | null = null;
/** ¿Tocaron este rectángulo? Consume el toque. */
export function tapped(x: number, y: number, w: number, h: number) { const p = touchAt; if (!p || p.x < x || p.x > x + w || p.y < y || p.y > y + h) return false; touchAt = null; return true; }
export const dropTap = () => { touchAt = null; };
export const press = (a: Act) => { pressed.add(a); };
let blurred = false;
export const tookBlur = () => { const b = blurred; blurred = false; return b; };
export function pollPad() {
  const now = new Set<Act>();
  for (const p of navigator.getGamepads?.() ?? []) {
    if (!p) continue;
    p.buttons.forEach((b, i) => { if (b.pressed) PAD[i]?.forEach(a => now.add(a)); });
    const [x = 0, y = 0] = p.axes;
    if (x < -0.4) now.add('l'); if (x > 0.4) now.add('r'); if (y < -0.5) now.add('u'); if (y > 0.5) now.add('d');
  }
  for (const a of now) if (!pad.has(a)) { pressed.add(a); device = 'pad'; onAny(); }
  pad = now;
}
export const held = (a: Act) => { if (pad.has(a) || dir.includes(a)) return true; for (const v of btn.values()) if (v.includes(a)) return true; for (const c of key) if (KEYS[c].includes(a)) return true; return false; };
/** Consume una pulsación. */
export const hit = (a: Act) => pressed.delete(a);
export const flush = () => pressed.clear();
export const gameInput = (): Inp => ({ l: held('l'), r: held('r'), u: held('u'), d: held('d'), jump: hit('jump'), jumpH: held('jump'), atk: hit('atk'), dash: hit('dash'), sp: hit('sp'), heal: held('heal') });
