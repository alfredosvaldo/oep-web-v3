import type { Metadata } from 'next';
import { Space_Grotesk, Inter, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';
import { CORTE } from '@/lib/corte';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
});

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-plexmono',
  display: 'swap',
});

// '0,87' (billones) → '870' (mil millones): «BN» se lee como miles de millones en inglés.
const inversionMM = Math.round(Number(CORTE.inversionBn.replace(',', '.')) * 1000).toLocaleString('es-CL');

const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'ResearchOrganization',
      '@id': 'https://oep-chile.com/#organization',
      name: 'Observatorio Económico de Permisos',
      alternateName: 'OEP',
      url: 'https://oep-chile.com/',
      logo: 'https://oep-chile.com/icon.svg',
      description:
        'Observatorio que convierte el registro público del SEIA y los permisos sectoriales de Chile en indicadores abiertos sobre inversión, tiempos de tramitación, costo de la permisología y empleo.',
      areaServed: { '@type': 'Country', name: 'Chile' },
      founder: { '@type': 'Person', name: 'Jorge Valverde', jobTitle: 'Fundador y director ejecutivo' },
      parentOrganization: { '@type': 'Organization', name: 'Paribus', url: 'https://paribus.cl/es' },
      knowsAbout: ['SEIA', 'permisos ambientales', 'permisos sectoriales', 'permisología', 'inversión en Chile', 'evaluación ambiental'],
    },
    {
      '@type': 'WebSite',
      '@id': 'https://oep-chile.com/#website',
      url: 'https://oep-chile.com/',
      name: 'OEP · Observatorio Económico de Permisos',
      inLanguage: 'es-CL',
      publisher: { '@id': 'https://oep-chile.com/#organization' },
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL('https://oep-chile.com'),
  title: {
    default: 'OEP · Observatorio Económico de Permisos',
    template: '%s · OEP',
  },
  alternates: { canonical: './' },
  description:
    `${CORTE.expedientes} proyectos y US$ ${inversionMM} mil millones declarados ante el SEIA desde 1993, convertidos en inteligencia económica abierta.`,
  openGraph: {
    type: 'website',
    locale: 'es_CL',
    siteName: 'OEP · Observatorio Económico de Permisos',
    title: 'OEP · Tres décadas de permisos, tiempos, inversión y empleo',
    description:
      `Atlas, rankings y fichas de actores y territorio de los ${CORTE.expedientes} expedientes del SEIA (${CORTE.rango}): regiones, sectores, titulares y tiempos de aprobación.`,
    images: [{ url: 'https://oep-chile.com/og.jpg', width: 1200, height: 630, alt: 'Mapa de partículas: proyectos del SEIA en Chile' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'OEP · Observatorio Económico de Permisos',
    description:
      `${CORTE.expedientes} proyectos y US$ ${inversionMM} mil millones declarados ante el SEIA desde 1993, convertidos en inteligencia económica abierta.`,
    images: ['https://oep-chile.com/og.jpg'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${spaceGrotesk.variable} ${inter.variable} ${plexMono.variable}`}>
      <body className="bg-oep-paper font-body text-oep-ink antialiased">
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD).replace(/</g, '\\u003c') }} />
      </body>
    </html>
  );
}
