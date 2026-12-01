// Lay out the code graph once. Nodes repel, and catalog edges pull their ends together.
function createNetworkView(stage, svg, projects, edges, types, navigate) {
  const ids = [...projects.keys()].sort();
  const positions = new Map(ids.map((id, i) => {
    const z = 1 - 2 * (i + 0.5) / ids.length;
    const ring = Math.sqrt(1 - z * z), angle = i * Math.PI * (3 - Math.sqrt(5));
    return [id, [ring * Math.cos(angle), ring * Math.sin(angle), z]];
  }));
  const points = [...positions.values()];
  const springs = edges.map(([a, b]) => [positions.get(a), positions.get(b)]);
  const forces = new Map(points.map(p => [p, [0, 0, 0]]));
  for (let step = 0; step < 140; step++) {
    for (const p of points) {
      const f = forces.get(p);
      for (let k = 0; k < 3; k++) f[k] = -0.035 * p[k];
    }
    for (let i = 0; i < points.length; i++) {
      const a = points[i], fa = forces.get(a);
      for (let j = 0; j < i; j++) {
        const b = points[j], fb = forces.get(b);
        const d = Math.max(0.055, Math.hypot(a[0]-b[0], a[1]-b[1], a[2]-b[2]));
        const repulsion = 0.0015 / (d * d * d);
        for (let k = 0; k < 3; k++) {
          const push = repulsion * (a[k] - b[k]);
          fa[k] += push;
          fb[k] -= push;
        }
      }
    }
    for (const [a, b] of springs) {
      const fa = forces.get(a), fb = forces.get(b);
      // A nonzero rest length leaves room for arrowheads in dense families.
      const distance = Math.max(0.001, Math.hypot(a[0]-b[0], a[1]-b[1], a[2]-b[2]));
      const tension = 0.16 * (1 - 0.39 / distance);
      for (let k = 0; k < 3; k++) {
        const pull = tension * (a[k] - b[k]);
        fa[k] -= pull;
        fb[k] += pull;
      }
    }
    for (const p of points) {
      const f = forces.get(p);
      const rate = Math.min(0.48, 0.09 / (Math.hypot(...f) || 1));
      for (let k = 0; k < 3; k++) p[k] += rate * f[k];
    }
  }

  const radius = Math.max(0.01, ...points.map(p => Math.hypot(...p)));
  let yaw = 0, pitch = 0, zoom = 1, drag, suppressClick = false;
  let nodes = [], links = [], active = false;
  function paint() {
    if (!active) return;
    const width = stage.clientWidth, height = stage.clientHeight;
    if (!width || !height) return;
    stage.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
    const scaleY = 0.45 * Math.min(height, width * 1.25) * zoom / radius;
    const scaleX = 0.45 * Math.min(width, height * 1.65) * zoom / radius;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const projected = new Map();
    for (const [id, group] of nodes) {
      const [x, y, z] = positions.get(id), depth = z * cy - x * sy;
      const front = (depth * cp + y * sp) / radius;
      const perspective = 1 / (1 - 0.22 * front);
      const screen = [width / 2 + scaleX * (x * cy + z * sy) * perspective,
                      height / 2 - scaleY * (y * cp - depth * sp) * perspective];
      projected.set(id, screen);
      group.setAttribute('transform', 'translate(' + screen.join(' ') + ') scale(' + perspective + ')');
    }
    for (const [a, b, line] of links) {
      const [x, y] = projected.get(a), [tx, ty] = projected.get(b);
      const length = Math.hypot(tx-x, ty-y) || 1;
      const inset = Math.min(0.45, 6 / length);
      line.setAttribute('d', 'M' + x + ' ' + y + ' L' + (tx-(tx-x)*inset) + ' ' + (ty-(ty-y)*inset));
    }
  }
  function show(selected, visibleIds, visible, label, translate) {
    active = true;
    const neighbors = new Set(visible.flatMap(([a,b]) => a === selected ? [b] : b === selected ? [a] : []));
    const defs = svg('defs');
    for (const [kind, type] of Object.entries(types)) {
      const marker = svg('marker', {id:'network-'+kind, viewBox:'0 0 8 8', refX:7, refY:4, markerWidth:6, markerHeight:6, orient:'auto'});
      marker.append(svg('path', {d:'M0 0 L8 4 L0 8 Z', fill:type[2]}));
      defs.append(marker);
    }
    links = visible.map(([a,b,kind,en,ru]) => {
      const focused = a === selected || b === selected;
      const line = svg('path', {class:'network-edge', stroke:types[kind][2], 'stroke-width':focused ? 2 : 1.2,
        opacity:!selected || focused ? 0.9 : 0.22, 'stroke-dasharray':types[kind][3] ? '4 3' : 'none', 'marker-end':'url(#network-'+kind+')'});
      line.append(svg('title', {}, projects.get(a).name+' → '+projects.get(b).name+' · '+label(kind)+' · '+translate(en,ru)));
      return [a,b,line];
    });
    const endpoints = new Set(visible.flatMap(([a,b]) => [a,b]));
    const degree = new Map();
    for (const [a,b] of visible) {
      degree.set(a, (degree.get(a) || 0) + 1);
      degree.set(b, (degree.get(b) || 0) + 1);
    }
    const anchors = new Set([...degree.keys()].sort((a,b) => degree.get(b)-degree.get(a)).slice(0,4));
    nodes = ids.filter(id => visibleIds.has(id)).map(id => {
      const name = projects.get(id).name, chosen = selected === id;
      const cls = ['network-node', !selected && anchors.has(id) ? 'anchor' : '', chosen ? 'selected' : '', endpoints.has(id) ? 'linked' : '', neighbors.has(id) ? 'neighbor' : ''].join(' ');
      const group = svg('g', {class:cls, role:'button', tabindex:0, 'data-project':id, 'aria-label':name, 'aria-pressed':String(chosen)});
      group.append(svg('title', {}, name), svg('circle', {r:10, class:'hit'}),
        svg('circle', {r:chosen ? 6 : endpoints.has(id) ? 4.3 : 3.2}), svg('text', {x:9,y:-6}, name));
      group.onclick = () => {if (!suppressClick) navigate(id);};
      group.onkeydown = e => {if (['Enter',' '].includes(e.key)) {e.preventDefault(); navigate(id);}};
      return [id,group];
    });
    // Selected labels and their immediate neighbors should stay above other nodes.
    nodes.sort(([a],[b]) => (2*(a===selected)+neighbors.has(a)) - (2*(b===selected)+neighbors.has(b)));
    stage.replaceChildren(defs, ...links.map(row => row[2]), ...nodes.map(row => row[1]));
    paint();
  }
  function magnify(factor) {zoom = Math.min(4, Math.max(0.55, zoom * factor)); paint();}
  function fit() {yaw = pitch = 0; zoom = 1; paint();}
  stage.onpointerdown = e => {
    if (drag || e.button !== 0) return;
    suppressClick = false;
    drag = {id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch};
  };
  stage.onpointermove = e => {
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX-drag.x, dy = e.clientY-drag.y;
    if (!suppressClick && Math.hypot(dx,dy) < 4) return;
    suppressClick = true;
    stage.setPointerCapture(e.pointerId);
    yaw = drag.yaw + dx*0.009;
    pitch = drag.pitch - dy*0.009;
    paint();
  };
  stage.onpointerup = stage.onpointercancel = stage.onlostpointercapture = e => {
    if (drag?.id === e.pointerId) drag = null;
  };
  stage.onpointerleave = e => {if (!stage.hasPointerCapture(e.pointerId)) drag = null;};
  stage.onwheel = e => {e.preventDefault(); magnify(Math.exp(-0.002 * e.deltaY));};
  stage.onkeydown = e => {
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    yaw += (Number(e.key==='ArrowRight') - Number(e.key==='ArrowLeft'))*0.14;
    pitch += (Number(e.key==='ArrowUp') - Number(e.key==='ArrowDown'))*0.14;
    paint();
  };
  new ResizeObserver(paint).observe(stage);
  return {show, magnify, fit, hide() {active = false; drag = null;}};
}
