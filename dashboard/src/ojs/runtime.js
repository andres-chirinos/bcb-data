/**
 * Shared client utilities for the BCB editorial explorer:
 * data loading, Spanish number/date formatting, responsive Observable Plot mounting,
 * accessible sortable tables (DOM row reordering + Intl.Collator + aria-sort),
 * native <dialog> light-dismiss fallback, and offline CSV download.
 */

const collatorEs = new Intl.Collator('es', { numeric: true, sensitivity: 'base' });
const intFmt = new Intl.NumberFormat('es-BO', { maximumFractionDigits: 0 });
const numFmt = new Intl.NumberFormat('es-BO', { maximumFractionDigits: 2 });

export function getBaseUrl() {
  const raw = document.body?.dataset?.base || '/';
  return raw.endsWith('/') ? raw : `${raw}/`;
}

const jsonCache = new Map();

export async function fetchData(relPath) {
  const url = `${getBaseUrl()}${relPath.replace(/^\//, '')}`;
  if (!jsonCache.has(url)) {
    jsonCache.set(
      url,
      fetch(url).then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status} al cargar ${relPath}`);
        return res.json();
      }),
    );
  }
  return jsonCache.get(url);
}

export function fmtInt(n) {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return '—';
  return intFmt.format(Number(n));
}

export function fmtNum(n) {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return '—';
  return numFmt.format(Number(n));
}

export function fmtCompact(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return '—';
  if (Math.abs(v) >= 1e6) return `${numFmt.format(v / 1e6)} M`;
  if (Math.abs(v) >= 1e3) return `${numFmt.format(v / 1e3)} mil`;
  return fmtInt(v);
}

export function fmtDate(iso) {
  if (!iso || typeof iso !== 'string' || iso.length < 10) return iso || '—';
  const [y, m, d] = iso.slice(0, 10).split('-');
  const months = [
    'ene', 'feb', 'mar', 'abr', 'may', 'jun',
    'jul', 'ago', 'sep', 'oct', 'nov', 'dic',
  ];
  const mLabel = months[Number(m) - 1] || m;
  return `${Number(d)} ${mLabel} ${y}`;
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Mounts a responsive Observable Plot inside `container` using ResizeObserver
 * without horizontal overflow.
 */
export function mountPlot(container, renderFn) {
  if (!container) return () => {};
  let lastWidth = 0;

  const draw = () => {
    const rect = container.getBoundingClientRect();
    const width = Math.max(280, Math.floor(rect.width || 600));
    if (Math.abs(width - lastWidth) < 4 && container.firstChild) return;
    lastWidth = width;
    container.replaceChildren();
    const node = renderFn(width);
    if (node) container.appendChild(node);
  };

  draw();
  const ro = new ResizeObserver(() => draw());
  ro.observe(container);
  return () => ro.disconnect();
}

/**
 * Enhances a semantic <table> with Modern Web Guidance sortable column headers:
 * - <button type="button" aria-description="Ordenable"> inside <th scope="col">
 * - aria-sort on active <th> only
 * - Reorders existing <tr> elements (moveBefore fallback to appendChild) without rebuilding tbody
 * - Single visually hidden role="status" announcement
 */
export function enhanceSortableTable(tableEl, statusEl) {
  if (!tableEl || tableEl.dataset.sortBound === 'true') return;
  tableEl.dataset.sortBound = 'true';

  const tbody = tableEl.tBodies[0];
  const theadRow = tableEl.tHead?.rows[0];
  if (!tbody || !theadRow) return;

  const sortBy = (button) => {
    const th = button.closest('th');
    if (!th) return;
    const colIndex = th.cellIndex;
    const type = th.dataset.type || 'text';
    const nextDir = th.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending';

    for (const cell of theadRow.cells) cell.removeAttribute('aria-sort');
    th.setAttribute('aria-sort', nextDir);

    const factor = nextDir === 'ascending' ? 1 : -1;
    const rows = [...tbody.rows].map((row) => {
      const cell = row.cells[colIndex];
      const raw = cell?.dataset?.value ?? cell?.textContent?.trim() ?? '';
      return {
        row,
        val: type === 'number' ? Number(raw) : raw,
      };
    });

    rows.sort((a, b) => {
      if (type === 'number') {
        const aNaN = Number.isNaN(a.val);
        const bNaN = Number.isNaN(b.val);
        if (aNaN && bNaN) return 0;
        if (aNaN) return 1;
        if (bNaN) return -1;
        return factor * (a.val - b.val);
      }
      return factor * collatorEs.compare(String(a.val), String(b.val));
    });

    const move = typeof tbody.moveBefore === 'function'
      ? (row) => tbody.moveBefore(row, null)
      : (row) => tbody.appendChild(row);
    for (const item of rows) move(item.row);

    if (statusEl) {
      const dirEs = nextDir === 'ascending' ? 'ascendente' : 'descendente';
      statusEl.textContent = `Ordenado por ${button.textContent.trim()}, ${dirEs}, ${rows.length} filas.`;
    }
  };

  for (const button of theadRow.querySelectorAll('button[data-sort-col]')) {
    button.addEventListener('click', () => sortBy(button));
  }
}

/**
 * Renders a semantic, keyboard-scrollable, sortable editorial table.
 */
export function renderSortableTable(container, { id, caption, columns, rows, emptyText = 'Sin registros.' }) {
  if (!container) return;
  const captionId = `${id}-caption`;
  const statusId = `${id}-status`;

  const thHtml = columns
    .map(
      (col) => `
      <th scope="col" class="${col.type === 'number' ? 'num' : ''}" data-type="${col.type || 'text'}">
        <button type="button" data-sort-col aria-description="Ordenable">
          <span>${escapeHtml(col.label)}</span>
          <span class="sort-indicator" aria-hidden="true"></span>
        </button>
      </th>`,
    )
    .join('');

  const bodyHtml =
    rows.length === 0
      ? `<tr><td colspan="${columns.length}" class="card-note">${escapeHtml(emptyText)}</td></tr>`
      : rows
          .map((row) => {
            const cells = columns
              .map((col) => {
                const rawVal = row[col.key];
                const display = col.render ? col.render(rawVal, row) : escapeHtml(rawVal ?? '—');
                const dataVal =
                  rawVal === null || rawVal === undefined ? '' : escapeHtml(String(rawVal));
                const cls = col.type === 'number' ? 'num' : '';
                return `<td class="${cls}" data-value="${dataVal}">${display}</td>`;
              })
              .join('');
            return `<tr>${cells}</tr>`;
          })
          .join('');

  container.innerHTML = `
    <div id="${statusId}" class="sr-only" role="status"></div>
    <div class="table-wrap" tabindex="0" role="region" aria-labelledby="${captionId}">
      <table class="editorial-table" id="${id}">
        <caption id="${captionId}">${escapeHtml(caption)}</caption>
        <thead><tr>${thHtml}</tr></thead>
        <tbody>${bodyHtml}</tbody>
      </table>
    </div>
  `;

  const tableEl = container.querySelector(`#${id}`);
  const statusEl = container.querySelector(`#${statusId}`);
  enhanceSortableTable(tableEl, statusEl);
}

/**
 * Fallback light-dismiss for browsers without HTMLDialogElement.prototype.closedBy.
 */
export function attachDialogLightDismiss(dialog) {
  if (!dialog || typeof HTMLDialogElement === 'undefined') return;
  if ('closedBy' in HTMLDialogElement.prototype) return;
  if (dialog.dataset.lightDismissBound === 'true') return;
  dialog.dataset.lightDismissBound = 'true';

  let startedOutside = false;
  const outside = (e) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  dialog.addEventListener('pointerdown', (e) => {
    startedOutside = outside(e);
  });
  dialog.addEventListener('pointerup', (e) => {
    if (startedOutside && outside(e)) dialog.close();
    startedOutside = false;
  });
}

export function downloadCsv(rows, columns, filename = 'datos_bcb.csv') {
  const esc = (v) => {
    if (v === null || v === undefined) return '';
    const s = String(v);
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const header = columns.map((c) => esc(c.label)).join(',');
  const lines = rows.map((r) => columns.map((c) => esc(r[c.key])).join(','));
  const blob = new Blob([[header, ...lines].join('\n') + '\n'], {
    type: 'text/csv;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
