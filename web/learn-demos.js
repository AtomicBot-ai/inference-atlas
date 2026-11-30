(() => {
  const { $, loc, element } = Guide;
  const select = $('demo-choice');
  let instance;
  function options() {
    const id = select.value;
    select.replaceChildren(...ATLAS_DEMOS.map(d => {
      const option = element('option',loc(d.title));
      option.value = d.id;
      return option;
    }));
    if (id) select.value = id;
  }
  function show(id) {
    instance?.unmount();
    select.value = id;
    instance = Demos.mount($('demo-panel'),id);
  }
  function follow() {
    const id = location.hash.replace(/^#demo-/, '');
    if (Demos.demos.has(id)) {
      show(id);
      $('demos').scrollIntoView();
    }
  }
  select.onchange = () => {location.hash = 'demo-'+select.value;};
  I18N.on(options);
  options();
  show(select.value);
  window.addEventListener('hashchange',follow);
  follow();
})();
