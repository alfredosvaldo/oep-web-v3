import type { Metadata } from 'next';
import AtlasWorkspace from '@/components/AtlasWorkspace';
export default function Page(){return <AtlasWorkspace view="mapa"/>;}
export const metadata: Metadata = {
  title: 'Mapa de proyectos del SEIA',
  description: 'Mapa interactivo de los proyectos evaluados en el SEIA desde 1993: filtra por región, sector, titular y estado, y revisa inversión y tiempos de tramitación.',
};
