import { readdir } from 'node:fs/promises';
import path from 'node:path';
import type { MetadataRoute } from 'next';
import { LATEST_REPORT, REPORTS } from '@/lib/informes';
import { ENCUESTAS } from '@/lib/encuestas';
import { CORTE } from '@/lib/corte';

const BASE = 'https://oep-chile.com';
// Datos: cambian con cada corte mensual (CORTE.fecha = 'dd.mm.aaaa').
const LAST_MODIFIED = new Date(CORTE.fecha.split('.').reverse().join('-'));
const NEWS_LAST_MODIFIED = new Date('2026-12-29'); // actualizar al sumar una noticia
const REPORT_LAST_MODIFIED = new Date('2026-11-02');

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = ['', '/explorador', '/mapa', '/perfiles', '/rankings', '/informes', '/datos-metodologia'].map(
    (p) => ({ url: `${BASE}${p}/`, lastModified: p === '' || p === '/informes' ? REPORT_LAST_MODIFIED : LAST_MODIFIED, changeFrequency: 'weekly' as const, priority: p === '' ? 1 : 0.8 }),
  );
  const newsRoute = {
    url: `${BASE}/noticias/`,
    lastModified: NEWS_LAST_MODIFIED,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  };

  const files = await readdir(path.join(process.cwd(), 'public/data/profiles'));
  const profiles = files
    .filter((f) => f.endsWith('.json'))
    .map((f) => ({
      url: `${BASE}/perfiles/${f.replace(/\.json$/, '')}/`,
      lastModified: LAST_MODIFIED,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    }));

  const reports = REPORTS.map((r) => ({
    url: `${BASE}/informes/${r.slug}/`,
    lastModified: r.slug === LATEST_REPORT.slug ? REPORT_LAST_MODIFIED : LAST_MODIFIED,
    changeFrequency: 'monthly' as const,
    priority: r.slug === LATEST_REPORT.slug ? 0.9 : 0.7,
  }));
  const encuestas = ['', ...ENCUESTAS.map((e) => `${e.slug}/`)].map((s) => ({
    url: `${BASE}/encuesta/${s}`,
    lastModified: LAST_MODIFIED,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));
  return [...staticRoutes, newsRoute, ...reports, ...encuestas, ...profiles];
}
