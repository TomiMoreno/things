// Cada cuadro ocupa 384 × 216. La narración tapa las bandas superior e inferior.
import { casa, amanece, camion, nueva } from './panels/street';
import { deseo, reloj, ojos, puerta, cajas, valija, gatito } from './panels/hall';
import { cama, costura, despierta, dormido, espejo, lista, migas, noche } from './panels/room';
import type { Panel } from './panels/paint';
export type { Panel } from './panels/paint';
export const PANEL: Record<string, Panel> = { casa, amanece, camion, deseo, reloj, ojos, puerta, cajas, valija, gatito, nueva, cama, costura, despierta, dormido, espejo, lista, migas, noche };
