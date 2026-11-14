// Extracted from cube-3x3.js; see SOURCE.md for changes and provenance.
function svgElement(tag, attributes = {}) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key, value] of Object.entries(attributes)) el.setAttribute(key, value);
  return el;
}
// Round the actual polygon, so the exported silhouette matches the preview.
export function roundedPath(points, radius) {
  const corners = points.map((point, i) => {
    const before = points[(i + points.length - 1) % points.length];
    const after = points[(i + 1) % points.length];
    const toward = other => {
      const distance = Math.hypot(other[0] - point[0], other[1] - point[1]);
      const ratio = Math.min(radius / distance, .25);
      return point.map((v, j) => v + (other[j] - v) * ratio);
    };
    return { point, entry: toward(before), exit: toward(after) };
  });
  return `M ${corners[0].entry.join(" ")} ` + corners.map(c => `L ${c.entry.join(" ")} Q ${c.point.join(" ")} ${c.exit.join(" ")}`).join(" ") + " Z";
}
export function renderSvg(view, colors, options = {}) {
  const state = { size:3, showBackFaces:false, labels:false, ...options };
  const size = state.size;
  const svg = svgElement("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: view === "3d" ? (state.showBackFaces ? "-26 -16 372 396" : "0 0 320 335") : "0 0 370 350", role: "img", "aria-label": `${size}×${size}×${size} ${view.toUpperCase()} 미리보기` });
  const plate = points => svg.append(svgElement("path", { d: roundedPath(points, 4), fill: "#191d1b", "pointer-events": "none", "data-body": "true" }));
  const sticker = (face, index, points) => {
    const id = `${face}${index}`;
    const path = svgElement("path", { d: roundedPath(points, (view === "3d" ? 3 : 4) * 3 / size), fill: colors[id], "data-sticker": id });

    svg.append(path);
    if (state.labels) {
      const center = points.reduce((sum, p) => [sum[0] + p[0] / 4, sum[1] + p[1] / 4], [0, 0]);
      const label = svgElement("text", { x: center[0], y: center[1], "text-anchor": "middle", "dominant-baseline": "central", "font-size": Math.min(10, 42 / size), "font-family": "Pretendard", fill: "#111", stroke: "#fff", "stroke-width": "2", "paint-order": "stroke", "pointer-events": "none" });
      label.textContent = id;
      svg.append(label);
    }
  };
  const rect = (x, y, w, h) => [[x,y], [x+w,y], [x+w,y+h], [x,y+h]];
  if (view === "3d") {
    const frontFaces = [
      ["U", [[160,24], [286,96], [160,168], [34,96]]],
      ["F", [[34,96], [160,168], [160,312], [34,240]]],
      ["R", [[160,168], [286,96], [286,240], [160,312]]]
    ];
    // Project the opposite faces in the same axes and offset them outwards.
    // The front body masks their inner stickers, leaving an outer rim visible.
    const rearFaces = [
      ["L", [[132,8], [6,80], [6,224], [132,152]]],
      ["B", [[314,80], [188,8], [188,152], [314,224]]],
      ["D", [[34,272], [160,344], [286,272], [160,200]]]
    ];
    const drawFace = (face, corners) => {
      const point = (u, v) => corners[0].map((n, axis) => n + (corners[1][axis] - n) * u + (corners[3][axis] - n) * v);
      for (let row = 0; row < size; row += 1) for (let col = 0; col < size; col += 1) {
        const inset = .054 / size;
        const u = col / size + inset, v = row / size + inset, right = (col + 1) / size - inset, bottom = (row + 1) / size - inset;
        sticker(face, row * size + col, [point(u,v), point(right,v), point(right,bottom), point(u,bottom)]);
      }
    };
    if (state.showBackFaces) {
      for (const [face, corners] of rearFaces) {
        plate(corners);
        drawFace(face, corners);
      }
    }
    plate([[160,24], [286,96], [286,240], [160,312], [34,240], [34,96]]);
    for (const [face, corners] of frontFaces) drawFace(face, corners);
  } else {
    // A cross-shaped body keeps the outside corners transparent.
    plate([[83,36], [287,36], [287,72], [323,72], [323,276], [287,276], [287,312], [83,312], [83,276], [47,276], [47,72], [83,72]]);
    const cell = 204 / size, gap = 12 / size;
    for (let row = 0; row < size; row += 1) for (let col = 0; col < size; col += 1) sticker("U", row * size + col, rect(85 + col * cell, 74 + row * cell, cell-gap, cell-gap));
    for (let i = 0; i < size; i += 1) {
      sticker("B", size-1-i, rect(85+i*cell,38,cell-gap,30));
      sticker("F", i, rect(85+i*cell,280,cell-gap,30));
      sticker("L", i, rect(49,74+i*cell,30,cell-gap));
      sticker("R", size-1-i, rect(291,74+i*cell,30,cell-gap));
    }
  }
  return svg;
}
