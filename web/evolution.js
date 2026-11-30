(() => {
  const {$,tr,loc,element,link,mechanisms,projects}=Guide;
  const tracks={memory:['Memory and KV','Память и KV'],scheduling:['Scheduling','Планирование'],decode:['Decode','Декодирование'],quant:['Quantization and kernels','Квантизация и ядра'],residency:['MoE residency','Размещение MoE'],distribution:['Compiler, hardware and distribution','Компиляторы, устройства и распределение']};
  const kinds={context:['Editorial period','Редакционный период'],paper:['Author paper','Авторская статья'],implementation:['Implementation','Реализация']};
  function options(id,values){
    const old=$(id).value;
    $(id).replaceChildren(...[['',tr('All','Все')],...values].map(([v,t])=>{const o=element('option',t);o.value=v;return o;}));
    $(id).value=old;
  }
  function render(){
    options('track',Object.entries(tracks).map(([id,t])=>[id,tr(...t)]));
    const years=ATLAS_EVOLUTION.filter(e=>e.date).flatMap(e=>[Number(e.date.slice(0,4)),Number(e.date.split('–').at(-1).slice(0,4))]);
    const first=Math.min(...years),last=Math.max(...years);
    options('year',Array.from({length:last-first+1},(_,i)=>[String(first+i),String(first+i)]).concat([['unknown',tr('Undated','Без даты')]]));
    const year=$('year').value;
    const rows=ATLAS_EVOLUTION.filter(e=>{
      if($('track').value && e.track!==$('track').value)return false;
      if(!year)return true;
      if(!e.date)return year==='unknown';
      return year>=e.date.slice(0,4) && year<=e.date.split('–').at(-1).slice(0,4);
    });
    $('event-count').textContent=tr('Events','События')+' · '+rows.length;
    $('events').replaceChildren(...rows.map(e=>{
      const article=element('article');article.id=e.id;
      const title=element('h2');title.append(link('#'+e.id,loc(e.title)));
      const meta=[e.date||tr('Date unknown','Дата неизвестна'),tr(...kinds[e.kind]),tr(...tracks[e.track]),e.status==='editorial'?tr('Editorial synthesis','Редакционный обзор'):tr('Dossier source','Источник из досье')].join(' · ');
      const refs=element('nav',null,'guide-links');
      if(e.kind==='context')refs.append(element('span',tr('Related examples','Примеры по теме')));
      e.projects.forEach(id=>refs.append(link(projects.get(id).dossier_url+(e.decision_id?'#decision-'+e.decision_id:''),projects.get(id).name)));
      e.mechanisms.forEach(id=>refs.append(link('graph.html#mechanism-'+id,loc(mechanisms.get(id).title))));
      e.refs.forEach(([title,url])=>refs.append(link(url,title+' ↗')));
      article.append(element('p',meta),title,refs);return article;
    }));
  }
  $('track').onchange=$('year').onchange=render;
  I18N.on(render);render();
  document.getElementById(location.hash.slice(1))?.scrollIntoView();
})();
