/* INFERENCE ATLAS — self-contained 3D canvas renderer + static data explorer.
   No WebGL dependency, no CDN requirement, no telemetry or external data calls. */
(()=>{
'use strict';
const DB=window.ATLAS_DATA;
if(!DB){document.body.innerHTML='<p style="color:#fff">Atlas data unavailable.</p>';return;}
const {projects:PROJECTS,benchmarks:BENCH, categories:CATS}=DB;
const byId=new Map(PROJECTS.map((p,i)=>[p.id,{...p,index:i+1}]));
const SNAP=window.ATLAS_SIGNALS||{by_project:{}};
const SIG=SNAP.by_project||{};
const getSig=p=>SIG[p.id]||null;
const I=()=>window.I18N;
const T=k=>I()?.t(k)||k;
const category=p=>I()?.cat(p.category)||CATS[p.category].label;
const description=p=>I()?.describe(p)||p.description;
const numbers=new Intl.NumberFormat('en-US');
const fNum=n=>n==null?T('noData'):numbers.format(n);
const glossaryText=window.ATLAS_GLOSSARY.linkTerms;
function aLink(url,label){return '<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(label)+' ↗</a>'}

const benchById=new Map();for(const b of BENCH){if(!benchById.has(b.project))benchById.set(b.project,[]);benchById.get(b.project).push(b)}
const $=q=>document.querySelector(q);const $$=q=>Array.from(document.querySelectorAll(q));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));
const slabel={established:'ESTABLISHED',rising:'RISING',emerging:'EMERGING',niche:'NICHE'};
const sbars={established:72,rising:90,emerging:42,niche:23}; // editorial ordering, not quantitative hype
const categoryColors={local:'#ecece3',serving:'#a5bec2',moe:'#e55b4d',npu:'#d7bd87',compiler:'#adb2bd',kernel:'#c9beb9',kv:'#acc7aa',edge:'#c4c4bd',multimodal:'#cdb7b8'};
const layerLabels=['Hardware primitives','Kernels','Compilers','Runtimes','Serving','Products'];
const depLabels=['EDGE / DEVICE','DESKTOP','WORKSTATION','SERVER','CLUSTER'];
const specLabels=['PORTABLE','CROSS-BACKEND','VENDOR-TUNED','MODEL / ASIC SPECIFIC'];
let family='all', platform='all', onlyBench=false, query='',lens='taxonomy',selectedId=byId.has('llama-cpp')?'llama-cpp':PROJECTS[0]?.id,hoverId=null, filtered=PROJECTS.slice(),view='iso';
let dSearch='',dFamily='all',dAttention='all',dStarTier='all',dSort='name',dPage=0;
const canvas=$('#atlas-canvas'),ctx=canvas.getContext('2d',{alpha:false}),wrap=$('#canvas-wrap');
const tip=$('#hover-tip');
let W=800,H=580,dpr=1, yaw=-.65,pitch=.25,zoom=1.0, targetYaw=-.65,targetPitch=.25,targetZoom=1.0;
const mouse={isDown:false,x:0,y:0,startX:0,startY:0,moved:false};
const pointers=new Map(); let pinchDistance=null,needsRender=true,screenPositions=[];
let pixelRatio=1;
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0)/4294967295}
function jitter(id,axis){return (hash(id+'_'+axis)-.5)*.115}
// Three genuinely distinct geometry mappings. Values are qualitative unless they reference attributed numbers.
const p3=p=>({x:(p.specialization-1.5)*.88+jitter(p.id,'x'),y:(p.layer-2.5)*.53+jitter(p.id,'y'),z:(p.deployment-2)*.72+jitter(p.id,'z')});
const signalRank={niche:0,emerging:1,established:2,rising:3};
const catOrder=Object.keys(CATS);
function positionOf(p){
 if(lens==='taxonomy')return p3(p);
 if(lens==='hype'){
  const stars=getSig(p)?.stars;
  const x=typeof stars==='number'?(-1.5+Math.min(1,Math.log10(Math.max(1,stars))/5.32)*3.0):(-1.85);
  return{x:x+jitter(p.id,'hypex'),y:(signalRank[p.signal]-1.5)*.81+jitter(p.id,'hypey'),z:(catOrder.indexOf(p.category)-4)*.40+jitter(p.id,'hypez')};
 }
 const n=(benchById.get(p.id)||[]).length;
 return{x:-1.46+Math.min(n,3)*.96+jitter(p.id,'evidencex'),y:(p.layer-2.5)*.53+jitter(p.id,'evidencey'),z:(p.deployment-2)*.72+jitter(p.id,'evidencez')};
}
const coords=new Map();
function buildPositions(){coords.clear();for(const p of PROJECTS)coords.set(p.id,positionOf(p));}
const SPACE={taxonomy:['X / SPECIALIZATION','Y / STACK','Z / DEPLOYMENT'],hype:['X / GITHUB STARS','Y / EDITORIAL SIGNAL','Z / FAMILY'],evidence:['X / BENCH COUNT','Y / STACK','Z / DEPLOYMENT']};
function c2rgba(hex,a){const n=parseInt(hex.slice(1),16);return 'rgba('+((n>>16)&255)+','+((n>>8)&255)+','+(n&255)+','+a+')'}
function resize(){const rect=canvas.getBoundingClientRect();W=Math.max(280,rect.width);H=Math.max(300,rect.height);dpr=Math.min(2.0,window.devicePixelRatio||1);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);needsRender=true}
if(window.ResizeObserver)new ResizeObserver(resize).observe(canvas);else window.addEventListener('resize',resize);
function project(v){const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);let x=v.x*cy-v.z*sy,rz=v.x*sy+v.z*cy;let y=v.y*cp-rz*sp,d=v.y*sp+rz*cp;let scale=Math.min(W*1.22,H*1.18)*zoom/(4.5+d);return{x:W*.50+x*scale,y:H*.52-y*scale,depth:d,scale};}
const V=(x,y,z)=>({x,y,z});
const gridTicks=[-2,-1,0,1,2];
function gridLine(a,b,color='rgba(115,115,109,.10)',width=.75){const A=project(a),B=project(b);ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.moveTo(A.x,A.y);ctx.lineTo(B.x,B.y);ctx.stroke()}
function drawBackground(){ctx.fillStyle='#090909';ctx.fillRect(0,0,W,H);let rad=ctx.createRadialGradient(W*.5,H*.48,10,W*.5,H*.48,Math.max(W,H)*.65);rad.addColorStop(0,'#141212');rad.addColorStop(.46,'#0e0d0d');rad.addColorStop(1,'#080808');ctx.fillStyle=rad;ctx.fillRect(0,0,W,H);
 // Star-chart noise: visual atmosphere, not data points.
 for(let i=0;i<95;i++){let x=hash('dust'+i)*W,y=hash('dust_y'+i)*H;ctx.fillStyle='rgba(220,220,210,'+(.025+(hash('dust_a'+i)*.07))+')';ctx.fillRect(x,y,1,1)}
}
function drawSpace(){const planeY=-1.39;
 for(let i=0;i<=7;i++){const v=-1.8+i*.52;gridLine(V(v,planeY,-1.8),V(v,planeY,1.8));gridLine(V(-1.8,planeY,v),V(1.8,planeY,v));}
 for(let i=0;i<=4;i++){let h=-1.38+i*.69;gridLine(V(-1.6,h,-1.65),V(1.6,h,-1.65),'rgba(155,76,67,.064)',.7);gridLine(V(-1.6,h,1.65),V(1.6,h,1.65),'rgba(155,76,67,.064)',.7)}
 const axes=[{a:V(-1.58,-1.38,1.72),b:V(1.67,-1.38,1.72),label:SPACE[lens][0],color:'rgba(231,216,210,.43)'},{a:V(-1.58,-1.38,1.72),b:V(-1.58,1.52,1.72),label:SPACE[lens][1],color:'rgba(224,68,55,.7)'},{a:V(-1.58,-1.38,1.72),b:V(-1.58,-1.38,-1.86),label:SPACE[lens][2],color:'rgba(151,166,172,.5)'}];
 for(const ax of axes){gridLine(ax.a,ax.b,ax.color,1.2);let B=project(ax.b);ctx.save();ctx.font='9px "IBM Plex Mono",monospace';ctx.fillStyle=ax.color;ctx.fillText(ax.label,B.x+8,B.y-6);ctx.restore()}}
const connections=[['ggml','llama-cpp'],['llama-cpp','ollama'],['llama-cpp','ik-llama-cpp'],['llama-cpp','koboldcpp'],['llama-cpp','tandem-cpp'],['mlx','mlx-lm'],['mlx-lm','omlx'],['onnx-runtime','onnx-runtime-genai'],['tvm','mlc-llm'],['mlc-llm','webllm'],['vllm','sglang'],['vllm','lmcache'],['vllm','nvidia-dynamo'],['sglang','mooncake'],['flashinfer','vllm'],['deepe p','sglang'],['triton-language','deepgemm'],['amd-iron','fastflowlm'],['qualcomm-qairt-qnn','qualcomm-geniex'],['apple-core-ml-core-ai','anemll'],['anemll','anemll-forge'],['tensorrt-llm','nvidia-dynamo']];
function drawLinks(vis){const set=new Set(vis.map(p=>p.id));for(const [a,b] of connections){if(!set.has(a)||!set.has(b)||!coords.has(a)||!coords.has(b))continue;const A=project(coords.get(a)),B=project(coords.get(b));ctx.beginPath();ctx.moveTo(A.x,A.y);ctx.lineTo(B.x,B.y);ctx.strokeStyle=lens==='hype'?'rgba(169,53,41,.11)':'rgba(210,210,210,.10)';ctx.lineWidth=.75;ctx.stroke()}}
function selectedNode(p){return selectedId===p.id}
function hoveredNode(p){return hoverId===p.id}
function pointStyle(p){const isSelected=selectedNode(p),isHovered=hoveredNode(p),hasBench=benchById.has(p.id);let color=categoryColors[p.category]||'#ddd',alpha=.76,r=3.2;
 if(lens==='hype'){const star=getSig(p)?.stars;alpha=typeof star==='number'?.85:.29;r=typeof star==='number'?Math.min(7.0,2.3+Math.log10(star+1)*.89):2.4;color=p.signal==='rising'?'#e94d41':color}
 if(lens==='evidence'){alpha=hasBench?1:.17;r=hasBench?5.1:2.1;color=hasBench?'#e74b3f':'#797975'}
 if(isHovered){r+=2.1;alpha=1}if(isSelected){r=8.1;alpha=1;color='#ff5144'}return{color,alpha,r,isSelected,isHovered,hasBench};}
const focusLabels=['llama-cpp','vllm','sglang','strata','edge0','splash','fastflowlm','mlx-lm','nvidia-dynamo','flashinfer','exllamav3','ktransformers','webllm','openvino-genai','bevy','mooncake','ollama','qualcomm-geniex'];
function drawNode(item){const p=item.p,{x,y}=item.pos,s=pointStyle(p);if(x<0||y<0||x>W||y>H)return;
 ctx.save();
 if(s.isSelected){const halo=ctx.createRadialGradient(x,y,1,x,y,26);halo.addColorStop(0,'rgba(229,66,53,.38)');halo.addColorStop(.3,'rgba(229,66,53,.14)');halo.addColorStop(1,'rgba(229,66,53,0)');ctx.fillStyle=halo;ctx.beginPath();ctx.arc(x,y,26,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.strokeStyle='rgba(255,82,64,.76)';ctx.lineWidth=.9;ctx.arc(x,y,13.7,0,Math.PI*2);ctx.stroke()}
 if(s.isHovered&&!s.isSelected){ctx.beginPath();ctx.strokeStyle='rgba(255,255,250,.72)';ctx.lineWidth=.8;ctx.arc(x,y,s.r+6,0,Math.PI*2);ctx.stroke()}
 ctx.shadowColor=s.color;ctx.shadowBlur=(s.isSelected?15:s.isHovered?9:3);ctx.fillStyle=c2rgba(s.color,s.alpha);ctx.beginPath();ctx.arc(x,y,s.r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
 if(s.hasBench&&lens==='evidence'){ctx.strokeStyle='rgba(255,75,63,.8)';ctx.lineWidth=.85;ctx.beginPath();ctx.arc(x,y,s.r+4,0,Math.PI*2);ctx.stroke()}
 ctx.restore();}
function drawLabels(items){const keyNodes=items.filter(x=>selectedNode(x.p)||hoveredNode(x.p)||focusLabels.includes(x.p.id));keyNodes.sort((a,b)=>(selectedNode(b.p)?10:0)+(hoveredNode(b.p)?5:0)-((selectedNode(a.p)?10:0)+(hoveredNode(a.p)?5:0)));let rects=[];ctx.save();ctx.font='10px "IBM Plex Mono",monospace';for(const item of keyNodes){const p=item.p,px=item.pos.x,py=item.pos.y;const isFocus=selectedNode(p)||hoveredNode(p);if(!isFocus && (item.pos.depth<-.8||lens==='evidence'&&!benchById.has(p.id)))continue;
 const name=p.name.toUpperCase();let width=Math.min(145,ctx.measureText(name).width+14),x=px+11,y=py-18;
 if(x+width>W-8)x=px-width-11;
 if(y<52)y=py+13;
 if(!isFocus&&rects.some(r=>x<r.x+r.w+2&&x+width>r.x-2&&y<r.y+r.h+2&&y+19>r.y-2))continue;
 if(rects.length>18&&!isFocus)continue;
 ctx.fillStyle=isFocus?'rgba(21,8,7,.94)':'rgba(8,8,8,.83)';ctx.fillRect(x,y,width,19);ctx.strokeStyle=isFocus?'rgba(241,77,59,.78)':'rgba(100,100,94,.31)';ctx.lineWidth=.7;ctx.strokeRect(x+.5,y+.5,width-1,18);
 ctx.fillStyle=isFocus?'#ff6c60':'#d4d4ca';ctx.fillText(name,x+7,y+13);rects.push({x,y,w:width,h:19});}ctx.restore();}
function render(){needsRender=false;ctx.setTransform(dpr,0,0,dpr,0,0);drawBackground();drawSpace();drawLinks(filtered);const items=filtered.map(p=>({p,pos:project(coords.get(p.id))})).sort((a,b)=>b.pos.depth-a.pos.depth);
 screenPositions=items;for(const item of items)drawNode(item);drawLabels(items);
 if(!filtered.length)$('#empty-map').hidden=false;else $('#empty-map').hidden=true;}
function tick(){const dy=targetYaw-yaw,dp=targetPitch-pitch,dz=targetZoom-zoom;if(Math.abs(dy)+Math.abs(dp)+Math.abs(dz)>.0008){yaw+=dy*.18;pitch+=dp*.18;zoom+=dz*.17;needsRender=true}else if(Math.abs(dy)+Math.abs(dp)+Math.abs(dz)>0){yaw=targetYaw;pitch=targetPitch;zoom=targetZoom;needsRender=true}
 if(needsRender)render();window.requestAnimationFrame(tick)}
function localXY(e){const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
function nearest(x,y){let hit=null,best=15*15;for(const item of screenPositions){const dx=item.pos.x-x,dy=item.pos.y-y;const dist=dx*dx+dy*dy;if(dist<best){best=dist;hit=item.p}}return hit}
function moveTip(p,x,y){if(!p){tip.style.display='none';return}tip.style.display='block';tip.style.left=Math.max(3,Math.min(W-170,x+16))+'px';tip.style.top=Math.max(4,Math.min(H-66,y+16))+'px';tip.innerHTML='<b>'+esc(p.name)+'</b>'+esc(category(p))+' · '+esc(lens==='hype'&&getSig(p)?.stars!=null?'★ '+fNum(getSig(p).stars):slabel[p.signal]);}
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,localXY(e));const pos=localXY(e);mouse.isDown=true;mouse.moved=false;mouse.startX=pos.x;mouse.startY=pos.y;mouse.x=pos.x;mouse.y=pos.y;canvas.classList.add('dragging');tip.style.display='none';});
canvas.addEventListener('pointermove',e=>{const pos=localXY(e);if(pointers.has(e.pointerId))pointers.set(e.pointerId,pos);
 if(pointers.size>=2){const a=Array.from(pointers.values()),d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);if(pinchDistance!=null){targetZoom=Math.max(.48,Math.min(2.8,targetZoom*d/pinchDistance));needsRender=true;}pinchDistance=d;mouse.moved=true;return;}
 if(mouse.isDown){let dx=pos.x-mouse.x,dy=pos.y-mouse.y;targetYaw+=dx*.008;targetPitch=Math.max(-1.1,Math.min(1.16,targetPitch+dy*.007));mouse.x=pos.x;mouse.y=pos.y;if(Math.abs(pos.x-mouse.startX)>4||Math.abs(pos.y-mouse.startY)>4)mouse.moved=true;needsRender=true;return;}
 const hit=nearest(pos.x,pos.y);if((hit?.id||null)!==hoverId){hoverId=hit?.id||null;needsRender=true}moveTip(hit,pos.x,pos.y);canvas.style.cursor=hit?'pointer':'grab';});
canvas.addEventListener('pointerup',e=>{const pos=localXY(e);if(!mouse.moved&&pointers.size===1){const hit=nearest(pos.x,pos.y);if(hit)choose(hit.id)}pointers.delete(e.pointerId);pinchDistance=null;mouse.isDown=false;canvas.classList.remove('dragging');needsRender=true});
canvas.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);mouse.isDown=false;pinchDistance=null;canvas.classList.remove('dragging')});
canvas.addEventListener('pointerleave',()=>{if(!mouse.isDown){hoverId=null;moveTip(null);needsRender=true}});
canvas.addEventListener('wheel',e=>{e.preventDefault();targetZoom=Math.max(.48,Math.min(2.8,targetZoom*(e.deltaY>0?.91:1.1)));needsRender=true},{passive:false});
canvas.setAttribute('tabindex','0');canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-'].includes(e.key)){e.preventDefault();if(e.key==='ArrowLeft')targetYaw-=.2;if(e.key==='ArrowRight')targetYaw+=.2;if(e.key==='ArrowUp')targetPitch=Math.max(-1.1,targetPitch-.18);if(e.key==='ArrowDown')targetPitch=Math.min(1.16,targetPitch+.18);if(e.key==='+')targetZoom=Math.min(2.8,targetZoom*1.12);if(e.key==='-')targetZoom=Math.max(.48,targetZoom*.9);needsRender=true}});
const viewMap={iso:[-.65,.25,1],front:[.0,0,1],side:[-1.55,.06,1],top:[-.68,1.15,1]};
function setView(name){view=name;const [y,p,z]=viewMap[name];targetYaw=y;targetPitch=p;targetZoom=z;$$('#view-buttons button').forEach(b=>b.classList.toggle('active',b.dataset.view===name));needsRender=true}
$$('#view-buttons button').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
$('#reset-view').addEventListener('click',()=>setView('iso'));
function setLens(name){
 if(!SPACE[name])return;
 lens=name; buildPositions(); hoverId=null; moveTip(null);
 $$('#lens-buttons button').forEach(b=>{const active=b.dataset.lens===name;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
 const t=I()?.t('mapModes')||['TECHNOLOGY SPACE','HYPE + STARS','BENCHMARK EVIDENCE'];
 $('#readout-title').textContent=t[['taxonomy','hype','evidence'].indexOf(name)];
 $('#map-mode-hint').textContent=(I()?.t('introMode')||[])[['taxonomy','hype','evidence'].indexOf(name)]||name;
 const axes=(I()?.t('axes'+(name==='taxonomy'?'Tech':name==='hype'?'Hype':'Evidence'))||[]);
 ['x','y','z'].forEach((axis,i)=>{const el=$('#axis-'+axis);if(el)el.textContent=axes[i]||SPACE[name][i]});
 const hints={
  taxonomy:[['01 / X',T('axisTechX')],['02 / Y',T('axisTechY')],['03 / Z',T('axisTechZ')]],
  hype:[['01 / X',T('axisHypeX')],['02 / Y',T('axisHypeY')],['03 / Z',T('axisHypeZ')]],
  evidence:[['01 / X',T('axisEvidenceX')],['02 / Y',T('axisEvidenceY')],['03 / Z',T('axisEvidenceZ')]]
 };
 const el=$('#axis-explanation');if(el)el.innerHTML=hints[name].map((a,i)=>'<div><span class="axis-no">'+a[0]+'</span><b>'+esc(axes[i]||SPACE[name][i])+'</b><p>'+esc(a[1])+'</p></div>').join('');
 needsRender=true;
}
$$('#lens-buttons button').forEach(b=>b.addEventListener('click',()=>setLens(b.dataset.lens)));
function isMatch(p){if(family!=='all'&&p.category!==family)return false;if(platform!=='all'&&!p.platforms.some(a=>a.toLowerCase().includes(platform.toLowerCase())))return false;if(onlyBench&&!benchById.has(p.id))return false;if(query){const bag=[p.name,p.description,CATS[p.category].label,...p.tags,...p.platforms].join(' ').toLocaleLowerCase();if(!bag.includes(query))return false}return true}
function apply(){filtered=PROJECTS.filter(isMatch);$('#visible-counter').textContent=filtered.length;$('#total-counter').textContent=PROJECTS.length;
 const p=byId.get(selectedId);
 $('#selection-summary').textContent=p&&filtered.some(x=>x.id===selectedId)?T('selected')+' / '+p.name.toUpperCase():T('selectNode');
 needsRender=true}
function buildFamilyFilters(){const root=$('#family-filters');root.innerHTML='';for(const [key,c] of Object.entries(CATS)){const n=PROJECTS.filter(x=>x.category===key).length;let b=document.createElement('button');b.className='family-button'+(family===key?' active':'');b.dataset.family=key;b.innerHTML='<span class="family-name"><span class="family-glyph" style="color:'+categoryColors[key]+'"></span>'+esc(I()?.cat(key)||c.label)+'</span><span class="family-number">'+n+'</span>';b.addEventListener('click',()=>{family=family===key?'all':key;buildFamilyFilters();apply()});root.appendChild(b)}}
$('#all-filters').addEventListener('click',()=>{family='all';buildFamilyFilters();apply()});$('#search').addEventListener('input',e=>{query=e.target.value.trim().toLowerCase();apply()});$('#platform').addEventListener('change',e=>{platform=e.target.value;apply()});$('#bench-only').addEventListener('change',e=>{onlyBench=e.target.checked;apply()});$('#bench-qty').textContent=benchById.size;
function choose(id,{scroll=false}={}){const p=byId.get(id);if(!p)return;selectedId=id;hoverId=null;moveTip(null);renderDossier();needsRender=true;$('#selection-summary').textContent=T('selected')+' / '+p.name.toUpperCase();if(scroll){family='all';platform='all';onlyBench=false;query='';$('#search').value='';$('#platform').value='all';$('#bench-only').checked=false;buildFamilyFilters();apply();document.querySelector('#map').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})}}
function metricText(p){const v=benchById.get(p.id)||[];if(!v.length)return '<p class="detail-hint">'+esc(T('noBench'))+'</p>';return '<div class="detail-bench">'+v.slice(0,3).map(b=>'<button type="button" data-bench-nav="'+esc(p.id)+'"><b>'+esc(b.value)+'</b>'+esc(b.metric)+' · '+(b.evidence==='paper'?'PAPER':'VENDOR')+' ↗</button>').join('')+'</div>'}
function metricGrid(p){const d=getSig(p);if(!d)return '<p class="detail-hint">'+esc(T('noActivity'))+'</p>';
 const cell=(name,value,suffix='')=>'<div><label>'+esc(T(name))+'</label><strong>'+esc(value)+'</strong>'+suffix+'</div>';
 let parts=[cell('stars',d.stars==null?'—':fNum(d.stars),d.source?' <a target="_blank" rel="noopener noreferrer" href="'+esc(d.source)+'">↗</a>':''),cell('stars30',d.stars30==null?'—':'+'+fNum(d.stars30),d.velocity_source?' <a target="_blank" rel="noopener noreferrer" href="'+esc(d.velocity_source)+'">↗</a>':''),cell('commits30',d.commits30_sample==null?'—':(d.commits30_at_least?'≥':'')+d.commits30_sample),cell('prAuthors',d.external_pr_authors_sample==null?'—':d.external_pr_authors_sample),cell('release90',d.releases90_sample==null?'—':(d.releases90_at_least?'≥':'')+d.releases90_sample)];
 return '<div class="dossier-metrics">'+parts.join('')+'</div><p class="detail-hint">'+esc(T('metricNote'))+'</p>';
}
function communityBlock(p){const links=getSig(p)?.community||[];if(!links.length)return'<p class="detail-hint">'+esc(T('noDetails'))+'</p>';
 return '<div class="community-links">'+links.slice(0,8).map(x=>'<div><span class="community-kind">'+esc(x.kind||'DISCUSSION')+'</span>'+aLink(x.url,x.title)+'<small>'+esc(x.date||'')+'</small></div>').join('')+'</div>'}
function renderDossier(){const p=byId.get(selectedId);if(!p)return;
 $('#detail-index').textContent=String(p.index).padStart(3,'0')+' / '+PROJECTS.length;
 $('#dossier').innerHTML='<div class="detail-no"><span>ID · '+String(p.index).padStart(3,'0')+'</span><span class="signal-status">● '+esc(T('labels')[['established','rising','emerging','niche'].indexOf(p.signal)]||slabel[p.signal])+'</span></div><h3>'+esc(p.name)+'</h3><div class="dossier-sub">'+glossaryText(category(p))+'</div><p class="dossier-desc">'+glossaryText(description(p))+'</p>'+
 '<div class="detail-block"><label>'+esc(T('targets'))+'</label><div class="detail-tags">'+p.platforms.map(t=>'<span class="tag">'+glossaryText(t)+'</span>').join('')+'</div></div>'+
 '<div class="detail-block"><label>'+esc(T('signature'))+'</label><div class="detail-tags">'+p.tags.map(t=>'<span class="tag">'+glossaryText(t)+'</span>').join('')+'</div></div>'+
 '<div class="detail-block"><label>'+esc(T('position'))+'</label><div class="detail-coords"><div><strong>X·'+(p.specialization+1)+'</strong><span>'+esc(specLabels[p.specialization])+'</span></div><div><strong>Y·'+(p.layer+1)+'</strong><span>'+esc(layerLabels[p.layer].toUpperCase())+'</span></div><div><strong>Z·'+(p.deployment+1)+'</strong><span>'+esc(depLabels[p.deployment])+'</span></div><div><strong>'+esc(T('labels')[['established','rising','emerging','niche'].indexOf(p.signal)]||slabel[p.signal])+'</strong><span>'+esc(T('quality'))+'</span></div></div></div>'+
 '<div class="detail-block"><label>'+esc(T('published'))+'</label>'+metricText(p)+'</div>'+
 '<div class="detail-block"><label>'+esc(T('github'))+'</label>'+metricGrid(p)+'</div>'+
 '<div class="detail-block"><label>'+esc(T('community'))+'</label>'+communityBlock(p)+'</div>'+
 '<a class="external-link" target="_blank" rel="noopener noreferrer" href="'+esc(p.url)+'"><span>'+esc(T('projectSource'))+'</span><span>↗</span></a><p class="detail-hint">'+esc(T('bottomNote'))+'</p>';
 $$('[data-bench-nav]').forEach(b=>b.addEventListener('click',()=>document.querySelector('#benchmarks').scrollIntoView({behavior:'smooth'})));
}
function buildTaxonomy(){const root=$('#taxonomy-grid');root.innerHTML='';Object.entries(CATS).forEach(([key,c],i)=>{const n=PROJECTS.filter(p=>p.category===key).length;const b=document.createElement('button');b.className='tax-card';b.innerHTML='<div class="tax-top"><span>FAMILY / '+String(i+1).padStart(2,'0')+'</span><span>'+String(n).padStart(2,'0')+' OBJECTS</span></div><h3>'+esc(I()?.cat(key)||c.label)+'</h3><span class="tax-sub">'+esc(c.subtitle)+'</span><p class="tax-desc">'+esc(I()?.catDesc(key)||c.description)+'</p><div class="tax-foot"><span>'+esc(T('viewDetails'))+'</span><span>↗</span></div>';b.addEventListener('click',()=>{family=key;query='';$('#search').value='';platform='all';$('#platform').value='all';onlyBench=false;$('#bench-only').checked=false;buildFamilyFilters();apply();$('#map').scrollIntoView({behavior:'smooth'})});root.appendChild(b)})}
function buildHype(){const ids=['strata','edge0','colibri','splash','kapitsa','freetoken','inferssd','fastflowlm','vllm','sglang','llama-cpp','ollama','exllamav3','nvidia-dynamo','ktransformers','mooncake'];const root=$('#hype-grid');root.innerHTML='';const covered=PROJECTS.map(getSig).filter(x=>x?.stars!=null).length;
 $('#signals-covered').textContent=covered+' / '+PROJECTS.length+' '+T('stars')+' · '+PROJECTS.map(getSig).filter(x=>x?.stars30!=null).length+' / 30D '+T('stars');
 $('#signal-source-note').innerHTML=esc(T('socialNote'))+' · '+aLink('https://github.com/','GitHub')+' · '+aLink('https://gittrend.io/','GitTrend')+' · '+aLink('https://www.reddit.com/r/LocalLLaMA/','Reddit')+' · '+aLink('https://news.ycombinator.com/','HN');
 ids.map(id=>byId.get(id)).filter(Boolean).forEach((p,i)=>{const d=getSig(p)||{};const b=document.createElement('article');b.className='hype-card';const star=d.stars==null?T('noData'):'★ '+fNum(d.stars);let v=d.stars30!=null?'<span class="hype-growth">+'+fNum(d.stars30)+' / 30D</span>':'<span class="hype-growth quiet">'+esc(T('noHistory'))+'</span>';
 b.innerHTML='<div class="hype-rank"><span>OBJ / '+String(i+1).padStart(2,'0')+'</span><span class="hype-type">'+esc(T('labels')[['established','rising','emerging','niche'].indexOf(p.signal)]||slabel[p.signal])+'</span></div><h3>'+esc(p.name)+'</h3><div class="hype-category">'+esc(category(p)).toUpperCase()+'</div><p>'+glossaryText(description(p))+'</p><div class="hype-stat"><strong>'+esc(star)+'</strong>'+v+'</div><div class="hype-data"><span>'+esc(T('commits30'))+': '+esc(d.commits30_sample==null?'—':(d.commits30_at_least?'≥':'')+d.commits30_sample)+'</span><span>'+esc(T('prAuthors'))+': '+esc(d.external_pr_authors_sample==null?'—':d.external_pr_authors_sample)+'</span><span>'+esc(T('release90'))+': '+esc(d.releases90_sample==null?'—':(d.releases90_at_least?'≥':'')+d.releases90_sample)+'</span></div><div class="hype-links">'+(d.source?aLink(d.source,'GITHUB'):'')+(d.velocity_source?aLink(d.velocity_source,'VELOCITY'):'')+'</div><button type="button" class="hype-open" data-hype-open="'+esc(p.id)+'">'+esc(T('viewDetails'))+' ↗</button>';
 root.appendChild(b)});root.querySelectorAll('[data-hype-open]').forEach(b=>b.addEventListener('click',()=>choose(b.dataset.hypeOpen,{scroll:true})))}
let evidenceFilter='all';function renderBench(){let items=BENCH.filter(b=>evidenceFilter==='all'||b.evidence===evidenceFilter);$('#bench-count-label').textContent=items.length+' / RECORDS';const root=$('#bench-body');root.innerHTML=items.map((b,i)=>{const p=byId.get(b.project);const details=I().lang==='ru'?b:{...b,...b.en,...b[I().lang]};return '<tr><td><button type="button" data-open="'+esc(p.id)+'" class="bench-project">'+esc(p.name)+' ↗</button></td><td class="bench-value">'+glossaryText(b.value)+'</td><td><span class="bench-label">'+glossaryText(b.metric)+'</span>'+glossaryText(details.context)+'</td><td><span class="bench-label">'+glossaryText(details.hardware)+'</span><span>'+glossaryText(details.baseline)+'</span></td><td><span class="evidence-tag '+(b.evidence==='vendor'?'vendor':'')+'">'+(b.evidence==='paper'?'RESEARCH PAPER':'VENDOR BENCH')+'</span></td><td><a class="bench-source" target="_blank" rel="noopener noreferrer" href="'+esc(b.source)+'">OPEN ↗</a></td></tr>'}).join('');root.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>choose(b.dataset.open,{scroll:true})))}
$$('#bench-evidence-filters button').forEach(b=>b.addEventListener('click',()=>{evidenceFilter=b.dataset.evidence;$$('#bench-evidence-filters button').forEach(x=>x.classList.toggle('active',x===b));renderBench()}));
function setupDirectory(){const select=$('#directory-family');$('#directory-search').addEventListener('input',e=>{dSearch=e.target.value.trim().toLowerCase();dPage=0;renderDirectory()});select.addEventListener('change',e=>{dFamily=e.target.value;dPage=0;renderDirectory()});$('#directory-attention').addEventListener('change',e=>{dAttention=e.target.value;dPage=0;renderDirectory()});$('#directory-star-tier').addEventListener('change',e=>{dStarTier=e.target.value;dPage=0;renderDirectory()});$('#directory-sort').addEventListener('change',e=>{dSort=e.target.value;dPage=0;renderDirectory()});$('#directory-prev').addEventListener('click',()=>{dPage=Math.max(0,dPage-1);renderDirectory()});$('#directory-next').addEventListener('click',()=>{dPage++;renderDirectory()});$('#sort-stars-header').addEventListener('click',()=>{dSort=dSort==='stars'?'stars-asc':'stars';$('#directory-sort').value=dSort;dPage=0;renderDirectory()});$('#sort-family-header').addEventListener('click',()=>{dSort='family';$('#directory-sort').value=dSort;dPage=0;renderDirectory()});$('#sort-attention-header').addEventListener('click',()=>{dSort='signal';$('#directory-sort').value=dSort;dPage=0;renderDirectory()})}
function setupDirectoryOptions(){const old=dFamily;const select=$('#directory-family');select.innerHTML='<option value="all">'+esc(T('allFamilies'))+'</option>'+Object.entries(CATS).map(([key,v])=>'<option value="'+key+'">'+esc(I()?.cat(key)||v.label)+'</option>').join('');select.value=old;
 const ad=$('#directory-attention');ad.innerHTML='<option value="all">'+esc(T('allAttention'))+'</option>'+['established','rising','emerging','niche'].map((n,i)=>'<option value="'+n+'">'+esc(T('labels')[i])+'</option>').join('');ad.value=dAttention;
 const sd=$('#directory-star-tier');sd.innerHTML=[['all','anyStars'],['100000','stars100k'],['10000','stars10k'],['1000','stars1k'],['0','starsBelow1k'],['missing','starsUnknown']].map(([v,k])=>'<option value="'+v+'">'+esc(T(k))+'</option>').join('');sd.value=dStarTier;
 const opts=[['name','sortName'],['layer','sortLayer'],['signal','sortAttention'],['family','sortFamily'],['stars','sortStars'],['stars-asc','sortStarsAsc'],['velocity','sortVelocity']];
 $('#directory-sort').innerHTML=opts.map(([v,k])=>'<option value="'+v+'">'+esc(T(k))+'</option>').join('');$('#directory-sort').value=dSort;$('#directory-search').placeholder=T('search');}
function renderDirectory(){let all=PROJECTS.filter(p=>{if(dFamily!=='all'&&p.category!==dFamily)return false;if(dAttention!=='all'&&p.signal!==dAttention)return false;const stars=getSig(p)?.stars;if(dStarTier==='missing'&&stars!=null)return false;if(dStarTier!=='all'&&dStarTier!=='missing'){if(stars==null)return false;if(dStarTier==='100000'&&stars<100000)return false;if(dStarTier==='10000'&&(stars<10000||stars>=100000))return false;if(dStarTier==='1000'&&(stars<1000||stars>=10000))return false;if(dStarTier==='0'&&stars>=1000)return false;}return !dSearch||[p.name,p.description,description(p),...p.tags,...p.platforms].join(' ').toLowerCase().includes(dSearch)});
 const stable=(a,b)=>a.name.localeCompare(b.name);
 const sorted=(a,b)=>{if(dSort==='layer')return b.layer-a.layer||stable(a,b);if(dSort==='signal')return sbars[b.signal]-sbars[a.signal]||stable(a,b);if(dSort==='family')return category(a).localeCompare(category(b))||stable(a,b);
 if(['stars','stars-asc','velocity'].includes(dSort)){
  const va=(getSig(a)||{})[dSort==='velocity'?'stars30':'stars'];const vb=(getSig(b)||{})[dSort==='velocity'?'stars30':'stars'];
  if(va==null)return vb==null?stable(a,b):1;if(vb==null)return -1;
  return(dSort==='stars-asc'?va-vb:vb-va)||stable(a,b);
 }return stable(a,b)};
 all.sort(sorted);
 const pageSize=25,maxPage=Math.max(0,Math.ceil(all.length/pageSize)-1);dPage=Math.min(dPage,maxPage);const items=all.slice(dPage*pageSize,(dPage+1)*pageSize);
 $('#directory-total').textContent=all.length+' / MATCHES';$('#directory-range').textContent=all.length?dPage*pageSize+1+'–'+(dPage*pageSize+items.length)+' OF '+all.length:T('noMatch');$('#directory-prev').disabled=dPage===0;$('#directory-next').disabled=dPage>=maxPage;
 $('#directory-body').innerHTML=items.map(p=>{const d=getSig(p);return '<tr><td><button class="project-open" data-open-id="'+esc(p.id)+'">'+esc(p.name)+' ↗</button></td><td>'+glossaryText(category(p))+'</td><td>'+glossaryText(p.platforms.slice(0,4).join(' · '))+'</td><td>'+p.tags.slice(0,4).map(glossaryText).join(' · ')+'</td><td class="row-stars">'+(d?.stars==null?'<span class="stars-missing">—</span>':'<a href="'+esc(d.source)+'" target="_blank" rel="noopener noreferrer">★ '+fNum(d.stars)+' ↗</a>')+'</td><td class="row-signal">'+esc(T('labels')[['established','rising','emerging','niche'].indexOf(p.signal)]||slabel[p.signal])+(d?.stars30!=null?'<small> +'+fNum(d.stars30)+'/30D</small>':'')+'</td></tr>'}).join('');$$('[data-open-id]').forEach(b=>b.addEventListener('click',()=>choose(b.dataset.openId,{scroll:true})));$('#sort-stars-header').setAttribute('aria-label',dSort==='stars-asc'?T('sortStarsAsc'):T('sortStars'));$('#sort-family-header').classList.toggle('active',dSort==='family');$('#sort-attention-header').classList.toggle('active',dSort==='signal');$('#sort-stars-header').classList.toggle('active',dSort==='stars'||dSort==='stars-asc');}
function refreshLanguage(){setupDirectoryOptions();buildFamilyFilters();buildTaxonomy();buildHype();renderDirectory();renderDossier();renderBench();setLens(lens);apply();
 $('#all-filters').textContent=T('all')+' ↗';$('#bench-only').closest('label').querySelector('span').textContent=T('onlyBench');$('#search').placeholder=T('search');
 $('#directory-search').placeholder=T('search');
 $('#signals .notice [data-i18n="hypeExpl"]').textContent=T('hypeExpl');
 $('#benchmarks .bench-foot').textContent=T('bottomNote');
 $('#map .panel-head').setAttribute('aria-label',T('map'));
 const formatDate = new Intl.DateTimeFormat(I().lang, {dateStyle:'medium', timeZone:'UTC'});
 const formattedDate = value => formatDate.format(new Date(value));
 const catalogDate = $('[data-snapshot="catalog"]');
 catalogDate.dateTime = DB.snapshot;
 catalogDate.textContent = formattedDate(DB.snapshot);
 $('[data-snapshot="signals"]').textContent = T('snapshot')+' · '+formattedDate(SNAP.as_of);
 window.ATLAS_GLOSSARY.annotateProse();
}

function init(){resize();buildPositions();$('#count-hero').textContent=PROJECTS.length;$('#count-cats').textContent=String(Object.keys(CATS).length).padStart(2,'0');$('#count-bench').textContent=String(BENCH.length).padStart(2,'0');setupDirectory();setupDirectoryOptions();buildFamilyFilters();buildTaxonomy();buildHype();renderDirectory();renderBench();apply();renderDossier();setLens('taxonomy');I()?.on(refreshLanguage);document.addEventListener('DOMContentLoaded',refreshLanguage);tick()}
init();
})();
