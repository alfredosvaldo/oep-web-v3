#!/usr/bin/env node
/**
 * OEP — Panel de Expertos: respuestas crudas (Google Forms) → conteos agregados.
 * Lee ../Panel de expertos/<edición>/<archivo> (fuera del repo: trae correos) y escribe SOLO conteos por pregunta:
 *   lib/encuestas.generated.json  (lo usa el sitio)
 *   public/data/encuestas/<slug>.csv  (descarga: pregunta,respuesta,n)
 * Nunca sale una fila individual, un correo ni una marca de tiempo. Texto libre ("Otra") se cuenta, no se publica.
 * Edición nueva = una línea en FUENTES + su entrada editorial en lib/encuestas.ts.
 */
import pkg from 'xlsx';
import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { read, utils } = pkg;
const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const PANEL = process.env.OEP_PANEL || path.resolve(ROOT, '../Panel de expertos');
const OUT_JSON = path.join(ROOT, 'lib/encuestas.generated.json');
const OUT_CSV = path.join(ROOT, 'public/data/encuestas');

const FUENTES = [
  { slug: '2025-t3', archivo: 'Primera encuesta - El SEIA en Perspectiva/OTEI Q3 (respuestas).xlsx' },
  { slug: '2025-t4', archivo: 'Segunda Encuesta /OTEI Q4.xlsx' },
  { slug: '2026-t1', archivo: 'Tercera encuesta/OTEI Q1-26 (respuestas).xlsx' },
  { slug: '2026-t2', archivo: 'Cuarta Encuesta /OTEI Q2-26 (respuestas).xlsx' },
  { slug: '2026-t3', archivo: 'Quinta Encuesta/OEP Q3-26 (respuestas).csv' },
];

/** Escalas cerradas, en orden de lectura. `acuerdo` es la única con acuerdo neto. */
export const ESCALAS = {
  acuerdo: ['Totalmente en desacuerdo', 'En desacuerdo', 'Ni de acuerdo ni en desacuerdo', 'De acuerdo', 'Totalmente de acuerdo'],
  aumento: ['0%', '10-30%', '40-60%', '70-90%', '100% o más'],
  probabilidad: ['Baja', 'Moderada', 'Alta', 'Muy alta'],
  calidad: ['Mala', 'Regular', 'Buena', 'Muy buena'],
};
const SIN_RESPUESTA = new Set(['', 'N/A', 'NA', 'No aplica']);

const squish = (s) => String(s).replace(/\s+/g, ' ').trim();

/** Una pregunta: conteos por opción de su escala, "Otra" para texto libre, y acuerdo neto si corresponde. */
export function agregar(id, texto, valores) {
  const resp = valores.map(squish).filter((v) => !SIN_RESPUESTA.has(v));
  const [escala, opciones] = Object.entries(ESCALAS)
    .map(([k, ops]) => [k, ops, resp.filter((v) => ops.includes(v)).length])
    .sort((a, b) => b[2] - a[2])[0];
  if (!resp.some((v) => opciones.includes(v))) throw new Error(`${id}: ninguna respuesta calza con una escala conocida: ${[...new Set(resp)]}`);
  const conteo = opciones.map((label) => ({ label, n: resp.filter((v) => v === label).length }));
  const otras = resp.filter((v) => !opciones.includes(v));
  if (otras.length) {
    console.warn(`  ${id}: ${otras.length} respuesta(s) fuera de la escala "${escala}" → "Otra"`);
    conteo.push({ label: 'Otra', n: otras.length });
  }
  const n = resp.length;
  const c = Object.fromEntries(conteo.map((o) => [o.label, o.n]));
  // Acuerdo neto = % de acuerdo − % en desacuerdo, sobre respuestas de la escala ("Otra" no cuenta), como en encuesta.R.
  const neto = escala === 'acuerdo'
    ? Math.round((100 * ((c['De acuerdo'] + c['Totalmente de acuerdo']) - (c['En desacuerdo'] + c['Totalmente en desacuerdo']))) / (n - otras.length))
    : null;
  return { id, texto, escala, n, sinRespuesta: valores.length - n, opciones: conteo, neto };
}

function leer(archivo) {
  const ruta = path.join(PANEL, archivo);
  if (!existsSync(ruta)) throw new Error(`No existe ${ruta}`);
  // CSV como texto UTF-8 (xlsx leería los acentos como latin-1); xlsx desde el archivo, primera hoja (respuestas del formulario).
  const wb = ruta.endsWith('.csv') ? read(readFileSync(ruta, 'utf8'), { type: 'string', raw: true }) : read(readFileSync(ruta));
  const filas = utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: '', raw: false });
  const [cab, ...datos] = filas;
  const respuestas = datos.filter((f) => f.some((v) => squish(v)));
  // Solo columnas numeradas "1) …": fuera marca temporal, correo, sexo, sector y cualquier otra columna de control.
  const preguntas = cab
    .map((h, i) => ({ m: squish(h).match(/^(\d+)\)\s*(.+)$/), i }))
    .filter((x) => x.m)
    .map(({ m, i }) => agregar(`q${m[1]}`, m[2], respuestas.map((f) => f[i] ?? '')));
  return { respuestas: respuestas.length, preguntas };
}

const csv = (s) => (/[",\n]/.test(s) ? `"${String(s).replace(/"/g, '""')}"` : String(s));

async function main() {
  await mkdir(OUT_CSV, { recursive: true });
  const salida = {};
  for (const { slug, archivo } of FUENTES) {
    console.log(`${slug} ← ${archivo}`);
    const { respuestas, preguntas } = leer(archivo);
    if (!preguntas.length) throw new Error(`${slug}: sin columnas de preguntas "1) …"`);
    salida[slug] = { respuestas, preguntas };
    const lineas = ['pregunta,texto,respuesta,n'];
    for (const p of preguntas) for (const o of p.opciones) lineas.push([p.id, p.texto, o.label, o.n].map(csv).join(','));
    await writeFile(path.join(OUT_CSV, `${slug}.csv`), lineas.join('\n') + '\n');
    console.log(`  ${respuestas} respuestas, ${preguntas.length} preguntas`);
  }
  await writeFile(OUT_JSON, JSON.stringify(salida, null, 1) + '\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(`build-encuestas: ${e.message}`);
    process.exit(1);
  });
}
