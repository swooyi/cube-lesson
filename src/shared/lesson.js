import {coloredCube,drawBackFace} from './renderer.js';
import {advancedInfo,advancedCases,advancedHtml,advancedColors,advancedGoal,fillAdvanced,turnDiagram,simulatorFormula} from '../3x3_1.basic/3x3_1.basic-advanced.js';
import {noteHtml,fillNoteCubes} from '../3x3_1.basic/3x3_1.basic-notes.js';
import {daisyCases,crossCase,daisyGoal,crossGoal,milestone,lessonCube,lessonCamera,highlightStickers} from '../3x3_1.basic/3x3_1.basic-lessons.js';
import {applyTokens,invertTokens,parseNotation,solvedState,cubeGeometry} from '../../vendor/cube/cube-engine.js';
export const basicSlides=[
 {title:'용어 설명',kind:'intro'}, {title:'회전기호 설명',kind:'notation'}, {title:'맞추는 순서',kind:'roadmap'},
 {title:'데이지 만들기',step:1},
 {title:'1층 흰색 십자가 맞추기',menuTitle:'흰색 십자가 맞추기',step:2},
 {title:'1층 코너 맞추기',step:3}, {title:'2층 맞추기',menuTitle:'2층 엣지 맞추기',step:4},
 {title:'3층 노란색 십자가 맞추기',menuTitle:'노란 십자가 맞추기',step:5}, {title:'3층 노란색 면 맞추기',menuTitle:'노란 면 맞추기',step:6},
 {title:'코너 완성하기',step:7}, {title:'엣지 완성하기',step:8}
];
const stepsPerPhase=2;
const phaseNames=['흰색 십자가','1·2층 완성','윗면 방향 맞추기','윗층 위치 맞추기'];
const phaseCodes=['CROSS','F2L','OLL','PLL'];
function escapeHtml(value){return value.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function pageName(item){return `${item.step?'['+item.step+'단계] ':''}${item.title}${item.subtitle?' · '+item.subtitle:''}`;}
function menuName(item){return `${item.step?'['+item.step+'단계] ':''}${item.menuTitle||item.title}`;}
export const twistCases=[['오른손 트위스트',"R U R' U'"],['오른손 역트위스트',"U R U' R'"],['왼손 트위스트',"L' U' L U"],['왼손 역트위스트',"U' L' U L"]].map(([label,notation])=>({label,tokens:parseNotation(notation),start:applyTokens(solvedState(),parseNotation('x2')),camera:lessonCamera,captions:['네 동작을 한 묶음으로 실행합니다.',...parseNotation(notation).map(t=>t.move+(t.turns===3?'′':'')+' 회전')]}));
export function setupLesson({slides,title,label,copyButton,addCopyGroups,extraPlayer,resolvePage,showPhaseHeadings=false}){
 const getContents=()=>slides.map((item,index)=>({item,index})).filter(({item,index})=>!item.step||slides.findIndex(s=>s.step===item.step)===index);
 let contentsPages=getContents();
 const stepTitles=contentsPages.map(({item})=>item).filter(s=>s.step);
 const slide=document.getElementById('slide'),picker=document.getElementById('page-picker');
 const contents=document.querySelector('.lesson-contents'),contentsLink=document.getElementById('contents-link');
 const caseSelections=new Map();
 const scrollPositions=new Map(),printSelection=new Set(slides.map((_,i)=>i));
 let demoItem=null,rotationMs=325;
 let current=readHash(),selectedCase=0,moveIndex=0,frame=0,camera={...lessonCamera},motion=null,playing=false,showSymbols=false;
 function readHash(){
  const hash=location.hash.slice(1),n=Number(hash);
  if(slides[0].pageNumber&&hash&&Number.isFinite(n))return Math.max(0,slides.findLastIndex(item=>item.pageNumber<=n));
  if(hash&&Number.isFinite(n))return Math.max(0,Math.min(slides.length-1,Math.floor(n)-1));
  return resolvePage?.(hash)??null;
 }
 function caseFor(item){return item.step>=3?advancedCases[item.step][caseSelections.get(item.step)||0]:item.step===1?daisyCases[selectedCase]:crossCase;}
 let selectedTwist=0,selectedCustomCase=0;
 function activeCase(){if(demoItem?.cases)return demoItem.cases[selectedCustomCase];if(demoItem?.kind==='notation')return twistCases[selectedTwist];return caseFor(demoItem||slides[current]);}
 function isDemo(item){return !!item.step;}
 function demoHtml(){
  const icons={start:'M5 7h4v34H5zM10 24 27 7v34zm17 0L44 7v34z',prev:'M20 5 4 21l16 15v-9c14-2 22 6 22 17 5-15-2-29-22-30z',play:'M9 5v38l34-19z',next:'m28 5 16 16-16 15v-9C14 25 6 33 6 44 1 29 8 15 28 14z',end:'M39 7h4v34h-4zM38 24 21 7v34zm-17 0L4 7v34z'};
  const labels={start:'처음으로',prev:'이전 수',play:'자동 재생',next:'다음 수',end:'마지막으로'};
  return `<section class="demo"><div id="demo-cube" aria-label="드래그하여 큐브 시점 변경"></div><div class="demo-controls">${Object.entries(icons).map(([id,path])=>`<button id="demo-${id}" title="${labels[id]}" aria-label="${labels[id]}"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" d="${path}"/></svg></button>`).join('')}<span id="move-count" aria-live="polite"></span></div><div class="view-controls"><button id="view-reset">시점 초기화</button><span>마우스로 드래그해 둘러봅니다</span></div><label class="speed-control" for="rotation-speed">회전속도 <span>빠르게</span><input id="rotation-speed" type="range" min="200" max="600" step="25" value="${rotationMs}"><span>느리게</span><output id="rotation-value" for="rotation-speed">${rotationMs}ms</output></label><p id="move-caption" aria-live="polite"></p><span id="case-title" class="sr-only"></span></section>`;
 }
 function roadmapHtml(){return `<p class="target-legend">굵은 테두리: 이번 단계에서 맞출 부분 · 나머지 색: 앞서 맞춘 부분</p><div class="roadmap">${[0,1,2,3].map(group=>`<section class="phase phase-${group}"><div class="phase-heading"><b>${phaseCodes[group]}</b><span>${phaseNames[group]}</span></div><div class="phase-pair">${stepTitles.slice(group*stepsPerPhase,(group+1)*stepsPerPhase).map(({step,title})=>`<div class="milestone"><div class="milestone-title"><b>${step}</b><span>${title}</span></div><div class="milestone-cube" data-step="${step}"></div><small>${step>=2&&step<=4?'아래쪽에서 본 모습':'위쪽에서 본 모습'}</small></div>`).join('')}</div></section>`).join('')}</div>`;}
 function lessonHtml(item,printing){
  if(item.step>=3)return advancedHtml(item,caseFor(item),caseSelections.get(item.step)||0,printing,demoHtml());
  const c=caseFor(item),first=item.step===1;
  if(item.step===2)return `<div class="cross-lesson"><p class="lesson-goal">흰 엣지의 옆 색과 센터 색을 맞춘 뒤, 아래로 내려 흰 십자가를 만듭니다.</p><h2>1. 아래 두 층을 돌려 색 맞추기</h2><p>앞쪽 흰 엣지의 옆 색을 확인합니다.<br>윗층은 그대로 두고, 아래 두 층을 함께 돌려 같은 색 센터를 맞춥니다.</p><div class="cross-pair"><figure><div data-cross-state="0"></div><figcaption>시작 · 앞쪽 엣지의 초록색 확인</figcaption></figure><figure><div data-cross-state="1"></div><figcaption>정렬 · 엣지와 센터가 같은 초록색</figcaption></figure></div><h2>2. 앞면을 반 바퀴 돌려 내리기</h2><p>색이 맞으면 앞면을 반 바퀴 돌려 흰 엣지를 아래로 보냅니다.</p><div class="cross-pair"><figure><div data-cross-state="1"></div><figcaption>색을 맞춘 상태</figcaption></figure><figure><div data-cross-state="2" data-below></div><figcaption>흰 엣지를 아래로 내린 상태</figcaption></figure></div><h2>3. 다음 엣지에도 반복하기</h2><p>큐브 전체를 돌려 다음 흰 엣지가 앞에 오게 합니다.<br>색 맞추기 → 앞면 반 바퀴를 나머지 엣지에도 반복합니다.</p><div class="cross-complete"><div data-cube="goal"></div><p><b>완료 확인</b><br>아래에 흰 십자가가 만들어지고,<br>옆면 엣지 색이 각각 센터 색과 같으면 완성입니다.</p></div></div>`;

  if(first&&printing)return `<div class="daisy-print"><p class="lesson-goal">노란 센터 주변에 흰 꽃잎 4개를 모읍니다.</p><div class="print-daisy-goal"><div data-cube="goal"></div><p>목표: 노란 센터 + 흰 엣지 4개<br>올릴 자리에 꽃잎이 있으면 윗층을 돌려 빈자리를 만듭니다.</p></div><p class="daisy-search">먼저 2층에 흰색 엣지가 있는지 확인합니다. 흰-빨 엣지를 따라갑니다.</p>${daisyCases.map((example,i)=>`<section class="print-daisy-case${[3,4].includes(i)?' daisy-group-start':i===2?' daisy-additional':''}"><div data-daisy-case="${i}"></div><div><h2>${example.label}</h2><ol>${example.captions.slice(1).map(text=>`<li>${escapeHtml(text)}</li>`).join('')}</ol></div></section>`).join('')}</div>`;
  const instructions=first?c.captions.slice(1):[c.captions[1],c.captions[2],'나머지 흰 엣지도 옆 색을 확인하고, 같은 방법으로 아래로 보냅니다.'];
  return `<div class="lesson-content"><p class="lesson-goal">${first?'노란 센터 주변에 흰 꽃잎 4개를 모읍니다.':'옆 색을 센터에 맞추고, 반 바퀴 돌려 아래로 보냅니다.'}</p>${first&&!printing?`<label class="case-selector">흰 엣지의 위치<select id="case-picker">${daisyCases.map((example,i)=>`<option value="${i}" ${i===selectedCase?'selected':''}>${example.label}</option>`).join('')}</select></label>`:`<p class="case-subtitle">${c.label}</p>`}${printing?'<div class="print-comparison"><figure><div data-cube="start"></div><figcaption>시작 모습</figcaption></figure><figure><div data-cube="goal"></div><figcaption>완료 모습</figcaption></figure></div>':`${demoHtml()}`}<section class="instructions"><h2>동작 순서</h2><ol>${instructions.map(text=>`<li>${escapeHtml(text)}</li>`).join('')}</ol></section><div class="lesson-tip"><b>${first?'꽃잎을 지킵니다':'색을 맞춘 다음 내립니다'}</b><p>${first?'올릴 자리에 흰색이 있으면, 윗층을 돌려 빈자리부터 만듭니다.':'흰색만 십자가로 모이면 완성된 것이 아닙니다. 옆면 네 곳도 센터 색과 같아야 합니다.'}</p></div>${printing?'':`<div class="goal-preview"><div data-cube="goal"></div><p>${first?'완료: 노란 센터 + 흰 엣지 4개':'완료: 흰 십자가 + 옆면 4색 정렬'}</p></div>`}</div>`;
 }
 function makeArticle(item,index,printing=false){
  const article=document.createElement('article');article.className=`paper ${item.kind||'lesson'}-slide`;
  const heading=`${item.step?'['+item.step+'단계] ':''}${item.heading||item.title}`;
  article.innerHTML=`<header><div class="topline"><span>${item.step?`STEP ${String(item.step).padStart(2,'0')} / ${String(stepTitles.length).padStart(2,'0')}`:escapeHtml(title)}</span><span>${escapeHtml(label)}</span></div><h1 tabindex="-1">${escapeHtml(heading)}</h1></header><div class="page-content"></div><footer class="foot"><span>${escapeHtml(title)}</span><span>${String(index+1).padStart(2,'0')} / ${String(slides.length).padStart(2,'0')}</span></footer>`;
  const content=article.querySelector('.page-content');
  if(item.render){item.render(content,showSymbols,printing,i=>openSimulator(item.step,i));return article;}
  content.innerHTML=item.kind==='roadmap'?roadmapHtml():isDemo(item)?lessonHtml(item,true):noteHtml(item);
  if(item.step){
   const n=item.step,complete=n===1?'노란 센터 주변에 흰 엣지 4개를 모읍니다.':n===2?'아래에 흰 십자가를 만들고, 엣지의 옆 색을 센터와 맞춥니다.':advancedInfo[n].complete;
   const preview=document.createElement('section');preview.className='lesson-target';preview.setAttribute('aria-label','이번 단계의 목표 · 완료 모습');
   preview.innerHTML=`<figure><div data-step="${n}"></div><figcaption>완료 모습</figcaption></figure><div><b>이번 단계의 목표</b><p>${n===1?'노란 센터 주변에 흰 엣지 4개를 모읍니다.':complete}</p></div>`;
   article.querySelector('.lesson-goal').replaceWith(preview);
   article.querySelector('.print-daisy-goal')?.remove();
  }
  for(const holder of article.querySelectorAll('[data-step]')){const n=Number(holder.dataset.step),svg=lessonCube(milestone(n),{yaw:-Math.PI/6,pitch:n>=2&&n<=4?-.55:.55},null,showSymbols);
   const targets=cubeGeometry().filter(g=>{const p=g.position,k=p.filter(Boolean).length,face=g.id[0];return n===1?face==='U'&&k===2:n===2?p[1]===-1&&k===2:n===3?p[1]===-1&&k===3:n===4?p[1]===0&&k===2:n===5?face==='U'&&k===2:n===6?face==='U'&&k===3:n===7?p[1]===1&&k===3&&face!=='U':p[1]===1&&k===2&&face!=='U';}).map(g=>g.id);
   highlightStickers(svg,targets);
   holder.append(svg);
  }
  if(isDemo(item))for(const holder of article.querySelectorAll('[data-cube]')){const goal=holder.dataset.cube==='goal';holder.append(lessonCube(goal?(item.step===1?daisyGoal:crossGoal):caseFor(item).start,goal?{yaw:-Math.PI/6,pitch:item.step===1?.55:-.55}:caseFor(item).camera,null,showSymbols));}
  for(const holder of article.querySelectorAll('[data-daisy-case]')){const c=daisyCases[Number(holder.dataset.daisyCase)];holder.append(lessonCube(c.start,c.camera,null,showSymbols));}
  for(const holder of article.querySelectorAll('[data-cross-state]'))holder.append(lessonCube(applyTokens(crossCase.start,crossCase.tokens.slice(0,Number(holder.dataset.crossState))),holder.hasAttribute('data-below')?{yaw:-Math.PI/6,pitch:-.55}:crossCase.camera,null,showSymbols));
  fillNoteCubes(article,item,showSymbols);
  fillAdvanced(article,item,item.step>=3?caseFor(item):null,showSymbols);
  if(item.kind==='notation'){
   for(const holder of article.querySelectorAll('[data-notation],.note-formula')){
    const notation=holder.dataset.notation||holder.querySelector('code').textContent.replaceAll('′',"'"),strip=document.createElement('div');strip.className='notation-diagrams';
    for(const token of parseNotation(notation)){const box=document.createElement('span'),diagram=turnDiagram(token);box.append(diagram);const label=document.createElement('small');label.textContent=token.move+(token.turns===3?'′':token.turns===2?'2':'');box.append(label);strip.append(box);}holder.append(strip);if(holder.classList.contains('note-formula'))holder.querySelector('code').remove();
   }
   if(!printing)article.querySelectorAll('.note-formula').forEach((card,i)=>{const button=document.createElement('button');button.type='button';button.className='twist-play';button.textContent='▶ 시뮬레이터';button.setAttribute('aria-label',twistCases[i].label+' 시뮬레이터');button.onclick=()=>openSimulator(0,i);card.append(button);if(copyButton)card.append(copyButton(twistCases[i]));});
  }
  if(item.kind==='intro'){article.querySelectorAll('.note-terms section').forEach((section,i)=>{const colors=Object.fromEntries(cubeGeometry().map(sticker=>[sticker.id,sticker.position.filter(Boolean).length===i+1?solvedState()[sticker.id]:'#424242']));const holder=document.createElement('div');holder.className='term-cube';holder.append(lessonCube(colors,lessonCamera,null,showSymbols));section.prepend(holder);});}
  if(!printing){

   for(const holder of article.querySelectorAll('[data-daisy-case],[data-cube="start"],[data-advanced-state],[data-cross-state],.study-lesson [data-study-case]')){
    if(holder.closest('.study-setup'))continue;
    if(holder.dataset.crossState!==undefined&&holder.dataset.crossState!=='0')continue;
    const step=Number(holder.dataset.step||holder.dataset.advancedGoal||item.step);
    const caseIndex=holder.dataset.studyCase!==undefined?Number(holder.dataset.studyCase):holder.dataset.daisyCase!==undefined?Number(holder.dataset.daisyCase):step>=3?(caseSelections.get(step)||0):selectedCase;
    const c=step>=3?advancedCases[step][caseIndex]:step===1?daisyCases[caseIndex]:crossCase;
    if(holder.dataset.advancedState!==undefined&&Number(holder.dataset.advancedState)===c.tokens.length)continue;
    const at=holder.dataset.studyAt!==undefined?Number(holder.dataset.studyAt):holder.dataset.crossState!==undefined?Number(holder.dataset.crossState):holder.dataset.advancedState!==undefined?Number(holder.dataset.advancedState):holder.dataset.cube==='goal'||holder.hasAttribute('data-advanced-goal')||holder.hasAttribute('data-step')?c.tokens.length:0;
    const button=document.createElement('button');button.type='button';button.className='open-simulator';button.setAttribute('aria-label',`${step}단계 ${c.label} 시뮬레이터 보기`);button.title='시뮬레이터 보기';button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z" fill="currentColor"/></svg>';button.onclick=()=>openSimulator(step,caseIndex,at);holder.classList.add('simulator-image');holder.append(button);
    if(copyButton){
     const target=holder.hasAttribute('data-daisy-case')?holder.parentElement.querySelector('h2'):holder.closest('section')?.querySelector('h3')||holder.closest('.corner-recovery')?.querySelector('b')||holder;
     target.append(copyButton(c,holder));
    }
   }
   addCopyGroups?.(article);
  }
  return article;
 }
 function render(){
  stopPlayback();moveIndex=0;
  const showingContents=current===null;
  contents.hidden=!showingContents;slide.hidden=showingContents;
  if(showingContents){
   contentsLink.setAttribute('aria-current','page');
   slide.replaceChildren();
  }else{
   contentsLink.removeAttribute('aria-current');
   slide.replaceChildren(makeArticle(slides[current],current));
  }
  picker.disabled=showingContents;picker.value=showingContents?'':String(current);
  document.getElementById('counter').textContent=showingContents?'':`${String(current+1).padStart(2,'0')} / ${String(slides.length).padStart(2,'0')}`;
  document.getElementById('previous').disabled=showingContents||current===0;
  document.getElementById('next').disabled=showingContents||current===slides.length-1;
  document.getElementById('select-current').disabled=showingContents;
  }
 function openSimulator(step,caseIndex=0,at=0){
  stopPlayback();lastDemoUi='';demoItem=slides[current]?.cases?slides[current]:step===0?slides.find(s=>s.kind==='notation'):slides.find(s=>s.step===step);if(step===0)selectedTwist=caseIndex;
  if(demoItem.cases)selectedCustomCase=caseIndex;else if(step>=3)caseSelections.set(step,caseIndex);else if(step===1)selectedCase=caseIndex;
  const cases=demoItem.cases||(step===0?twistCases:step>=3?advancedCases[step]:step===1?daisyCases:[crossCase]),c=activeCase();
  moveIndex=Math.max(0,Math.min(at,c.tokens.length));camera={...c.camera};
  document.getElementById('simulator-title').textContent=step===0?'회전기호 · 트위스트':`[${step}단계] ${demoItem.title}`;
  document.getElementById('simulator-content').innerHTML=`<label class="case-selector">시연<select id="case-picker">${cases.map((example,i)=>`<option value="${i}" ${i===caseIndex?'selected':''}>${escapeHtml(example.label)}</option>`).join('')}</select></label>${demoHtml()}${demoItem.cases||c.step||step===0?`<div id="formula-resizer" role="separator" tabindex="0" aria-label="공식 영역 높이 조절" aria-orientation="horizontal" aria-controls="formula-scroll"><span></span><small>드래그하여 공식 영역 높이 조절</small></div><div id="formula-scroll" tabindex="0" aria-label="세부 공식">${simulatorFormula(c)}</div>`:''}`;
  fillAdvanced(document.getElementById('simulator-content'),demoItem,c,showSymbols);
  document.getElementById('case-picker').onchange=event=>openSimulator(step,Number(event.target.value));
  document.getElementById('demo-next').onclick=()=>moveDemo(1);document.getElementById('demo-prev').onclick=()=>moveDemo(-1);
  document.getElementById('demo-start').onclick=()=>seekDemo(0);document.getElementById('demo-end').onclick=()=>seekDemo(activeCase().tokens.length);
  document.getElementById('demo-play').onclick=togglePlayback;
  document.getElementById('rotation-speed').oninput=event=>{const next=Number(event.target.value);if(motion)motion.elapsed=motion.elapsed/rotationMs*next;rotationMs=next;document.getElementById('rotation-value').textContent=`${rotationMs}ms`;};
  document.getElementById('view-reset').onclick=()=>{camera={...activeCase().camera};drawDemo();};
  const surface=document.getElementById('demo-cube');let drag=null;
  surface.onpointerdown=event=>{if(event.button!==0)return;surface.setPointerCapture(event.pointerId);drag={x:event.clientX,y:event.clientY};surface.classList.add('dragging');};
  surface.onpointermove=event=>{if(!drag)return;camera.yaw+=(event.clientX-drag.x)*.008;camera.pitch+=(event.clientY-drag.y)*.008;drag={x:event.clientX,y:event.clientY};drawDemo();};
  surface.onpointerup=surface.onpointercancel=surface.onlostpointercapture=()=>{drag=null;surface.classList.remove('dragging');};
  const dialog=document.getElementById('simulator-dialog');if(!dialog.open)dialog.showModal();setupFormulaResize();drawDemo();
 }
 let formulaHeight=260;
 function fitFormulaHeight(value=formulaHeight){
  const pane=document.getElementById('formula-scroll');if(!pane)return;
  const content=document.getElementById('simulator-content'),demo=content.querySelector('.demo'),cube=document.getElementById('demo-cube'),grip=document.getElementById('formula-resizer');
  const fixed=demo.getBoundingClientRect().height-cube.getBoundingClientRect().height;
  const max=Math.max(80,content.clientHeight-content.querySelector('.case-selector').getBoundingClientRect().height-grip.offsetHeight-fixed-80-16);
  const height=Math.max(80,Math.min(value,max));pane.style.flexBasis=height+'px';
  grip.setAttribute('aria-valuemin','80');grip.setAttribute('aria-valuemax',Math.round(max));grip.setAttribute('aria-valuenow',Math.round(height));grip.setAttribute('aria-valuetext',`공식 영역 높이 ${Math.round(height)}픽셀`);
 }
 function setupFormulaResize(){
  const pane=document.getElementById('formula-scroll'),dialog=document.getElementById('simulator-dialog');dialog.classList.toggle('has-formula',!!pane);dialog.scrollTop=0;if(!pane)return;
  fitFormulaHeight();const grip=document.getElementById('formula-resizer');let drag=null;
  grip.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();grip.setPointerCapture(e.pointerId);drag={y:e.clientY,height:pane.getBoundingClientRect().height};};
  grip.onpointermove=e=>{if(!drag)return;fitFormulaHeight(drag.height+drag.y-e.clientY);formulaHeight=pane.getBoundingClientRect().height;};
  grip.onpointerup=grip.onpointercancel=grip.onlostpointercapture=()=>{drag=null;};
  grip.onkeydown=e=>{if(!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return;e.preventDefault();const value=e.key==='Home'?80:e.key==='End'?Number(grip.getAttribute('aria-valuemax')):pane.getBoundingClientRect().height+(e.key==='ArrowUp'?20:-20);fitFormulaHeight(value);formulaHeight=pane.getBoundingClientRect().height;};
 }
 addEventListener('resize',()=>fitFormulaHeight());
 const simulatorDialog=document.getElementById('simulator-dialog');
 document.getElementById('close-simulator').onclick=()=>simulatorDialog.close();
 simulatorDialog.addEventListener('close',()=>{stopPlayback();demoItem=null;document.getElementById('simulator-content').replaceChildren();render();});
 simulatorDialog.addEventListener('cancel',stopPlayback);
 document.getElementById('face-symbols').onchange=event=>{showSymbols=event.target.checked;render();if(simulatorDialog.open)drawDemo();extraPlayer?.redraw();};

 const demoColorCache=new WeakMap();
 let lastDemoUi='';
 function drawDemo(animation=null){
  const c=activeCase(),done=moveIndex===c.tokens.length;
  if(motion){const p=Math.min(1,motion.elapsed/rotationMs);animation={token:motion.token,fraction:p*p*(3-2*p)};}
  let colors=demoColorCache.get(c);if(!colors){colors=new Map();demoColorCache.set(c,colors);}if(!colors.has(moveIndex))colors.set(moveIndex,c.step?advancedColors(c,moveIndex):applyTokens(c.start,c.tokens.slice(0,moveIndex),c.size));
  const surface=document.getElementById('demo-cube'),existing=surface.firstElementChild;
  const svg=coloredCube(colors.get(moveIndex),camera,animation,showSymbols,existing,c.size);if(!existing)surface.append(svg);
  if(c.camera?.showBackFace)drawBackFace(surface,colors.get(moveIndex),c.size,animation,showSymbols);
  const uiKey=`${c.label}/${moveIndex}/${!!motion}/${playing}`;if(uiKey===lastDemoUi)return;lastDemoUi=uiKey;
  document.getElementById('case-title').textContent=done?(demoItem.kind==='notation'?'한 묶음 완료!':'완성!'):c.label;
  document.querySelectorAll('#simulator-dialog [data-move-index]').forEach(e=>e.classList.toggle('active',Number(e.dataset.moveIndex)===moveIndex));
  let enteredGroup=null;
  document.querySelectorAll('#simulator-dialog .sim-formula-group').forEach(e=>{const active=moveIndex>=Number(e.dataset.groupStart)&&moveIndex<Number(e.dataset.groupEnd);if(active&&!e.classList.contains('active'))enteredGroup=e;e.classList.toggle('active',active);});
  if(enteredGroup){const pane=document.getElementById('formula-scroll'),bounds=enteredGroup.getBoundingClientRect(),viewport=pane.getBoundingClientRect();if(bounds.top<viewport.top||bounds.bottom>viewport.bottom)pane.scrollTop+=bounds.top-viewport.top-4;}
  document.getElementById('move-caption').textContent=demoItem.cases?(done?c.complete:c.label+' / '+(moveIndex+1)+'번째 동작'):c.step?(done?c.complete:c.pauses.includes(moveIndex)?'잠시 관찰합니다. 다음 동작으로 다시 잡기를 진행합니다.':c.captions[moveIndex+1]):done?(demoItem.kind==='notation'?'네 동작을 모두 실행했습니다.':demoItem.step===1?'완성! 노란 센터 주변에 흰 꽃잎 4개가 모였습니다.':'완성! 아래쪽 흰 십자가와 옆면의 센터 색을 확인합니다.'):c.captions[moveIndex+1];
  document.getElementById('move-count').textContent=`${moveIndex} / ${c.tokens.length}`;
  document.getElementById('demo-prev').disabled=!!motion||moveIndex===0;document.getElementById('demo-next').disabled=!!motion||done;
  const play=document.getElementById('demo-play');play.setAttribute('aria-label',playing?'일시정지':'자동 재생');play.title=playing?'일시정지':'자동 재생';play.setAttribute('aria-pressed',String(playing));
  play.querySelector('path').setAttribute('d',playing?'M9 6h11v36H9zm19 0h11v36H28z':'M9 5v38l34-19z');
 }
 function stopPlayback(){cancelAnimationFrame(frame);motion=null;playing=false;}
 function seekDemo(index){stopPlayback();moveIndex=index;drawDemo();}
 function togglePlayback(){
  if(playing){playing=false;cancelAnimationFrame(frame);if(motion)motion.lastTime=null;drawDemo();return;}
  playing=true;if(moveIndex===activeCase().tokens.length&&!motion)moveIndex=0;
  if(motion){motion.lastTime=null;frame=requestAnimationFrame(tickDemo);}else startTurn(1);drawDemo();
 }
 function startTurn(direction){
  const c=activeCase();motion={token:direction===1?c.tokens[moveIndex]:invertTokens([c.tokens[moveIndex-1]])[0],direction,elapsed:0,lastTime:null};
  frame=requestAnimationFrame(tickDemo);
 }
 function tickDemo(time){
  if(!motion)return;if(motion.lastTime!==null)motion.elapsed+=time-motion.lastTime;motion.lastTime=time;
  if(motion.elapsed>=rotationMs){const remainder=motion.elapsed-rotationMs;moveIndex+=motion.direction;motion=null;if(playing&&moveIndex<activeCase().tokens.length&&!activeCase().pauses?.includes(moveIndex)){startTurn(1);motion.elapsed=remainder;motion.lastTime=time;}else playing=false;}
  else frame=requestAnimationFrame(tickDemo);
  drawDemo();
 }
 function moveDemo(direction){
  if(motion)return;const c=activeCase();if(moveIndex+direction<0||moveIndex+direction>c.tokens.length)return;playing=false;startTurn(direction);drawDemo();
 }
 function navigate(index){
  if(index===current)return;
  if(simulatorDialog.open)simulatorDialog.close();
  extraPlayer?.close();
  const viewChanged=(current===null)!==(index===null);
  scrollPositions.set(current,scrollY);current=index;render();resize();
  window.scrollTo(0,scrollPositions.get(current)||0);
  if(viewChanged)(current===null?contents:slide).querySelector('h1').focus({preventScroll:true});
 }
 function goToPage(index){
  if(index<0||index>=slides.length||index===current)return;
  history.replaceState(null,'',`#${slides[index].pageNumber??index+1}`);navigate(index);
 }
 function resize(){document.documentElement.style.setProperty('--toolbar-height',document.getElementById('controls').offsetHeight+'px');document.documentElement.style.setProperty('--page-scale',Math.min(1.4,(document.querySelector('main').clientWidth-24)/(210*96/25.4)));}
 function fullscreen(){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();}
 function contentsHtml(){
  const link=({item,index})=>`<a href="#${slides[index].pageNumber??index+1}">${escapeHtml(menuName(item))}</a>`;
  const phaseFor=({item})=>item.step?Math.floor((item.step-1)/stepsPerPhase):null;
  if(!showPhaseHeadings)return contentsPages.map(page=>`<li${page.item.step?` class="phase-${phaseFor(page)}"`:''}>${link(page)}</li>`).join('');
  const notes=contentsPages.filter(({item})=>!item.step).map(page=>`<li>${link(page)}</li>`).join('');
  const phases=phaseCodes.map((code,phase)=>{
   const pages=contentsPages.filter(page=>phaseFor(page)===phase);
   return pages.length?`<section class="contents-phase phase-${phase}"><h2>${code}</h2><ol class="contents-card" role="list">${pages.map(page=>`<li>${link(page)}</li>`).join('')}</ol></section>`:'';
  }).join('');
  return `<ol class="contents-card" role="list">${notes}</ol>`+phases;
 }
 function updateMenus(){
  document.getElementById('contents-pages').innerHTML=contentsHtml();
  picker.innerHTML='<option value="" hidden disabled>페이지 선택</option>'+slides.map((s,i)=>`<option value="${i}">${escapeHtml(menuName(s)+(s.subtitle?' / '+s.subtitle:''))}</option>`).join('');
 }
 updateMenus();
 picker.onchange=()=>goToPage(Number(picker.value));
 document.getElementById('previous').onclick=()=>goToPage(current-1);document.getElementById('next').onclick=()=>goToPage(current+1);document.getElementById('fullscreen').onclick=fullscreen;
 for(const input of document.querySelectorAll('.lesson-panel input[data-hide]')){
  input.onchange=()=>document.body.classList.toggle(input.dataset.hide,!input.checked);
  input.onchange();
 }
 document.getElementById('shortcuts').onclick=()=>document.getElementById('shortcut-dialog').showModal();
 document.querySelectorAll('[data-close]').forEach(button=>button.onclick=()=>document.getElementById(button.dataset.close).close());
 function printOptions(){
  document.getElementById('print-options').innerHTML=[0,...stepTitles.map(s=>s.step)].map(step=>`<fieldset><legend>${step?`${step}단계`:'기본 설명'} <button data-group="${step}">묶음 선택</button></legend>${slides.map((s,i)=>(s.step||0)===step?`<label><input type="checkbox" data-print-index="${i}" ${printSelection.has(i)?'checked':''}>${String(i+1).padStart(2,'0')}. ${escapeHtml(pageName(s))}</label>`:'').join('')}</fieldset>`).join('');
  document.querySelectorAll('[data-print-index]').forEach(input=>input.onchange=()=>{input.checked?printSelection.add(Number(input.dataset.printIndex)):printSelection.delete(Number(input.dataset.printIndex));updatePrintCount();});
  document.querySelectorAll('[data-group]').forEach(button=>button.onclick=()=>{const indexes=slides.map((s,i)=>(s.step||0)===Number(button.dataset.group)?i:-1).filter(i=>i>=0),all=indexes.every(i=>printSelection.has(i));indexes.forEach(i=>all?printSelection.delete(i):printSelection.add(i));printOptions();});updatePrintCount();
 }
 function updatePrintCount(){document.getElementById('print-count').textContent=`${printSelection.size}페이지 선택 · A4 ${printSelection.size}장`;document.getElementById('start-print').disabled=printSelection.size===0;}
 function preparePrint(){document.getElementById('print-root').replaceChildren(...slides.flatMap((item,i)=>printSelection.has(i)?[makeArticle(item,i,true)]:[]));}
 document.getElementById('print-settings').onclick=()=>{printOptions();document.getElementById('print-dialog').showModal();};
 document.getElementById('select-all').onclick=()=>{slides.forEach((_,i)=>printSelection.add(i));printOptions();};
 document.getElementById('select-current').onclick=()=>{if(current===null)return;printSelection.clear();printSelection.add(current);printOptions();};
 document.getElementById('select-none').onclick=()=>{printSelection.clear();printOptions();};
 document.getElementById('start-print').onclick=async()=>{preparePrint();await document.fonts.ready;document.getElementById('print-dialog').close();window.print();};
 addEventListener('beforeprint',preparePrint);
 addEventListener('keydown',event=>{
  if(simulatorDialog.open&&event.key===' '&&!['BUTTON','SELECT','INPUT'].includes(event.target.tagName)){event.preventDefault();moveDemo(1);return;}
  if(document.querySelector('dialog[open]')||event.ctrlKey||event.metaKey||event.altKey)return;
  if(['SELECT','INPUT','TEXTAREA'].includes(event.target.tagName))return;
  if(['BUTTON','A'].includes(event.target.tagName)&&[' ','Enter'].includes(event.key))return;
  if(current!==null&&['ArrowRight','ArrowLeft',' '].includes(event.key)){event.preventDefault();goToPage(current+(event.key==='ArrowLeft'?-1:1));}
  if(event.key.toLowerCase()==='g')document.body.classList.toggle('hide-controls');if(event.key.toLowerCase()==='f')fullscreen();
  if(event.key.toLowerCase()==='h'||event.key==='?')document.getElementById('shortcut-dialog').showModal();
 });
 addEventListener('hashchange',()=>navigate(readHash()));addEventListener('resize',resize);render();resize();
 return function changeSlides(nextSlides){
  slides=nextSlides;
  contentsPages=getContents();
  scrollPositions.clear();
  printSelection.clear();
  slides.forEach((_,i)=>printSelection.add(i));
  current=readHash();
  updateMenus();render();resize();window.scrollTo(0,0);
 };
}
