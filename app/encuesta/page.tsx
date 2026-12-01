import type { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PageHeader from '@/components/PageHeader';
import { ENCUESTAS } from '@/lib/encuestas';

export const metadata: Metadata = {
  title: 'Panel de Expertos',
  description:
    'Encuesta trimestral del OEP a especialistas en evaluación ambiental y permisos: grado de acuerdo y consenso sobre el SEIA, la LMAS y el clima de inversión.',
};

export default function PanelExpertos() {
  return (
    <>
      <Header />
      <main className="min-h-screen">
        <div className="mx-auto max-w-content px-6 py-12 lg:px-10 lg:py-16">
          <PageHeader kicker="Panel de Expertos" titulo="Lo que opinan quienes operan el sistema" meta="Trimestral">
            Una encuesta trimestral a especialistas que tramitan, evalúan y litigan proyectos en el SEIA. Complementa
            los indicadores cuantitativos del observatorio con dimensiones cualitativas del sistema de permisos.
          </PageHeader>

          <div className="mt-10">
            {ENCUESTAS.map((e) => (
              <a
                key={e.slug}
                href={`/encuesta/${e.slug}/`}
                className="group grid gap-x-8 gap-y-2 border-b border-oep-line py-6 transition-colors duration-nav hover:bg-oep-ink/5 md:grid-cols-[160px_1fr_auto]"
              >
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-oep-ink/55">
                  {e.periodo}
                </p>
                <div className="min-w-0">
                  <h3 className="oep-headline text-[21px] leading-7 group-hover:underline">{e.titulo}</h3>
                  <p className="mt-1 max-w-2xl text-[15px] leading-6 text-oep-ink/70">{e.descripcion}</p>
                  <p className="mt-2 font-mono text-[11px] text-oep-ink/45">{e.respuestas} respuestas · {e.preguntas.length} preguntas</p>
                </div>
                <span className="self-center whitespace-nowrap font-mono text-[12px] text-oep-ink/60 transition-colors group-hover:text-oep-emerald">
                  Ver resultados →
                </span>
              </a>
            ))}
          </div>

          <section id="metodologia" className="mt-14 max-w-prose scroll-mt-20">
            <h2 className="oep-headline border-b border-oep-line pb-3 text-[24px]">Metodología</h2>
            <div className="mt-4 space-y-4 text-[15px] leading-7 text-oep-ink/75">
              <p>
                El panel reúne a unos 15 especialistas de los principales sectores que tramitan proyectos en el SEIA, junto
                con ex autoridades y profesionales del Servicio de Evaluación Ambiental, consultores ambientales senior,
                abogados especializados y gerentes de sostenibilidad.
              </p>
              <p>
                La encuesta sigue el enfoque del IGM Economic Experts Panel aplicado a la realidad ambiental chilena: cada
                edición plantea afirmaciones sobre la coyuntura y los participantes responden en una escala Likert de cinco
                puntos, de “totalmente en desacuerdo” a “totalmente de acuerdo”. Algunas preguntas usan escalas propias
                (magnitud, probabilidad o evaluación).
              </p>
              <p>
                El acuerdo neto resume cada afirmación: porcentaje de acuerdo menos porcentaje de desacuerdo, sobre las
                respuestas válidas. Las respuestas “no aplica” y vacías se excluyen; las respuestas abiertas fuera de la
                escala se cuentan como “Otra” y no se publican. El sitio publica solo conteos agregados: las respuestas
                individuales y la identidad de los participantes son confidenciales.
              </p>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
