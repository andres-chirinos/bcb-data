import * as Plot from '@observablehq/plot';
import {
  downloadCsv,
  escapeHtml,
  fetchData,
  fmtCompact,
  fmtDate,
  fmtInt,
  fmtNum,
  mountPlot,
  renderSortableTable,
} from './runtime.js';

export async function mountSectores() {
  const [catalog, seriesData] = await Promise.all([
    fetchData('data/series_catalog.json'),
    fetchData('data/series_data.json'),
  ]);

  const sectorSel = document.getElementById('filtro-sector');
  const varSel = document.getElementById('filtro-variable');
  const monedaSel = document.getElementById('filtro-moneda');
  const periodoSel = document.getElementById('filtro-periodo');
  const dlBtn = document.getElementById('descargar-serie-btn');
  const kpiStrip = document.getElementById('sectores-kpi-strip');
  const evoChart = document.getElementById('sectores-evolucion-chart');
  const evoNote = document.getElementById('sectores-evolucion-note');
  const denomChart = document.getElementById('sectores-denominaciones-chart');
  const denomNote = document.getElementById('sectores-denominaciones-note');
  const tableSlot = document.getElementById('sectores-tabla');

  if (!sectorSel || !varSel || !monedaSel || !periodoSel) return;

  const sectores = [...new Set(catalog.map((s) => s.sector))].sort((a, b) =>
    a.localeCompare(b, 'es'),
  );
  sectorSel.innerHTML = sectores
    .map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`)
    .join('');

  const params = new URLSearchParams(window.location.search);
  const initSector = params.get('sector');
  const initVar = params.get('variable');
  const initMoneda = params.get('moneda');

  if (initSector && sectores.includes(initSector)) {
    sectorSel.value = initSector;
  } else if (sectores.includes('Banca Central')) {
    sectorSel.value = 'Banca Central';
  }

  let unmountEvo = () => {};
  let unmountDenom = () => {};
  let currentExportRows = [];
  let currentMeta = null;

  const populateVariables = (preferredVar) => {
    const s = sectorSel.value;
    const vars = [...new Set(catalog.filter((x) => x.sector === s).map((x) => x.variable))].sort(
      (a, b) => a.localeCompare(b, 'es'),
    );
    varSel.innerHTML = vars
      .map((v) => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`)
      .join('');
    if (preferredVar && vars.includes(preferredVar)) {
      varSel.value = preferredVar;
    }
  };

  const populateMonedas = (preferredMoneda) => {
    const s = sectorSel.value;
    const v = varSel.value;
    const monedas = catalog
      .filter((x) => x.sector === s && x.variable === v)
      .map((x) => x.moneda);
    monedaSel.innerHTML = monedas
      .map((m) => `<option value="${escapeHtml(m)}">${escapeHtml(m)}</option>`)
      .join('');
    if (preferredMoneda && monedas.includes(preferredMoneda)) {
      monedaSel.value = preferredMoneda;
    } else if (monedas.includes('Total')) {
      monedaSel.value = 'Total';
    }
  };

  const renderAll = () => {
    const s = sectorSel.value;
    const v = varSel.value;
    const m = monedaSel.value;
    const years = periodoSel.value;
    const meta = catalog.find((x) => x.sector === s && x.variable === v && x.moneda === m);
    if (!meta) return;
    currentMeta = meta;

    const rawPoints = seriesData[meta.id] || [];
    const maxYear = Number(meta.hasta.slice(0, 4));
    const minCutoff =
      years === 'all' ? '0000-00-00' : `${maxYear - Number(years)}-01-01`;
    const filtered = rawPoints.filter(([d]) => d >= minCutoff);
    const points = filtered.map(([d, val]) => ({
      fechaIso: d,
      fecha: new Date(`${d}T00:00:00Z`),
      valor: val,
    }));

    const vals = points.map((p) => p.valor);
    const minVal = vals.length ? Math.min(...vals) : null;
    const maxVal = vals.length ? Math.max(...vals) : null;

    if (kpiStrip) {
      const yoy =
        meta.variacionInteranualPct !== null
          ? `${meta.variacionInteranualPct > 0 ? '+' : ''}${fmtNum(meta.variacionInteranualPct)} %`
          : '—';
      kpiStrip.innerHTML = `
        <div class="kpi-cell">
          <div class="kpi-label">Último</div>
          <div class="kpi-value">${fmtNum(meta.ultimoValor)}</div>
          <div class="kpi-detail">Al ${fmtDate(meta.hasta)}</div>
        </div>
        <div class="kpi-cell">
          <div class="kpi-label">Interanual</div>
          <div class="kpi-value">${yoy}</div>
          <div class="kpi-detail">Variación aproximada a 12 meses</div>
        </div>
        <div class="kpi-cell">
          <div class="kpi-label">Mínimo</div>
          <div class="kpi-value">${fmtNum(minVal)}</div>
          <div class="kpi-detail">En el período seleccionado</div>
        </div>
        <div class="kpi-cell">
          <div class="kpi-label">Máximo</div>
          <div class="kpi-value">${fmtNum(maxVal)}</div>
          <div class="kpi-detail">${fmtInt(points.length)} observaciones</div>
        </div>
      `;
    }

    if (evoNote) {
      evoNote.textContent = `${meta.sector} · ${meta.variable} (${meta.moneda})`;
    }

    unmountEvo();
    unmountEvo = mountPlot(evoChart, (width) =>
      Plot.plot({
        width,
        height: 310,
        marginLeft: 66,
        marginRight: 20,
        marginTop: 14,
        marginBottom: 34,
        style: { background: 'transparent', fontSize: '12px', color: '#5A626A' },
        x: { label: null },
        y: { label: null, grid: true, tickFormat: (d) => fmtCompact(d) },
        marks: [
          Plot.areaY(points, {
            x: 'fecha',
            y: 'valor',
            fill: '#EBF2F6',
            fillOpacity: 0.7,
          }),
          Plot.lineY(points, {
            x: 'fecha',
            y: 'valor',
            stroke: '#1D4E6E',
            strokeWidth: 2,
          }),
          Plot.tip(
            points,
            Plot.pointerX({
              x: 'fecha',
              y: 'valor',
              title: (d) => `${fmtDate(d.fechaIso)}\nValor: ${fmtNum(d.valor)}`,
            }),
          ),
        ],
      }),
    );

    // Denominations comparison for same variable (or annual averages if only 1 denomination)
    const siblings = catalog.filter((x) => x.sector === s && x.variable === v);
    unmountDenom();
    if (siblings.length > 1) {
      if (denomNote) {
        denomNote.textContent = `Último valor por denominación publicada para «${v}» (no sumar denominaciones distintas).`;
      }
      unmountDenom = mountPlot(denomChart, (width) =>
        Plot.plot({
          width,
          height: 260,
          marginLeft: Math.min(185, Math.floor(width * 0.4)),
          marginRight: 58,
          marginTop: 10,
          marginBottom: 28,
          style: { background: 'transparent', fontSize: '12px', color: '#3A4046' },
          x: { label: null, grid: true, ticks: 4, tickFormat: (d) => fmtCompact(d) },
          y: { type: 'band', label: null },
          marks: [
            Plot.barX(siblings, {
              x: 'ultimoValor',
              y: 'moneda',
              sort: { y: '-x' },
              fill: (d) =>
                d.moneda.startsWith('PRO MEMORIA')
                  ? '#848C94'
                  : d.moneda === m
                    ? '#1D4E6E'
                    : '#C27D2C',
              rx: 2,
            }),
            Plot.text(siblings, {
              x: 'ultimoValor',
              y: 'moneda',
              text: (d) => fmtCompact(d.ultimoValor),
              dx: 6,
              textAnchor: 'start',
              fill: '#5A626A',
              fontSize: 11,
            }),
            Plot.ruleX([0], { stroke: '#CBC8BF' }),
          ],
        }),
      );
    } else {
      const byYear = new Map();
      for (const p of points) {
        const y = p.fechaIso.slice(0, 4);
        if (!byYear.has(y)) byYear.set(y, { sum: 0, n: 0 });
        const acc = byYear.get(y);
        acc.sum += p.valor;
        acc.n += 1;
      }
      const annual = [...byYear.entries()]
        .map(([anio, acc]) => ({ anio, promedio: acc.sum / acc.n }))
        .slice(-15);
      if (denomNote) {
        denomNote.textContent = `Promedio anual reciente de «${v}» (${m}).`;
      }
      unmountDenom = mountPlot(denomChart, (width) =>
        Plot.plot({
          width,
          height: 260,
          marginLeft: 62,
          marginRight: 16,
          marginTop: 12,
          marginBottom: 34,
          style: { background: 'transparent', fontSize: '12px', color: '#3A4046' },
          x: { type: 'band', label: null, tickRotate: -30 },
          y: { label: null, grid: true, tickFormat: (d) => fmtCompact(d) },
          marks: [
            Plot.barY(annual, {
              x: 'anio',
              y: 'promedio',
              fill: '#1D4E6E',
              rx: 2,
            }),
            Plot.ruleY([0], { stroke: '#CBC8BF' }),
          ],
        }),
      );
    }

    currentExportRows = [...points].reverse().map((p) => ({
      fecha: p.fechaIso,
      sector: meta.sector,
      variable: meta.variable,
      moneda: meta.moneda,
      valor: p.valor,
    }));

    renderSortableTable(tableSlot, {
      id: 'tabla-serie-detalle',
      caption: `Registros históricos de ${meta.variable} (${meta.moneda})`,
      columns: [
        { key: 'fecha', label: 'Fecha', type: 'text', render: (d) => fmtDate(d) },
        { key: 'moneda', label: 'Denominación', type: 'text' },
        { key: 'valor', label: 'Valor', type: 'number', render: (val) => fmtNum(val) },
      ],
      rows: currentExportRows.slice(0, 120),
    });
  };

  populateVariables(initVar);
  populateMonedas(initMoneda);
  renderAll();

  sectorSel.addEventListener('change', () => {
    populateVariables(null);
    populateMonedas(null);
    renderAll();
  });

  varSel.addEventListener('change', () => {
    populateMonedas(null);
    renderAll();
  });

  monedaSel.addEventListener('change', renderAll);
  periodoSel.addEventListener('change', renderAll);

  if (dlBtn) {
    dlBtn.addEventListener('click', () => {
      if (!currentMeta) return;
      const slug = currentMeta.variable
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      downloadCsv(
        currentExportRows,
        [
          { key: 'fecha', label: 'Fecha' },
          { key: 'sector', label: 'Sector' },
          { key: 'variable', label: 'Variable' },
          { key: 'moneda', label: 'Denominación' },
          { key: 'valor', label: 'Valor' },
        ],
        `bcb-${slug || 'serie'}.csv`,
      );
    });
  }
}
