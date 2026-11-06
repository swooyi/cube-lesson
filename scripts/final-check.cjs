const fs=require('node:fs/promises');
const path=require('node:path');
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const {spawn}=require('node:child_process');
const runtime='C:/Users/seung/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||runtime+'playwright');
const sharp=require(runtime+'sharp');
(async()=>{
 let browser,server;
 try{
  server=spawn(process.execPath,['scripts/serve.js'],{cwd:process.cwd(),env:{...process.env,PORT:'4187'},windowsHide:true});
  await new Promise((resolve,reject)=>{server.stdout.once('data',resolve);server.once('error',reject);server.once('exit',code=>reject(Error('server exited '+code)));});
  browser=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
  const context=await browser.newContext({viewport:{width:1920,height:1080}});const page=await context.newPage();
  await page.goto('http://127.0.0.1:4187/#3');await page.waitForSelector('#stage:not([hidden])');
  const highlights=[];
  for(let i=0;i<3;i++){
   highlights.push(await page.locator('.main-cube polygon[stroke="#c8aaff"]').count());
   if(i<2)await page.keyboard.press('Space');
  }
  assert.deepEqual(highlights,[1,2,3],'Space highlights one center, one edge, one corner');
  await page.screenshot({path:'validation/slide-03.png'});
  const response=await page.request.get('http://127.0.0.1:4187/cases.json');assert.equal((await response.json()).length,32,'HTTP server serves case data');
  const missing=await page.request.get('http://127.0.0.1:4187/missing-file');assert.equal(missing.status(),404);
  const fail=await browser.newContext({viewport:{width:1280,height:720}});await fail.route('**/*.woff2',route=>route.abort());
  const failPage=await fail.newPage();await failPage.goto('http://127.0.0.1:4187/');await failPage.waitForFunction(()=>document.querySelector('#loading').textContent.includes('불러오지 못했습니다'));
  assert(await failPage.locator('#stage').isHidden(),'font failure blocks lesson');
  const png=await sharp('assets/cubes/source-right-insert-white-up-3d.png').metadata();assert.equal(Math.max(png.width,png.height),1600,'source PNG export long edge');
  const svg=await fs.readFile('assets/cubes/source-right-insert-white-up-3d.svg','utf8');assert(svg.includes('<svg')&&!svg.includes('NaN'));
  const copied=[];
  for(const file of ['cube-engine.js','cube-simulator-model.js']){
    const original=await fs.readFile('C:/dev/FTO Image generator/src/'+file),copy=await fs.readFile('vendor/cube/'+file);
    assert(original.equals(copy),file+' byte identical');copied.push({file,sha256:crypto.createHash('sha256').update(copy).digest('hex')});
  }
  const thumbs=await Promise.all(Array.from({length:14},async(_,i)=>({input:await sharp(`validation/slide-${String(i+1).padStart(2,'0')}.png`).resize(480,270).toBuffer(),left:i%4*480,top:Math.floor(i/4)*270})));
  await sharp({create:{width:1920,height:1080,channels:3,background:'#080c14'}}).composite(thumbs).png().toFile('validation/contact-sheet.png');
  await fs.writeFile('validation/final-report.json',JSON.stringify({date:'2026-10-27',highlights,httpServer:'PASS',fontFailure:'PASS',sourceDownloads:{svg:'PASS',png:{width:png.width,height:png.height}},copied},null,2));
  console.log('PASS: progressive piece highlights, HTTP server, font failure, source exports, byte-identical imports');
 }finally{if(browser)await browser.close();if(server)server.kill();}
})().catch(e=>{console.error(e);process.exit(1)});
