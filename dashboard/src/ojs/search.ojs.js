import { attachDialogLightDismiss, escapeHtml, fetchData, getBaseUrl } from './runtime.js';

export function initGlobalSearch() {
  const openBtn = document.getElementById('open-search-btn');
  const dialog = document.getElementById('bcb-search-dialog');
  const input = document.getElementById('bcb-search-input');
  const list = document.getElementById('bcb-search-results');
  const countEl = document.getElementById('bcb-search-count');

  if (!openBtn || !dialog || !input || !list) return;
  attachDialogLightDismiss(dialog);

  let index = null;

  const renderResults = (query) => {
    if (!index) return;
    const q = query.trim().toLowerCase();
    const matches = q
      ? index
          .filter(
            (item) =>
              item.titulo.toLowerCase().includes(q) ||
              item.detalle.toLowerCase().includes(q) ||
              item.tipo.toLowerCase().includes(q),
          )
          .slice(0, 24)
      : index.slice(0, 12);

    if (countEl) {
      countEl.textContent = q
        ? `${matches.length} resultados para «${query.trim()}»`
        : `${index.length} elementos disponibles`;
    }

    const base = getBaseUrl();
    list.innerHTML = matches
      .map(
        (item) => `
        <li>
          <a href="${base}${item.ruta}">
            <div>
              <div class="search-result-title">${escapeHtml(item.titulo)}</div>
              <div class="search-result-meta">${escapeHtml(item.detalle)}</div>
            </div>
            <span class="badge">${escapeHtml(item.tipo)}</span>
          </a>
        </li>`,
      )
      .join('');
  };

  openBtn.addEventListener('click', async () => {
    dialog.showModal();
    input.focus();
    if (!index) {
      try {
        index = await fetchData('data/search_index.json');
      } catch {
        index = [];
      }
    }
    renderResults(input.value);
  });

  input.addEventListener('input', () => renderResults(input.value));

  dialog.addEventListener('close', () => {
    dialog.returnValue = '';
  });
}
