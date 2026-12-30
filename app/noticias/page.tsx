import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PageHeader from '@/components/PageHeader';

export const metadata: Metadata = {
  title: 'Noticias',
  description:
    'Apariciones del Observatorio Económico de Permisos en prensa y en la conversación pública sobre inversión, permisos y empleo.',
};

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const pdfUrl5 = `${basePath}/noticias/el-mercurio-ingreso-proyectos-seia-2026-12-29.pdf`;
const previewUrl5 = `${basePath}/noticias/el-mercurio-ingreso-proyectos-seia-2026-12-29.jpg`;
const pdfUrl4 = `${basePath}/noticias/el-mercurio-los-bronces-inversion-record-2026-12-22.pdf`;
const previewUrl4 = `${basePath}/noticias/el-mercurio-los-bronces-inversion-record-2026-12-22.jpg`;
const laTerceraUrl = 'https://www.latercera.com/opinion/noticia/los-bronces-y-su-impacto-en-la-agilizacion-de-permisos/';
const previewUrl3 = `${basePath}/noticias/la-tercera-los-bronces-2026-12-24.jpg?v=1`; // ponytail: ?v=1 bypasses a 404 Cloudflare cached during deploy
const pdfUrl2 = `${basePath}/noticias/el-mercurio-permisologia-2027-2026-11-02.pdf`;
const previewUrl2 = `${basePath}/noticias/el-mercurio-permisologia-2027-2026-11-02.jpg`;
const pdfUrl = `${basePath}/noticias/el-mercurio-record-inversion-seia-2026-09-26.pdf`;
const previewUrl = `${basePath}/noticias/el-mercurio-record-inversion-seia-2026-09-26.jpg`;

export default function Noticias() {
  return (
    <>
      <Header />
      <main className="min-h-screen">
        <div className="mx-auto max-w-content px-6 py-12 lg:px-10 lg:py-16">
          <PageHeader kicker="Noticias" titulo="OEP en la conversación pública" meta="prensa y apariciones">
            Selección de entrevistas, menciones y análisis del observatorio publicados en medios.
          </PageHeader>

          <article className="mt-10 border-y border-oep-line py-8 lg:py-10">
            <div className="grid gap-8 lg:grid-cols-[minmax(280px,0.72fr)_minmax(0,1.28fr)] lg:gap-12">
              <a
                href={pdfUrl5}
                target="_blank"
                rel="noreferrer"
                aria-label="Abrir la página de El Mercurio en PDF"
                className="group block overflow-hidden border border-oep-line bg-white"
              >
                <img
                  src={previewUrl5}
                  alt="Portada de Economía y Negocios de El Mercurio con el reportaje sobre la caída en el ingreso de proyectos al SEIA"
                  width="1100"
                  height="1424"
                  className="h-auto w-full transition-opacity duration-nav group-hover:opacity-90"
                />
              </a>

              <div className="flex flex-col">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[12px] uppercase tracking-[0.12em] text-oep-ink/55">
                  <span className="text-oep-copper-dark">En prensa</span>
                  <span>El Mercurio · Economía y Negocios</span>
                  <time dateTime="2026-12-29">29.12.2026</time>
                </div>

                <h2 className="oep-headline mt-5 max-w-3xl text-[clamp(28px,3.2vw,48px)] leading-[1.06]">
                  Los proyectos de inversión que inician su evaluación disminuyen, pese a montos récord de 2026
                </h2>

                <p className="mt-6 max-w-2xl text-[16px] leading-7 text-oep-ink/70">
                  El Mercurio revisa el contraste entre el récord de inversión aprobada en el SEIA y la caída en el número de proyectos que ingresan a evaluación: 266 entre enero y septiembre, frente a 475 en todo 2025. Jorge Valverde, fundador del OEP, lo lee como una señal de menor optimismo de los inversionistas y lo vincula con los datos de inversión trimestral del Banco Central.
                </p>

                <blockquote className="mt-7 max-w-2xl border-l-2 border-oep-emerald pl-5">
                  <p className="font-display text-[22px] font-semibold leading-8 tracking-tight text-oep-ink">
                    “Estas cifras son preocupantes, porque revelan un menor optimismo por parte de los inversionistas, ya que la entrada de proyectos da cuenta de las expectativas sobre el futuro”.
                  </p>
                  <footer className="mt-3 font-mono text-[12px] uppercase tracking-[0.1em] text-oep-ink/55">
                    Jorge Valverde · fundador del OEP
                  </footer>
                </blockquote>

                <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
                  <a
                    href={pdfUrl5}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center justify-center rounded-md bg-oep-ink px-5 text-[14px] font-semibold text-white transition-colors duration-nav hover:bg-oep-emerald"
                  >
                    Leer artículo en PDF
                  </a>
                  <a
                    href={pdfUrl5}
                    download
                    className="text-[14px] font-semibold text-oep-ink underline decoration-oep-line underline-offset-4 hover:text-oep-emerald"
                  >
                    Descargar · 1 página
                  </a>
                </div>

                <p className="oep-source mt-6">Fuente: El Mercurio, Economía y Negocios, martes 29 de diciembre de 2026.</p>
              </div>
            </div>
          </article>

          <article className="mt-10 border-y border-oep-line py-8 lg:py-10">
            <div className="grid gap-8 lg:grid-cols-[minmax(280px,0.72fr)_minmax(0,1.28fr)] lg:gap-12">
              <a
                href={laTerceraUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="Abrir la columna en La Tercera"
                className="group block overflow-hidden border border-oep-line bg-white"
              >
                <img
                  src={previewUrl3}
                  alt="Columna de Jorge Valverde en La Tercera: Los Bronces y su impacto en la agilización de permisos"
                  width="1100"
                  height="2428"
                  className="h-auto w-full transition-opacity duration-nav group-hover:opacity-90"
                />
              </a>

            <div className="flex flex-col">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[12px] uppercase tracking-[0.12em] text-oep-ink/55">
                <span className="text-oep-copper-dark">Columna</span>
                <span>La Tercera · Opinión</span>
                <time dateTime="2026-12-24">24.12.2026</time>
              </div>

              <h2 className="oep-headline mt-5 max-w-3xl text-[clamp(28px,3.2vw,48px)] leading-[1.06]">
                Los Bronces y su impacto en la agilización de permisos
              </h2>

              <p className="mt-6 max-w-2xl text-[16px] leading-7 text-oep-ink/70">
                En una columna en La Tercera, Jorge Valverde, director ejecutivo del OEP, sostiene que el caso Los
                Bronces muestra que el problema no fue la falta de exigencias previas, sino el cumplimiento posterior.
                Plantea tres condiciones para que las declaraciones juradas de la nueva Ley Marco de Autorizaciones
                Sectoriales funcionen: fiscalización efectiva, sanción oportuna y confianza según historial, junto con
                publicar datos sobre las declaraciones recibidas, fiscalizadas y revocadas.
              </p>

              <div className="mt-8">
                <a
                  href={laTerceraUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center justify-center rounded-md bg-oep-ink px-5 text-[14px] font-semibold text-white transition-colors duration-nav hover:bg-oep-emerald"
                >
                  Leer columna en La Tercera
                </a>
              </div>

              <p className="oep-source mt-6">Fuente: La Tercera, Opinión, jueves 24 de diciembre de 2026.</p>
            </div>
            </div>
          </article>

          <article className="mt-10 border-y border-oep-line py-8 lg:py-10">
            <div className="grid gap-8 lg:grid-cols-[minmax(280px,0.72fr)_minmax(0,1.28fr)] lg:gap-12">
              <a
                href={pdfUrl4}
                target="_blank"
                rel="noreferrer"
                aria-label="Abrir la página de El Mercurio en PDF"
                className="group block overflow-hidden border border-oep-line bg-white"
              >
                <img
                  src={previewUrl4}
                  alt="Página B3 de Economía y Negocios de El Mercurio sobre la paralización de Los Bronces y el récord de inversión aprobada"
                  width="1100"
                  height="1557"
                  className="h-auto w-full transition-opacity duration-nav group-hover:opacity-90"
                />
              </a>

              <div className="flex flex-col">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[12px] uppercase tracking-[0.12em] text-oep-ink/55">
                  <span className="text-oep-copper-dark">En prensa</span>
                  <span>El Mercurio · Economía y Negocios</span>
                  <time dateTime="2026-12-22">22.12.2026</time>
                </div>

                <h2 className="oep-headline mt-5 max-w-3xl text-[clamp(28px,3.2vw,48px)] leading-[1.06]">
                  Paralización de Los Bronces: expertos ven impacto acotado en crecimiento mensual, pero advierten sobre efectos indirectos
                </h2>

                <p className="mt-6 max-w-2xl text-[16px] leading-7 text-oep-ink/70">
                  En la cobertura de El Mercurio sobre la paralización temporal de Los Bronces, Jorge Valverde, fundador del OEP, cuantifica el costo de un mes de detención en producción de cobre y recaudación fiscal. La misma página aborda el récord de casi US$ 60 mil millones en inversiones con aprobación ambiental en 2026 y cuándo se notarán en el empleo.
                </p>

                <blockquote className="mt-7 max-w-2xl border-l-2 border-oep-emerald pl-5">
                  <p className="font-display text-[22px] font-semibold leading-8 tracking-tight text-oep-ink">
                    “Unos US$ 184 millones en cobre que no se produce... el Estado dejaría de recaudar aproximadamente US$ 60 millones”.
                  </p>
                  <footer className="mt-3 font-mono text-[12px] uppercase tracking-[0.1em] text-oep-ink/55">
                    Jorge Valverde · fundador del OEP
                  </footer>
                </blockquote>

                <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
                  <a
                    href={pdfUrl4}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center justify-center rounded-md bg-oep-ink px-5 text-[14px] font-semibold text-white transition-colors duration-nav hover:bg-oep-emerald"
                  >
                    Leer artículo en PDF
                  </a>
                  <a
                    href={pdfUrl4}
                    download
                    className="text-[14px] font-semibold text-oep-ink underline decoration-oep-line underline-offset-4 hover:text-oep-emerald"
                  >
                    Descargar · 2 páginas
                  </a>
                </div>

                <p className="oep-source mt-6">Fuente: El Mercurio, Economía y Negocios, martes 22 de diciembre de 2026.</p>
              </div>
            </div>
          </article>

          <article className="mt-10 border-y border-oep-line py-8 lg:py-10">
            <div className="grid gap-8 lg:grid-cols-[minmax(280px,0.72fr)_minmax(0,1.28fr)] lg:gap-12">
              <figure>
                <div className="aspect-video w-full overflow-hidden border border-oep-line bg-oep-ink">
                  <iframe
                    src="https://www.youtube-nocookie.com/embed/2IPvrTZ6ix0?start=1222&end=1285"
                    title="Francisco Vidal cita el estudio del OEP en Ahora es Cuando, Radio Infinita (3 de noviembre de 2026)"
                    loading="lazy"
                    allow="encrypted-media; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                    className="h-full w-full"
                  />
                </div>
                <figcaption className="mt-3 flex flex-col gap-1">
                  <a
                    href="https://youtu.be/2IPvrTZ6ix0?t=1222"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[14px] font-semibold text-oep-ink underline decoration-oep-line underline-offset-4 hover:text-oep-emerald"
                  >
                    Ver en YouTube desde el minuto 20:22
                  </a>
                  <span className="oep-source">Fragmento: Radio Infinita, Ahora es Cuando, 3 nov 2026</span>
                </figcaption>
              </figure>

              <div className="flex flex-col">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[12px] uppercase tracking-[0.12em] text-oep-ink/55">
                  <span className="text-oep-copper-dark">En radio</span>
                  <span>Radio Infinita · Ahora es Cuando</span>
                  <time dateTime="2026-11-03">03.11.2026</time>
                </div>

                <h2 className="oep-headline mt-5 max-w-3xl text-[clamp(28px,3.2vw,48px)] leading-[1.06]">
                  Francisco Vidal cita el estudio del OEP en Radio Infinita
                </h2>

                <p className="mt-6 max-w-2xl text-[16px] leading-7 text-oep-ink/70">
                  En el segmento “Segundo Piso” de Ahora es Cuando, Francisco Vidal se refirió al estudio del
                  OEP sobre la demora entre la aprobación ambiental y la concreción de las grandes inversiones, y mencionó a
                  Jorge Valverde y al Observatorio Económico de Permisos. Señaló que esas inversiones, sobre todo
                  en minería y energía, tardan entre 2 y 4 años en materializarse y representan unos 120 mil empleos.
                </p>

                <div className="mt-8">
                  <Link
                    href="/informes/2026-t3/"
                    className="inline-flex min-h-11 items-center justify-center rounded-md bg-oep-ink px-5 text-[14px] font-semibold text-white transition-colors duration-nav hover:bg-oep-emerald"
                  >
                    Lee el estudio
                  </Link>
                </div>
              </div>
            </div>
          </article>

          <article className="mt-10 border-y border-oep-line py-8 lg:py-10">
            <div className="grid gap-8 lg:grid-cols-[minmax(280px,0.72fr)_minmax(0,1.28fr)] lg:gap-12">
              <a
                href={pdfUrl2}
                target="_blank"
                rel="noreferrer"
                aria-label="Abrir la página de El Mercurio en PDF"
                className="group block overflow-hidden border border-oep-line bg-white"
              >
                <img
                  src={previewUrl2}
                  alt="Página de Economía y Negocios de El Mercurio con el reportaje sobre la permisología y la inversión en 2027"
                  width="1322"
                  height="1654"
                  className="h-auto w-full transition-opacity duration-nav group-hover:opacity-90"
                />
              </a>

              <div className="flex flex-col">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[12px] uppercase tracking-[0.12em] text-oep-ink/55">
                  <span className="text-oep-copper-dark">En prensa</span>
                  <span>El Mercurio · Economía y Negocios</span>
                  <time dateTime="2026-11-02">02.11.2026</time>
                </div>

                <h2 className="oep-headline mt-5 max-w-3xl text-[clamp(28px,3.2vw,48px)] leading-[1.06]">
                  ¿Reactivación en 2027? El flujo de nuevas inversiones que desafía la gestión de la “permisología”
                </h2>

                <p className="mt-6 max-w-2xl text-[16px] leading-7 text-oep-ink/70">
                  El Mercurio recoge la mirada del OEP sobre el ingreso de nuevos proyectos a evaluación ambiental en 2026 y los plazos que separan su aprobación de la inversión efectiva, en un reportaje que cuenta con la participación de Jorge Valverde, fundador y director ejecutivo del observatorio.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
                  <a
                    href={pdfUrl2}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center justify-center rounded-md bg-oep-ink px-5 text-[14px] font-semibold text-white transition-colors duration-nav hover:bg-oep-emerald"
                  >
                    Leer artículo en PDF
                  </a>
                  <a
                    href={pdfUrl2}
                    download
                    className="text-[14px] font-semibold text-oep-ink underline decoration-oep-line underline-offset-4 hover:text-oep-emerald"
                  >
                    Descargar · 1 página
                  </a>
                </div>

                <p className="oep-source mt-6">
                  Fuente: El Mercurio, Economía y Negocios, lunes 2 de noviembre de 2026.
                </p>
              </div>
            </div>
          </article>

          <article className="mt-10 border-y border-oep-line py-8 lg:py-10">
            <div className="grid gap-8 lg:grid-cols-[minmax(280px,0.72fr)_minmax(0,1.28fr)] lg:gap-12">
              <a
                href={pdfUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="Abrir la página de El Mercurio en PDF"
                className="group block overflow-hidden border border-oep-line bg-white"
              >
                <img
                  src={previewUrl}
                  alt="Página de Economía y Negocios de El Mercurio con una entrevista a Jorge Valverde"
                  width="1100"
                  height="2066"
                  className="h-auto w-full transition-opacity duration-nav group-hover:opacity-90"
                />
              </a>

              <div className="flex flex-col">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[12px] uppercase tracking-[0.12em] text-oep-ink/55">
                  <span className="text-oep-copper-dark">En prensa</span>
                  <span>El Mercurio · Economía y Negocios</span>
                  <time dateTime="2026-09-26">26.09.2026</time>
                </div>

                <h2 className="oep-headline mt-5 max-w-3xl text-[clamp(28px,3.2vw,48px)] leading-[1.06]">
                  Los proyectos que esperan visto bueno ambiental para llegar a un récord de casi US$ 50 mil
                  millones en inversiones aprobadas este año
                </h2>

                <p className="mt-6 max-w-2xl text-[16px] leading-7 text-oep-ink/70">
                  El Mercurio consultó a Jorge Valverde, economista, fundador y director ejecutivo del OEP,
                  sobre cuándo la inversión ambientalmente aprobada durante 2026 podría traducirse en demanda
                  laboral. La nota revisa el récord de US$ 43.049 millones aprobados hasta el 25 de septiembre y
                  las iniciativas que aún podrían completar su evaluación durante el año.
                </p>

                <blockquote className="mt-7 max-w-2xl border-l-2 border-oep-emerald pl-5">
                  <p className="font-display text-[22px] font-semibold leading-8 tracking-tight text-oep-ink">
                    “¿Cuándo se notará la demanda laboral de la inversión aprobada este año? En el mejor de los
                    casos, a fines de 2027, con mayor seguridad a principios de 2028”.
                  </p>
                  <footer className="mt-3 font-mono text-[12px] uppercase tracking-[0.1em] text-oep-ink/55">
                    Jorge Valverde · fundador del OEP
                  </footer>
                </blockquote>

                <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
                  <a
                    href={pdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center justify-center rounded-md bg-oep-ink px-5 text-[14px] font-semibold text-white transition-colors duration-nav hover:bg-oep-emerald"
                  >
                    Leer artículo en PDF
                  </a>
                  <a
                    href={pdfUrl}
                    download
                    className="text-[14px] font-semibold text-oep-ink underline decoration-oep-line underline-offset-4 hover:text-oep-emerald"
                  >
                    Descargar · 1 página
                  </a>
                </div>

                <p className="oep-source mt-6">
                  Fuente: El Mercurio, Economía y Negocios, sábado 26 de septiembre de 2026.
                </p>
              </div>
            </div>
          </article>
        </div>
      </main>
      <Footer />
    </>
  );
}
