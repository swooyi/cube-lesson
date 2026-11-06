// Records actual Chromium viewport frames into a silent WebM for layout/timing review.
const fs=require('node:fs/promises');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'C:/Users/seung/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
 const context=await browser.newContext({viewport:{width:1920,height:1080}});await context.setOffline(true);
 const page=await context.newPage();await page.goto(pathToFileURL(path.resolve('index.html')).href+'#8');await page.waitForSelector('#stage:not([hidden])');
 await page.keyboard.press('g');
 await page.evaluate(()=>{
  const canvas=document.createElement('canvas');canvas.width=1920;canvas.height=1080;
  const chunks=[],recorder=new MediaRecorder(canvas.captureStream(30),{mimeType:'video/webm;codecs=vp9',videoBitsPerSecond:8000000});
  recorder.ondataavailable=e=>chunks.push(e.data);
  window.recording={canvas,context:canvas.getContext('2d'),recorder,chunks};recorder.start();
 });
 const cdp=await context.newCDPSession(page);let frames=0,pending=Promise.resolve();
 cdp.on('Page.screencastFrame',event=>{
  cdp.send('Page.screencastFrameAck',{sessionId:event.sessionId}).catch(()=>{});
  pending=pending.then(()=>page.evaluate(async data=>{
    const image=new Image();image.src='data:image/jpeg;base64,'+data;await image.decode();window.recording.context.drawImage(image,0,0,1920,1080);
  },event.data)).then(()=>{frames++;});
 });
 await cdp.send('Page.startScreencast',{format:'jpeg',quality:85,maxWidth:1920,maxHeight:1080,everyNthFrame:2});
 await page.waitForTimeout(600);await page.keyboard.press('p');
 await page.waitForFunction(()=>window.lesson.snapshot.turn===8&&!window.lesson.snapshot.animating);
 await page.waitForTimeout(700);await cdp.send('Page.stopScreencast');await pending;
 const encoded=await page.evaluate(async()=>{
  const r=window.recording;await new Promise(resolve=>{r.recorder.onstop=resolve;r.recorder.stop();});
  const bytes=new Uint8Array(await new Blob(r.chunks,{type:'video/webm'}).arrayBuffer());
  let text='';for(let i=0;i<bytes.length;i+=8192)text+=String.fromCharCode(...bytes.slice(i,i+8192));return btoa(text);
 });
 await fs.writeFile('validation/recording-preview.webm',Buffer.from(encoded,'base64'));
 await page.goto(pathToFileURL(path.resolve('validation/recording-preview.webm')).href);
 await page.locator('video').evaluate(async v=>{v.muted=true;await v.play();});await page.waitForTimeout(1000);
 const playback=await page.locator('video').evaluate(v=>({width:v.videoWidth,height:v.videoHeight,currentTime:v.currentTime,decodedFrames:v.getVideoPlaybackQuality().totalVideoFrames}));
 if(playback.width!==1920||playback.height!==1080||playback.decodedFrames<2)throw Error('Recording playback failed');
 await fs.writeFile('validation/recording-report.json',JSON.stringify({date:'2026-10-27',method:'Chromium viewport screencast to Canvas MediaRecorder',targetFps:30,audio:false,case:'middle-right',moveDurationMs:600,capturedFrames:frames,playback,notes:'타이밍·하단 여백 검토용 무음 녹화. 실제 마이크/OBS/유튜브 업로드는 미검증.'},null,2));
 await browser.close();console.log('PASS: 1080p silent viewport recording encoded and played back');
})().catch(e=>{console.error(e);process.exit(1)});
