import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { default: 'Actores y territorio', template: '%s · OEP' },
  description: 'Fichas de cada región, sector y titular con proyectos en el SEIA: inversión, aprobaciones, proyectos en evaluación y tiempos de tramitación.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
