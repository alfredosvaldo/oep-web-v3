import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import InformeView from '@/components/InformeView';
import { FEATURED_REPORT_COVER, LATEST_REPORT, REPORTS, bySlug } from '@/lib/informes';

export const dynamicParams = false;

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
  return <InformeView informe={r} />;
}
