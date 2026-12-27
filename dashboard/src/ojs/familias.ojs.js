import * as Plot from '@observablehq/plot';
import {
  escapeHtml,
  fetchData,
  fmtCompact,
  fmtInt,
  mountPlot,
  renderSortableTable,
} from './runtime.js';

export async function mountFamilias() {
  const payload = await fetchData('data/familias.json');
  const familias = payload.familias || [];
  const grupos = payload.grupos || [];

  const grupoSel = document.getElementById('fam-grupo');
  const searchInput = document.getElementById('fam-buscar');
  const kpiStrip = document.getElementById('familias-kpi-strip');
  const chartEl = document.getElementById('familias-volumen-chart');
  const tableEl = document.getElementById('familias-tabla');
  const seriesSlot = document.getElementById('familias-series-destacadas');
  const seriesNote = document.getElementById('familias-series-note');

  if (!grupoSel || !searchInput) return;

  grupoSel.innerHTML =
    '<option value="">Todos los grupos</option>' +
    grupos
      .map((g) => `<option value="${escapeHtml(g.grupo)}">${escapeHtml(g.grupo)}</option>`)
      .join('');

  const params = new URLSearchParams(window.location.search);
  const initGrupo = params.get('grupo');
  if (initGrupo && grupos.some((g) => g.grupo === initGrupo)) {
    grupoSel.value = initGrupo;
  }

  let unmountChart = () => {};

  const render = () => {
    const grupo = grupoSel.value;
    const q = searchInput.value.trim().toLowerCase();

    const filtered = familias.filter(
      (f) =>
        (!grupo || f.grupo === grupo) &&
        (!q ||
          f.titulo.toLowerCase().includes(q) ||
          f.grupo.toLowerCase().includes(q) ||
          (f.destacadas || []).some((d) => d.nombre.toLowerCase().includes(q))),
    );

    const totalObs = filtered.reduce((acc, f) => acc + f.observaciones, 0);
    const totalSeries = filtered.reduce((acc, f) => acc + f.series, 0);
    const totalArch = filtered.reduce((acc, f) => acc + f.archivos, 0);

    if (kpiStrip) {
      kpiStrip.innerHTML = `
        <div class="kpi-cell">
          <div class="kpi-label">Familias</div>
          <div class="kpi-value">${fmtInt(filtered.length)}</div>
          <div class="kpi-detail">Colecciones tabulares normalizadas</div>
        </div>
        <div class="kpi-cell">
          <div class="kpi-label">Archivos</div>
          <div class="kpi-value">${fmtInt(totalArch)}</div>
          <div class="kpi-detail">Hojas de cálculo procesadas</div>
        </div>
        <div class="kpi-cell">
          <div class="kpi-label">Series</div>
          <div class="kpi-value">${fmtInt(totalSeries)}</div>
          <div class="kpi-detail">Series temporales extraídas</div>
        </div>
        <div class="kpi-cell">
          <div class="kpi-label">Registros</div>
          <div class="kpi-value">${fmtCompact(totalObs)}</div>
          <div class="kpi-detail">Observaciones consolidadas</div>
        </div>
      `;
    }

    const topForChart = filtered.slice(0, 14);
    unmountChart();
    unmountChart = mountPlot(chartEl, (width) =>
      Plot.plot({
        width,
        height: Math.max(260, topForChart.length * 24 + 44),
        marginLeft: Math.min(230, Math.floor(width * 0.44)),
        marginRight: 58,
        marginTop: 10,
        marginBottom: 30,
        style: { background: 'transparent', fontSize: '12px', color: '#3A4046' },
        x: { label: 'Observaciones', grid: true, tickFormat: (d) => fmtCompact(d) },
        y: { label: null },
        marks: [
          Plot.barX(topForChart, {
            x: 'observaciones',
            y: 'titulo',
            sort: { y: '-x' },
            fill: '#1D4E6E',
            rx: 2,
          }),
          Plot.text(topForChart, {
            x: 'observaciones',
            y: 'titulo',
            text: (d) => fmtCompact(d.observaciones),
            dx: 6,
            textAnchor: 'start',
            fill: '#5A626A',
            fontSize: 11,
          }),
          Plot.ruleX([0], { stroke: '#CBC8BF' }),
        ],
      }),
    );

    renderSortableTable(tableEl, {
      id: 'tabla-familias-catalogo',
      caption: 'Familias de documentos tabulares del BCB con archivos, series y observaciones',
      columns: [
        { key: 'titulo', label: 'Familia', type: 'text' },
        {
          key: 'grupo',
          label: 'Grupo',
          type: 'text',
          render: (g) => `<span class="badge">${escapeHtml(g)}</span>`,
        },
        { key: 'archivos', label: 'Archivos', type: 'number', render: (v) => fmtInt(v) },
        { key: 'series', label: 'Series', type: 'number', render: (v) => fmtInt(v) },
        {
          key: 'observaciones',
          label: 'Observaciones',
          type: 'number',
          render: (v) => fmtInt(v),
        },
      ],
      rows: filtered,
    });

    // Highlight representative series from matching families
    const highlighted = [];
    for (const f of filtered.slice(0, 12)) {
      for (const s of (f.destacadas || []).slice(0, 2)) {
        highlighted.push({
          familia: f.titulo,
          grupo: f.grupo,
          serie: s.nombre,
          observaciones: s.filas,
        });
      }
    }

    if (seriesNote) {
      seriesNote.textContent = `Muestra de series destacadas con mayor volumen dentro de las ${filtered.length} familias seleccionadas.`;
    }

    renderSortableTable(seriesSlot, {
      id: 'tabla-familias-series',
      caption: 'Series destacadas dentro de las familias documentales',
      columns: [
        { key: 'familia', label: 'Familia', type: 'text' },
        { key: 'serie', label: 'Serie', type: 'text' },
        {
          key: 'observaciones',
          label: 'Observaciones',
          type: 'number',
          render: (v) => fmtInt(v),
        },
      ],
      rows: highlighted,
    });
  };

  grupoSel.addEventListener('change', render);
  searchInput.addEventListener('input', render);
  render();
}
