import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PageHeader from '@/components/PageHeader';
import type { EncuestaConDatos, Escala, Pregunta } from '@/lib/encuestas';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/**
 * Edición del Panel de Expertos. Barras en HTML/CSS, sin librería de gráficos: se renderizan en el build,
 * se leen sin JavaScript y se imprimen igual. Los colores siguen la paleta semántica de ReportChart
 * (ladrillo = desacuerdo, esmeralda = acuerdo, cobre = magnitud).
 */
const COLORES: Record<Escala, string[]> = {
  acuerdo: ['#B4412F', '#E08E79', '#C9D1D9', '#8FD0B4', '#0E9F6E'],
  aumento: ['#F3E3D6', '#E3B28E', '#C2703D', '#9A5830', '#5E3218'],
  probabilidad: ['#E3B28E', '#C2703D', '#9A5830', '#5E3218'],
  calidad: ['#B4412F', '#D9B26F', '#8FD0B4', '#0E9F6E'],
};
const OTRA = '#A9B4C0';
const OSCUROS = new Set(['#B4412F', '#0E9F6E', '#C2703D', '#9A5830', '#5E3218']);
const LEYENDA_ESCALA: Record<Escala, string> = {
  acuerdo: 'Escala de acuerdo de cinco puntos',
  aumento: 'Aumento estimado del costo',
  probabilidad: 'Probabilidad percibida',
  calidad: 'Evaluación',
};

const pct = (n: number, total: number) => (total ? Math.round((100 * n) / total) : 0);
const signo = (v: number) => (v > 0 ? `+${v}` : String(v));

function Distribucion({ p }: { p: Pregunta }) {
  const colores = COLORES[p.escala];
  const segs = p.opciones.map((o, i) => ({ ...o, color: o.label === 'Otra' ? OTRA : colores[i], pct: pct(o.n, p.n) }));
  return (
    <div>
      <div className="flex h-7 w-full overflow-hidden bg-oep-ink/5" aria-hidden="true">
        {segs.filter((s) => s.n > 0).map((s) => (
          <div
            key={s.label}
            title={`${s.label}: ${s.n} (${s.pct}%)`}
            className="flex items-center justify-center font-mono text-[11px] font-semibold"
            style={{ width: `${(100 * s.n) / p.n}%`, background: s.color, color: OSCUROS.has(s.color) ? '#fff' : '#1B2233' }}
          >
            {s.pct >= 9 ? `${s.pct}%` : ''}
          </div>
        ))}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-oep-ink/70">
        {segs.map((s) => (
          <li key={s.label} className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: s.color }} aria-hidden="true" />
            {s.label} <span className="tabular text-oep-ink/50">{s.n} · {s.pct}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function AcuerdoNeto({ preguntas }: { preguntas: Pregunta[] }) {
  const filas = preguntas.filter((p) => p.neto != null).sort((a, b) => b.neto! - a.neto!);
  if (!filas.length) return null;
  return (
    <section className="mt-12" aria-labelledby="neto">
      <h2 id="neto" className="oep-headline border-b border-oep-line pb-3 text-[24px]">Acuerdo neto por afirmación</h2>
      <ol className="mt-2">
        {filas.map((p) => (
          <li key={p.id} className="grid items-center gap-x-6 gap-y-2 border-b border-oep-line py-3 md:grid-cols-[minmax(0,1fr)_minmax(220px,0.8fr)_3.5rem]">
            <p className="text-[14px] leading-6 text-oep-ink/80">
              <span className="mr-2 font-mono text-[11px] text-oep-ink/45">{p.id.replace('q', 'P')}</span>
              {p.texto}
            </p>
            <div className="relative h-4 bg-oep-ink/5" aria-hidden="true">
              <span className="absolute inset-y-[-4px] left-1/2 w-px bg-oep-ink/30" />
              <span
                className="absolute inset-y-0"
                style={{
                  background: p.neto! >= 0 ? '#0E9F6E' : '#B4412F',
                  left: p.neto! >= 0 ? '50%' : `${50 + p.neto! / 2}%`,
                  width: `${Math.abs(p.neto!) / 2}%`,
                }}
              />
            </div>
            <p className="font-mono text-[15px] font-semibold tabular md:text-right" style={{ color: p.neto! >= 0 ? '#08764f' : '#B4412F' }}>
              {signo(p.neto!)}
            </p>
          </li>
        ))}
      </ol>
      <div className="fig-notes">
        <p><b>Cómo leerlo.</b> Porcentaje que está de acuerdo o totalmente de acuerdo menos el que está en desacuerdo o totalmente en desacuerdo. Va de −100 (todos en desacuerdo) a +100 (todos de acuerdo); 0 indica un panel dividido o neutral. Solo afirmaciones con escala de acuerdo.</p>
      </div>
    </section>
  );
}

export default function EncuestaView({ encuesta: e }: { encuesta: EncuestaConDatos }) {
  const porId = new Map(e.preguntas.map((p) => [p.id, p]));
  return (
    <>
      <Header />
      <main className="min-h-screen">
        <div className="mx-auto max-w-content px-6 py-12 lg:px-10 lg:py-16">
          <Link href="/encuesta/" className="font-mono text-[12px] text-oep-ink/60 hover:text-oep-emerald">← Panel de Expertos</Link>
          <div className="mt-6">
            <PageHeader
              kicker={`Panel de Expertos · ${e.periodo}`}
              titulo={e.titulo}
              meta={`${e.periodo} · ${e.respuestas} respuestas · ${e.preguntas.length} preguntas`}
            >
              {e.descripcion}
            </PageHeader>
          </div>
          <p className="mt-4 flex flex-wrap gap-x-6 gap-y-1 font-mono text-[12px] text-oep-ink/60">
            <a href={`${BASE}/data/encuestas/${e.slug}.csv`} download className="underline underline-offset-4 hover:text-oep-emerald">Descargar conteos (CSV)</a>
            <Link href="/encuesta/#metodologia" className="underline underline-offset-4 hover:text-oep-emerald">Metodología</Link>
          </p>
          {e.respuestas < 10 && (
            <p className="mt-6 max-w-2xl border-l-2 border-oep-copper pl-4 text-[14px] leading-6 text-oep-ink/75">
              Esta edición tiene {e.respuestas} respuestas: cada experto pesa {Math.round(100 / e.respuestas)} puntos porcentuales.
              Las diferencias pequeñas entre afirmaciones no son concluyentes.
            </p>
          )}

          <AcuerdoNeto preguntas={e.preguntas} />

          {e.secciones.map((s, i) => (
            <section key={s.titulo} className="mt-14" aria-labelledby={`s${i}`}>
              <h2 id={`s${i}`} className="oep-headline border-b border-oep-line pb-3 text-[24px]">
                <span className="mr-3 font-mono text-[13px] text-oep-copper-dark">{['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][i]}</span>
                {s.titulo}
              </h2>
              {s.preguntas.map((id) => {
                const p = porId.get(id)!;
                return (
                  <article key={id} className="border-b border-oep-line py-6">
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-oep-ink/50">
                      Pregunta {id.slice(1)} · {LEYENDA_ESCALA[p.escala]}
                      {p.neto != null && <span className="ml-3 normal-case tracking-normal text-oep-ink/70">acuerdo neto {signo(p.neto)}</span>}
                    </p>
                    <h3 className="mt-2 max-w-4xl text-[16px] font-medium leading-7">{p.texto}</h3>
                    <div className="mt-4 max-w-4xl">
                      <Distribucion p={p} />
                    </div>
                    {p.sinRespuesta > 0 && (
                      <p className="mt-2 font-mono text-[11px] text-oep-ink/45">n = {p.n}; {p.sinRespuesta} sin respuesta o “no aplica”.</p>
                    )}
                  </article>
                );
              })}
            </section>
          ))}

          <p className="oep-source mt-10">
            Fuente: Panel de Expertos OEP ({e.periodo}). Se publican solo conteos agregados; las respuestas individuales son confidenciales.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
