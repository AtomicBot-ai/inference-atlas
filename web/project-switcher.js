(() => {
'use strict';
const host=document.getElementById('project-switcher'),root=document.getElementById('project-dossier');
if(!host||!root||!window.ATLAS_DATA)return;
const current=root.dataset.project,projects=ATLAS_DATA.projects,mechanisms=window.ATLAS_LEARNING?.mechanisms||[];
const memberships=new Map();for(const m of mechanisms)for(const e of m.implementations||[]){if(e.status&&e.status!=='documented')continue;if(!memberships.has(e.project_id))memberships.set(e.project_id,new Set());memberships.get(e.project_id).add(m.id);}
const t=(en,ru)=>window.I18N?.lang==='ru'?ru:en;
const E=(tag,text)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;return e;};
const option=(v,label)=>{const e=E('option',label);e.value=v;return e;};
let state={search:'',family:'',platform:'',mechanism:'',selected:current};
try{const prior=JSON.parse(sessionStorage.getItem('atlas-dossier-filters')||'{}');for(const k of ['search','family','platform','mechanism'])if(typeof prior[k]==='string')state[k]=prior[k];}catch{}
function render(){
host.replaceChildren(E('h2',t('Browse engine dossiers','Переключить движок')));
const controls=E('div');controls.className='ps-controls';const status=E('p');status.className='ps-meta';status.setAttribute('role','status');
const search=E('input');search.type='search';search.placeholder=t('Name or tag','Название или тег');search.value=state.search;
const family=E('select'),platform=E('select'),mechanism=E('select'),target=E('select'),go=E('button',t('Open dossier →','Открыть досье →'));go.type='button';
function label(text,input){const l=E('label',text);l.append(input);return l;}
function opts(select,items,key){select.replaceChildren(option('',t('All','Все')),...items.map(([id,n])=>option(id,n)));select.value=state[key];if(select.value!==state[key])state[key]='';}
opts(family,Object.keys(ATLAS_DATA.categories).map(k=>[k,window.I18N?.cat(k)||k]),'family');
opts(platform,[...new Set(projects.flatMap(p=>p.platforms))].sort().map(p=>[p,p]),'platform');
opts(mechanism,mechanisms.map(m=>[m.id,m.title[window.I18N?.lang==='ru'?'ru':'en']||m.title.en]).sort((a,b)=>a[1].localeCompare(b[1])),'mechanism');
controls.append(label(t('Search','Поиск'),search),label(t('Category','Категория'),family),label(t('Platform','Платформа'),platform),label(t('Mechanism','Механизм'),mechanism));host.append(controls);
const open=E('div');open.className='ps-open';open.append(label(t('Project','Проект'),target),go);host.append(open,status);
const reset=E('button',t('Clear filters','Сбросить фильтры'));reset.type='button';reset.style.width='auto';host.append(reset);
function refresh(){
const q=state.search.trim().toLocaleLowerCase(),rows=projects.filter(p=>AtlasFacets.matches(p)&&[p.name,p.id,...p.tags].join(' ').toLocaleLowerCase().includes(q)&&(!state.family||p.category===state.family)&&(!state.platform||p.platforms.includes(state.platform))&&(!state.mechanism||memberships.get(p.id)?.has(state.mechanism))).sort((a,b)=>a.name.localeCompare(b.name));
target.replaceChildren(...rows.map(p=>option(p.id,p.name+(p.id===current?t(' (current)',' (текущий)'):''))));
target.value=rows.some(p=>p.id===state.selected)?state.selected:rows[0]?.id||'';state.selected=target.value;target.disabled=!rows.length;go.disabled=!target.value||target.value===current;status.textContent=t(rows.length+' matching projects · current dossier stays open until you choose another',rows.length+' проектов · текущее досье останется открытым до выбора другого');
try{sessionStorage.setItem('atlas-dossier-filters',JSON.stringify(state));}catch{}
}
for(const [key,input] of [['search',search],['family',family],['platform',platform],['mechanism',mechanism]])input.addEventListener(key==='search'?'input':'change',()=>{state[key]=input.value;refresh();});
target.onchange=()=>{state.selected=target.value;go.disabled=!target.value||target.value===current;};go.onclick=()=>{const p=projects.find(p=>p.id===target.value);if(p?.dossier_url)location.href='../'+p.dossier_url;};reset.onclick=()=>{AtlasFacets.clear();state={search:'',family:'',platform:'',mechanism:'',selected:current};render();};refresh();
}
document.addEventListener("atlas-facets",render);window.I18N?.on(render);render();
})();
