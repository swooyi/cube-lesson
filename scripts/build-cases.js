import { writeFile } from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import { identityState, parseNotation, applyTokens, invertTokens, geometry } from '../vendor/cube/cube-engine.js';

export const algs = {
  right: "U R U' R' U' F' U F",
  left: "U' L' U L U F U' F'",
  cross: "F R U R' U' F'",
  sune: "R U R' U R U2 R'",
  corners: "R U R' U' R' F R2 U' R' U' R U R' F'",
  edges: "R U' R U R U R U' R' U' R2"
};
export const base = applyTokens(identityState(), parseNotation('x2'));
const whiteUp = identityState();
const color = id => id[0];
const upEdges = ['U1','U3','U5','U7'];
const upCorners = ['U0','U2','U6','U8'];
const firstLayer = geometry.filter(s => s.position[1] === -1).map(s=>s.id);
const f2l = geometry.filter(s=>s.position[1] < 1).map(s=>s.id);
const cornerGroups = [...new Set(geometry.filter(s=>s.position.every(v=>v!==0)).map(s=>s.position.join(',')))].map(p=>geometry.filter(s=>s.position.join(',')===p).map(s=>s.id));
export const checks = {
  firstLayer: s=>firstLayer.every(id=>s[id]===base[id]),
  f2l: s=>f2l.every(id=>s[id]===base[id]),
  yellowCross: s=>upEdges.every(id=>color(s[id])===color(base.U4)),
  yellowFace: s=>Array.from({length:9},(_,i)=>'U'+i).every(id=>color(s[id])===color(base.U4)),
  cornersPlaced: s=>cornerGroups.every(ids=>ids.map(id=>s[id]).sort().join()===ids.map(id=>base[id]).sort().join()),
  solved: s=>Object.keys(base).every(id=>s[id]===base[id]),
  whiteCross: s=>geometry.filter(g=>g.position[1]===-1 && g.position.filter(v=>v===0).length===1).every(g=>s[g.id]===base[g.id])
};
// Orientation signatures include all corner stickers, not just the yellow top stickers.
const orientKey = s => geometry.filter(g=>g.position[1]===1 && g.position.every(v=>v!==0)).map(g=>color(s[g.id])===color(base.U4)?'1':'0').join('');
const orbitKey = (s, key) => [0,1,2,3].map(n=>key(applyTokens(s,parseNotation(n?'U'+(n===3?"'":n===2?'2':''):'')))).sort()[0];
const notation = tokens => tokens.map(t=>t.move+(t.turns===3?"'":t.turns===2?'2':'')).join(' ');
const inverse = alg => notation(invertTokens(parseNotation(alg)));
const pairs = s => ['F','R','B','L'].filter(f=>s[f+'0'][0]===s[f+'2'][0]);
const blocks = s => ['F','R','B','L'].filter(f=>s[f+'0'][0]===s[f+'1'][0] && s[f+'1'][0]===s[f+'2'][0]);
function guidedSolution(start,algorithm,allowed,key,goal) {
  const queue=[{s:start,path:[]}],seen=new Set([key(start)]);
  for(let i=0;i<queue.length;i++){
    const {s,path}=queue[i];if(goal(s))return path.join(' ');
    for(const move of ['U','U2',"U'",...(allowed(s)?[algorithm]:[])]){
      const next=applyTokens(s,parseNotation(move)),k=key(next);
      if(!seen.has(k)){seen.add(k);queue.push({s:next,path:[...path,move]});}
    }
  }throw Error('No guided solution');
}
const source = 'https://www.cubeskills.com/uploads/pdf/tutorials/the-beginners-method-for-solving-the-rubiks-cube.pdf';
const cases = [];
function add(id, stage, label, algorithm, options={}) {
  const setup = options.setup ?? inverse(algorithm);
  const start = applyTokens(options.baseUp?whiteUp:base,parseNotation(setup));
  const c = {id,stage,label,source,base:options.baseUp?'white-up':'white-down',mode:'setup',setup,algorithm,
    up:options.baseUp?'흰색':'노란색',front:options.baseUp?'초록색':'파란색',camera:{yaw:-Math.PI/4,pitch:Math.PI/6},mask:null,
    instruction:options.instruction||'그림과 같은 방향으로 잡고 공식을 실행하세요.',
    expected:options.expected||'시연의 목표 상태 완성',preserve:options.preserve||[],validation:'엔진 검사 대기', ...options};
  c.startState = start;
  cases.push(c); return c;
}
add('notation-u',0,'U · 윗면 90°','U',{setup:'',expected:'윗면만 시계 방향 90°'});
add('notation-prime',0,"U′ · 반시계 90°","U'",{setup:'',expected:'윗면만 반시계 방향 90°'});
add('notation-double',0,'U2 · 180°','U2',{setup:'',expected:'윗면만 180°'});
add('notation-r',0,'R · 오른쪽 면','R',{setup:'',expected:'오른쪽 면만 시계 방향 90°'});
add('notation-f',0,'F · 앞면','F',{setup:'',expected:'앞면만 시계 방향 90°'});
add('white-cross',1,'마지막 흰 엣지','F2',{baseUp:true,instruction:'흰 엣지를 앞쪽에 두고 F2로 올립니다.',expected:'흰 십자가와 네 옆면 센터 정렬'});
add('flip',1,'큐브 전체 뒤집기','x2',{baseUp:true,setup:'',instruction:'오른쪽 면 회전축으로 큐브 전체를 180° 돌려 잡습니다.',expected:'위 노란색 · 아래 흰색 · 앞 파란색'});
add('corner-right',2,'흰색이 오른쪽',"R U R'",{preserve:['whiteCross'],instruction:'목표 코너를 앞·오른쪽 위에 놓습니다. 흰 스티커는 오른쪽입니다.',expected:'옆면까지 맞는 흰 1층'});
add('corner-front',2,'흰색이 앞쪽',"U R U' R'",{preserve:['whiteCross'],instruction:'목표 코너를 앞·오른쪽 위에 놓습니다. 흰 스티커는 앞쪽입니다.',expected:'옆면까지 맞는 흰 1층'});
add('corner-up',2,'흰색이 위쪽',"R U2 R' U' R U R'",{preserve:['whiteCross'],instruction:'흰색이 위인 코너는 앞·오른쪽 위에서 시작합니다.',expected:'옆면까지 맞는 흰 1층'});
add('middle-right',3,'오른쪽으로 넣기',algs.right,{preserve:['firstLayer'],instruction:'앞쪽 윗엣지의 파란 스티커를 파란 센터에 맞춥니다. 위쪽 빨강은 오른쪽 자리로 갑니다.',expected:'흰 1층과 2층 엣지 정렬'});
add('middle-left',3,'왼쪽으로 넣기',algs.left,{preserve:['firstLayer'],instruction:'앞쪽 윗엣지의 파란 스티커를 파란 센터에 맞춥니다. 위쪽 주황은 왼쪽 자리로 갑니다.',expected:'흰 1층과 2층 엣지 정렬'});
// A reachable wrong-slot case: a middle-layer edge is in the slot with the wrong orientation/position.
add('middle-out',3,'잘못 낀 엣지 꺼내기',algs.right,{setup:[algs.right,algs.right,algs.left,algs.right].join(' '),preserve:['firstLayer'],instruction:'앞·오른쪽의 뒤집힌 엣지에 다른 윗엣지를 넣어 꺼냅니다. 그다음 윗면을 정렬해 다시 넣습니다.',expected:'목표 엣지가 윗층으로 나옴 · 1층 유지',ejection:true});

// Reverse-search only teaching algorithms. Every representative starts from legal whole-piece moves.
function representatives(algorithm, key) {
  const queue=[{s:base,solution:''}], seen=new Set([key(base)]), reps=new Map();
  for(let i=0;i<queue.length;i++) {
    const current=queue[i]; const orbit=orbitKey(current.s,key);
    if(!reps.has(orbit)) reps.set(orbit,current);
    for(const move of ['U',algorithm]) {
      const s=applyTokens(current.s,invertTokens(parseNotation(move))), k=key(s);
      if(!seen.has(k)) {seen.add(k);queue.push({s,solution:move+' '+current.solution});}
    }
    if(queue.length>4000) throw Error('Representative search exceeded teaching scope');
  }
  return [...reps.values()].filter(x=>key(x.s)!==key(base));
}
const edgeOrientKey=s=>geometry.filter(g=>g.position[1]===1 && g.position.filter(v=>v===0).length===1).map(g=>color(s[g.id])===color(base.U4)?'1':'0').join('');
for(const [i,rep] of representatives(algs.cross,edgeOrientKey).entries()) {
  const count=upEdges.filter(id=>color(rep.s[id])===color(base.U4)).length;
  const label=count===0?'점':(color(rep.s.U1)===color(rep.s.U7) && color(rep.s.U1)===color(base.U4)) || (color(rep.s.U3)===color(rep.s.U5) && color(rep.s.U3)===color(base.U4))?'일자':'ㄱ자';
  add('yellow-cross-'+i,4,label,rep.solution.trim(),{preserve:['f2l'],instruction:'윗면 그림의 노란 엣지 위치와 앞(F) 표시를 맞춥니다. 공식 묶음 사이의 U 정렬도 그대로 따라갑니다.',expected:'노란 십자가 · 아래 두 층 유지'});
}
for(const [i,rep] of representatives(algs.sune,orientKey).entries()) {
  const count=upCorners.filter(id=>color(rep.s[id])===color(base.U4)).length;
  add('yellow-face-'+i,5,`${count}개 코너 위 · 유형 ${i+1}`,rep.solution.trim(),{preserve:['f2l','yellowCross'],instruction:'윗면과 옆면의 노란 스티커를 그림과 똑같이 잡습니다. 같은 7수 공식과 U 정렬을 묶음별로 실행합니다.',expected:'노란 면 완성 · 코너 위치는 다음 단계'});
}
const cornerKey = s => cornerGroups.filter(ids=>ids.some(id=>id[0]==='U')).map(ids=>ids.map(id=>s[id]).sort().join('/')).join('|');
for(const [i,rep] of representatives(algs.corners,cornerKey).entries()) {
  const solution=guidedSolution(rep.s,algs.corners,s=>!pairs(s).length||pairs(s).includes('L'),cornerKey,checks.cornersPlaced);
  add('corner-perm-'+i,6,`${pairs(rep.s).length?'색쌍 있음':'색쌍 없음'} · 유형 ${i+1}`,solution,{setup:inverse(rep.solution),preserve:['f2l','yellowFace'],instruction:'맞는 코너 색쌍을 U 정렬로 왼쪽에 둡니다. 없으면 한 번 실행 후 다시 찾습니다. 끝에는 센터와도 정렬합니다.',expected:'네 코너의 위치 정렬 · 엣지는 다음 단계'});
}
add('edge-cycle',7,'맞은 엣지가 뒤에 있음',algs.edges,{preserve:['f2l','yellowFace','cornersPlaced'],instruction:'맞은 엣지를 뒤(B)에 두고 나머지 세 엣지를 순환시킵니다.',expected:'여섯 면 완성'});
add('edge-cycle-twice',7,'반대 순환 · 두 번 실행',algs.edges+' '+algs.edges,{preserve:['f2l','yellowFace','cornersPlaced'],instruction:'맞은 엣지는 뒤에 유지합니다. 한 번 뒤에도 안 맞으면 같은 공식을 한 번 더 합니다.',expected:'여섯 면 완성'});
// A no-block PLL reached by two different conjugate cycles; compute an explicit solving path.
const noBlockSolution = algs.edges+" U "+algs.edges+" U'";
const noBlockStart=applyTokens(base,parseNotation(inverse(noBlockSolution)));
const edgeKey=s=>geometry.filter(g=>g.position[1]===1).map(g=>s[g.id]).join('/');
const guidedEdges=guidedSolution(noBlockStart,algs.edges,s=>!blocks(s).length||blocks(s).includes('B'),edgeKey,checks.solved);
add('edge-no-block',7,'맞은 엣지가 없음',guidedEdges,{setup:inverse(noBlockSolution),preserve:['f2l','yellowFace','cornersPlaced'],instruction:'먼저 한 번 실행합니다. U 정렬로 맞는 윗줄을 뒤로 보낸 뒤 다시 실행합니다. 끝에는 센터와 정렬합니다.',expected:'마지막 U 정렬까지 여섯 면 완성'});
add('final-align',7,'마지막 U 정렬',"U'",{preserve:['f2l','yellowFace'],instruction:'위쪽 한 층을 돌려 네 옆면의 센터 색과 맞춥니다.',expected:'여섯 면 완성'});

for(const c of cases) {
  const unit = c.stage===4?algs.cross:c.stage===5?algs.sune:c.stage===6?algs.corners:c.stage===7?algs.edges:null;
  c.groups=unit?c.algorithm.replaceAll(unit,'|'+unit+'|').split('|').map(s=>s.trim()).filter(Boolean):[c.algorithm];
  delete c.startState;
}
if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url){
  await writeFile(new URL('../cases.json',import.meta.url),JSON.stringify(cases,null,2)+'\n');
  console.log(`Created ${cases.length} legal teaching cases`);
}
