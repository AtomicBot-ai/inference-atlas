(() => {
  const {$, loc, tr, element, link, index} = Guide;
  const graph = ATLAS_GRAPH, nodes = index(graph.nodes);
  const names = {project:['Project','Проект'],mechanism:['Mechanism','Механизм'],bottleneck:['Bottleneck','Ограничение'],stage:['Stage','Стадия'],
    documents:['documents','описывает'],addresses:['addresses','смягчает'],relevant_to:['relevant to','применим на стадии'],editorial:['Editorial dossier','Редакционное досье']};
  const label = id => names[id] ? tr(...names[id]) : id;
  const title = node => node.name || loc(node.title);
  const selected = () => nodes.get(location.hash.slice(1)) || nodes.get('bottleneck-capacity');
  let page = 0, zoom = 1, panX = 0, panY = 0, drag;
  function option(value, text) {
    const o = element('option',text);o.value=value;return o;
  }
  function choices(id, entries) {
    const old = $(id).value;
    $(id).replaceChildren(option('',tr('All','Все')),...entries.map(([v,t])=>option(v,t)));
    if (entries.some(([v])=>v===old)) $(id).value=old;
  }
  function search() {
    const q=$('search').value.trim().toLowerCase();
    const found=graph.nodes.filter(n=>[title(n),n.id,...(n.aliases||[])].join(' ').toLowerCase().includes(q));
    $('nodes').replaceChildren(option('',tr('Select…','Выберите…')),...found.map(n=>option(n.id,title(n))));
    if(found.some(n=>n.id===selected().id)) $('nodes').value=selected().id;
  }
  function svg(tag, attrs) {
    const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
    Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));return el;
  }
  function camera() {
    $('diagram').setAttribute('viewBox',[panX,panY,800/zoom,320/zoom].join(' '));
  }
  function reset() {zoom=1;panX=panY=0;camera();}
  function draw(center, neighbors) {
    const root=$('diagram');root.replaceChildren();
    const points=neighbors.map((_,i)=>[400+280*Math.cos(i*2*Math.PI/neighbors.length),160+128*Math.sin(i*2*Math.PI/neighbors.length)]);
    points.forEach(([x,y])=>root.append(svg('line',{x1:400,y1:160,x2:x,y2:y,stroke:'#666'})));
    function dot(node,x,y,active) {
      const a=svg('a',{href:'#'+node.id,'aria-label':title(node)});
      a.append(svg('circle',{cx:x,cy:y,r:active?9:6,fill:active?'#ff5549':'#ddd'}));
      const t=svg('text',{x,y:y+19,'text-anchor':'middle',fill:'#eee','font-size':12});
      t.textContent=title(node);a.append(t);root.append(a);
    }
    dot(center,400,160,true);neighbors.forEach((n,i)=>dot(n,...points[i],false));camera();
  }
  function render() {
    const center=selected(), grouped=new Map();
    for(const e of graph.edges) {
      const other=e.start===center.id?e.end:e.end===center.id?e.start:null;
      if(!other) continue;
      const n=nodes.get(other);
      const project=[n,center].find(n=>n.type==='project');
      if($('kind').value && n.type!==$('kind').value) continue;
      if($('family').value && project?.family!==$('family').value) continue;
      if($('platform').value && !project?.platforms.includes($('platform').value)) continue;
      if($('evidence').value && e.evidence?.evidence_kind!==$('evidence').value) continue;
      if(!grouped.has(other)) grouped.set(other,[]);
      grouped.get(other).push(e);
    }
    const all=[...grouped.keys()].sort();
    page=Math.min(page,Math.max(0,Math.ceil(all.length/8)-1));
    const shown=all.slice(page*8,page*8+8).map(id=>nodes.get(id));
    $('focus').textContent=title(center);
    $('definition').textContent=center.description?loc(center.description):[I18N.cat(center.family),...center.platforms].join(' · ');
    $('record').href=center.href;$('record').textContent=tr('Open full record ↗','Открыть запись ↗');
    $('count').textContent=tr('Neighbors','Соседи')+' '+(all.length?page*8+1:0)+'–'+(page*8+shown.length)+' / '+all.length;
    $('before').disabled=page===0;$('after').disabled=(page+1)*8>=all.length;
    draw(center,shown);
    $('neighbors').replaceChildren(...shown.map(n=>{
      const li=element('li');li.append(link('#'+n.id,title(n)),' · '+label(n.type));
      for(const e of grouped.get(n.id)) {
        li.append(' · '+label(e.relation));
        if(e.evidence){
          li.append(' · ',link(e.evidence.locator,e.evidence.decision_title),' · '+label(e.evidence.evidence_kind));
          if(e.evidence.scope)li.append(' · '+e.evidence.scope);
        }
      }
      return li;
    }));
    search();
  }
  function initialize() {
    choices('kind',Object.keys(names).slice(0,4).map(k=>[k,label(k)]));
    const families=Object.keys(ATLAS_DATA.categories);
    choices('family',families.map(k=>[k,I18N.cat(k)]));
    choices('platform',[...new Set(ATLAS_DATA.projects.flatMap(p=>p.platforms))].sort().map(k=>[k,k]));
    choices('evidence',[...new Set(graph.edges.flatMap(e=>e.evidence?[e.evidence.evidence_kind]:[]))].map(k=>[k,label(k)]));
    $('families').replaceChildren(...families.map(k=>{
      const ps=graph.nodes.filter(n=>n.type==='project' && n.family===k);
      const details=element('details'),summary=element('summary',I18N.cat(k)+' · '+ps.length);
      details.append(summary,...ps.map(n=>link('#'+n.id,title(n)+' ')));return details;
    }));
    render();
  }
  $('search').oninput=search;$('nodes').onchange=e=>{if(e.target.value)location.hash=e.target.value;};
  for(const id of ['kind','platform','family','evidence']) $(id).onchange=()=>{page=0;render();};
  $('before').onclick=()=>{page--;render();};$('after').onclick=()=>{page++;render();};
  $('plus').onclick=()=>{zoom=Math.min(3,zoom*1.25);camera();};
  $('minus').onclick=()=>{zoom=Math.max(.5,zoom/1.25);camera();};$('reset').onclick=reset;
  const diagram=$('diagram');
  diagram.onpointerdown=e=>{if(e.target.closest('a'))return;drag=[e.clientX,e.clientY,panX,panY];diagram.setPointerCapture(e.pointerId);};
  diagram.onpointermove=e=>{if(!drag)return;const scale=800/zoom/diagram.clientWidth;panX=drag[2]-(e.clientX-drag[0])*scale;panY=drag[3]-(e.clientY-drag[1])*scale;camera();};
  diagram.onpointerup=diagram.onpointercancel=()=>{drag=null;};
  window.addEventListener('hashchange',()=>{page=0;reset();render();});
  I18N.on(initialize);initialize();
})();
