(() => {
'use strict';
const oldHash=location.hash.slice(1);
if (/^(mechanism|bottleneck|stage)-/.test(oldHash)) {location.replace('evidence-graph.html'+location.hash);return;}
const catalog=window.ATLAS_DATA, data=window.ATLAS_RELATIONSHIPS, learn=window.ATLAS_LEARNING;
const $=id=>document.getElementById(id), ru=()=>window.I18N?.lang==='ru', t=(en,rs)=>ru()?rs:en, loc=o=>o[ru()?'ru':'en']||o.en;
const projects=new Map(catalog.projects.map(p=>[p.id,p]));
const families=new Map(data.ecosystems.map(f=>[f.id,f]));
const types={backend:['Backend integration','Интеграция backend','#83b7ae',true],fork:['Fork','Форк','#f9796d',false],derived:['Derived code','Производная','#e3b36b',false],uses:['Uses dependency','Использует','#77b7d8',true],extension:['Extension','Расширение','#93cdb9',true],borrows:['Borrowed code','Перенос кода','#bd9cdd',true],inspired:['Inspired by','По мотивам','#a8a8aa',true]};
const mechanisms=new Map((learn?.mechanisms||[]).map(m=>[m.id,m]));
const memberships=new Map();for(const [id,m] of mechanisms)for(const e of m.implementations||[]){if(e.status&&e.status!=='documented')continue;if(!memberships.has(e.project_id))memberships.set(e.project_id,new Set());memberships.get(e.project_id).add(id);}
const el=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e;};
const svg=(tag,attrs={},text)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text!=null)e.textContent=text;return e;};
const a=(url,txt)=>{const e=el('a',txt);e.href=url;return e;};
const btn=(txt,fn)=>{const e=el('button',txt);e.type='button';e.addEventListener('click',fn);return e;};
const label=type=>t(types[type][0],types[type][1]);
let family,selected,zoom=1,world={width:0,height:0};
function getFamily(pid){return data.ecosystems.find(f=>f.projects.includes(pid));}
let globalView = false, network;
function navigate(pid, fid) {
  const view = fid || (globalView ? 'all' : getFamily(pid)?.id || 'catalog');
  location.hash = new URLSearchParams({family:view, project:pid}).toString();
}
function read() {
  const fragment = location.hash.slice(1), params = new URLSearchParams(fragment);
  const legacy = fragment.replace(/^project-/, '');
  selected = projects.has(params.get('project')) ? params.get('project') : projects.has(legacy) ? legacy : null;
  globalView = !fragment || params.get('family') === 'all';
  family = globalView ? null : families.get(params.get('family')) || getFamily(selected);
  if (!globalView && !selected && !family) globalView = true;
  if (family && !family.projects.includes(selected)) selected = family.roots[0];
  if (globalView) {
    if (selected && !AtlasFacets.matches(projects.get(selected))) {
      selected = null;
      history.replaceState(null, '', '#family=all');
    }
    return;
  }
  if (selected && AtlasFacets.matches(projects.get(selected))) return;
  selected = getNodes().find(id => AtlasFacets.matches(projects.get(id))) || catalog.projects.find(AtlasFacets.matches)?.id;
  if (selected) {
    if (!family?.projects.includes(selected)) family = getFamily(selected);
    history.replaceState(null, '', '#' + new URLSearchParams({family:family?.id || 'catalog', project:selected}));
  }
}
function translate(){document.documentElement.lang=ru()?'ru':'en';document.querySelectorAll('[data-en][data-ru]').forEach(e=>e.textContent=e.dataset[ru()?'ru':'en']);}
function tabs(){
  const overview = btn(t('All engines · 3D','Все движки · 3D'), () => {location.hash='family=all';});
  overview.setAttribute('aria-pressed',String(globalView));
  $('ecosystems').replaceChildren(overview,...data.ecosystems.map(f=>{const first = f.projects.find(id => AtlasFacets.matches(projects.get(id))); const b=btn(loc(f.title),()=>navigate(first,f.id)); b.disabled=!first;b.setAttribute('aria-pressed',String(family?.id===f.id));return b;}));}
function search(){const q=$('search').value.trim().toLocaleLowerCase(), out=$('search-results');out.hidden=!q;out.replaceChildren();if(out.hidden)return;const matches=[...projects.values()].filter(p=>AtlasFacets.matches(p)&&[p.name,p.id,...p.tags].join(' ').toLocaleLowerCase().includes(q)).slice(0,18);out.append(...matches.map(p=>btn(p.name+' · '+(getFamily(p.id)?loc(getFamily(p.id).title):t('Catalog','Каталог')),()=>{$('search').value='';out.hidden=true;navigate(p.id);})));if(!matches.length)out.append(el('p',t('No matches','Нет совпадений')));}
function legend(){$('legend').replaceChildren(...Object.entries(types).map(([k,v])=>{const s=el('span'),i=el('i',null,v[3]?'dashed':'');i.style.setProperty('--edge',v[2]);s.append(i,el('span',label(k)));return s;}));}
function getNodes(){if(!selected)return [];if(family)return family.projects.filter(p=>projects.has(p));return [...new Set([selected,...data.edges.filter(e=>e[0]===selected||e[1]===selected).flatMap(e=>e.slice(0,2))])];}
function layout(ids,edges){const ranks=new Map(ids.map(id=>[id,0]));const parents=edges.filter(e=>e[2]!=='borrows'&&e[2]!=='inspired');for(let i=0;i<ids.length;i++){let changed=false;for(const [from,to] of parents){const next=ranks.get(from)+1;if(next>ranks.get(to)){ranks.set(to,Math.min(next,ids.length-1));changed=true;}}if(!changed)break;}
const columns=new Map();for(const id of ids){const rank=ranks.get(id);if(!columns.has(rank))columns.set(rank,[]);columns.get(rank).push(id);}const pos=new Map();const height=Math.max(410,Math.max(...[...columns.values()].map(c=>c.length))*61+38),width=Math.max(760,Math.max(...columns.keys())*260+240);for(const [rank,col] of columns){col.forEach((id,i)=>pos.set(id,{x:22+rank*260,y:(height-col.length*61)/2+i*61,w:206,h:49}));}return {pos,width,height};}
function resize(){const s=$('lineage-svg');s.style.width=Math.round(world.width*zoom)+'px';s.style.height=Math.round(world.height*zoom)+'px';}
function draw(){const ids=getNodes().filter(id=>AtlasFacets.matches(projects.get(id))),all=data.edges.filter(e=>ids.includes(e[0])&&ids.includes(e[1])),edges=$('cross').checked?all:all.filter(e=>['fork','derived'].includes(e[2]));const {pos,width,height}=layout(ids,all);world={width,height};const s=$('lineage-svg');s.setAttribute('viewBox',`0 0 ${width} ${height}`);s.replaceChildren();const defs=svg('defs');for(const [k,v] of Object.entries(types)){const m=svg('marker',{id:'arrow-'+k,markerWidth:7,markerHeight:7,refX:6,refY:3.5,orient:'auto',markerUnits:'strokeWidth'});m.append(svg('path',{d:'M0,0 L7,3.5 L0,7 z',fill:v[2]}));defs.append(m);}s.append(defs);
for(const edge of edges){const [from,to,type,en,rs]=edge,p=pos.get(from),q=pos.get(to),v=types[type];const x=p.x+p.w,y=p.y+p.h/2,tx=q.x,ty=q.y+q.h/2;let path;if(tx>x){const mid=x+(tx-x)/2;path=`M${x} ${y} C${mid} ${y} ${mid} ${ty} ${tx-4} ${ty}`;}else{const gutter=Math.max(p.x+p.w,q.x+q.w)+23;path=`M${x} ${y} C${gutter} ${y} ${gutter} ${y} ${gutter} ${y+(ty>y?12:-12)} L${gutter} ${ty+(ty>y?-12:12)} Q${gutter} ${ty} ${q.x+q.w+4} ${ty}`;}const line=svg('path',{d:path,stroke:v[2],class:'lineage-edge','stroke-dasharray':v[3]?'6 5':'none','marker-end':'url(#arrow-'+type+')',opacity:from===selected||to===selected?1:.65});line.append(svg('title',{},`${projects.get(from).name} → ${projects.get(to).name}: ${label(type)} · ${t(en,rs)}`));s.append(line);}
for(const id of ids){const p=projects.get(id),box=pos.get(id),group=svg('g',{class:'graph-node'+(id===selected?' selected':''),tabindex:0,role:'button','aria-label':p.name,'aria-pressed':String(id===selected),'data-project':id,transform:`translate(${box.x} ${box.y})`});group.append(svg('rect',{width:box.w,height:box.h,rx:7}),svg('text',{x:12,y:20,'font-size':15,'font-weight':650},p.name.length>27?p.name.slice(0,26)+'…':p.name),svg('text',{x:12,y:36,class:'sub'},p.platforms.slice(0,3).join(' / ').slice(0,31)));group.append(svg('title',{},p.name));group.addEventListener('click',()=>navigate(id,family?.id));group.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();navigate(id,family?.id);}});s.append(group);}resize();$('graph-foot').textContent=t(`${ids.length} projects · ${edges.length} visible links. Arrows go from origin or provider to downstream project.`,`${ids.length} проектов · ${edges.length} видимых связей. Стрелки идут от источника или поставщика к производному проекту.`);}
function inspect(){const p=projects.get(selected),host=$('inspector');host.replaceChildren(el('p',t('SELECTED PROJECT','ВЫБРАННЫЙ ПРОЕКТ'),'kicker'),el('h2',p.name),el('p',p.platforms.join(' · ')),el('p',ru()?p.description:(window.I18N?.describe(p)||p.name),'node-desc'));const links=el('p');links.append(a(p.dossier_url||'index.html#directory',t('Technical dossier ↗','Техническое досье ↗')),' · ',a(p.url,t('Project ↗','Проект ↗')));host.append(links);const edges=data.edges.filter(e=>e[0]===selected||e[1]===selected);host.append(el('h3',t('Code relationships','Связи по коду')));if(!edges.length)host.append(el('p',t('No curated code relationships yet.','Пока нет размеченных связей по коду.')));for(const [from,to,type,en,rs,source] of edges){const incoming=to===selected,other=incoming?from:to,row=el('div',null,'relation');row.append(el('div',(incoming?t('FROM · ','ИЗ · '):t('TO · ','В · '))+label(type),'relation-label'),btn(projects.get(other).name,()=>navigate(other,family?.projects.includes(other)?family.id:undefined)),el('p',t(en,rs)),a(source,t('Source ↗','Источник ↗')));host.append(row);}}
function related(){const host=$('related'),current=memberships.get(selected)||new Set();const rows=[...projects.values()].filter(p=>p.id!==selected && AtlasFacets.matches(p)).map(p=>({p,common:[...(memberships.get(p.id)||[])].filter(m=>current.has(m))})).filter(x=>x.common.length).sort((a,b)=>b.common.length-a.common.length||a.p.name.localeCompare(b.p.name)).slice(0,8);host.replaceChildren(...rows.map(({p,common})=>{const card=el('article',null,'related-card');card.append(btn(p.name,()=>navigate(p.id)),el('p',common.map(id=>loc(mechanisms.get(id).title)).join(' · ')),a(p.dossier_url||'index.html#directory',t('Dossier ↗','Досье ↗')));return card;}));if(!rows.length)host.append(el('p',t('No shared documented mechanism in the current dataset.','В текущих данных нет общих описанных механизмов.')));}
function drawCurrent() {
  $('canvas').hidden = globalView;
  $('network-panel').hidden = !globalView;
  if (!globalView) {
    network?.hide();
    draw();
    return;
  }
  network ??= createNetworkView($('network-svg'), svg, projects, data.edges, types, id => navigate(id));
  const visibleIds = new Set(catalog.projects.filter(AtlasFacets.matches).map(p => p.id));
  const edges = data.edges.filter(([a,b,kind]) => visibleIds.has(a) && visibleIds.has(b) && ($('cross').checked || ['fork','derived'].includes(kind)));
  network.show(selected, visibleIds, edges, label, t);
  $('graph-foot').textContent = t(
    visibleIds.size+' projects · '+edges.length+' visible links. Arrows point from origin or provider to downstream project.',
    'Проектов: '+visibleIds.size+' · Видимых связей: '+edges.length+'. Стрелка ведёт от источника или поставщика к проекту, который его использует.'
  );
}
function render() {
  if (/^(mechanism|bottleneck|stage)-/.test(location.hash.slice(1))) {
    location.replace('evidence-graph.html'+location.hash);
    return;
  }
  read();
  translate();
  tabs();
  legend();
  $('family-title').textContent = globalView ? t('Engine connections in 3D','Связи движков в 3D') : family ? loc(family.title) : projects.get(selected)?.name || t('Filtered projects','Отбор проектов');
  $('family-desc').textContent = globalView
    ? t('Drag or use the arrow keys to rotate. Select a project to trace its links. A point without a line has no link in the current selection.',
        'Вращайте карту перетаскиванием или стрелками. Выберите проект, чтобы проследить его связи. У точки без линии нет размеченной связи в текущей выборке.')
    : family ? loc(family.description) : t('Project outside the curated ecosystem views.','Проект вне размеченных семейств.');
  drawCurrent();
  $('related').closest('section').hidden = !selected;
  if (selected) {
    inspect();
    related();
  } else if (!catalog.projects.some(AtlasFacets.matches)) {
    $('inspector').textContent=t('No projects match these filters.','Нет проектов с такой классификацией.');
  } else {
    $('inspector').replaceChildren(el('h2',t('Explore a project','Выберите проект')),
      el('p',t('Click a point or find an engine by name to see its connections, sources and dossier.',
               'Нажмите на точку или найдите движок по имени, чтобы открыть его связи, источники и досье.')));
  }
  search();
}
$('search').addEventListener('input',search);
$('search').addEventListener('keydown',e=>{if(e.key==='Escape')$('search-results').hidden=true;if(e.key==='Enter')$('search-results').querySelector('button')?.click();});
$('cross').addEventListener('change',drawCurrent);
function magnify(factor) {
  if (globalView) network.magnify(factor);
  else {zoom=Math.min(2,Math.max(.45,zoom*factor));resize();}
}
$('zoom-in').onclick=()=>magnify(1.2);
$('zoom-out').onclick=()=>magnify(1/1.2);
$('fit').onclick=()=>{
  if (globalView) network.fit();
  else {zoom=Math.min(1,$('canvas').clientWidth/world.width);resize();$('canvas').scrollTo(0,0);}
};
document.addEventListener('atlas-facets',render);
window.addEventListener('hashchange',render);
window.I18N?.on(render);
render();
})();
