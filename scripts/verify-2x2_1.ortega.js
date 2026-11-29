import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {applyTokens, FACE_COLORS, invertTokens, parseNotation} from '../vendor/cube/cube-engine.js';
import {whiteCases, ollCases, pblCases, ortegaOriented} from '../src/2x2_1.ortega/2x2_1.ortega-cases.js';

const ids = [0,1,2,3];
const sides = ['F','R','B','L'];
const finish = c => applyTokens(c.start,c.tokens,2);
function checkFace(state,face,color) {
  for (const i of ids) assert.equal(state[face+i],color,face+i);
}
function bars(state,offset) {
  return sides.filter(f => state[f+offset] === state[f+(offset+1)]).join('');
}

for (const [i,c] of whiteCases.entries()) {
  assert.equal(c.start[['R0','F1','U3'][i]],FACE_COLORS.U);
  for (const fixed of [0,2,3]) assert.equal(c.start['D'+fixed],FACE_COLORS.U);
  checkFace(finish(c),'D',FACE_COLORS.U);
}
const antiSune = ollCases.find(c => c.label === 'Anti Sune');
assert.deepEqual(antiSune.start,applyTokens(ortegaOriented,parseNotation("R' U2 R U R' U R",2),2));
const lCase = ollCases.find(c => c.label === 'L');
const lSetup = parseNotation("R U R' U' R' F R F'",2);
assert.deepEqual(lCase.tokens,invertTokens(lSetup));
assert.deepEqual(lCase.start,applyTokens(ortegaOriented,lSetup,2));
const recognition = [
  ['U2','F1','R1','B1'], ['U0','F0','R0','B0'], ['F1','B0','L0','L1'],
  ['F0','F1','B0','B1'], ['U1','U3','L0','L1'], ['U1','U3','F0','B1'], ['U0','U3','R1','F0']
];
for (const [i,c] of ollCases.entries()) {
  checkFace(c.start,'D',FACE_COLORS.U);
  const yellow = Object.keys(c.start).filter(id => c.start[id] === FACE_COLORS.D).sort();
  assert.deepEqual(yellow,recognition[i].sort(),c.label);
  const svg = await readFile(new URL('../assets/cubes/ortega/'+c.label.toLowerCase().replaceAll(' ','-')+'.svg',import.meta.url),'utf8');
  const stickers = [...svg.matchAll(/<path\b[^>]*data-sticker="([^"]+)"[^>]*>/g)];
  assert.equal(stickers.length,12);
  for (const [tag,id] of stickers) assert.equal(tag.match(/fill="([^"]+)"/)[1],yellow.includes(id)?FACE_COLORS.D:'#424242',c.label+' '+id);
  checkFace(finish(c),'U',FACE_COLORS.D);
  checkFace(finish(c),'D',FACE_COLORS.U);
}
assert.deepEqual(pblCases[0].tokens,parseNotation("R' F R F' R U2 R' U R U2 R'",2));
const barPositions = [['L','FRBL'],['','FRBL'],['B','B'],['F',''],['','L'],['','']];
for (const [i,c] of pblCases.entries()) {
  checkFace(c.start,'U',FACE_COLORS.D);
  checkFace(c.start,'D',FACE_COLORS.U);
  assert.deepEqual([bars(c.start,0),bars(c.start,2)],barPositions[i],c.label);
  const end = finish(c);
  for (const face of Object.keys(FACE_COLORS)) checkFace(end,face,end[face+'0']);
}
console.log('PASS: 3 white insertions, 7 OLL recognition diagrams and 6 PBL grips and solutions');

