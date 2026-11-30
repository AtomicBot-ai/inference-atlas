(() => {
  const {$,tr,loc,element,link,projects} = Guide;
  const pid = $('project-dossier').dataset.project;
  async function refreshStars() {
    const counter = $('repository-stars');
    if (!counter || !['http:', 'https:'].includes(location.protocol)) return;
    try {
      const response = await fetch('../live-signals.json', {cache: 'no-cache'});
      if (!response.ok) return;
      const snapshot = await response.json();
      const observation = snapshot.by_project?.[pid];
      if (snapshot.schema_version !== 1 || !hasNewerGitHubStars(observation, counter.dataset.observed)) return;
      counter.textContent = '★ ' + observation.stars.toLocaleString(document.documentElement.lang);
      counter.title = observation.stars_as_of.slice(0, 10);
      counter.dataset.observed = observation.stars_as_of;
      counter.hidden = false;
    } catch {
      // The build includes the last verified observation for offline use.
    }
  }
  refreshStars();
  const relevant = ATLAS_LEARNING.mechanisms.filter(m=>m.implementations.some(e=>e.project_id===pid));
  function render() {
    const profile=$('engineering-profile');
    profile.replaceChildren();
    const heading=text=>profile.append(element('h2',text));
    const list=items=>{const ul=element('ul');items.forEach(item=>{const li=element('li');li.append(...item);ul.append(li);});profile.append(ul);};
    if(relevant.length){
      heading(tr('Mechanisms and trade-offs','Механизмы и компромиссы'));
      list(relevant.map(m=>{
        const edge=m.implementations.find(e=>e.project_id===pid);
        return [link('../learn.html#mechanism-'+m.id,loc(m.title)), ' · '+loc(m.tradeoff)+' · ', link('#'+edge.locator.split('#')[1],edge.decision_title)];
      }));
      const bottlenecks=ATLAS_LEARNING.bottlenecks.filter(b=>relevant.some(m=>b.mechanisms.includes(m.id)));
      heading(tr('Related resource limits','Связанные ограничения ресурсов'));
      list(bottlenecks.map(b=>[link('../graph.html#bottleneck-'+b.id,loc(b.title))]));
    } else profile.append(element('p',tr('Mechanism coverage: insufficient dossier evidence for a mapping.','Покрытие механизмов: сведений досье недостаточно для связи.')));
    profile.append(element('p',tr('Evidence is editorial. Consult the decision and bibliography for the applicable model, backend and version. Independent reproduction is unknown here.','Свидетельство редакционное. Условия по модели, бэкенду и версии смотрите в решении и библиографии. Независимое воспроизведение здесь не установлено.')));
  }
  I18N.on(render);render();
})();
