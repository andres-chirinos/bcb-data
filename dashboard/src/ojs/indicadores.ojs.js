import * as Plot from '@observablehq/plot';
import {
  escapeHtml,
  fetchData,
  fmtCompact,
  fmtDate,
  fmtInt,
  fmtNum,
  mountPlot,
  renderSortableTable,
} from './runtime.js';

export async function mountIndicadores() {
  const kpis = await fetchData('data/kpis.json');

  const sectorSel = document.getElementById('kpi-sector');
  const corteSel = document.getElementById('kpi-corte');
  const varSel = document.getElementById('kpi-variacion');
  const kpiStrip = document.getElementById('indicadores-kpi-strip');
  const chartEl = document.getElementById('indicadores-variaciones-chart');
  const chartNote = document.getElementById('indicadores-variaciones-note');
  const tableEl = document.getElementById('indicadores-tabla');

  if (!sectorSel || !corteSel || !varSel) return;

  const sectores = [...new Set(kpis.map((k) => k.sector))].sort((a, b) =>
    a.localeCompare(b, 'es'),
  );
  sectorSel.innerHTML =
    '<option value="">Todos los sectores</option>' +
    sectores.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join('');

  let unmountChart = () => {};

  const render = () => {
    const sector = sectorSel.value;
    const corte = corteSel.value;
    const variacion = varSel.value;

    const filtered = kpis.filter(
      (k) =>
        (!sector || k.sector === sector) &&
        (!corte || k.corte === corte) &&
        (!variacion || k.variacion === variacion),
    );

    const positivos = filtered.filter((k) => k.diferencia !== null && k.diferencia > 0).length;
    const negativos = filtered.filter((k) => k.diferencia !== null && k.diferencia < 0).length;
    const estables = filtered.length - positivos - negativos;

    if (kpiStrip) {
      kpiStrip.innerHTML = `
        <div class="kpi-cell">
          <div class="kpi-label">Registros</div>
          <div class="kpi-value">${fmtInt(filtered.length)}</div>
          <div class="kpi-detail">Indicadores en selección actual</div>
        </div>
        <div class="kpi-cell">
          <div class="kpi-label">Alza</div>
          <div class="kpi-value">${fmtInt(positivos)}</div>
          <div class="kpi-detail">Diferencia positiva frente al período previo</div>
        </div>
        <div class="kpi-cell">
          <div class="kpi-label">Baja</div>
          <div class="kpi-value">${fmtInt(negativos)}</div>
          <div class="kpi-detail">Diferencia negativa frente al período previo</div>
        </div>
        <div class="kpi-cell">
          <div class="kpi-label">Estables</div>
          <div class="kpi-value">${fmtInt(estables)}</div>
          <div class="kpi-detail">Sin cambio o sin dato comparativo</div>
        </div>
      `;
    }

    const withPct = filtered
      .filter((k) => k.valor !== null && k.anterior !== null && k.anterior !== 0)
      .map((k) => ({
        ...k,
        etiqueta: k.variable.length > 36 ? `${k.variable.slice(0, 34)}…` : k.variable,
        pct: ((k.valor - k.anterior) / Math.abs(k.anterior)) * 100,
      }))
      .sort((a, b) => Math.abs(b.pct) - Math.abs(a.pct))
      .slice(0, 14);

    if (chartNote) {
      chartNote.textContent = `Mayores variaciones porcentuales (${withPct.length} indicadores) en corte ${corte || 'todos'}.`;
    }

    unmountChart();
    unmountChart = mountPlot(chartEl, (width) =>
      Plot.plot({
        width,
        height: Math.max(260, withPct.length * 24 + 44),
        marginLeft: Math.min(230, Math.floor(width * 0.44)),
        marginRight: 52,
        marginTop: 10,
        marginBottom: 30,
        style: { background: 'transparent', fontSize: '12px', color: '#3A4046' },
        x: { label: 'Variación (%)', grid: true },
        y: { label: null },
        marks: [
          Plot.barX(withPct, {
            x: 'pct',
            y: 'etiqueta',
            sort: { y: '-x' },
            fill: (d) => (d.pct >= 0 ? '#1D4E6E' : '#B84A39'),
            rx: 2,
          }),
          Plot.ruleX([0], { stroke: '#16181A', strokeWidth: 1 }),
          Plot.tip(
            withPct,
            Plot.pointerY({
              x: 'pct',
              y: 'etiqueta',
              title: (d) =>
                `${d.variable} (${d.sector})\nActual: ${fmtNum(d.valor)} | Anterior: ${fmtNum(d.anterior)}\nVariación: ${d.pct > 0 ? '+' : ''}${fmtNum(d.pct)} %`,
            }),
          ),
        ],
      }),
    );

    renderSortableTable(tableEl, {
      id: 'tabla-indicadores-detalle',
      caption: 'Indicadores de coyuntura del BCB con valor actual, anterior y diferencia',
      columns: [
        { key: 'sector', label: 'Sector', type: 'text' },
        { key: 'variable', label: 'Indicador', type: 'text' },
        { key: 'corte', label: 'Corte', type: 'text' },
        { key: 'variacion', label: 'Variación', type: 'text' },
        { key: 'fecha', label: 'Fecha', type: 'text', render: (d) => fmtDate(d) },
        { key: 'valor', label: 'Valor', type: 'number', render: (v) => fmtNum(v) },
        { key: 'anterior', label: 'Anterior', type: 'number', render: (v) => fmtNum(v) },
        {
          key: 'diferencia',
          label: 'Diferencia',
          type: 'number',
          render: (v) => {
            if (v === null) return '—';
            const cls = v > 0 ? 'val-pos' : v < 0 ? 'val-neg' : '';
            return `<span class="${cls}">${v > 0 ? '+' : ''}${fmtCompact(v)}</span>`;
          },
        },
      ],
      rows: filtered,
    });
  };

  sectorSel.addEventListener('change', render);
  corteSel.addEventListener('change', render);
  varSel.addEventListener('change', render);
  render();
}
