import {applyTokens,parseNotation} from '../../vendor/cube/cube-engine.js';
import {coloredCube,renderTurnDiagram,moveLabel} from '../shared/renderer.js';

const ocllTokens=text=>parseNotation(text.replace(/\(([^()]*)\)x(\d+)/g,(_,moves,n)=>Array(Number(n)).fill(moves).join(' ')).replace(/[()/]/g,' ').replace(/[’′]/g,"'"));
export const ocllCases=ocllInput.cases.map(source=>{
 const tokens=ocllTokens(source.algorithm),start=applyTokens(source.image.base,ocllTokens(source.setup));
 return {...source,tokens,start,states:Array.from({length:tokens.length+1},(_,i)=>applyTokens(start,tokens.slice(0,i)))};
});
const caseHints={L:'윗면에 노란 코너 두 개가 대각선으로 있습니다.',T:'윗면의 왼쪽 코너 두 개가 노란색입니다.',H:'윗면에 노란 코너가 없습니다. 옆면의 노란색 배치를 확인합니다.',Pi:'H와 윗면이 같습니다. 옆면의 노란 코너 방향으로 구분합니다.',Sune:'윗면의 앞·왼쪽 코너 하나가 노란색입니다.',AntiSune:'윗면의 뒤·왼쪽 코너 하나가 노란색입니다.',U:'윗면의 뒤쪽 코너 두 개가 노란색입니다.'};
const algorithmGroups=text=>(text.includes('/')?text.split('/'):(text.match(/\([^)]*\)(?:x\d+)?|[^()]+/g)||[])).filter(group=>group.trim());
const algorithmHtml=text=>algorithmGroups(text).map(group=>{
 const repeat=group.match(/x(\d+)$/),moves=group.replace(/x\d+$/,'').replace(/[()]/g,'').replaceAll("'",'′').trim();
 const html=`<span class="ocll-alg-group">${moves}</span>`;
 return repeat?`<span class="ocll-alg-repeat">${html} <span class="ocll-alg-multiplier">×${repeat[1]}</span></span>`:html;
}).join(' ');
const algorithmDiagrams=text=>algorithmGroups(text).map(group=>{
 const repeat=group.match(/x(\d+)$/),moves=group.replace(/x\d+$/,'').replace(/[()]/g,'').trim();
 return `<div class="ocll-turn-group"><div class="ocll-turns" data-ocll-turns="${moves}"></div>${repeat?`<span class="ocll-turn-repeat">×${repeat[1]}</span>`:''}</div>`;
}).join('');
const caseCard=name=>{
 const c=ocllCases.find(c=>c.name===name);
 return `<section class="ocll-card" data-ocll-case="${name}"><h3>${name}</h3><div class="ocll-views"><figure><div data-ocll-image="${name}"></div><figcaption>윗면 · 아래쪽이 앞면</figcaption></figure><figure class="ocll-launch"><div data-ocll-cube="${name}"></div><button type="button" class="open-ocll" data-ocll-open="${name}" aria-label="${name} 시뮬레이터">▶</button><figcaption>시작 모습</figcaption></figure></div><p class="ocll-recognition">${caseHints[name]}</p><p class="ocll-setup"><b>Setup</b> ${c.setup.replaceAll("'",'′')}</p><p class="ocll-alg">${algorithmHtml(c.algorithm)}</p><div class="ocll-turn-groups">${algorithmDiagrams(c.algorithm)}</div>${name==='H'?'<p class="ocll-repeat-note">×3은 R U R′ U′ 묶음을 세 번 반복합니다.</p>':''}</section>`;
};
export function ocllHtml(page){
 const first=page===0;
 const pairs=first?[['L · T',['L','T']],['H · Pi',['H','Pi']]]:[['Sune · AntiSune',['Sune','AntiSune']],['U',['U']]];
 return `<div class="ocll-lesson">${first?`<section class="ocll-goal"><figure><div data-ocll-goal></div><figcaption>완료 모습</figcaption></figure><div><b>노란 십자가에서 노란 면으로</b><p>초급 5단계로 노란 십자가를 만든 후 진행합니다. 그림과 같은 방향으로 잡고 해당 공식을 한 번 실행하여 노란 면을 완성합니다.</p></div></section>`:''}${pairs.map(([title,names])=>`<section class="ocll-group"><h2>${title}</h2>${title==='L · T'?'<p class="ocll-pair-note">서로 비슷한 두 모양을 비교하며 학습합니다.</p>':''}<div class="ocll-grid${names.length===1?' single':''}">${names.map(caseCard).join('')}</div></section>`).join('')}<p class="ocll-complete"><b>완료 확인</b> · 윗면 9칸이 모두 노란색이고 아래 두 층이 유지되면 완료입니다. 옆면 윗줄의 위치는 PLL에서 맞춥니다.</p></div>`;
}
export function fillOcll(root,symbols=false,interactive=true){
 for(const holder of root.querySelectorAll("[data-ocll-goal]"))holder.replaceChildren(coloredCube(ocllCases[0].states.at(-1),ocllCases[0].camera,null,symbols));
 for(const holder of root.querySelectorAll('[data-ocll-image]')){const c=ocllCases.find(c=>c.name===holder.dataset.ocllImage);holder.innerHTML=c.svg;holder.querySelector('svg').setAttribute('aria-label',c.name+' 윗면 판별 그림');}
 for(const holder of root.querySelectorAll('[data-ocll-cube]')){const c=ocllCases.find(c=>c.name===holder.dataset.ocllCube);holder.replaceChildren(coloredCube(c.start,c.camera,null,true));}
 for(const holder of root.querySelectorAll('[data-ocll-turns]'))holder.replaceChildren(...ocllTokens(holder.dataset.ocllTurns).map(token=>{
  const card=document.createElement('span');card.className='ocll-static-move';card.append(renderTurnDiagram(token));
  const label=document.createElement('small');label.textContent=moveLabel(token)+(token.turns===3?'′':token.turns===2?'2':'');card.append(label);return card;
 }));
 if(interactive)for(const button of root.querySelectorAll('[data-ocll-open]'))button.onclick=()=>ocllPlayer.open(button.dataset.ocllOpen);
 else for(const button of root.querySelectorAll('[data-ocll-open]'))button.remove();
}

let ocllPlayer;
export function setupOcllPlayer(dialog,symbols){
 const surface=dialog.querySelector('.ocll-sim-cube'),picker=dialog.querySelector('.ocll-case-picker'),strip=dialog.querySelector('.ocll-sim-formula');
 const counter=dialog.querySelector('.ocll-move-count'),caption=dialog.querySelector('.ocll-move-caption'),speed=dialog.querySelector('.ocll-speed');
 let current=null,index=0,camera=null,motion=null,playing=false,frame=0,lastTime=null,drag=null,formulaHeight=260,formulaDrag=null,lastIndex=-1;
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
  counter.textContent=`${index} / ${current.tokens.length}`;caption.textContent=index===current.tokens.length?'노란 면이 완성되었습니다.':`${current.name} · ${motion?'실행 중':'다음 동작'}: ${moveLabel(current.tokens[index])}${current.tokens[index].turns===3?'′':current.tokens[index].turns===2?'2':''}`;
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
 function begin(direction){const token=direction===1?current.tokens[index]:{...current.tokens[index-1],turns:4-current.tokens[index-1].turns};motion={token,direction,elapsed:0};lastTime=null;frame=requestAnimationFrame(tick);}
 function load(name){stop();current=ocllCases.find(c=>c.name===name);index=0;lastIndex=-1;camera={...current.camera};picker.value=name;dialog.querySelector('h2').textContent=current.name+' 시뮬레이터';surface.replaceChildren();strip.replaceChildren(...current.tokens.map((token,i)=>{const card=document.createElement('span');card.className='ocll-move-card';card.dataset.index=i;card.append(renderTurnDiagram(token));const label=document.createElement('small');label.textContent=moveLabel(token)+(token.turns===3?'′':token.turns===2?'2':'');card.append(label);return card;}));strip.scrollTop=0;draw();fitFormula();}
 picker.replaceChildren(...['L','T','H','Pi','Sune','AntiSune','U'].map(name=>new Option(name,name)));picker.onchange=()=>load(picker.value);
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
 ocllPlayer={open(name){load(name);if(!dialog.open)dialog.showModal();fitFormula();},close(){if(dialog.open)dialog.close();stop();},redraw:draw};return ocllPlayer;
}
