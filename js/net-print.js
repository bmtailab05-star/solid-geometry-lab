/**
 * net-print.js
 * Extracts exact 2D flat net templates from the live 3D folding-net model
 * and generates crisp printable SVG templates with cut lines, fold creases,
 * punch holes, stickers, and a 5cm calibration ruler.
 */
(function (global) {
  'use strict';

  function extractFlatGeometry(model, currentT, currentDiyStep) {
    // Save current hinge angles and temporarily flatten to t = 0
    const savedAngles = model.hinges.map(h => h.hinge.rotation.x);
    for (const h of model.hinges) {
      h.hinge.rotation.x = 0;
    }
    model.root.updateMatrixWorld(true);

    const invRoot = new THREE.Matrix4().copy(model.root.matrixWorld).invert();
    const toRoot2D = (obj, x, z) => {
      const v = new THREE.Vector3(x, 0, z);
      v.applyMatrix4(obj.matrixWorld);
      v.applyMatrix4(invRoot);
      return [v.x, v.z];
    };

    const polygons = [];
    const creases = [];
    const holes = [];

    if (model.isCylinder) {
      // Clean cylinder net: bottom circle (face 0), top circle (face 2), and unified lateral rectangle!
      const botPoly = model.faces[0].points2D.map(([u, v]) => toRoot2D(model.faces[0].mesh, u, v));
      polygons.push({
        pts: botPoly,
        color: model.faces[0].state.baseColor,
        isBase: true,
        label: '밑면 (원)',
        sticker: model.faces[0].state.sticker
      });

      const topPoly = model.faces[2].points2D.map(([u, v]) => toRoot2D(model.faces[2].mesh, u, v));
      polygons.push({
        pts: topPoly,
        color: model.faces[2].state.baseColor,
        isBase: true,
        label: '윗면 (원)',
        sticker: model.faces[2].state.sticker
      });

      // Compute exact bounding box of all lateral strips (faces 1 and 3..end)
      let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
      for (let i = 1; i < model.faces.length; i++) {
        if (i === 2) continue;
        for (const [u, v] of model.faces[i].points2D) {
          const [rx, rz] = toRoot2D(model.faces[i].mesh, u, v);
          if (rx < minX) minX = rx;
          if (rx > maxX) maxX = rx;
          if (rz < minZ) minZ = rz;
          if (rz > maxZ) maxZ = rz;
        }
      }
      polygons.push({
        pts: [[minX, minZ], [maxX, minZ], [maxX, maxZ], [minX, maxZ]],
        color: model.config.color,
        isBase: false,
        label: `옆면 ${model.params.circumference}cm × ${model.params.height}cm`,
        sticker: null
      });
    } else {
      for (const f of model.faces) {
        const pts = f.points2D.map(([u, v]) => toRoot2D(f.mesh, u, v));
        polygons.push({
          pts,
          color: f.state.baseColor,
          isBase: f.isBase,
          label: f.label,
          sticker: f.state.sticker
        });
      }

      for (const h of model.hinges) {
        if (h.creaseLine) {
          const p1 = toRoot2D(h.mount, 0, 0);
          const p2 = toRoot2D(h.mount, h.edgeLen, 0);
          creases.push([p1, p2]);
        }
      }
    }

    for (const hole of model.holes) {
      holes.push(toRoot2D(hole, 0, 0));
    }

    // Restore exact hinge state
    for (let i = 0; i < model.hinges.length; i++) {
      model.hinges[i].hinge.rotation.x = savedAngles[i];
    }
    model.root.updateMatrixWorld(true);
    if (model.updateStrings) {
      model.updateStrings(currentT, currentDiyStep);
    }

    return { polygons, creases, holes };
  }

  function buildNetSVG(model, currentT, currentDiyStep, opts = {}) {
    const colorFill = opts.colorFill !== false;
    const { polygons, creases, holes } = extractFlatGeometry(model, currentT, currentDiyStep);
    const cmPerUnit = model.unitToCm || 2.0;

    // Bounding box in world units
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const poly of polygons) {
      for (const [x, z] of poly.pts) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
    const pad = 0.8;
    minX -= pad; maxX += pad;
    minZ -= pad; maxZ += pad;

    const worldW = maxX - minX;
    const worldH = maxZ - minZ;
    const cmW = worldW * cmPerUnit;
    const cmH = worldH * cmPerUnit;

    // Map 1 cm -> 30 SVG px (or auto-scale nicely in viewBox)
    const pxPerCm = 28;
    const scale = cmPerUnit * pxPerCm;
    const headerH = 74;
    const footerH = 62;
    const svgW = Math.max(560, Math.round(worldW * scale));
    const svgH = Math.round(worldH * scale) + headerH + footerH;
    const offsetX = (svgW - worldW * scale) / 2;

    const tx = x => (offsetX + (x - minX) * scale).toFixed(2);
    const ty = z => (headerH + (z - minZ) * scale).toFixed(2);

    const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const stdCodes = (model.config.standards && model.config.standards.primary)
      ? model.config.standards.primary.map(k => `[${k}]`).join(' · ')
      : '';

    const polySvg = polygons.map(p => {
      const ptsStr = p.pts.map(([x, z]) => `${tx(x)},${ty(z)}`).join(' ');
      let cx = 0, cz = 0;
      for (const [x, z] of p.pts) { cx += x; cz += z; }
      cx /= p.pts.length; cz /= p.pts.length;

      const fill = colorFill ? p.color : '#ffffff';
      const fillOp = colorFill ? (p.isBase ? '0.32' : '0.20') : '1';
      let labelEl = '';
      if (p.sticker) {
        labelEl = `<text x="${tx(cx)}" y="${ty(cz)}" text-anchor="middle" dominant-baseline="central" font-size="28">${esc(p.sticker)}</text>`;
      } else if (p.label) {
        labelEl = `<text x="${tx(cx)}" y="${ty(cz)}" text-anchor="middle" dominant-baseline="central" font-size="13" font-weight="700" fill="#0f4c5c" opacity="0.82">${esc(p.label)}</text>`;
      }
      return `<polygon points="${ptsStr}" fill="${fill}" fill-opacity="${fillOp}" stroke="#172530" stroke-width="2" stroke-linejoin="round"/>${labelEl}`;
    }).join('\n    ');

    const creaseSvg = creases.map(([p1, p2]) =>
      `<line x1="${tx(p1[0])}" y1="${ty(p1[1])}" x2="${tx(p2[0])}" y2="${ty(p2[1])}" stroke="#0f4c5c" stroke-width="2.2" stroke-dasharray="7 5" stroke-linecap="round"/>`
    ).join('\n    ');

    const holeSvg = holes.map(([hx, hz], idx) => `
      <g>
        <circle cx="${tx(hx)}" cy="${ty(hz)}" r="5.5" fill="#ffffff" stroke="#e07a5f" stroke-width="2.2"/>
        <circle cx="${tx(hx)}" cy="${ty(hz)}" r="1.6" fill="#e07a5f"/>
      </g>`
    ).join('\n    ');

    // 5 cm reference ruler in footer
    const rulerW = 5 * pxPerCm;
    const rulerX = 28;
    const rulerY = svgH - 28;
    let ticks = '';
    for (let cm = 0; cm <= 5; cm++) {
      const rx = rulerX + cm * pxPerCm;
      ticks += `<line x1="${rx}" y1="${rulerY - 8}" x2="${rx}" y2="${rulerY}" stroke="#172530" stroke-width="1.5"/>`;
      ticks += `<text x="${rx}" y="${rulerY + 13}" text-anchor="middle" font-size="10" fill="#526373">${cm}cm</text>`;
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${svgW} ${svgH}" width="${svgW}" height="${svgH}" style="background:#ffffff;font-family:'Pretendard','Malgun Gothic',sans-serif;">
  <rect x="0" y="0" width="${svgW}" height="${svgH}" fill="#ffffff"/>
  <rect x="12" y="12" width="${svgW - 24}" height="${svgH - 24}" rx="12" fill="none" stroke="#dce6e8" stroke-width="1.5"/>

  <!-- Header -->
  <text x="28" y="38" font-size="18" font-weight="800" fill="#0f4c5c">${esc(model.config.name)} — DIY 전개도 도안</text>
  <text x="28" y="58" font-size="12" fill="#526373">실선: 가위로 자르기 · 파란 점선: 미리 접기 · 주황 원(○): 펀치/송곳 구멍 뚫기 (모서리에서 5~7mm 안쪽)</text>

  <!-- Net Geometry -->
  <g id="net-faces">
    ${polySvg}
  </g>
  <g id="net-creases">
    ${creaseSvg}
  </g>
  <g id="net-holes">
    ${holeSvg}
  </g>

  <!-- Calibration Ruler & Footer -->
  <g id="ruler">
    <line x1="${rulerX}" y1="${rulerY}" x2="${rulerX + rulerW}" y2="${rulerY}" stroke="#172530" stroke-width="2"/>
    ${ticks}
  </g>
  <text x="${svgW - 28}" y="${svgH - 32}" text-anchor="end" font-size="11" font-weight="700" fill="#0f4c5c">2022 개정 수학과 성취기준: ${esc(stdCodes)}</text>
  <text x="${svgW - 28}" y="${svgH - 16}" text-anchor="end" font-size="10.5" fill="#526373">도안 크기 약 ${cmW.toFixed(1)} × ${cmH.toFixed(1)} cm · 참고 영상 youtu.be/BmUZ8yaFT3I</text>
</svg>`;
  }

  function downloadSVG(svgMarkup, filename) {
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function printSVG(svgMarkup, title) {
    const win = window.open('', '_blank', 'width=920,height=720');
    if (!win) {
      alert('팝업 차단을 해제한 뒤 다시 인쇄 버튼을 눌러 주세요.');
      return;
    }
    win.document.write(`<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<title>${title} - DIY 전개도 인쇄</title>
<style>
  @page { size: A4 landscape; margin: 10mm; }
  body { margin: 0; padding: 16px; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #fff; font-family: 'Pretendard','Malgun Gothic',sans-serif; }
  svg { max-width: 100%; height: auto; }
  .print-bar { margin-bottom: 14px; display: flex; gap: 10px; }
  .print-bar button { padding: 10px 18px; border-radius: 10px; border: none; background: #0f4c5c; color: #fff; font-weight: 700; cursor: pointer; font-size: 14px; }
  @media print { .print-bar { display: none; } body { padding: 0; } }
</style>
</head>
<body>
  <div class="print-bar">
    <button onclick="window.print()">🖨️ 지금 인쇄하기</button>
    <button style="background:#e2e8f0;color:#172530" onclick="window.close()">닫기</button>
  </div>
  ${svgMarkup}
</body>
</html>`);
    win.document.close();
  }

  global.SolidLabPrint = {
    buildNetSVG,
    downloadSVG,
    printSVG
  };
})(window);
