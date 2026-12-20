import {renderSvg} from '../../vendor/cube/cube-svg.js';
import {algorithmHtml,algorithmDiagrams,fillAlgorithmDiagrams,copyButton,addGroupCopy} from '../shared/algorithm.js';
import {setupLesson} from '../shared/lesson.js';
import {applyTokens, cubeGeometry, parseNotation, solvedState} from '../../vendor/cube/cube-engine.js';
import {lessonCamera, lessonCube, highlightStickers} from '../3x3_1.basic/3x3_1.basic-lessons.js';

const cfopGoal = applyTokens(solvedState(), parseNotation('z2'));
const stages = [
  ['Cross', '흰색 엣지 네 개를 흰색 센터 주위에 모으고, 각 엣지의 옆 색을 같은 색 센터에 맞춥니다.', '흰색과 초록색이 있는 엣지를 찾습니다. 초록색 스티커를 초록 센터와 맞춘 뒤 흰색이 아래를 보도록 넣습니다. 다른 세 엣지도 이미 맞춘 조각을 보존하며 넣습니다.'],
  ['F2L', '코너와 엣지를 한 쌍씩 넣어 아래 두 층을 완성합니다.', '흰색 코너 하나와 옆 색 두 개가 같은 엣지를 찾습니다. 윗층에서 두 조각을 짝지은 뒤, 두 센터 사이의 자리로 함께 넣습니다. 네 자리를 모두 채웁니다.'],
  ['OLL', '아래 두 층을 유지하면서 윗면 아홉 칸을 모두 노란색으로 맞춥니다.', '윗면과 옆면 윗줄에서 노란 스티커의 위치를 확인합니다. 패턴에 맞는 방향으로 잡고 OLL 공식을 실행합니다. 옆면 윗줄의 색 정렬은 다음 단계에서 진행합니다.'],
  ['PLL', '노란 면을 유지하면서 윗층 조각의 위치를 맞춰 여섯 면을 완성합니다.']
];

const pllGroups = [
  ['Ua','Ub','H','Z'], ['Aa','Ab','E'], ['T','Y'], ['F','Jb','Ja'],
  ['Nb','Na'], ['Ra','Rb','V'], ['Ga','Gb','Gc','Gd']
];

const pllBase = Object.fromEntries(cubeGeometry().map(({id}) => [id, pllInput.palette[id[0]]]));
function pllExample(label, uPrime = false) {
  const source = pllInput.cases[label];
  const {algorithm, setup, alignment} = uPrime ? source.uPrime : source;
  const tokens = parseNotation(algorithm.replace(/[()]/g, ''));
  if (alignment) tokens.push(...parseNotation(alignment));
  const start = applyTokens(pllBase, parseNotation(setup.replace(/[()]/g, '')));
  const svg = uPrime ? renderSvg('ll', start).outerHTML : undefined;
  return {label, uPrime, svg, setup, algorithm, alignment, tokens, start, camera: lessonCamera, complete: '여섯 면이 모두 완성되었습니다.'};
}

function cfopTarget(step, symbols) {
  const colors = {...cfopGoal}, targets = [];
  for (const {id, position: [x,y,z]} of cubeGeometry()) {
    const cross = y === -1 && (!x || !z);
    const target = [cross, y < 1, id[0] === 'U', y === 1][step-1];
    if (target) targets.push(id);
    else if (id[1] !== '4' && (step <= 2 || (step === 3 && y === 1))) colors[id] = '#424242';
  }
  const svg = lessonCube(colors, step <= 2 ? {...lessonCamera, pitch: -.55} : lessonCamera, null, symbols);
  highlightStickers(svg, targets);
  return svg;
}

function cfopPage(step, cases, showGoal = true) {
  const [title, goal, detail] = stages[step-1];
  const subtitle = cases?.map(c => c.label).join(', ');
  return {title, step, subtitle, cases, kind: cases ? 'ocll' : 'cfop', render(root, symbols, printing, launch) {
    if (!cases) {
      root.innerHTML = '<section class="cfop-target"><figure></figure><div><h2>단계 목표</h2><p></p></div></section>';
      root.querySelector('figure').append(cfopTarget(step, symbols));
      root.querySelector('p').textContent = goal;
      root.insertAdjacentHTML('beforeend', '<h2>맞추는 방법</h2><p>'+detail+'</p>');
      return;
    }
    const lesson = document.createElement('div');
    lesson.className = 'ocll-lesson';
    root.append(lesson);
    if (showGoal) {
      lesson.innerHTML = '<section class="ocll-goal"><figure><div data-ocll-goal></div><figcaption>완료 모습</figcaption></figure><div><b>단계 목표</b><p>'+goal+'</p></div></section>';
      lesson.querySelector('[data-ocll-goal]').append(cfopTarget(step, symbols));
    }
    for (let i = 0; i < cases.length; i += 2) {
      const pair = cases.slice(i, i+2);
      const section = document.createElement('section');
      section.className = 'ocll-group';
      section.innerHTML = '<h2>'+pair.map(c => c.label).join(', ')+'</h2><div class="ocll-grid'+(pair.length === 1 ? ' single' : '')+'"></div>';
      lesson.append(section);
      for (const [offset,c] of pair.entries()) {
        const card = document.createElement('section');
        card.className = 'ocll-card';
        card.innerHTML = '<h3>'+c.label+'</h3><div class="ocll-views"><figure><div><img src="assets/cubes/pll/'+c.label+'.svg" alt="'+c.label+' 윗면 판별 그림"></div><figcaption>윗면 (아래쪽이 앞면)</figcaption></figure><figure class="ocll-launch"><div data-ocll-cube></div><figcaption>시작 모습</figcaption></figure></div><p class="ocll-setup"><b>Setup</b> '+c.setup.replaceAll("'2","2").replaceAll("'",'′')+'</p><p class="ocll-alg"></p>';
        if (c.uPrime) {
          card.querySelector('img').src = 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(c.svg);
          card.insertAdjacentHTML('beforeend','<p class="ocll-repeat-note">U 공식의 시작 자세에서 y로 돌려 주황색 센터를 앞으로 둡니다.</p>');
        }
        if (c.label === 'Z' && !printing) {
          const picker = document.createElement('select');
          picker.setAttribute('aria-label','Z펌 공식 선택');
          picker.className = 'z-variant';
          picker.append(new Option('U 공식','U'),new Option('U′ 공식','prime'));
          picker.value = c.uPrime ? 'prime' : 'U';
          picker.onchange = () => {
            cases[i+offset] = pllExample('Z',picker.value === 'prime');
            root.replaceChildren();
            this.render(root,symbols,false,launch);
            root.querySelector('.z-variant').focus({preventScroll:true});
          };
          card.querySelector('h3').append(picker);
        }
        card.querySelector('[data-ocll-cube]').append(lessonCube(c.start, lessonCamera, null, symbols));
        card.querySelector('.ocll-alg').innerHTML = algorithmHtml(c.algorithm);
        const turns = document.createElement('div');
        turns.className = 'ocll-turn-groups';
        turns.innerHTML = algorithmDiagrams(c.algorithm);
        if (c.alignment) turns.insertAdjacentHTML('beforeend', algorithmDiagrams(c.alignment));
        fillAlgorithmDiagrams(turns);
        card.append(turns);
        if (c.alignment) {
          const note = document.createElement('p');
          note.className = 'ocll-repeat-note';
          note.textContent = '마지막 정렬 '+c.alignment.replaceAll("'",'′');
          card.append(note);
        }
        if (!printing) {
          card.querySelector('h3').append(copyButton(c,card));
          const button = document.createElement('button');
          button.className = 'open-ocll';
          button.type = 'button';
          button.textContent = '▶';
          button.setAttribute('aria-label', c.label+' 시뮬레이터 재생');
          button.onclick = () => launch(i+offset);
          card.querySelector('.ocll-launch').append(button);
        }
        section.querySelector('.ocll-grid').append(card);
      }
      if (!printing) addGroupCopy(section.querySelector('h2'),section);
    }
  }};
}

const cfopSlides = [1,2,3].map(step => cfopPage(step));
for (const [index, group] of pllGroups.entries()) cfopSlides.push(cfopPage(4, group.map(label => pllExample(label)), index === 0));
setupLesson({slides: cfopSlides, title: '3×3 CFOP 해법', label: 'CFOP'});
