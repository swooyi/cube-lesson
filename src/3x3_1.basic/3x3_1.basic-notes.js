import {solvedState,applyTokens,parseNotation,invertTokens} from '../../vendor/cube/cube-engine.js';
import {lessonCube} from './3x3_1.basic-lessons.js';

// Transcribed from the handwritten lesson; grips clarified by the user.
export const noteExamples = [
 {id:'corner-1',label:'흰색이 오른쪽 · 1회',algorithm:"R U R' U'",step:3},
 {id:'corner-3',label:'흰색이 윗면 · 3회',algorithm:Array(3).fill("R U R' U'").join(' '),step:3},
 {id:'corner-5',label:'흰색이 앞쪽 · 5회',algorithm:Array(5).fill("R U R' U'").join(' '),step:3},
 {id:'corners',label:'같은 색 코너 쌍을 앞에 · x′ 후 공식',algorithm:"x' R U' R D2 R' U R D2 R2",step:7},
 {id:'edges-right',label:'오른손부터 · 앞쪽 엣지 유지',algorithm:"R U R' U' L' U' L U U R U' R' U' L' U L",step:8},
 {id:'edges-left',label:'왼손부터 · 앞쪽 엣지 유지',algorithm:"L' U' L U R U R' U' U' L' U L U R U' R'",step:8},
 {id:'line',label:'일자 · 가로로 잡기',algorithm:"F R U R' U' F'",step:5},
 {id:'elbow',label:'ㄱ자 · 앞과 오른쪽에 놓기',algorithm:"f R U R' U' f'",step:5}
];
const formula=(name,notation,arrows='')=>`<div class="note-formula"><b>${name}</b><span>${arrows}</span><code>${notation}</code></div>`;
const list=items=>`<ol class="note-steps">${items.map(t=>`<li>${t}</li>`).join('')}</ol>`;
const goal=(step,text)=>`<div class="note-goal"><div data-step="${step}"></div><p><b>완료 기준</b><br>${text}</p></div>`;
const examples=step=>`<div class="note-examples">${noteExamples.filter(e=>e.step===step).map(e=>`<figure><figcaption>${e.label}</figcaption><div class="note-pair"><div data-note-example="${e.id}"></div><span>→</span><div data-note-end="${e.id}"></div></div></figure>`).join('')}</div>`;
export function noteHtml(item){
 if(item.kind==='intro')return `<div class="note-content"><p class="lesson-goal">스티커 하나보다 조각의 색을 함께 봅니다.</p><div class="note-terms"><section><h2>센터 · 1색</h2><p>각 면 가운데의 조각입니다.<br>그 면에 들어갈 색의 기준입니다.</p></section><section><h2>엣지 · 2색</h2><p>두 센터 사이에 들어갑니다.<br>십자가와 2층에서 찾습니다.</p></section><section><h2>코너 · 3색</h2><p>세 센터가 만나는 모서리에 들어갑니다.<br>흰색과 나머지 두 색을 함께 봅니다.</p></section></div><h2>층 구분</h2><p>위에서부터 3층 · 2층 · 1층입니다.</p></div>`;
 if(item.kind==='notation')return `<div class="note-content"><p class="lesson-goal">문자는 돌릴 면, 뒤의 표시는 회전 방향과 크기입니다.</p><h2>기본 회전기호</h2><p>R 오른쪽 · L 왼쪽 · U 위 · D 아래 · F 앞 · B 뒤</p><div class="basic-turns" data-notation="R L U D F B"></div><div class="notation-reference"><section><h3>큐브 전체 돌려 잡기</h3><div class="basic-turns" data-notation="x y z"></div><p>x · y · z는 각각 R · U · F 방향으로<br>큐브 전체를 돌려 잡습니다.</p></section><section><h3>회전 방향과 크기 (F면 예시)</h3><div class="basic-turns notation-directions" data-notation="F F' F2"></div><dl class="notation-modifiers"><div><dt>F</dt><dd>문자만: 시계 90°</dd></div><div><dt>F′</dt><dd>′ 표시: 반시계 90°</dd></div><div><dt>F2</dt><dd>2 표시: 180°(반 바퀴)</dd></div></dl></section></div><p>시계·반시계는 돌릴 면을 정면에서 바라본 기준이며, ′와 2는 모든 회전기호에 붙일 수 있습니다.</p><h2>트위스트 · 네 동작을 한 묶음으로</h2><p>역트위스트는 트위스트의 순서와 회전 방향을 모두 반대로 한 동작입니다.</p><div class="twist-grid">${formula('오른손 트위스트',"R U R′ U′",'올 · 밀 · 내 · 땡')}${formula('오른손 역트위스트',"U R U′ R′",'밀 · 올 · 땡 · 내')}${formula('왼손 트위스트',"L′ U′ L U",'왼손으로 올 · 밀 · 내 · 땡')}${formula('왼손 역트위스트',"U′ L′ U L",'왼손으로 밀 · 올 · 땡 · 내')}</div></div>`;
 if(item.step===3)return `<div class="note-content"><p class="lesson-goal">흰색은 바닥에 두고, 흰 코너를 제자리에 넣습니다.</p>${list(['3층에서 흰색이 있는 코너를 찾습니다.','나머지 두 색과 같은 센터 사이가 그 코너의 자리입니다.','윗층을 돌려 목표 자리 바로 위, 앞·오른쪽에 놓습니다.','오른손 트위스트를 묶음 단위로 반복해 흰색을 아래로 보냅니다.'])}${formula('오른손 트위스트',"R U R′ U′",'↑　←　↓　→')}${examples(3)}<p class="mask-note">각 그림은 독립된 예제의 시작 → 삽입 완료 모습입니다. 흰색 방향에 따라 1·3·5회가 필요합니다. 각 4동작을 끝낸 뒤 확인합니다.</p><div class="lesson-tip"><b>코너가 1층의 다른 자리에 있다면</b><p>그 자리를 앞·오른쪽에 두고 트위스트로 위로 꺼낸 뒤, 두 센터 사이에 다시 정렬합니다.</p></div>${goal(3,'흰 면과 옆면 네 곳의 1층 색이 센터에 맞습니다.')}</div>`;
 if(item.step===4)return `<div class="note-content"><p class="lesson-goal">노란색이 없는 엣지를 2층에 넣습니다.</p>${list(['3층에서 노란색이 없는 엣지를 찾습니다.','옆면을 보는 색을 같은 색 센터에 맞춥니다.','윗면 색이 오른쪽으로 갈지, 왼쪽으로 갈지 확인합니다.'])}<h2>오른쪽에 넣기</h2>${formula('① 오른손 역트위스트',"U R U′ R′")}${formula('② 오른쪽 보기','오른쪽 면을 새 앞면으로 돌려 잡기')}${formula('③ 왼손 역트위스트',"U′ L′ U L")}<h2>왼쪽에 넣기</h2><p>왼손 역트위스트 → 왼쪽 보기 → 오른손 역트위스트</p><div class="lesson-tip"><b>2층에 잘못 끼어 있다면</b><p>그 자리에 다른 엣지를 넣어 꺼낸 다음, 윗층에서 색을 맞추고 다시 넣습니다.</p></div>${goal(4,'흰 1층과 2층의 모든 옆면 색이 센터에 맞습니다.')}</div>`;
 if(item.step===5)return `<div class="note-content"><p class="lesson-goal">코너는 잠시 두고 노란 엣지만 봅니다.</p>${examples(5)}${formula('① 일자',"F + 오른손 트위스트 + F′")}${formula('② ㄱ자',"f + 오른손 트위스트 + f′")}<h2>점만 보인다면</h2><p>①을 한 번 적용하고, 생긴 ㄱ자를 앞·오른쪽으로 정렬한 다음 ②를 적용합니다.</p><div class="lesson-tip"><b>매번 모양과 잡는 방향을 확인합니다</b><p>일자는 가로, ㄱ자는 앞·오른쪽입니다. 이미 십자가라면 6단계로 넘어갑니다.</p></div>${goal(5,'노란 센터와 엣지 네 개가 십자가를 이룹니다. 옆 색 정렬은 나중에 합니다.')}</div>`;
 if(item.step===6)return `<div class="note-content"><p class="lesson-goal">뒤집어서 노란 코너의 방향을 맞춥니다.</p>${list(['큐브 전체를 뒤집어 흰색 위 · 노란색 아래로 잡습니다.','오른쪽 아래의 앞 코너를 관찰합니다.','그 코너의 노란색이 아래를 향할 때까지 오른손 트위스트를 반복합니다.','아랫층 D만 돌려 다음 노란 코너를 같은 작업 자리로 가져옵니다.','모든 노란 코너를 맞춘 뒤 아래층을 정렬하고, 노란색이 위로 오게 다시 잡습니다.'])}${formula('작업 자리에서 반복',"R U R′ U′",'↑　←　↓　→')}<div class="lesson-tip"><b>도중에 흐트러져 보여도 잡는 방향을 유지합니다</b><p>각 트위스트는 네 동작을 끝까지 실행합니다. 다음 코너로 옮길 때는 큐브 전체 대신 D층만 돌립니다. 모든 코너를 처리해야 다른 층도 복구됩니다.</p></div>${goal(6,'노란 면 9칸이 모두 맞고, 아래 두 층이 복구되어 있습니다.')}</div>`;
 if(item.step===7)return `<div class="note-content"><p class="lesson-goal">노란색을 위로, 같은 색 코너 쌍을 앞으로 놓습니다.</p>${list(['U면이 노란색인 상태에서 같은 색 코너 쌍을 찾습니다.','그 코너 쌍이 F면에 오도록 큐브 전체를 돌려 잡습니다.','위에 보기: 큐브 전체를 R′ 방향인 x′로 돌려 잡습니다.','아래 공식을 끝까지 실행합니다.','윗층을 정렬해 코너와 센터의 색을 확인합니다.'])}${formula('위에 보기 → 코너 정렬','x′ → R U′ R D2 R′ U R D2 R2')}${examples(7)}<div class="lesson-tip"><b>같은 색 코너 쌍이 없다면</b><p>아무 방향에서 공식을 한 번 실행하고 원래 시점으로 돌아옵니다. 생긴 코너 쌍을 앞에 놓고 다시 진행합니다.</p></div>${goal(7,'윗층 코너 네 개의 옆 색이 각 면의 센터 색과 맞습니다. 엣지는 다음 단계에서 맞춥니다.')}</div>`;
 return `<div class="note-content"><p class="lesson-goal">맞은 면을 앞으로 두고, 나머지 엣지를 순환시킵니다.</p><p>노란색은 위에 둡니다. 윗줄 전체가 맞는 면을 찾아 큐브 전체를 돌려 그 면을 앞으로 놓습니다.</p><div class="note-terms"><section><h2>오른손부터</h2><p>오른손 트위스트<br>→ 왼손 트위스트<br>→ 오른손 역트위스트<br>→ 왼손 역트위스트</p></section><section><h2>왼손부터</h2><p>왼손 트위스트<br>→ 오른손 트위스트<br>→ 왼손 역트위스트<br>→ 오른손 역트위스트</p></section></div>${examples(8)}<h2>예외형처럼 맞는 면이 없다면</h2>${list(['아무 방향에서 위 공식 중 하나를 한 번 끝까지 실행합니다.','결과를 보고, 새로 맞은 면이 앞으로 오게 다시 잡습니다.','나머지 엣지의 이동을 보고 공식을 적용하고 결과를 확인합니다.'])}<div class="lesson-tip"><b>‘2번’ 사이에는 다시 보고 잡습니다</b><p>같은 방향으로 곧바로 두 번 반복하지 않습니다. 한 번 실행 → 상태 관찰 → 다시 잡기 → 다음 공식을 실행합니다. 원하는 순환과 반대라면 같은 공식을 한 번 더 적용할 수 있습니다.</p></div>${goal(8,'마지막 층 정렬까지 마치면 여섯 면이 모두 완성됩니다.')}</div>`;
}
export function noteExampleStates(example){
 const end=applyTokens(solvedState(),parseNotation('x2'));
 const start=applyTokens(end,invertTokens(parseNotation(example.algorithm)));
 // At stage 5 corner orientation is irrelevant to recognizing the edge pattern.
 const mask=state=>example.step===5?Object.fromEntries(Object.entries(state).map(([id,color])=>[id,id[0]==='U'&&[0,2,6,8].includes(Number(id.slice(1)))?'#424242':color])):state;
 return {start,end,displayStart:mask(start),displayEnd:mask(end)};
}
export function fillNoteCubes(article,item,symbols){
 for(const holder of article.querySelectorAll('[data-note-example],[data-note-end]')){
  const example=noteExamples.find(e=>e.id===(holder.dataset.noteExample||holder.dataset.noteEnd));
  const states=noteExampleStates(example);
  holder.append(lessonCube(holder.dataset.noteEnd?states.displayEnd:states.displayStart,{yaw:-Math.PI/6,pitch:.65},null,symbols));
 }
}
