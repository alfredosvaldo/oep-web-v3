import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import EncuestaView from '@/components/EncuestaView';
import { ENCUESTAS, encuestaBySlug } from '@/lib/encuestas';

export const dynamicParams = false;

export function generateStaticParams() {
  return ENCUESTAS.map((e) => ({ slug: e.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const e = encuestaBySlug(params.slug);
  return e ? { title: `Panel de Expertos ${e.periodo}`, description: e.descripcion } : {};
}

export default function Encuesta({ params }: { params: { slug: string } }) {
  const e = encuestaBySlug(params.slug);
  if (!e) notFound();
  return <EncuestaView encuesta={e} />;
}
