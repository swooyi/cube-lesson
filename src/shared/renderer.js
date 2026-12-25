import {FACE_COLORS,FRAMES,identityState} from '../../vendor/cube/cube-engine.js';
import {createCubePieces,rotateCubePoint,cubeLayerMoves,cubeTurnAxis,cubeTurnAngle} from '../../vendor/cube/cube-simulator-model.js';
import {renderSvg,roundedPath} from '../../vendor/cube/cube-svg.js';
const ns='http://www.w3.org/2000/svg';
export function el(tag,attrs={}) {const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e;}
export function colorsOf(state){return Object.fromEntries(Object.entries(state).map(([id,origin])=>[id,FACE_COLORS[origin[0]]]));}
export function cube3d(state, camera, animation=null, highlights=[], reuse=null, size=3) {
  const svg=reuse||el('svg',{viewBox:'0 0 720 430',class:'main-cube',role:'img','aria-label':'3D 큐브 · 위 U, 앞 F, 오른쪽 R'});
  const project=p=>rotateCubePoint(rotateCubePoint(p,[0,1,0],camera.yaw),[1,0,0],camera.pitch);
  const polygons=[]; const scale=93*3/size;
  for(const piece of createCubePieces(size)) {
    const moving=animation && cubeLayerMoves(piece.center,animation.token.move,size);
    const transform=p=>project(moving?rotateCubePoint(p,cubeTurnAxis(animation.token.move),cubeTurnAngle(animation.token)*animation.fraction):p);
    for(const face of piece.faces) {
      if(transform(face.normal)[2]<=1e-7)continue;
      const pts=face.points.map(transform);
      polygons.push({face,depth:pts.reduce((a,p)=>a+p[2],0)/4,points:pts.map(p=>[360+p[0]*scale,215-p[1]*scale])});
    }
  }
  polygons.sort((a,b)=>a.depth-b.depth);
  const nodes=reuse?[...svg.querySelectorAll('[data-cube-face]')]:[];
  for(let i=0;i<polygons.length;i++) {
    const {face,points}=polygons[i],origin=state[face.sticker];
    const polygon=nodes[i]||el('path');
    // Reference: image-simulator-engine/src/simulator-3x3.js. At the lesson's
    // display scale, 6/4 SVG units reproduce its 3px rounding and 2px dark edge.
    const attrs={d:roundedPath(points,6),points:points.map(p=>p.join(',')).join(' '),fill:origin?FACE_COLORS[origin[0]]:'#20242b',stroke:highlights.includes(origin)?'#c8aaff':'#20242b','stroke-width':highlights.includes(origin)?6:4,'stroke-linejoin':'round','data-cube-face':'','data-origin':origin||''};
    if(face.sticker)attrs['data-sticker']=face.sticker;else attrs['data-body']='true';
    polygon.removeAttribute(face.sticker?'data-body':'data-sticker');
    for(const [key,value] of Object.entries(attrs)){if(polygon.getAttribute(key)!==String(value))polygon.setAttribute(key,value);}
    if(!nodes[i])svg.append(polygon);
  }
  for(let i=polygons.length;i<nodes.length;i++)nodes[i].remove();
  return svg;
}
export function llSvg(state,highlights=[]) {
  const svg=renderSvg('ll',colorsOf(state));svg.setAttribute('class','ll-cube');
  for(const path of svg.querySelectorAll('[data-sticker]')) {
    if(highlights.includes(state[path.dataset.sticker])) {path.setAttribute('stroke','#c8aaff');path.setAttribute('stroke-width','3');}
  }
  const label=el('text',{x:185,y:342,'text-anchor':'middle',fill:'#bcc5d6','font-size':25});label.textContent='앞 F';svg.append(label);
  return svg;
}
export function netSvg(state) {
  const svg=el('svg',{viewBox:'0 0 960 420',class:'net',role:'img','aria-label':'여섯 면 펼친 그림'});
  const positions={U:[250,8],L:[40,145],F:[250,145],R:[460,145],B:[670,145],D:[250,282]};
  for(const [face,[x,y]] of Object.entries(positions)) {
    for(let i=0;i<9;i++)svg.append(el('rect',{x:x+i%3*40,y:y+Math.floor(i/3)*40,width:37,height:37,rx:3,fill:FACE_COLORS[state[face+i][0]],'data-sticker':face+i}));
    const label=el('text',{x:x+140,y:y+66,fill:'#bcc5d6','font-size':26});label.textContent=face;svg.append(label);
  }return svg;
}

export function moveLabel(token){return ({Fw:"f",Rw:"r",Lw:"l",Uw:"u",Dw:"d",Bw:"b"})[token.move]||token.move;}
export function notationHtml(text){
 return text.replace(/[a-zA-Z]′2/g,move=>'<span class="prime-double">'+move+'</span>');
}
export function moveText(token){
 return moveLabel(token)+(token.primeDouble?'′2':token.turns===3?'′':token.turns===2?'2':'');
}
const viewIdentity=identityState();
export function coloredCube(colors,camera={yaw:-Math.PI/6,pitch:.52},animation=null,faceSymbols=false,reuse=null,size=3) {
  if(animation?.token.primeDouble)animation={...animation,fraction:-animation.fraction};
  const svg=cube3d(size===3?viewIdentity:identityState(size),camera,animation,[],reuse,size);
  for(const label of svg.querySelectorAll('[data-face-symbol]'))label.remove();
  svg.setAttribute('viewBox','0 -65 720 560');
  svg.setAttribute('aria-label','단계별 큐브 상태');
  for(const polygon of svg.querySelectorAll('[data-sticker]')){
    const color=colors[polygon.dataset.sticker];
    const fill=color==='#2c2d2d'?'#424242':color||'#465365';
    if(polygon.getAttribute('fill')!==fill)polygon.setAttribute('fill',fill);
    if(polygon.getAttribute('stroke')!=='#20242b')polygon.setAttribute('stroke','#20242b');
    if(polygon.getAttribute('stroke-width')!=='4')polygon.setAttribute('stroke-width','4');
  }
  if(faceSymbols){
    const project=p=>rotateCubePoint(rotateCubePoint(p,[0,1,0],camera.yaw),[1,0,0],camera.pitch);
    for(const [face,[normal]] of Object.entries(FRAMES)){
      if(project(normal)[2]<=.08)continue;
      const point=project(normal.map(v=>v*1.5));
      const badge=el('g',{'data-face-symbol':face,transform:`translate(${360+point[0]*93} ${215-point[1]*93}) scale(3)`,'pointer-events':'none'});
      const label=el('text',{'text-anchor':'middle','dominant-baseline':'central','font-family':'sans-serif','font-size':15,'font-weight':700,fill:'#fff'});
      label.textContent=face;
      badge.append(el('rect',{x:-13,y:-13,width:26,height:26,rx:6,fill:'#172936',stroke:'#f4fbff','stroke-width':2}),label);
      svg.append(badge);
    }
  }
  return svg;
}


export function drawBackFace(holder, colors, size, animation=null, symbols=false) {
  let figure = holder.querySelector('.back-face-view');
  if (!figure) {
    figure = document.createElement('figure');
    figure.className = 'back-face-view';
    const caption = document.createElement('figcaption');
    caption.textContent = '뒷면 (B)';
    figure.append(caption);
    holder.append(figure);
  }
  const existing = figure.querySelector('svg');
  const svg = coloredCube(colors, {yaw: Math.PI, pitch: 0}, animation, symbols, existing, size);
  svg.setAttribute('viewBox', '155 10 410 410');
  svg.setAttribute('aria-label', '뒤에서 본 B면');
  if (!existing) figure.prepend(svg);
}

export function renderTurnDiagram(token){
 const move=moveLabel(token),whole=/^[xyz]$/.test(move);
 const suffix=token.turns===3?'-prime':token.turns===2?'2':'';
 const direction=token.turns===3?'반시계':token.turns===2?'반 바퀴':'시계';
 const svg=el('svg',{viewBox:'0 0 190 190',class:'main-cube',role:'img','aria-label':move+' '+direction+' 회전'+(whole?' · 전체':'')});
 svg.append(el('image',{href:'assets/cubes/rotation-symbols.svg#turn-'+move+suffix,width:190,height:190}));
 return svg;
}
