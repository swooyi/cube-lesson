import {renderSvg} from '../../vendor/cube/cube-svg.js';
import {applyTokens,cubeGeometry} from '../../vendor/cube/cube-engine.js';
import {coloredCube,renderTurnDiagram,moveText,notationHtml} from '../shared/renderer.js';

import {ocllTokens,setupHtml,algorithmHtml,algorithmDiagrams,fillAlgorithmDiagrams,copyButton,addGroupCopy} from '../shared/algorithm.js';
const prepareCases=input=>input.cases.map(source=>{
 const tokens=ocllTokens(source.algorithm),start=applyTokens(source.image.base,ocllTokens(source.setup));
 return {...source,tokens,start,states:Array.from({length:tokens.length+1},(_,i)=>applyTokens(start,tokens.slice(0,i)))};
});
export const ocllCases=prepareCases(ocllInput);
export const cornerCases=prepareCases(cornerInput);
const caseHints={L:'윗면에 노란 코너 두 개가 대각선으로 있습니다.',T:'윗면의 왼쪽 코너 두 개가 노란색입니다.',H:'윗면에 노란 코너가 없습니다. 옆면의 노란색 배치를 확인합니다.',Pi:'H와 윗면이 같습니다. 옆면의 노란 코너 방향으로 구분합니다.',Sune:'윗면의 앞·왼쪽 코너 하나가 노란색입니다.',AntiSune:'윗면의 뒤·왼쪽 코너 하나가 노란색입니다.',U:'윗면의 뒤쪽 코너 두 개가 노란색입니다.'};
const caseCard=(name,cases=ocllCases)=>{
 const c=cases.find(c=>c.name===name);
 return `<section class="ocll-card" data-ocll-case="${name}"><h3>${name}</h3><div class="ocll-views"><figure><div data-ocll-image="${name}"></div><figcaption>${c.hint?'윗면 / 아래쪽이 앞면':'윗면 · 아래쪽이 앞면'}</figcaption></figure><figure class="ocll-launch"><div data-ocll-cube="${name}"></div><button type="button" class="open-ocll" data-ocll-open="${name}" aria-label="${name} 시뮬레이터">▶</button><figcaption>시작 모습</figcaption></figure></div><p class="ocll-recognition">${c.hint||caseHints[name]}</p>${setupHtml(c.setup)}<p class="ocll-alg">${algorithmHtml(c.algorithm)}</p><div class="ocll-turn-groups">${algorithmDiagrams(c.algorithm)}</div>${cases===ocllCases&&name==='H'?'<p class="ocll-repeat-note">×3은 R U R′ U′ 묶음을 세 번 반복합니다.</p>':''}</section>`;
};
export function ocllHtml(page){
 const first=page===0;
 const pairs=first?[['L · T',['L','T']],['H · Pi',['H','Pi']]]:[['Sune · AntiSune',['Sune','AntiSune']],['U',['U']]];
 return `<div class="ocll-lesson">${first?`<section class="ocll-goal"><figure><div data-ocll-goal></div><figcaption>완료 모습</figcaption></figure><div><b>노란 십자가에서 노란 면으로</b><p>5단계에서 노란 십자가를 만든 후 진행합니다. 그림과 같은 방향으로 잡고 해당 공식을 한 번 실행하여 노란 면을 완성합니다.</p></div></section>`:''}${pairs.map(([title,names])=>`<section class="ocll-group"><h2>${title}</h2>${title==='L · T'?'<p class="ocll-pair-note">서로 비슷한 두 모양을 비교하며 학습합니다.</p>':''}<div class="ocll-grid${names.length===1?' single':''}">${names.map(name=>caseCard(name)).join('')}</div></section>`).join('')}<p class="ocll-complete"><b>완료 확인</b> · 윗면 9칸이 모두 노란색이고 아래 두 층이 유지되면 완료입니다. 옆면 윗줄의 위치는 PLL에서 맞춥니다.</p></div>`;
}
export function cornerHtml(){
 return `<div class="ocll-lesson corner-lesson"><section class="ocll-goal"><figure><div data-ocll-goal></div><figcaption>완료 모습</figcaption></figure><div><b>옆면 윗줄의 양쪽 끝을 비교합니다</b><p>노란 면을 위로 두고 네 옆면을 살펴봅니다. 한 면의 윗줄 양 끝이 같은 색이면 한 쌍입니다. 가운데 엣지의 색은 무시합니다.</p><p>네 면 모두 쌍이 있으면 공식 없이 윗층만 돌려 센터 색에 맞춥니다.</p></div></section>${cornerCases.map(c=>caseCard(c.name,cornerCases)).join('')}<p class="ocll-complete"><b>완료 확인</b> 윗층을 돌려 네 옆면의 코너 색을 각 면의 센터 색에 맞춥니다. 남은 엣지는 8단계에서 맞춥니다.</p></div>`;
}
const edgeOptions={
 Ua:[['트위스트',"(R U R' U') (L' U' L U) (U R U' R') (U' L' U L)"],['RURU']],
 Ub:[['트위스트',"(L' U' L U) (R U R' U') (U' L' U L) (U R U' R')"],['RURU']],
 H:[['U′'],['U']],
 Z:[['U′'],['U']]
};
const edgeSelection={Ua:0,Ub:0,H:0,Z:0};
export function edgeCases(input,selection){
 const base=Object.fromEntries(cubeGeometry().map(({id})=>[id,input.palette[id[0]]]));
 const hints={
  Ua:'맞은 면을 앞으로 두면 오른쪽 엣지가 뒷면 색입니다.',
  Ub:'맞은 면을 앞으로 두면 오른쪽 엣지가 왼쪽 면 색입니다.',
  H:'마주 보는 엣지끼리 자리를 바꿉니다.',
  Z:!selection.Z?'앞과 왼쪽, 뒤와 오른쪽 엣지를 맞바꿉니다.':'앞과 오른쪽, 뒤와 왼쪽 엣지를 맞바꿉니다.'
 };
 return prepareCases({cases:Object.keys(edgeOptions).map(name=>{
  const source=input[name].uPrime&&!selection[name]?input[name].uPrime:input[name];
  // The PLL Z setup starts with the corners offset by U2. Step 7 leaves them aligned.
  const align=name==='Z'?' U2':'';
  const algorithm=(edgeOptions[name][selection[name]][1]||source.algorithm)+align;
  return {name,algorithm,setup:source.setup+align,hint:hints[name],image:{base},camera:{yaw:-Math.PI/6,pitch:.52},complete:'여섯 면이 모두 완성되었습니다.'};
 })});
}
export function renderEdges(root,symbols,printing){
 const cases=edgeCases(epllInput,edgeSelection);
 for(const c of cases)c.svg=renderSvg('ll',c.start).outerHTML;
 root.innerHTML=`<div class="ocll-lesson epll-lesson"><section class="ocll-goal"><figure><div data-ocll-goal></div><figcaption>완료 모습</figcaption></figure><div><b>윗층 엣지 위치 맞추기</b><p>노란 면을 위로 두고 코너를 센터 색에 맞춥니다. 옆면 중 한 면만 완성되면 Ua 또는 Ub를, 완성된 면이 없으면 H 또는 Z를 사용합니다.</p></div></section>${[['Ua','Ub'],['H','Z']].map(pair=>`<section class="ocll-group"><h2>${pair.join(', ')}</h2><div class="ocll-grid">${pair.map(name=>caseCard(name,cases)).join('')}</div></section>`).join('')}<p class="ocll-complete"><b>완료 확인</b> 여섯 면이 각각 한 가지 색인지 확인합니다.</p></div>`;
 fillOcll(root,symbols,!printing,cases);
 if(printing)return;
 for(const {name} of cases){
  const heading=root.querySelector(`[data-ocll-case="${name}"] h3`);
  const picker=document.createElement('select');
  picker.setAttribute('aria-label',name+'펌 공식 선택');
  for(const [label] of edgeOptions[name])picker.add(new Option(label+' 공식',label));
  picker.selectedIndex=edgeSelection[name];
  picker.onchange=()=>{
   edgeSelection[name]=picker.selectedIndex;
   renderEdges(root,symbols,false);
   root.querySelector(`[data-ocll-case="${name}"] select`).focus({preventScroll:true});
  };
  heading.insertBefore(picker,heading.querySelector('button'));
 }
}
export function fillOcll(root,symbols=false,interactive=true,cases=ocllCases){
 for(const holder of root.querySelectorAll("[data-ocll-goal]"))holder.replaceChildren(coloredCube(cases[0].states.at(-1),cases[0].camera,null,symbols));
 for(const holder of root.querySelectorAll('[data-ocll-image]')){const c=cases.find(c=>c.name===holder.dataset.ocllImage);holder.innerHTML=c.svg;holder.querySelector('svg').setAttribute('aria-label',c.name+' 윗면 판별 그림');}
 for(const holder of root.querySelectorAll('[data-ocll-cube]')){const c=cases.find(c=>c.name===holder.dataset.ocllCube);holder.replaceChildren(coloredCube(c.start,c.camera,null,symbols));}
 fillAlgorithmDiagrams(root);
 if(interactive)for(const card of root.querySelectorAll('[data-ocll-case]')){
  const c=cases.find(c=>c.name===card.dataset.ocllCase);
  card.querySelector('h3').append(copyButton(c,card));
 }
 if(interactive){
  for(const group of root.querySelectorAll('.ocll-group'))addGroupCopy(group.querySelector('h2'),group);
  const corners=root.querySelector('.corner-lesson');
  if(corners)addGroupCopy(corners.querySelector('.ocll-goal b'),corners);
 }
 if(interactive)for(const button of root.querySelectorAll('[data-ocll-open]'))button.onclick=()=>ocllPlayer.open(button.dataset.ocllOpen,cases);
 else for(const button of root.querySelectorAll('[data-ocll-open]'))button.remove();
}

let ocllPlayer;
export function setupOcllPlayer(dialog,symbols){
 const surface=dialog.querySelector('.ocll-sim-cube'),picker=dialog.querySelector('.ocll-case-picker'),strip=dialog.querySelector('.ocll-sim-formula');
 const counter=dialog.querySelector('.ocll-move-count'),caption=dialog.querySelector('.ocll-move-caption'),speed=dialog.querySelector('.ocll-speed');
 let cases=ocllCases,current=null,index=0,camera=null,motion=null,playing=false,frame=0,lastTime=null,drag=null,formulaHeight=260,formulaDrag=null,lastIndex=-1;
 const resizer=dialog.querySelector('.ocll-formula-resizer');
 function fitFormula(value=formulaHeight){
  if(!dialog.open)return;const css=getComputedStyle(dialog);
  const fixed=[...dialog.children].filter(e=>e!==surface&&e!==strip).reduce((sum,e)=>{const style=getComputedStyle(e);return sum+e.getBoundingClientRect().height+parseFloat(style.marginTop)+parseFloat(style.marginBottom);},0);
  const max=Math.max(80,dialog.clientHeight-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom)-fixed-70);
  const height=Math.max(80,Math.min(value,max));strip.style.flexBasis=height+'px';resizer.setAttribute('aria-valuemin','80');resizer.setAttribute('aria-valuemax',String(Math.floor(max)));resizer.setAttribute('aria-valuenow',String(Math.round(height)));
 }
 const button=action=>dialog.querySelector(`[data-ocll-action="${action}"]`);
 function stop(){cancelAnimationFrame(frame);motion=null;playing=false;lastTime=null;}
 function draw(){
  if(!current)return;
  const animation=motion?{token:motion.token,fraction:(motion.elapsed/Number(speed.value))**2*(3-2*motion.elapsed/Number(speed.value))}:null;
  const svg=coloredCube(current.states[index],camera,animation,symbols(),surface.firstElementChild);if(!surface.firstElementChild)surface.append(svg);
  counter.textContent=`${index} / ${current.tokens.length}`;caption.innerHTML=index===current.tokens.length?(current.complete||(cases===cornerCases?'네 옆면에 같은 색 코너 쌍이 생겼습니다.':'노란 면이 완성되었습니다.')):`${current.name} · ${motion?'실행 중':'다음 동작'}: ${notationHtml(moveText(current.tokens[index]))}`;
  button('previous').disabled=!!motion||index===0;button('next').disabled=!!motion||index===current.tokens.length;
  button('play').textContent=playing?'Ⅱ':'▶';button('play').setAttribute('aria-label',playing?'일시정지':'자동 재생');button('play').setAttribute('aria-pressed',String(playing));
  for(const card of strip.children)card.classList.toggle('active',Number(card.dataset.index)===index);
  if(index!==lastIndex){const card=strip.children[index];if(card){const a=card.getBoundingClientRect(),b=strip.getBoundingClientRect();if(a.top<b.top||a.bottom>b.bottom)strip.scrollTop+=a.top-b.top;}lastIndex=index;}
 }
 function tick(time){
  if(!motion)return;if(lastTime!==null)motion.elapsed+=time-lastTime;lastTime=time;
  if(motion.elapsed>=Number(speed.value)){index+=motion.direction;motion=null;lastTime=null;if(playing&&index<current.tokens.length)begin(1);else playing=false;}
  else frame=requestAnimationFrame(tick);draw();
 }
 function begin(direction){const token=direction===1?current.tokens[index]:{...current.tokens[index-1],primeDouble:false,turns:4-current.tokens[index-1].turns};motion={token,direction,elapsed:0};lastTime=null;frame=requestAnimationFrame(tick);}
 function load(name){stop();current=cases.find(c=>c.name===name);index=0;lastIndex=-1;camera={...current.camera};picker.value=name;dialog.querySelector('h2').textContent=current.name+' 시뮬레이터';surface.replaceChildren();strip.replaceChildren(...current.tokens.map((token,i)=>{const card=document.createElement('span');card.className='ocll-move-card';card.dataset.index=i;card.append(renderTurnDiagram(token));const label=document.createElement('small');label.innerHTML=notationHtml(moveText(token));card.append(label);return card;}));strip.scrollTop=0;draw();fitFormula();}
 picker.onchange=()=>load(picker.value);
 button('start').onclick=()=>{stop();index=0;draw();};button('end').onclick=()=>{stop();index=current.tokens.length;draw();};
 for(const [action,direction] of [['previous',-1],['next',1]])button(action).onclick=()=>{if(motion||index+direction<0||index+direction>current.tokens.length)return;playing=false;begin(direction);draw();};
 button('play').onclick=()=>{if(playing){playing=false;cancelAnimationFrame(frame);lastTime=null;draw();return;}playing=true;if(index===current.tokens.length)index=0;if(!motion)begin(1);else frame=requestAnimationFrame(tick);draw();};
 button('reset').onclick=()=>{camera={...current.camera};draw();};button('close').onclick=()=>dialog.close();
 speed.oninput=()=>{if(motion)motion.elapsed=Math.min(motion.elapsed,Number(speed.value));dialog.querySelector('output').textContent=speed.value+'ms';draw();};
 surface.onpointerdown=event=>{if(event.button!==0)return;surface.setPointerCapture(event.pointerId);drag={x:event.clientX,y:event.clientY};};
 surface.onpointermove=event=>{if(!drag)return;camera.yaw+=(event.clientX-drag.x)*.008;camera.pitch+=(event.clientY-drag.y)*.008;drag={x:event.clientX,y:event.clientY};draw();};
 surface.onpointerup=surface.onpointercancel=surface.onlostpointercapture=()=>{drag=null;};
 resizer.onpointerdown=event=>{if(event.button!==0)return;event.preventDefault();resizer.setPointerCapture(event.pointerId);formulaDrag={y:event.clientY,height:strip.getBoundingClientRect().height};};
 resizer.onpointermove=event=>{if(formulaDrag){fitFormula(formulaDrag.height+formulaDrag.y-event.clientY);formulaHeight=strip.getBoundingClientRect().height;}};
 resizer.onpointerup=resizer.onpointercancel=resizer.onlostpointercapture=()=>{formulaDrag=null;};
 resizer.onkeydown=event=>{if(!['ArrowUp','ArrowDown','Home','End'].includes(event.key))return;event.preventDefault();fitFormula(event.key==='Home'?80:event.key==='End'?Number(resizer.getAttribute('aria-valuemax')):strip.getBoundingClientRect().height+(event.key==='ArrowUp'?20:-20));formulaHeight=strip.getBoundingClientRect().height;};
 addEventListener('resize',()=>fitFormula());
 dialog.addEventListener('close',()=>{stop();surface.replaceChildren();current=null;});dialog.addEventListener('cancel',stop);
 dialog.addEventListener('keydown',event=>{if(event.key===' '&&!['BUTTON','SELECT','INPUT'].includes(event.target.tagName)){event.preventDefault();button('next').click();}});
 ocllPlayer={open(name,items){
  cases=items;
  const names=cases!==ocllCases?cases.map(c=>c.name):['L','T','H','Pi','Sune','AntiSune','U'];
  picker.replaceChildren(...names.map(label=>new Option(label,label)));
  picker.setAttribute('aria-label',cases===cornerCases?'코너 사례 선택':cases===ocllCases?'OCLL 사례 선택':'EPLL 사례 선택');
  load(name);if(!dialog.open)dialog.showModal();fitFormula();},close(){if(dialog.open)dialog.close();stop();},redraw:draw};return ocllPlayer;
}
