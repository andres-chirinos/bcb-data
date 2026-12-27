#!/usr/bin/env node
/**
 * Read-only data synchronization script for the BCB editorial web explorer.
 * Reads strictly from ../knowledge/data/ without modifying the knowledge bundle
 * and emits compact, jargon-free JSON/CSV assets into dashboard/public/data/.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DASHBOARD_DIR = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(DASHBOARD_DIR, '..');
const DATA_DIR = path.join(REPO_ROOT, 'knowledge', 'data');
const OUT_DIR = path.join(DASHBOARD_DIR, 'public', 'data');
const DL_DIR = path.join(OUT_DIR, 'downloads');

fs.mkdirSync(DL_DIR, { recursive: true });

/** Minimal RFC-4180 CSV parser (handles quoted fields & embedded commas). */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  const clean = text.replace(/^\uFEFF/, '');

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (ch !== '\r') {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  if (rows.length === 0) return [];
  const headers = rows[0];
  const out = [];
  for (let r = 1; r < rows.length; r++) {
    const vals = rows[r];
    if (vals.length === 1 && vals[0] === '') continue;
    const obj = {};
    for (let c = 0; c < headers.length; c++) {
      obj[headers[c]] = vals[c] ?? '';
    }
    out.push(obj);
  }
  return out;
}

const SECTOR_DISPLAY = {
  'Precios y tasas de intéres': 'Precios y tasas de interés',
};

function cleanSectorName(raw) {
  return SECTOR_DISPLAY[raw] || raw;
}

const FAMILY_META = {
  balanza_pagos: { titulo: 'Balanza de pagos', grupo: 'Balanza de pagos' },
  boletin_estadistico: { titulo: 'Boletín estadístico', grupo: 'Boletín estadístico' },
  deuda_externa_bruta: { titulo: 'Deuda externa bruta', grupo: 'Deuda y memoria' },
  estadisticas_semanales: { titulo: 'Estadísticas semanales', grupo: 'Estadísticas semanales' },
  memoria_anual: { titulo: 'Memoria anual', grupo: 'Deuda y memoria' },
  posicion_inversion_internacional: { titulo: 'Posición de inversión internacional', grupo: 'Inversión internacional' },
  programa_monetario: { titulo: 'Programa monetario', grupo: 'Deuda y memoria' },
  resumen_cifras: { titulo: 'Resumen en cifras', grupo: 'Deuda y memoria' },
  sector_externo_comercio_bienes: { titulo: 'Comercio exterior de bienes', grupo: 'Sector externo' },
  sector_externo_comercio_servicios: { titulo: 'Comercio exterior de servicios', grupo: 'Sector externo' },
  sector_externo_deuda_externa: { titulo: 'Deuda externa del sector externo', grupo: 'Sector externo' },
  sector_externo_inversion_directa: { titulo: 'Inversión extranjera directa', grupo: 'Sector externo' },
  sector_externo_otras_variables: { titulo: 'Otras variables externas', grupo: 'Sector externo' },
  sector_externo_remesas: { titulo: 'Remesas familiares', grupo: 'Sector externo' },
  sector_externo_reservas: { titulo: 'Reservas internacionales', grupo: 'Sector externo' },
  sector_monetario_balances_consolidados: { titulo: 'Balances consolidados', grupo: 'Sector monetario' },
  sector_monetario_creditos_depositos_bcb: { titulo: 'Créditos y depósitos del BCB', grupo: 'Sector monetario' },
  sector_monetario_creditos_depositos_osd: { titulo: 'Créditos y depósitos de OSD', grupo: 'Sector monetario' },
  sector_monetario_cuentas_monetarias: { titulo: 'Cuentas monetarias', grupo: 'Sector monetario' },
  sector_monetario_indicadores: { titulo: 'Indicadores monetarios', grupo: 'Sector monetario' },
  sector_monetario_tasas_monetarias: { titulo: 'Tasas monetarias', grupo: 'Sector monetario' },
  sector_precios_inflacion_nucleo: { titulo: 'Inflación núcleo', grupo: 'Tasas y precios' },
  sector_precios_inflacion_subyacente: { titulo: 'Inflación subyacente', grupo: 'Tasas y precios' },
  sistema_pagos: { titulo: 'Sistema de pagos', grupo: 'Sistema de pagos' },
  tasas_destino_credito_mensual: { titulo: 'Tasas por destino del crédito (mensual)', grupo: 'Tasas y precios' },
  tasas_destino_credito_semanal: { titulo: 'Tasas por destino del crédito (semanal)', grupo: 'Tasas y precios' },
  tasas_diarias: { titulo: 'Tasas de interés diarias', grupo: 'Tasas y precios' },
  tasas_historicas_anuales: { titulo: 'Tasas históricas anuales', grupo: 'Tasas y precios' },
  tasas_historicas_mensuales: { titulo: 'Tasas históricas mensuales', grupo: 'Tasas y precios' },
  tasas_historicas_semanales: { titulo: 'Tasas históricas semanales', grupo: 'Tasas y precios' },
  tasas_publicacion: { titulo: 'Publicaciones de tasas', grupo: 'Tasas y precios' },
  tasas_referencia: { titulo: 'Tasa de referencia (TRe)', grupo: 'Tasas y precios' },
};

function labelFamily(slug) {
  if (FAMILY_META[slug]) return FAMILY_META[slug];
  const titulo = slug
    .split('_')
    .map((w, i) => (i === 0 ? w.charAt(0).toUpperCase() + w.slice(1) : w))
    .join(' ');
  return { titulo, grupo: 'Otros' };
}

function roundNum(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return null;
  return Math.round(n * 1e4) / 1e4;
}

// 1. Load series_long.csv
const seriesRows = parseCsv(fs.readFileSync(path.join(DATA_DIR, 'series_long.csv'), 'utf-8'));
const seriesMap = new Map();
const sectorStatsMap = new Map();
const allDates = new Set();

for (const r of seriesRows) {
  const sector = cleanSectorName(r.sector);
  const variable = r.variable;
  const moneda = r.moneda;
  const fecha = r.fecha_iso;
  const valor = roundNum(r.valor);
  if (!fecha || valor === null) continue;

  allDates.add(fecha);
  const key = `${sector}|||${variable}|||${moneda}`;
  if (!seriesMap.has(key)) {
    seriesMap.set(key, {
      id: key,
      sector,
      variable,
      moneda,
      puntos: [],
    });
  }
  seriesMap.get(key).puntos.push([fecha, valor]);

  if (!sectorStatsMap.has(sector)) {
    sectorStatsMap.set(sector, {
      sector,
      variables: new Set(),
      series: new Set(),
      observaciones: 0,
      desde: fecha,
      hasta: fecha,
    });
  }
  const st = sectorStatsMap.get(sector);
  st.variables.add(variable);
  st.series.add(key);
  st.observaciones += 1;
  if (fecha < st.desde) st.desde = fecha;
  if (fecha > st.hasta) st.hasta = fecha;
}

const seriesCatalog = [];
const seriesData = {};
let idxCounter = 0;

for (const entry of seriesMap.values()) {
  entry.puntos.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  const sid = `s${idxCounter++}`;
  const first = entry.puntos[0];
  const last = entry.puntos[entry.puntos.length - 1];
  const prev = entry.puntos.length > 1 ? entry.puntos[entry.puntos.length - 2] : null;
  // Find approx 12-month prior point for YoY variation
  const lastYearPrefix = `${Number(last[0].slice(0, 4)) - 1}-${last[0].slice(5, 7)}`;
  const prevYear = entry.puntos.find((p) => p[0].startsWith(lastYearPrefix)) || null;
  const varInteranual =
    prevYear && prevYear[1] !== 0
      ? roundNum(((last[1] - prevYear[1]) / Math.abs(prevYear[1])) * 100)
      : null;

  seriesCatalog.push({
    id: sid,
    sector: entry.sector,
    variable: entry.variable,
    moneda: entry.moneda,
    desde: first[0],
    hasta: last[0],
    observaciones: entry.puntos.length,
    ultimoValor: last[1],
    valorAnterior: prev ? prev[1] : null,
    variacionInteranualPct: varInteranual,
  });
  seriesData[sid] = entry.puntos;
}

seriesCatalog.sort((a, b) =>
  a.sector.localeCompare(b.sector, 'es') ||
  a.variable.localeCompare(b.variable, 'es') ||
  a.moneda.localeCompare(b.moneda, 'es'),
);

const sectores = [...sectorStatsMap.values()]
  .map((s) => ({
    sector: s.sector,
    variables: s.variables.size,
    series: s.series.size,
    observaciones: s.observaciones,
    desde: s.desde,
    hasta: s.hasta,
  }))
  .sort((a, b) => b.observaciones - a.observaciones);

// Flagship featured series for the Resumen page
const FEATURED_SPECS = [
  { sector: 'Banca Central', variable: 'Base Monetaria', moneda: 'Total', etiqueta: 'Base Monetaria' },
  { sector: 'Sector Externo', variable: 'Reservas Internacionales Netas', moneda: 'Total', etiqueta: 'Reservas Internacionales Netas' },
  { sector: 'Agregados Monetarios', variable: "M3'", moneda: 'Total', etiqueta: "Agregado M3'" },
  { sector: 'Precios y tasas de interés', variable: 'Variación a doce meses inflación núcleo', moneda: 'Total', etiqueta: 'Inflación núcleo (12 meses)' },
  { sector: 'Unidad de Fomento de Vivienda', variable: 'UFV (último día del mes)', moneda: 'Total', etiqueta: 'UFV (cierre mensual)' },
  { sector: 'Sector Financiero', variable: 'Bolivianización Créditos', moneda: 'Total', etiqueta: 'Bolivianización de créditos' },
];

const featuredSeries = [];
for (const spec of FEATURED_SPECS) {
  const found =
    seriesCatalog.find(
      (s) => s.sector === spec.sector && s.variable === spec.variable && s.moneda === spec.moneda,
    ) ||
    seriesCatalog.find(
      (s) => s.sector === spec.sector && s.variable.toLowerCase().includes(spec.variable.toLowerCase().slice(0, 12)),
    );
  if (found) {
    featuredSeries.push({
      ...found,
      etiqueta: spec.etiqueta,
      puntos: seriesData[found.id],
    });
  }
}

// 2. Load kpis_long.csv
const kpiRows = parseCsv(fs.readFileSync(path.join(DATA_DIR, 'kpis_long.csv'), 'utf-8'));
const kpis = kpiRows.map((r) => ({
  sector: cleanSectorName(r.sector),
  corte: r.corte,
  variacion: r.variacion,
  fecha: r.fecha_iso,
  variable: r.variable,
  valor: roundNum(r.valor),
  anterior: roundNum(r.anterior),
  diferencia: roundNum(r.delta),
}));

// 3. Load document families summary + per-family representative series
const famSummary = JSON.parse(
  fs.readFileSync(path.join(DATA_DIR, 'familias', 'resumen_familias_datos.json'), 'utf-8'),
);
const famCatalogRows = parseCsv(fs.readFileSync(path.join(DATA_DIR, 'familias_catalogo.csv'), 'utf-8'));

const famCatalogCounts = new Map();
for (const r of famCatalogRows) {
  if (!r.familia) continue;
  if (!famCatalogCounts.has(r.familia)) {
    famCatalogCounts.set(r.familia, { total: 0, procesables: 0, desde: '', hasta: '' });
  }
  const c = famCatalogCounts.get(r.familia);
  c.total += 1;
  if (r.procesar === 'si') c.procesables += 1;
  if (r.publicacion) {
    if (!c.desde || r.publicacion < c.desde) c.desde = r.publicacion;
    if (!c.hasta || r.publicacion > c.hasta) c.hasta = r.publicacion;
  }
}

const familias = [];
const gruposMap = new Map();

for (const f of famSummary.familias || []) {
  const slug = f.familia;
  const meta = labelFamily(slug);
  const counts = famCatalogCounts.get(slug) || { total: f.archivos_entrada, procesables: f.archivos_entrada, desde: '', hasta: '' };

  // Read top 5 representative series names from knowledge/data/familias/<slug>/series.csv
  const seriesCsvPath = path.join(DATA_DIR, 'familias', slug, 'series.csv');
  let destacadas = [];
  if (fs.existsSync(seriesCsvPath)) {
    const sRows = parseCsv(fs.readFileSync(seriesCsvPath, 'utf-8'));
    destacadas = sRows
      .map((sr) => ({
        nombre: (sr.concepto || sr.serie || sr.titulo || sr.hoja || '').trim(),
        filas: Number(sr.filas || sr.observaciones || 0) || 0,
        desde: sr.fecha_min || sr.desde || '',
        hasta: sr.fecha_max || sr.hasta || '',
      }))
      .filter((x) => x.nombre && x.nombre.length > 2)
      .sort((a, b) => b.filas - a.filas)
      .slice(0, 6);
  }

  const item = {
    clave: slug,
    titulo: meta.titulo,
    grupo: meta.grupo,
    archivos: f.archivos_entrada,
    series: f.series,
    observaciones: f.filas,
    desde: counts.desde,
    hasta: counts.hasta,
    destacadas,
  };
  familias.push(item);

  if (!gruposMap.has(meta.grupo)) {
    gruposMap.set(meta.grupo, { grupo: meta.grupo, familias: 0, archivos: 0, series: 0, observaciones: 0 });
  }
  const g = gruposMap.get(meta.grupo);
  g.familias += 1;
  g.archivos += f.archivos_entrada;
  g.series += f.series;
  g.observaciones += f.filas;
}

familias.sort((a, b) => b.observaciones - a.observaciones);
const gruposFamilias = [...gruposMap.values()].sort((a, b) => b.observaciones - a.observaciones);

// 4. Copy clean domain CSVs for direct downloads (read-only copy)
const seriesDownloadPath = path.join(DL_DIR, 'series_historicas.csv');
const kpisDownloadPath = path.join(DL_DIR, 'indicadores_coyuntura.csv');
const catalogoDownloadPath = path.join(DL_DIR, 'catalogo_documental.csv');

fs.copyFileSync(path.join(DATA_DIR, 'series_long.csv'), seriesDownloadPath);
fs.copyFileSync(path.join(DATA_DIR, 'kpis_long.csv'), kpisDownloadPath);
fs.copyFileSync(path.join(DATA_DIR, 'familias_catalogo.csv'), catalogoDownloadPath);

const MONTHS_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MONTHS_LONG = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

function parseDmyOrIso(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const isoMatch = raw.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    return { y: Number(isoMatch[1]), m: Number(isoMatch[2]), d: Number(isoMatch[3]) };
  }
  const dmyMatch = raw.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (dmyMatch) {
    return { y: Number(dmyMatch[3]), m: Number(dmyMatch[2]), d: Number(dmyMatch[1]) };
  }
  return null;
}

function formatDateShort(parts) {
  if (!parts) return '—';
  return `${parts.d} ${MONTHS_SHORT[parts.m - 1] || parts.m} ${parts.y}`;
}

function formatDateLong(parts) {
  if (!parts) return '—';
  return `${parts.d} de ${MONTHS_LONG[parts.m - 1] || parts.m} de ${parts.y}`;
}

function formatIntEs(n) {
  return new Intl.NumberFormat('es-BO', { maximumFractionDigits: 0 }).format(n);
}

const sortedDates = [...allDates].sort();
const desdeIso = sortedDates[0] || '1987-12-31';
const hastaIso = sortedDates[sortedDates.length - 1] || '2026-12-18';
let apiManifest = null;
const apiManifestPath = path.join(DATA_DIR, 'api', 'manifest.json');
if (fs.existsSync(apiManifestPath)) {
  apiManifest = JSON.parse(fs.readFileSync(apiManifestPath, 'utf-8'));
}
const updatedParts =
  parseDmyOrIso(apiManifest?.metadata?.actualizado) || parseDmyOrIso(hastaIso);
const actualizadoShort = formatDateShort(updatedParts);
const actualizadoLargo = formatDateLong(updatedParts);
const kpiMaxIso = kpis.reduce((acc, k) => (k.fecha && k.fecha > acc ? k.fecha : acc), '') || hastaIso;
const kpiUpdatedShort = formatDateShort(parseDmyOrIso(kpiMaxIso));
const archivosProcesables = famCatalogRows.filter((r) => r.procesar === 'si').length;

const seriesColCount = seriesRows[0] ? Object.keys(seriesRows[0]).length : 6;
const kpiColCount = kpiRows[0] ? Object.keys(kpiRows[0]).length : 9;
const famCatalogColCount = famCatalogRows[0] ? Object.keys(famCatalogRows[0]).length : 13;

// 5. Build domain datasets catalog (friendly Spanish column headers, zero jargon)
const datasets = [
  {
    id: 'series-historicas',
    titulo: 'Series históricas del BCB',
    descripcion: `Serie histórica normalizada por sector, variable, denominación monetaria y fecha de corte (cierres anuales, mensuales y semanales) entre ${desdeIso.slice(0, 4)} y ${hastaIso.slice(0, 4)}.`,
    cobertura: `${desdeIso.slice(0, 4)}–${hastaIso.slice(0, 4)} · Anual, mensual y semanal`,
    filas: seriesRows.length,
    columnas: seriesColCount,
    descarga: 'data/downloads/series_historicas.csv',
    campos: [
      { key: 'sector', label: 'Sector', type: 'text' },
      { key: 'variable', label: 'Variable', type: 'text' },
      { key: 'moneda', label: 'Denominación', type: 'text' },
      { key: 'fecha', label: 'Fecha', type: 'date' },
      { key: 'valor', label: 'Valor', type: 'number' },
    ],
    muestra: seriesRows.slice(-80).reverse().map((r) => ({
      sector: cleanSectorName(r.sector),
      variable: r.variable,
      moneda: r.moneda,
      fecha: r.fecha_iso,
      valor: roundNum(r.valor),
    })),
  },
  {
    id: 'indicadores-coyuntura',
    titulo: 'Indicadores de coyuntura',
    descripcion: 'Últimos valores diarios, semanales y mensuales reportados por el BCB con variación acumulada, mensual e interanual.',
    cobertura: `Corte al ${kpiUpdatedShort}`,
    filas: kpis.length,
    columnas: kpiColCount,
    descarga: 'data/downloads/indicadores_coyuntura.csv',
    campos: [
      { key: 'sector', label: 'Sector', type: 'text' },
      { key: 'variable', label: 'Indicador', type: 'text' },
      { key: 'corte', label: 'Corte', type: 'text' },
      { key: 'variacion', label: 'Variación', type: 'text' },
      { key: 'fecha', label: 'Fecha', type: 'date' },
      { key: 'valor', label: 'Valor', type: 'number' },
      { key: 'anterior', label: 'Anterior', type: 'number' },
      { key: 'diferencia', label: 'Diferencia', type: 'number' },
    ],
    muestra: kpis.slice(0, 120),
  },
  {
    id: 'catalogo-documental',
    titulo: 'Catálogo de publicaciones tabulares',
    descripcion: `Inventario clasificado de las publicaciones descargadas del portal institucional en ${familias.length} familias temáticas.`,
    cobertura: `${familias.length} familias · ${formatIntEs(archivosProcesables)} archivos útiles`,
    filas: famCatalogRows.length,
    columnas: famCatalogColCount,
    descarga: 'data/downloads/catalogo_documental.csv',
    campos: [
      { key: 'familia', label: 'Familia', type: 'text' },
      { key: 'grupo', label: 'Grupo', type: 'text' },
      { key: 'archivo', label: 'Documento', type: 'text' },
      { key: 'extension', label: 'Formato', type: 'text' },
      { key: 'publicacion', label: 'Publicación', type: 'date' },
    ],
    muestra: famCatalogRows
      .filter((r) => r.procesar === 'si')
      .slice(0, 120)
      .map((r) => {
        const meta = labelFamily(r.familia);
        return {
          familia: meta.titulo,
          grupo: meta.grupo,
          archivo: r.archivo,
          extension: (r.extension || '').replace(/^\./, '').toUpperCase(),
          publicacion: r.publicacion || '—',
        };
      }),
  },
];

// 6. Build global offline search index
const searchIndex = [
  ...sectores.map((s) => ({
    tipo: 'Sector',
    titulo: s.sector,
    detalle: `${s.variables} variables · ${s.series} series`,
    ruta: `sectores/?sector=${encodeURIComponent(s.sector)}`,
  })),
  ...seriesCatalog.map((s) => ({
    tipo: 'Serie',
    titulo: `${s.variable} (${s.moneda})`,
    detalle: `${s.sector} · ${s.desde.slice(0, 4)}–${s.hasta.slice(0, 4)}`,
    ruta: `sectores/?sector=${encodeURIComponent(s.sector)}&variable=${encodeURIComponent(s.variable)}&moneda=${encodeURIComponent(s.moneda)}`,
  })),
  ...familias.map((f) => ({
    tipo: 'Familia',
    titulo: f.titulo,
    detalle: `${f.grupo} · ${f.series.toLocaleString('es-BO')} series`,
    ruta: `familias/?grupo=${encodeURIComponent(f.grupo)}`,
  })),
];

const summary = {
  actualizado: actualizadoShort,
  actualizadoLargo,
  desde: desdeIso,
  hasta: hastaIso,
  totales: {
    sectores: sectores.length,
    variables: new Set(seriesCatalog.map((s) => s.variable)).size,
    series: seriesCatalog.length,
    periodos: sortedDates.length,
    observacionesPanel: seriesRows.length,
    indicadores: kpis.length,
    familias: familias.length,
    archivosProcesables,
    observacionesFamilias: famSummary.total_filas || 0,
    seriesFamilias: famSummary.total_series || 0,
  },
  sectores,
  gruposFamilias,
  featuredSeries,
};

fs.writeFileSync(path.join(OUT_DIR, 'summary.json'), JSON.stringify(summary) + '\n');
fs.writeFileSync(path.join(OUT_DIR, 'series_catalog.json'), JSON.stringify(seriesCatalog) + '\n');
fs.writeFileSync(path.join(OUT_DIR, 'series_data.json'), JSON.stringify(seriesData) + '\n');
fs.writeFileSync(path.join(OUT_DIR, 'kpis.json'), JSON.stringify(kpis) + '\n');
fs.writeFileSync(path.join(OUT_DIR, 'familias.json'), JSON.stringify({ familias, grupos: gruposFamilias }) + '\n');
fs.writeFileSync(path.join(OUT_DIR, 'datasets.json'), JSON.stringify(datasets) + '\n');
fs.writeFileSync(path.join(OUT_DIR, 'search_index.json'), JSON.stringify(searchIndex) + '\n');

console.log(
  `[sync-data] Exported ${seriesCatalog.length} series, ${kpis.length} KPIs, ${familias.length} families, ${datasets.length} datasets -> ${OUT_DIR}`,
);
