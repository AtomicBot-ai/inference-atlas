'use strict';
window.AtlasFacets = (() => {
  const schema = ATLAS_DATA.classification_schema;
  const storageKey = 'atlas-classification-filters-v1';
  const selected = {};
  const locale = text => text[I18N.lang === 'ru' ? 'ru' : 'en'];
  try {
    const previous = JSON.parse(sessionStorage.getItem(storageKey) || '{}');
    for (const [key, axis] of Object.entries(schema)) {
      if (Object.hasOwn(axis.values, previous[key])) selected[key] = previous[key];
    }
  } catch {}
  const values = (project, key) => [].concat(project.facets?.[key] || 'unknown');
  const matches = project => Object.entries(selected).every(([k, v]) => values(project, k).includes(v));
  const labels = (project, key) => values(project, key).map(id => locale(schema[key].values[id])).join(', ');
  function save() {
    try { sessionStorage.setItem(storageKey, JSON.stringify(selected)); } catch {}
    document.dispatchEvent(new Event('atlas-facets'));
  }
  function clear() {
    for (const key of Object.keys(selected)) delete selected[key];
    save();
  }
  function mount(host) {
    const details = document.createElement('details');
    details.className = 'classification-controls';
    function render() {
      const title = document.createElement('summary');
      const count = Object.keys(selected).length;
      title.textContent = (I18N.lang === 'ru' ? 'Классификация' : 'Classification') + (count ? ' (' + count + ')' : '');
      const fields = document.createElement('div');
      for (const [key, axis] of Object.entries(schema)) {
        const label = document.createElement('label');
        label.textContent = locale(axis.title);
        const select = document.createElement('select');
        select.dataset.facet = key;
        select.add(new Option(I18N.lang === 'ru' ? 'Все' : 'All', ''));
        for (const [id, text] of Object.entries(axis.values)) select.add(new Option(locale(text), id));
        select.value = selected[key] || '';
        select.onchange = () => {
          if (select.value) selected[key] = select.value;
          else delete selected[key];
          save();
          details.querySelector('[data-facet="' + key + '"]')?.focus();
        };
        label.append(select);
        fields.append(label);
      }
      const reset = document.createElement('button');
      reset.type = 'button';
      reset.textContent = I18N.lang === 'ru' ? 'Сбросить классификацию' : 'Clear classification';
      reset.onclick = clear;
      fields.append(reset);
      details.replaceChildren(title, fields);
    }
    host.append(details);
    render();
    return render;
  }
  const translate = [...document.querySelectorAll('[data-facet-controls]')].map(mount);
  const render = () => translate.forEach(update => update());
  I18N.on(render);
  document.addEventListener('atlas-facets', render);
  return {matches, labels, clear, active: () => Object.keys(selected).length > 0};
})();

