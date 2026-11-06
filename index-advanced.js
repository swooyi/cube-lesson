import {solvedState,identityState,applyTokens,parseNotation,invertTokens,cubeGeometry} from './vendor/cube/cube-engine.js';
import {lessonCube,lessonCamera} from './index-lessons.js';
import {cubeTurnAxis,cubeLayerMoves,rotateCubePoint} from './vendor/cube/cube-simulator-model.js';
const twist="R U R' U'",leftTwist="L' U' L U";
const rightInsert="U R U' R' y U' L' U L y'";
const cornerPerm="x' R U' R D2 R' U R D2 R2 x";
const edgeRight=`${twist} ${leftTwist} U R U' R' U' L' U L`;
const edgeLeft=`${leftTwist} ${twist} U' L' U L U R U' R'`;
const repeat=(s,n)=>Array(n).fill(s).join(' ');
const advancedEnd=applyTokens(solvedState(),parseNotation('x2'));
const grey='#dce2e8';
const geometryById=Object.fromEntries(cubeGeometry().map(s=>[s.id,s]));
export const advancedInfo={
 3:{goal:'흰 코너의 세 색을 센터 사이에 맞춰요.',tips:['흰색 아래 · 대상 코너를 앞·오른쪽에 놓아요.','트위스트 네 동작을 한 묶음으로 끝내고 확인해요.'],complete:'흰 면과 옆면의 1층 색이 센터에 맞아요.'},
 4:{goal:'노란색이 없는 엣지를 2층에 넣어요.',tips:['엣지의 옆 색을 센터에 맞추고 갈 방향을 봐요.','역트위스트 → 돌려 잡기 → 반대손 역트위스트 순서예요.'],complete:'2층 엣지가 두 센터 사이에 맞고 흰 1층이 유지돼요.'},
 5:{goal:'노란 엣지만 보고 십자가를 만들어요.',tips:['일자는 가로, ㄱ자는 앞·오른쪽으로 놓아요.','점이면 일자 공식 후 모양을 보고 다시 정렬해요.'],complete:'노란 센터와 엣지 네 개가 십자가를 이뤄요.'},
 6:{goal:'뒤집어서 노란 코너의 방향을 맞춰요.',tips:['흰색 위로 뒤집고 오른쪽 아래 앞 코너를 처리해요.','트위스트를 끝까지 실행해요. 다음 코너는 D층만 돌려 가져와요.','도중에 흐트러져도 잡는 방향을 유지하고 모든 코너를 처리해요.'],complete:'노란 면과 아래 두 층이 복구돼요. 노란색 위로 돌아와요.'},
 7:{goal:'노란색 위 · 같은 색 코너 쌍을 앞에 놓아요.',tips:['위에 보기 x′ → 코너 공식 → x로 돌아오기 순서예요.','색쌍이 없으면 한 번 실행하고, 생긴 쌍을 앞으로 다시 잡아요.'],complete:'윗층 코너가 제자리에 있어요. 엣지는 다음에 맞춰요.'},
 8:{goal:'맞은 면을 앞으로 두고 남은 엣지를 순환시켜요.',tips:['Z·H펌은 아무 방향에서 한 번 실행하고 결과를 봐요.','새로 맞은 면을 앞으로 다시 잡은 뒤 다음 공식을 실행해요.'],complete:'마지막 정렬까지 마치면 여섯 면이 완성돼요.'}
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
 if(step===5)return nonzero===2&&p[1]===1;
 if(step===6||step===7)return nonzero===3&&p[1]===1;
 return step===8||p[1]===1;
}
function makeAdvanced(id,step,label,groups,start=null){
 const tokens=groups.flatMap(g=>parseNotation(g[1]));
 start=start||applyTokens(advancedEnd,invertTokens(tokens));
 const end=applyTokens(start,tokens),origins=applyTokens(identityState(),invertTokens(tokens));
 const masked=Object.fromEntries(Object.entries(start).map(([key,color])=>[key,relevant(step,origins[key],step===4?(id.includes('left')?'-1,0,1':'1,0,1'):null)?color:grey]));
 let index=0;const captions=['그림과 같은 방향으로 잡으세요.'],boundaries=[],pauses=[];
 for(const [name,notation,pause] of groups){const ts=parseNotation(notation);boundaries.push({name,start:index,end:index+ts.length});for(const t of ts){captions.push(`${name} · ${t.move}${t.turns===3?'′':t.turns===2?'2':''}`);index++;}if(pause)pauses.push(index);}
 return {id,step,label,tokens,start,end,masked,captions,boundaries,pauses,camera:{...lessonCamera},complete:advancedInfo[step].complete};
}
const group=(name,alg,pause=false)=>[name,alg,pause];
export const advancedCases={
 3:[1,3,5].map((n,i)=>makeAdvanced('corner-'+n,3,['흰색 오른쪽 · 1회','흰색 위 · 3회','흰색 앞 · 5회'][i],Array.from({length:n},(_,j)=>group(`트위스트 ${j+1}/${n}`,twist)))),
 4:[makeAdvanced('insert-right',4,'오른쪽 삽입',[group('오른손 역트위스트',"U R U' R'"),group('오른쪽 보기','y'),group('왼손 역트위스트',"U' L' U L"),group('원래 방향','y\'')]),makeAdvanced('insert-left',4,'왼쪽 삽입',[group('왼손 역트위스트',"U' L' U L"),group('왼쪽 보기',"y'"),group('오른손 역트위스트',"U R U' R'"),group('원래 방향','y')])],
 5:[makeAdvanced('cross-line',5,'일자',[group('앞면', 'F'),group('트위스트',twist),group('앞면 복귀',"F'")]),makeAdvanced('cross-elbow',5,'ㄱ자',[group('앞 두 층','Fw'),group('트위스트',twist),group('앞 두 층 복귀',"Fw'")])],
 6:[makeAdvanced('orient-corners',6,'두 코너 방향 맞추기 · 전체 과정',[group('흰색 위로 뒤집기','x2'),group('첫 코너 · 트위스트 2회',repeat(twist,2)),group('다음 코너로','D'),group('다음 코너 · 트위스트 4회',repeat(twist,4)),group('아랫층 정렬',"D'"),group('노란색 위로 복귀','x2')])],
 7:[makeAdvanced('perm-corners',7,'같은 색 코너 쌍 있음',[group('위에 보기',"x'"),group('코너 위치 정렬',"R U' R D2 R' U R D2 R2"),group('돌아오기','x')])],
 8:[makeAdvanced('edge-right',8,'오른손부터',[group('오른손 트위스트',twist),group('왼손 트위스트',leftTwist),group('오른손 역트위스트',"U R U' R'"),group('왼손 역트위스트',"U' L' U L")]),makeAdvanced('edge-left',8,'왼손부터',[group('왼손 트위스트',leftTwist),group('오른손 트위스트',twist),group('왼손 역트위스트',"U' L' U L"),group('오른손 역트위스트',"U R U' R'")])]
};
advancedCases[3].push(makeAdvanced('corner-out',3,'1층에 뒤틀린 코너 꺼내고 넣기',[group('위로 꺼내기',twist),group('다시 넣기',twist)]));
advancedCases[4].push(makeAdvanced('edge-out',4,'2층에 뒤집힌 엣지 꺼내고 넣기',[group('잘못 낀 엣지 꺼내기',rightInsert,true),group('재삽입',rightInsert)]));
// Find the U alignment that makes the dot case, rather than assuming a grip.
for(const align of ['', 'U', 'U2', "U'"]){const c=makeAdvanced('cross-dot',5,'점 → ㄱ자 → 십자가',[group('일자 공식',`F ${twist} F'`,true),group('ㄱ자 정렬',align),group('ㄱ자 공식',`Fw ${twist} Fw'`)]);if([1,3,5,7].every(i=>c.start['U'+i]!==c.start.U4)){advancedCases[5].push(c);break;}}
function solvedColors(state){return Object.entries(state).every(([id,color])=>color===state[id[0]+'4']);}
// Z/H are actual edge permutations with all corners and lower layers solved.
const edgeSlots=[['U1','B1'],['U3','L1'],['U5','R1'],['U7','F1']];
for(const [id,label,perm] of [['h','H펌',[3,2,1,0]],['z','Z펌',[1,0,3,2]]]){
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
export function advancedColors(c,index){return c.step===8&&index===c.tokens.length?c.end:applyTokens(c.masked,c.tokens.slice(0,index));}
export function advancedGoal(step,c=null){if(step===8)return {...advancedEnd};return Object.fromEntries(Object.entries(advancedEnd).map(([id,color])=>[id,relevant(step,id,step===4&&c?(c.id.includes('left')?'-1,0,1':'1,0,1'):null)?color:grey]));}
export function formulaStrip(c){return `<div class="formula-strip">${c.tokens.map((t,i)=>`<span class="move-card" data-move-index="${i}"><span data-turn="${t.move}${t.turns===3?"'":t.turns===2?'2':''}"></span><small>${t.move}${t.turns===3?'′':t.turns===2?'2':''}</small></span>`).join('')}</div>`;}
const studyFigure=(caseIndex,caption,at=0,view='cube')=>`<figure><div data-study-case="${caseIndex}" data-study-at="${at}" data-study-view="${view}"></div><figcaption>${caption}</figcaption></figure>`;
const studyMoves=groups=>`<div class="study-moves">${groups.map(g=>'<span>'+g+'</span>').join('<b>→</b>')}</div>`;
export function advancedHtml(item){
 const step=item.step,info=advancedInfo[step];let body='';
 if(step===3)body=`<h2>1. 코너를 찾고, 들어갈 자리를 정해요</h2><ol><li>흰색을 아래로 두고, 3층에서 흰색이 있는 코너를 찾으세요.</li><li>코너의 나머지 두 색과 같은 센터를 찾으세요. 두 센터 사이가 그 코너의 자리예요.</li><li>그 자리가 앞·오른쪽에 오게 잡고, 윗층을 돌려 코너를 자리 바로 위에 놓으세요.</li></ol><div class="study-grid study-setup"><figure><div data-study-case="0" data-study-at="0" data-study-view="cube" data-study-setup></div><figcaption>대상 코너와 두 센터 찾기</figcaption></figure><figure><div data-study-case="0" data-study-at="0" data-study-view="cube"></div><figcaption>윗층을 돌려 앞·오른쪽 자리 위로</figcaption></figure> </div><h2>2. 흰색 방향을 보고 트위스트를 반복해요</h2><div class="study-grid three">${studyFigure(0,'흰색 오른쪽 · 1회')}${studyFigure(1,'흰색 위 · 3회')}${studyFigure(2,'흰색 앞 · 5회')}</div>${studyMoves(['오른손 트위스트','코너 확인','필요하면 다시 반복'])}<p><b>올 · 밀 · 내 · 땡</b> 네 동작을 끝까지 실행한 다음 확인하세요.<br>흰색만 아래로 향하는 것이 아니라, 코너의 옆 색도 센터와 맞아야 해요.</p><aside><b>흰 코너가 1층에 잘못 들어가 있다면</b><p>그 코너를 앞·오른쪽에 두고 트위스트로 위로 꺼내세요. 두 센터 사이에 다시 정렬한 뒤 넣습니다. 시뮬레이터의 ‘1층에 뒤틀린 코너’ 사례로 확인하세요.</p></aside>`;
 if(step===4)body=`<h2>1. 노란색 없는 엣지를 찾아요</h2><ol><li>3층에서 두 색에 노란색이 없는 엣지를 찾으세요.</li><li>엣지의 옆면 색을 같은 색 센터에 맞추고 그 면을 앞으로 잡으세요.</li><li>엣지의 윗면 색이 오른쪽 센터와 같으면 오른쪽, 왼쪽 센터와 같으면 왼쪽으로 넣어요.</li></ol><h2>2. 갈 방향에 맞춰 두 묶음을 실행해요</h2><div class="study-grid"><section><h3>오른쪽으로 넣기</h3>${studyFigure(0,'윗면 색 = 오른쪽 센터 색')}${studyMoves(['오른손 역트위스트','오른쪽 보기','왼손 역트위스트'])}</section><section><h3>왼쪽으로 넣기</h3>${studyFigure(1,'윗면 색 = 왼쪽 센터 색')}${studyMoves(['왼손 역트위스트','왼쪽 보기','오른손 역트위스트'])}</section></div><p><b>역트위스트: 밀 · 올 · 땡 · 내</b><br>‘오른쪽 보기’는 큐브 전체를 돌려 오른쪽 면을 새 앞면으로 잡는 동작이에요. 왼쪽 보기도 같은 방식입니다.</p><aside><b>2층에 잘못 들어간 엣지는 먼저 꺼내요</b><p>그 자리에 다른 엣지를 넣어 대상을 3층으로 꺼낸 뒤, 옆 색을 센터에 다시 맞추고 넣으세요. 시뮬레이터에서 꺼내기·재삽입을 확인할 수 있어요.</p></aside>`;
 if(step===5)body=`<h2>윗면의 노란 엣지만 보고 모양을 고르세요</h2><p>노란색을 위로 두세요. 코너 색과 엣지의 옆 색은 아직 맞지 않아도 됩니다.<br>아래 그림은 위에서 본 모습이며, 아래쪽이 앞면 F입니다.</p><div class="study-grid three"><section><h3>① 일자</h3>${studyFigure(0,'가로로 놓으세요',0,'top')}${studyMoves(['F','오른손 트위스트','F′'])}</section><section><h3>② ㄱ자</h3>${studyFigure(1,'앞·오른쪽으로 놓으세요',0,'top')}${studyMoves(['Fw','오른손 트위스트','Fw′'])}</section><section><h3>③ 점</h3>${studyFigure(2,'① 실행 후 모양 확인',0,'top')}${studyMoves(['① 일자 공식','ㄱ자 정렬','② ㄱ자 공식'])}</section></div><h2>F와 Fw는 돌리는 층 수가 달라요</h2><div class="study-tool"><div class="study-turns"><figure><div data-turn="F"></div><figcaption>F · 앞 한 층</figcaption></figure><figure><div data-turn="Fw"></div><figcaption>Fw · 앞 두 층 함께</figcaption></figure></div><p>앞면을 돌리고 → 트위스트 한 묶음 → 처음 돌린 면을 반대로 되돌립니다.<br>점에서 ①을 실행했다면, 생긴 ㄱ자를 앞·오른쪽으로 정렬한 뒤 ②를 실행하세요.</p></div><aside><b>이미 십자가라면</b><p>이 단계의 공식을 실행하지 않고 6단계로 넘어가세요.</p></aside>`;
 if(step===6){const c=advancedCases[6][0];body=`<h2>1. 뒤집고, 작업할 코너를 고정해요</h2><p>큐브 전체를 뒤집어 <b>흰색 위 · 노란색 아래</b>로 잡으세요.<br>노란색이 아래를 보지 않는 코너를 <b>오른쪽 아래 앞</b>에 놓습니다.</p><div class="study-grid three">${studyFigure(0,'뒤집기 전 · 노란색 위')}${studyFigure(0,'보라색 테두리 · 작업할 코너',1,'below')}${studyFigure(0,'D층만 돌려 다음 코너 이동',c.boundaries[2].end,'below')}</div><h2>2. 한 코너를 마치고, 다음 코너로 반복해요</h2>${studyMoves(['오른손 트위스트','노란색이 아래인지 확인','맞으면 D층 이동'])}<ol><li>노란색이 아래를 볼 때까지 트위스트를 반복하세요. 매번 네 동작을 모두 끝내세요.</li><li>맞춘 뒤에는 <b>아랫층 D만</b> 돌려 다음 코너를 오른쪽 아래 앞으로 가져오세요.</li><li>모든 코너를 처리한 뒤 아랫층을 정렬하고, 큐브를 다시 뒤집어 노란색을 위로 두세요.</li></ol><aside><b>중간에 다른 부분이 흐트러져도 계속하세요</b><p>코너마다 큐브 전체를 다시 잡거나, 맞추려고 다른 면을 돌리지 마세요. 잡는 방향을 유지하고 모든 코너를 처리하면 앞서 맞춘 부분도 복구됩니다.</p></aside>`;}
 if(step===7)body=`<h2>1. 같은 면의 양 끝 코너 색을 비교해요</h2><p>흰색 아래 · 노란색 위로 잡으세요. 옆면 윗줄의 <b>양 끝 코너</b>를 비교합니다.<br>가운데 엣지 색은 달라도 괜찮아요. 같은 색 코너 쌍이 있으면 그 면을 앞으로 잡으세요.</p><div class="study-grid">${studyFigure(0,'쌍 있음 · 같은 색 두 코너를 앞으로',0,'top')}${studyFigure(1,'쌍 없음 · 한 번 실행해 쌍 만들기',0,'top')}</div><h2>2. 위에 보고, 코너 공식을 실행해요</h2>${studyMoves(['위에 보기 x′','R U′ R D2','R′ U R D2','R2','돌아오기 x'])}<p>위에 보기: 큐브 전체를 R′ 방향으로 돌려 잡습니다.<br><b>올리고 · 당기고 · 올리고 · 아래 반 바퀴</b><br><b>내리고 · 밀고 · 올리고 · 아래 반 바퀴 · 오른쪽 반 바퀴</b></p><aside><b>같은 색 쌍이 없다면 두 번에 나누어 실행해요</b><p>어느 방향에서든 한 번 실행 → 생긴 같은 색 쌍 확인 → 그 면을 앞으로 다시 잡기 → 공식을 한 번 더 실행하세요. 마지막에는 윗층을 센터에 맞춥니다.</p></aside>`;
 if(step===8)body=`<h2>1. 맞은 면을 앞으로 두고, 엣지가 갈 곳을 보세요</h2><p>옆면 윗줄의 세 색이 같은 면을 앞에 둡니다. 남은 엣지의 옆 색이<br>어느 면으로 가야 센터와 맞는지 확인하세요. 아래 그림의 아래쪽이 앞면 F입니다.</p><div class="study-grid"><section><h3>오른손부터 시작</h3>${studyFigure(0,'화살표는 엣지가 이동할 자리',0,'arrows')}${studyMoves(['오른손 트위스트','왼손 트위스트','오른손 역트위스트','왼손 역트위스트'])}</section><section><h3>왼손부터 시작</h3>${studyFigure(1,'반대 방향이면 왼손부터',0,'arrows')}${studyMoves(['왼손 트위스트','오른손 트위스트','왼손 역트위스트','오른손 역트위스트'])}</section></div><p>그림의 색 이름을 외우기보다, <b>현재 엣지의 옆 색 → 같은 색 센터가 있는 자리</b>를 비교하세요. 화살표와 같은 이동이 필요한 쪽을 선택합니다.</p><aside><b>맞은 면이 없다면 · Z펌 / H펌</b><p>아무 방향에서 한 번 실행 → 새로 맞은 면 찾기 → 그 면을 앞으로 다시 잡기 → 남은 이동 방향에 맞는 공식을 실행하세요. 두 번째에도 처음과 같은 방향으로 잡은 채 반복하지 않도록 주의하세요.</p></aside>`;
 return `<div class="advanced-lesson study-lesson"><p class="lesson-goal">${info.goal}</p>${body}<div class="study-complete"><b>완료 확인</b> · ${info.complete}</div><div class="stage-launch" data-stage-launch="${step}"></div></div>`;
}
function studyTop(colors,arrows=false,cornerPair=false,symbols=false){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 240 240');svg.setAttribute('aria-label','위에서 본 큐브 · 아래쪽이 앞면 F');
 const rect=(x,y,w,h,color,highlight=false)=>{const e=document.createElementNS(ns,'rect');for(const [k,v] of Object.entries({x,y,width:w,height:h,fill:color==='#2c2d2d'?grey:color,stroke:highlight?'#a82926':'#526174','stroke-width':highlight?3:1.5}))e.setAttribute(k,v);svg.append(e);};
 for(let i=0;i<9;i++)rect(60+i%3*40,50+Math.floor(i/3)*40,40,40,colors['U'+i]);
 for(let i=0;i<3;i++){rect(60+i*40,172,40,18,colors['F'+i],cornerPair&&i!==1);rect(60+(2-i)*40,30,40,18,colors['B'+i]);rect(182,50+(2-i)*40,18,40,colors['R'+i]);rect(40,50+i*40,18,40,colors['L'+i]);}
 const label=document.createElementNS(ns,'text');label.setAttribute('x','120');label.setAttribute('y','216');label.setAttribute('text-anchor','middle');label.setAttribute('font-size','15');label.textContent='앞 F';svg.append(label);
 if(symbols)for(const [face,x,y] of [['U',120,116],['F',120,234],['B',120,22],['L',24,116],['R',216,116]]){const text=document.createElementNS(ns,'text');for(const [key,value] of Object.entries({x,y,'text-anchor':'middle','font-size':16,'font-weight':700,'data-face-symbol':face,fill:'#203049',stroke:'#fff','stroke-width':2,'paint-order':'stroke'}))text.setAttribute(key,value);text.textContent=face;svg.append(text);}
 if(arrows){const slots=[['B',[120,45]],['L',[55,110]],['R',[185,110]],['F',[120,175]]];for(const [face,from] of slots){const destination=slots.find(([f])=>colors[face+'1']===colors[f+'4']);if(!destination||destination[0]===face)continue;const to=destination[1],mid=[120,110],t=.88,end=from.map((v,i)=>(1-t)*(1-t)*v+2*(1-t)*t*mid[i]+t*t*to[i]),v=end.map((n,i)=>n-((1-t)*from[i]+t*mid[i])),len=Math.hypot(...v),dx=v[0]/len,dy=v[1]/len;const path=document.createElementNS(ns,'path');path.setAttribute('d','M'+from.join(',')+' Q120,110 '+end.join(','));path.setAttribute('fill','none');path.setAttribute('stroke','#a82926');path.setAttribute('stroke-width','4');svg.append(path);const head=document.createElementNS(ns,'polygon');head.setAttribute('points',[end,[end[0]-12*dx-6*dy,end[1]-12*dy+6*dx],[end[0]-12*dx+6*dy,end[1]-12*dy-6*dx]].map(p=>p.join(',')).join(' '));head.setAttribute('fill','#a82926');svg.append(head);}}
 return svg;
}
export function turnDiagram(token){
 const axis=cubeTurnAxis(token.move),whole=/^[xyz]$/.test(token.move);
 const camera=lessonCamera;
 const colors=Object.fromEntries(cubeGeometry().map(s=>[s.id,cubeLayerMoves(s.position,token.move)?'#96c8e6':grey]));
 const svg=lessonCube(colors,camera);svg.setAttribute('viewBox','105 -45 510 510');svg.setAttribute('aria-label',token.move+' '+(token.turns===3?'반시계':token.turns===2?'반 바퀴':'시계')+' 회전'+(whole?' · 전체':''));
 const project=p=>{const q=rotateCubePoint(rotateCubePoint(p,[0,1,0],camera.yaw),[1,0,0],camera.pitch);return [360+q[0]*93,215-q[1]*93];};
 const seed=axis[0]?[0,1,0]:[1,0,0],radius=whole?2.15:1.25,offset=whole?0:1.7;
 const arc=whole?Math.PI*1.45:Math.PI*.8,start=arc/2,direction=token.turns===3?1:-1;
 const point=angle=>project(rotateCubePoint(seed,axis,angle).map((x,i)=>x*radius+axis[i]*offset));
 const tangent=angle=>{const p=point(angle),q=point(angle+.0001);return [(q[0]-p[0])/.0001,(q[1]-p[1])/.0001];};
 const count=4,angles=Array.from({length:count+1},(_,i)=>start-arc*i/count);
 // A fixed smooth arc shared by both directions, with reversed control points.
 const points=[point(angles[0])];
 for(let i=0;i<count;i++){const p=point(angles[i]),q=point(angles[i+1]),u=tangent(angles[i]),v=tangent(angles[i+1]),k=4/3*Math.tan((angles[i+1]-angles[i])/4);points.push([p[0]+k*u[0],p[1]+k*u[1]],[q[0]-k*v[0],q[1]-k*v[1]],q);}
 if(token.turns===3)points.reverse();
 const ns='http://www.w3.org/2000/svg',path=document.createElementNS(ns,'path');path.setAttribute('d',points.map((p,i)=>(i===0?'M':i%3===1?'C':' ')+p.join(',')).join(' '));path.setAttribute('fill','none');path.setAttribute('stroke','#a82926');path.setAttribute('stroke-width',whole?'24':'13');path.setAttribute('stroke-linecap','butt');path.setAttribute('stroke-linejoin','round');path.setAttribute('class','turn-arrow');
 const halo=path.cloneNode();halo.removeAttribute('class');halo.setAttribute('stroke','#fff');halo.setAttribute('stroke-width',whole?'32':'19');svg.append(halo,path);
 for(const fraction of token.turns===2?[.5,1]:[1]){const angle=direction===1?-start+arc*fraction:start-arc*fraction,end=point(angle),v=tangent(angle),length=Math.hypot(...v),dx=v[0]/length*direction,dy=v[1]/length*direction,size=whole?57:44,half=whole?29:23,head=document.createElementNS(ns,'polygon');head.setAttribute('points',[end,[end[0]-size*dx-half*dy,end[1]-size*dy+half*dx],[end[0]-size*dx+half*dy,end[1]-size*dy-half*dx]].map(p=>p.join(',')).join(' '));head.setAttribute('fill','#a82926');head.setAttribute('class','turn-arrowhead');svg.append(head);}
 return svg;
}
export function fillAdvanced(article,item,c,symbols){
 for(const holder of article.querySelectorAll('[data-study-case]')){
  const example=advancedCases[item.step][Number(holder.dataset.studyCase)],at=Number(holder.dataset.studyAt),view=holder.dataset.studyView;let colors=advancedColors(example,at);
  if(holder.hasAttribute('data-study-setup'))colors=applyTokens(colors,parseNotation("U'"));
  if(item.step===5&&view==='top')colors=Object.fromEntries(Object.entries(colors).map(([id,color])=>[id,id[0]==='U'&&color==='#fff100'?color:grey]));
  holder.append(view==='top'||view==='arrows'?studyTop(colors,view==='arrows',item.step===7,symbols):lessonCube(colors,view==='below'?{yaw:-.78,pitch:-.55}:lessonCamera,null,symbols));
  if(item.step===6&&view==='below')for(const sticker of holder.querySelectorAll('[data-sticker="D2"],[data-sticker="F8"],[data-sticker="R6"]')){sticker.setAttribute('stroke','#8e2e8f');sticker.setAttribute('stroke-width','7');sticker.setAttribute('data-study-target','');}
 }

 for(const holder of article.querySelectorAll('[data-turn]'))holder.append(turnDiagram(parseNotation(holder.dataset.turn)[0]));
 for(const holder of article.querySelectorAll('[data-advanced-state]'))holder.append(lessonCube(advancedColors(c,Number(holder.dataset.advancedState)),c.step===6&&Number(holder.dataset.advancedState)>0&&Number(holder.dataset.advancedState)<c.tokens.length?{yaw:-.78,pitch:-.55}:lessonCamera,null,symbols));
 for(const holder of article.querySelectorAll('[data-advanced-goal]'))holder.append(lessonCube(advancedGoal(Number(holder.dataset.advancedGoal),c),{yaw:-.78,pitch:item.step<=4?-.55:.55},null,symbols));
}
