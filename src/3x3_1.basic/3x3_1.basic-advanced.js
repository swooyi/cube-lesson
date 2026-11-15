import {solvedState,identityState,applyTokens,parseNotation,invertTokens,cubeGeometry} from '../../vendor/cube/cube-engine.js';
import {lessonCube,lessonCamera,highlightStickers} from './3x3_1.basic-lessons.js';
import {renderTurnDiagram,moveLabel} from '../shared/renderer.js';
const twist="R U R' U'",leftTwist="L' U' L U";
const rightInsert="U R U' R' y U' L' U L y'";
const leftInsert="U' L' U L y' U R U' R' y";
const cornerPerm="x' R U' R D2 R' U R D2 R2 x";
const edgeRight=`${twist} ${leftTwist} U R U' R' U' L' U L`;
const edgeLeft=`${leftTwist} ${twist} U' L' U L U R U' R'`;
const repeat=(s,n)=>Array(n).fill(s).join(' ');
const advancedEnd=applyTokens(solvedState(),parseNotation('x2'));
const grey='#424242';
const geometryById=Object.fromEntries(cubeGeometry().map(s=>[s.id,s]));
export const advancedInfo={
 3:{goal:'흰 코너의 세 색을 센터 사이에 맞춥니다.',tips:['흰색 아래 · 대상 코너를 앞·오른쪽에 놓습니다.','트위스트 네 동작을 한 묶음으로 끝내고 확인합니다.'],complete:'흰 면과 옆면의 1층 색이 센터에 맞습니다.'},
 4:{goal:'노란색이 없는 엣지를 2층에 넣습니다.',tips:['엣지의 옆 색을 센터에 맞추고 갈 방향을 봅니다.','역트위스트 → 돌려 잡기 → 반대손 역트위스트 순서입니다.'],complete:'2층 엣지가 두 센터 사이에 맞고 흰 1층이 유지됩니다.'},
 5:{goal:'노란 엣지만 보고 십자가를 만듭니다.',tips:['일자는 가로, ㄱ자는 앞·오른쪽으로 놓습니다.','점이면 일자 공식 후 모양을 보고 다시 정렬합니다.'],complete:'노란 센터와 엣지 네 개가 십자가를 이룹니다.'},
 6:{goal:'뒤집어서 노란 코너의 방향을 맞춥니다.',tips:['흰색 위로 뒤집고 오른쪽 아래 앞 코너를 처리합니다.','트위스트를 끝까지 실행합니다. 다음 코너는 D층만 돌려 가져옵니다.','도중에 흐트러져도 잡는 방향을 유지하고 모든 코너를 처리합니다.'],complete:'노란 면과 아래 두 층이 복구됩니다. 노란색 위로 돌아옵니다.'},
 7:{goal:'노란색 위 · 같은 색 코너 쌍을 앞에 놓습니다.',tips:['위에 보기 x′ → 코너 공식 순서입니다.','색쌍이 없으면 한 번 실행하고, 생긴 쌍을 앞으로 다시 잡습니다.'],complete:'윗층 코너가 제자리에 있습니다. 엣지는 다음에 맞춥니다.'},
 8:{goal:'맞은 면을 앞으로 두고 남은 엣지를 순환시킵니다.',tips:['예외형은 아무 방향에서 한 번 실행하고 결과를 봅니다.','새로 맞은 면을 앞으로 다시 잡은 뒤 다음 공식을 실행합니다.'],complete:'마지막 정렬까지 마치면 여섯 면이 완성됩니다.'}
};
function relevant(step,id,target=null){
 const p=geometryById[id].position,nonzero=p.filter(Boolean).length;
 if(nonzero===1)return true;
 if(step===3&&nonzero===2&&p[1]===-1)return true;
 if(step===4&&p[1]===-1)return true;
 if(step>=5&&p[1]<1)return true;
 if(step>=6&&id[0]==='U'&&[1,3,5,7].includes(Number(id.slice(1))))return true;
 if(step>=7&&id[0]==='U')return true;
 if(step===3)return p.join(',')==='1,-1,1';
 if(step===4)return target?p.join(',')===target:p.join(',')==='1,0,1'||p.join(',')==='-1,0,1';
 if(step===5)return id[0]==='U'&&nonzero===2&&p[1]===1;
 if(step===6||step===7)return nonzero===3&&p[1]===1;
 return step===8||p[1]===1;
}
function makeAdvanced(id,step,label,groups,start=null){
 const tokens=groups.flatMap(g=>parseNotation(g[1]));
 start=start||applyTokens(advancedEnd,invertTokens(tokens));
 const end=applyTokens(start,tokens),origins=applyTokens(identityState(),invertTokens(tokens));
 const masked=Object.fromEntries(Object.entries(start).map(([key,color])=>[key,relevant(step,origins[key],step===4?(id.includes('left')?'-1,0,1':'1,0,1'):null)?color:grey]));
 let index=0;const captions=['그림과 같은 방향으로 잡습니다.'],boundaries=[],pauses=[];
 for(const [name,notation,pause] of groups){const ts=parseNotation(notation);boundaries.push({name,start:index,end:index+ts.length});for(const t of ts){captions.push(`${name} · ${moveLabel(t)}${t.turns===3?'′':t.turns===2?'2':''}`);index++;}if(pause)pauses.push(index);}
 return {id,step,label,tokens,start,end,masked,captions,boundaries,pauses,camera:{...lessonCamera},complete:advancedInfo[step].complete};
}
const group=(name,alg,pause=false)=>[name,alg,pause];
export const advancedCases={
 3:[1,3,5].map((n,i)=>makeAdvanced('corner-'+n,3,['흰색 오른쪽 · 1회','흰색 위 · 3회','흰색 앞 · 5회'][i],Array.from({length:n},(_,j)=>group(`트위스트 ${j+1}/${n}`,twist)))),
 4:[makeAdvanced('insert-right',4,'오른쪽 삽입',[group('오른손 역트위스트',"U R U' R'"),group('오른쪽 보기','y'),group('왼손 역트위스트',"U' L' U L"),group('원래 방향','y\'')]),makeAdvanced('insert-left',4,'왼쪽 삽입',[group('왼손 역트위스트',"U' L' U L"),group('왼쪽 보기',"y'"),group('오른손 역트위스트',"U R U' R'"),group('원래 방향','y')])],
 5:[makeAdvanced('cross-line',5,'일자',[group('앞면', 'F'),group('트위스트',twist),group('앞면 복귀',"F'")]),makeAdvanced('cross-elbow',5,'ㄱ자',[group('앞 두 층','f'),group('트위스트',twist),group('앞 두 층 복귀',"f'")])],
 6:[makeAdvanced('orient-corners',6,'두 코너 방향 맞추기 · 전체 과정',[group('흰색 위로 뒤집기','x2'),group('첫 코너 · 트위스트 2회',repeat(twist,2)),group('다음 코너로','D'),group('다음 코너 · 트위스트 4회',repeat(twist,4)),group('아랫층 정렬',"D'"),group('노란색 위로 복귀','x2')])],
 7:[makeAdvanced('perm-corners',7,'같은 색 코너 쌍 있음',[group('위에 보기',"x'"),group('코너 위치 정렬',"R U' R D2 R' U R D2 R2"),group('돌아오기','x')])],
 8:[makeAdvanced('edge-right',8,'안 비슷한 색이 오른쪽',[group('오른손 트위스트',twist),group('왼손 트위스트',leftTwist),group('오른손 역트위스트',"U R U' R'"),group('왼손 역트위스트',"U' L' U L")]),makeAdvanced('edge-left',8,'안 비슷한 색이 왼쪽',[group('왼손 트위스트',leftTwist),group('오른손 트위스트',twist),group('왼손 역트위스트',"U' L' U L"),group('오른손 역트위스트',"U R U' R'")])]
};
advancedCases[3].push(makeAdvanced('corner-out',3,'1층에 뒤틀린 코너 꺼내고 넣기',[group('위로 꺼내기',twist),group('다시 넣기',twist)]));
advancedCases[4].push(
 makeAdvanced('edge-wrong-slot',4,'다른 위치에 들어간 엣지',[group('앞·왼쪽 엣지 꺼내기',leftInsert,true),group('옆 색을 센터에 맞추기','U2',true),group('오른쪽 제자리에 넣기',rightInsert)]),
 makeAdvanced('edge-out',4,'제자리에서 뒤집힌 엣지',[group('뒤집힌 엣지 꺼내기',rightInsert,true),group('옆 색을 센터에 맞추기','U2',true),group('바른 방향으로 다시 넣기',rightInsert)])
);
advancedCases[4][2].camera={yaw:Math.PI/6,pitch:.52};
// Find the U alignment that makes the dot case, rather than assuming a grip.
for(const align of ['', 'U', 'U2', "U'"]){const c=makeAdvanced('cross-dot',5,'점 → ㄱ자 → 십자가',[group('일자 공식',`F ${twist} F'`,true),group('ㄱ자 정렬',align),group('ㄱ자 공식',`f ${twist} f'`)]);if([1,3,5,7].every(i=>c.start['U'+i]!==c.start.U4)){advancedCases[5].push(c);break;}}
function solvedColors(state){return Object.entries(state).every(([id,color])=>color===state[id[0]+'4']);}
// Z/H are actual edge permutations with all corners and lower layers solved.
const edgeSlots=[['U1','B1'],['U3','L1'],['U5','R1'],['U7','F1']];
for(const [id,label,perm] of [['h','예외형 1',[3,2,1,0]],['z','예외형 2',[1,0,3,2]]]){
 const start={...advancedEnd};edgeSlots.forEach((ids,i)=>ids.forEach((key,j)=>start[key]=advancedEnd[edgeSlots[perm[i]][j]]));
 const groups=[group('먼저 한 번 실행',edgeRight,true)];let work=applyTokens(start,parseNotation(edgeRight));let turns=0;
 while(work.F1!==work.F4&&turns<4){work=applyTokens(work,parseNotation('y'));turns++;}
 if(turns)groups.push(group('맞은 면을 앞으로 다시 잡기',turns===3?"y'":turns===2?'y2':'y'));
 for(let n=0;!solvedColors(work)&&n<2;n++){groups.push(group('다시 잡은 뒤 실행',edgeRight));work=applyTokens(work,parseNotation(edgeRight));}
 advancedCases[8].push(makeAdvanced('edge-'+id,8,label+' · 한 번 후 다시 잡기',groups,start));
}
// Construct a no-headlights case by composition, selecting the required regrip.
for(const u of ['U','U2',"U'"]){
 const groups=[group('색쌍 만들기',cornerPerm,true),group('다시 정렬',u),group('코너 정렬',cornerPerm),group('정렬 복귀',parseNotation(u)[0].turns===3?'U':u==='U2'?'U2':"U'")];
 const c=makeAdvanced('corners-none',7,'같은 색 코너 쌍 없음',groups);
 if(['F','R','B','L'].every(f=>c.start[f+'0']!==c.start[f+'2'])){advancedCases[7].push(c);break;}
}
// Keep the original starting cases, ending in the tilted grip without a final x return.
for(let i=0;i<advancedCases[7].length;i++){
 const c=advancedCases[7][i],last=c.tokens.findLastIndex(t=>t.move==='x'&&t.turns===1);
 const tokens=c.tokens.filter((_,j)=>j!==last).map((t,j)=>j<last?t:{...t,move:t.move==='U'?'F':t.move});
 const groups=c.boundaries.map(g=>[g.name,tokens.slice(g.start-(g.start>last?1:0),g.end-(g.end>last?1:0)).map(t=>t.move+(t.turns===3?"'":t.turns===2?'2':'')).join(' '),c.pauses.includes(g.end)]).filter(g=>g[1]);
 advancedCases[7][i]={...makeAdvanced(c.id,7,c.label,groups,c.start),masked:c.masked};
}
export function advancedColors(c,index){return c.step===8&&index===c.tokens.length?c.end:applyTokens(c.masked,c.tokens.slice(0,index));}
export function advancedGoal(step,c=null){if(step===8)return {...advancedEnd};return Object.fromEntries(Object.entries(advancedEnd).map(([id,color])=>[id,relevant(step,id,step===4&&c?(c.id.includes('left')?'-1,0,1':'1,0,1'):null)?color:grey]));}
export function formulaStrip(c,offset=0){return `<div class="formula-strip">${c.tokens.map((t,i)=>`<span class="move-card" data-move-index="${i+offset}"><span data-turn="${moveLabel(t)}${t.turns===3?"'":t.turns===2?'2':''}"></span><small>${moveLabel(t)}${t.turns===3?'′':t.turns===2?'2':''}</small></span>`).join('')}</div>`;}
export function simulatorFormula(c){
 if(!c.boundaries)return formulaStrip(c);
 const block=(name,start,end)=>`<div class="sim-formula-group" data-group-start="${start}" data-group-end="${end}"><b>${name}</b>${formulaStrip({tokens:c.tokens.slice(start,end)},start)}</div>`;
 return `<div class="sim-formula">${c.boundaries.map((g,index)=>{
  const length=g.end-g.start;
  if(c.step===8&&length===16){const names=['오른손 트위스트','왼손 트위스트','오른손 역트위스트','왼손 역트위스트'];return `<section class="sim-formula-phase"><h3>${g.name}</h3><div class="sim-formula-grid">${names.map((name,i)=>block(`${i+1}. ${name}`,g.start+i*4,g.start+(i+1)*4)).join('')}</div></section>`;}
  if(c.step===7&&length>=10){const start=g.start;return `<section class="sim-formula-phase"><h3>${g.name}</h3><div class="sim-formula-grid">${block('위에 보기',start,start+1)}${block('1. 네 동작',start+1,start+5)}${block('2. 네 동작',start+5,start+9)}${block('3. R2',start+9,start+10)}${length===11?block('다시 잡기',start+10,g.end):''}</div></section>`;}
  if(c.step===7&&length===9)return `<section class="sim-formula-phase"><h3>${g.name}</h3><div class="sim-formula-grid">${block('1. 네 동작',g.start,g.start+4)}${block('2. 네 동작',g.start+4,g.start+8)}${block('3. R2',g.start+8,g.end)}</div></section>`;
  if(c.step<=6){
   const parts=[];let at=g.start;
   const patterns=[['오른손 트위스트',twist],['왼손 트위스트',leftTwist],['오른손 역트위스트',"U R U' R'"],['왼손 역트위스트',"U' L' U L"]].map(([name,notation])=>[name,parseNotation(notation)]);
   while(at<g.end){const match=patterns.find(([,ts])=>at+ts.length<=g.end&&ts.every((t,j)=>t.move===c.tokens[at+j].move&&t.turns===c.tokens[at+j].turns));const size=match?4:1,t=c.tokens[at],name=match?match[0]:/^[xyz]$/.test(t.move)?'돌려 잡기':length===1?g.name:'면 회전';parts.push(block(`${parts.length+1}. ${name}`,at,at+size));at+=size;}
   return `<section class="sim-formula-phase"><h3>${g.name}</h3><div class="sim-formula-grid">${parts.join('')}</div></section>`;
  }
  return block(`${index+1}. ${g.name}`,g.start,g.end);
 }).join('')}</div>`;
}
const twistGroups=c=>`<div class="twist-groups">${c.boundaries.map((g,i)=>`<div class="twist-group"><b>${i+1}. ${g.name}</b>${formulaStrip({tokens:c.tokens.slice(g.start,g.end)})}</div>`).join('')}</div>`;
const studyFigure=(caseIndex,caption,at=0,view='cube')=>`<figure><div data-study-case="${caseIndex}" data-study-at="${at}" data-study-view="${view}"></div><figcaption>${caption}</figcaption></figure>`;
const moveNotations={'아랫층 정렬':"D'",'노란색 위로 복귀':'x2','오른손 트위스트':twist,'왼손 트위스트':leftTwist,'오른손 역트위스트':"U R U' R'",'왼손 역트위스트':"U' L' U L",'오른쪽 보기':'y','왼쪽 보기':"y'",'F':'F','F′':"F'",'f':'f','f′':"f'",'위에 보기 x′':"x'",'R U′ R D2':"R U' R D2",'R′ U R D2':"R' U R D2",'R2':'R2','맞으면 D층 이동':'D','ㄱ자 정렬':'U2'};
const studyMoves=groups=>`<div class="study-moves">${groups.map(g=>`<span>${g}${moveNotations[g]?formulaStrip({tokens:parseNotation(moveNotations[g])}):''}</span>`).join('<b>→</b>')}</div>`;

export function advancedHtml(item){
 const step=item.step,info=advancedInfo[step];let body='';
 if(step===3)body=`<h2>1. 코너를 찾고, 들어갈 자리를 정합니다</h2><ol><li>흰색을 아래로 두고, 3층에서 흰색이 있는 코너를 찾습니다.</li><li>흰색이 아닌 나머지 두 색(예시에서는 빨강, 파랑)의 센터가 있는 면이 앞과 오른쪽에 오도록 큐브를 잡습니다.</li><li>윗층을 돌려 코너를 두 센터 사이의 자리 바로 위에 놓습니다.</li></ol><div class="study-grid study-setup"><figure><div data-study-case="0" data-study-at="0" data-study-view="cube" data-study-setup></div><figcaption>대상 코너와 두 센터 찾기</figcaption></figure><figure><div data-study-case="0" data-study-at="0" data-study-view="cube"></div><figcaption>윗층을 돌려 앞·오른쪽 자리 위로</figcaption></figure> </div><h2>2. 흰색 방향을 보고 트위스트를 반복합니다</h2><div class="study-grid three">${studyFigure(0,'흰색 오른쪽 · 1회')}${studyFigure(1,'흰색 위 · 3회')}${studyFigure(2,'흰색 앞 · 5회')}</div>${studyMoves(['오른손 트위스트','코너 확인','필요하면 다시 반복'])}<p><b>올 · 밀 · 내 · 땡</b> 네 동작을 끝까지 실행한 다음 확인합니다.<br>흰색만 아래로 향하는 것이 아니라, 코너의 옆 색도 센터와 맞아야 합니다.</p><aside class="corner-recovery"><div class="study-grid">${studyFigure(3,'1층에 뒤틀린 코너')}</div><div><b>흰 코너가 1층에 잘못 들어가 있다면</b><p>그 코너를 앞·오른쪽에 두고 트위스트로 위로 꺼낸 뒤 다시 넣습니다. 그림의 시뮬레이터에서 확인합니다.</p></div></aside>`;
 if(step===4)body=`<h2>1. 노란색 없는 엣지를 찾습니다</h2><ol><li>3층에서 두 색에 노란색이 없는 엣지를 찾습니다.</li><li>엣지의 옆면 색을 같은 색 센터에 맞추고 그 면을 앞으로 잡습니다.</li><li>엣지의 윗면 색이 오른쪽 센터와 같으면 오른쪽, 왼쪽 센터와 같으면 왼쪽으로 넣습니다.</li></ol><h2>2. 갈 방향에 맞춰 두 묶음을 실행합니다</h2><div class="study-grid"><section><h3>오른쪽으로 넣기</h3>${studyFigure(0,'윗면 색 = 오른쪽 센터 색')}${twistGroups(advancedCases[4][0])}</section><section><h3>왼쪽으로 넣기</h3>${studyFigure(1,'윗면 색 = 왼쪽 센터 색')}${twistGroups(advancedCases[4][1])}</section></div><p><b>역트위스트: 밀 · 올 · 땡 · 내</b><br>‘오른쪽 보기’는 큐브 전체를 돌려 오른쪽 면을 새 앞면으로 잡는 동작입니다. 왼쪽 보기도 같은 방식입니다.</p><h2>3. 2층에 잘못 들어간 엣지는 먼저 꺼냅니다</h2><div class="study-grid edge-recovery"><section><h3>다른 위치에 들어간 경우</h3>${studyFigure(2,'앞·왼쪽에서 꺼내 오른쪽 제자리로')}</section><section><h3>제자리에서 뒤집힌 경우</h3>${studyFigure(3,'앞·오른쪽에서 꺼내 바른 방향으로')}</section></div><p>꺼낸 후 올바른 위치에서 다시 공식을 사용합니다.</p>`;
 if(step===5)body=`<h2>윗면의 노란 엣지만 보고 모양을 고릅니다</h2><p>노란색을 위로 둡니다. 코너 색과 엣지의 옆 색은 아직 맞지 않아도 됩니다.<br>회색으로 표시한 부분은 신경 쓰지 않고, 윗면의 노란 엣지 모양을 봅니다.</p><div class="study-grid three"><section><h3>① 일자</h3>${studyFigure(0,'가로로 놓습니다',0,'cube')}${twistGroups(advancedCases[5][0])}</section><section><h3>② ㄱ자</h3>${studyFigure(1,'앞·오른쪽으로 놓습니다',0,'cube')}${twistGroups(advancedCases[5][1])}</section><section><h3>③ 점</h3>${studyFigure(2,'① 실행 후 모양 확인',0,'cube')}<p>① 일자 공식 → ㄱ자 정렬 → ② ㄱ자 공식</p>${formulaStrip({tokens:advancedCases[5][2].tokens.slice(advancedCases[5][2].boundaries[1].start,advancedCases[5][2].boundaries[1].end)})}</section></div><h2>F와 소문자 f는 돌리는 층 수가 다릅니다</h2><div class="study-tool"><div class="study-turns"><figure><div data-turn="F"></div><figcaption>F · 앞 한 층</figcaption></figure><figure><div data-turn="f"></div><figcaption>f · 앞 두 층 함께</figcaption></figure></div><p>앞면을 돌리고 → 트위스트 한 묶음 → 처음 돌린 면을 반대로 되돌립니다.<br>점에서 ①을 실행했다면, 생긴 ㄱ자를 앞·오른쪽으로 정렬한 뒤 ②를 실행합니다.</p></div><aside><b>이미 십자가라면</b><p>이 단계의 공식을 실행하지 않고 6단계로 넘어갑니다.</p></aside>`;
 if(step===6){const c=advancedCases[6][0];body=`<h2>1. 뒤집고, 작업할 코너를 고정합니다</h2><p>큐브 전체를 뒤집어 <b>흰색 위 · 노란색 아래</b>로 잡습니다. <span class="grip-formula">${formulaStrip({tokens:parseNotation("x2")})}</span><br>노란색이 아래를 보지 않는 코너를 <b>오른쪽 아래 앞</b>에 놓습니다.</p><div class="study-grid three">${studyFigure(0,'뒤집기 전 · 노란색 위')}${studyFigure(0,'굵은 테두리 · 작업할 코너',1,'below')}${studyFigure(0,'D층만 돌려 다음 코너 이동',c.boundaries[2].end,'below')}</div><h2>2. 한 코너를 마치고, 다음 코너로 반복합니다</h2>${studyMoves(['오른손 트위스트','노란색이 아래인지 확인','맞으면 D층 이동'])}<ol><li>노란색이 아래를 볼 때까지 트위스트를 반복합니다. 매번 네 동작을 모두 끝냅니다.</li><li>맞춘 뒤에는 <b>아랫층 D만</b> 돌려 다음 코너를 오른쪽 아래 앞으로 가져옵니다.</li><li>모든 코너를 처리한 뒤 아랫층을 정렬하고, x2로 다시 뒤집어 노란색을 위로 둡니다. ${studyMoves(['아랫층 정렬','노란색 위로 복귀'])}</li></ol><aside><b>중간에 다른 부분이 흐트러져도 계속합니다</b><p>코너마다 큐브 전체를 다시 잡거나, 맞추려고 다른 면을 돌리지 않습니다. 잡는 방향을 유지하고 모든 코너를 처리하면 앞서 맞춘 부분도 복구됩니다.</p></aside>`;}
 if(step===7)body=`<h2>1. 같은 면의 양 끝 코너 색을 비교합니다</h2><p>흰색 아래 · 노란색 위로 잡습니다. 옆면 윗줄의 <b>양 끝 코너</b>를 비교합니다.<br>가운데 엣지 색은 달라도 괜찮습니다. 같은 색 코너 쌍이 있으면 그 면을 앞으로 잡습니다.</p><div class="study-grid">${studyFigure(0,'쌍 있음 · 같은 색 두 코너를 앞으로',0,'cube')}${studyFigure(1,'쌍 없음 · 한 번 실행해 쌍 만들기',0,'cube')}</div><h2>2. 위에 보고, 코너 공식을 실행합니다</h2>${studyMoves(['위에 보기 x′','R U′ R D2','R′ U R D2','R2'])}<p>위에 보기: 큐브 전체를 R′ 방향으로 돌려 잡습니다.<br><b>올리고 · 당기고 · 올리고 · 아래 반 바퀴</b><br><b>내리고 · 밀고 · 올리고 · 아래 반 바퀴 · 오른쪽 반 바퀴</b></p><aside><b>같은 색 쌍이 없다면 두 번에 나누어 실행합니다</b><p>어느 방향에서든 한 번 실행 → 생긴 같은 색 쌍 확인 → 그 면을 앞으로 다시 잡기 → 공식을 한 번 더 실행합니다. 마지막에는 노란 면이 있는 층을 센터에 맞춥니다.</p><div class="alignment-options">기울인 자세에서 정렬 ${formulaStrip({tokens:parseNotation("F F2 F'")})}</div></aside>`;
 if(step===8)body=`<h2>맞은 면을 앞으로 두고, 엣지가 갈 곳을 봅니다</h2><p>노란색을 위로 두고, 옆면 윗줄의 세 색이 같은 면을 앞으로 잡습니다. 색 띠의 가운데 엣지가<br>같은 색 센터 쪽으로 이동하도록 공식을 고릅니다.</p><div class="study-grid edge-cases"><section><h3>① 안 비슷한 색이 오른쪽</h3>${studyFigure(0,'',0,'cube')}${twistGroups(advancedCases[8][0])}</section><section><h3>② 안 비슷한 색이 왼쪽</h3>${studyFigure(1,'',0,'cube')}${twistGroups(advancedCases[8][1])}</section><section><h3>③ 예외형 1 · 마주 보는 엣지 교환</h3>${studyFigure(2,'맞은 면 없음 · 한 번 실행 후 다시 잡기',0,'cube')}</section><section><h3>④ 예외형 2 · 이웃한 엣지 교환</h3>${studyFigure(3,'맞은 면 없음 · 한 번 실행 후 다시 잡기',0,'cube')}</section></div><p>‘오른손·왼손’은 트위스트, ‘역’은 역트위스트를 뜻합니다.<br><b>엣지의 옆 색과 같은 색 센터가 있는 자리</b>를 비교합니다.</p><aside><b>예외형은 두 번에 나누어 확인합니다</b><p>한 번 실행 → 새로 맞은 면을 앞으로 다시 잡기 → 남은 이동 방향에 맞는 공식 실행. 각 그림의 시뮬레이터에서 전체 과정을 볼 수 있습니다.</p><div class="alignment-options">다시 잡기 ${formulaStrip({tokens:parseNotation("y y2 y'")})}</div></aside>`;
 return `<div class="advanced-lesson study-lesson${step===4?' insert-lesson':''} stage-${step}"><p class="lesson-goal">${info.goal}</p>${body}<div class="study-complete"><b>완료 확인</b> · ${info.complete}</div></div>`;
}
function studyTop(colors,arrows=false,cornerPair=false,symbols=false){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox',arrows?'20 10 200 220':'0 0 240 240');svg.setAttribute('aria-label','위에서 본 큐브 · 아래쪽이 앞면 F');
 const rect=(x,y,w,h,color,highlight=false)=>{const e=document.createElementNS(ns,'rect');for(const [k,v] of Object.entries({x,y,width:w,height:h,fill:color==='#2c2d2d'?grey:color,stroke:highlight?'#a82926':'#526174','stroke-width':highlight?3:1.5}))e.setAttribute(k,v);svg.append(e);};
 for(let i=0;i<9;i++)rect(60+i%3*40,50+Math.floor(i/3)*40,40,40,colors['U'+i]);
 for(let i=0;i<3;i++){rect(60+i*40,172,40,arrows?26:18,colors['F'+i],cornerPair&&i!==1);rect(60+(2-i)*40,arrows?22:30,40,arrows?26:18,colors['B'+i]);rect(182,50+(2-i)*40,arrows?26:18,40,colors['R'+i]);rect(arrows?32:40,50+i*40,arrows?26:18,40,colors['L'+i]);}
 const label=document.createElementNS(ns,'text');label.setAttribute('x','120');label.setAttribute('y','216');label.setAttribute('text-anchor','middle');label.setAttribute('font-size','15');label.textContent='앞 F';svg.append(label);
 if(symbols)for(const [face,x,y] of [['U',120,116],['F',120,234],['B',120,22],['L',24,116],['R',216,116]]){const text=document.createElementNS(ns,'text');for(const [key,value] of Object.entries({x,y,'text-anchor':'middle','font-size':16,'font-weight':700,'data-face-symbol':face,fill:'#203049',stroke:'#fff','stroke-width':2,'paint-order':'stroke'}))text.setAttribute(key,value);text.textContent=face;svg.append(text);}
 if(arrows){const slots=[['B',[120,45]],['L',[55,110]],['R',[185,110]],['F',[120,175]]];for(const [face,from] of slots){const destination=slots.find(([f])=>colors[face+'1']===colors[f+'4']);if(!destination||destination[0]===face)continue;const to=destination[1],mid=[120-(to[1]-from[1])*.18,110+(to[0]-from[0])*.18],t=.88,end=from.map((v,i)=>(1-t)*(1-t)*v+2*(1-t)*t*mid[i]+t*t*to[i]),v=end.map((n,i)=>n-((1-t)*from[i]+t*mid[i])),len=Math.hypot(...v),dx=v[0]/len,dy=v[1]/len;const path=document.createElementNS(ns,'path');path.setAttribute('d','M'+from.join(',')+' Q'+mid.join(',')+' '+end.join(','));path.setAttribute('fill','none');path.setAttribute('stroke','#203049');path.setAttribute('stroke-width','4');const halo=path.cloneNode();halo.setAttribute('stroke','#fff');halo.setAttribute('stroke-width','7');svg.append(halo,path);const head=document.createElementNS(ns,'polygon');head.setAttribute('points',[end,[end[0]-12*dx-6*dy,end[1]-12*dy+6*dx],[end[0]-12*dx+6*dy,end[1]-12*dy-6*dx]].map(p=>p.join(',')).join(' '));head.setAttribute('fill','#203049');head.setAttribute('stroke','#fff');head.setAttribute('stroke-width','1');svg.append(head);}}
 return svg;
}
export function turnDiagram(token){return renderTurnDiagram(token);}
export function fillAdvanced(article,item,c,symbols){
 for(const holder of article.querySelectorAll('[data-study-case]')){
  const example=advancedCases[item.step][Number(holder.dataset.studyCase)],at=Number(holder.dataset.studyAt),view=holder.dataset.studyView;let colors=advancedColors(example,at);
  if(holder.hasAttribute('data-study-setup'))colors=applyTokens(colors,parseNotation("U'"));
  if(item.step===5&&view==='top')colors=Object.fromEntries(Object.entries(colors).map(([id,color])=>[id,id[0]==='U'&&color==='#fff100'?color:grey]));
  holder.append(view==='top'||view==='arrows'?studyTop(colors,view==='arrows',item.step===7,symbols):lessonCube(colors,view==='below'?{yaw:-Math.PI/6,pitch:-.55}:example.camera,null,symbols));
  if(item.step===6&&view==='below')highlightStickers(holder.querySelector('svg'),['D2','F8','R6'],'data-study-target');
  if(item.step===4&&Number(holder.dataset.studyCase)<2){addInsertionArrow(holder.querySelector('svg'),Number(holder.dataset.studyCase)===1);const label=document.createElement('small');label.className='insertion-label';label.textContent=Number(holder.dataset.studyCase)===1?'곡선 화살표: 왼쪽 빈자리로':'곡선 화살표: 오른쪽 빈자리로';holder.parentElement.querySelector('figcaption').append(label);}
 }

 for(const holder of article.querySelectorAll('[data-turn]'))holder.append(turnDiagram(parseNotation(holder.dataset.turn)[0]));
 for(const holder of article.querySelectorAll('[data-advanced-state]'))holder.append(lessonCube(advancedColors(c,Number(holder.dataset.advancedState)),c.step===6&&Number(holder.dataset.advancedState)>0&&Number(holder.dataset.advancedState)<c.tokens.length?{yaw:-Math.PI/6,pitch:-.55}:lessonCamera,null,symbols));
 for(const holder of article.querySelectorAll('[data-advanced-goal]'))holder.append(lessonCube(advancedGoal(Number(holder.dataset.advancedGoal),c),{yaw:-Math.PI/6,pitch:item.step<=4?-.55:.55},null,symbols));
}

function addInsertionArrow(svg,left){
 const ns='http://www.w3.org/2000/svg';
 const center=id=>{const points=svg.querySelector('[data-sticker="'+id+'"]')?.getAttribute('points').trim().split(/\s+/).map(p=>p.split(',').map(Number));return points?[0,1].map(i=>points.reduce((sum,p)=>sum+p[i],0)/points.length):null;};
 const from=center('U7'),to=center(left?'F3':'F5');if(!from||!to)return;
 if(left){const edge=svg.querySelector('[data-sticker="F3"]').getAttribute('points').trim().split(/\s+/).map(p=>p.split(',').map(Number)).sort((a,b)=>a[0]-b[0]).slice(0,2);to[0]=(edge[0][0]+edge[1][0])/2;to[1]=(edge[0][1]+edge[1][1])/2;}
 const sign=left?-1:1,control=[to[0]+sign*135,to[1]-110];
 const path=document.createElementNS(ns,'path');path.setAttribute('d',`M${from} Q${control} ${to}`);path.setAttribute('fill','none');path.setAttribute('stroke','#fff');path.setAttribute('stroke-width','14');path.setAttribute('stroke-linecap','round');path.setAttribute('data-insertion-arrow',left?'left':'right');svg.append(path);
 const line=path.cloneNode();line.removeAttribute('data-insertion-arrow');line.setAttribute('stroke','#101820');line.setAttribute('stroke-width','10');svg.append(line);
 const angle=Math.atan2(to[1]-control[1],to[0]-control[0]),dx=Math.cos(angle),dy=Math.sin(angle),head=document.createElementNS(ns,'polygon');head.setAttribute('points',[to,[to[0]-25*dx-12*dy,to[1]-25*dy+12*dx],[to[0]-25*dx+12*dy,to[1]-25*dy-12*dx]].map(p=>p.join(',')).join(' '));head.setAttribute('fill','#101820');head.setAttribute('stroke','#fff');head.setAttribute('stroke-width','3');svg.append(head);
 const front=center('F4'),label=document.createElementNS(ns,'text');for(const [key,value] of Object.entries({x:front[0],y:front[1],'text-anchor':'middle','dominant-baseline':'central','font-size':30,'font-weight':700,fill:'#203049',stroke:'#fff','stroke-width':4,'paint-order':'stroke','data-front-label':''}))label.setAttribute(key,value);label.textContent='앞';svg.append(label);
 svg.setAttribute('viewBox','80 -30 560 480');
}
