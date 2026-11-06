import {identityState,solvedState,applyTokens,parseNotation,invertTokens} from './vendor/cube/cube-engine.js';
import {cube3d} from './renderer.js';
import {rotateCubePoint} from './vendor/cube/cube-simulator-model.js';
import {FRAMES} from './vendor/cube/cube-engine.js';

export const lessonCamera = {yaw:-Math.PI/4,pitch:.52};
export const crossGoal = applyTokens(templateInputs[2].image.base,parseNotation(templateInputs[2].image.notation));
export const daisyGoal = applyTokens(templateInputs[0].image.base,parseNotation(templateInputs[0].image.notation));
const daisyExamples = [
  ['2층 · 흰색이 앞을 볼 때','R',['흰색이 앞을 보는 엣지를 찾으세요.','오른쪽 면을 돌려 흰색을 위로 올리세요.']],
  ['2층 · 흰색이 옆을 볼 때',"F'",['흰색이 옆을 보는 흰-빨 엣지를 찾으세요.','앞면을 돌려 흰색을 위로 올리세요.']],
  ['3층 · 흰색이 옆을 볼 때',"F U' R",['윗층에 있지만 흰색이 옆을 보고 있어요.','앞면을 돌려 흰 엣지를 2층으로 내리세요.','윗층을 돌려 올릴 자리를 비우세요.','오른쪽 면을 돌려 흰색을 위로 올리세요.']],
  ['1층 · 흰색이 아래를 볼 때','F2',['아래를 보는 흰 엣지 위의 자리를 확인하세요.','앞면을 반 바퀴 돌려 위로 올리세요.']],
  ['1층 · 흰색이 옆을 볼 때',"F' U' R",['아래층에서 흰색이 옆을 보고 있어요.','앞면을 돌려 흰 엣지를 2층으로 옮기세요.','윗층을 돌려 올릴 자리를 비우세요.','오른쪽 면을 돌려 흰색을 위로 올리세요.']]
];
const daisyTarget = face => ({...Object.fromEntries(Object.keys(daisyGoal).map(id=>[id,'#2c2d2d'])),U4:'#fff100',[face==='F'?'U7':'U5']:'#ffffff',[face+'1']:'#ff0d00'});
const fullDaisyTarget = face => face==='F'?{...daisyGoal,F1:'#ff0d00',R1:daisyGoal.F1}:daisyGoal;
export const daisyCases = daisyExamples.map(([label,algorithm,captions],i)=>({label,algorithm,tokens:parseNotation(algorithm),start:applyTokens((i>=2?fullDaisyTarget:daisyTarget)(i===1||i===3?'F':'R'),invertTokens(parseNotation(algorithm))),captions,camera:i===3?{yaw:-.78,pitch:-.5}:lessonCamera}));
const blockedStart = {...daisyCases[0].start,U5:'#ffffff',R1:'#1265ff'};
daisyCases.splice(2,0,{label:'추가 상황 · 올릴 자리에 다른 흰색 엣지가 있을 때',algorithm:'U R',tokens:parseNotation('U R'),start:blockedStart,captions:['흰-빨 엣지가 올라갈 자리에 다른 흰색 엣지가 있어요.','윗층을 돌려 올릴 자리를 비우세요.','오른쪽 면을 돌려 흰-빨 엣지의 흰색을 위로 올리세요.'],camera:lessonCamera});

// Follow the supplied demonstration: align the lower two layers, then lower the front edge.
const crossStart = templateInputs[2].image.base;
const crossTokens = parseNotation(templateInputs[2].image.notation);
const crossCaptions = ['앞쪽 흰 엣지의 옆 색을 확인하세요.',...crossTokens.map(token=>token.move==='Dw'?'윗층은 그대로 두고, 아래 두 층을 함께 돌려 엣지의 옆 색과 같은 센터를 맞추세요.':token.move==='F'?'색이 맞으면 앞면을 반 바퀴 돌려 흰 엣지를 아래로 보내세요.':'큐브 전체를 돌려 다음 흰 엣지가 앞에 오게 하세요.')];
export const crossCase={label:'아래 두 층을 돌려 센터 맞추기',tokens:crossTokens,start:crossStart,captions:crossCaptions,camera:lessonCamera};
export function milestone(step) {
  if(step===1)return daisyGoal;
  if(step===2)return crossGoal;
  const full=applyTokens(solvedState(),parseNotation('x2'));
  return Object.fromEntries(Object.entries(full).map(([id,color])=>{
    const face=id[0],i=Number(id[1]);let visible=step===8 || i===4;
    if(face==='D')visible=true;
    else if(face==='U')visible=step>=6 || (step===5 && [1,3,4,5,7].includes(i)) || i===4;
    else visible=visible || i>=6 || (step>=4 && i>=3) || (step>=7 && [0,2].includes(i));
    return [id,visible?color:'#dce2e8'];
  }));
}
const lessonIdentity=identityState();
export function lessonCube(colors,camera=lessonCamera,animation=null,faceSymbols=false,reuse=null) {
  const svg=cube3d(lessonIdentity,camera,animation,[],reuse);
  for(const label of svg.querySelectorAll('[data-face-symbol]'))label.remove();
  svg.setAttribute('viewBox','0 -65 720 560');
  svg.setAttribute('aria-label','단계별 큐브 상태');
  for(const polygon of svg.querySelectorAll('[data-sticker]')){
    const color=colors[polygon.dataset.sticker];
    const fill=color==='#2c2d2d'?'#dce2e8':color||'#465365';
    if(polygon.getAttribute('fill')!==fill)polygon.setAttribute('fill',fill);
    if(polygon.getAttribute('stroke')!=='#526174')polygon.setAttribute('stroke','#526174');
    if(polygon.getAttribute('stroke-width')!=='1.8')polygon.setAttribute('stroke-width','1.8');
  }
  if(faceSymbols){
    const project=p=>rotateCubePoint(rotateCubePoint(p,[0,1,0],camera.yaw),[1,0,0],camera.pitch);
    for(const [face,[normal]] of Object.entries(FRAMES)){
      if(project(normal)[2]<=.08)continue;
      const point=project(normal.map(v=>v*1.5));
      const label=document.createElementNS('http://www.w3.org/2000/svg','text');
      for(const [key,value] of Object.entries({x:360+point[0]*93,y:215-point[1]*93,'text-anchor':'middle','dominant-baseline':'central','font-size':29,'font-weight':700,fill:'#203049',stroke:'#fff','stroke-width':3,'paint-order':'stroke','pointer-events':'none','data-face-symbol':face}))label.setAttribute(key,value);
      label.textContent=face;svg.append(label);
    }
  }
  return svg;
}
