import fs from 'node:fs';
import path from 'node:path';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PageHeader from '@/components/PageHeader';
import ReportChart from '@/components/ReportChart';
import { Logo } from '@/components/Logo';
import { FIGS, type Fig, type Informe } from '@/lib/informes';

// QR a la web para la contraportada del PDF (generado una vez: public/media/qr-oep.svg).
const QR_SVG = fs.readFileSync(path.join(process.cwd(), 'public/media/qr-oep.svg'), 'utf8');

const nf0 = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 0 });
const nf1 = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 1 });
const FUENTE = { seia: 'Fuente: SEIA (SEA), base sin duplicados. Elaboración OPE.', sma: 'Fuente: SEIA (SEA) y SMA. Elaboración OPE.' };

/** Lee un CSV largo (periodo,serie,valor) y devuelve los valores de una serie en orden de período. */
function serie(slug: string, file: string, nombre: string): number[] {
  const t = fs.readFileSync(path.join(process.cwd(), 'public/data/informes', slug, file), 'utf8');
  return t.trim().split('\n').slice(1).map((l) => l.split(',')).filter((r) => r[1] === nombre && r[2] !== '').map((r) => Number(r[2]));
}
const pct = (a: number, b: number) => `${a >= b ? '+' : '−'}${nf1.format(Math.abs((a / b - 1) * 100))}%`;
const dif = (a: number, b: number) => `${a >= b ? '+' : '−'}${nf0.format(Math.abs(Math.round(a) - Math.round(b)))} días`;

/** KPI del encabezado: salen de los mismos CSV que dibujan los gráficos, nunca se tipean. */
function kpis(slug: string) {
  const ing = serie(slug, 'fig01_proyectos.csv', 'Ingresados');
  const inv = serie(slug, 'fig02_inversion.csv', 'Ingresada');
  const cal = serie(slug, 'fig02_inversion.csv', 'Calificada');
  const dias = serie(slug, 'fig03_dias.csv', 'Promedio');
  const eia = serie(slug, 'fig04_dias_tipo.csv', 'EIA');
  const u = (a: number[]) => a[a.length - 1];
  const p = (a: number[]) => a[a.length - 2];
  const mil = (v: number) => `${nf0.format(Math.round(v / 1000))} mil`;
  const out = [
    { label: 'Proyectos ingresados', valor: nf0.format(u(ing)), delta: `${pct(u(ing), p(ing))} vs trimestre anterior` },
    { label: 'Inversión ingresada', valor: `US$ ${nf0.format(u(inv))} MM`, delta: pct(u(inv), p(inv)) },
    { label: 'Inversión calificada', valor: `US$ ${nf0.format(u(cal))} MM`, delta: `${pct(u(cal), p(cal))}${u(cal) >= Math.max(...cal) ? ' · máximo de la serie' : ''}` },
    { label: 'Días promedio de tramitación', valor: nf0.format(u(dias)), delta: dif(u(dias), p(dias)) },
    { label: 'EIA: días promedio', valor: nf0.format(u(eia)), delta: `${nf1.format(u(eia) / 180)}× el plazo legal` },
  ];
  // Empleo declarado pendiente (solo informes con sección de empleo): etapas de fig17b en orden calificación → RCA sin obras.
  if (fs.existsSync(path.join(process.cwd(), 'public/data/informes', slug, 'fig17b_empleo_pendiente.csv'))) {
    const t = fs.readFileSync(path.join(process.cwd(), 'public/data/informes', slug, 'fig17b_empleo_pendiente.csv'), 'utf8').trim().split('\n').slice(1).map((l) => l.split(','));
    const calif = Number(t.find((r) => r[0].startsWith('En calif'))?.[2]);
    const rca = Number(t.find((r) => r[0].startsWith('Con RCA'))?.[2]);
    out.push({ label: 'Empleo declarado con RCA, sin obras', valor: mil(rca), delta: `+${mil(calif)} más, sin calificación ambiental aún` });
  }
  return out;
}


/** Esquema: las dos esperas de un proyecto. Colores = los de las figuras de costo. */
function EsquemaEsperas() {
  const f = 'var(--font-plexmono), monospace';
  const t = { fontFamily: f, fontSize: 10.5, fill: '#1B2233' } as const;
  const w = { ...t, fill: '#fff' } as const;
  const m = { fontFamily: f, fontSize: 10, fill: 'rgba(27,34,51,.6)' } as const;
  return (
    <figure className="esquema" aria-label="Las dos esperas de un proyecto: evaluación ambiental y espera posterior a la aprobación">
      <svg viewBox="0 0 720 104" role="img" width="100%">
        {([[20, 'Presentación al SEIA', 'start'], [250, 'RCA (aprobación)', 'middle'], [470, 'Inicio de obras', 'middle']] as const).map(([x, l, a]) => (
          <g key={l}>
            <line x1={x} y1="26" x2={x} y2="100" stroke="rgba(27,34,51,.25)" strokeDasharray="3 3" />
            <circle cx={x} cy="20" r="4.5" fill={x === 470 ? '#0E9F6E' : '#1B2233'} />
            <text x={x} y="9" textAnchor={a} style={t} dx={a === 'start' ? 0 : 0}>{l}</text>
          </g>
        ))}
        <rect x="20" y="36" width="230" height="22" rx="3" fill="#1B2233" />
        <text x="135" y="51" textAnchor="middle" style={w}>① Evaluación ambiental</text>
        <rect x="20" y="70" width="230" height="22" rx="3" fill="#1B2233" />
        <text x="135" y="85" textAnchor="middle" style={w}>① Evaluación ambiental</text>
        <rect x="250" y="36" width="220" height="22" rx="3" fill="#0E9F6E" />
        <text x="360" y="51" textAnchor="middle" style={w}>② Espera cerrada: ya inició obras</text>
        <rect x="250" y="70" width="380" height="22" rx="3" fill="#C2703D" />
        <text x="440" y="85" textAnchor="middle" style={w}>② Espera abierta: sin obras aún, sigue sumando</text>
        <path d="M634 81 l14 0 m-6 -5 l6 5 l-6 5" stroke="#C2703D" strokeWidth="2" fill="none" />
        <text x="654" y="85" style={m}>hoy</text>
      </svg>
    </figure>
  );
}

/** Esquema: cómo se arma la "espera abierta" (stock) y cómo se cierra. Tres proyectos y tres cierres de trimestre. */
function EsquemaStock() {
  const f = 'var(--font-plexmono), monospace';
  const t = { fontFamily: f, fontSize: 10.5, fill: '#1B2233' } as const;
  const m = { fontFamily: f, fontSize: 9.5, fill: 'rgba(27,34,51,.62)' } as const;
  const cierres = [[330, 'Cierre T1'], [520, 'Cierre T2'], [690, 'Cierre T3']] as const;
  return (
    <figure className="esquema" aria-label="Cómo se suma el costo de oportunidad de los permisos sectoriales abiertos: tres proyectos y tres cierres de trimestre">
      <svg viewBox="0 0 720 170" role="img" width="100%">
        {cierres.map(([x, l]) => (
          <g key={l}>
            <line x1={x} y1="22" x2={x} y2="140" stroke="#1B2233" strokeOpacity=".35" strokeDasharray="3 3" />
            <text x={x} y="12" textAnchor="middle" style={t}>{l}</text>
          </g>
        ))}
        {/* A: inicia obras entre T1 y T2 */}
        <text x="0" y="52" style={t}>A · ya inició obras</text>
        <rect x="170" y="42" width="260" height="14" rx="2" fill="#C2703D" />
        <circle cx="430" cy="49" r="5" fill="#0E9F6E" />
        <text x="440" y="53" style={{ ...m, fill: '#0A7A55' }}>inicio de obras: pasa a «espera cerrada»</text>
        {/* B: sigue esperando */}
        <text x="0" y="92" style={t}>B · sigue esperando</text>
        <rect x="240" y="82" width="440" height="14" rx="2" fill="#C2703D" />
        <path d="M684 89 l12 0 m-5 -4 l5 4 l-5 4" stroke="#C2703D" strokeWidth="2" fill="none" />
        {/* C: nunca iniciará / no avisó */}
        <text x="0" y="128" style={t}>C · ¿nunca inicia</text>
        <text x="0" y="140" style={t}>o no avisó?</text>
        <rect x="160" y="122" width="520" height="14" rx="2" fill="#C2703D" fillOpacity=".45" stroke="#C2703D" strokeDasharray="4 3" />
        <path d="M684 129 l12 0 m-5 -4 l5 4 l-5 4" stroke="#C2703D" strokeWidth="2" fill="none" />
        <circle cx="160" cy="49" r="0" />
        {/* hitos RCA */}
        {[[170, 49], [240, 89], [160, 129]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill="#1B2233" />)}
        <text x="0" y="162" style={m}>● RCA (aprobación)   Cada cierre suma lo acumulado hasta la línea por los proyectos aún en naranja.</text>
      </svg>
      <figcaption>A cuenta en el cierre T1 y deja de contar al iniciar obras; B sigue contando; C también, y por eso la espera abierta puede sobrestimar.</figcaption>
    </figure>
  );
}

/** Esquema: costo devengado en un trimestre = tramos de espera que caen dentro de la franja del trimestre. */
function EsquemaDevengado() {
  const f = 'var(--font-plexmono), monospace';
  const t = { fontFamily: f, fontSize: 10.5, fill: '#1B2233' } as const;
  const m = { fontFamily: f, fontSize: 9.5, fill: 'rgba(27,34,51,.62)' } as const;
  return (
    <figure className="esquema" aria-label="Costo devengado en el trimestre: solo cuenta el tramo de espera que cae dentro de la franja del trimestre">
      <svg viewBox="0 0 720 170" role="img" width="100%">
        <rect x="330" y="22" width="190" height="118" fill="#C2703D" fillOpacity=".10" />
        {([[150, 'Trimestre T1'], [330, 'Trimestre T2'], [520, 'Trimestre T3']] as const).map(([x, l]) => (
          <g key={l}>
            <line x1={x} y1="22" x2={x} y2="140" stroke="#1B2233" strokeOpacity=".35" strokeDasharray="3 3" />
            <text x={x + 95} y="14" textAnchor="middle" style={t}>{l}</text>
          </g>
        ))}
        <line x1="710" y1="22" x2="710" y2="140" stroke="#1B2233" strokeOpacity=".35" strokeDasharray="3 3" />
        <text x="0" y="52" style={t}>A · ya inició obras</text>
        <rect x="170" y="42" width="260" height="14" rx="2" fill="#C2703D" fillOpacity=".35" />
        <rect x="330" y="42" width="100" height="14" rx="2" fill="#C2703D" />
        <circle cx="430" cy="49" r="5" fill="#0E9F6E" />
        <text x="442" y="53" style={{ ...m, fill: '#0A7A55' }}>inicio de obras</text>
        <text x="0" y="92" style={t}>B · sigue esperando</text>
        <rect x="240" y="82" width="440" height="14" rx="2" fill="#C2703D" fillOpacity=".35" />
        <rect x="330" y="82" width="190" height="14" rx="2" fill="#C2703D" />
        <path d="M684 89 l12 0 m-5 -4 l5 4 l-5 4" stroke="#C2703D" strokeWidth="2" fill="none" />
        <text x="0" y="128" style={t}>C · ¿nunca inicia</text>
        <text x="0" y="140" style={t}>o no avisó?</text>
        <rect x="160" y="122" width="520" height="14" rx="2" fill="#C2703D" fillOpacity=".2" stroke="#C2703D" strokeDasharray="4 3" />
        <rect x="330" y="122" width="190" height="14" rx="2" fill="#C2703D" fillOpacity=".75" />
        <path d="M684 129 l12 0 m-5 -4 l5 4 l-5 4" stroke="#C2703D" strokeWidth="2" fill="none" />
        {[[170, 49], [240, 89], [160, 129]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill="#1B2233" />)}
        <text x="0" y="164" style={m}>● RCA (aprobación)   El costo de T2 suma solo los tramos de color pleno, dentro de la franja sombreada.</text>
      </svg>
      <figcaption>Cada trimestre cuenta solo lo que cuesta esperar durante esos tres meses; A deja de sumar al iniciar obras, B y C siguen.</figcaption>
    </figure>
  );
}

/** Esquema: la vida de un proyecto como una tubería con dos tramos. Tramo = stock en proceso; salida = costo cerrado. */
function EsquemaPipeline() {
  const f = 'var(--font-plexmono), monospace';
  const t = { fontFamily: f, fontSize: 10.5, fill: '#1B2233' } as const;
  const w = { ...t, fill: '#fff' } as const;
  const m = { fontFamily: f, fontSize: 9.5, fill: 'rgba(27,34,51,.65)' } as const;
  return (
    <figure className="esquema" aria-label="La vida de un proyecto como una tubería: dos tramos con costo en proceso y dos salidas con costo cerrado">
      <svg viewBox="0 0 720 214" role="img" width="100%">
        {/* hitos */}
        {([[30, 'Presentación', '#1B2233'], [345, 'RCA', '#1B2233'], [680, 'Inicio de obras', '#0E9F6E']] as const).map(([x, l, c]) => (
          <g key={l}>
            <circle cx={x} cy="40" r="6" fill={c} />
            <text x={x} y="18" textAnchor={x === 30 ? 'start' : x === 680 ? 'end' : 'middle'} style={t} dx={x === 30 ? -4 : x === 680 ? 10 : 0}>{l}</text>
          </g>
        ))}
        {/* tramo 1 */}
        <rect x="30" y="64" width="300" height="38" rx="4" fill="#1B2233" fillOpacity=".12" stroke="#1B2233" />
        <rect x="30" y="64" width="190" height="38" rx="4" fill="#1B2233" />
        <text x="125" y="87" textAnchor="middle" style={w}>① Permisos ambientales</text>
        {/* tramo 2 */}
        <rect x="360" y="64" width="320" height="38" rx="4" fill="#C2703D" fillOpacity=".14" stroke="#C2703D" />
        <rect x="360" y="64" width="210" height="38" rx="4" fill="#C2703D" />
        <text x="465" y="87" textAnchor="middle" style={w}>② Permisos sectoriales</text>
        {/* stock */}
        <text x="30" y="124" style={{ ...t, fontWeight: 600 }}>COSTO EN PROCESO (bloque 2)</text>
        <text x="30" y="137" style={m}>lo acumulado por los proyectos que siguen</text>
        <text x="30" y="149" style={m}>dentro del tramo: una foto al cierre del trimestre</text>
        <text x="360" y="124" style={{ ...t, fontWeight: 600 }}>COSTO EN PROCESO (bloque 2)</text>
        <text x="360" y="137" style={m}>puede sobrestimar: incluye a quienes no</text>
        <text x="360" y="149" style={m}>iniciarán o iniciaron sin avisar a la SMA</text>
        {/* salidas */}
        <path d="M345 102 L345 168" stroke="#1B2233" strokeWidth="2" fill="none" />
        <path d="M339 162 l6 8 l6 -8" stroke="#1B2233" strokeWidth="2" fill="none" />
        <path d="M680 102 L680 168" stroke="#0E9F6E" strokeWidth="2" fill="none" />
        <path d="M674 162 l6 8 l6 -8" stroke="#0E9F6E" strokeWidth="2" fill="none" />
        <text x="333" y="186" textAnchor="end" style={{ ...t, fontWeight: 600 }}>COSTO REALIZADO AMBIENTAL (bloque 1)</text>
        <text x="333" y="199" textAnchor="end" style={m}>se anota en el trimestre de la resolución</text>
        <text x="670" y="186" textAnchor="end" style={{ ...t, fontWeight: 600 }}>COSTO REALIZADO SECTORIAL (bloque 1)</text>
        <text x="670" y="199" textAnchor="end" style={m}>se anota en el trimestre de inicio de obras</text>
      </svg>
    </figure>
  );
}

function Seccion({ id, kicker, titulo, intro, esquema, tabla, tablaNota, children }: { id: string; kicker: string; titulo: string; intro?: string; esquema?: 'esperas' | 'stock' | 'devengado' | 'pipeline'; tabla?: { cab: string[]; filas: string[][] }; tablaNota?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="report-section scroll-mt-24 border-t border-oep-line pt-10">
      <p className="oep-kicker">{kicker}</p>
      <h2 className="oep-headline mt-3 max-w-3xl text-[26px] leading-8 lg:text-[30px] lg:leading-9">{titulo}</h2>
      {intro && <p className="sec-intro">{intro}</p>}
      {esquema === 'esperas' && <EsquemaEsperas />}
      {esquema === 'stock' && <EsquemaStock />}
      {esquema === 'devengado' && <EsquemaDevengado />}
      {esquema === 'pipeline' && <EsquemaPipeline />}
      {tabla && (
        <table className="sec-tabla">
          <thead><tr>{tabla.cab.map((c) => <th key={c}>{c}</th>)}</tr></thead>
          <tbody>{tabla.filas.map((f) => <tr key={f[0]}>{f.map((c, i) => (i === 0 ? <th key={c} scope="row">{c}</th> : <td key={c}>{c}</td>))}</tr>)}</tbody>
        </table>
      )}
      {tablaNota && <p className="fig-notes sec-tabla-nota">{tablaNota}</p>}
      {children}
    </section>
  );
}

function Significa({ children }: { children: React.ReactNode }) {
  return (
    <div className="fig-takeaway">
      <span>Qué significa</span>
      <p>{children}</p>
    </div>
  );
}

function Como({ children }: { children: React.ReactNode }) {
  return (
    <>
      <details className="mt-3 max-w-prose text-[14px] leading-6 text-oep-ink/70 print:hidden">
        <summary className="cursor-pointer font-mono text-[11px] uppercase tracking-[0.12em] text-oep-ink/50">Cómo lo calculamos</summary>
        <p className="mt-2">{children}</p>
      </details>
    </>
  );
}

export default function InformeView({ informe }: { informe: Informe }) {
  const slug = informe.slug;
  const K = kpis(slug);
  // Figuras numeradas en orden de aparición dentro de este informe; el panel triple lleva a/b/c.
  const numero: Record<string, string> = {};
  let c = 0;
  for (const sec of informe.secciones)
    for (const b of sec.bloques) {
      if (b.figs.length === 3) { c += 1; b.figs.forEach((k, i) => (numero[k] = `${c}${'abc'[i]}`)); }
      else b.figs.forEach((k) => (numero[k] = String(++c)));
    }
  const chart = (key: string, extra: Partial<{ anchoPrint: number; ref: { valor: number; texto: string } }> = {}) => {
    const f: Fig = FIGS[key];
    return (
      <ReportChart
        key={key} src={`${slug}/${f.file}`} n={numero[key] ?? f.n} titulo={f.titulo} tipo={f.tipo} unidad={f.unidad} altura={f.altura} max={f.max}
        refLinea={extra.ref?.valor ?? f.refLinea} refTexto={extra.ref?.texto ?? f.refTexto} fuente={f.fuente ? FUENTE[f.fuente] : undefined}
        leer={f.leer} etiquetas={f.etiquetas} anchoPrint={extra.anchoPrint}
      />
    );
  };
  const indice = [...informe.secciones.map((s) => [s.id, s.kicker.split(' · ')[1]] as const), ['notas', 'Notas metodológicas'] as const];
  const pdf = `/informes/OPE-informe-${slug.toUpperCase()}.pdf`;

  return (
    <>
      <Header />
      {/* Pie de página del PDF con el período de este informe */}
      <style dangerouslySetInnerHTML={{ __html: `@media print{@page{@bottom-left{content:"OEP · Informe trimestral ${informe.periodo}"}}}` }} />
      <section className={`print-cover${informe.portada ? ' print-cover--photo' : ''}`} aria-hidden="true">
        {informe.portada && <img className="print-cover__photo" src={`${process.env.NEXT_PUBLIC_BASE_PATH || ''}${informe.portada.imagen}`} alt="" />}
        <div className="print-cover__top">
          <Logo className="h-12 w-12" />
          <div>
            <p className="print-cover__brand">OEP</p>
            <p className="print-cover__sub">Observatorio Económico de Permisos</p>
          </div>
        </div>
        <div className="print-cover__main">
          <p className="print-cover__kicker">{informe.portada ? informe.meta : <>Informe trimestral · {informe.meta}</>}</p>
          <h1>{informe.portada ? <>Informe<br />trimestral</> : <>Cierre {informe.periodo}</>}</h1>
          {informe.portada ? <><p className="print-cover__period">{informe.periodo}</p><p className="print-cover__topics">Inversión y grandes proyectos<br />Tiempos y costos de los permisos<br />Del proyecto al inicio de obras</p></> : <p className="print-cover__lede">{informe.lede}</p>}
        </div>
        <dl className="print-cover__kpis" style={{ ['--cols' as string]: K.length }}>
          {K.map((k) => (
            <div key={k.label}><dt>{k.label}</dt><dd>{k.valor}</dd></div>
          ))}
        </dl>
        <p className="print-cover__foot">oep-chile.com · {informe.publicado}{!informe.portada && <> · Fuente: SEIA (SEA){informe.secciones.some((s) => s.id === 'sectoriales') ? ' y SMA' : ''}</>}</p>
      </section>
      <main className="min-h-screen">
        <div className="mx-auto max-w-content px-6 py-12 lg:px-10 lg:py-16">
          <PageHeader kicker="Informe trimestral" titulo={informe.titulo} meta={informe.meta}>{informe.lede}</PageHeader>

          <div className="no-print mt-6 flex flex-wrap gap-3">
            <a href={pdf} download className="atlas-button">Descargar informe (PDF)</a>
            <Link href="/datos-metodologia/" className="atlas-button">Metodología</Link>
            <Link href="/informes/" className="atlas-button">Todos los informes</Link>
          </div>

          <div className="mt-10 grid gap-x-12 lg:grid-cols-[200px_1fr]">
            <nav aria-label="Secciones del informe" className="no-print hidden lg:block">
              <ul className="sticky top-24 space-y-2 font-mono text-[12px]">
                {indice.map(([id, t]) => (
                  <li key={id}><a href={`#${id}`} className="text-oep-ink/60 hover:text-oep-emerald">{t}</a></li>
                ))}
              </ul>
            </nav>

            <div className="min-w-0 space-y-14">
              <section aria-label="Resumen">
                <h2 className="print-resumen-title">Resumen ejecutivo</h2>
                <dl className="report-kpis kpi-grid grid gap-px border border-oep-line bg-oep-line" style={{ ['--cols' as string]: K.length }}>
                  {K.map((k) => (
                    <div key={k.label} className="bg-oep-paper p-4">
                      <dt className="font-mono text-[11px] uppercase tracking-[0.1em] text-oep-ink/55">{k.label}</dt>
                      <dd className="oep-headline tabular mt-2 text-[22px] leading-7">{k.valor}</dd>
                      <dd className="mt-1 text-[12px] text-oep-ink/60">{k.delta}</dd>
                    </div>
                  ))}
                </dl>
                <ol className="mt-8 max-w-prose list-decimal space-y-3 pl-5 text-[16px] leading-7 text-oep-ink/80">
                  {informe.resumen.map((t) => <li key={t}>{t}</li>)}
                </ol>
              </section>

              {informe.secciones.map((s) => (
                <Seccion key={s.id} id={s.id} kicker={s.kicker} titulo={s.titulo} intro={s.intro} esquema={s.esquema} tabla={s.tabla} tablaNota={s.tablaNota}>
                  {s.bloques.map((b, i) => (
                    <div key={i}>
                      {b.figs.length === 3 ? (
                        <div className="report-trio grid gap-x-6 md:grid-cols-3">{b.figs.map((k) => chart(k, { anchoPrint: 205 }))}</div>
                      ) : (
                        b.figs.map((k) => chart(k, { ref: b.ref }))
                      )}
                      {b.nota && <p className="fig-notes"><b>Nota.</b> {b.nota}</p>}
                      {b.texto && <Significa>{b.texto}</Significa>}
                    </div>
                  ))}
                  {s.como && <Como>{s.como}</Como>}
                </Seccion>
              ))}

              <section className="anexo-print report-section" aria-hidden="true">
                <p className="oep-kicker">Anexo</p>
                <h2 className="oep-headline mt-3">Cómo lo calculamos</h2>
                <dl>
                  {informe.secciones.filter((x) => x.como).map((x) => (
                    <div key={x.id}><dt>{x.kicker.split(' · ')[1]}</dt><dd>{x.como}</dd></div>
                  ))}
                </dl>
              </section>

              <section id="notas" className="report-section scroll-mt-24 border-t border-oep-line pt-10">
                <p className="oep-kicker">Notas</p>
                <h2 className="oep-headline mt-3 text-[26px] leading-8 lg:text-[30px] lg:leading-9">Cómo leer este informe</h2>
                <ul className="mt-4 max-w-prose list-disc space-y-2 pl-5 text-[14px] leading-6 text-oep-ink/75">
                  {informe.notas.map((t) => <li key={t}>{t}</li>)}
                  <li>
                    Los datos de origen y el método están en{' '}
                    <Link href="/datos-metodologia/" className="underline underline-offset-4">Datos y metodología</Link>.
                  </li>
                </ul>
              </section>
            </div>
          </div>
        </div>
      </main>
      {/* Contraportada del PDF: QR a oep-chile.com */}
      <section className="print-qr" aria-hidden="true">
        <div className="print-qr__box" dangerouslySetInnerHTML={{ __html: QR_SVG }} />
        <p className="print-qr__url">oep-chile.com</p>
      </section>
      <Footer />
    </>
  );
}
