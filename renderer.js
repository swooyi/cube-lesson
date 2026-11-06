import {FACE_COLORS} from './vendor/cube/cube-engine.js';
import {createCubePieces,rotateCubePoint,cubeLayerMoves,cubeTurnAxis,cubeTurnAngle} from './vendor/cube/cube-simulator-model.js';
import {renderSvg} from './vendor/cube/cube-svg.js';
const ns='http://www.w3.org/2000/svg';
export function el(tag,attrs={}) {const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e;}
export function colorsOf(state){return Object.fromEntries(Object.entries(state).map(([id,origin])=>[id,FACE_COLORS[origin[0]]]));}
export function cube3d(state, camera, animation=null, highlights=[], reuse=null) {
  const svg=reuse||el('svg',{viewBox:'0 0 720 430',class:'main-cube',role:'img','aria-label':'3D 큐브 · 위 U, 앞 F, 오른쪽 R'});
  const project=p=>rotateCubePoint(rotateCubePoint(p,[0,1,0],camera.yaw),[1,0,0],camera.pitch);
  const polygons=[]; const scale=93;
  for(const piece of createCubePieces()) {
    const moving=animation && cubeLayerMoves(piece.center,animation.token.move);
    const transform=p=>project(moving?rotateCubePoint(p,cubeTurnAxis(animation.token.move),cubeTurnAngle(animation.token)*animation.fraction):p);
    for(const face of piece.faces) {
      if(transform(face.normal)[2]<=1e-7)continue;
      const pts=face.points.map(transform);
      polygons.push({face,depth:pts.reduce((a,p)=>a+p[2],0)/4,points:pts.map(p=>[360+p[0]*scale,215-p[1]*scale])});
    }
  }
  polygons.sort((a,b)=>a.depth-b.depth);
  const nodes=reuse?[...svg.querySelectorAll('polygon[data-sticker]')]:[];
  for(let i=0;i<polygons.length;i++) {
    const {face,points}=polygons[i],origin=state[face.sticker];
    const polygon=nodes[i]||el('polygon');
    const attrs={points:points.map(p=>p.join(',')).join(' '),fill:origin?FACE_COLORS[origin[0]]:'#20242b',stroke:highlights.includes(origin)?'#c8aaff':'#111722','stroke-width':highlights.includes(origin)?4:2.5,'stroke-linejoin':'round','data-sticker':face.sticker||'internal','data-origin':origin||''};
    for(const [key,value] of Object.entries(attrs)){if(reuse&&['fill','stroke','stroke-width'].includes(key))continue;if(polygon.getAttribute(key)!==String(value))polygon.setAttribute(key,value);}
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
