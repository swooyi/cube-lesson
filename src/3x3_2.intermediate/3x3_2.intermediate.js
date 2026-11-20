import {basicSlides,setupLesson} from '../shared/lesson.js';
import {ocllHtml,fillOcll,setupOcllPlayer} from './3x3_2.intermediate-oll.js';

const slides=basicSlides.flatMap(slide=>{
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
setupLesson({slides,title:'3×3 큐브 중급해법',label:'CUBE INTERMEDIATE',extraPlayer:ocllSimulator,resolvePage,showPhaseHeadings:true});
