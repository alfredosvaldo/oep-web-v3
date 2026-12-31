"""Genera los Excel de la zona de descargas OEP (descargas.oep-chile.com).

Dos líneas paralelas:
  informe <slug>  -> bases congeladas con que se calculó un informe publicado (no se sobrescriben)
  actualizado     -> último corte disponible de cada base

Uso: uv run --with pandas --with openpyxl python build_xlsx.py actualizado|informe 2026-t3 OUT_DIR [CATALOG_JSON]
Escribe OUT_DIR/<line>/*.xlsx y OUT_DIR/<line>/entries.json (filas del manifest para publish.sh).
"""
import glob, json, os, re, sys
from datetime import date, datetime
import pandas as pd

ROOT = os.path.realpath(os.path.join(os.path.dirname(__file__), '..', '..'))  # "Lab - FEN "
SEIA = f'{ROOT}/BBDD SEA /SEIA'
EMPLEO = f'{ROOT}/Entregables semanales /Informe 18 - Empleo '
PERMISCOPIO = f'{ROOT}/OPE WEB v2/permiscopio-next/private'

# Bases exactas de cada informe publicado. Agregar una entrada por trimestre al publicar.
INFORMES = {
    '2026-t3': {
        'titulo': 'Informe 2026-T3',
        'seia': f'{SEIA}/Trimestrales/2026-q3/SEIA_93_26Q3_sin_duplicados_FINAL.xlsx',
        'seia_corte': '2026-09-30',
        'sma': f'{SEIA}/Trimestrales/2026-q3/SMA/SMA_silver_2026Q3.xlsx',
        'sma_corte': '2026-09-16',
        'figuras': f'{ROOT}/OEP WEB v3/public/data/informes/2026-t3',
        'empleo': f'{EMPLEO}/sea_manodeobra_2010_20261006.xlsx',
        'empleo_out': f'{EMPLEO}/out/empleo_2026-t3',
        'empleo_corte': '2026-10-06',
    },
}

DROP = ['ID', 'Nombre_norm', 'extracted_numbers', 'web', 'combined_numbers', 'Aux neg c', 'Aux neg o',
        'auxcal', 'Match RCA _id', 'Nombre para validación', 'resolve_status', 'doc_status', 'status']
DECIDED = ['Aprobado', 'Rechazado', 'Revocado', 'Renuncia RCA']
MES = 30.44
COLS = {
    'id_expediente': 'ID del expediente SEIA (el de la URL). Llave común entre todas las bases.',
    'nombre': 'Nombre del proyecto', 'tipo': 'DIA o EIA', 'region': 'Región (normalizada; "Interregional" = más de una región)',
    'comunas': 'Comunas', 'provincias': 'Provincias', 'tipologia': 'Tipología de ingreso (DS 40)', 'razon_de_ingreso': 'Razón de ingreso al SEIA',
    'titular': 'Titular', 'inversion_mmu': 'Inversión declarada (MMUS$)', 'fecha_presentacion': 'Fecha de presentación al SEIA',
    'estado': 'Estado del proyecto', 'fecha_calificacion': 'Fecha de calificación (RCA) o de término', 'sector_productivo': 'Sector productivo SEIA',
    'latitud_punto_representativo': 'Latitud', 'longitud_punto_representativo': 'Longitud', 'link': 'Ficha del expediente en el SEIA',
    'en_calificacion_al_corte': '1 si estaba en calificación a la fecha de corte',
    'numero_rca': 'Número de resolución RCA (llave con SMA/SNIFA)', 'fecha_inicio_obras': 'Inicio de fase de construcción reportado a la SMA',
    'fecha_inicio_operacion': 'Inicio de fase de operación reportado a la SMA', 'fase_actual': 'Fase actual informada a la SMA',
    'dias_rca_a_obras': 'Días desde la RCA hasta el inicio de obras', 'meses_rca_a_obras': 'Meses desde la RCA hasta el inicio de obras (días/30,44)',
    'dias_rca_a_operacion': 'Días desde la RCA hasta el inicio de operación', 'dias_evaluacion': 'Días desde presentación hasta calificación',
    'meses_evaluacion': 'Meses de evaluación (días/30,44)',
}

SMA_RENAME = {'Idsea (IdExpediente)': 'id_expediente', 'numeroResolucionRca': 'numero_rca', 'NombreProyecto': 'nombre',
              'FaseRcaActual': 'fase_actual', 'Fecha_IniciadaFaseDeConstruccion': 'fecha_inicio_obras',
              'Fecha_EnFaseDeOperacion': 'fecha_inicio_operacion', 'región': 'region_sma', 'Fecha de presentación': 'fecha_presentacion',
              'Fecha de Califación': 'fecha_calificacion', 'Estado - filtrar desistidos': 'estado', 'Sector productivo': 'sector_productivo',
              'Tipo': 'tipo', 'Inversión': 'inversion_mmu', 'Dias Construcción': 'dias_rca_a_obras', 'Dias operación': 'dias_rca_a_operacion',
              'Año': 'anio_rca', 'Cuidad': 'ciudad', 'dias_rca': 'dias_evaluacion', 'dias_perm_sectorial': 'dias_rca_a_obras_muestra'}


def seia(path):
    d = pd.read_excel(path)
    d.insert(0, 'id_expediente', pd.to_numeric(d.combined_numbers, errors='coerce').astype('Int64'))
    d['region'] = d.region_norm
    d = d.drop(columns=[c for c in DROP + ['region_norm'] if c in d.columns])
    for c in ['fecha_presentacion', 'fecha_calificacion']: d[c] = pd.to_datetime(d[c], errors='coerce')
    return d


def sma(path, sheet, regions):
    x = pd.read_excel(path, sheet_name=sheet)
    x.columns = [c.strip() for c in x.columns]
    x = x.rename(columns=SMA_RENAME).drop(columns=[c for c in DROP if c in x.columns])
    x['id_expediente'] = pd.to_numeric(x.id_expediente, errors='coerce').astype('Int64')
    x['numero_rca'] = x.numero_rca.astype(str)
    x = x.merge(regions, on='id_expediente', how='left')  # region normalizada, titular y link desde SEIA
    x['region'] = x.region.fillna(x.pop('region_sma').str.replace(r'^Región (de la |del |de )?', '', regex=True))
    return x


def stats(g, col):
    q = g[col].quantile([.1, .25, .5, .75, .9])
    return pd.Series({'proyectos': len(g), 'promedio_meses': g[col].mean(), 'p10': q[.1], 'p25': q[.25], 'mediana_meses': q[.5],
                      'p75': q[.75], 'p90': q[.9], 'pct_menos_6m': (g[col] < 6).mean() * 100, 'pct_mas_18m': (g[col] > 18).mean() * 100,
                      'pct_mas_36m': (g[col] > 36).mean() * 100}).round(1)


def table(df, by, col):
    out = df.groupby(by).apply(lambda g: stats(g, col), include_groups=False).reset_index()
    return out


def leeme(line, titulo, fuente, corte, universo, notas, df=None):
    rows = [('Línea', 'BASE DEL INFORME PUBLICADO (congelada: coincide con las cifras publicadas, no cambia)' if line == 'informe'
             else 'BASE ACTUALIZADA (último corte disponible: puede diferir de las cifras del informe publicado)'),
            ('Archivo', titulo), ('Fuente', fuente), ('Fecha de corte', corte), ('Universo', universo),
            ('Generado', datetime.now().strftime('%Y-%m-%d %H:%M')), ('Contacto', 'OEP · Observatorio Económico de Permisos · oep-chile.com')]
    rows += [('Nota', n) for n in notas]
    if df is not None:
        rows += [('', ''), ('COLUMNA', 'DESCRIPCIÓN')] + [(c, COLS.get(c, '')) for c in df.columns]
    return pd.DataFrame(rows, columns=['campo', 'valor'])


def write(path, sheets):
    with pd.ExcelWriter(path, engine='openpyxl') as w:
        for name, df in sheets:
            df.to_excel(w, sheet_name=name[:31], index=False)
            ws = w.sheets[name[:31]]
            for col in ws.columns:
                ws.column_dimensions[col[0].column_letter].width = min(70, max(10, max(len(str(c.value or '')) for c in col[:500]) + 2))
            ws.freeze_panes = 'A2'
            if name != 'Léeme': ws.auto_filter.ref = ws.dimensions
    return sum(len(df) for n, df in sheets if n != 'Léeme')


def figures_book(folder, files=None):
    sheets = []
    for f in sorted(files or glob.glob(f'{folder}/*.csv')):
        sheets.append((os.path.basename(f)[:-4][:31], pd.read_csv(f)))
    return sheets


def timing_tables(s, x, eval_from, eval_to, obra_from, obra_to):
    """Evaluación SEIA (por fecha de calificación) y RCA->inicio de obras (por fecha de inicio), todos los sectores."""
    e = s[s.estado.isin(DECIDED)].copy()
    # Diferencia de fechas calendario, igual que `dias` en SEIA_latest.json (03_controles.R): la hora de la base es ruido.
    e['dias_evaluacion'] = (e.fecha_calificacion.dt.normalize() - e.fecha_presentacion.dt.normalize()).dt.days
    e = e[(e.dias_evaluacion >= 0) & e.fecha_calificacion.between(eval_from, eval_to)]
    e['meses_evaluacion'] = (e.dias_evaluacion / MES).round(1)
    o = x[(x.dias_rca_a_obras > 0) & x.fecha_calificacion.notna() & x.fecha_inicio_obras.between(obra_from, obra_to)].copy()
    o['meses_rca_a_obras'] = (o.dias_rca_a_obras / MES).round(1)
    bins, lab = [0, 6, 12, 18, 24, 36, 48, 60, 1e9], ['0–6', '6–12', '12–18', '18–24', '24–36', '36–48', '48–60', '>60']
    o['tramo'] = pd.cut(o.meses_rca_a_obras, bins, labels=lab, right=False)
    dist = pd.crosstab(o.sector_productivo, o.tramo, normalize='index').mul(100).round(1).reindex(columns=lab).reset_index()
    tot = lambda df, col: stats(df, col).to_frame().T.assign(sector_productivo='Todos los sectores')
    return [
        ('Eval_sector', pd.concat([table(e, ['sector_productivo'], 'meses_evaluacion'), tot(e, 'meses_evaluacion')])),
        ('Eval_sector_tipo', table(e, ['sector_productivo', 'tipo'], 'meses_evaluacion')),
        ('Eval_sector_region', table(e, ['sector_productivo', 'region'], 'meses_evaluacion')),
        ('Eval_sector_region_tipo', table(e, ['sector_productivo', 'region', 'tipo'], 'meses_evaluacion')),
        ('Obra_sector', pd.concat([table(o, ['sector_productivo'], 'meses_rca_a_obras'), tot(o, 'meses_rca_a_obras')])),
        ('Obra_sector_tipo', table(o, ['sector_productivo', 'tipo'], 'meses_rca_a_obras')),
        ('Obra_sector_region', table(o, ['sector_productivo', 'region'], 'meses_rca_a_obras')),
        ('Obra_distribucion_pct', dist),
        ('Proyectos_evaluacion', e[['id_expediente', 'nombre', 'titular', 'sector_productivo', 'tipo', 'region', 'estado', 'fecha_presentacion',
                                    'fecha_calificacion', 'dias_evaluacion', 'meses_evaluacion', 'inversion_mmu', 'link']]
         .sort_values(['sector_productivo', 'region', 'fecha_calificacion'])),
        ('Proyectos_rca_a_obras', o[['id_expediente', 'numero_rca', 'nombre', 'titular', 'sector_productivo', 'tipo', 'region', 'fecha_presentacion',
                                     'fecha_calificacion', 'fecha_inicio_obras', 'dias_rca_a_obras', 'meses_rca_a_obras', 'inversion_mmu', 'link']]
         .sort_values(['sector_productivo', 'region', 'meses_rca_a_obras'])),
    ]


SMA_NOTES = ['Hitos de construcción/operación reportados por los titulares a la SMA, cruzados con el SEIA por id_expediente.',
             'Cobertura: la SMA registra inicio de obras para ~40% de los proyectos aprobados; los que no reportan no aparecen.',
             'Días negativos o cero (inicio anterior a la RCA) no son informativos y se excluyen de los tiempos.']
TIME_NOTES = ['Evaluación SEIA = fecha de calificación - fecha de presentación (días brutos: incluye suspensiones y tiempos del titular). Solo proyectos con RCA (aprobados/rechazados); excluye desistidos, caducados, no admitidos y en calificación.',
              'RCA -> inicio de obras = proxy de la tramitación sectorial post-RCA. Incluye también financiamiento, ingeniería y decisión de inversión. Cubre solo proyectos con hito reportado a la SMA (~40%).',
              'Se observa concentración cerca de 60 meses: plazo de 5 años para iniciar obras antes de la caducidad de la RCA.',
              'Celdas con menos de 5 proyectos son poco robustas; para EIA la mediana es más representativa que el promedio.',
              'Magallanes: "Minería" incluye fracturación hidráulica de pozos de gas y pozos lastreros (tiempos muy cortos).',
              'Evaluación y RCA->obra son universos distintos: no sumar.']


def build_actualizado(out, catalog):
    entries = []
    seia_path = f'{SEIA}/Mensuales/SEIA_sin_duplicados_latest.xlsx'
    corte = json.load(open(f'{SEIA}/Mensuales/SEIA_latest_controles.json'))['corte']
    s = seia(seia_path)
    f = f'{out}/seia_proyectos.xlsx'
    n = write(f, [('Léeme', leeme('actualizado', 'SEIA: proyectos (base mensual)', 'Servicio de Evaluación Ambiental (SEIA), base OEP depurada de duplicados',
                                  corte, 'Todos los proyectos ingresados al SEIA desde 1993', ['Se actualiza automáticamente el día 1 de cada mes.'], s)),
                  ('Proyectos', s)])
    entries.append(dict(file=f, title='SEIA: proyectos', desc='Todos los proyectos del SEIA con estado, fechas, inversión y región', corte=corte, rows=n))

    sma_path = sorted(glob.glob(f'{SEIA}/Trimestrales/*/SMA/SMA_silver_*Q*.xlsx'), key=os.path.getmtime)
    sma_path = [p for p in sma_path if 'sin_stitching' not in p][-1]
    raw = sorted(glob.glob(os.path.dirname(sma_path) + '/2*_SMA_RAW.xlsx', recursive=False), key=lambda p: os.path.basename(p).lower())
    sma_corte = re.match(r'(\d{8})', os.path.basename(raw[-1])).group(1) if raw else '?'
    sma_corte = f'{sma_corte[:4]}-{sma_corte[4:6]}-{sma_corte[6:]}'
    regions = s[['id_expediente', 'region', 'titular', 'link']].drop_duplicates('id_expediente')
    x = sma(sma_path, 'SINDUP', regions)
    f = f'{out}/sma_hitos_obras.xlsx'
    n = write(f, [('Léeme', leeme('actualizado', 'SMA: inicio de obras y operación', f'SMA (transparencia, fases RCA) · {os.path.basename(sma_path)}',
                                  sma_corte, 'Proyectos aprobados con inicio de construcción reportado a la SMA', SMA_NOTES, x)), ('Proyectos', x)])
    entries.append(dict(file=f, title='SMA: inicio de obras', desc='Hitos de construcción y operación por proyecto, con días desde la RCA', corte=sma_corte, rows=n))

    to = pd.Timestamp(corte); frm = to - pd.DateOffset(years=5) + pd.Timedelta(days=1)
    sto = pd.Timestamp(sma_corte) + pd.Timedelta(days=7); sfrm = sto - pd.DateOffset(years=5)
    f = f'{out}/tiempos_sector_region.xlsx'
    sheets = timing_tables(s, x, frm, to + pd.Timedelta(hours=23, minutes=59), sfrm, sto)
    notes = [f'Ventana evaluación: proyectos calificados entre {frm.date()} y {to.date()} (últimos 5 años móviles).',
             f'Ventana RCA->obra: inicio de obras entre {sfrm.date()} y el último hito SMA.'] + TIME_NOTES
    n = write(f, [('Léeme', leeme('actualizado', 'Tiempos por sector y región', 'Cálculo OEP sobre SEIA mensual y SMA', corte,
                                  'Todos los sectores, últimos 5 años', notes))] + sheets)
    entries.append(dict(file=f, title='Tiempos por sector y región', desc='Evaluación SEIA y RCA→inicio de obras: promedio, mediana, percentiles y distribución por sector, región y tipo, con detalle por proyecto', corte=corte, rows=n))

    emp_path = sorted(glob.glob(f'{EMPLEO}/sea_manodeobra_2010_2*.xlsx'))[-1]
    emp_corte = re.search(r'_(\d{8})\.xlsx$', emp_path).group(1); emp_corte = f'{emp_corte[:4]}-{emp_corte[4:6]}-{emp_corte[6:]}'
    entries.append(empleo_book(f'{out}/empleo_declarado.xlsx', 'actualizado', emp_path, emp_corte, None))

    eco = json.load(open(f'{PERMISCOPIO}/economy/normalized.json'))
    labels = json.load(open(catalog)) if catalog else {}
    rows, fuentes = [], []
    for sid, src in eco['sources'].items():
        fuentes.append({'fuente': sid, 'descargado': src.get('fetchedAt', ''), 'filas': len(src.get('rows', [])),
                        'notas': ' '.join(src['notes']) if isinstance(src.get('notes'), list) else str(src.get('notes') or '')})
        for r in src.get('rows', []): rows.append({**r, 'fuente': sid})
    eco_df = pd.DataFrame(rows)
    meta = pd.DataFrame([{'metric': k, 'indicador': v.get('label', ''), 'unidad': v.get('unit', ''), 'advertencia': v.get('caveat', '')} for k, v in labels.items()])
    if len(meta): eco_df = eco_df.merge(meta, on='metric', how='left')
    eco_df = eco_df.rename(columns={'geo': 'territorio', 'geo_level': 'nivel', 'period': 'periodo', 'metric': 'codigo_indicador', 'value': 'valor'})
    jud = pd.DataFrame(json.load(open(f'{PERMISCOPIO}/judicial/normalized/aggregates.json')))
    f = f'{out}/permiscopio_indicadores.xlsx'
    eco_corte = eco['generatedAt'][:10]
    n = write(f, [('Léeme', leeme('actualizado', 'Permiscopio: indicadores territoriales', 'Fuentes públicas integradas en Permiscopio (ver hoja Fuentes)',
                                  eco_corte, 'Indicadores económicos, sociales y ambientales por región/comuna y año; judicialización agregada',
                                  ['Formato largo: una fila por territorio × periodo × indicador (× sector cuando aplica).',
                                   'Judicialización: solo cifras agregadas de tribunales ambientales y recursos SEA; sin causas individuales.'])),
                  ('Indicadores', eco_df), ('Fuentes', pd.DataFrame(fuentes)), ('Judicializacion_agregada', jud)])
    entries.append(dict(file=f, title='Permiscopio: indicadores territoriales', desc='~30 fuentes públicas (BCCh, SII, INE, DGA, SNIFA, ChileCompra…) por región/comuna y año, más judicialización agregada', corte=eco_corte, rows=n))
    return entries


def empleo_book(f, line, path, corte, out_dir):
    e = pd.read_excel(path, sheet_name='resumen_wide')
    e = e.drop(columns=[c for c in DROP if c in e.columns]).rename(columns={'nombre_proyecto': 'nombre', 'doc_url': 'documento_fuente'})
    sheets = [('Léeme', leeme(line, 'Empleo declarado por proyecto', 'Declaraciones de mano de obra en documentos del SEIA (extracción OEP)', corte,
                              'Proyectos SEIA desde 2010 con mano de obra declarada',
                              ['Promedio y máximo de trabajadores declarados por fase (construcción, operación, cierre).',
                               'Es empleo declarado por el titular, no empleo efectivo.'], e)), ('Proyectos', e)]
    if out_dir:
        sheets += [s for s in figures_book(out_dir) if 'flags' not in s[0]]
    n = write(f, sheets)
    return dict(file=f, title='Empleo declarado', desc='Trabajadores declarados por proyecto y fase' + (' y tablas del informe' if out_dir else ''), corte=corte, rows=n)


def build_informe(slug, out):
    c = INFORMES[slug]; t = c['titulo']; entries = []
    s = seia(c['seia'])
    f = f'{out}/seia_proyectos_{slug}.xlsx'
    n = write(f, [('Léeme', leeme('informe', f'SEIA: proyectos — {t}', 'SEIA, base trimestral OEP depurada de duplicados', c['seia_corte'],
                                  'Base usada para todas las cifras SEIA del informe', [], s)), ('Proyectos', s)])
    entries.append(dict(file=f, title='SEIA: proyectos', desc=f'Base SEIA exacta del {t}', corte=c['seia_corte'], rows=n))

    regions = s[['id_expediente', 'region', 'titular', 'link']].drop_duplicates('id_expediente')
    x = sma(c['sma'], 'SINDUP', regions)
    m = sma(c['sma'], 'muestra_analitica', regions)
    r = pd.read_excel(c['sma'], sheet_name='resumen_sectorial')
    f = f'{out}/sma_hitos_obras_{slug}.xlsx'
    n = write(f, [('Léeme', leeme('informe', f'SMA: inicio de obras — {t}', f'SMA · {os.path.basename(c["sma"])}', c['sma_corte'],
                                  'Proyectos aprobados con inicio de obras reportado a la SMA; muestra analítica usada en el informe',
                                  SMA_NOTES + ['Hoja Muestra_analitica = proyectos usados en las figuras de tiempos sectoriales del informe.'], x)),
                  ('Proyectos', x), ('Muestra_analitica', m), ('Resumen_sectorial', r)])
    entries.append(dict(file=f, title='SMA: inicio de obras', desc=f'Hitos SMA y muestra analítica del {t}', corte=c['sma_corte'], rows=n))

    f = f'{out}/figuras_{slug}.xlsx'
    figs = figures_book(c['figuras'])
    n = write(f, [('Léeme', leeme('informe', f'Datos de las figuras — {t}', 'Datos exactos publicados en oep-chile.com/informes', c['seia_corte'],
                                  'Una hoja por figura del informe', ['Tiempos de evaluación (fig03, fig04), tiempos post-RCA (fig14), costos y EPS.']))] + figs)
    entries.append(dict(file=f, title='Datos de las figuras', desc=f'Una hoja por figura del {t} (tiempos, inversión, costos, empleo)', corte=c['seia_corte'], rows=n))

    entries.append(empleo_book(f'{out}/empleo_declarado_{slug}.xlsx', 'informe', c['empleo'], c['empleo_corte'], c['empleo_out']))
    return entries


if __name__ == '__main__':
    line = sys.argv[1]
    if line == 'informe':
        slug, out, catalog = sys.argv[2], sys.argv[3], None
    else:
        slug, out, catalog = None, sys.argv[2], (sys.argv[3] if len(sys.argv) > 3 else None)
    prefix = f'informe/{slug}' if slug else 'actualizado'
    out = f'{out}/{prefix}'
    os.makedirs(out, exist_ok=True)
    entries = build_informe(slug, out) if slug else build_actualizado(out, catalog)
    for e in entries:
        e['key'] = f"{prefix}/{os.path.basename(e['file'])}"
        e['line'] = 'informe' if slug else 'actualizado'; e['informe'] = INFORMES[slug]['titulo'] if slug else None
        e['bytes'] = os.path.getsize(e.pop('file')); e['generated'] = date.today().isoformat()
    json.dump(entries, open(f'{out}/entries.json', 'w'), ensure_ascii=False, indent=1)
    for e in entries: print(f"{e['key']}: {e['rows']:,} filas, {e['bytes'] / 1e6:.1f} MB, corte {e['corte']}")
