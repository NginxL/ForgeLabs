import { toolCatalog } from '../data/tool-catalog';
import { localize, type Language } from '../lib/locale';

export function toolDirectory(language: Language) {
  const t = (pt: string, en: string) => localize(language, pt, en);
  const category = (item: typeof toolCatalog[number]) => t(item.categoryPt, item.categoryEn);
  const options = new Map(toolCatalog.map((item) => [item.category, category(item)]));
  return `
  <details class="lab-panel lab-cli" id="catalogo">
    <summary><strong>${t('Catálogo de ferramentas', 'Tool directory')}</strong><span>${toolCatalog.length}</span></summary>
    <p>${t('Encontre uma ferramenta por tarefa, consulte para que serve e abra a documentação oficial.', 'Find a tool by task, see what it does and open its official documentation.')}</p>
    <div class="catalog-controls">
      <label>${t('Buscar', 'Search')} <input type="search" id="catalog-search" placeholder="Git, Python, CI…"></label>
      <label>${t('Área', 'Area')} <select id="catalog-category"><option value="">${t('Todas', 'All')}</option>${[...options].map(([key, name]) => `<option value="${key}">${name}</option>`).join('')}</select></label>
    </div>
    <p id="catalog-count" role="status"></p>
    <div class="lab-library-grid" id="catalog-results"></div>
  </details>`;
}

export function bindToolDirectory(root: HTMLElement, language: Language) {
  const t = (pt: string, en: string, es?: string) => localize(language, pt, en, es);
  const search = root.querySelector<HTMLInputElement>('#catalog-search')!;
  const category = root.querySelector<HTMLSelectElement>('#catalog-category')!;
  const results = root.querySelector<HTMLElement>('#catalog-results')!;
  const count = root.querySelector<HTMLElement>('#catalog-count')!;
  const normalize = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
  function render() {
    const query = normalize(search.value.trim());
    const found = toolCatalog.filter((item) =>
      (!category.value || category.value === item.category) &&
      normalize([item.name, item.source, item.purpose, item.description, item.purposePt, t(item.purposePt, item.description), t(item.categoryPt, item.categoryEn)].join(' ')).includes(query),
    );
    count.textContent = `${found.length} / ${toolCatalog.length} ${t('ferramentas', 'tools', 'herramientas')}`;
    results.replaceChildren(...found.map((item) => {
      const card = document.createElement('article');
      const title = document.createElement('h4');
      title.textContent = item.name;
      const purpose = document.createElement('p');
      purpose.textContent = t(item.purposePt, item.description);
      const origin = document.createElement('small');
      origin.textContent = item.source;
      const link = document.createElement('a');
      link.href = item.docs;
      link.textContent = t('Documentação oficial', 'Official documentation');
      card.append(origin, title, purpose, link);
      return card;
    }));
  }
  search.oninput = render;
  category.onchange = render;
  const directory = root.querySelector<HTMLDetailsElement>('#catalogo')!;
  directory.addEventListener('toggle', () => { if (directory.open) render(); });
  if (location.hash === '#catalogo') directory.open = true;
  if (directory.open) render();
}
