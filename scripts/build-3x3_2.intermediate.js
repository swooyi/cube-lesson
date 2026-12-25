import {readFile} from 'node:fs/promises';
import {buildLesson} from './build-lesson.js';
const ocllInput = JSON.parse(await readFile(new URL('../data/3x3_2.intermediate/ocll.json', import.meta.url), 'utf8'));
const cornerInput = JSON.parse(await readFile(new URL('../data/3x3_2.intermediate/corners.json', import.meta.url), 'utf8'));
const {palette,cases:{Ua,Ub,H,Z}} = JSON.parse(await readFile(new URL('../data/3x3_3.advanced/pll.json', import.meta.url), 'utf8'));
await buildLesson('3x3_2.intermediate', ['../shared/algorithm', '3x3_2.intermediate-oll', '3x3_2.intermediate'], {ocllInput,cornerInput,epllInput:{palette,Ua,Ub,H,Z}});
