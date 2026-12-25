import {renderSvg} from '../../vendor/cube/cube-svg.js';
import {ocllTokens,setupHtml,algorithmHtml,algorithmDiagrams,fillAlgorithmDiagrams,copyButton,addGroupCopy} from '../shared/algorithm.js';
import {notationHtml} from '../shared/renderer.js';
import {setupLesson} from '../shared/lesson.js';
import {applyTokens, cubeGeometry, parseNotation, solvedState} from '../../vendor/cube/cube-engine.js';
import {lessonCamera, lessonCube, highlightStickers} from '../3x3_1.basic/3x3_1.basic-lessons.js';

const cfopGoal = applyTokens(solvedState(), parseNotation('z2'));
const stages = [
  ['Cross', '흰색 엣지 네 개를 흰색 센터 주위에 모으고, 각 엣지의 옆 색을 같은 색 센터에 맞춥니다.', '흰색과 초록색이 있는 엣지를 찾습니다. 초록색 스티커를 초록 센터와 맞춘 뒤 흰색이 아래를 보도록 넣습니다. 다른 세 엣지도 이미 맞춘 조각을 보존하며 넣습니다.'],
  ['F2L', '코너와 엣지를 한 쌍씩 넣어 아래 두 층을 완성합니다.', '흰색 코너 하나와 옆 색 두 개가 같은 엣지를 찾습니다. 윗층에서 두 조각을 짝지은 뒤, 두 센터 사이의 자리로 함께 넣습니다. 네 자리를 모두 채웁니다.'],
  ['OLL', '아래 두 층을 유지하면서 윗면 아홉 칸을 모두 노란색으로 맞춥니다.', '윗면과 옆면 윗줄의 노란 스티커를 그림에 맞춘 뒤 공식을 실행합니다.'],
  ['PLL', '노란 면을 유지하면서 윗층 조각의 위치를 맞춰 여섯 면을 완성합니다.']
];

const pllGroups = [
  ['Ua','Ub','H','Z'], ['Aa','Ab','E'], ['T','Y'], ['F','Jb','Ja'],
  ['Na','Nb'], ['Ra','Rb','V'], ['Ga','Gb','Gc','Gd']
];

const pllBase = Object.fromEntries(cubeGeometry().map(({id}) => [id, pllInput.palette[id[0]]]));
const f2lBase = Object.fromEntries(cubeGeometry().map(({id, position: [,y]}) =>
  [id, y === 1 ? '#424242' : pllBase[id]]));

function f2lExample(id) {
  const {setup, algorithm} = f2lInput.cases[id];
  const start = applyTokens(f2lBase, ocllTokens(setup));
  return {id, label: 'F2L '+id, setup, algorithm, start, tokens: ocllTokens(algorithm),
    camera: lessonCamera, complete: '코너와 엣지가 제자리에 들어가 아래 두 층이 완성되었습니다.'};
}

const ollHints = {
  '십자': '노란 엣지 네 개가 모두 위를 봅니다. 위를 보는 노란 코너의 수와 옆면의 노란 쌍을 확인합니다.',
  '일자': '서로 마주 보는 두 엣지가 노란 일자를 만듭니다. 그림처럼 가로 또는 세로로 놓고 코너를 비교합니다.',
  'ㄱ자': '이웃한 두 엣지와 센터가 ㄱ자를 만듭니다. ㄱ자의 방향을 그림에 맞춘 뒤 옆면의 노란 칸을 비교합니다.',
  '점': '위를 보는 노란 엣지가 없습니다. 노란 코너가 위를 보는 위치와 옆면 윗줄의 모양을 확인합니다.'
};

function ollExample(id) {
  const {setup, algorithm} = ollInput.cases[id];
  const start = applyTokens(pllBase, ocllTokens(setup));
  for (const {id: sticker, position: [,y]} of cubeGeometry()) {
    if (y === 1 && start[sticker] !== pllBase.U4) start[sticker] = '#424242';
  }
  const svg = renderSvg('ll', start).outerHTML;
  return {id, label: 'OLL '+id, svg, setup, algorithm, tokens: ocllTokens(algorithm), start,
    camera: lessonCamera, complete: '아래 두 층을 유지하고 노란 면을 완성했습니다.'};
}

function pllExample(label, variant = pllInput.cases[label].uPrime ? 'prime' : 'standard') {
  const source = pllInput.cases[label];
  const selected = variant === 'prime' ? source.uPrime : source;
  const {setup, alignment} = selected;
  const algorithm = variant === 'x' ? source.xAlgorithm : selected.algorithm;
  const tokens = ocllTokens(algorithm);
  if (alignment) tokens.push(...parseNotation(alignment));
  const start = applyTokens(pllBase, parseNotation(setup.replace(/[()]/g, '')));
  const svg = label === 'Z' && variant === 'prime' ? renderSvg('ll', start).outerHTML : undefined;
  return {label, variant, svg, setup, algorithm, alignment, tokens, start, camera: lessonCamera, complete: '여섯 면이 모두 완성되었습니다.'};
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

function cfopPage(step, cases, showGoal = true, [shape, ...groups] = []) {
  const [title, goal, detail] = stages[step-1];
  const subtitle = shape ? shape+' / '+cases.map(c => c.id).join(', ') : cases?.map(c => c.label).join(', ');
  return {title, step, subtitle, cases, kind: cases ? 'ocll' : 'cfop', render(root, symbols, printing, launch) {
    if (!cases) {
      root.innerHTML = '<section class="cfop-target"><figure></figure><div><h2>단계 목표</h2><p></p></div></section>';
      root.querySelector('figure').append(cfopTarget(step, symbols));
      root.querySelector('p').textContent = goal;
      root.insertAdjacentHTML('beforeend', '<h2>맞추는 방법</h2><p>'+detail+'</p>');
      return;
    }
    const lesson = document.createElement('div');
    lesson.className = step === 2 ? 'ocll-lesson f2l-lesson' : step === 3 ? 'ocll-lesson oll-lesson' : 'ocll-lesson';
    root.append(lesson);
    if (showGoal) {
      lesson.innerHTML = '<section class="ocll-goal"><figure><div data-ocll-goal></div><figcaption>완료 모습</figcaption></figure><div><b>단계 목표</b><p>'+goal+(shape ? ' '+detail : '')+'</p></div></section>';
      lesson.querySelector('[data-ocll-goal]').append(cfopTarget(step, symbols));
    }
    if (shape) {
      const hint = step === 2 ? f2lInput.groups.find(g => g.title === shape).hint : ollHints[shape];
      lesson.insertAdjacentHTML('beforeend', '<p class="oll-hint"><b>'+shape+'</b> '+hint+'</p>');
    }
    let next = 0, groupIndex = 0;
    while (next < cases.length) {
      const i = next;
      const group = groups[groupIndex++];
      const members = cases.slice(i, i+(group ? group.length-1 : 2));
      next += members.length;
      const section = document.createElement('section');
      section.className = 'ocll-group';
      const heading = group ? group[0] : members.map(c => c.label).join(', ');
      section.innerHTML = '<h2>'+heading+'</h2>';
      lesson.append(section);
      let grid;
      for (const [offset,c] of members.entries()) {
        if (offset % 2 === 0) {
          grid = document.createElement('div');
          grid.className = 'ocll-grid'+(!shape && members.length-offset === 1 ? ' single' : '');
          section.append(grid);
        }
        const card = document.createElement('section');
        card.className = 'ocll-card';
        if (step === 2) card.dataset.f2lCase = c.label;
        else if (step === 3) card.dataset.ollCase = c.label;
        else card.dataset.pllCase = c.label;
        const top = step === 2 ? '' : '<figure><div><img alt="'+c.label+' 윗면 판별 그림"></div><figcaption>윗면 (아래쪽이 앞면)</figcaption></figure>';
        card.innerHTML = '<h3>'+c.label+'</h3><div class="ocll-views">'+top+'<figure class="ocll-launch"><div data-ocll-cube></div><figcaption>시작 모습</figcaption></figure></div>'+setupHtml(c.setup)+'<p class="ocll-alg"></p>';
        if (top) card.querySelector('img').src = c.svg ? 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(c.svg) : 'assets/cubes/pll/'+c.label+'.svg';
        if (step === 4 && c.svg) {
          card.insertAdjacentHTML('beforeend','<p class="ocll-repeat-note">U 공식의 시작 자세에서 y로 돌려 주황색 센터를 앞으로 둡니다.</p>');
        }
        if (!printing && step === 4 && (pllInput.cases[c.label].uPrime || pllInput.cases[c.label].xAlgorithm)) {
          const picker = document.createElement('select');
          picker.setAttribute('aria-label',c.label+'펌 공식 선택');
          picker.className = 'pll-variant';
          picker.dataset.pll = c.label;
          if (c.label === 'Ja') picker.append(new Option('기본 공식','standard'),new Option('x 회전 공식','x'));
          else picker.append(new Option('U′ 공식','prime'),new Option('U 공식','U'));
          picker.value = c.variant;
          picker.onchange = () => {
            cases[i+offset] = pllExample(c.label,picker.value);
            root.replaceChildren();
            this.render(root,symbols,false,launch);
            root.querySelector('[data-pll="'+c.label+'"]').focus({preventScroll:true});
          };
          card.querySelector('h3').append(picker);
        }
        card.querySelector('[data-ocll-cube]').append(lessonCube(c.start, lessonCamera, null, symbols));
        card.querySelector('.ocll-alg').innerHTML = shape
          ? '<span class="ocll-alg-group">'+notationHtml(c.algorithm.replaceAll("'",'′'))+'</span>'
          : algorithmHtml(c.algorithm);
        const turns = document.createElement('div');
        turns.className = 'ocll-turn-groups';
        turns.innerHTML = algorithmDiagrams(c.algorithm);
        if (c.alignment) turns.insertAdjacentHTML('beforeend', algorithmDiagrams(c.alignment));
        card.append(turns);
        fillAlgorithmDiagrams(card);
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
        grid.append(card);
      }
      if (!printing) addGroupCopy(section.querySelector('h2'),section);
    }
  }};
}

function renderF2lMap(root, symbols) {
  const cards = new Map();
  cfopSlides.forEach(({step,cases}, index) => {
    if (step === 2 && cases) for (const c of cases) cards.set(c.id, {start:c.start, page:index+1});
  });
  const centers = [345,103,345,587,103,345,587];
  const tiles = f2lInput.groups.map(({title,fill,ids},index) => {
    const cols = ids.length === 4 ? 4 : Math.ceil(ids.length/2);
    const width = cols*63+10, x = centers[index]-width/2;
    const y = index === 0 ? 10 : index <= 3 ? 185 : 466;
    const items = ids.map((id,i) => {
      const {start,page} = cards.get(id);
      const cube = renderSvg('3d',start);
      cube.setAttribute('width',60);
      cube.setAttribute('height',64);
      return `<a href="#${page}" aria-label="F2L ${id}, ${page}페이지" transform="translate(${x+7+i%cols*63} ${y+29+Math.floor(i/cols)*100})">
        <rect width="59" height="86" rx="5" fill="white"/>${cube.outerHTML}
        <text x="30" y="78">F2L ${id}</text></a>`;
    }).join('');
    return `<rect x="${x}" y="${y}" width="${width}" height="${index ? 225 : 125}" rx="7" fill="${fill}"/>
      <text x="${centers[index]}" y="${y+19}" font-size="14">${title} (${ids.length})</text>${items}`;
  });
  root.innerHTML = `<section class="ocll-goal"><figure><div data-ocll-goal></div><figcaption>완료 모습</figcaption></figure>
    <div><b>단계 목표</b><p>${stages[1][1]} ${stages[1][2]}</p></div></section>
    <svg class="oll-map" viewBox="0 0 690 705" aria-label="F2L 유형별 다이어그램">
      <path d="M270 134 L182 202 M345 134 V186 M420 134 L508 202 M185 578 H505" stroke="#71849a" stroke-width="2" fill="none"/>
      ${tiles.join('')}</svg>
    <p class="oll-hint">흰색 면을 아래로 두고 초록색 센터를 앞으로 잡습니다. 회색으로 표시한 조각은 이 단계에서 맞추지 않아도 됩니다.</p>`;
  root.querySelector('[data-ocll-goal]').append(cfopTarget(2,symbols));
}

function renderOllMap(root) {
  const cards = new Map();
  cfopSlides.forEach(({step,cases}, index) => {
    if (step === 3 && cases) for (const c of cases) cards.set(c.id, {svg:c.svg, page:index+1});
  });
  const groups = [
    [0,125,'십자 / 코너 두 개',25,24,23], [0,345,'십자 / Sune',26,27], [0,565,'십자 / 옆면 쌍',21,22],
    [1,109,'T',33], [1,348,'물고기',37,35],
    [2,109,'T',45], [2,348,'P',44,43], [2,582,'점',2,3,4],
    [3,109,'큰 번개',40,39], [3,348,'P',32,31],
    [4,109,'코너 완성',57], [4,348,'코너 완성',28], [4,582,'코너 완성',20],
    [5,273,'작은 번개',7,8], [5,423,'정사각형',6,5], [5,582,'점',18,19],
    [6,273,'작은 번개',11,12],
    [7,273,'꺾인 모양',41,42], [7,423,'꺾인 모양',29,30],
    [8,109,'C와 일자',46,51], [8,348,'L',47,48],
    [9,109,'C',34], [9,273,'L',53,54], [9,423,'L',50,49],
    [10,109,'일자',52,55,56], [10,348,'물고기',9,10], [10,582,'점',1,17],
    [11,57,'나이트',15,16], [11,161,'나이트',13,14], [11,348,'W',38,36]
  ];
  const links = [[33,37],[45,44],[44,2],[44,32],[45,40],[57,28],[28,20],[7,11],[7,6],
    [6,18],[11,41],[41,29],[46,47],[47,53],[53,50],[9,1],[9,38],[46,34]];
  const boxes = new Map();
  const tiles = groups.map(([row,x,title,...ids]) => {
    const y = row ? 107+(row-1)*73 : 3;
    const width = row === 11 && x < 215 ? 98 : ids.length*60+10;
    const fill = !row ? '#fff1bc' : x>500 ? '#dff1cd' : x<215 ? (row<10?'#ffe2c1':'#ffd7d4') : row<4?'#d7effc':row<8?'#d4e5ff':'#e6dffa';
    boxes.set(ids[0], {x,y,width});
    const items = ids.map((id,i) => {
      const {svg,page} = cards.get(id);
      const cx = x+(i-(ids.length-1)/2)*(width-6)/ids.length;
      return `<a href="#${page}" aria-label="OLL ${id}, ${page}페이지" transform="translate(${cx} ${y+15})">
        <rect x="-23" width="46" height="47" rx="4" fill="white"/>
        <g transform="translate(-21 -1) scale(.114 .106)">${svg.slice(svg.indexOf('>')+1,-6)}</g>
        <text y="45">${id}</text></a>`;
    }).join('');
    return `<rect x="${x-width/2}" y="${y}" width="${width}" height="64" rx="7" fill="${fill}"/>
      <text x="${x}" y="${y+12}">${title}</text>${items}`;
  });
  const arrows = links.map(([from,to]) => {
    const a=boxes.get(from), b=boxes.get(to);
    const horizontal=a.y===b.y;
    const endX=horizontal ? b.x-b.width/2-1 : b.x;
    return `<path d="M${a.x} ${a.y+32} L${endX} ${horizontal?b.y+32:b.y-1}" stroke="#71849a" stroke-width="1.5" marker-end="url(#oll-arrow)"/>`;
  });
  root.innerHTML = `<svg class="oll-map" viewBox="0 0 690 905" aria-label="OLL 모양별 다이어그램">
    <defs><marker id="oll-arrow" markerWidth="4" markerHeight="6" refX="4" refY="3" orient="auto"><path d="M0 0 L4 3 L0 6Z" fill="#71849a"/></marker></defs>
    <g font-size="15"><text x="109" y="93">일자</text><text x="348" y="93">ㄱ자</text><text x="582" y="93">점</text></g>
    ${arrows.join('')}${tiles.join('')}</svg>`;
}

function renderPllMap(root) {
  const columns = [['Adj Swap',133],['Opp Swap',345],['EPLL',557]];
  const rows = [
    ['엣지 교환','#fff1bc',2,0], ['코너 교환','#ffe2c1',0,2],
    ['T / Y','#d7effc',0,1], ['F / J','#d4e5ff',0,0],
    ['N','#dff1cd',1,0], ['R / V','#e6dffa',0,2], ['G','#ffd7d4',0,0]
  ];
  const first = cfopSlides.findIndex(slide => slide.step === 4 && slide.cases);
  const tiles = rows.map(([title,fill,column,split],i) => {
    const cases = cfopSlides[first+i].cases;
    const x = columns[column][1], y = 44+i*122;
    const width = split ? 392 : cases.length*62+14;
    const left = split ? 64 : x-width/2;
    const items = cases.map(({label,svg},j) => {
      const cx = split && j>=split ? columns[1][1] : x+(j-((split||cases.length)-1)/2)*62;
      const src = svg ? 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg) : 'assets/cubes/pll/'+label+'.svg';
      return `<a href="#${first+i+1}" aria-label="PLL ${label}, ${first+i+1}페이지" transform="translate(${cx} ${y+24})">
        <rect x="-28" width="56" height="74" rx="5" fill="white"/>
        <image x="-32" y="-2" width="64" height="60" href="${src}"/>
        <text y="69">${label}</text></a>`;
    }).join('');
    return `<rect x="${left}" y="${y}" width="${width}" height="105" rx="7" fill="${fill}"/>
      <text x="${left+width/2}" y="${y+16}">${i+1}. ${title}</text>${items}`;
  });
  root.innerHTML = `<svg class="oll-map" viewBox="0 0 690 905" aria-label="PLL 코너 교환 유형별 다이어그램">
    <g font-size="15">${columns.map(([title,x])=>`<text x="${x}" y="24">${title}</text>`).join('')}</g>
    ${tiles.join('')}</svg>`;
}

const cfopSlides = [cfopPage(1)];
cfopSlides.push({title:'F2L', subtitle:'유형별 다이어그램', step:2, kind:'ocll', render:renderF2lMap});
for (const {title,ids} of f2lInput.groups) {
  const count = ids.length === 4 ? 4 : Math.ceil(ids.length/2);
  for (let i=0; i<ids.length; i+=count) {
    const row = ids.slice(i,i+count);
    cfopSlides.push(cfopPage(2, row.map(f2lExample), false, [title, ['F2L '+row.join(', '), ...row]]));
  }
}
cfopSlides.push({title:'OLL', subtitle:'모양별 다이어그램', step:3, kind:'cfop', render:renderOllMap});
for (const [index, page] of ollInput.pages.entries()) {
  const cases = page.slice(1).flatMap(([, ...ids]) => ids.map(ollExample));
  cfopSlides.push(cfopPage(3, cases, index === 0, page));
}
cfopSlides.push({title:'PLL', subtitle:'코너 교환 유형별 다이어그램', step:4, kind:'cfop', render:renderPllMap});
for (const [index, group] of pllGroups.entries()) cfopSlides.push(cfopPage(4, group.map(label => pllExample(label)), index === 0));
setupLesson({slides: cfopSlides, title: '3×3 CFOP 해법', label: 'CFOP'});
