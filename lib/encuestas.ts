/**
 * Panel de Expertos del OEP (antes "Panel de Expertos OTEI").
 * Edición = una entrada de ENCUESTAS (texto editorial y agrupación de preguntas) + sus conteos en
 * lib/encuestas.generated.json, que escribe scripts/build-encuestas.mjs desde las respuestas crudas.
 * Para sumar una edición: agregarla en FUENTES del script, correrlo y agregar aquí su entrada.
 */
import datos from './encuestas.generated.json';

export type Escala = 'acuerdo' | 'aumento' | 'probabilidad' | 'calidad';
export interface Pregunta {
  id: string;
  texto: string;
  escala: Escala;
  /** Respuestas válidas (sin "N/A", "No aplica" ni vacías). */
  n: number;
  sinRespuesta: number;
  opciones: { label: string; n: number }[];
  /** % de acuerdo − % en desacuerdo; solo escala de acuerdo. */
  neto: number | null;
}
export interface Seccion { titulo: string; preguntas: string[] }
export interface Encuesta {
  slug: string;
  numero: string;
  periodo: string;
  titulo: string;
  descripcion: string;
  secciones: Seccion[];
}
export interface EncuestaConDatos extends Encuesta {
  respuestas: number;
  preguntas: Pregunta[];
}

const EDITORIAL: Encuesta[] = [
  {
    slug: '2026-t3', numero: 'Quinta', periodo: '2026-T3',
    titulo: 'LMAS, certeza de la RCA e indemnización por RCA anuladas',
    descripcion: 'Avance de la LMAS y la OASI, la etapa posterior a la RCA, el mecanismo de indemnización propuesto y las reformas en discusión.',
    secciones: [
      { titulo: 'LMAS, OASI y etapa posterior a la RCA', preguntas: ['q1', 'q2', 'q3'] },
      { titulo: 'Certeza de la RCA y judicialización', preguntas: ['q4', 'q8', 'q9'] },
      { titulo: 'Mecanismo de indemnización por RCA anuladas', preguntas: ['q6', 'q7'] },
      { titulo: 'Competitividad y reformas propuestas', preguntas: ['q5', 'q10', 'q11'] },
    ],
  },
  {
    slug: '2026-t2', numero: 'Cuarta', periodo: '2026-T2',
    titulo: 'Comité de Ministros, LMAS y certeza jurídica',
    descripcion: 'Exigencias regionales del SEA, suspensiones, sesiones del Comité de Ministros, el fallo Collahuasi y la reforma a la Ley 19.300.',
    secciones: [
      { titulo: 'Tramitación y tiempos', preguntas: ['q1', 'q3', 'q7', 'q8'] },
      { titulo: 'Certeza jurídica: Comité de Ministros y reclamaciones', preguntas: ['q2', 'q4', 'q9', 'q10'] },
      { titulo: 'Permisos sectoriales: LMAS y coordinación', preguntas: ['q5', 'q6'] },
      { titulo: 'Reforma a la Ley 19.300', preguntas: ['q11'] },
    ],
  },
  {
    slug: '2026-t1', numero: 'Tercera', periodo: '2026-T1',
    titulo: 'Clima de inversión, incertidumbre regulatoria y contexto político',
    descripcion: 'Clima de inversión, brecha entre anuncios y ejecución, riesgos regulatorios, polarización y metas administrativas de corto plazo.',
    secciones: [
      { titulo: 'Clima de inversión y macroeconomía', preguntas: ['q1', 'q3', 'q9'] },
      { titulo: 'Regulación, certeza y permisos', preguntas: ['q2', 'q4', 'q5', 'q8'] },
      { titulo: 'Contexto político e institucional', preguntas: ['q6', 'q7', 'q10', 'q11'] },
      { titulo: 'Medidas de corto plazo', preguntas: ['q12'] },
    ],
  },
  {
    slug: '2025-t4', numero: 'Segunda', periodo: '2025-T4',
    titulo: 'Exigencias, ICSARA, Comité de Ministros y permisos sectoriales',
    descripcion: 'Cambios del semestre en exigencias, aclaraciones, suspensiones, decisiones del Comité de Ministros y plataformas de tramitación.',
    secciones: [
      { titulo: 'Tramitación y tiempos', preguntas: ['q1', 'q2', 'q4', 'q10'] },
      { titulo: 'Certeza jurídica: Comité de Ministros y judicialización', preguntas: ['q3', 'q5'] },
      { titulo: 'Permisos sectoriales y operación', preguntas: ['q6', 'q7', 'q8'] },
      { titulo: 'Gestión institucional', preguntas: ['q9', 'q11'] },
    ],
  },
  {
    slug: '2025-t3', numero: 'Primera', periodo: '2025-T3',
    titulo: 'El SEIA en perspectiva',
    descripcion: 'Diagnóstico de base del sistema: diseño del SEIA, tiempos y costos, participación ciudadana, Comité de Ministros y capacidades del SEA.',
    secciones: [
      { titulo: 'Diseño del SEIA', preguntas: ['q1', 'q2', 'q5', 'q14'] },
      { titulo: 'Tiempos y costos', preguntas: ['q4', 'q7', 'q8', 'q9', 'q13'] },
      { titulo: 'Participación ciudadana y consulta indígena', preguntas: ['q10', 'q11', 'q12'] },
      { titulo: 'Comité de Ministros y judicialización', preguntas: ['q3', 'q15', 'q16'] },
      { titulo: 'Desempeño y capacidades del SEA', preguntas: ['q17', 'q18', 'q19', 'q20'] },
      { titulo: 'Reforma al SEIA', preguntas: ['q6'] },
    ],
  },
];

const DATOS = datos as Record<string, { respuestas: number; preguntas: Pregunta[] }>;

/** Falla el build si una edición no tiene datos o si sus secciones no cubren exactamente sus preguntas. */
const TODAS: EncuestaConDatos[] = EDITORIAL.map((e) => {
  const d = DATOS[e.slug];
  if (!d) throw new Error(`encuestas: sin datos para ${e.slug}; correr scripts/build-encuestas.mjs`);
  const enSecciones = e.secciones.flatMap((s) => s.preguntas).sort().join();
  const enDatos = d.preguntas.map((p) => p.id).sort().join();
  if (enSecciones !== enDatos) throw new Error(`encuestas ${e.slug}: secciones [${enSecciones}] ≠ preguntas [${enDatos}]`);
  return { ...e, ...d };
});

// ponytail: solo se publica la última edición; las anteriores quedan en EDITORIAL y se validan igual.
export const ENCUESTAS = TODAS.slice(0, 1);
export const LATEST_ENCUESTA = ENCUESTAS[0];
export const encuestaBySlug = (slug: string) => ENCUESTAS.find((e) => e.slug === slug);
