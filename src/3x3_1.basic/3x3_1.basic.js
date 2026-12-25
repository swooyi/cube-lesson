import {basicSlides,setupLesson,twistCases} from '../shared/lesson.js';
import {parseNotation} from '../../vendor/cube/cube-engine.js';
import {advancedCases,advancedColors,formulaStrip,simulatorFormula,fillAdvanced} from './3x3_1.basic-advanced.js';
import {daisyCases,crossCase,lessonCube} from './3x3_1.basic-lessons.js';

function referenceFormula(card,c){
 const source=document.createElement('template');
 source.innerHTML=simulatorFormula(c);
 const strips=source.content.querySelectorAll('.formula-strip');
 const row=document.createElement('div');
 row.className='formula-strip';
 const parts=[];
 for(const strip of strips){
  const moves=Array.from(strip.querySelectorAll('[data-turn]'),node=>node.dataset.turn).join(' ');
  if(!moves)continue;
  if(strips.length>1&&strip.childElementCount>1){
   strip.className='reference-group';
   strip.prepend('(');
   strip.append(')');
   row.append(strip);
   parts.push('('+moves+')');
  }else{
   row.append(...strip.children);
   parts.push(moves);
  }
 }
 card.append(row);
 return parts.join(' ');
}

function copyFormulaButton(formula){
 const button=document.createElement('button');
 button.type='button';
 button.textContent='복사';
 button.setAttribute('aria-live','polite');
 let timer;
 button.onclick=async()=>{
  try{
   await navigator.clipboard.writeText(formula);
   button.textContent='복사됨 ✓';
  }catch{
   window.prompt('공식을 선택해 복사하세요.',formula);
  }
  clearTimeout(timer);
  timer=setTimeout(()=>button.textContent='복사',1500);
 };
 return button;
}

function renderReference(item,content,symbols,printing,play){
 const cases=item.step===1?daisyCases:item.step===2?[crossCase]:item.step?advancedCases[item.step]:twistCases;
 content.classList.add('reference-grid');
 if(!item.step){
  for(const [label,notation] of [['기본 회전','R L U D F B'],['큐브 전체 회전','x y z'],['회전 방향과 크기',"F F' F2"]]){
   const group=document.createElement('section');
   group.innerHTML=`<h2>${label}</h2>${formulaStrip({tokens:parseNotation(notation)})}`;
   content.append(group);
  }
 }
 cases.forEach((c,i)=>{
  const card=document.createElement('section');
  card.innerHTML='<h2></h2>';
  const formula=referenceFormula(card,c);
  card.querySelector('h2').textContent=c.label;
  if(item.step)card.querySelector('h2').after(lessonCube(c.step?advancedColors(c,0):c.start,c.camera,null,symbols));
  if(!printing){
   const actions=document.createElement('div'),button=document.createElement('button');
   button.type='button';
   button.textContent='▶ 재생';
   button.setAttribute('aria-label',c.label+' 시뮬레이터');
   button.onclick=()=>play(i);
   actions.className='reference-actions';
   actions.append(button,copyFormulaButton(formula));
   card.append(actions);
  }
  content.append(card);
 });
 fillAdvanced(content,item,null,symbols);
}

const referenceSlides=basicSlides.flatMap((item,index)=>item.step||item.kind==='notation'?[{
 ...item,pageNumber:index+1,title:item.step?item.title:'회전기호와 트위스트',
 render:(...args)=>renderReference(item,...args)
}]:[]);
const modeKey='3x3.basic.mode';
const modeButtons=document.querySelectorAll('.basic-modes button');
function selectMode(mode){
 const reference=mode==='reference';
 document.body.classList.toggle('basic-reference',reference);
 modeButtons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.mode===mode)));
 document.getElementById('contents-title').textContent=reference?'초급해법 자료 목차':'초급해법 목차';
 return reference?referenceSlides:basicSlides;
}
let initialMode='lesson';
try{if(localStorage.getItem(modeKey)==='reference')initialMode='reference';}catch{}
const changeMode=setupLesson({slides:selectMode(initialMode),title:'3×3 큐브 초급해법',label:'CUBE BEGINNER'});
for(const button of modeButtons)button.onclick=()=>{
 if(button.getAttribute('aria-pressed')==='true')return;
 changeMode(selectMode(button.dataset.mode));
 try{localStorage.setItem(modeKey,button.dataset.mode);}catch{}
};
