/**
 * Informes trimestrales del OPE. Un informe = una entrada de REPORTS + sus CSV en
 * public/data/informes/<slug>/ (los genera el pipeline R, un CSV por figura).
 * Para sumar un trimestre: copiar los CSV, agregar una entrada y correr scripts/build-report-pdf.sh.
 * Las cifras de los KPI salen de los CSV (components/InformeView.tsx); el texto es editorial.
 */

export type Tipo = 'bar' | 'line' | 'stacked';

export interface Fig {
  file: string;
  n: string;
  titulo: string;
  tipo: Tipo;
  unidad?: string;
  altura?: number;
  max?: number;
  refLinea?: number;
  refTexto?: string;
  fuente?: 'seia' | 'sma';
  /** Explicación breve de cómo leer el gráfico. */
  leer?: string;
  etiquetas?: boolean;
}

/** Catálogo de figuras: misma numeración y mismo diseño en todos los informes. */
export const FIGS: Record<string, Fig> = {
  f01: { file: 'fig01_proyectos.csv', n: '1', titulo: 'Proyectos ingresados y calificados por trimestre', tipo: 'line', unidad: 'proyectos' },
  f02: { file: 'fig02_inversion.csv', n: '2', titulo: 'Inversión ingresada y calificada (US$ MM)', tipo: 'bar', unidad: 'US$ MM' },
  f03: { file: 'fig03_dias.csv', n: '3', titulo: 'Días promedio de tramitación, por trimestre de calificación', tipo: 'line', unidad: 'días' },
  f04: { file: 'fig04_dias_tipo.csv', n: '4', titulo: 'Días promedio por tipo de proyecto (línea: plazo legal EIA)', tipo: 'line', unidad: 'días', refLinea: 180, refTexto: 'Plazo legal EIA: 180 días' },
  f05: { file: 'fig05_estados_pct.csv', n: '5', titulo: 'Distribución de las resoluciones del trimestre (%)', tipo: 'stacked', unidad: '%', max: 100, altura: 440 },
  f06: { file: 'fig06_proyectos_region.csv', n: '6', titulo: 'Proyectos ingresados por región', tipo: 'stacked', unidad: 'proyectos', altura: 380 },
  f07: { file: 'fig07_inversion_region.csv', n: '7', titulo: 'Inversión ingresada por región (US$ MM)', tipo: 'stacked', unidad: 'US$ MM', altura: 380 },
  f08: { file: 'fig08_proyectos_sector.csv', n: '8', titulo: 'Proyectos ingresados por sector', tipo: 'stacked', unidad: 'proyectos', altura: 380 },
  f09: { file: 'fig09_inversion_sector.csv', n: '9', titulo: 'Inversión ingresada por sector (US$ MM)', tipo: 'stacked', unidad: 'US$ MM', altura: 380 },
  f10: { file: 'fig10_concentracion.csv', n: '10', titulo: 'Porcentaje de la inversión ingresada aportado por el 10% de mayores proyectos', tipo: 'line', unidad: '%' },
  f11: { file: 'fig11_costo_trimestral.csv', n: '11', titulo: 'Costo trimestral de la tramitación ambiental, funding 50% (US$ MM)', tipo: 'bar', unidad: 'US$ MM' },
  f12a: { file: 'fig12a_costo_funding100.csv', n: '12a', titulo: 'Funding 100%', tipo: 'stacked', unidad: 'US$ MM', altura: 280 },
  f12s: { file: 'fig12b_costo_funding50.csv', n: '12s', titulo: 'Costo de la tramitación ambiental por trimestre, según componente (US$ MM, funding 50%)', tipo: 'stacked', unidad: 'US$ MM', altura: 300, fuente: 'seia', leer: 'Cada barra suma el costo de oportunidad de la inversión inmovilizada mientras estuvieron en evaluación todos los proyectos calificados (aprobados y rechazados) en el trimestre. Costo legal: hasta el plazo legal. Sobrecosto: entre el plazo legal y la mediana histórica del sector. Exceso: lo que supera esa mediana. Supone que la mitad de la inversión se financia con capital que podría rendir su costo de capital (WACC).' },
  f12b: { file: 'fig12b_costo_funding50.csv', n: '12b', titulo: 'Funding 50% (base)', tipo: 'stacked', unidad: 'US$ MM', altura: 280 },
  f12c: { file: 'fig12c_costo_funding20.csv', n: '12c', titulo: 'Funding 20%', tipo: 'stacked', unidad: 'US$ MM', altura: 280 },
  f17a: { file: 'fig17a_empleo_intensidad.csv', n: '17a', titulo: 'Intensidad de empleo declarada, por año de ingreso (trabajadores por US$ millón de 2026)', tipo: 'line', unidad: 'trab./US$ MM' },
  f17b: { file: 'fig17b_empleo_pendiente.csv', n: '17b', titulo: 'Stock de empleo declarado esperando obras, al cierre del trimestre', tipo: 'bar', unidad: 'trabajadores', altura: 215, leer: 'Stock acumulado: dotación de construcción declarada de los proyectos en calificación y de los aprobados en los últimos cinco años sin inicio de obras.' },
  f17c: { file: 'fig17c_empleo_materializacion.csv', n: '17c', titulo: 'Flujo: empleo declarado de los proyectos que inician obras en cada trimestre', tipo: 'bar', unidad: 'trabajadores', altura: 215, leer: 'Mide solo los proyectos que comienzan obras en cada trimestre; no es el stock de la figura anterior, por eso los órdenes de magnitud difieren. Incluye factor de expansión 3 por cobertura parcial del registro de inicios de obra.' },
  f13: { file: 'fig13_costo_sectorial_cohorte.csv', n: '13', titulo: 'Costo sectorial por cohorte de RCA: realizado y latente (US$ MM)', tipo: 'stacked', unidad: 'US$ MM', altura: 290, fuente: 'sma', leer: 'Cada barra es una cohorte: los proyectos aprobados (RCA) en ese trimestre. Verde: costo de oportunidad de la espera entre la RCA y el inicio de obras, para los que ya empezaron. Naranja: costo acumulado hasta el corte por los que siguen sin reportar inicio de obras. Es costo de oportunidad de la inversión inmovilizada (WACC sectorial, funding 50%), no gasto efectivo, y no usa factor de expansión.' },
  f14: { file: 'fig14_dias_construccion.csv', n: '14', titulo: 'Días desde la RCA hasta el inicio de obras, por trimestre de inicio', tipo: 'line', unidad: 'días', fuente: 'sma', leer: 'Promedio de días entre la RCA y el inicio de obras reportado, agrupado por trimestre de inicio. Si no se reportaron inicios para un tipo de proyecto, no existe un promedio: la ausencia de dato no equivale a cero días. Los puntos EIA son promedios observados; la línea que los une no representa observaciones en los trimestres sin dato. Con pocos proyectos, el promedio puede variar mucho.' },
  f15: { file: 'fig15_costo_cohorte_inicio_obras.csv', n: '15', titulo: 'Costo total por cohorte de inicio de obras (US$ MM)', tipo: 'stacked', unidad: 'US$ MM', fuente: 'sma', leer: 'Costo de oportunidad total (funding 50%, con factor de expansión 1,5 por cobertura parcial de la SMA) de los proyectos que inician obras en cada trimestre: lo que costó el camino completo desde el ingreso al SEIA hasta el inicio de obras. El costo se calcula sobre la inversión declarada de cada proyecto (inversión × tasa de costo de capital × tiempo de espera), por eso los trimestres con megaproyectos pesan más. Azul: tramitación ambiental. Naranja: espera sectorial, entre la RCA y el inicio de obras.' },
  f15s: { file: 'fig15s_stock_espera.csv', n: '15s', titulo: 'Costo de oportunidad de los permisos sectoriales acumulado por los proyectos con RCA que aún no inician obras, al cierre de cada trimestre (US$ MM)', tipo: 'stacked', unidad: 'US$ MM', altura: 280, fuente: 'sma', leer: 'Cada barra es una foto al cierre del trimestre: suma el costo de oportunidad de los permisos sectoriales (el tiempo entre la RCA y la construcción) acumulado desde la RCA hasta esa fecha por todos los proyectos con RCA de los últimos cinco años que aún no reportaban inicio de obras. El color indica hace cuánto se aprobaron. Un proyecto sale de la barra cuando inicia obras. Costo de oportunidad (WACC sectorial, funding 50%), no gasto efectivo; sin factor de expansión.' },
  f15d: { file: 'fig15d_devengado_trimestre.csv', n: '15d', titulo: 'Costo de oportunidad de los permisos sectoriales devengado en cada trimestre por los proyectos con RCA que aún no iniciaban obras (US$ MM)', tipo: 'stacked', unidad: 'US$ MM', altura: 300, fuente: 'sma', leer: 'Cada barra suma lo que costó esperar durante ese trimestre (inversión × costo de capital × días de espera dentro del trimestre) a todos los proyectos con RCA de los últimos cinco años que aún no habían iniciado obras (costo de oportunidad de los permisos sectoriales: el tiempo entre la RCA y la construcción). El color separa a los que después iniciaron obras de los que siguen sin inicio reportado. Costo de oportunidad (WACC sectorial, funding 50%), no gasto efectivo; sin factor de expansión.' },
  f15e: { file: 'fig15e_stock_dual.csv', n: '15e', titulo: 'Costo de oportunidad acumulado de los permisos en proceso, al cierre de cada trimestre (US$ MM)', tipo: 'stacked', unidad: 'US$ MM', altura: 420, fuente: 'sma', leer: 'Cada barra es una foto al cierre del trimestre y suma dos stocks en la misma unidad. Azul: costo de oportunidad de los permisos ambientales, acumulado desde la presentación por los proyectos que aún estaban en evaluación. Naranja: costo de oportunidad de los permisos sectoriales (el tiempo entre la RCA y la construcción), acumulado desde la RCA por los proyectos aprobados que aún no reportaban inicio de obras (RCA de los últimos cinco años). Costo de oportunidad (WACC sectorial, funding 50%), no gasto efectivo; sin factor de expansión.' },
  f15r: { file: 'fig15r_realizado_inicio.csv', n: '15r', titulo: 'Costo de oportunidad de los permisos sectoriales (tiempo entre RCA y construcción) de los proyectos que iniciaron obras, por trimestre de inicio (US$ MM)', tipo: 'bar', unidad: 'US$ MM', altura: 260, fuente: 'sma', leer: 'Cada barra suma, para los proyectos que reportaron inicio de obras a la SMA en el trimestre, el costo de oportunidad de los permisos sectoriales (el tiempo entre su RCA y la construcción). Es un costo ya realizado, con el mismo método que el resto de las figuras de costo y sin factor de expansión.' },
  f16: { file: 'fig16_eps_18m.csv', n: '16', titulo: 'Indicador de Eficiencia de Permisos Sectoriales (EPS): % que inicia obras en 18 meses', tipo: 'bar', unidad: '%', fuente: 'sma', leer: 'Porcentaje de los proyectos aprobados en cada trimestre (cohorte de RCA) que reporta inicio de obras dentro de 18 meses. Solo se muestran las cohortes con al menos 18 meses de seguimiento; las más recientes aún no completan el plazo. Mide únicamente inicios reportados a la SMA, por lo que subestima el nivel real; no usa factor de expansión.', etiquetas: true, max: 50 },
};

export interface Bloque {
  figs: string[];
  /** «Qué significa»: una o dos frases. */
  texto?: string;
  /** Línea chica bajo el bloque (p. ej. aviso de escalas). */
  nota?: string;
  /** Línea de referencia propia de este informe (p. ej. EPS global). */
  ref?: { valor: number; texto: string };
}

export interface Seccion {
  id: string;
  kicker: string;
  titulo: string;
  bloques: Bloque[];
  como?: string;
  /** Párrafo de contexto bajo el título de la sección y, opcional, tabla comparativa. */
  intro?: string;
  /** Esquema de las dos esperas (línea de tiempo) bajo la introducción. */
  esquema?: 'esperas' | 'stock' | 'devengado' | 'pipeline';
  tabla?: { cab: string[]; filas: string[][] };
  /** Nota explicativa que se imprime inmediatamente debajo de la tabla. */
  tablaNota?: string;
}

export interface Informe {
  slug: string;
  periodo: string;
  /** Texto corto para listados: «jul 2026». */
  fecha: string;
  /** Mes y año de publicación: «Octubre 2026». */
  publicado: string;
  meta: string;
  /** Fotografía de portada opcional; el texto y la marca se mantienen vectoriales. */
  portada?: { imagen: string; credito: string };
  titulo: string;
  lede: string;
  descripcion: string;
  resumen: string[];
  secciones: Seccion[];
  notas: string[];
  tags: string[];
}

export const COMO_ACTIVIDAD =
  'Ingresados: por fecha de presentación. Calificados: aprobados y rechazados, por fecha de calificación. Inversión declarada por el titular, en US$ millones.';
export const COMO_TIEMPOS =
  'Días corridos entre presentación y calificación, solo proyectos aprobados o rechazados, promedio simple por trimestre de calificación. Las resoluciones incluyen todos los estados con fecha de calificación.';
export const COMO_TERRITORIO =
  'Región normalizada (variantes de nombres unificadas). Concentración: participación del decil superior por monto, entre proyectos con inversión declarada.';
export const COMO_EMPLEO =
  'Dotación promedio declarada para la fase de construcción en la DIA o EIA: una proyección ex ante del titular, no empleo observado ni creación neta. Se descartan registros con más de 100 trabajadores por US$ millón (errores de extracción). Stock: proyectos en calificación al corte (conciliados con el listado del SEA) y aprobados de los últimos cinco años sin inicio de obras informado a la SMA. Flujo: proyectos que informan inicio de obras en el trimestre, con factor de expansión 3 por cobertura parcial del registro; los stocks se presentan observados.';
export const COMO_COSTO =
  'Costo = inversión × WACC diario sectorial × días. Costo legal: hasta 90 días (DIA) o 180 (EIA). Sobrecosto: hasta la mediana histórica del sector y tipo. Exceso: sobre esa mediana. «Funding» es la fracción de la inversión que se considera inmovilizada. Metodología elaborada junto con SOFOFA.';

export const NOTA_RECALCULO =
  'Los gráficos se recalcularon con el mismo método en todos los informes, a partir de la base depurada de cada trimestre; por eso pueden diferir levemente de lo publicado en su día.';
export const NOTA_SOFOFA = 'La metodología de costo de la tramitación fue elaborada junto con SOFOFA.';
export const NOTA_ESTIMACIONES = 'Estimaciones ex ante de los titulares; no son contrataciones ni inversión ejecutada.';
export const NOTA_DESCARGA = 'Cada gráfico se puede ver como tabla y descargar en CSV o PNG.';
export const NOTA_ORIGINAL = 'El informe original del observatorio incluía además secciones de empleo y de percepción de expertos, que no se reproducen aquí.';

export const LATEST_REPORT: Informe = {
    slug: '2026-t3',
    periodo: '2026-T3',
    fecha: 'oct 2026',
    publicado: 'Octubre 2026',
    meta: 'julio–septiembre 2026',
    portada: { imagen: '/media/informes/2026-t3-portada-infraestructura.png', credito: 'Imagen conceptual generada con IA; no corresponde a un proyecto específico.' },
    titulo: 'Cierre 2026-T3: la inversión calificada marca un récord',
    lede: 'Un solo proyecto de amoníaco explica más de la mitad de los US$ 19.551 millones calificados en el trimestre. Los tiempos de las EIA bajan, pero siguen casi seis veces sobre el plazo legal.',
    descripcion: 'Ingresos y calificaciones, tiempos, costo permisológico y permisos sectoriales del tercer trimestre de 2026, con gráficos interactivos y datos descargables.',
    tags: ['SEIA', 'inversión', 'tiempos', 'costo permisológico', 'permisos sectoriales'],
    resumen: [
      'La entrada de proyectos se recupera: 91 ingresos (+19,7%) y US$ 16.403 millones declarados (+56,2%), tras la caída de 2026-T2.',
      'La inversión calificada llega a US$ 19.551 millones. Un solo proyecto de amoníaco (US$ 11.000 millones, EIA, 756 días) concentra el 56%.',
      'Los tiempos se moderan: 462 días promedio y 1.044 en las EIA (−145 días), todavía 5,8 veces el plazo legal de 180 días.',
      'El empleo declarado para construir sigue pendiente: unos 125 mil puestos en proyectos con RCA sin inicio de obras y unos 61 mil en proyectos que aún no tienen calificación ambiental.',
      'El costo de oportunidad de la tramitación ambiental baja a US$ 1.624 millones (−26%), y el sobrecosto sigue siendo el 72% del total.',
      'Los costos se leen en dos bloques. Realizados: el costo ambiental baja a US$ 1.624 millones y el costo de oportunidad de los permisos sectoriales de los proyectos que iniciaron obras suma US$ 5.647 millones desde 2021. En proceso: al cierre de 2026-T3, 337 proyectos en evaluación y 1.248 con RCA sin obras acumulan US$ 9.929 millones (el tramo sectorial puede sobrestimar).',
    ],
    secciones: [
      {
        id: 'actividad', kicker: '01 · Actividad', titulo: 'Ingresaron más proyectos y mucha más inversión; se calificó un máximo histórico de inversión', como: COMO_ACTIVIDAD,
        bloques: [
          { figs: ['f01'], texto: 'Se ingresaron 91 proyectos y se calificaron 87 (aprobados y rechazados), más que en 2026-T2 (76 y 86). Pese al repunte, el ingreso de proyectos muestra una tendencia a la baja (de unos 120 por trimestre al inicio de la serie a unos 90 en el último año), consistente con un deterioro de las expectativas de inversión; las calificaciones, en cambio, suben.' },
          { figs: ['f02'], texto: 'La inversión calificada supera por segundo trimestre el máximo de la serie. Depende de pocos proyectos: sin el de amoníaco serían unos US$ 8.500 millones, menos de la mitad.' },
        ],
      },
      {
        id: 'tiempos', kicker: '02 · Tiempos', titulo: 'Los tiempos promedio de tramitación disminuyen por una caída importante de los tiempos de las EIA', como: COMO_TIEMPOS,
        bloques: [
          { figs: ['f03'] },
          { figs: ['f04'], texto: 'La EIA promedió 1.044 días y la DIA 387 (+8 días). El informe usa como referencia un plazo legal de 180 días para las EIA y 90 para las DIA.' },
          { figs: ['f05'], nota: 'Proyectos únicos: la base se depura de duplicados y de reingresos, y se conserva el ingreso más reciente de cada proyecto.', texto: 'El 78,2% de las resoluciones del trimestre fueron aprobaciones, bajo el 83,5% de 2026-T2; sube la proporción de desistimientos (16,4%).' },
        ],
      },
      {
        id: 'empleo', kicker: '03 · Empleo', titulo: 'El empleo declarado sigue esperando obras: 125 mil puestos tienen RCA y aún no construyen', como: COMO_EMPLEO,
        bloques: [
          {
            figs: ['f17b'],
            texto: 'Al cierre del trimestre hay 1.307 proyectos con RCA sin inicio de obras reportado, con unos 125 mil empleos declarados. Los 347 que siguen en calificación suman unos 61 mil más: en total, unos 187 mil empleos declarados esperan obras.',
          },
          {
            figs: ['f17c'],
            texto: 'Cada trimestre comienzan obras proyectos que movilizan entre 6 y 26 mil empleos declarados (cerca de 14 mil en 2026-T2); no es el cambio del stock de la figura anterior, sino lo que se materializa. En 2026-T3 se registran 10 proyectos y 2,6 mil empleos, cifra que irá subiendo.',
          },
        ],
      },
      {
        id: 'territorio', kicker: '04 · Territorio y sectores', titulo: 'La Región Metropolitana lidera en número de proyectos, pero la inversión se concentra en Magallanes y Antofagasta', como: COMO_TERRITORIO,
        bloques: [
          { figs: ['f06'] },
          { figs: ['f07'], texto: 'La Región Metropolitana lidera en número (18 proyectos), pero Magallanes concentra la mayor inversión ingresada (cerca de US$ 5.400 millones), seguida de Antofagasta (US$ 3.900 millones). Magallanes lidera por un solo proyecto: Acuario, de producción de amoníaco verde (EIA, US$ 4.700 millones), que explica el 87% de su inversión del trimestre.' },
          { figs: ['f08'] },
          {
            figs: ['f09'],
            nota: '«Otros» es la categoría que el SEA asigna a los proyectos que no clasifica en un sector productivo. En 2026-T3 reúne 11 proyectos y US$ 5.590 millones, de los cuales US$ 4.700 millones son el Proyecto Acuario (producción de amoníaco verde, Magallanes).',
            texto: 'Inmobiliarios encabeza el número (21), mientras la inversión se reparte entre Otros (US$ 5.590 millones, casi todo el Proyecto Acuario) y Minería (US$ 5.343 millones).',
          },
          { figs: ['f10'], texto: 'El 10% de mayores proyectos aporta el 78,7% de la inversión ingresada del trimestre: la cifra agregada depende de pocas iniciativas.' },
        ],
      },
      {
        id: 'guia-costos', kicker: '05 · Cómo leer los costos', titulo: 'Dos bloques para leer el costo: lo que un proyecto ya costó y lo que sigue corriendo',
        esquema: 'pipeline',
        intro: 'Piense en la vida de un proyecto como una tubería con dos tramos: los permisos ambientales (la evaluación en el SEA), que van de la presentación a la RCA, y los permisos sectoriales, que van de la RCA al inicio de obras (el tiempo entre RCA y construcción). Mientras el proyecto sigue dentro de un tramo, su costo de oportunidad continúa corriendo: lo llamamos costo en proceso y solo podemos fotografiarlo al cierre de cada trimestre. Cuando sale del tramo, ya sea con su resolución ambiental o al iniciar obras, su costo queda definido: lo llamamos costo realizado y se anota en el trimestre en que ocurre. Cada tramo tiene así dos cifras, y conviene leerlas en pareja.',
        tabla: { cab: ['', 'Costos realizados (bloque 1)', 'Costos en proceso (bloque 2)'], filas: [
          ['Pregunta', '¿Cuánto costó cada tramo, ya terminado?', '¿Cuánto llevan acumulado los proyectos que aún esperan?'],
          ['Cómo se cuenta', 'En el trimestre en que termina el tramo', 'Foto al cierre de cada trimestre'],
          ['Qué se compara', 'Permisos ambientales y sectoriales, cada uno por su trimestre de término', 'Permisos ambientales y sectoriales, en la misma unidad'],
          ['Sesgo posible¹', 'Ambiental: ninguno conocido. Sectorial: subestima', 'Ambiental: ninguno conocido. Sectorial: sobrestima'],
        ] },
        tablaNota: '¹ Origen del sesgo: el costo sectorial realizado subestima porque omite proyectos que ya iniciaron obras sin reportarlo a la SMA. El costo sectorial en proceso puede sobrestimar porque sigue acumulando espera para esos proyectos y para iniciativas que nunca construirán, mientras no conste su desistimiento o caducidad. En el tramo ambiental no se identifica un sesgo equivalente por falta de reporte de inicio de obras; ello no implica ausencia de otras limitaciones de los datos o del método.',
        bloques: [],
      },
      {
        id: 'costo', kicker: '06 · Costos realizados', titulo: 'Lo que ya costó: los permisos ambientales bajan a US$ 1.624 millones y los sectoriales de quienes construyen suman US$ 5.647 millones',
        intro: 'Este bloque reúne los costos de tramos que ya terminaron. El costo de oportunidad de los permisos ambientales mide la evaluación en el SEA, desde la presentación hasta la resolución, de todos los proyectos calificados en el trimestre, sean aprobados o rechazados. El de los permisos sectoriales (el tiempo entre la RCA y la construcción) mide lo que costó ese tiempo en los proyectos que ya empezaron a construir. El costo de cada proyecto deja de acumularse al terminar el tramo y se asigna a ese trimestre. Los agregados pueden revisarse al incorporarse reportes de inicio de obras. Todos se calculan con un solo escenario de financiamiento, en que la mitad de la inversión es capital que podría rendir su costo de capital.',
        como: COMO_COSTO + ' Costo de oportunidad de los permisos sectoriales realizado: inversión declarada × 50% × WACC diario sectorial × días entre la RCA y el inicio de obras reportado a la SMA, asignado al trimestre de inicio; sin factor de expansión.',
        bloques: [
          { figs: ['f12s'], texto: 'En 2026-T3 los permisos ambientales costaron US$ 1.624 millones, por debajo del máximo de 2026-T2 (US$ 2.197 millones). El sobrecosto (US$ 1.173 millones) es el 72% del total y el costo legal (US$ 382 millones), el 24%.' },
          {
            figs: ['f15r'],
            nota: 'Los inicios de obras se incorporan cuando son reportados a la SMA. Este rezago afecta especialmente a los trimestres recientes: sus cifras pueden aumentar en futuras actualizaciones. Además, los proyectos que ya construyen sin haberlo reportado quedan fuera de este costo realizado (véase la nota de la tabla anterior).',
            texto: 'Cada trimestre se anotan entre US$ 67 y 483 millones, salvo 2024-T4 (US$ 1.061 millones): un proyecto de energía de US$ 2.700 millones, aprobado en 2017, inició obras casi ocho años después. En el último trimestre, 2026-T3, el costo registrado al corte fue de US$ 16,5 millones.',
          },
        ],
      },
      {
        id: 'costo-proceso', kicker: '07 · Costos en proceso', titulo: 'En proceso: US$ 9.929 millones de costo de oportunidad acumulados en proyectos que aún esperan su RCA o su inicio de obras',
        intro: 'Este bloque mira a los proyectos que todavía no terminan su tramo. Como su costo sigue corriendo, no se puede dar por definitivo: lo fotografiamos al cierre de cada trimestre y sumamos lo acumulado hasta ese día. La barra azul son los permisos ambientales de los proyectos aún sin resolución; la barra naranja, los permisos sectoriales de los aprobados que todavía no reportan inicio de obras (el tiempo entre RCA y construcción). Ambas están en la misma unidad, por lo que se pueden sumar.',
        como: 'Stock en evaluación: para cada cierre de trimestre, inversión declarada × 50% × WACC diario sectorial × días desde la presentación hasta el cierre, de los proyectos presentados y aún sin resolución ese día (con fecha de término conocida o aún en calificación). Stock con RCA sin obras: la misma fórmula con los días desde la RCA, para los aprobados en los cinco años previos (plazo de caducidad de la RCA) que no habían reportado inicio de obras. Ninguno usa factor de expansión.',
        bloques: [
          {
            figs: ['f15e'],
            nota: 'El tramo naranja puede sobrestimar: incluye proyectos que nunca iniciarán obras y que aún no se han desistido ni declarado caducados, y proyectos que iniciaron obras sin informarlo a la SMA.',
            texto: 'Al cierre de 2026-T3, 337 proyectos seguían en evaluación ambiental (US$ 3.385 millones de costo de oportunidad acumulado) y 1.248 tenían RCA sin inicio de obras reportado (US$ 6.544 millones). Juntos suman US$ 9.929 millones, 60% más que en 2023-T1 (US$ 6.203 millones). El tramo en evaluación baja desde su máximo de 2025-T3 (US$ 5.700 millones), a medida que se resolvieron proyectos grandes; el tramo con RCA sin obras sigue subiendo.',
          },
        ],
      },
      {
        id: 'sectoriales', kicker: '08 · Permisos sectoriales', titulo: 'Solo uno de cada cuatro proyectos inicia obras dentro de 18 meses',
        como: 'Días sectoriales: de la RCA al inicio de construcción reportado. EPS: proporción de aprobados con inicio de obras dentro de 548 días, solo cohortes con al menos 18 meses de seguimiento (hasta 2025-T1). Ninguna figura de esta sección usa factor de expansión: muestran lo reportado a la SMA.',
        bloques: [
          { figs: ['f14'] },
          {
            figs: ['f16'],
            ref: { valor: 25.7, texto: 'EPS global: 25,7%' },
            nota: 'La última cohorte visible es 2025-T1: las posteriores aún no cumplen 18 meses de seguimiento.',
            texto: 'El EPS global es 25,7% (27,2% en el informe anterior): uno de cada cuatro proyectos aprobados inicia obras dentro de 18 meses. Mide solo hitos reportados a la SMA, así que subestima el nivel real; sirve para comparar cohortes.',
          },
        ],
      },
    ],
    notas: [
      'La base SEIA se depura de duplicados con cada actualización; por eso 2026-T2 se recalcula (76 ingresos y US$ 10.504 millones, frente a 78 y US$ 10.535 millones publicados).',
      'En 2026-T1 la inversión ingresada baja de US$ 24.049 a US$ 18.945 millones: el Parque Eólico Las Lilas (US$ 5.100 millones, Biobío) se desistió al día siguiente y se presentó de nuevo por US$ 510 millones, y la depuración conserva el último ingreso. Las cifras de costo sectorial y de días hasta obras también cambian respecto del informe anterior por la nueva fecha de corte y los reportes que la SMA sumó después.',
      'Las cohortes más recientes están censuradas por la derecha: un proyecto recién aprobado aún no reporta inicio de obras.',
      'Los datos de la SMA apilan tres cortes de transparencia (15 de abril, 30 de junio y 16 de septiembre de 2026): cada corte pierde proyectos del anterior, así que de cada proyecto se conserva su registro más reciente.',
      'Empleo: dotación declarada por los titulares en la DIA o EIA, extraída de los expedientes del SEA (proyectos presentados desde 2010). El stock en calificación se concilia con el listado oficial del SEA al corte: incluye 9 proyectos antiguos reabiertos y excluye uno de 2014 que figura aprobado.',
      NOTA_SOFOFA, NOTA_ESTIMACIONES,
      NOTA_DESCARGA,
    ],
  };

export const FEATURED_REPORT_COVER = '/media/informes/2026-t3-portada.jpg';

export const REPORTS: Informe[] = [
  LATEST_REPORT,
  /* 2026-T2 */
  {
    slug: '2026-t2',
    periodo: '2026-T2',
    fecha: 'jul 2026',
    publicado: 'Julio 2026',
    meta: 'abril–junio 2026',
    titulo: 'Cierre 2026-T2: la inversión calificada se duplica y llega a US$ 16.454 millones',
    lede: 'La inversión ingresada se normaliza tras el salto de 2026-T1, mientras tres megaproyectos de infraestructura empujan la calificación al mayor monto de la serie.',
    descripcion: 'Segundo trimestre de 2026: ingresos y calificaciones, tiempos, costo permisológico y permisos sectoriales.',
    tags: ['SEIA', 'inversión', 'infraestructura', 'costo permisológico'],
    resumen: [
      'Ingresaron 78 proyectos, 12,4% menos que en 2026-T1, mientras las resoluciones subieron de 79 a 86.',
      'La inversión ingresada cayó 56,2% a US$ 10.535 millones; la calificada se duplicó (+100,9%) a US$ 16.454 millones, el mayor monto trimestral de la serie.',
      'Lo lideró la infraestructura: Aguas Marítimas (US$ 5.000 millones), Puerto Exterior de San Antonio (US$ 4.000 millones) y la Línea 8 del Metro (US$ 1.900 millones). Los cinco mayores suman 74,2% de lo calificado.',
      'Los tiempos se moderan a 483 días promedio; la EIA baja a 1.190 días, más de seis veces el plazo legal de 180.',
      'De 1.819 proyectos aprobados, 534 reportan inicio de obras y 1.285 siguen latentes, con US$ 100.764 millones de inversión pendiente.',
    ],
    secciones: [
      {
        id: 'actividad', kicker: '01 · Actividad', titulo: 'Menos ingresos, mucha más inversión calificada', como: COMO_ACTIVIDAD,
        bloques: [
          { figs: ['f01'], texto: 'Se ingresaron 78 proyectos y se calificaron 86, un nivel parecido al promedio de 2025.' },
          { figs: ['f02'], texto: 'La inversión ingresada vuelve a niveles de 2025 (US$ 10.535 millones); la calificada, en cambio, duplica con creces la del trimestre anterior.' },
        ],
      },
      {
        id: 'tiempos', kicker: '02 · Tiempos', titulo: 'Los días de tramitación bajan a 483, pero la EIA sigue muy sobre el plazo legal', como: COMO_TIEMPOS,
        bloques: [
          { figs: ['f03'] },
          { figs: ['f04'], texto: 'La EIA retrocede a 1.190 días y la DIA sube levemente a 379.' },
          { figs: ['f05'], texto: 'Las aprobaciones suben a 80,4% de las resoluciones (75% en 2026-T1) y los no admitidos bajan a 2,8%.' },
        ],
      },
      {
        id: 'territorio', kicker: '03 · Territorio y sectores', titulo: 'Antofagasta y la energía concentran la inversión que ingresa', como: COMO_TERRITORIO,
        bloques: [
          { figs: ['f06'] },
          { figs: ['f07'], texto: 'Antofagasta lidera en número (12 proyectos) y concentra US$ 5.793 millones, más de la mitad de la inversión ingresada.' },
          { figs: ['f08'] },
          { figs: ['f09'], texto: 'Energía reúne US$ 4.286 millones (41% del total), seguida de Minería (US$ 2.907 millones).' },
          { figs: ['f10'], texto: 'El 10% de mayores proyectos aporta el 80,2% de la inversión ingresada, menos que el 88,8% de 2026-T1.' },
        ],
      },
      {
        id: 'costo', kicker: '04 · Costo permisológico', titulo: 'El costo ambiental alcanza US$ 2.197 millones, su máximo reciente', como: COMO_COSTO,
        bloques: [
          { figs: ['f11'], texto: 'Es el costo de oportunidad de la inversión inmovilizada durante la evaluación; 2026-T2 queda al nivel del máximo de 2025-T4.' },
          { figs: ['f12a', 'f12b', 'f12c'], nota: 'Cada panel usa su propia escala: el costo crece en proporción al funding.', texto: 'En el escenario base, el sobrecosto es el componente dominante, con cerca del 80% del total.' },
        ],
      },
      {
        id: 'sectoriales', kicker: '05 · Permisos sectoriales', titulo: 'Menos de un tercio de los aprobados reporta inicio de obras',
        como: 'Días sectoriales: de la RCA al inicio de construcción reportado. EPS: proporción de aprobados con inicio de obras dentro de 548 días, solo cohortes con al menos 18 meses de seguimiento. Factor de expansión muestral 1,5 por cobertura parcial de la SMA.',
        bloques: [
          { figs: ['f13'], texto: 'De 1.819 proyectos aprobados, 534 reportan inicio de obras y 1.285 siguen sin hito, con un costo latente de US$ 6.427 millones.' },
          { figs: ['f14'] },
          { figs: ['f15'] },
          { figs: ['f16'], texto: 'El EPS global es 27,2%: poco más de uno de cada cuatro proyectos inicia obras en 18 meses.' },
        ],
      },
    ],
    notas: [NOTA_RECALCULO, 'Los datos de la SMA corresponden al corte del 30 de junio de 2026.', NOTA_ORIGINAL, NOTA_SOFOFA, NOTA_ESTIMACIONES, NOTA_DESCARGA],
  },
  /* 2026-T1 */
  {
    slug: '2026-t1',
    periodo: '2026-T1',
    fecha: 'abr 2026',
    publicado: 'Abril 2026',
    meta: 'enero–marzo 2026',
    titulo: 'Cierre 2026-T1: la inversión ingresada se dispara tras el 11 de marzo',
    lede: 'Tres megaproyectos explican tres cuartas partes de los US$ 24.166 millones ingresados, y el 76% llegó después del 11 de marzo.',
    descripcion: 'Primer trimestre de 2026: ingresos y calificaciones, tiempos, costo permisológico y permisos sectoriales.',
    tags: ['SEIA', 'inversión', 'minería', 'costo permisológico'],
    resumen: [
      'Ingresaron 91 proyectos, 7,1% menos que en 2025-T4, y las resoluciones bajaron de 109 a 79.',
      'La inversión ingresada subió 182,3% a US$ 24.166 millones, pero por pocas iniciativas: El Abra (US$ 7.500 millones), Escondida (US$ 5.150 millones) y el Parque Eólico Las Lilas (US$ 5.100 millones).',
      'El 76% de esa inversión (US$ 18.322 millones, 23 proyectos) se presentó entre el 12 y el 31 de marzo, un patrón sin precedentes en los traspasos presidenciales anteriores.',
      'Los tiempos siguen altos: 507 días promedio y un salto de la EIA a 1.477 días, cerca de su máximo.',
      'La lectura es una reactivación selectiva de la inversión, más que una mejora estructural del sistema.',
    ],
    secciones: [
      {
        id: 'actividad', kicker: '01 · Actividad', titulo: 'Menos proyectos, pero una inversión ingresada extraordinaria', como: COMO_ACTIVIDAD,
        bloques: [
          { figs: ['f01'], texto: 'Se ingresaron 91 proyectos y se calificaron 79, tras dos trimestres de alta actividad resolutiva.' },
          { figs: ['f02'], texto: 'La inversión ingresada fue la segunda mayor de la serie; la calificada cayó 45,2% a US$ 8.081 millones por menor presencia de megaproyectos.' },
        ],
      },
      {
        id: 'tiempos', kicker: '02 · Tiempos', titulo: 'Las EIA vuelven a rozar su máximo: 1.477 días', como: COMO_TIEMPOS,
        bloques: [
          { figs: ['f03'] },
          { figs: ['f04'], texto: 'La DIA baja a 366 días, pero la EIA salta a 1.477: el alza del promedio se explica casi por completo por las evaluaciones.' },
          { figs: ['f05'], texto: 'Las aprobaciones bajan a 75,5% y los rechazos suben a 5,1%.' },
        ],
      },
      {
        id: 'territorio', kicker: '03 · Territorio y sectores', titulo: 'Antofagasta y Biobío reúnen 83% de la inversión ingresada', como: COMO_TERRITORIO,
        bloques: [
          { figs: ['f06'] },
          { figs: ['f07'], texto: 'Maule lidera en número (17 proyectos). Antofagasta (US$ 14.695 millones) y Biobío (US$ 5.456 millones, gracias a Las Lilas) concentran el 83,4% del monto.' },
          { figs: ['f08'] },
          { figs: ['f09'], texto: 'Minería (US$ 14.196 millones) y Energía (US$ 8.105 millones) explican casi toda la inversión; Inmobiliarios lidera en número (28).' },
          { figs: ['f10'], texto: 'El 10% de mayores proyectos aporta el 89,2% de la inversión ingresada.' },
        ],
      },
      {
        id: 'costo', kicker: '04 · Costo permisológico', titulo: 'El costo ambiental baja a US$ 826 millones', como: COMO_COSTO,
        bloques: [
          { figs: ['f11'], texto: 'Es el costo de oportunidad de la inversión inmovilizada durante la evaluación, en el escenario base de funding 50%.' },
          { figs: ['f12a', 'f12b', 'f12c'], nota: 'Cada panel usa su propia escala: el costo crece en proporción al funding.' },
        ],
      },
      {
        id: 'sectoriales', kicker: '05 · Permisos sectoriales', titulo: 'Los proyectos que inician obras tardan menos desde la RCA',
        como: 'Días sectoriales: de la RCA al inicio de construcción reportado a la SMA. Factor de expansión muestral 1,5 por cobertura parcial de la SMA.',
        bloques: [
          { figs: ['f14'] },
          { figs: ['f15'], texto: 'El costo total de la cohorte que inició obras en 2026-T1 es de US$ 168 millones, entre permisos ambientales y sectoriales.' },
        ],
      },
    ],
    notas: [NOTA_RECALCULO, 'El análisis del timing antes y después del 11 de marzo y los traspasos presidenciales anteriores están en el informe original y no se reproducen aquí.', NOTA_ORIGINAL, NOTA_SOFOFA, NOTA_ESTIMACIONES, NOTA_DESCARGA],
  },
  /* 2025-T4 */
  {
    slug: '2025-t4',
    periodo: '2025-T4',
    fecha: 'ene 2026',
    publicado: 'Enero 2026',
    meta: 'octubre–diciembre 2025',
    titulo: 'Cierre 2025-T4: calificación récord y los tiempos EIA se corrigen',
    lede: 'La inversión calificada marca un nuevo máximo con US$ 14.737 millones, empujada por hidrógeno verde, transmisión y generación en el norte.',
    descripcion: 'Cuarto trimestre de 2025: ingresos y calificaciones, tiempos, concentración y costo permisológico.',
    tags: ['SEIA', 'inversión', 'energía', 'costo permisológico'],
    resumen: [
      'Ingresaron 113 proyectos (+9,7%) y se calificaron 109, por tercer trimestre consecutivo al alza.',
      'La inversión ingresada corrige 12,1% a US$ 9.559 millones; la calificada llega a US$ 14.737 millones, un nuevo máximo.',
      'Lo impulsan el Proyecto Volta de hidrógeno y amoníaco verde (US$ 2.500 millones), la línea HVDC Kimal–Lo Aguirre (US$ 1.480 millones) y proyectos solares y de almacenamiento como Ramaditas (US$ 550 millones).',
      'Los días de tramitación bajan a 486 desde el máximo previo; la EIA cae a 917 días por la normalización del peak anterior.',
      'La aprobación sube a 77,4% y los rechazos bajan a 2,2%.',
    ],
    secciones: [
      {
        id: 'actividad', kicker: '01 · Actividad', titulo: 'El ingreso se reactiva y la calificación sostiene su alza', como: COMO_ACTIVIDAD,
        bloques: [
          { figs: ['f01'], texto: 'Se ingresaron 113 proyectos y se calificaron 109, el mayor nivel de resoluciones desde 2022.' },
          { figs: ['f02'], texto: 'La inversión calificada supera en más de la mitad el promedio de los últimos dos años, por la aprobación de iniciativas de alta complejidad y capital.' },
        ],
      },
      {
        id: 'tiempos', kicker: '02 · Tiempos', titulo: 'Los tiempos se corrigen a 486 días, pero siguen altos', como: COMO_TIEMPOS,
        bloques: [
          { figs: ['f03'] },
          { figs: ['f04'], texto: 'La DIA sube a 396 días y la EIA baja a 917, tras el peak de 2025-T3: la mejora del promedio se debe a la normalización de las EIA.' },
          { figs: ['f05'], texto: 'Las aprobaciones suben de 71,4% a 77,4%; los no admitidos suben a 7,3% y los rechazos bajan a 2,2%.' },
        ],
      },
      {
        id: 'territorio', kicker: '03 · Territorio y sectores', titulo: 'Antofagasta, Atacama y Los Lagos lideran la inversión; Energía domina', como: COMO_TERRITORIO,
        bloques: [
          { figs: ['f06'] },
          { figs: ['f07'], texto: 'Antofagasta (US$ 2.578 millones), Atacama (US$ 1.697 millones) y Los Lagos (US$ 1.447 millones, por los parques eólicos Mirador del Sur y Trumao) concentran la inversión.' },
          { figs: ['f08'] },
          { figs: ['f09'], texto: 'Energía lidera en número (43 proyectos) y en monto (US$ 6.621 millones).' },
          { figs: ['f10'], texto: 'El 10% de mayores proyectos aporta el 64,9% de la inversión ingresada.' },
        ],
      },
      {
        id: 'costo', kicker: '04 · Costo permisológico', titulo: 'El costo ambiental sube a US$ 1.090 millones', como: COMO_COSTO,
        bloques: [
          { figs: ['f11'], texto: 'El costo de oportunidad de la tramitación sube 28,6% respecto de 2025-T3 y marca un máximo de la serie reciente.' },
          { figs: ['f12a', 'f12b', 'f12c'], nota: 'Cada panel usa su propia escala: el costo crece en proporción al funding.', texto: 'En el escenario base, el costo legal es el 23% del total; el resto es sobrecosto.' },
        ],
      },
    ],
    notas: [NOTA_RECALCULO, NOTA_ORIGINAL, NOTA_SOFOFA, NOTA_ESTIMACIONES, NOTA_DESCARGA],
  },
  /* 2025-T3 */
  {
    slug: '2025-t3',
    periodo: '2025-T3',
    fecha: 'oct 2025',
    publicado: 'Octubre 2025',
    meta: 'julio–septiembre 2025',
    titulo: 'Cierre 2025-T3: la inversión calificada alcanza un máximo y los tiempos suben a 533 días',
    lede: 'La inversión ingresada cae a la mitad tras el megaproyecto del trimestre anterior, mientras la calificada llega a US$ 14.266 millones y las EIA se acercan a 1.500 días.',
    descripcion: 'Tercer trimestre de 2025: ingresos y calificaciones, tiempos, concentración y costo permisológico.',
    tags: ['SEIA', 'inversión', 'tiempos', 'costo permisológico'],
    resumen: [
      'Ingresaron 102 proyectos (+7,4%) y se calificaron 105, por segundo trimestre consecutivo al alza.',
      'La inversión ingresada cae 53,5% a US$ 10.531 millones, una reversión esperable tras el proyecto de hidrógeno verde de 2025-T2.',
      'La calificada sube a US$ 14.266 millones, el mayor monto de la serie, con proyectos como las modificaciones operacionales en Minera Escondida (US$ 2.300 millones) y el Parque Fotovoltaico Solar Oriente (US$ 990 millones).',
      'Los días de tramitación llegan a 533, un nuevo máximo; la EIA sube a 1.476 días.',
      'La aprobación baja de 79,5% a 72,5% y los rechazos suben a 3,6%.',
    ],
    secciones: [
      {
        id: 'actividad', kicker: '01 · Actividad', titulo: 'Más ingresos y más calificaciones, con un salto de la inversión calificada', como: COMO_ACTIVIDAD,
        bloques: [
          { figs: ['f01'], texto: 'Los ingresos suben a 102 proyectos, aún bajos para la serie, y las calificaciones llegan a 105, el mayor nivel en tres años.' },
          { figs: ['f02'], texto: 'La inversión calificada crece más que el número de proyectos: lo explican megaproyectos mineros y de energía.' },
        ],
      },
      {
        id: 'tiempos', kicker: '02 · Tiempos', titulo: 'Los tiempos de tramitación llegan a un nuevo máximo: 533 días', como: COMO_TIEMPOS,
        bloques: [
          { figs: ['f03'] },
          { figs: ['f04'], texto: 'La DIA baja a 388 días, pero la EIA salta a 1.476, uno de los máximos de los últimos cuatro años.' },
          { figs: ['f05'], texto: 'Las aprobaciones bajan de 79,5% a 72,5%; los no admitidos suben a 6,5% y los rechazos a 3,6%.' },
        ],
      },
      {
        id: 'territorio', kicker: '03 · Territorio y sectores', titulo: 'Antofagasta y Atacama concentran 46% de la inversión ingresada', como: COMO_TERRITORIO,
        bloques: [
          { figs: ['f06'] },
          { figs: ['f07'], texto: 'Antofagasta (US$ 2.650 millones) y Atacama (US$ 2.217 millones) capturan el 46% del monto; Magallanes se desploma frente a su base anómala del trimestre previo.' },
          { figs: ['f08'] },
          { figs: ['f09'], texto: 'Energía lidera en número (38 proyectos) y en monto (US$ 6.346 millones); Otros cae porque el trimestre previo traía un proyecto muy grande de hidrógeno verde.' },
          { figs: ['f10'], texto: 'El 10% de mayores proyectos aporta el 67,7% de la inversión ingresada, bajando desde 90,1% y más en línea con su historia.' },
        ],
      },
      {
        id: 'costo', kicker: '04 · Costo permisológico', titulo: 'El costo ambiental sube 83% en el trimestre', como: COMO_COSTO + ' El informe original usaba el escenario de funding 100% (US$ 1.694 millones en 2025-T3).',
        bloques: [
          { figs: ['f11'], texto: 'Con funding 50%, el costo de oportunidad de la tramitación llega a US$ 847 millones, un 83% más que en 2025-T2.' },
          { figs: ['f12a', 'f12b', 'f12c'], nota: 'Cada panel usa su propia escala: el costo crece en proporción al funding.' },
        ],
      },
    ],
    notas: [NOTA_RECALCULO, 'El informe original incluía cajas anuales de permisos sectoriales y percepción de expertos, que no se reproducen aquí.', NOTA_SOFOFA, NOTA_ESTIMACIONES, NOTA_DESCARGA],
  },
  /* ------------------------------------------------------------------ 2025-T2 */
  {
    slug: '2025-t2',
    periodo: '2025-T2',
    fecha: 'ago 2025',
    publicado: 'Agosto 2025',
    meta: 'abril–junio 2025',
    titulo: 'Cierre 2025-T2: la inversión ingresada se duplica por un solo proyecto',
    lede: 'Ingresaron 97 proyectos, el nivel más bajo en cuatro años, pero un megaproyecto de hidrógeno verde en Magallanes elevó la inversión declarada a US$ 22.827 millones.',
    descripcion: 'Segundo trimestre de 2025: ingresos y calificaciones, inversión, tiempos de tramitación y concentración.',
    tags: ['SEIA', 'inversión', 'hidrógeno verde', 'tiempos'],
    resumen: [
      'Ingresaron 97 proyectos (−21%), el mínimo de los últimos cuatro años; se calificaron 95, frente a 59 en el trimestre anterior.',
      'La inversión ingresada se duplica a US$ 22.827 millones: Magallanes aporta US$ 16.002 millones (70%) por un solo proyecto. La calificada también se duplica, a US$ 8.584 millones.',
      'Los días de tramitación suben a 464, máximo del período; las DIA (431 días) empujan el promedio y las EIA bajan levemente a 951.',
      'La aprobación llega a 78,8%, el mayor porcentaje del período, y los desistimientos bajan a 13,6%.',
      'La concentración sube: el 10% de mayores proyectos aporta el 89,4% de la inversión ingresada.',
    ],
    secciones: [
      {
        id: 'actividad', kicker: '01 · Actividad', titulo: 'Menos ingresos, más calificaciones y el doble de inversión', como: COMO_ACTIVIDAD,
        bloques: [
          { figs: ['f01'], texto: 'Los 97 ingresos son el mínimo en cuatro años; las calificaciones suben a 95, aún bajo los niveles de 2022.' },
          { figs: ['f02'], texto: 'La inversión ingresada pasa de US$ 11.409 a 22.827 millones, explicada casi por completo por un proyecto en Magallanes.' },
        ],
      },
      {
        id: 'tiempos', kicker: '02 · Tiempos', titulo: 'La tramitación llega a 464 días, un máximo del período', como: COMO_TIEMPOS,
        bloques: [
          { figs: ['f03'] },
          { figs: ['f04'], texto: 'Las DIA, que son más del 90% de los trámites, determinan casi todo el promedio; las EIA superan en general los 900 días.' },
          { figs: ['f05'], texto: 'La aprobación llega a 78,8%, sobre el 45% de su mínimo de 2022; los desistimientos bajan a 13,6%.' },
        ],
      },
      {
        id: 'territorio', kicker: '03 · Territorio y sectores', titulo: 'Magallanes y el sector Otros concentran la inversión que ingresa', como: COMO_TERRITORIO,
        bloques: [
          { figs: ['f06'], texto: 'La Región Metropolitana (21 proyectos), O’Higgins (14) y Los Lagos (9) lideran el ingreso en número.' },
          { figs: ['f07'] },
          { figs: ['f08'] },
          { figs: ['f09'], texto: 'Energía lidera en número (33 proyectos); en monto domina Otros (US$ 16.456 millones), por el proyecto de hidrógeno verde.' },
          { figs: ['f10'], texto: 'El 10% de mayores proyectos aporta el 89,4% de la inversión ingresada, por el efecto de ese proyecto.' },
        ],
      },
    ],
    notas: [
      NOTA_RECALCULO,
      'En 2025-T2 el promedio de días recalculado es 464, frente a unos 440 en el informe original.',
      'El informe original incluía además una sección de costo de la tramitación, que no se reproduce aquí.',
      NOTA_SOFOFA,
      NOTA_ESTIMACIONES,
      NOTA_DESCARGA,
    ],
  },
];

export const bySlug = (slug: string) => REPORTS.find((r) => r.slug === slug);
