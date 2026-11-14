const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'C:/Users/seung/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:900}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(path.resolve(__dirname,'../3x3_1.basic.html')).href);await page.evaluate(()=>document.fonts.ready);
  assert.equal(await page.locator('#page-picker option').count(),11);
  assert.equal(await page.locator('#counter').textContent(),'01 / 11');
  assert.equal(await page.locator('#controls #face-symbols').count(),1);
  let cases=0;
  for(let i=0;i<11;i++){
   await page.locator('#page-picker').selectOption(String(i));
   assert.equal(await page.locator('#slide #demo-cube').count(),0,'static article');
   assert.equal(await page.locator('#slide [data-cube="goal"] .open-simulator,#slide [data-advanced-goal] .open-simulator,#slide [data-step] .open-simulator').count(),0,'no goal launch buttons');
   if(i>=5){assert.equal(await page.locator('#slide .open-simulator').count(),[4,4,3,3,2,4][i-5],'case launch buttons');assert.equal(await page.locator('#slide [data-study-case]').count(),[6,4,3,3,2,4][i-5],'all main cases visible');}
   if(i>=5)for(const holder of await page.locator('#slide [data-study-case]:not(.study-setup [data-study-case])').all()){
    const example=await holder.getAttribute('data-study-case'),at=await holder.getAttribute('data-study-at');
    await holder.locator('.open-simulator').click();
    assert.equal(await page.locator('#case-picker').inputValue(),example,'launch matching case');
    assert.ok((await page.locator('#move-count').textContent()).startsWith(at+' /'),'launch matching frame');
    await page.keyboard.press('Escape');
   }
   if([7,9,10].includes(i)){assert.equal(await page.locator('#slide [data-study-view=top],#slide [data-study-view=arrows]').count(),0,'3D case views');assert.ok(await page.locator('#slide [data-study-case] [data-sticker]').count()>0,'3D stickers');}
   if(i===8)assert.equal(await page.locator('#slide [data-study-target]').count(),6,'working corner highlighted on both intermediate views');
   if(i===3)assert.equal(await page.locator('#slide .open-simulator').count(),1,'one step 2 launch button');
   if(i===4){
    assert.ok(await page.evaluate(()=>{
     const find=label=>document.querySelector('#slide svg[aria-label="'+label+'"]');
     const path=svg=>svg.querySelector('.turn-arrow').getAttribute('d').match(/-?[\d.]+,-?[\d.]+/g);
     for(const face of ['L','R','U','F']){const a=path(find(face+' 시계 회전')),b=path(find(face+' 반시계 회전'));if(JSON.stringify(a)!==JSON.stringify(b.reverse()))return false;}
     const geometry=svg=>[...svg.querySelectorAll('[data-sticker]')].map(p=>p.dataset.sticker+':'+p.getAttribute('points')).join('|');
     for(const face of ['L','U','D','F','B'])if(geometry(find(face+' 시계 회전'))!==geometry(find('R 시계 회전')))return false;
     for(const move of ['x','y','z'])if(Number(find(move+' 시계 회전 · 전체').querySelector('.turn-arrow').getAttribute('stroke-width'))<=Number(find('R 시계 회전').querySelector('.turn-arrow').getAttribute('stroke-width')))return false;
     if(document.querySelector('#slide .note-formula code'))return false;
     return find('F 반 바퀴 회전').querySelectorAll('.turn-arrowhead').length===2;
    }),'same arrow positions, reversed direction, double arrowhead');
    assert.equal(await page.locator('#slide .twist-play').count(),4);assert.equal(await page.locator('#slide .inline-twist').count(),0);
    for(let t=0;t<4;t++){await page.locator('#slide .twist-play').nth(t).click();assert.equal(await page.locator('#case-picker').inputValue(),String(t));await page.locator('#demo-next').click();await page.waitForFunction(()=>document.querySelector('#move-count').textContent==='1 / 4');await page.locator('#demo-end').click();assert.equal(await page.locator('#case-title').textContent(),'한 묶음 완료!');await page.locator('#demo-start').click();assert.equal(await page.locator('#move-count').textContent(),'0 / 4');await page.keyboard.press('Escape');}

   }

   const buttons=await page.locator('#slide .open-simulator').count();
   if(i===1)assert.equal(buttons,0,'roadmap goals have no simulator');
   if([2,3,5,6,7,8,9,10].includes(i)){
    assert.ok(buttons>0);await page.locator('#slide .open-simulator').first().click();
    assert.ok(await page.locator('#simulator-dialog').isVisible());
    const count=await page.locator('#case-picker option').count();
    for(let n=0;n<count;n++){
     await page.locator('#case-picker').selectOption(String(n));cases++;
     assert.equal(await page.locator('#simulator-dialog #face-symbols').count(),0);
     await page.locator('#demo-end').click();assert.equal(await page.locator('#case-title').textContent(),'완성!');
     await page.locator('#demo-start').click();assert.ok((await page.locator('#move-count').textContent()).startsWith('0 /'));
    }
    await page.keyboard.press('Escape');assert.ok(!await page.locator('#simulator-dialog').isVisible());
   }
   await page.evaluate(()=>dispatchEvent(new Event('beforeprint')));
   assert.ok(await page.evaluate(index=>{
    const a=document.querySelector('#slide .paper').cloneNode(true),b=document.querySelectorAll('#print-root .paper')[index];
    a.querySelectorAll('.open-simulator,.twist-play,.inline-controls').forEach(e=>e.remove());a.querySelectorAll('.simulator-image').forEach(e=>{e.classList.remove('simulator-image');if(!e.className)e.removeAttribute('class');});return a.innerHTML===b.innerHTML;
   },i),'screen matches print '+i);
   assert.ok(await page.evaluate(()=>{const a=document.querySelector('#slide .paper');return a.querySelector('.page-content').getBoundingClientRect().bottom<a.querySelector('.foot').getBoundingClientRect().top;}),'screen layout '+i);
  }
  await page.locator('#face-symbols').check();assert.ok(await page.locator('#slide [data-face-symbol]').count()>0);
  await page.locator('#slide .open-simulator').first().click();await page.locator('#case-picker').selectOption('2');
  assert.equal(await page.locator('#rotation-speed').getAttribute('min'),'200');assert.equal(await page.locator('#rotation-speed').getAttribute('max'),'600');
  for(const speed of [600,200]){
   await page.locator('#rotation-speed').fill(String(speed));assert.equal(await page.locator('#rotation-value').textContent(),speed+'ms');
   await page.locator('#demo-start').click();const existing=await page.locator('#demo-cube svg').elementHandle();const start=Date.now();await page.locator('#demo-next').click();await page.waitForFunction(()=>document.querySelector('#move-count').textContent.startsWith('1 /'));const elapsed=Date.now()-start;assert.ok(await existing.evaluate(e=>e===document.querySelector('#demo-cube svg')),'reuse SVG while rotating');assert.ok(elapsed>=speed-30&&elapsed<speed+500,'speed duration '+elapsed);
  }
  await page.locator('#demo-start').click();await page.locator('#demo-play').click();await page.waitForTimeout(80);await page.locator('#demo-play').click();
  const paused=await page.locator('#demo-cube').innerHTML();await page.waitForTimeout(150);assert.equal(await page.locator('#demo-cube').innerHTML(),paused);
  await page.locator('#demo-play').click();await page.waitForFunction(()=>document.querySelector('#move-count').textContent.startsWith('16 /'),{},{timeout:12000});await page.waitForTimeout(300);assert.ok((await page.locator('#move-caption').textContent()).includes('관찰'));
  const before=await page.locator('#move-count').textContent(),box=await page.locator('#demo-cube').boundingBox();await page.mouse.move(box.x+100,box.y+100);await page.mouse.down();await page.mouse.move(box.x+160,box.y+130);await page.mouse.up();assert.equal(await page.locator('#move-count').textContent(),before);
  await page.locator('#demo-play').click();await page.locator('#close-simulator').click();await page.waitForTimeout(500);assert.equal(await page.locator('#demo-cube').count(),0,'closed playback removed');
  await page.locator('#slide .open-simulator').first().click();assert.equal(await page.locator('#rotation-speed').inputValue(),'200','speed persists');
  await page.evaluate(()=>dispatchEvent(new Event('beforeprint')));await page.emulateMedia({media:'print'});
  assert.ok(!await page.locator('#simulator-dialog').isVisible());assert.equal(await page.locator('#print-root .open-simulator').count(),0);
  assert.ok(await page.evaluate(()=>[...document.querySelectorAll('#print-root .paper')].every(a=>a.querySelector('.page-content').getBoundingClientRect().bottom<a.querySelector('.foot').getBoundingClientRect().top)));
  const pdf=await page.pdf({preferCSSPageSize:true,printBackground:true});assert.equal((pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length,11);
  await page.emulateMedia({media:'screen'});await page.keyboard.press('Escape');await page.setViewportSize({width:390,height:844});await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.locator('#slide .open-simulator').first().click();assert.ok(await page.evaluate(()=>{const r=document.querySelector('#simulator-dialog').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight;}));
  await page.keyboard.press('Escape');await page.locator('#page-picker').selectOption('4');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'notation mobile width');
  await page.locator('#slide .twist-play').nth(2).click();
  assert.ok(await page.locator('#simulator-dialog').isVisible(),'mobile twist dialog');
  await page.keyboard.press('Escape');
  for(let i=5;i<11;i++){await page.locator('#page-picker').selectOption(String(i));assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'advanced mobile width '+i);}
  assert.deepEqual(errors,[]);
  console.log(`PASS: ${cases} modal cases, static screen/print parity, header symbols, 200/600ms timing, pause/resume, observation stop, close cleanup, 11 A4 pages, mobile`);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
