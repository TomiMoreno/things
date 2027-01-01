export interface Inp { l: boolean; r: boolean; u: boolean; d: boolean; jump: boolean; jumpH: boolean; atk: boolean; dash: boolean; sp: boolean; heal: boolean }
export const noInput = (): Inp => ({ l: false, r: false, u: false, d: false, jump: false, jumpH: false, atk: false, dash: false, sp: false, heal: false });

type Act = 'l' | 'r' | 'u' | 'd' | 'jump' | 'atk' | 'dash' | 'sp' | 'heal' | 'ok' | 'back' | 'pause' | 'mute';
const KEYS: Record<string, Act[]> = {
  ArrowLeft: ['l'], KeyA: ['l'], ArrowRight: ['r'], KeyD: ['r'], ArrowUp: ['u'], KeyW: ['u'], ArrowDown: ['d'], KeyS: ['d'],
  KeyZ: ['jump', 'ok'], Space: ['jump', 'ok'], KeyK: ['jump', 'ok'], KeyX: ['atk', 'back'], KeyJ: ['atk'],
  KeyC: ['dash'], ShiftLeft: ['dash'], ShiftRight: ['dash'], KeyL: ['dash'], KeyV: ['sp'], KeyI: ['sp'], KeyF: ['heal'], KeyU: ['heal'],
  Enter: ['ok'], Escape: ['pause', 'back'], KeyP: ['pause'], KeyM: ['mute'],
};
const PAD: Record<number, Act[]> = { 0: ['jump', 'ok'], 1: ['heal', 'back'], 2: ['atk'], 3: ['sp'], 4: ['sp'], 5: ['dash'], 7: ['dash'], 9: ['pause'], 12: ['u'], 13: ['d'], 14: ['l'], 15: ['r'] };

const key = new Set<string>();
let pad = new Set<Act>();
const pressed = new Set<Act>();
export let usingPad = false;
let onAny = () => {};
export const onFirstInput = (f: () => void) => { onAny = f; };

export function initInput(el: HTMLElement) {
  addEventListener('keydown', e => {
    const a = KEYS[e.code]; if (!a || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault(); onAny(); usingPad = false;
    if (!e.repeat) { key.add(e.code); a.forEach(v => pressed.add(v)); }
  });
  addEventListener('keyup', e => key.delete(e.code));
  addEventListener('blur', () => { key.clear(); blurred = true; });
  el.addEventListener('pointerdown', () => { el.focus(); onAny(); pressed.add('ok'); });
}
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
  for (const a of now) if (!pad.has(a)) { pressed.add(a); usingPad = true; onAny(); }
  pad = now;
}
export const held = (a: Act) => { if (pad.has(a)) return true; for (const c of key) if (KEYS[c].includes(a)) return true; return false; };
/** Consume una pulsación. */
export const hit = (a: Act) => pressed.delete(a);
export const flush = () => pressed.clear();
export const gameInput = (): Inp => ({ l: held('l'), r: held('r'), u: held('u'), d: held('d'), jump: hit('jump'), jumpH: held('jump'), atk: hit('atk'), dash: hit('dash'), sp: hit('sp'), heal: held('heal') });
