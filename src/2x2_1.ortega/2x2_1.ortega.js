import {setupLesson} from '../shared/lesson.js';
import {coloredCube, drawBackFace, renderTurnDiagram} from '../shared/renderer.js';
import {highlightStickers} from '../3x3_1.basic/3x3_1.basic-lessons.js';
import {FACE_COLORS, parseNotation} from '../../vendor/cube/cube-engine.js';
import {ortegaCamera, ortegaSolved, ortegaWhiteFace, ortegaOriented, whiteCases, ollCases, pblCases} from './2x2_1.ortega-cases.js';

function cube(state, symbols, below=false, targets=[], camera=ortegaCamera) {
  const svg = coloredCube(state, below ? {...camera, pitch: -.55} : camera, null, symbols, null, 2);
  svg.setAttribute('viewBox', '115 -30 490 490');
  highlightStickers(svg, targets);
  return svg;
}

function moves(tokens) {
  const strip = document.createElement('div');
  strip.className = 'ortega-moves';
  for (const token of tokens) {
    const cell = document.createElement('span');
    const label = document.createElement('small');
    label.textContent = token.move + (token.turns === 3 ? '′' : token.turns === 2 ? '2' : '');
    cell.append(renderTurnDiagram(token), label);
    strip.append(cell);
  }
  return strip;
}

function terms(root, symbols) {
  root.innerHTML = `<div class="ortega-terms">
    <section><figure></figure><div><h2>코너</h2><p>세 가지 색이 만나는 모서리 끝의 조각입니다. 2×2 큐브는 코너 여덟 개로 이루어집니다. 면을 돌리면 코너의 세 스티커가 함께 움직입니다.</p></div></section>
    <section><figure></figure><div><h2>면과 층</h2><p>한 방향에서 보이는 네 칸이 ‘면’입니다. 그 네 칸이 모두 흰색이면 흰색 면이 완성됩니다.</p><p>‘층’은 같은 높이의 코너 네 개입니다. 흰색 면이 완성되어도 옆면 아랫줄의 두 칸은 서로 다른 색일 수 있습니다.</p></div></section>
    <section><figure></figure><div><h2>같은 색 쌍 (바)</h2><p>한 옆면의 같은 층에서 가로로 붙은 두 칸의 색이 같으면 한 쌍입니다. 그림에서 테두리로 표시한 두 칸을 확인합니다.</p><p>오테가 해법의 마지막 단계에서는 큐브를 한 바퀴 살펴보며 위아래 층의 쌍을 따로 셉니다.</p></div></section>
  </div>`;
  const figures = root.querySelectorAll('figure');
  figures[0].append(cube(ortegaSolved, symbols, false, ['U3','F1','R0']));
  figures[1].append(cube(ortegaWhiteFace, symbols, true, ['D0','D1','D2','D3']));
  figures[2].append(cube(ortegaOriented, symbols, false, ['F0','F1']));
}

function notation(root) {
  root.innerHTML = `<p class="ortega-lead">돌릴 면을 정면에서 바라본 방향이 기준입니다. 공식은 왼쪽부터 한 수씩 읽습니다.</p>
    <section class="ortega-notation"><h2>면 이름과 기본 회전</h2><p>R 오른쪽, L 왼쪽, U 위, D 아래, F 앞, B 뒤</p><div data-moves="R L U D F B"></div>
    <h2>회전 방향과 크기</h2><p>R은 시계 방향으로 90°, R′는 반시계 방향으로 90°, R2는 반 바퀴(180°) 돌립니다. 다른 면에도 같은 표기를 사용합니다.</p><div data-moves="R R' R2"></div>
    <h2>큐브 전체 돌려 잡기</h2><p>x, y, z는 각각 R, U, F와 같은 방향으로 큐브 전체를 돌려 잡습니다. y를 실행하면 윗면은 위에 있고 앞면이 바뀝니다.</p><div data-moves="x y z"></div></section>
    <p class="ortega-footnote"><a href="3x3_1.basic.html#2">3×3 초급 회전기호 설명</a></p>`;
  for (const holder of root.querySelectorAll('[data-moves]')) holder.append(moves(parseNotation(holder.dataset.moves, 2)));
}

const steps = [
  {title: '1층 흰색 면 맞추기', goal: ortegaWhiteFace, done: '아랫면 네 칸을 흰색으로 모읍니다. 옆면 색은 3단계에서 맞춥니다.'},
  {title: '2층 노란색 면 맞추기 (Ortega OLL)', goal: ortegaOriented, done: '흰색 면을 아래에 둔 채 윗면 네 칸을 노란색으로 맞춥니다.'},
  {title: '1층과 2층 완성하기 (Ortega PBL)', goal: ortegaSolved, done: '두 층의 코너 위치를 맞춰 여섯 면을 완성합니다.'}
];
const casePages = [
  {step: 1, cases: whiteCases, heading: '흰색 코너를 넣는 세 가지 방향', intro: '흰색 스티커 하나를 아래로 잡습니다. 다음 흰색 코너가 들어갈 빈자리를 아래층 앞 오른쪽에 두고, U로 넣을 코너를 그 바로 위에 맞춥니다. 흰색이 보는 방향에 따라 아래 동작을 실행합니다.',
   note: '흰색 코너가 아래층에서 옆을 보면 그 코너를 앞 오른쪽에 두고 R U R′로 꺼냅니다. 빈자리와 코너를 다시 맞춘 뒤 반복합니다.'},
  {step: 2, subtitle: '노란색 0칸 또는 1칸', cases: [ollCases[2],ollCases[3],ollCases[0],ollCases[1]], heading: '윗면의 노란색이 0칸 또는 1칸일 때', intro: '윗면의 노란색 개수를 센 뒤, 윗층을 돌려 옆면의 노란색도 그림과 같은 위치에 둡니다. 판별 그림에서 아래쪽이 앞면입니다.',
   note: '노란색이 2칸이면 다음 페이지에서 고릅니다. 4칸이면 바로 3단계로 넘어갑니다.'},
  {step: 2, subtitle: '노란색 2칸', cases: ollCases.slice(4), heading: '윗면의 노란색이 2칸일 때', intro: '두 칸이 나란하면 남은 노란색 두 칸이 어느 쪽을 보는지 확인합니다. 두 칸이 대각선이면 앞면의 노란색 위치까지 그림과 맞춥니다.',
   note: '선택한 공식을 한 번 실행합니다. 아랫면 네 칸은 흰색, 윗면 네 칸은 노란색이면 3단계로 넘어갑니다.'},
  {step: 3, subtitle: '한 층이 완성된 경우', cases: pblCases.slice(0,2), heading: '한 층이 이미 완성된 경우', intro: '네 옆면을 살펴 층마다 같은 색 쌍을 셉니다. 4쌍이면 그 층은 완성, 1쌍이면 인접 교환(Adj), 0쌍이면 대각 교환(Opp)입니다. 완성된 층을 아래에 둡니다. 윗층만 완성되어 있으면 큐브를 뒤집습니다.',
   note: '공식 뒤에는 윗층을 돌려 옆면 색을 정렬합니다. 처음부터 두 층 모두 4쌍이면 이 정렬만 합니다. 두 층 모두 교환이 필요하면 다음 페이지에서 고릅니다.'},
  {step: 3, subtitle: '두 층 모두 교환하는 경우', cases: pblCases.slice(2), heading: '두 층 모두 코너 위치를 바꿀 때', intro: '사례 이름은 윗층, 아랫층 순서입니다. U 또는 D로 한 쌍의 위치를 그림과 맞춥니다. 쌍의 실제 색은 달라도 됩니다.',
   note: '공식이 끝나면 네 옆면을 확인합니다. 위아래 줄의 색이 어긋나 있으면 U, U′ 또는 U2로 정렬합니다.'}
];

function casePage(page) {
  const {step, cases, subtitle, heading, intro, note} = page;
  const {title, goal, done} = steps[step-1];
  return {title, step, subtitle, cases, kind: 'ortega', render(root, symbols, printing, launch) {
    const topic = step === 2 ? 'OLL' : 'PBL';
    root.innerHTML = `<div class="ortega-goal"><figure></figure><div><b>단계 목표</b><p>${done}</p></div></div>
      <h2>${heading}</h2><p>${intro}</p><div class="ortega-grid"></div>
      <p class="ortega-tip">${note}</p>${step > 1 ? `<p class="ortega-footnote"><a href="https://speedcubedb.com/a/2x2/Ortega${topic}">SpeedCubeDB / Ortega ${topic} 공식</a></p>` : ''}`;
    const targets = step === 1 ? ['D0','D1','D2','D3'] : step === 2 ? ['U0','U1','U2','U3'] : ['F0','F1','F2','F3','R0','R1','R2','R3'];
    root.querySelector('figure').append(cube(goal, symbols, step === 1, targets));
    for (const [i,c] of cases.entries()) {
      const card = document.createElement('section');
      card.className = 'ortega-case';
      card.innerHTML = `<h3>${c.label}</h3><div class="ortega-views"></div><p>${c.hint}</p><b class="ortega-alg">${c.algorithm.replaceAll("'", '′')}</b>`;
      const views = card.querySelector('.ortega-views');
      if (step === 2) {
        const image = document.createElement('img');
        image.src = 'assets/cubes/ortega/' + c.label.toLowerCase().replaceAll(' ', '-') + '.svg';
        image.alt = c.label + ' 윗면 판별 그림, 아래쪽이 앞면';
        views.append(image);
      }
      const targets = step === 1 ? ['R0','F1','U3'].filter(id => c.start[id] === FACE_COLORS.U) : [];
      views.append(cube(c.start, symbols, false, targets, c.camera));
      if (c.camera.showBackFace) drawBackFace(views, c.start, c.size, null, symbols);
      if (!printing) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = '▶';
        button.setAttribute('aria-label', c.label + ' 시뮬레이터');
        button.onclick = () => launch(i);
        views.append(button);
      }
      card.append(moves(c.tokens));
      root.querySelector('.ortega-grid').append(card);
    }
  }};
}

setupLesson({title: '2×2 오테가 해법', label: 'ORTEGA', slides: [
  {title: '용어 설명', kind: 'ortega', render: terms},
  {title: '회전기호', kind: 'ortega', render: notation},
  ...casePages.map(casePage)
]});

