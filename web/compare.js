(() => {
  const {$,tr,loc,element,link,projects,mechanisms}=Guide;
  const {presets,profiles,architecture,scenarios}=ATLAS_COMPARISON;
  const modes={evidence:['Capabilities and evidence','Возможности и свидетельства'],architecture:['Architecture and flow','Архитектура и поток данных'],scenario:['Scenario fit','Применимость к сценарию'],tradeoffs:['Trade-offs','Компромиссы'],sources:['Sources and scope','Источники и границы']};
  const scenarioMap=Guide.index(scenarios);
  const membership=new Map();
  for(const [mid,m] of mechanisms){
    for(const edge of m.implementations){
      if(!membership.has(edge.project_id)) membership.set(edge.project_id,new Map());
      const rows=membership.get(edge.project_id);
      if(!rows.has(mid))rows.set(mid,[]);
      rows.get(mid).push(edge);
    }
  }
  const has=(pid,mid)=>membership.get(pid)?.has(mid);
  const sorted=[...projects.values()].sort((a,b)=>a.name.localeCompare(b.name));
  let selected, mode, scenario;
  function option(value,text){
    const o=element('option',text);o.value=value;return o;
  }
  function fill(id,rows,all=false){
    const previous=$(id).value;
    $(id).replaceChildren(...(all?[option('',tr('All','Все'))]:[]),...rows.map(([v,t])=>option(v,t)));
    if([...$(id).options].some(o=>o.value===previous))$(id).value=previous;
  }
  function url(ids,view=mode,caseId=scenario){
    return '#'+new URLSearchParams({projects:ids.join(','),view,scenario:caseId}).toString();
  }
  function read(){
    const params=new URLSearchParams(location.hash.slice(1));
    selected=[...new Set((params.get('projects')||'').split(',').filter(id=>projects.has(id)))].slice(0,4);
    if(!selected.length) selected=[...presets[0]];
    if(selected.length===1) selected.push(presets[0].find(id=>id!==selected[0]));
    mode=Object.hasOwn(modes,params.get('view'))?params.get('view'):'evidence';
    scenario=scenarioMap.has(params.get('scenario'))?params.get('scenario'):scenarios[0].id;
    if(location.hash!==url(selected))history.replaceState(null,'',url(selected));
  }
  function controls(){
    const cases=scenarios.map(s=>[s.id,loc(s.title)]);
    fill('mode',Object.entries(modes).map(([id,t])=>[id,tr(...t)]));
    fill('scenario',cases);fill('match-scenario',cases,true);
    fill('family',Object.keys(ATLAS_DATA.categories).map(id=>[id,I18N.cat(id)]),true);
    fill('platform',[...new Set(sorted.flatMap(p=>p.platforms))].sort().map(k=>[k,k]),true);
    fill('mechanism',[...mechanisms.values()].map(m=>[m.id,loc(m.title)]),true);
    $('mode').value=mode;$('scenario').value=scenario;
    $('scenario-label').hidden=mode!=='scenario';
    $('presets').replaceChildren(...presets.map(ids=>link(url(ids,ATLAS_COMPARISON.architecture_sets?.some(set=>set.join()===ids.join())?'architecture':mode),ids.map(id=>projects.get(id).name).join(' / '))));
    slots();
  }
  function slots(){
    const search=$('find').value.trim().toLowerCase(), family=$('family').value, platform=$('platform').value;
    const mid=$('mechanism').value, applicable=scenarioMap.get($('match-scenario').value);
    const candidates=sorted.filter(p=>AtlasFacets.matches(p) && [p.name,p.id,...p.tags].some(v=>v.toLowerCase().includes(search)) &&
      (!family||p.category===family) && (!platform||p.platforms.includes(platform)) && (!mid||has(p.id,mid)) &&
      (!applicable||applicable.mechanisms.some(id=>has(p.id,id))));
    const available=candidates.filter(p=>!selected.includes(p.id));
    const activeFilters=[search,family,platform,mid,applicable].filter(Boolean).length;
    $('filter-count').textContent=activeFilters?' ('+activeFilters+')':'';
    $('matches').textContent=available.length
      ? tr('Available to add or replace','Доступно для добавления или замены')+' · '+available.length
      : tr('No other projects match these filters.','По этим фильтрам других проектов нет.');
    const focusedSlot=[...$('slots').querySelectorAll('select')].indexOf(document.activeElement);
    $('slots').replaceChildren(...Array.from({length:Math.min(selected.length+1,4)},(_,i)=>{
      const current=selected[i];
      const label=element('label',current?tr('Project ','Проект ')+(i+1):tr('Add project','Добавить проект'));
      const select=element('select');
      if(current)select.append(option(current,projects.get(current).name));
      if(!current)select.append(option('',available.length?tr('Choose…','Выберите…'):tr('No matches','Нет результатов')));
      if(current && selected.length>2)select.append(option('',tr('Remove','Убрать')));
      for(const p of available)select.append(option(p.id,p.name));
      select.value=current||'';
      select.disabled=select.options.length===1;
      select.onchange=()=>{const next=[...selected];if(select.value)next[i]=select.value;else next.splice(i,1);location.hash=url(next);};
      label.append(select);return label;
    }));
    if(focusedSlot>=0)$('slots').querySelectorAll('select')[focusedSlot]?.focus();
  }
  const unknown=()=>element('span',tr('Unknown · no linked evidence','Неизвестно · нет привязанного свидетельства'));
  function decisions(pid,mid){
    const edges=membership.get(pid)?.get(mid);
    if(!edges){
      const record=ATLAS_COMPARISON.assessments.find(a=>a.project_id===pid && a.mechanism_id===mid);
      if(!record)return unknown();
      const note=element('div');
      note.append(link(projects.get(pid).dossier_url+'#decision-'+record.decision_id,
        record.status==='not_applicable'?tr('Not applicable','Неприменимо'):tr('Explicitly unsupported','Явно не поддерживается')),
        element('p',record.scope),link(record.source,tr('Source','Источник')));
      return note;
    }
    const box=element('div');
    for(const e of edges){
      const status={documented:tr('Documented','Документировано'),uncertain:tr('Uncertain','Неопределённо'),historical:tr('Historical','Историческое свидетельство')};
      const reading=element('details'),body=(I18N.lang==="ru" && profiles[pid].decisions_ru[e.decision_id]) || profiles[pid].decisions[e.decision_id];
      reading.append(element('summary',tr('Scope and limits','Условия и ограничения')),element('p',body||tr('Scope unknown','Границы неизвестны')));
      const evidenceKind=e.evidence_kind==='editorial'?tr('editorial dossier','редакционное досье'):e.evidence_kind;
      box.append(link(e.locator,status[e.status]||tr('Dossier','Досье')),element('small',e.decision_title+' · '+evidenceKind),reading);
      if(e.scope || e.as_of || e.checked_at)box.append(element('p',[e.scope,e.as_of,e.checked_at].filter(Boolean).join(' · ')));
    }
    return box;
  }
  function sourceList(pid){
    const ul=element('ul');
    for(const [name,href] of profiles[pid].sources){const li=element('li');li.append(link(href,name+' ↗'));ul.append(li);}
    return ul;
  }
  function flow(pid){
    const record=architecture[pid];if(!record)return unknown();
    const nodes=Guide.index(record.components),div=element('div'),ol=element('ol');
    const localized=(record,key)=>I18N.lang==='ru' && record[key+'_ru'] || record[key];
    for(const f of record.flows)ol.append(element('li',localized(nodes.get(f.start),'label')+' → '+localized(f,'action')+' → '+localized(nodes.get(f.end),'label')));
    div.append(ol,link(projects.get(pid).dossier_url+'#decision-'+record.decision_id,tr('Decision','Решение')),' · ',link(record.source,tr('Source','Источник')));
    return div;
  }
  function matrix(){
    const table=element('table',null,'learn-matrix'),head=table.createTHead().insertRow(),body=table.createTBody();
    const first=element('th',tr('Dimension','Параметр'));first.scope='col';head.append(first);
    for(const pid of selected){const th=element('th');th.scope='col';th.append(link(projects.get(pid).dossier_url,projects.get(pid).name));head.append(th);}
    function row(name,value){
      const r=body.insertRow(),th=element('th');th.scope='row';th.append(name);r.append(th);
      for(const pid of selected)r.insertCell().append(value(pid));
    }
    const profileText=(pid,key)=>I18N.lang==='ru' && profiles[pid][key+'_ru'] || profiles[pid][key];
    function maturity(pid) {
      const project=projects.get(pid), note=project.maturity_evidence;
      if(!note) return AtlasFacets.labels(project,'maturity');
      const cell=element('div');
      cell.append(AtlasFacets.labels(project,'maturity'),element('p',loc(note)),link(note.url,tr('Source','Источник')));
      return cell;
    }
    const layer=pid=>loc(ATLAS_LEARNING.stack.find(s=>s.categories.includes(projects.get(pid).category)).title);
    row(tr('Stack layer','Слой стека'),layer);
    row(tr('Project role','Роль проекта'),pid=>profileText(pid,'summary'));
    $('boundary').textContent=new Set(selected.map(layer)).size>1 ?
      tr('These projects occupy different stack layers. Check whether one supplies a component to another.','Проекты занимают разные слои стека. Проверьте, может ли один поставлять компонент другому.') :
      tr('Projects in one editorial layer may have different roles and interfaces.','Даже внутри одного редакционного слоя у проектов могут различаться роли и интерфейсы.');
    const sc=scenarioMap.get(scenario);
    $('context-note').textContent=mode==='scenario'?loc(sc.constraints):tr('Documented cells open a reviewed decision. Missing evidence leaves support unknown.','Ячейки «Документировано» открывают решение. Без свидетельства поддержка остаётся неизвестной.');
    if(mode==='architecture'){
      for(const [key,axis] of Object.entries(ATLAS_DATA.classification_schema)){
        row(loc(axis.title),pid=>key==="maturity"?maturity(pid):AtlasFacets.labels(projects.get(pid),key));
      }
      row(tr('Model scope and launch','Модели и запуск'),pid=>profileText(pid,'fit'));
      const notes=ATLAS_COMPARISON.architecture_notes;
      if(selected.some(pid=>notes[pid])) {
        const dimensions=[tr('Execution unit','Единица исполнения'),tr('State and placement','Состояние и размещение'),tr('Scheduling and cost','Планирование и затраты')];
        dimensions.forEach((title,i)=>row(title,pid=>{
          const note=notes[pid]?.[i];
          if(!note)return unknown();
          const cell=element('div');
          cell.append(loc(note.text),' ',link(projects.get(pid).dossier_url+'#decision-'+note.decision_id,tr('Decision','Решение')));
          return cell;
        }));
      }
      row(tr('Execution path','Путь исполнения'),flow);
      row(tr('Platform / backend','Платформа / бэкенд'),pid=>projects.get(pid).platforms.join(' · '));
    } else if(mode==='sources'){
      row(tr('Evidence and applicable scope','Свидетельства и границы применимости'),pid=>profileText(pid,'fit'));
      row(tr('Maturity and verification','Зрелость и проверка'),maturity);
      row(tr('Sources','Источники'),sourceList);
    } else if(mode==='tradeoffs'){
      row(tr('Workload and limits','Нагрузка и ограничения'),pid=>profileText(pid,'fit'));
      for(const [id,m] of mechanisms){
        if(!selected.some(p=>has(p,id)))continue;
        row(loc(m.title),pid=>{
          if(!has(pid,id))return unknown();
          const box=element('div');box.append(element('p',loc(m.tradeoff)),decisions(pid,id));return box;
        });
      }
    } else {
      row(tr('Hardware and backends','Оборудование и бэкенды'),pid=>projects.get(pid).platforms.join(' · '));
      for(const [id,m] of mechanisms){
        if(mode==='scenario' && !sc.mechanisms.includes(id))continue;
        const name=element('span');name.append(link('graph.html#mechanism-'+id,loc(m.title)),element('small',m.kind));
        row(name,pid=>decisions(pid,id));
      }
    }
    $('matrix').replaceChildren(table);
  }
  function render(){read();controls();matrix();}
  $('mode').onchange=()=>{location.hash=url(selected,$('mode').value);};
  $('scenario').onchange=()=>{location.hash=url(selected,mode,$('scenario').value);};
  for(const id of ['family','platform','mechanism','match-scenario'])$(id).onchange=slots;
  document.addEventListener('atlas-facets',slots);
  $('find').oninput=slots;
  window.addEventListener('hashchange',render);I18N.on(render);render();
})();
