(() => {
'use strict';
const data=window.ATLAS_LEARNING,catalog=window.ATLAS_DATA,$=id=>document.getElementById(id);
if(!data||!catalog){$('learn-intro').textContent='Learning data unavailable. Run python3 build.py.';return;}
const projects=new Map(catalog.projects.map(p=>[p.id,p])),mechanisms=new Map(data.mechanisms.map(m=>[m.id,m]));
const lang=()=>window.I18N?.lang==='ru'?'ru':'en',loc=x=>x[lang()]||x.en,tr=(en,ru)=>lang()==='ru'?ru:en;
const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
const link=(url,text,cls)=>{const e=node('a',text,cls);e.href=url;return e;};
const href=id=>projects.get(id).dossier_url||'index.html#directory';
const decisionHref=r=>r.locator||href(r.project_id)+'#decision-'+r.decision_title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const mlink=id=>{const a=link('#mechanism-'+id,loc(mechanisms.get(id).title),'learn-chip');a.addEventListener('click',()=>{$('mechanism-search').value='';filter();});return a;};
const chips=ids=>{const e=node('div',null,'learn-links');ids.forEach(id=>e.append(mlink(id)));return e;};
let selections=['llama-cpp','vllm','strata'].map(id=>projects.has(id)?id:'');
const labels={
'lecture-entry':['Start lecture','Открыть лекцию'],
'nav-compare':['COMPARE','СРАВНЕНИЕ'],
'nav-stack':['STACK','СТЕК'],
'nav-bottlenecks':['BOTTLENECKS','ОГРАНИЧЕНИЯ'],
'nav-mechanisms':['MECHANISMS','МЕХАНИЗМЫ'],
'nav-anatomy':['ANATOMY','АНАТОМИЯ'],
'learn-title':['INFERENCE TECHNOLOGIES','ТЕХНОЛОГИИ ИНФЕРЕНСА'],
'learn-intro':['Find an engineering mechanism, see what problem it addresses, and open the projects that implement it.','Найдите инженерный механизм, узнайте, какую проблему он решает, и откройте проекты, где он описан.'],
'anatomy-title':['01 / Request anatomy','01 / Анатомия запроса'],
'anatomy-note':['Request → prefill → decode is a simplified lifecycle. State and execution are cross-cutting layers, not sequential stages.','Запрос → prefill → decode — упрощённый жизненный цикл. Память и исполнение — сквозные слои, а не дополнительные стадии.'],
'mechanisms-title':['Engineering mechanisms','Инженерные механизмы'],
'mechanisms-note':['Links refer to existing dossier decisions. Coverage is editorial and incomplete, not a verified feature census.','Связи указывают на решения в существующих досье. Покрытие редакционное и неполное, это не полная инвентаризация функций.'],
'mechanism-search-label':['Filter mechanisms','Фильтр механизмов'],
'mechanism-empty':['No matching mechanisms.','Нет подходящих механизмов.'],
'bottlenecks-title':['Resource limits','Ограничения ресурсов'],
'bottlenecks-note':['Mechanisms address parts of each bottleneck; they can move the cost elsewhere.','Механизмы частично решают ограничения, но могут переносить стоимость на другие ресурсы.'],
'stack-title':['Technology stack','Технологический стек'],
'stack-note':['All catalog projects grouped by existing editorial categories. Real systems span multiple layers.','Все проекты сгруппированы по существующим категориям. Реальные системы охватывают несколько слоёв.'],
'compare-title':['05 / Evidence matrix','05 / Матрица доказательств'],
'compare-note':['Documented = linked dossier decision. Unknown = no link in this dataset, not proof of missing support. No speed ranking.','Документировано = есть связь с решением в досье. Неизвестно = нет связи в наборе, а не доказательство отсутствия поддержки. Без рейтинга скорости.']};
function filter() {
  const query=$('mechanism-search').value.trim().toLowerCase();
  let total=0;
  for (const group of data.problem_groups) {
    let matches=0;
    for (const id of group.mechanisms) {
      const m=mechanisms.get(id);
      const text=[group.title.en,group.title.ru,m.title.en,m.title.ru,m.description.en,m.description.ru,
        ...(m.aliases||[]),m.kind,...m.implementations.map(r=>projects.get(r.project_id).name+' '+r.decision_title)].join(' ').toLowerCase();
      const visible=text.includes(query);
      $('mechanism-'+id).hidden=!visible;
      if(visible) matches++;
    }
    $('problem-'+group.id).hidden=!matches;
    $('problem-links').querySelector('a[href="#problem-'+group.id+'"]').hidden=!matches;
    total+=matches;
  }
  $('mechanism-empty').hidden=total>0;
}
function groupCard(g,i,stage){const a=node('article',null,'learn-card');a.id=(stage?'stage-':'bottleneck-')+g.id;if(stage)a.append(node('span',i<3?'0'+(i+1):tr('CROSS-CUTTING','СКВОЗНОЙ СЛОЙ'),'micro-label'));a.append(node('h3',loc(g.title)),node('p',loc(g.description)),chips(g.mechanisms));a.append(link('graph.html#'+a.id,tr('Explore graph','Открыть граф'),'learn-chip'));return a;}
function mechanismCard(m){
 const a=node('article',null,'learn-card');a.id='mechanism-'+m.id;a.append(node('h4',loc(m.title)),node('span', [m.kind,...(m.aliases||[])].filter(Boolean).join(' · '),'micro-label'),node('p',loc(m.description)),node('p',m.prerequisite ? tr('Requires: ','Предпосылки: ')+loc(m.prerequisite) : ''),node('p',tr('Trade-off: ','Компромисс: ')+loc(m.tradeoff),'learn-trade'),node('span',tr('DOSSIER EVIDENCE','СВЯЗИ С ДОСЬЕ'),'micro-label'));const ul=node('ul',null,'learn-evidence');m.implementations.forEach(r=>{const li=node('li');li.append(link(decisionHref(r),projects.get(r.project_id).name),document.createTextNode(' — '+r.decision_title));ul.append(li);});const limits=data.bottlenecks.filter(b=>b.mechanisms.includes(m.id));
 const barriers=node('div',null,'learn-links');limits.forEach(b=>barriers.append(link('#bottleneck-'+b.id,loc(b.title),'learn-chip')));
 a.append(ul,barriers,link('graph.html#'+a.id,tr('Explore graph','Открыть граф'),'learn-chip'));return a;
}
function renderCards(){

 $('bottleneck-list').replaceChildren(...data.bottlenecks.map((g,i)=>groupCard(g,i,false)));
 $('problem-links').replaceChildren(...data.problem_groups.map(g=>link('#problem-'+g.id,loc(g.title),'learn-chip')));
 $('mechanism-list').replaceChildren(...data.problem_groups.map(group=>{
   const section=node('section',null,'problem-group');
   section.id='problem-'+group.id;
   const grid=node('div',null,'learn-card-grid');
   grid.append(...group.mechanisms.map(id=>mechanismCard(mechanisms.get(id))));
   section.append(node('h3',loc(group.title)),grid);
   return section;
 }));
 const previouslyOpen=new Set([...$('stack-list').querySelectorAll('details[open]')].map(d=>d.dataset.id));
 $('stack-list').replaceChildren(...data.stack.map(s=>{const d=node('details',null,'learn-stack-row');d.dataset.id=s.id;d.open=previouslyOpen.has(s.id);const ps=catalog.projects.filter(p=>s.categories.includes(p.category));d.append(node('summary',loc(s.title)+' / '+ps.length),node('p',loc(s.description)));const links=node('div',null,'learn-links');ps.forEach(p=>links.append(link(href(p.id),p.name,'learn-chip')));d.append(links);return d;}));filter();}
function renderSelects(){const sorted=[...catalog.projects].sort((a,b)=>a.name.localeCompare(b.name));$('compare-selects').replaceChildren(...selections.map((id,i)=>{const l=node('label',tr('Project ','Проект ')+(i+1)),s=node('select'),empty=node('option',tr('None','Не выбран'));empty.value='';s.append(empty);sorted.forEach(p=>{const o=node('option',p.name);o.value=p.id;s.append(o);});s.value=id;s.addEventListener('change',()=>{selections[i]=s.value;renderMatrix();});l.append(s);return l;}));}
function renderMatrix(){const ids=[...new Set(selections.filter(id=>projects.has(id)))],table=node('table',null,'learn-matrix'),head=node('thead'),hr=node('tr'),first=node('th',tr('Mechanism','Механизм'));first.scope='col';hr.append(first);ids.forEach(id=>{const th=node('th');th.scope='col';th.append(link(href(id),projects.get(id).name));hr.append(th);});head.append(hr);table.append(head);const body=node('tbody');data.mechanisms.forEach(m=>{const row=node('tr'),th=node('th');th.scope='row';th.append(mlink(m.id));row.append(th);ids.forEach(id=>{const found=m.implementations.find(r=>r.project_id===id),td=node('td',null,found?'yes':'unknown');if(found)td.append(link(decisionHref(found),tr('Documented','Документировано')));else td.textContent=tr('Unknown','Неизвестно');row.append(td);});body.append(row);});table.append(body);$('compare-table').replaceChildren(table);}
function revealHash(){const id=location.hash.slice(1);const scene={request:'lifecycle',prefill:'prefill',decode:'prefill',state:'memory',execution:'hardware'}[id.replace(/^stage-/,'')];if(id==='anatomy'||id.startsWith('stage-')||id.startsWith('demo-')){const target=id.startsWith('demo-')?id.slice(5):scene||'lifecycle';location.replace('lecture.html#full/'+target);return;}if(id.startsWith('mechanism-')&&mechanisms.has(id.slice(10))){$('mechanism-search').value='';filter();$(id)?.scrollIntoView();}}
function renderCoverage(){
 const panel=$('coverage');panel.replaceChildren();
 const statuses=data.coverage||{};
 for(const category of Object.keys(catalog.categories)){
  const ps=catalog.projects.filter(p=>p.category===category && statuses[p.id]);
  const mapped=ps.filter(p=>statuses[p.id]==='mapped').length;
  panel.append(node('li',I18N.cat(category)+' · '+ps.length+tr(' reviewed, ',' рассмотрено, ')+mapped+tr(' mapped, ',' связано, ')+(ps.length-mapped)+tr(' without a link',' без связи')));
 }
}
function render(){renderCoverage();Object.entries(labels).forEach(([id,v])=>{if($(id))$(id).textContent=tr(...v);});$('learn-count').textContent=catalog.projects.length+' '+tr('CATALOG PROJECTS','ПРОЕКТОВ')+' / '+data.mechanisms.length+' '+tr('DOCUMENTED MECHANISMS','МЕХАНИЗМОВ');$('learn-locale').hidden=['en','ru'].includes(window.I18N?.lang||'en');renderCards();}
$('mechanism-search').addEventListener('input',filter);window.addEventListener('hashchange',revealHash);window.I18N?.on(render);render();revealHash();
})();
