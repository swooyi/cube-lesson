import {copyButton,addGroupCopy} from '../shared/algorithm.js';
import {basicSlides,setupLesson} from '../shared/lesson.js';
import {renderEdges,cornerHtml,cornerCases,ocllHtml,fillOcll,setupOcllPlayer} from './3x3_2.intermediate-oll.js';

const slides=basicSlides.flatMap(slide=>{
 if(slide.step===8)return {...slide,kind:'ocll',heading:'엣지 완성하기 / EPLL',subtitle:'Ua, Ub, H, Z',render:renderEdges};
 if(slide.step===7)return {...slide,kind:'ocll',render(content,symbols,printing){
  content.innerHTML=cornerHtml();
  fillOcll(content,symbols,!printing,cornerCases);
 }};
 if(slide.step!==6)return slide;
 return ['L, T, H, Pi','Sune, AntiSune, U'].map((subtitle,index)=>({
  ...slide,
  kind:'ocll',
  heading:'노란 면 맞추기 / 2Look OLL',
  subtitle,
  render(content,symbols,printing){
   content.innerHTML=ocllHtml(index);
   fillOcll(content,symbols,!printing);
  }
 }));
});

const legacyStages={cross:1,f2l:3,oll:6,pll:7};
function resolvePage(hash){
 const [topic,page]=hash.split('/'),stage=legacyStages[topic];
 if(!Number.isInteger(stage))return null;
 const first=slides.findIndex(slide=>slide.step===stage);
 const offset=Math.min(slides.filter(slide=>slide.step===stage).length-1,Math.max(0,(Number.parseInt(page,10)||1)-1));
 return first+offset;
}
const ocllSimulator=setupOcllPlayer(document.getElementById('ocll-simulator'),()=>document.getElementById('face-symbols').checked);
function addCopyGroups(article){
 const twists=article.querySelector('.twist-grid');
 if(twists)addGroupCopy(twists.parentElement.querySelector('h2:last-of-type'),twists);
 const daisy=article.querySelector('.daisy-print');
 if(daisy)addGroupCopy(daisy.querySelector('.daisy-search'),daisy);
 for(const grid of article.querySelectorAll('.study-lesson>.study-grid:not(.study-setup)')){
  let heading=grid.previousElementSibling;
  while(heading&&!heading.matches('h2'))heading=heading.previousElementSibling;
  if(heading)addGroupCopy(heading,grid);
 }
}
setupLesson({slides,copyButton,addCopyGroups,title:'3×3 큐브 중급해법',label:'CUBE INTERMEDIATE',extraPlayer:ocllSimulator,resolvePage,showPhaseHeadings:true});
