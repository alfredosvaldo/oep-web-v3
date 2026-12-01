import Link from 'next/link';
import { FEATURED_REPORT_COVER, LATEST_REPORT } from '@/lib/informes';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';

export default function FeaturedReport() {
  const informe = LATEST_REPORT;
  const href = `/informes/${informe.slug}/`;

  return (
    <section className="featured-report" aria-labelledby="featured-report-title">
      <div className="featured-report__inner">
        <Link href={href} className="featured-report__cover" aria-label={`Leer el informe trimestral ${informe.periodo}`}>
          <img src={`${BASE}${FEATURED_REPORT_COVER}`} alt={`Portada del informe trimestral OEP ${informe.periodo}: infraestructura en construcción`} width="1060" height="1500" />
        </Link>
        <div className="featured-report__copy">
          <p className="featured-report__eyebrow">Informe destacado · {informe.periodo}</p>
          <h2 id="featured-report-title">La inversión calificada marca un récord</h2>
          <p className="featured-report__description">{informe.lede}</p>
          <p className="featured-report__topics">Inversión y grandes proyectos · Tiempos y costos de los permisos · Inicio de obras</p>
          <div className="featured-report__actions">
            <Link href={href} className="featured-report__read">Leer informe <span aria-hidden="true">↗</span></Link>
            <a href={`${BASE}/informes/OPE-informe-${informe.periodo}.pdf`} className="featured-report__download" download>Descargar PDF <span>17 páginas</span><span aria-hidden="true">↓</span></a>
          </div>
        </div>
      </div>
    </section>
  );
}
