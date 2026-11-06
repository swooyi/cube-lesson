const fs=require('node:fs/promises');
const path=require('node:path');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'C:/Users/seung/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async()=>{
 const root=path.resolve('.');
 const engine=await import(pathToFileURL(path.join(root,'vendor/cube/cube-engine.js')));
 const {applyTokens,parseNotation,identityState}=engine;
 const cases=JSON.parse(await fs.readFile('cases.json','utf8'));
 const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
 const context=await browser.newContext({viewport:{width:1920,height:1080}});
 await context.setOffline(true);
 const page=await context.newPage();const errors=[];const external=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url());});
 const url=pathToFileURL(path.join(root,'index.html')).href;
 const open=async n=>{await page.goto(url+'#'+n);await page.waitForSelector('#stage:not([hidden])');await page.waitForFunction(n=>window.lesson.snapshot.slide===n,n);};
 const settle=()=>page.waitForFunction(()=>!window.lesson.snapshot.animating);
 // First gate: representative middle-layer insertion at the real 600ms duration.
 await open(8);const initial=await page.evaluate(()=>window.lesson.snapshot.state);
 await page.locator('#next-turn').click();await settle();assert.equal(await page.evaluate(()=>window.lesson.snapshot.turn),1);
 await page.locator('#prev-turn').click();await settle();assert.deepEqual(await page.evaluate(()=>window.lesson.snapshot.state),initial);
 await page.locator('#play').click();await page.waitForTimeout(200);await page.locator('#play').click();
 assert(await page.evaluate(()=>window.lesson.snapshot.paused));
 const paused=await page.locator('#cube-area').innerHTML();await page.waitForTimeout(800);assert.equal(await page.locator('#cube-area').innerHTML(),paused);
 await page.locator('#play').click();await page.waitForFunction(()=>window.lesson.snapshot.turn===8&&!window.lesson.snapshot.animating);
 assert.deepEqual(await page.evaluate(()=>window.lesson.snapshot.state),applyTokens(identityState(),parseNotation('x2')));
 await page.locator('#reset').click();assert.deepEqual(await page.evaluate(()=>window.lesson.snapshot.state),initial);
 await page.screenshot({path:'validation/prototype-slide-08.png'});
 // Export reproducible static views from the same teaching renderer.
 for(const [selector,name] of [['.main-cube','s03-right-insert-before-3d.svg'],['.ll-cube','s03-right-insert-before-ll.svg']]) {
   const svg=await page.locator(selector).evaluate(e=>{const copy=e.cloneNode(true);copy.setAttribute('xmlns','http://www.w3.org/2000/svg');return copy.outerHTML;});
   await fs.writeFile(path.join('assets/cubes',name),svg);
 }
 const source=JSON.parse(await fs.readFile('validation/source-browser.json','utf8'));
 const expectedSource=engine.caseState(engine.solvedState(),source.algorithm,'alg');
 for(const [id,color] of Object.entries(source.before))assert.equal(color,expectedSource[id],'source SVG agrees with engine '+id);
 // Visual screenshots and bounds at 1080p, plus 720p and a narrow browser.
 const bounds=[];
 for(let n=1;n<=14;n++){
   await open(n);if(!await page.evaluate(()=>window.lesson.snapshot.caseId))for(let k=0;k<3;k++)await page.keyboard.press('Space');
   if(n===5){await page.locator('#play').click();await page.waitForFunction(()=>window.lesson.snapshot.turn===1&&!window.lesson.snapshot.animating);}
   await page.screenshot({path:`validation/slide-${String(n).padStart(2,'0')}.png`});
   const check=await page.evaluate(()=>{
     const stage=document.querySelector('#stage').getBoundingClientRect();
     const measure=s=>{const r=document.querySelector(s).getBoundingClientRect();return {x:r.x-stage.x,y:r.y-stage.y,width:r.width,height:r.height,bottom:r.bottom-stage.y,scrollWidth:document.querySelector(s).scrollWidth,clientWidth:document.querySelector(s).clientWidth};};
     return {slide:window.lesson.snapshot.slide,explanation:measure('#explanation'),formula:measure('#formula'),title:measure('#title'),overflow:[document.documentElement.scrollWidth>innerWidth,document.documentElement.scrollHeight>innerHeight],notes:[...document.querySelectorAll('.note')].map(e=>e.getBoundingClientRect().bottom-stage.y)};
   });
   assert(!check.overflow.some(Boolean),'viewport overflow '+n);
   assert(check.notes.every(y=>y<920),'notes below safe area '+n);
   assert(check.formula.bottom<920,'formula below safe area '+n);
   assert(check.formula.scrollWidth<=check.formula.clientWidth,'formula horizontal overflow '+n);
   const invalid=await page.locator('#cube-area [data-sticker]').evaluateAll(es=>es.filter(e=>(e.getAttribute('d')||'').includes('NaN')||e.getAttribute('fill')==='undefined').length);
   assert.equal(invalid,0,'valid SVG geometry and colors '+n);
   bounds.push(check);
 }
 // Each case is selected through the UI and exercised to completion.
 const tested=[];
 for(const n of [4,5,6,7,8,9,10,11,12,13]){
  await open(n);const ids=await page.locator('#case-select option').evaluateAll(es=>es.map(e=>e.value));
  for(const id of ids){
   await page.locator('#case-select').selectOption(id);
   // 30ms only inside this automated test; production options remain 300/600/1000ms.
   await page.locator('#speed').evaluate(e=>{e.append(new Option('test','30'));e.value='30';});
   const c=cases.find(c=>c.id===id),b=c.base==='white-up'?identityState():applyTokens(identityState(),parseNotation('x2'));
   await page.locator('#play').click();
   await page.waitForFunction(()=>window.lesson.snapshot.turn===window.lesson.snapshot.total&&!window.lesson.snapshot.animating);
   assert.deepEqual(await page.evaluate(()=>window.lesson.snapshot.state),applyTokens(b,parseNotation(c.setup+' '+c.algorithm)),id+' final UI state');
   const formula=await page.locator('#formula').evaluate(e=>({bottom:e.getBoundingClientRect().bottom,width:e.scrollWidth,client:e.clientWidth}));
   assert(formula.bottom<920&&formula.width<=formula.client,id+' formula fits');
   tested.push(id);
  }
 }
 await open(8);await page.keyboard.press('p');await page.waitForTimeout(160);await page.keyboard.press('ArrowRight');
 await page.waitForTimeout(800);assert.equal(await page.evaluate(()=>window.lesson.snapshot.turn),0,'navigation cancels animation');
 await page.keyboard.press('ArrowLeft');assert.deepEqual(await page.evaluate(()=>window.lesson.snapshot.state),initial);
 await page.keyboard.press('g');assert(await page.locator('#stage').evaluate(e=>e.classList.contains('controls-hidden')));
 await page.mouse.move(800,500);assert(await page.locator('#stage').evaluate(e=>e.classList.contains('controls-hidden')));
 await page.screenshot({path:'validation/recording-view.png'});await page.keyboard.press('g');
 await page.locator('#case-select').focus();await page.keyboard.press('ArrowRight');assert.equal(await page.evaluate(()=>window.lesson.snapshot.slide),8,'select focus suppresses global keys');await page.locator('#case-select').blur();
 await page.keyboard.press('f');assert(await page.evaluate(()=>!!document.fullscreenElement),'fullscreen enters');await page.keyboard.press('f');assert(!await page.evaluate(()=>document.fullscreenElement),'fullscreen exits');
 const stateBefore=await page.evaluate(()=>window.lesson.snapshot.state);await page.mouse.move(400,500);await page.mouse.down();await page.mouse.move(530,550);await page.mouse.up();assert.deepEqual(await page.evaluate(()=>window.lesson.snapshot.state),stateBefore,'camera does not turn cube');
 const font=await page.evaluate(()=>({ready:document.fonts.check('500 40px Pretendard'),family:getComputedStyle(document.querySelector('h1')).fontFamily,all:[...document.querySelectorAll('#stage *')].filter(e=>e.textContent.trim()&&!getComputedStyle(e).fontFamily.includes('Pretendard')).map(e=>e.tagName)}));
 assert(font.ready&&font.all.length===0,'Pretendard throughout');
 const cdp=await context.newCDPSession(page);await cdp.send('DOM.enable');await cdp.send('CSS.enable');const {root:dom}=await cdp.send('DOM.getDocument');const {nodeId}=await cdp.send('DOM.querySelector',{nodeId:dom.nodeId,selector:'#title'});const platformFonts=await cdp.send('CSS.getPlatformFontsForNode',{nodeId});
 assert(platformFonts.fonts.some(f=>f.isCustomFont&&/Pretendard/.test(f.familyName)),'actual custom font glyphs');
 for(const size of [{width:1280,height:720},{width:1000,height:800}]){await page.setViewportSize(size);await page.screenshot({path:`validation/viewport-${size.width}x${size.height}.png`});assert(await page.evaluate(()=>document.documentElement.scrollWidth===innerWidth&&document.documentElement.scrollHeight===innerHeight));}
 assert.equal(errors.length,0,errors.join('\n'));assert.equal(external.length,0,'no remote requests');
 await fs.writeFile('validation/browser-report.json',JSON.stringify({date:'2026-10-27',browser:'Microsoft Edge',offline:true,slides:14,cases:tested,font,platformFonts,bounds,checks:['600ms next/back','pause freezes frame','resume','reset','all cases to end','slide reset/cancel','G persists under mouse movement','select focus','fullscreen','camera preserves state','1920x1080 / 1280x720 / 1000x800'],errors,external},null,2));
 await browser.close();console.log(`PASS: prototype gate, 14 slides, ${tested.length} cases, offline font and controls`);
})().catch(e=>{console.error(e);process.exit(1)});
