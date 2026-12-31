/**
 * Corte de datos del sitio: lo genera scripts/build-data.mjs con la base mensual (lib/corte.generated.json).
 * `periodo` es el último trimestre COMPLETO; `fecha` es el corte de la base. Los informes siguen su propio trimestre.
 */
import corte from './corte.generated.json';
export const CORTE = corte as { periodo: string; rango: string; anioFin: number; fecha: string; expedientes: string; inversionBn: string };

/** '2026-T3' → '2026-T2' (y '2026-T1' → '2025-T4'). */
export function periodoPrevio(periodo: string): string {
  const [a, t] = periodo.split('-T').map(Number);
  return t === 1 ? `${a - 1}-T4` : `${a}-T${t - 1}`;
}
