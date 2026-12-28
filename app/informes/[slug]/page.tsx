import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import InformeView from '@/components/InformeView';
import { FEATURED_REPORT_COVER, LATEST_REPORT, REPORTS, bySlug } from '@/lib/informes';

export const dynamicParams = false;

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
/** 'Octubre 2026' → '2026-10' (ISO 8601, lo que pide schema.org). */
function isoMes(publicado: string): string {
  const [mes, anio] = publicado.toLowerCase().split(' ');
  return `${anio}-${String(MESES.indexOf(mes) + 1).padStart(2, '0')}`;
}

export function generateStaticParams() {
  return REPORTS.map((r) => ({ slug: r.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const r = bySlug(params.slug);
  return r ? {
    title: `Informe ${r.periodo}`,
    description: r.descripcion,
    ...(r.slug === LATEST_REPORT.slug ? {
      openGraph: { title: r.titulo, description: r.descripcion, url: `/informes/${r.slug}/`, images: [{ url: FEATURED_REPORT_COVER, width: 1060, height: 1500, alt: `Informe trimestral OEP ${r.periodo}` }] },
    } : {}),
  } : {};
}

export default function Informe({ params }: { params: { slug: string } }) {
  const r = bySlug(params.slug);
  if (!r) notFound();
  const url = `https://oep-chile.com/informes/${r.slug}/`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Report',
    name: r.titulo,
    headline: r.titulo,
    description: r.descripcion,
    url,
    inLanguage: 'es-CL',
    datePublished: isoMes(r.publicado),
    keywords: r.tags.join(', '),
    author: { '@id': 'https://oep-chile.com/#organization' },
    publisher: { '@id': 'https://oep-chile.com/#organization' },
    encoding: { '@type': 'MediaObject', encodingFormat: 'application/pdf', contentUrl: `https://oep-chile.com/informes/OEP-informe-${r.slug.toUpperCase()}.pdf` },
  };
  return (
    <>
      <InformeView informe={r} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
    </>
  );
}
