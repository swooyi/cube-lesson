import {parseNotation} from '../../vendor/cube/cube-engine.js';
import {coloredCube,renderTurnDiagram,moveLabel} from './renderer.js';

export const ocllTokens=text=>parseNotation(text.replace(/\(([^()]*)\)x(\d+)/g,(_,moves,n)=>Array(Number(n)).fill(moves).join(' ')).replace(/[()/]/g,' ').replace(/[’′]/g,"'"));
const algorithmGroups=text=>(text.includes('/')?text.split('/'):(text.match(/\([^)]*\)(?:x\d+)?|[^()]+/g)||[])).filter(group=>group.trim());
export const algorithmHtml=text=>algorithmGroups(text).map(group=>{
 const repeat=group.match(/\)x(\d+)$/),moves=group.replace(/\)x\d+$/,'').replace(/[()]/g,'').replaceAll("'",'′').trim();
 const html=`<span class="ocll-alg-group">${moves}</span>`;
 return repeat?`<span class="ocll-alg-repeat">${html} <span class="ocll-alg-multiplier">×${repeat[1]}</span></span>`:html;
}).join(' ');
export const algorithmDiagrams=text=>algorithmGroups(text).map(group=>{
 const repeat=group.match(/\)x(\d+)$/),moves=group.replace(/\)x\d+$/,'').replace(/[()]/g,'').trim();
 return `<div class="ocll-turn-group"><div class="ocll-turns" data-ocll-turns="${moves}"></div>${repeat?`<span class="ocll-turn-repeat">×${repeat[1]}</span>`:''}</div>`;
}).join('');

export function fillAlgorithmDiagrams(root){
 for(const holder of root.querySelectorAll('[data-ocll-turns]'))holder.replaceChildren(...ocllTokens(holder.dataset.ocllTurns).map(token=>{
  const card=document.createElement('span');card.className='ocll-static-move';card.append(renderTurnDiagram(token));
  const label=document.createElement('small');label.textContent=moveLabel(token)+(token.turns===3?'′':token.turns===2?'2':'');card.append(label);return card;
 }));
}

// Serialize local SVGs instead of drawing file:// images onto a tainted canvas.
async function svgImage(source){
 const image=new Image();
 const url=URL.createObjectURL(new Blob([source],{type:'image/svg+xml'}));
 try{
  image.src=url;
  await image.decode();
  return image;
 }finally{URL.revokeObjectURL(url);}
}

let sheetImage,turnBounds;
async function cardCanvas({c,holder}){
 const card=holder?.classList.contains('ocll-card')?holder:null;
 const state=card?.querySelector('[data-ocll-cube] svg')||holder?.querySelector('svg')||coloredCube(c.start,c.camera);
 const cube=state.cloneNode(true);
 if(card)for(const label of cube.querySelectorAll('[data-face-symbol]'))label.setAttribute('font-size',58);
 const top=c.svg|| (card?pllViews[c.label]:null);
 const [start,view,sheet]=await Promise.all([
  svgImage(new XMLSerializer().serializeToString(cube)),top&&svgImage(top),
  sheetImage??=svgImage(turnSheet.replace('<svg ','<svg width="1800" height="1760" '))
 ]);
 turnBounds??=new Map(Array.from(turnSheet.matchAll(/<view id="([^"]+)" viewBox="([^"]+)"/g),
  ([,id,box])=>[id,box.split(' ').map(Number)]));
 const canvas=document.createElement('canvas');
 canvas.width=820;
 canvas.height=2000;
 const ctx=canvas.getContext('2d');
 ctx.scale(2,2);
 ctx.textBaseline='middle';
 const ink='#203049',muted='#526174';
 function text(value,x,y,size,color=ink,bold=false,align='left'){
  ctx.fillStyle=color;
  ctx.font=(bold?'700 ':'400 ')+size+'px Maplestory, sans-serif';
  ctx.textAlign=align;
  ctx.fillText(value,x,y,382);
 }
 function box(x,y,w,h,fill='#edf4f8'){
  ctx.beginPath();ctx.roundRect(x,y,w,h,6);ctx.fillStyle=fill;ctx.fill();
 }
 let y=14;
 function lines(value,size,color,bg){
  ctx.font=size+'px Maplestory, sans-serif';
  let line='';
  for(const word of value.split(' ')){
   if(ctx.measureText(line+' '+word).width>362){row();line='';}
   line+=(line?' ':'')+word;
  }
  row();
  function row(){
   if(bg)box(12,y,386,30,bg);
   text(line,bg?20:12,y+(bg?15:10),size,color);
   y+=bg?33:21;
  }
  y+=4;
 }
 text(c.name||c.label,12,y+8,20,ink,true);
 y+=26;
 if(view){
  ctx.drawImage(view,54,y,102,96);
  text(card.querySelector('figcaption').textContent,105,y+106,12,muted,false,'center');
 }
 const center=view?305:205;
 ctx.drawImage(start,center-63,y,126,98);
 text('시작 모습',center,y+106,12,muted,false,'center');
 y+=124;
 const hint=card?.querySelector('.ocll-recognition')?.textContent;
 if(hint)lines(hint,14,ink);
 if(c.setup)lines('Setup  '+c.setup.replaceAll("'2",'2').replaceAll("'",'′'),15,'#6b437b','#f6f0f8');

 const groups=card?Array.from(card.querySelectorAll('.ocll-turn-group'),group=>({
  tokens:ocllTokens(group.querySelector('.ocll-turns').dataset.ocllTurns),
  repeat:group.querySelector('.ocll-turn-repeat')?.textContent
 })):(c.boundaries||[{start:0,end:c.tokens.length}]).map(g=>({tokens:c.tokens.slice(g.start,g.end)}));
 const moves=groups.flatMap(({tokens,repeat})=>{
  const chunks=[];
  for(let i=0;i<tokens.length;i+=8)chunks.push({tokens:tokens.slice(i,i+8),repeat});
  return chunks;
 });
 for(const diagrams of [false,true]){
  let x=12;
  const height=diagrams?60:32;
  for(const {tokens,repeat} of moves){
   const labels=tokens.map(t=>moveLabel(t)+(t.turns===3?'′':t.turns===2?'2':''));
   const value=labels.join(' ');
   ctx.font='16px Maplestory, sans-serif';
   const width=diagrams?tokens.length*39+6:Math.ceil(ctx.measureText(value).width)+16;
   const gap=repeat?30:0;
   if(x+width+gap>398){x=12;y+=height+6;}
   box(x,y,width,height);
   if(diagrams){
    tokens.forEach((token,i)=>{
     const id=renderTurnDiagram(token).firstChild.getAttribute('href').split('#')[1];
     ctx.drawImage(sheet,...turnBounds.get(id),x+3+i*39,y+2,39,39);
     text(labels[i],x+22.5+i*39,y+49,13,ink,false,'center');
    });
   }else text(value,x+8,y+16,16);
   if(repeat)text(repeat,x+width+4,y+height/2,14);
   x+=width+gap+6;
  }
  y+=height+7;
 }
 const note=card?.querySelector('.ocll-repeat-note')?.textContent;
 if(note)lines(note,13,muted);
 const output=document.createElement('canvas');
 output.width=canvas.width;output.height=2*(y+6);
 const out=output.getContext('2d');
 out.fillStyle='white';out.fillRect(0,0,output.width,output.height);
 out.drawImage(canvas,0,0);
 out.strokeStyle='#dfe8ef';out.lineWidth=2;out.beginPath();out.roundRect(1,1,output.width-2,output.height-2,16);out.stroke();
 return output;
}

async function cardPng(entries){
 await document.fonts.ready;
 const cards=await Promise.all(entries.map(cardCanvas));
 const canvas=document.createElement('canvas');
 canvas.width=cards[0].width;
 canvas.height=cards.reduce((sum,card)=>sum+card.height+16,-16);
 const ctx=canvas.getContext('2d');
 ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
 let y=0;
 for(const card of cards){ctx.drawImage(card,0,y);y+=card.height+16;}
 return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('PNG 생성 실패')),'image/png'));
}

export function copyButton(c,holder){
 const entry={c,holder};
 const button=clipboardButton(c.name||c.label,'단일 복사',[entry]);
 button.copyEntry=entry;
 return button;
}

export function addGroupCopy(heading,container){
 const entries=Array.from(container.querySelectorAll('.copy-alg'),button=>button.copyEntry).filter(Boolean);
 if(!entries.length)return;
 heading.classList.add('copy-heading');
 heading.append(clipboardButton(heading.textContent,'그룹 복사',entries));
}

function clipboardButton(name,label,entries){
 const button=document.createElement('button');
 button.type='button';
 button.className='copy-alg';
 button.textContent=label;
 button.setAttribute('aria-label',name+' 이미지 '+label);
 button.setAttribute('aria-live','polite');
 let timer;
 button.onclick=async()=>{
  clearTimeout(timer);
  try{
   await navigator.clipboard.write([new ClipboardItem({'image/png':cardPng(entries)})]);
   button.textContent='복사됨';
  }catch(error){
   console.error(error);
   button.textContent='복사 실패';
  }
  timer=setTimeout(()=>button.textContent=label,1500);
 };
 return button;
}
