// Run only when deliberately refreshing the renderer from the user's reference project.
import {readFile,writeFile} from 'node:fs/promises';
const source=await readFile('C:/dev/FTO Image generator/src/cube-3x3.js','utf8');
let svg=source.slice(source.indexOf('function svgElement('),source.indexOf('function readPresets('));
svg=svg.replace(/function renderSvg\(view, colors, interactive = false\) \{\r?\n  const size = state.size;/, 'export function renderSvg(view, colors, options = {}) {\n  const state = { size:3, showBackFaces:false, labels:false, ...options };\n  const size = state.size;');
if(!svg.includes('export function renderSvg'))throw Error('SVG extraction did not find renderer');
svg=svg.replace(/    if \(interactive\) \{[\s\S]*?\n    \}/,'');
svg=svg.replace('"font-family": "sans-serif"','"font-family": "Pretendard"');
await writeFile(new URL('../vendor/cube/cube-svg.js',import.meta.url),'// Extracted from cube-3x3.js; see SOURCE.md for changes and provenance.\n'+svg);
