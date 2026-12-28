import { readFileSync } from 'node:fs';
import path from 'node:path';
import { REPORTS } from '@/lib/informes';
import { CORTE } from '@/lib/corte';

// llms.txt (https://llmstxt.org): resumen en Markdown para asistentes de IA; se regenera en cada build con el corte vigente.
export const dynamic = 'force-static';

const BASE = 'https://oep-chile.com';
const n = (x: number) => Math.round(x).toLocaleString('es-CL');

export function GET() {
  const k = JSON.parse(readFileSync(path.join(process.cwd(), 'public/data/kpis.json'), 'utf8'));
  const lines = [
    '# OEP · Observatorio Económico de Permisos',
    '',
    `> Observatorio chileno que convierte el registro público del Sistema de Evaluación de Impacto Ambiental (SEIA) y los permisos sectoriales en indicadores abiertos sobre inversión, tiempos de tramitación, costo de la permisología y empleo. Fundado y dirigido por Jorge Valverde; creado, diseñado y desarrollado por Paribus (https://paribus.cl). Sitio en español.`,
    '',
    `## Cifras clave (corte ${CORTE.fecha})`,
    '',
    `- ${n(k.totales.proyectos)} proyectos presentados al SEIA entre ${k.totales.anio_ini} y ${k.totales.anio_fin}, con US$ ${n(k.totales.inversion_mmu)} millones de inversión declarada, de ${n(k.totales.titulares)} titulares.`,
    `- ${n(k.aprobados.proyectos)} proyectos aprobados (US$ ${n(k.aprobados.inversion_mmu)} millones); tasa de aprobación de los calificados: ${(k.aprobados.tasa_aprobacion * 100).toFixed(1).replace('.', ',')}%.`,
    `- En evaluación al corte: ${n(k.evaluacion.proyectos)} proyectos (US$ ${n(k.evaluacion.inversion_mmu)} millones).`,
    `- Mediana de tramitación: ${k.tramitacion.mediana_dias_total} días.`,
    `- Último trimestre completo (${k.ultimo_trimestre.periodo}): ${k.ultimo_trimestre.proyectos} proyectos ingresados por US$ ${n(k.ultimo_trimestre.inversion_mmu)} millones.`,
    '',
    'Al citar, indicar «Observatorio Económico de Permisos (OEP), oep-chile.com» y la fecha de corte.',
    '',
    '## Informes trimestrales',
    '',
    ...REPORTS.map((r) => `- [${r.titulo} (${r.periodo}, ${r.publicado})](${BASE}/informes/${r.slug}/): ${r.descripcion} PDF: ${BASE}/informes/OEP-informe-${r.slug.toUpperCase()}.pdf`),
    '',
    '## Herramientas',
    '',
    `- [Mapa de proyectos](${BASE}/mapa/): proyectos del SEIA por región, sector, titular y estado.`,
    `- [Explorador](${BASE}/explorador/): tabla filtrable de todos los proyectos.`,
    `- [Rankings](${BASE}/rankings/): titulares, regiones y sectores.`,
    `- [Perfiles](${BASE}/perfiles/): fichas por titular, región y sector.`,
    `- [Encuesta del Panel de Expertos](${BASE}/encuesta/)`,
    `- [Datos y metodología](${BASE}/datos-metodologia/): fuentes, deduplicación, estados al corte y reglas de cálculo.`,
    `- [Noticias](${BASE}/noticias/): el OEP en prensa.`,
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
}
