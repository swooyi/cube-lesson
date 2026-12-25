const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'C:/Users/seung/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:1000}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const input=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../data/3x3_2.intermediate/ocll.json'),'utf8'));
  const lessonUrl=pathToFileURL(path.resolve(__dirname,'../3x3_2.intermediate.html')).href;
  await page.goto(lessonUrl+'#oll/2');
  assert.equal(await page.locator('#counter').textContent(),'10 / 12');
  await page.goto(lessonUrl+'#oll');await page.locator('#slide .ocll-goal').waitFor();await page.evaluate(()=>document.fonts.ready);
  assert.equal(await page.locator('#counter').textContent(),'09 / 12');
  const diagramCards=new Map();
  const action=name=>page.locator(`[data-ocll-action="${name}"]`);
  for(const [i,names] of [['L','T','H','Pi'],['Sune','AntiSune','U']].entries()){
   if(i){await page.locator('#next').click();await page.waitForFunction(()=>document.getElementById('counter').textContent==='10 / 12');}
   assert.deepEqual(await page.locator('#slide [data-ocll-case]').evaluateAll(es=>es.map(e=>e.dataset.ocllCase)),names);
   assert.equal(await page.locator('#slide .ocll-goal').count(),i===0?1:0);
   assert.equal(await page.locator('#slide .ocll-guide').count(),0);
   assert.equal(await page.locator('#slide .ocll-repeat-note').count(),i===0?1:0);
   for(const diagrams of [true,false,true]){
    await page.locator('[data-hide="hide-turns"]').setChecked(diagrams);
    for(const selector of ['.setup-turns','.ocll-turn-groups'])assert.equal(await page.locator('#slide '+selector+':visible').count(),diagrams?names.length:0);
    for(const selector of ['.setup-text','.ocll-alg'])assert.equal(await page.locator('#slide '+selector+':visible').count(),diagrams?0:names.length);
   }
   if(i===0){
    assert.equal(await page.locator('[data-ocll-case="H"] .ocll-alg-repeat .ocll-alg-group').textContent(),'R U R′ U′');
    assert.equal(await page.locator('[data-ocll-case="H"] .ocll-alg-multiplier').textContent(),'×3');
    assert.equal(await page.locator('[data-ocll-case="H"] .ocll-alg-group .ocll-alg-multiplier').count(),0);
   }
   assert.ok(!(await page.locator('#slide').textContent()).match(/OLL\s*2[1-7]/));
   assert.ok(await page.evaluate(()=>document.querySelector('#slide .page-content').getBoundingClientRect().bottom<document.querySelector('#slide .foot').getBoundingClientRect().top));
   for(const name of names){
    const c=input.cases.find(c=>c.name===name);
    assert.equal(await page.locator('#slide [data-face-symbol]').count(),0);
    assert.ok(await page.locator(`[data-ocll-case="${name}"] .ocll-alg`).evaluate(e=>e.previousElementSibling.classList.contains('ocll-setup')),'setup precedes algorithm');
    assert.equal(await page.locator(`[data-ocll-case="${name}"] .ocll-alg-group`).count(),{L:2,T:2,H:3,Pi:4,Sune:2,AntiSune:2,U:4}[name]);
    assert.equal(await page.locator(`[data-ocll-case="${name}"] .ocll-alg`).textContent().then(s=>s.replace(/\s+/g,' ').trim()),c.algorithm.replace(/[()/]/g,' ').replace(/x(\d+)/g,' ×$1').replaceAll("'",'′').replace(/\s+/g,' ').trim());
    assert.equal(await page.locator(`[data-ocll-case="${name}"] .setup-text`).textContent(),c.setup.replaceAll("'",'′'));
    assert.ok(await page.locator(`[data-ocll-case="${name}"]`).evaluate(e=>getComputedStyle(e.querySelector('.ocll-alg')).color!==getComputedStyle(e.querySelector('.ocll-setup')).color),'setup has a distinct color');
    assert.ok(await page.locator(`[data-ocll-image="${name}"]`).evaluate((holder,svg)=>{const template=document.createElement('template');template.innerHTML=svg;template.content.querySelector('svg').setAttribute('aria-label',holder.querySelector('svg').getAttribute('aria-label'));return holder.firstElementChild.isEqualNode(template.content.firstElementChild);},c.svg),'updated LL image '+name);
    const diagrams=page.locator(`[data-ocll-case="${name}"] .ocll-turn-groups`);
    diagramCards.set(name,await diagrams.innerHTML());
    const expectedMoves=await diagrams.evaluate(root=>[...root.children].flatMap(group=>{
     const moves=[...group.querySelectorAll('.ocll-static-move')].map(card=>({label:card.querySelector('small').textContent,svg:card.querySelector('svg').outerHTML}));
     const repeat=Number(group.querySelector('.ocll-turn-repeat')?.textContent.replace('×','')||1);return Array.from({length:repeat},()=>moves).flat();
    }));
    assert.ok(expectedMoves.length>0,'body diagrams exist '+name);
    assert.ok(await diagrams.evaluate(root=>[...root.querySelectorAll('.ocll-turn-group')].every(group=>group.scrollWidth<=group.clientWidth+1)),'body diagram groups fit '+name);
    await page.locator(`[data-ocll-open="${name}"]`).click();assert.equal(await page.locator('.ocll-case-picker').inputValue(),name);
    assert.deepEqual(await page.locator('.ocll-sim-formula .ocll-move-card').evaluateAll(cards=>cards.map(card=>({label:card.querySelector('small').textContent,svg:card.querySelector('svg').outerHTML}))),expectedMoves,'body and simulator use the same moves, diagrams and repeats '+name);
    assert.equal(await page.locator('.ocll-sim-cube [data-face-symbol]').count(),0,'simulator keeps default symbols off');
    await action('next').click();await page.waitForFunction(()=>document.querySelector('.ocll-move-count').textContent.startsWith('1 /'));
    await action('previous').click();await page.waitForFunction(()=>document.querySelector('.ocll-move-count').textContent.startsWith('0 /'));
    await action('end').click();assert.equal(await page.locator('.ocll-move-caption').textContent(),'노란 면이 완성되었습니다.');
    assert.ok(await page.locator('.ocll-sim-cube').evaluate(e=>[...e.querySelectorAll('[data-sticker^="U"]')].every(p=>p.getAttribute('fill')==='#fff100')));
    if(name==='L'){
     await page.locator('.ocll-speed').fill('600');await action('start').click();await action('play').click();await page.waitForTimeout(220);await action('play').click();const paused=await page.locator('.ocll-sim-cube').innerHTML();await page.waitForTimeout(100);assert.equal(await page.locator('.ocll-sim-cube').innerHTML(),paused);await action('play').click();await page.waitForFunction(()=>document.querySelector('.ocll-move-count').textContent.startsWith('1 /'));await action('play').click();
    }
    await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.querySelector('.ocll-sim-cube svg'));
   }
  }
  await page.locator('.lesson-panel #face-symbols').check();
  assert.equal(await page.locator('#slide [data-ocll-cube] [data-face-symbol]').count(),9);
  await page.locator('#print-settings').click();await page.locator('#select-none').click();await page.locator('#print-options button[data-group="6"]').click();await page.keyboard.press('Escape');
  await page.evaluate(()=>dispatchEvent(new Event('beforeprint')));assert.equal(await page.locator('#print-root .paper').count(),2);assert.equal(await page.locator('#print-root [data-ocll-case]').count(),7);assert.equal(await page.locator('#print-root [data-ocll-open]').count(),0);
  assert.equal(await page.locator('#print-root [data-face-symbol] rect[fill="#172936"]').count(),24);
  for(const [name,html] of diagramCards)assert.equal(await page.locator(`#print-root [data-ocll-case="${name}"] .ocll-turn-groups`).innerHTML(),html,'body diagrams match print '+name);
  await page.emulateMedia({media:'print'});assert.ok(await page.evaluate(()=>[...document.querySelectorAll('#print-root .paper')].every(p=>p.querySelector('.page-content').getBoundingClientRect().bottom<p.querySelector('.foot').getBoundingClientRect().top)));
  const pdf=await page.pdf({preferCSSPageSize:true,printBackground:true});assert.equal((pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length,2);
  await page.emulateMedia({media:'screen'});await page.setViewportSize({width:390,height:844});await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.locator('[data-ocll-open="U"]').click();assert.ok(await page.evaluate(()=>{const r=document.getElementById('ocll-simulator').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight;}));
  await page.keyboard.press('Escape');
  await page.goto(lessonUrl+'#11');
  await page.locator('#slide .corner-lesson').waitFor();
  assert.equal(await page.locator('#slide [data-face-symbol] rect[fill="#172936"]').count(),9);
  await page.locator('#face-symbols').uncheck();
  assert.equal(await page.locator('#slide [data-face-symbol]').count(),0);
  await page.locator('#face-symbols').check();
  await page.goto(lessonUrl+'#12');
  await page.locator('#slide .epll-lesson').waitFor();
  for(const index of [0,1]){
   for(const name of ['Ua','Ub','H','Z']){
    const card=page.locator('#slide [data-ocll-case="'+name+'"]');
    await card.locator('select').selectOption({index});
    const moves=await card.locator('.ocll-turn-groups small').allTextContents();
    assert.ok(!moves.includes('M2'));
    if(name.startsWith('U'))assert.equal(moves.length,index?11:16);
    else assert.ok(moves.includes('M′2'));
    await card.locator('.open-ocll').click();
    assert.equal(await page.locator('.ocll-sim-cube [data-face-symbol]').count(),3);
    assert.deepEqual(await page.locator('.ocll-sim-formula small').allTextContents(),moves);
    await action('end').click();
    assert.equal(await page.locator('.ocll-move-caption').textContent(),'여섯 면이 모두 완성되었습니다.');
    await page.keyboard.press('Escape');
   }
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.querySelector('#slide .ocll-complete').getBoundingClientRect().bottom<document.querySelector('#slide .foot').getBoundingClientRect().top));
  }
  await page.locator('#print-settings').click();await page.locator('#select-none').click();await page.locator('#print-options button[data-group="8"]').click();await page.keyboard.press('Escape');
  await page.evaluate(()=>dispatchEvent(new Event('beforeprint')));
  await page.emulateMedia({media:'print'});
  assert.equal(await page.locator('#print-root .epll-lesson select').count(),0);
  assert.deepEqual(await page.locator('#print-root .ocll-turn-groups small').allTextContents(),await page.locator('#slide .ocll-turn-groups small').allTextContents());
  assert.ok(await page.evaluate(()=>document.querySelector('#print-root .ocll-complete').getBoundingClientRect().bottom<document.querySelector('#print-root .foot').getBoundingClientRect().top));
  const edgesPdf=await page.pdf({preferCSSPageSize:true});
  assert.equal((edgesPdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length,1);
  console.log('PASS: EPLL selectors, simulator moves, mobile layout and one A4 page');
  assert.deepEqual(errors,[]);console.log('PASS: seven source images/formulas, learning order, modal cases, playback and pause/resume, symbols, two A4 pages and mobile');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
