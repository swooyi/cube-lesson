const fs = require('node:fs/promises');
const path = require('node:path');
const {chromium} = require(process.env.PLAYWRIGHT_PATH || 'C:/Users/seung/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
 const context=await browser.newContext({viewport:{width:1920,height:1080},acceptDownloads:true});
 const page=await context.newPage();
 const errors=[]; page.on('pageerror',e=>errors.push(e.message));
 await page.goto('file:///C:/dev/FTO%20Image%20generator/image-gen-3x3.html');
 await page.waitForSelector('#cube-3d-preview svg');
 await page.locator('#input-mode').selectOption('alg');
 await page.locator('#notation').fill("U R U' R' U' F' U F");
 const before=await page.locator('#cube-3d-preview svg [data-sticker]').evaluateAll(es=>Object.fromEntries(es.map(e=>[e.dataset.sticker,e.getAttribute('fill')])));
 for(const format of ['svg','png']){
   const downloaded=page.waitForEvent('download');await page.locator(`[data-download="3d"][data-format="${format}"]`).click();
   const download=await downloaded;await download.saveAs(path.resolve(`assets/cubes/source-right-insert-white-up-3d.${format}`));
   if(await download.failure())throw Error('Download failed');
 }
 await page.locator('#cube-tab-simulator').click();
 await page.locator('#cube-sim-next').click();
 await page.waitForFunction(()=>document.querySelector('#cube-sim-progress').textContent.startsWith('1 /') && !document.querySelector('#cube-sim-progress').textContent.includes('회전 중'));
 await page.locator('#cube-sim-prev').click();
 await page.waitForFunction(()=>document.querySelector('#cube-sim-progress').textContent.startsWith('0 /') && !document.querySelector('#cube-sim-progress').textContent.includes('회전 중'));
 await page.locator('#cube-sim-play').click();
 await page.waitForFunction(()=>document.querySelector('#cube-sim-progress').textContent.startsWith('8 /') && !document.querySelector('#cube-sim-progress').textContent.includes('회전 중'));
 await page.locator('#cube-sim-start').click();
 await page.screenshot({path:path.resolve('validation/source-simulator.png')});
 await fs.writeFile('validation/source-browser.json',JSON.stringify({mode:'Alg',algorithm:"U R U' R' U' F' U F",before,checks:['SVG preview','SVG download','PNG download','next','previous','autoplay to end','reset'],errors},null,2));
 await browser.close();
 console.log('PASS: original generator browser preview and simulator controls');
})().catch(e=>{console.error(e);process.exit(1)});
