import type { Metadata } from 'next';
import AtlasWorkspace from '@/components/AtlasWorkspace';
export default function Page(){return <AtlasWorkspace view="explorador"/>;}
export const metadata: Metadata = {
  title: 'Explorador de proyectos del SEIA',
  description: 'Tabla filtrable de todos los proyectos del SEIA desde 1993: región, sector, titular, estado, inversión declarada y días de tramitación.',
};
