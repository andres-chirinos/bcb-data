import * as Plot from '@observablehq/plot';
import {
  escapeHtml,
  fetchData,
  fmtCompact,
  fmtDate,
  fmtInt,
  fmtNum,
  getBaseUrl,
  mountPlot,
  renderSortableTable,
} from './runtime.js';

const TAB_LABELS = {
  'Base Monetaria': 'Base',
  'Reservas Internacionales Netas': 'Reservas',
  "Agregado M3'": 'Liquidez',
  'Inflación núcleo (12 meses)': 'Inflación',
  'UFV (cierre mensual)': 'UFV',
  'Bolivianización de créditos': 'Créditos',
};

export async function mountResumen() {
  const [summary, kpis] = await Promise.all([
    fetchData('data/summary.json'),
    fetchData('data/kpis.json'),
  ]);

  // 1. KPI Strip
  const kpiStrip = document.getElementById('resumen-kpi-strip');
  if (kpiStrip) {
    const t = summary.totales;
    kpiStrip.innerHTML = `
      <div class="kpi-cell">
        <div class="kpi-label">Series</div>
        <div class="kpi-value">${fmtInt(t.series)}</div>
        <div class="kpi-detail">${fmtInt(t.variables)} variables en ${fmtInt(t.sectores)} sectores</div>
      </div>
      <div class="kpi-cell">
        <div class="kpi-label">Períodos</div>
        <div class="kpi-value">${fmtInt(t.periodos)}</div>
        <div class="kpi-detail">${summary.desde.slice(0, 4)}–${summary.hasta.slice(0, 4)} (anual, mensual y semanal)</div>
      </div>
      <div class="kpi-cell">
        <div class="kpi-label">Observaciones</div>
        <div class="kpi-value">${fmtCompact(t.observacionesPanel)}</div>
        <div class="kpi-detail">Panel de estadísticas semanales</div>
      </div>
      <div class="kpi-cell">
        <div class="kpi-label">Indicadores</div>
        <div class="kpi-value">${fmtInt(t.indicadores)}</div>
        <div class="kpi-detail">Cortes diario, semanal y mensual</div>
      </div>
      <div class="kpi-cell">
        <div class="kpi-label">Familias</div>
        <div class="kpi-value">${fmtInt(t.familias)}</div>
        <div class="kpi-detail">${fmtCompact(t.observacionesFamilias)} registros documentales</div>
      </div>
    `;
  }

  // 2. Featured Flagship Series Evolution (Observable Plot)
  const tabBar = document.getElementById('resumen-series-tabs');
  const noteEl = document.getElementById('resumen-evolucion-note');
  const chartEl = document.getElementById('resumen-evolucion-chart');
  const featured = summary.featuredSeries || [];
  let activeIdx = 0;
  let unmountEvo = () => {};

  const drawEvolution = () => {
    const serie = featured[activeIdx];
    if (!serie || !chartEl) return;
    if (noteEl) {
      noteEl.textContent = `${serie.etiqueta} (${serie.moneda}) · Último dato: ${fmtNum(serie.ultimoValor)} al ${fmtDate(serie.hasta)}`;
    }
    const points = serie.puntos.map(([d, v]) => ({
      fecha: new Date(`${d}T00:00:00Z`),
      valor: v,
    }));
    unmountEvo();
    unmountEvo = mountPlot(chartEl, (width) =>
      Plot.plot({
        width,
        height: 290,
        marginLeft: 62,
        marginRight: 18,
        marginTop: 14,
        marginBottom: 34,
        style: { background: 'transparent', fontSize: '12px', color: '#5A626A' },
        x: { label: null, grid: false },
        y: { label: null, grid: true, tickFormat: (d) => fmtCompact(d) },
        marks: [
          Plot.areaY(points, {
            x: 'fecha',
            y: 'valor',
            fill: '#EBF2F6',
            fillOpacity: 0.75,
          }),
          Plot.lineY(points, {
            x: 'fecha',
            y: 'valor',
            stroke: '#1D4E6E',
            strokeWidth: 2,
          }),
          Plot.dot(points.slice(-1), {
            x: 'fecha',
            y: 'valor',
            fill: '#1D4E6E',
            r: 4,
          }),
          Plot.tip(
            points,
            Plot.pointerX({
              x: 'fecha',
              y: 'valor',
              title: (d) =>
                `${d.fecha.toISOString().slice(0, 10)}\n${serie.etiqueta}: ${fmtNum(d.valor)}`,
            }),
          ),
        ],
      }),
    );
  };

  if (tabBar && featured.length > 0) {
    tabBar.innerHTML = featured
      .map(
        (s, i) => `
        <button
          type="button"
          class="tab-btn"
          aria-pressed="${i === 0 ? 'true' : 'false'}"
          data-idx="${i}"
        >${escapeHtml(TAB_LABELS[s.etiqueta] || s.etiqueta.split(' ')[0])}</button>`,
      )
      .join('');
    tabBar.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-idx]');
      if (!btn) return;
      activeIdx = Number(btn.dataset.idx);
      for (const b of tabBar.querySelectorAll('button[data-idx]')) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      }
      drawEvolution();
    });
    drawEvolution();
  }

  // 3. Sector coverage horizontal bar chart
  const sectorChartEl = document.getElementById('resumen-sectores-chart');
  if (sectorChartEl) {
    const data = summary.sectores.map((s) => ({
      sector: s.sector.length > 34 ? `${s.sector.slice(0, 32)}…` : s.sector,
      full: s.sector,
      series: s.series,
      observaciones: s.observaciones,
    }));
    mountPlot(sectorChartEl, (width) =>
      Plot.plot({
        width,
        height: 290,
        marginLeft: Math.min(220, Math.floor(width * 0.44)),
        marginRight: 44,
        marginTop: 8,
        marginBottom: 28,
        style: { background: 'transparent', fontSize: '12px', color: '#3A4046' },
        x: { label: null, grid: true, ticks: 4 },
        y: { type: 'band', label: null },
        marks: [
          Plot.barX(data, {
            x: 'series',
            y: 'sector',
            sort: { y: '-x' },
            fill: '#1D4E6E',
            rx: 2,
          }),
          Plot.text(data, {
            x: 'series',
            y: 'sector',
            text: (d) => `${d.series}`,
            dx: 6,
            textAnchor: 'start',
            fill: '#5A626A',
            fontSize: 11,
          }),
          Plot.ruleX([0], { stroke: '#CBC8BF' }),
        ],
      }),
    );
  }

  // 4. Recent daily macro KPIs table
  const kpiTableEl = document.getElementById('resumen-kpis-table');
  if (kpiTableEl) {
    const base = getBaseUrl();
    const daily = kpis
      .filter((k) => k.corte === 'diario' && k.valor !== null)
      .slice(0, 12);
    renderSortableTable(kpiTableEl, {
      id: 'tabla-resumen-kpis',
      caption: 'Indicadores diarios con variación acumulada al corte más reciente',
      columns: [
        {
          key: 'variable',
          label: 'Indicador',
          type: 'text',
          render: (v, r) =>
            `<a href="${base}sectores/?sector=${encodeURIComponent(r.sector)}&variable=${encodeURIComponent(r.variable)}">${escapeHtml(v)}</a>`,
        },
        { key: 'sector', label: 'Sector', type: 'text' },
        { key: 'valor', label: 'Valor', type: 'number', render: (v) => fmtNum(v) },
        {
          key: 'diferencia',
          label: 'Diferencia',
          type: 'number',
          render: (v) => {
            if (v === null) return '—';
            const cls = v > 0 ? 'val-pos' : v < 0 ? 'val-neg' : '';
            const sign = v > 0 ? '+' : '';
            return `<span class="${cls}">${sign}${fmtNum(v)}</span>`;
          },
        },
      ],
      rows: daily,
    });
  }

  // 5. Thematic document families bar chart
  const famChartEl = document.getElementById('resumen-familias-chart');
  if (famChartEl) {
    const groups = summary.gruposFamilias || [];
    mountPlot(famChartEl, (width) =>
      Plot.plot({
        width,
        height: 280,
        marginLeft: Math.min(185, Math.floor(width * 0.42)),
        marginRight: 52,
        marginTop: 8,
        marginBottom: 28,
        style: { background: 'transparent', fontSize: '12px', color: '#3A4046' },
        x: { label: null, grid: true, ticks: 4, tickFormat: (d) => fmtCompact(d) },
        y: { type: 'band', label: null },
        marks: [
          Plot.barX(groups, {
            x: 'series',
            y: 'grupo',
            sort: { y: '-x' },
            fill: '#C27D2C',
            rx: 2,
          }),
          Plot.text(groups, {
            x: 'series',
            y: 'grupo',
            text: (d) => fmtInt(d.series),
            dx: 6,
            textAnchor: 'start',
            fill: '#5A626A',
            fontSize: 11,
          }),
          Plot.ruleX([0], { stroke: '#CBC8BF' }),
        ],
      }),
    );
  }
}
