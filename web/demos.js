'use strict';
window.Demos = (() => {
  const {tr,loc,element,link,projects,mechanisms} = Guide;
  const demos = Guide.index(ATLAS_DEMOS);
  function values(id, step) {
    if (id === 'pages') {
      const state = DemoModels.pages(step);
      return state.contents.map((s,i) => 'P'+i+' ['+s+'] ×'+state.references[i]);
    }
    if (id === 'batch') {
      const s = DemoModels.batch(step);
      return ['decode '+s.decodes,'prefill '+s.prefill,'Σ '+(s.decodes+s.prefill)+' / '+s.budget,tr('Prompt left ','Остаток промпта ')+s.remaining];
    }
    if (id === 'experts') {
      const scores = [.1,.9,.2,.8];
      return step ? DemoModels.topExperts(scores,2).map(i=>'E'+i) : scores.map((s,i)=>'E'+i+' · '+s);
    }
    if (id === 'speculation' && step === 2) return ['ABC'.slice(0,DemoModels.prefix('ABC','ABD'))+' ✓','C ✕'];
    return [];
  }
  function mount(host, id) {
    const demo = demos.get(id);
    let step = 0;
    const panel = element('section',null,'demo');
    const heading = element('h3'), limit = element('p'), visual = element('div',null,'flow'), caption = element('p');
    const controls = element('div',null,'controls'), refs = element('nav',null,'guide-links');
    const previous = element('button'), next = element('button'), reset = element('button');
    caption.setAttribute('aria-live','polite');
    controls.append(previous,next,reset);
    panel.append(heading,limit,visual,caption,controls,refs);
    host.replaceChildren(panel);
    function render() {
      const current = demo.steps[step];
      heading.textContent = loc(demo.title);
      limit.textContent = loc(demo.limit);
      visual.replaceChildren(...[loc(current.visual),...values(id,step)].map(s=>element('span',s)));
      caption.textContent = (step+1)+' / '+demo.steps.length+' · '+loc(current.caption);
      previous.textContent = tr('← Step','← Шаг'); next.textContent = tr('Step →','Шаг →'); reset.textContent = tr('Reset','Сначала');
      previous.disabled = reset.disabled = !step; next.disabled = step === demo.steps.length-1;
      refs.replaceChildren(...demo.mechanisms.map(m=>link('learn.html#mechanism-'+m,loc(mechanisms.get(m).title))),...demo.projects.map(p=>link(projects.get(p).dossier_url,projects.get(p).name)));
    }
    function resetStep() { step = 0;render(); }
    previous.onclick = () => {step--;render();};
    next.onclick = () => {step++;render();};
    reset.onclick = resetStep;
    render();
    const unsubscribe = I18N.on(render);
    return {reset:resetStep,unmount(){unsubscribe();panel.remove();}};
  }
  return {mount,demos};
})();
