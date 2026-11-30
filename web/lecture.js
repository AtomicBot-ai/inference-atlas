(() => {
  const { $, tr, loc, projects, mechanisms, element, link } = Guide;
  const scenes = window.ATLAS_LECTURE;
  let route, items, position;
  let mounted, demoId;
  function move(id, nextRoute = route) {
    location.hash = nextRoute + '/' + id;
  }
  function render() {
    const [requested, id] = location.hash.slice(1).split('/');
    route = requested === 'short' ? 'short' : 'full';
    items = scenes.filter(scene => scene.minutes[route] > 0);
    position = Math.max(0, items.findIndex(scene => scene.id === id));
    const scene = items[position];
    if (location.hash !== '#' + route + '/' + scene.id) history.replaceState(null, '', '#' + route + '/' + scene.id);
    if (demoId !== scene.id) {
      mounted?.unmount();
      demoId = scene.id;
      mounted = Demos.demos.has(demoId) ? Demos.mount($('scene-demo'),demoId) : null;
    }
    $('route').value = route;
    $('title').textContent = loc(scene.title);
    $('position').textContent = (position + 1) + ' / ' + items.length + ' · ' + scene.minutes[route] + tr(' min',' мин');
    $('progress').max = items.length;
    $('progress').value = position + 1;
    $('objective').textContent = loc(scene.objective);
    $('visual').hidden = Demos.demos.has(scene.id);
    $('visual').replaceChildren(...loc(scene.visual).split(' → ').map(s => element('span', s)));
    $('note').textContent = loc(scene.speaker_notes);
    $('prev').disabled = !position;
    $('next').disabled = position === items.length - 1;
    const project = projects.get(scene.project);
    const refs = scene.mechanisms.map(id => link('learn.html#mechanism-' + id, loc(mechanisms.get(id).title)));
    refs.push(link('learn.html#bottleneck-' + scene.bottleneck, tr('Bottleneck','Ограничение')),link(project.dossier_url,project.name));
    if (scene.id === 'architectures' || scene.id === 'experiment') refs.push(link('compare.html',tr('Compare architectures','Сравнить архитектуры')));
    $('refs').replaceChildren(...refs);
  }
  function step(offset) {
    const scene = items[position + offset];
    if (scene) move(scene.id);
  }
  $('prev').onclick = () => step(-1);
  $('next').onclick = () => step(1);
  $('route').onchange = event => {
    const next = event.target.value;
    const scene = items[position];
    move(scene.minutes[next] ? scene.id : scenes.find(s => s.minutes[next]).id, next);
  };
  function screenLabel(){
    const active=document.body.classList.contains('presenting');
    $('screen').setAttribute('aria-pressed',String(active));
    $('screen').textContent=active ? tr('Exit presentation','Выйти из показа') : tr('Presentation view','Режим показа');
  }
  I18N.on(screenLabel);
  function leavePresentation() {
    document.body.classList.remove('presenting');
    screenLabel();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }
  $('screen').onclick = async () => {
    if (document.body.classList.contains('presenting') || document.fullscreenElement) return leavePresentation();
    document.body.classList.add('presenting');
    screenLabel();
    try { await document.documentElement.requestFullscreen?.(); } catch { /* CSS presentation view remains available. */ }
  };
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) document.body.classList.remove('presenting');
    screenLabel();
  });
  document.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input,select,textarea,dialog,[contenteditable="true"]')) return;
    const actions = {ArrowLeft:() => step(-1), ArrowRight:() => step(1), Home:() => move(items[0].id), End:() => move(items.at(-1).id), Escape:leavePresentation};
    if (actions[e.key]) { e.preventDefault();actions[e.key](); }
  });
  window.addEventListener('hashchange', render);
  I18N.on(render);
  render();
})();
