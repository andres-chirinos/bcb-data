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

const SHORT_TITLES = {
  'series-historicas': 'Series',
  'indicadores-coyuntura': 'Indicadores',
  'catalogo-documental': 'Catálogo',
};

export async function mountDatos() {
  const datasets = await fetchData('data/datasets.json');
  const cardsEl = document.getElementById('datos-conjuntos-grid');
  const chartEl = document.getElementById('datos-cobertura-chart');
  const previewEl = document.getElementById('datos-vista-tabla');
  const previewNote = document.getElementById('datos-vista-note');
  const searchEl = document.getElementById('datos-buscar');

  if (!cardsEl || !previewEl) return;

  let activeId = datasets[0]?.id || '';
  const base = getBaseUrl();

  const renderCards = () => {
    cardsEl.innerHTML = datasets
      .map(
        (ds) => `
        <article class="dataset-card ${ds.id === activeId ? 'is-selected' : ''}">
          <div>
            <h3>${escapeHtml(SHORT_TITLES[ds.id] || ds.titulo.split(' ')[0])}</h3>
            <p>${escapeHtml(ds.descripcion)}</p>
          </div>
          <div>
            <div class="dataset-meta">
              <span class="badge badge-accent">${escapeHtml(ds.cobertura)}</span>
              <span class="badge">${fmtInt(ds.filas)} filas</span>
              <span class="badge">${fmtInt(ds.columnas)} columnas</span>
            </div>
            <div class="dataset-actions">
              <button
                type="button"
                class="btn-editorial ${ds.id === activeId ? 'btn-editorial-primary' : ''}"
                data-select-ds="${escapeHtml(ds.id)}"
              >Explorar</button>
              <a
                class="btn-editorial"
                href="${base}${ds.descarga}"
                download
              >Descargar</a>
            </div>
          </div>
        </article>`,
      )
      .join('');
  };

  const renderPreview = () => {
    const ds = datasets.find((x) => x.id === activeId);
    if (!ds) return;
    const q = (searchEl?.value || '').trim().toLowerCase();
    const rows = q
      ? ds.muestra.filter((r) =>
          Object.values(r).some((v) => String(v ?? '').toLowerCase().includes(q)),
        )
      : ds.muestra;

    if (previewNote) {
      previewNote.textContent = `${ds.titulo} · Mostrando ${fmtInt(rows.length)} registros de vista previa (descarga completa: ${fmtInt(ds.filas)} filas).`;
    }

    const columns = ds.campos.map((c) => ({
      key: c.key,
      label: c.label,
      type: c.type === 'number' ? 'number' : 'text',
      render:
        c.type === 'number'
          ? (v) => fmtNum(v)
          : c.type === 'date'
            ? (v) => fmtDate(v)
            : undefined,
    }));

    renderSortableTable(previewEl, {
      id: 'tabla-datos-vista',
      caption: `Vista previa de ${ds.titulo}`,
      columns,
      rows,
    });
  };

  if (chartEl) {
    mountPlot(chartEl, (width) =>
      Plot.plot({
        width,
        height: 170,
        marginLeft: 110,
        marginRight: 64,
        marginTop: 8,
        marginBottom: 28,
        style: { background: 'transparent', fontSize: '12px', color: '#3A4046' },
        x: { label: 'Filas disponibles', grid: true, tickFormat: (d) => fmtCompact(d) },
        y: { label: null },
        marks: [
          Plot.barX(
            datasets.map((d) => ({
              nombre: SHORT_TITLES[d.id] || d.titulo,
              filas: d.filas,
            })),
            {
              x: 'filas',
              y: 'nombre',
              sort: { y: '-x' },
              fill: '#1D4E6E',
              rx: 2,
            },
          ),
          Plot.text(
            datasets.map((d) => ({
              nombre: SHORT_TITLES[d.id] || d.titulo,
              filas: d.filas,
            })),
            {
              x: 'filas',
              y: 'nombre',
              text: (d) => fmtInt(d.filas),
              dx: 6,
              textAnchor: 'start',
              fill: '#5A626A',
              fontSize: 11,
            },
          ),
          Plot.ruleX([0], { stroke: '#CBC8BF' }),
        ],
      }),
    );
  }

  cardsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-select-ds]');
    if (!btn) return;
    activeId = btn.dataset.selectDs;
    renderCards();
    renderPreview();
  });

  if (searchEl) {
    searchEl.addEventListener('input', renderPreview);
  }

  renderCards();
  renderPreview();
}
