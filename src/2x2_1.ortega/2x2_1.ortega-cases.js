import {applyTokens, invertTokens, parseNotation, solvedState} from '../../vendor/cube/cube-engine.js';

export const ortegaCamera = {yaw: -Math.PI / 6, pitch: .52};
export const ortegaSolved = applyTokens(solvedState(2), parseNotation('z2', 2), 2);

function example(label, algorithm, hint, goal, complete, camera=ortegaCamera) {
  const tokens = parseNotation(algorithm, 2);
  const start = applyTokens(goal, invertTokens(tokens), 2);
  return {label, algorithm, hint, start, tokens, complete, camera, size: 2};
}

// https://speedcubedb.com/a/2x2/OrtegaPBL
export const pblCases = [
  ['Adj', "R' F R F' R U2 R' U R U2 R'", '완성된 층을 아래에 두고 윗층의 같은 색 한 쌍이 왼쪽을 보도록 잡습니다.', {...ortegaCamera, yaw: Math.PI / 6}],
  ['Opp', "R U' R' U' F2 U' R U R' U F2", '윗층에는 쌍이 없고 아랫층은 완성입니다. 어느 옆면을 앞으로 잡아도 됩니다.'],
  ['Adj Adj', "R2 U' R2 U2 F2 U' R2", '윗층과 아랫층에 한 쌍씩 있습니다. 두 쌍을 모두 뒷면에 두고 시작합니다.', {...ortegaCamera, showBackFace: true}],
  ['Adj Opp', "R U' R F2 R' U R'", '윗층의 한 쌍을 앞에 둡니다. 아랫층에는 쌍이 없습니다.'],
  ['Opp Adj', "R2 U R2 U' R2 U R2 U' R2", '노란 면을 위에 두고 아랫층의 한 쌍이 왼쪽을 보도록 잡습니다. 윗층에는 쌍이 없습니다.', {...ortegaCamera, yaw: Math.PI / 6}],
  ['Opp Opp', 'R2 F2 R2', '두 층 모두 쌍이 없습니다. 앞면을 정하고 반 바퀴씩 세 번 돌립니다.']
].map(([label, algorithm, hint, camera]) => example(label, algorithm, hint, ortegaSolved, '여섯 면이 모두 완성되었습니다.', camera));

// Leave both layers permuted so the OLL examples lead into the PBL lesson.
export const ortegaOriented = applyTokens(ortegaSolved, parseNotation("R2 U R2 U2 B2 U R2", 2), 2);
// https://speedcubedb.com/a/2x2/OrtegaOLL
export const ollCases = [
  ['Sune', "R U R' U R U2 R'", '윗면 앞줄의 왼쪽 한 칸이 노란색입니다. 앞면의 노란색은 오른쪽에 있습니다.'],
  ['Anti Sune', "R' U' R U' R' U2 R", '윗면 뒷줄의 왼쪽 한 칸이 노란색입니다. 앞면의 노란색은 왼쪽에 있습니다.'],
  ['Pi', "F R U R' U' R U R' U' F'", '윗면은 0칸입니다. 왼쪽 면에 노란색 두 칸이 나란히 보입니다.'],
  ['H', "R2 U2 R' U2 R2", '윗면은 0칸입니다. 앞면과 뒷면에 노란색이 두 칸씩 있습니다.'],
  ['P', "F R U R' U' F'", '윗면 오른쪽 두 칸이 노란색입니다. 나머지 두 노란색은 모두 왼쪽을 봅니다.'],
  ['T', "R U R' U' R' F R F'", '윗면 오른쪽 두 칸이 노란색입니다. 나머지 두 노란색은 앞과 뒤를 봅니다.'],
  ['L', "F R' F' R U R U' R'", '윗면의 뒤 왼쪽과 앞 오른쪽이 노란색입니다. 앞면의 노란색은 왼쪽에 둡니다.']
].map(row => example(...row, ortegaOriented, '윗면 네 칸이 노란색이고 아랫면 네 칸이 흰색입니다.'));

export const ortegaWhiteFace = ollCases[0].start;
export const whiteCases = [
  ['흰색이 오른쪽을 볼 때', "R U R'", '오른쪽 면의 앞쪽 윗칸에 흰색이 있습니다.'],
  ['흰색이 앞을 볼 때', "F' U' F", '앞면의 오른쪽 윗칸에 흰색이 있습니다.'],
  ['흰색이 위를 볼 때', "R U2 R' U' R U R'", '윗면의 앞 오른쪽 칸에 흰색이 있습니다.']
].map(row => example(...row, ortegaWhiteFace, '아랫면 네 칸이 모두 흰색입니다.'));

