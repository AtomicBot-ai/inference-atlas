(() => {
'use strict';
const S=(tag,attrs={},text)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text!=null)e.textContent=text;return e;};
const t=(en,ru)=>window.I18N?.lang==='ru'?ru:en;
function render(host,id){
 const svg=S('svg',{viewBox:'0 0 760 240',width:'100%',role:'img','aria-label':t('Illustrative engineering diagram','Учебная инженерная схема')});
 const tx=(x,y,text,size=15,fill='#eee')=>svg.append(S('text',{x,y,fill,'font-size':size,'font-family':'system-ui,sans-serif'},text));
 const rect=(x,y,w,h,fill='#252a30',stroke='#60666e')=>svg.append(S('rect',{x,y,width:w,height:h,rx:5,fill,stroke}));
 const arrow=(x,y,x2,y2)=>{svg.append(S('line',{x1:x,y1:y,x2,y2,stroke:'#b1b5b9','stroke-width':2}));const a=Math.atan2(y2-y,x2-x);svg.append(S('path',{d:'M'+(x2-9*Math.cos(a-.5))+' '+(y2-9*Math.sin(a-.5))+' L'+x2+' '+y2+' L'+(x2-9*Math.cos(a+.5))+' '+(y2-9*Math.sin(a+.5)),fill:'none',stroke:'#b1b5b9','stroke-width':2}));};
 const box=(x,y,w,h,label,sub,color)=>{rect(x,y,w,h,color);tx(x+12,y+25,label,17);if(sub)tx(x+12,y+47,sub,12,'#d0d1d2');};
 const blue='#345c79',red='#86433e',green='#456348',gray='#292d32';
 switch(id){
 case 'latency':
 tx(12,26,t('Client request timeline','Временная шкала запроса'),18);let x=15;for(const [w,label,col] of [[85,t('Queue','Очередь'),gray],[255,'Prefill',blue],[110,t('First token','1-й токен'),red],[135,t('Next token','Следующий'),green],[125,t('Next token','Следующий'),green]]){rect(x,72,w-4,56,col);tx(x+8,105,label,14);x+=w;}svg.append(S('path',{d:'M15 148 V160 H452 V148 M452 148 V160 H587 V148',fill:'none',stroke:'#ddd'}));tx(210,186,'TTFT');tx(500,186,'ITL');break;
 case 'lifecycle':
 for(const [i,label,sub] of [[0,t('Text','Текст'),t('Prompt','Промпт')],[1,t('Token IDs','ID токенов'),'[17, 82, …]'],[2,t('Model','Модель'),'Prefill → logits'],[3,t('Sampler','Сэмплер'),t('Token A','Токен A')]]){box(10+i*188,40,164,68,label,sub,i===2?blue:gray);if(i<3)arrow(174+i*188,74,195+i*188,74);}box(385,150,164,65,'Decode',t('A → logits → B','A → логиты → B'),red);arrow(655,108,550,180);break;
 case 'prefill':
 tx(12,22,t('Prefill: known input positions','Prefill: известные позиции'),17);for(let i=0;i<8;i++){rect(12+i*62,38,53,42,blue);tx(24+i*62,64,'P'+(i+1));}arrow(520,59,615,59);box(620,32,130,54,'A','');tx(12,126,t('Decode: sequential dependency','Decode: последовательная зависимость'),17);for(let i=0;i<5;i++){box(12+i*148,145,120,54,['A','B','C','D','E'][i],'',red);if(i<4)arrow(132+i*148,172,157+i*148,172);}break;
 case 'kv-size':
 tx(12,25,t('32 layers × 8 KV heads × 128 × 2 bytes × K/V','32 слоя × 8 KV-голов × 128 × 2 байта × K/V'),17);for(let i=0;i<8;i++){rect(12+i*92,48,84,54,blue);tx(25+i*92,79,'KV '+(i+1));}tx(12,139,t('One sequence, 8192 tokens: 1 GiB','Один запрос, 8192 токена: 1 ГиБ'),20);tx(12,178,t('Before allocation overhead; full-history attention','Без накладных расходов; полная история'),14,'#aaa');break;
 case 'memory':
 box(12,30,216,78,'SSD',t('Cold weights / saved state','Холодные веса / состояние'),gray);box(272,30,216,78,'RAM',t('Host cache','Кэш хоста'),blue);box(532,30,216,78,'VRAM',t('Resident weights + KV','Резидентные веса + KV'),red);arrow(228,69,268,69);arrow(488,69,528,69);box(532,153,216,65,'GPU',t('Compute','Вычисление'),green);arrow(640,108,640,150);tx(12,159,t('Example: discrete GPU','Пример: дискретный GPU'),16);tx(12,185,t('SSD is optional; shared memory differs.','SSD необязателен; общая память устроена иначе.'),13,'#aaa');break;
 case 'pages':
 tx(12,22,t('Contiguous: 24 reserved slots','Непрерывно: 24 зарезервированных позиции'),17);const lens=[5,3,6],colors=[red,blue,green];for(let j=0;j<3;j++){tx(12,54+j*30,['A','B','C'][j]);for(let i=0;i<8;i++)rect(40+i*37,35+j*30,32,25,i<lens[j]?colors[j]:gray);}
 tx(12,153,t('Paged: 20 reserved slots + one free page','Страницы: 20 зарезервированных позиций + свободная страница'),16);let p=0;for(let j=0;j<3;j++)for(let k=0;k<Math.ceil(lens[j]/4);k++){let x=12+p++*122;rect(x,170,114,52,gray,colors[j]);for(let i=0;i<4;i++)rect(x+5+i*26,181,23,30,k*4+i<lens[j]?colors[j]:gray);}rect(12+p*122,170,114,52,gray);tx(24+p*122,202,t('Free','Свободна'),14);break;
 case 'batch':
 tx(12,26,t('Illustrative scheduler budget: 10 tokens per iteration','Условный бюджет: 10 токенов на итерацию'),17);for(let row=0;row<3;row++){tx(12,65+row*55,'#'+(row+1));for(let i=0;i<10;i++){rect(65+i*67,41+row*55,59,40,i<2?red:blue);tx(83+i*67,66+row*55,i<2?'D':'P',15);}}tx(12,224,t('D = decode; P = prefill. Actual policies differ.','D = decode; P = prefill. Реальные политики различаются.'),13,'#aaa');break;
 case 'kernels':
 tx(12,25,t('Separate unpack and multiply','Отдельная распаковка и умножение'),16);box(12,42,185,64,'INT4',t('Packed weights','Упакованные веса'),blue);box(267,42,218,64,'FP16',t('Full intermediate','Полный промежуточный'),red);box(555,42,190,64,'Matmul','',gray);arrow(197,74,263,74);arrow(485,74,551,74);tx(12,147,t('Fused kernel: unpack the current tile inside the operation','Fusion: распаковка текущего блока внутри операции'),16);box(12,166,185,64,'INT4','',blue);box(267,166,478,64,t('Unpack tile + multiply','Распаковка блока + умножение'),'',green);arrow(197,198,263,198);break;
 case 'experts':
 box(12,75,170,65,t('Router','Роутер'),t('Select E1, E3','Выбор E1, E3'),gray);for(let i=0;i<4;i++){const hit=i===1||i===3;box(250+i%2*190,25+Math.floor(i/2)*113,166,72,'E'+i,hit?t(i===1?'GPU hit':'RAM miss',i===1?'GPU: попадание':'RAM: промах'):t('Not selected','Не выбран'),hit?(i===1?green:red):gray);if(hit)arrow(182,108,246+i%2*190,61+Math.floor(i/2)*113);}break;
 case 'speculation':
 tx(12,26,t('Draft proposes','Черновик предлагает'),17);for(let i=0;i<3;i++){rect(12+i*104,43,92,55,blue);tx(47+i*104,77,['A','B','C'][i],22);}tx(12,137,t('Greedy target verifies','Greedy target проверяет'),17);for(let i=0;i<3;i++){rect(12+i*104,154,92,55,i<2?green:red);tx(44+i*104,187,['A','B','D'][i],22);}tx(355,177,t('A, B accepted; C rejected; D emitted','A, B приняты; C отклонён; D выдан'),14);break;
 case 'hardware':
 box(12,45,218,82,'GPU 0',t('Partial layer work','Часть работы слоя'),blue);box(532,45,218,82,'GPU 1',t('Partial layer work','Часть работы слоя'),red);arrow(230,70,528,70);arrow(532,102,234,102);tx(267,145,t('Collective communication','Коллективный обмен'),15);tx(12,205,t('Tensor-parallel example; other partitioning schemes differ.','Пример tensor parallelism; другие схемы разделения отличаются.'),14,'#aaa');break;
 case 'architectures':
 for(const [i,n,sub,col] of [[0,'llama.cpp',t('Local / portable','Локальный / переносимый'),blue],[1,'vLLM',t('Concurrent serving','Конкурентный serving'),green],[2,'Strata',t('MoE / memory tiers','MoE / уровни памяти'),red]])box(12+i*248,70,230,82,n,sub,col);break;
 default: host.replaceChildren();return false;
 }
 host.replaceChildren(svg);return true;
}
window.LectureDiagrams={render};
})();
