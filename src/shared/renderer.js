import {FACE_COLORS,FRAMES,identityState,cubeGeometry} from '../../vendor/cube/cube-engine.js';
import {createCubePieces,rotateCubePoint,cubeLayerMoves,cubeTurnAxis,cubeTurnAngle} from '../../vendor/cube/cube-simulator-model.js';
import {renderSvg,roundedPath} from '../../vendor/cube/cube-svg.js';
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
const viewIdentity=identityState();
export function coloredCube(colors,camera={yaw:-Math.PI/6,pitch:.52},animation=null,faceSymbols=false,reuse=null) {
  const svg=cube3d(viewIdentity,camera,animation,[],reuse);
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
      const label=document.createElementNS('http://www.w3.org/2000/svg','text');
      for(const [key,value] of Object.entries({x:360+point[0]*93,y:215-point[1]*93,'text-anchor':'middle','dominant-baseline':'central','font-size':29,'font-weight':700,fill:'#203049',stroke:'#fff','stroke-width':3,'paint-order':'stroke','pointer-events':'none','data-face-symbol':face}))label.setAttribute(key,value);
      label.textContent=face;svg.append(label);
    }
  }
  return svg;
}


export function renderTurnDiagram(token){
 const axis=cubeTurnAxis(token.move),whole=/^[xyz]$/.test(token.move);
 const camera={yaw:-Math.PI/6,pitch:.52};
 const colors=Object.fromEntries(cubeGeometry().map(s=>[s.id,cubeLayerMoves(s.position,token.move)?'#96c8e6':'#424242']));
 const svg=coloredCube(colors,camera);svg.setAttribute('viewBox','105 -45 510 510');svg.setAttribute('aria-label',moveLabel(token)+' '+(token.turns===3?'반시계':token.turns===2?'반 바퀴':'시계')+' 회전'+(whole?' · 전체':''));
 const project=p=>{const q=rotateCubePoint(rotateCubePoint(p,[0,1,0],camera.yaw),[1,0,0],camera.pitch);return [360+q[0]*93,215-q[1]*93];};
 const seed=axis[0]?[0,1,0]:[1,0,0],radius=whole?2.15:1.25,offset=whole?0:1.7;
 const arc=whole?Math.PI*1.45:Math.PI*.8,start=arc/2,direction=token.turns===3?1:-1;
 const orbit=angle=>rotateCubePoint(seed,axis,angle).map((x,i)=>x*radius+axis[i]*offset);
 const face=token.move.replace(/w$/,'');
 const referencePaths={L:[[260,85],[215,115],[205,175],[210,235]],D:[[440,345],[400,390],[340,390],[290,365]],B:[[450,55],[520,65],[550,120],[545,205]]};
 const reference=referencePaths[face];
 if(face==='D'||face==='B')reference.reverse();
 const point=angle=>{
  if(!reference)return project(orbit(angle));
  const t=(start-angle)/arc,u=1-t;
  return [0,1].map(i=>u*u*u*reference[0][i]+3*u*u*t*reference[1][i]+3*u*t*t*reference[2][i]+t*t*t*reference[3][i]);
 };
 const tangent=angle=>{const p=point(angle),q=point(angle+.0001);return [(q[0]-p[0])/.0001,(q[1]-p[1])/.0001];};
 let rangeStart=start;
 if(token.move==='y'&&token.turns===3){
  // Stop the reverse whole-cube turn at the right silhouette, before it wraps behind.
  let rightmost=-Infinity;
  for(let i=0;i<=512;i++){const angle=-start+arc*i/512,x=point(angle)[0];if(x>rightmost){rightmost=x;rangeStart=angle;}}
 }
 const rangeArc=rangeStart+start;
 const count=4,angles=Array.from({length:count+1},(_,i)=>rangeStart-rangeArc*i/count);
 // A fixed smooth arc shared by both directions, with reversed control points.
 const points=[point(angles[0])];
 for(let i=0;i<count;i++){const p=point(angles[i]),q=point(angles[i+1]),u=tangent(angles[i]),v=tangent(angles[i+1]),k=4/3*Math.tan((angles[i+1]-angles[i])/4);points.push([p[0]+k*u[0],p[1]+k*u[1]],[q[0]-k*v[0],q[1]-k*v[1]],q);}
 if(token.turns===3)points.reverse();
 const ns='http://www.w3.org/2000/svg',path=document.createElementNS(ns,'path');path.setAttribute('d',points.map((p,i)=>(i===0?'M':i%3===1?'C':' ')+p.join(',')).join(' '));path.setAttribute('fill','none');path.setAttribute('stroke','#c9382b');path.setAttribute('stroke-width',whole?'30':'17');path.setAttribute('stroke-linecap','butt');path.setAttribute('stroke-linejoin','round');path.setAttribute('class','turn-arrow');
 const halo=path.cloneNode();halo.removeAttribute('class');halo.setAttribute('stroke','#fff');halo.setAttribute('stroke-width',whole?'38':'23');
 let endAngle=direction===1?rangeStart:-start;
 if(whole){
  // Draw the orbit behind the cube, then restore only the visible arc in front.
  svg.prepend(halo,path);
  const towardCamera=rotateCubePoint(rotateCubePoint([0,0,1],[1,0,0],-camera.pitch),[0,1,0],-camera.yaw);
  const hidden=angle=>{
   const p=orbit(angle);let near=0,far=Infinity;
   for(let i=0;i<3;i++){
    if(Math.abs(towardCamera[i])<1e-7){if(Math.abs(p[i])>1.5)return false;continue;}
    const a=(-1.5-p[i])/towardCamera[i],b=(1.5-p[i])/towardCamera[i];
    near=Math.max(near,Math.min(a,b));far=Math.min(far,Math.max(a,b));
   }
   return far>near+1e-7;
  };
  if(/^[xz]$/.test(token.move)&&hidden(endAngle)){
   const from=-direction*start;
   for(let i=1;i<=128;i++){
    let a=from+direction*arc*(i-1)/128,b=from+direction*arc*i/128;
    if(hidden(a)||!hidden(b))continue;
    for(let j=0;j<12;j++){const middle=(a+b)/2;if(hidden(middle))b=middle;else a=middle;}
    endAngle=a;break;
   }
  }
  let front='';
  for(let i=0;i<128;i++){
   const a=rangeStart-rangeArc*i/128,b=rangeStart-rangeArc*(i+1)/128;if(hidden((a+b)/2))continue;
   const p=point(a),q=point(b),u=tangent(a),v=tangent(b),k=4/3*Math.tan((b-a)/4);
   front+='M'+p.join(',')+'C'+[p[0]+k*u[0],p[1]+k*u[1],q[0]-k*v[0],q[1]-k*v[1],...q].join(',');
  }
  const frontHalo=halo.cloneNode(),frontPath=path.cloneNode();
  frontHalo.setAttribute('d',front);frontPath.setAttribute('d',front);frontPath.setAttribute('class','turn-arrow-front');svg.append(frontHalo,frontPath);
 }else svg.append(halo,path);
 const tip=point(endAngle),v=tangent(endAngle),length=Math.hypot(...v);
 let dx=v[0]/length*direction,dy=v[1]/length*direction;
 if(token.turns===2&&!whole){
  // End the curve before the double head and join it with a straight shaft.
  const total=path.getTotalLength(),cut=Math.max(0,total-110),join=path.getPointAtLength(cut),distance=Math.hypot(tip[0]-join.x,tip[1]-join.y);
  dx=(tip[0]-join.x)/distance;dy=(tip[1]-join.y)/distance;
  for(const line of [halo,path])line.setAttribute('stroke-dasharray',cut+' '+(total+1));
  const shaft=path.cloneNode();shaft.removeAttribute('stroke-dasharray');shaft.removeAttribute('class');shaft.setAttribute('d','M'+join.x+','+join.y+'L'+tip.join(','));
  const shaftHalo=shaft.cloneNode();shaftHalo.setAttribute('stroke','#fff');shaftHalo.setAttribute('stroke-width','23');svg.append(shaftHalo,shaft);
 }
 for(const shift of token.turns===2?[36,-12]:[-12]){
  const end=[tip[0]-shift*dx,tip[1]-shift*dy],size=whole?70:62,half=whole?44:40,head=document.createElementNS(ns,'polygon');
  head.setAttribute('points',[end,[end[0]-size*dx-half*dy,end[1]-size*dy+half*dx],[end[0]-size*.63*dx,end[1]-size*.63*dy],[end[0]-size*dx+half*dy,end[1]-size*dy-half*dx]].map(p=>p.join(',')).join(' '));head.setAttribute('fill','#c9382b');head.setAttribute('class','turn-arrowhead');head.setAttribute('stroke','#fff');head.setAttribute('stroke-width','2');head.setAttribute('paint-order','stroke');svg.append(head);
 }
 return svg;
}
