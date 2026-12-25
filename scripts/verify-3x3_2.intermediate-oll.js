import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {applyTokens,parseNotation,invertTokens,identityState} from '../vendor/cube/cube-engine.js';
globalThis.ocllInput=JSON.parse(await readFile(new URL('../data/3x3_2.intermediate/ocll.json',import.meta.url),'utf8'));
globalThis.cornerInput=JSON.parse(await readFile(new URL('../data/3x3_2.intermediate/corners.json',import.meta.url),'utf8'));
const {ocllCases,cornerCases,edgeCases}=await import('../src/3x3_2.intermediate/3x3_2.intermediate-oll.js');
assert.deepEqual(ocllCases.map(c=>c.name),['H','Pi','U','T','L','AntiSune','Sune']);
assert.deepEqual(parseNotation("f f'"),parseNotation("Fw Fw'"),'f retains wide-turn direction');
assert.deepEqual(ocllCases.find(c=>c.name==='H').tokens,parseNotation("F R U R' U' R U R' U' R U R' U' F'"),'H repeats the four moves three times');
for(const c of ocllCases){
 assert.equal(c.sourceId,String(21+['H','Pi','U','T','L','AntiSune','Sune'].indexOf(c.name)));
 assert.ok([1,3,4,5,7].every(i=>c.start['U'+i]==='#fff100'),c.name+' starts with yellow cross');
 assert.deepEqual(parseNotation(c.setup),invertTokens(c.tokens),c.name+' setup is the inverse algorithm');
 assert.deepEqual(applyTokens(applyTokens(identityState(),parseNotation(c.setup)),c.tokens),identityState(),c.name+' setup and algorithm restore every sticker');
 assert.equal(c.image.notation,c.setup,c.name+' image uses the same setup');
 const stickers=[...c.svg.matchAll(/<path\b[^>]*fill="([^"]+)"[^>]*data-sticker="([^"]+)"[^>]*>/g)];
 assert.equal(stickers.length,21,c.name+' LL diagram includes the top and adjacent sides');
 for(const [,color,id] of stickers)assert.equal(color,c.start[id],c.name+' LL diagram matches start sticker '+id);
 for(const id of ['U0','U1','U2','U3','U4','U5','U6','U7','U8'])assert.equal(c.states.at(-1)[id],'#fff100',c.name+' completes yellow face');
 for(const state of [c.start,c.states.at(-1)])for(const face of ['F','R','B','L','D'])for(let i=face==='D'?0:3;i<9;i++)assert.equal(state[face+i],state[face+'4'],c.name+' preserves F2L');
 assert.deepEqual(c.states.at(-1),applyTokens(c.start,c.tokens),c.name+' final simulator state');
}
console.log('PASS: seven OCLL cases; inverse setups, H repetition, matching LL diagrams, yellow-cross prerequisites, yellow-face completion and F2L preservation');

assert.deepEqual(cornerCases.map(c=>c.sourceId),['11','20']);
for(const c of cornerCases){
 const pairs=[...'FRBL'].filter(f=>c.start[f+0]===c.start[f+2]);
 assert.deepEqual(pairs,c.sourceId==='11'?['L']:[]);
 assert.deepEqual(parseNotation(c.setup),invertTokens(c.tokens));
 assert.deepEqual(c.states.at(-1),c.image.base);
 const stickers=[...c.svg.matchAll(/fill="([^"]+)" data-sticker="([^"]+)"/g)];
 assert.equal(stickers.length,21);
 for(const [,color,id] of stickers)assert.equal(color,c.start[id]);
}
console.log('PASS: both corner cases, recognition, diagrams and solutions');

const pll=JSON.parse(await readFile(new URL('../data/3x3_3.advanced/pll.json',import.meta.url),'utf8'));
for(const option of [0,1]){
 for(const c of edgeCases({palette:pll.palette,...pll.cases},{Ua:option,Ub:option,H:option,Z:option})){
  assert.doesNotMatch(c.algorithm+c.setup,/M2/);
  const end=c.states.at(-1);
  for(const id of Object.keys(end)){
   assert.equal(end[id],end[id[0]+'4'],c.name+' solves every face');
   if(!/^[FRBL]1$/.test(id))assert.equal(c.start[id],end[id],c.name+' only moves upper edges');
  }
 }
}
console.log('PASS: both variants for Ua, Ub, H and Z');
