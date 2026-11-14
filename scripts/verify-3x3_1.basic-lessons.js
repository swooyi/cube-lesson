import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {applyTokens,invertTokens} from '../vendor/cube/cube-engine.js';
globalThis.templateInputs=await Promise.all([1,2,'2단계 방법수정'].map(async n=>JSON.parse(await readFile(new URL(`../data/3x3_1.basic/${typeof n==='number'?n+'단계':n}.json`,import.meta.url),'utf8'))));
const {advancedCases,advancedColors}=await import('../src/3x3_1.basic/3x3_1.basic-advanced.js');
const equalFace=(s,id)=>s[id]===s[id[0]+'4'];
const lowerIds=s=>Object.keys(s).filter(id=>id[0]==='D'||id[0]!=='U'&&Number(id.slice(1))>=3);
let count=0;
for(const [stage,cases] of Object.entries(advancedCases))for(const c of cases){
 const step=Number(stage),s=c.start,ids=Object.keys(s),end=applyTokens(s,c.tokens);
 for(const color of new Set(Object.values(s)))assert.equal(Object.values(s).filter(x=>x===color).length,9,c.id+' legal color counts');
 if(step===3)assert.ok([1,3,5,7].every(i=>equalFace(s,'D'+i)),c.id+' white cross');
 if(step===4)assert.ok(ids.filter(id=>id[0]==='D'||id[0]!=='U'&&Number(id.slice(1))>=6).every(id=>equalFace(s,id)),c.id+' first layer');
 if(step>=5)assert.ok(lowerIds(s).every(id=>equalFace(s,id)),c.id+' lower layers');
 if(step>=6)assert.ok([1,3,5,7].every(i=>equalFace(s,'U'+i)),c.id+' yellow cross');
 if(step>=7)assert.ok(ids.filter(id=>id[0]==='U').every(id=>equalFace(s,id)),c.id+' yellow face');
 if(step===8)assert.ok(['F','R','B','L'].every(f=>[0,2].every(i=>equalFace(s,f+i))),c.id+' corners');
 if(step===5){
  for(let at=0;at<=c.tokens.length;at++){const colors=advancedColors(c,at),state=applyTokens(s,c.tokens.slice(0,at));
   for(const pair of [['U1','B1'],['U3','L1'],['U5','R1'],['U7','F1'],['D1','F7'],['D3','L7'],['D5','R7'],['D7','B7'],['F3','L5'],['F5','R3'],['B3','R5'],['B5','L3']])if(pair.some(id=>state[id]==='#fff100'))for(const id of pair)if(state[id]!=='#fff100')assert.equal(colors[id],'#424242',c.id+' yellow edge side masked during moves');
  }
 const expected=c.id==='cross-dot'?0:2;assert.equal([1,3,5,7].filter(i=>equalFace(s,'U'+i)).length,expected,c.id+' recognition');}
 if(c.id==='edge-out'){assert.equal(s.F5,s.R4,'flipped edge front');assert.equal(s.R3,s.F4,'flipped edge right');}
 if(c.id==='edge-wrong-slot'){assert.equal(s.F3,s.R4,'target in front-left slot');assert.equal(s.L5,s.F4,'target in front-left slot');}
 if(step===4&&c.pauses.length){const extracted=advancedColors(c,c.pauses[0]);assert.equal(Object.entries(extracted).filter(([id,color])=>id[0]==='U'&&color!=='#424242'&&id!=='U4').length,1,'target extracted to top');}
 if(c.id==='perm-corners')assert.equal(s.F0,s.F2,'front headlights');
 if(c.id==='corners-none')assert.ok(['F','R','B','L'].every(f=>s[f+'0']!==s[f+'2']),'no headlights');
 assert.ok(Object.keys(end).every(id=>equalFace(end,id)),c.id+' complete solved fixture');
 const visible=Object.values(c.masked).filter(x=>x!=='#424242').length;
 assert.ok(step===8?visible===54:visible<54,c.id+' previous stages visible and future stickers grey');
 const previous=step===3?['D1','D3','D5','D7','F7','R7','B7','L7']:step===4?ids.filter(id=>id[0]==='D'||id[0]!=='U'&&Number(id.slice(1))>=6):lowerIds(s);
 for(const id of previous)assert.equal(c.masked[id],s[id],c.id+' previous stage color '+id);
 if(step>=6)for(const i of [1,3,5,7])assert.equal(c.masked['U'+i],s['U'+i],c.id+' previous yellow cross');
 if(step>=7)for(let i=0;i<9;i++)assert.equal(c.masked['U'+i],s['U'+i],c.id+' previous yellow face');
 for(let i=0;i<=c.tokens.length;i++){
  const colors=advancedColors(c,i);
  if(!(step===8&&i===c.tokens.length))assert.equal(Object.values(colors).filter(x=>x!=='#424242').length,visible,c.id+' tracked mask');
  const state=applyTokens(s,c.tokens.slice(0,i));
  assert.deepEqual(applyTokens(state,invertTokens(c.tokens.slice(0,i))),s,c.id+' reversible moves');
 }
 if(step===6){let index=0;for(const g of c.boundaries){index=g.end;if(g.name.includes('코너 ·')){const state=applyTokens(s,c.tokens.slice(0,index));assert.equal(state.D2,state.D4,'yellow target oriented at group end');}}}
 for(const pause of c.pauses)assert.ok(pause>0&&pause<c.tokens.length,c.id+' interior observation point');
 count++;
}
assert.equal(advancedCases[4].length,4);
assert.equal(advancedCases[7].length,2);
assert.equal(advancedCases[8].length,4);
console.log(`PASS: ${count} cases; stage prerequisites, completion, tracking masks, reverse moves, corner orientation, observation points`);

const {daisyCases}=await import('../src/3x3_1.basic/3x3_1.basic-lessons.js');
assert.equal(daisyCases.length,6);
for(const [i,c] of daisyCases.entries()){
 assert.equal(c.start.D4,'#ffffff','white center stays visible');
 const end=applyTokens(c.start,c.tokens);
 assert.equal(Object.values(c.start).filter(color=>color==='#ff0d00').length,1,'one red target');
 assert.equal(Object.entries(c.start).filter(([id,color])=>id[1]!=='4'&&color==='#ffffff').length,i===2?2:i>=3?4:1,'only target and optional blocking edge');
 assert.equal(Object.entries(end).filter(([id,color])=>id[0]==='U'&&color==='#ffffff').length,i===2?2:i>=3?4:1,'white edges finish on top');
 if(i>=3)assert.equal(Object.entries(c.start).filter(([id,color])=>id[0]==='U'&&color==='#ffffff').length,3,'three completed white edges restored');
 const face=i===1||i===4?'F':'R';
 assert.equal(end[face+'1'],'#ff0d00','target red side remains paired with white');
}
assert.equal(daisyCases[1].start.R3,'#ffffff','side-facing white');
assert.equal(daisyCases[1].start.F5,'#ff0d00','front-facing red');
const blocked=daisyCases[2];
assert.equal(blocked.start.U5,'#ffffff','destination initially occupied');
assert.notEqual(applyTokens(blocked.start,blocked.tokens.slice(0,1)).U5,'#ffffff','U frees destination before lifting');
console.log('PASS: 6 daisy cases; white-red targets, side-facing move, clearing occupied destination and preserving white edges');

const {crossCase,crossGoal}=await import('../src/3x3_1.basic/3x3_1.basic-lessons.js');
assert.deepEqual(crossCase.start,{...templateInputs[2].image.base,D4:'#ffffff'});
assert.equal(crossCase.tokens.length,11);
let crossState=crossCase.start,lowered=0;
for(const token of crossCase.tokens){
 const before=crossState;
 if(token.move==='F')assert.equal(before.F1,before.F4,'front edge aligned before lowering');
 crossState=applyTokens(before,[token]);
 if(token.move==='Dw')for(let i=0;i<9;i++)assert.equal(crossState['U'+i],before['U'+i],'upper layer stays fixed');
 if(token.move==='F')lowered++;
 assert.equal([1,3,5,7].filter(i=>crossState['D'+i]==='#ffffff').length,lowered,'completed white edges preserved');
 for(const face of ['F','R','B','L'])if(crossState[face+'7']!=='#2c2d2d')assert.equal(crossState[face+'7'],crossState[face+'4'],'completed sides stay aligned');
}
assert.deepEqual(crossState,crossGoal);
assert.equal(lowered,4);
console.log('PASS: supplied step 2 sequence; fixed upper layer, center alignment, four lowered edges and preserved completed sides');
