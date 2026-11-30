(() => {
  const {$,tr,loc,element,link,projects} = Guide;
  const pid = $('project-dossier').dataset.project;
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
      // Compare by shared mechanisms, showing why each project appears.
      const overlaps = new Map();
      for(const m of relevant){
        for(const id of new Set(m.implementations.map(e=>e.project_id))){
          if(id===pid)continue;
          if(!overlaps.has(id))overlaps.set(id,[]);
          overlaps.get(id).push(m);
        }
      }
      const matches=[...overlaps].sort((a,b)=>b[1].length-a[1].length || a[0].localeCompare(b[0])).slice(0,3);
      if(matches.length){
        heading(tr('Other projects with shared mechanisms','Другие проекты с общими механизмами'));
        list(matches.map(([id,ms])=>[link(id+'.html',projects.get(id).name),' · '+ms.map(m=>loc(m.title)).join(', ')]));
      }
    } else profile.append(element('p',tr('Mechanism coverage: insufficient dossier evidence for a mapping.','Покрытие механизмов: сведений досье недостаточно для связи.')));
    profile.append(element('p',tr('Evidence is editorial. Consult the decision and bibliography for the applicable model, backend and version. Independent reproduction is unknown here.','Свидетельство редакционное. Условия по модели, бэкенду и версии смотрите в решении и библиографии. Независимое воспроизведение здесь не установлено.')));
  }
  I18N.on(render);render();
})();
