import {readFile} from 'node:fs/promises';
import {buildLesson} from './build-lesson.js';
const f2lInput = JSON.parse(await readFile(new URL('../data/3x3_3.advanced/f2l.json', import.meta.url), 'utf8'));
const ollInput = JSON.parse(await readFile(new URL('../data/3x3_3.advanced/oll.json', import.meta.url), 'utf8'));
const pllInput = JSON.parse(await readFile(new URL('../data/3x3_3.advanced/pll.json', import.meta.url), 'utf8'));
await buildLesson('3x3_3.advanced', ['../shared/algorithm', '3x3_3.advanced'], {f2lInput, ollInput, pllInput});
