import {identityState,applyTokens,parseNotation,invertTokens,FACE_COLORS,geometry} from './vendor/cube/cube-engine.js';
import {renderSvg} from './vendor/cube/cube-svg.js';
import {slides,STEPS} from './slides.js';
import {cube3d,llSvg,netSvg,colorsOf} from './renderer.js';
import cases from './cases.json' with {type:'json'};

const $=id=>document.getElementById(id);
const baseDown=applyTokens(identityState(),parseNotation('x2'));
const colorNames={U:'흰색',D:'노란색',F:'초록색',B:'파란색',R:'빨간색',L:'주황색'};
let slideIndex=0,activeCase=null,tokens=[],turnIndex=0,playing=false,animation=null,animationFrame=0,frameStarted=0,pausedElapsed=0;
let state=baseDown,initialState=baseDown,camera={yaw:-Math.PI/4,pitch:Math.PI/6},showNet=false,revealed=3;
let caseList=[],pointer=null,animationPaused=false;
function resize() {document.documentElement.style.setProperty('--scale',Math.min(innerWidth/1920,innerHeight/1080));}
function stop(){playing=false;cancelAnimationFrame(animationFrame);animation=null;animationPaused=false;pausedElapsed=0;state=applyTokens(initialState,tokens.slice(0,turnIndex));}
function caseOptions(slide) {return cases.filter(c=>slide.cases?.includes(c.id) || slide.caseStage===c.stage);}
function showSlide(index) {
  stop();slideIndex=Math.max(0,Math.min(slides.length-1,index));showNet=slides[slideIndex].type==='complete';revealed=slides[slideIndex].cases||slides[slideIndex].caseStage?3:1;
  const slide=slides[slideIndex];
  $('stage').className=slide.type==='cover'?'cover':'';
  if(document.body.dataset.hideControls==='true')$('stage').classList.add('controls-hidden');
  $('title').innerText=slide.title;$('subtitle').innerText=slide.subtitle;
  $('eyebrow').textContent=slide.stage?`STEP ${String(slide.stage).padStart(2,'0')} / 07`:'3×3 CUBE · BEGINNER';
  $('page-number').textContent=`${String(slideIndex+1).padStart(2,'0')} / 14`;
  $('slide-counter').textContent=`${slideIndex+1} / 14`;
  $('progress-fill').style.width=`${(slideIndex+1)/14*100}%`;
  $('steps').replaceChildren(...STEPS.map((s,i)=>{const e=document.createElement('span');e.innerHTML=`<b>${i+1}</b>${s}`;e.className=i+1===slide.stage?'active':'';return e;}));
  $('explanation').replaceChildren(...slide.notes.map(([heading,text],i)=>{
    const e=document.createElement('section');e.className='note'+(i<revealed?' revealed':'')+(text.length>42?' small':'');
    const h=document.createElement('h2');h.textContent=heading;const p=document.createElement('p');p.innerText=text;e.append(h,p);return e;
  }));
  caseList=caseOptions(slide);$('case-toolbar').hidden=!caseList.length;
  $('case-select').replaceChildren(...caseList.map(c=>{const e=document.createElement('option');e.value=c.id;e.textContent=c.label;return e;}));
  selectCase(caseList[0]?.id);
  $('prev-slide').disabled=slideIndex===0;$('next-slide').disabled=slideIndex===13;
  history.replaceState(null,'','#'+(slideIndex+1));
}
function selectCase(id) {
  stop();activeCase=cases.find(c=>c.id===id)||null;turnIndex=0;camera={yaw:-Math.PI/4,pitch:Math.PI/6};
  initialState=activeCase?applyTokens(activeCase.base==='white-up'?identityState():baseDown,parseNotation(activeCase.setup)):baseDown;
  state=initialState;tokens=parseNotation(activeCase?.algorithm||'');render();
}
function targetHighlights() {
  if(!activeCase)return [];
  if(activeCase.stage===2)return geometry.filter(g=>g.position.join(',')==='1,-1,1').map(g=>baseDown[g.id]);
  if(activeCase.stage===3) {
    const position=activeCase.id==='middle-left'?'-1,0,1':'1,0,1';
    return geometry.filter(g=>g.position.join(',')===position).map(g=>(activeCase.ejection?initialState:baseDown)[g.id]);
  }return [];
}
function renderCubes() {
  const container=$('cube-area'),slide=slides[slideIndex],highlights=targetHighlights();
  if(slide.type==='roadmap'){
    const list=document.createElement('div');list.className='roadmap';
    const groups=['첫째 층','첫째 층','둘째 층','마지막 층','마지막 층','마지막 층','마지막 층'];
    list.innerHTML=STEPS.map((s,i)=>`<div class="roadmap-row"><b>0${i+1}</b>${s}<span>${groups[i]}</span></div>`).join('');container.replaceChildren(list);return;
  }
  if(slide.type==='cross' && turnIndex===tokens.length && !animation){
    const compare=document.createElement('div');compare.className='compare';
    for(const [s,label,good] of [[identityState(),'옆면도 정렬 · 완료',true],[applyTokens(identityState(),parseNotation('U')),'흰색만 모임 · 미완료',false]]) {
      const fig=document.createElement('figure'),caption=document.createElement('figcaption');caption.className=good?'good':'';caption.textContent=label;fig.append(renderSvg('3d',colorsOf(s)),caption);compare.append(fig);
    }container.replaceChildren(compare);return;
  }
  if(showNet){container.replaceChildren(netSvg(state));return;}
  if(slide.type==='pieces'){
    const pieceGroups=[['센터 · 1색',[baseDown.F4]],['엣지 · 2색',[baseDown.U7,baseDown.F1]],['코너 · 3색',[baseDown.U8,baseDown.F2,baseDown.R0]]];
    const selected=Math.min(revealed-1,2);
    container.replaceChildren(cube3d(state,camera,animation,pieceGroups[selected][1]));
    pieceGroups.forEach(([text],i)=>{const e=document.createElement('div');e.className='piece-label';e.style.right='14px';e.style.top=(62+i*112)+'px';e.style.opacity=i===selected?'1':'.4';e.textContent=text;container.append(e);});return;
  }
  container.replaceChildren(cube3d(state,camera,animation,highlights));
  if(slide.type!=='cover'){
    container.append(llSvg(state,highlights));const label=document.createElement('span');label.className='view-label';label.textContent=animation?'윗면 · 회전 후 갱신':'윗면 · 앞 F는 아래';container.append(label);
  }
}
function render() {
  renderCubes();
  $('orientation').replaceChildren(...['U','F','R'].map(face=>{const span=document.createElement('span');const origin=state[face+'4'][0];const dot=document.createElement('i');dot.style.background=FACE_COLORS[origin];span.append(dot,`${face} ${colorNames[origin]}`);return span;}));
  if(activeCase?.id==='flip' && turnIndex===1){const e=document.createElement('em');e.textContent='아래 D · 흰색';$('orientation').append(e);}
  $('view').textContent=showNet?'3D · 윗면 보기':'여섯 면 보기';
  const groups=activeCase?.groups||[];let offset=0,groupIndex=0;
  for(let i=0;i<groups.length;i++){const len=parseNotation(groups[i]).length;if(turnIndex<offset+len || i===groups.length-1){groupIndex=i;break;}offset+=len;}
  const currentGroup=groups[groupIndex],groupTokens=currentGroup?parseNotation(currentGroup):[];
  const groupName=groupTokens.every(t=>t.move==='U')?'U 정렬':activeCase?.stage===5?'소몰이':activeCase?.stage===6?'코너 위치 공식':activeCase?.stage===7?'엣지 위치 공식':'회전';
  $('formula-heading').textContent=activeCase?`${groupName} · ${groupIndex+1} / ${groups.length} 묶음 · ${turnIndex} / ${tokens.length} 수${animation?' · 회전 중':playing?' · 재생 중':''}`:'';
  $('formula').replaceChildren(...groupTokens.map((t,i)=>{const e=document.createElement('span');e.textContent=t.move+(t.turns===3?'′':t.turns===2?'2':'');e.className=offset+i<turnIndex?'done':offset+i===turnIndex?'current':'';return e;}));
  if(!activeCase){const e=document.createElement('span');e.className='text';e.textContent=slides[slideIndex].type==='complete'?'아래 두 층 보존 → 노란 면 → 조각 위치':slides[slideIndex].type==='pieces'?'같은 조각의 스티커는 항상 함께 움직입니다.':'';$('formula').append(e);}
  $('lesson-status').textContent=activeCase?(turnIndex===tokens.length?`완료 확인 · ${activeCase.expected}`:activeCase.instruction):'← → 슬라이드 이동 · Space 설명 펼치기 · F 전체 화면 · G 조작 숨김/표시';
  $('play').textContent=playing?'정지':'재생';$('play').classList.toggle('active',playing);
  $('play').disabled=!tokens.length;$('reset').disabled=!tokens.length;
  $('prev-turn').disabled=!tokens.length||turnIndex===0||!!animation;
  $('next-turn').disabled=!tokens.length||turnIndex===tokens.length||!!animation;
  $('speed').disabled=!!animation;
}
function animateStep(direction) {
  if(animation)return;
  if(direction>0 && turnIndex===tokens.length){playing=false;render();return;}
  if(direction<0 && turnIndex===0)return;
  const token=direction>0?tokens[turnIndex]:invertTokens([tokens[turnIndex-1]])[0];
  animation={token,direction,fraction:0,duration:Number($('speed').value)};animationPaused=false;pausedElapsed=0;frameStarted=performance.now();
  animationFrame=requestAnimationFrame(tick);render();
}
function tick(now) {
  if(!animation)return;
  const t=Math.min(1,(now-frameStarted+pausedElapsed)/animation.duration);animation.fraction=t*t*(3-2*t);renderCubes();
  if(t<1){animationFrame=requestAnimationFrame(tick);return;}
  state=applyTokens(state,[animation.token]);turnIndex+=animation.direction;animation=null;pausedElapsed=0;
  if(turnIndex===tokens.length)playing=false;
  render();if(playing)animateStep(1);
}
function playPause() {
  if(!tokens.length)return;
  if(playing){playing=false;if(animation){pausedElapsed+=performance.now()-frameStarted;cancelAnimationFrame(animationFrame);animationPaused=true;}render();return;}
  if(turnIndex===tokens.length){stop();turnIndex=0;state=initialState;}
  playing=true;
  if(animation){if(animationPaused){frameStarted=performance.now();animationPaused=false;animationFrame=requestAnimationFrame(tick);}render();}
  else animateStep(1);
}
function manual(direction) {if(animation)return;playing=false;animateStep(direction);}
function reset(){stop();turnIndex=0;state=initialState;render();}
function toggleControls(){const hidden=!$('stage').classList.contains('controls-hidden');$('stage').classList.toggle('controls-hidden',hidden);document.body.dataset.hideControls=String(hidden);}
async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{$('lesson-status').textContent='브라우저 전체 화면 키 F11을 사용하세요.';}}
$('prev-slide').onclick=()=>showSlide(slideIndex-1);$('next-slide').onclick=()=>showSlide(slideIndex+1);
$('case-select').onchange=()=>selectCase($('case-select').value);
$('prev-turn').onclick=()=>manual(-1);$('next-turn').onclick=()=>manual(1);$('play').onclick=playPause;$('reset').onclick=reset;
$('view').onclick=()=>{showNet=!showNet;render();};$('hide-controls').onclick=toggleControls;$('fullscreen').onclick=fullscreen;
$('camera').onclick=()=>{camera={yaw:-Math.PI/4,pitch:Math.PI/6};renderCubes();};
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,select,textarea,[contenteditable="true"]'))return;
  const key=e.key.toLowerCase();
  if(!['arrowleft','arrowright',' ','p','r','f','g'].includes(key))return;
  e.preventDefault();if(e.repeat)return;
  if(key==='arrowleft')showSlide(slideIndex-1);if(key==='arrowright')showSlide(slideIndex+1);
  if(key===' '){if(tokens.length)manual(1);else{revealed=Math.min(revealed+1,slides[slideIndex].notes.length);[...$('explanation').children].forEach((el,i)=>el.classList.toggle('revealed',i<revealed));renderCubes();}}
  if(key==='p')playPause();if(key==='r')reset();if(key==='f')fullscreen();if(key==='g')toggleControls();
});
$('cube-area').onpointerdown=e=>{if(showNet||['roadmap','cross'].includes(slides[slideIndex].type))return;pointer=[e.clientX,e.clientY];$('cube-area').setPointerCapture(e.pointerId);};
$('cube-area').onpointermove=e=>{if(!pointer)return;camera.yaw+=(e.clientX-pointer[0])*.007;camera.pitch=Math.max(-1.3,Math.min(1.3,camera.pitch+(e.clientY-pointer[1])*.007));pointer=[e.clientX,e.clientY];renderCubes();};
$('cube-area').onpointerup=$('cube-area').onpointercancel=()=>{pointer=null;};
window.addEventListener('resize',resize);
window.addEventListener('hashchange',()=>{const n=Math.max(0,Math.min(13,(Number(location.hash.slice(1))||1)-1));if(n!==slideIndex)showSlide(n);});
document.addEventListener('visibilitychange',()=>{if(document.hidden && playing)playPause();});
window.lesson={get snapshot(){return {slide:slideIndex+1,caseId:activeCase?.id,turn:turnIndex,total:tokens.length,state:{...state},initialState:{...initialState},playing,animating:!!animation,paused:animationPaused,showNet};}};
async function init(){
  resize();
  try{
    const loaded=await document.fonts.load('500 40px Pretendard','큐브 초급해법');
    if(!loaded.length)throw Error('font unavailable');
    await document.fonts.ready;$('loading').hidden=true;$('stage').hidden=false;
    showSlide(Math.max(0,Math.min(13,(Number(location.hash.slice(1))||1)-1)));
  }catch(e){$('loading').textContent='프리텐다드를 불러오지 못했습니다. assets/fonts 파일을 확인한 뒤 새로고침하세요.';console.error(e);}
}
init();
