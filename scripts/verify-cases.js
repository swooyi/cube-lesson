import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {identityState,parseNotation,applyTokens,geometry} from '../vendor/cube/cube-engine.js';
import {base,checks,algs} from './build-cases.js';
const cases=JSON.parse(await readFile(new URL('../cases.json',import.meta.url)));
const groups = [...new Set(geometry.map(g=>g.position.join(',')))].map(p=>geometry.filter(g=>g.position.join(',')===p));
const pieceKey = ids=>ids.slice().sort().join('/');
const inventory=new Set(groups.map(gs=>pieceKey(gs.map(g=>g.id))));
const centerIds=['U4','R4','F4','D4','L4','B4'];
const isYellow=id=>id[0]===base.U4[0];
const result=[];
for(const c of cases) {
  const start=applyTokens(c.base==='white-up'?identityState():base,parseNotation(c.setup));
  const finish=applyTokens(start,parseNotation(c.algorithm));
  // Every sticker appears once and every physical piece stays together.
  for(const s of [start,finish]) {
    assert.equal(new Set(Object.values(s)).size,54,c.id+' sticker bijection');
    assert.equal(new Set(groups.map(gs=>pieceKey(gs.map(g=>s[g.id])))).size,26,c.id+' unique pieces');
    for(const gs of groups) assert(inventory.has(pieceKey(gs.map(g=>s[g.id]))),c.id+' intact piece');
  }
  for(const name of c.preserve) {assert(checks[name](start),c.id+' start '+name);assert(checks[name](finish),c.id+' finish '+name);}
  if(c.stage>=2) for(const id of centerIds) assert.equal(finish[id],base[id],c.id+' centers');
  if(c.stage===2) assert(checks.firstLayer(finish),c.id+' first layer complete');
  if(c.stage===2){
    const whiteFace={'corner-right':'R0','corner-front':'F2','corner-up':'U8'}[c.id];
    assert.equal(start[whiteFace][0],'U',c.id+' white sticker on labelled face');
    assert.deepEqual(['U8','F2','R0'].map(id=>start[id]).sort(),['D2','F8','R6'].map(id=>base[id]).sort(),c.id+' target corner above correct slot');
  }
  if(c.stage===3 && !c.ejection) {
    assert(checks.f2l(finish),c.id+' middle complete');
    assert.equal(start.F1[0],base.F4[0],c.id+' front aligned');
    assert(![start.U7,start.F1].some(isYellow),c.id+' target has no yellow');
  }
  if(c.ejection) {
    const target=geometry.filter(g=>g.position.join(',')==='1,0,1').map(g=>start[g.id]);
    assert(target.every(id=>!isYellow(id) && id[0]!=='U'),c.id+' trapped middle edge');
    const destination=groups.find(gs=>gs.every(g=>target.includes(finish[g.id])));
    assert.equal(destination[0].position[1],1,c.id+' edge ejected to top');
  }
  if(c.stage===4) assert(checks.yellowCross(finish),c.id+' cross complete');
  if(c.stage===5) assert(checks.yellowFace(finish),c.id+' yellow complete');
  if(c.stage===6) assert(checks.cornersPlaced(finish),c.id+' corners placed');
  if(c.stage===7) assert(checks.solved(finish),c.id+' solved including AUF');
  let grouped=start;
  for(const group of c.groups){
    if(c.stage===6 && group===algs.corners){
      const pairs=['F','R','B','L'].filter(f=>grouped[f+'0'][0]===grouped[f+'2'][0]);
      assert(!pairs.length||pairs.includes('L'),c.id+' matching corner pair on left before every algorithm');
    }
    if(c.stage===7 && group===algs.edges){
      const blocks=['F','R','B','L'].filter(f=>grouped[f+'0'][0]===grouped[f+'1'][0] && grouped[f+'1'][0]===grouped[f+'2'][0]);
      assert(!blocks.length||blocks.includes('B'),c.id+' matching upper block at back before every algorithm');
    }
    grouped=applyTokens(grouped,parseNotation(group));
  }
  if(c.id==='flip') assert(checks.solved(finish),'x2 reaches white-down base');
  if(c.id==='white-cross') assert.deepEqual(finish,identityState(),'white cross example complete');
  c.validation='시작 조건·조각 위치/방향·종료 목표·보존 조건 검사 통과';
  result.push({id:c.id,moves:parseNotation(c.algorithm).length,preserve:c.preserve,status:'PASS'});
}
const orientedSignature=(s,kind)=>geometry.filter(g=>g.position[1]===1 && (kind==='corner'?g.position.every(v=>v!==0):g.position.filter(v=>v===0).length===1)).map(g=>isYellow(s[g.id])?'1':'0').join('');
function coverage(stage,key){
  const states=[base,...cases.filter(c=>c.stage===stage).map(c=>applyTokens(base,parseNotation(c.setup)))];
  return new Set(states.flatMap(s=>['','U','U2',"U'"].map(u=>key(applyTokens(s,parseNotation(u)))))).size;
}
const coverageCounts={edgeOrientations:coverage(4,s=>orientedSignature(s,'edge')),cornerOrientations:coverage(5,s=>orientedSignature(s,'corner'))};
assert.equal(coverageCounts.edgeOrientations,8,'all eight legal top-edge orientation patterns covered under U');
assert.equal(coverageCounts.cornerOrientations,27,'all 27 legal corner orientation patterns covered under U');
await writeFile(new URL('../cases.json',import.meta.url),JSON.stringify(cases,null,2)+'\n');
await writeFile(new URL('../validation/cases-report.json',import.meta.url),JSON.stringify({date:'2026-10-27',count:result.length,coverageCounts,result},null,2)+'\n');
console.log(`PASS: ${cases.length} cases, legal pieces, preconditions, preservation and goals`);
