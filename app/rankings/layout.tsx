import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Rankings del SEIA',
  description: 'Rankings de regiones, sectores y titulares por proyectos, inversión declarada, tasa de aprobación y tiempos de tramitación en el SEIA.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
