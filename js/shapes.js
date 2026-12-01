/**
 * shapes.js
 * Exact 3D Folding-Net Kinematics & Pull-String Definitions
 * Based on YouTube Shorts BmUZ8yaFT3I ("당기면 완성되는 신기한 입체도형 DIY 교구")
 */
(function (global) {
  'use strict';

  const DEG = Math.PI / 180;

  // 2022 개정 초등학교 수학과 교육과정 성취기준 (교육부 고시 제2022-33호 [별책 8] 원문)
  const CURRICULUM_STANDARDS = {
    '2수03-01': {
      code: '[2수03-01]',
      grade: '초 1~2',
      gradeClass: 'g12',
      domain: '도형과 측정',
      text: '교실 및 생활 주변에서 여러 가지 물건을 관찰하여 직육면체, 원기둥, 구의 모양을 찾고, 이를 이용하여 여러 가지 모양을 만들 수 있다.'
    },
    '2수03-03': {
      code: '[2수03-03]',
      grade: '초 1~2',
      gradeClass: 'g12',
      domain: '도형과 측정',
      text: '교실 및 생활 주변에서 여러 가지 물건을 관찰하여 삼각형, 사각형, 원의 모양을 찾고, 이를 이용하여 여러 가지 모양을 만들 수 있다.'
    },
    '2수03-04': {
      code: '[2수03-04]',
      grade: '초 1~2',
      gradeClass: 'g12',
      domain: '도형과 측정',
      text: '삼각형, 사각형, 원을 직관적으로 이해하고, 그 모양을 그릴 수 있다.',
      note: '삼각형, 사각형, 원은 예인 것과 예가 아닌 것을 분류하는 활동을 통하여 직관적으로 이해하게 한다. 본뜨기, 도형판을 이용한 활동 등을 통해 삼각형, 사각형, 원의 모양을 그리게 할 수 있다.'
    },
    '4수03-06': {
      code: '[4수03-06]',
      grade: '초 3~4',
      gradeClass: 'g34',
      domain: '도형과 측정',
      text: '원의 중심, 반지름, 지름을 이해하고, 그 성질을 안다.'
    },
    '4수03-08': {
      code: '[4수03-08]',
      grade: '초 3~4',
      gradeClass: 'g34',
      domain: '도형과 측정',
      text: '여러 가지 모양의 삼각형에 대한 분류 활동을 통하여 이등변삼각형, 정삼각형을 이해하고, 그 성질을 탐구하고 설명할 수 있다.'
    },
    '4수03-10': {
      code: '[4수03-10]',
      grade: '초 3~4',
      gradeClass: 'g34',
      domain: '도형과 측정',
      text: '여러 가지 모양의 사각형에 대한 분류 활동을 통하여 직사각형, 정사각형, 사다리꼴, 평행사변형, 마름모를 이해하고, 그 성질을 탐구하고 설명할 수 있다.'
    },
    '4수03-11': {
      code: '[4수03-11]',
      grade: '초 3~4',
      gradeClass: 'g34',
      domain: '도형과 측정',
      text: '다각형과 정다각형을 이해한다.',
      note: '도형판, 모양 조각 등의 교구를 이용한 구체적인 조작 활동을 통해 다각형과 정다각형을 이해하게 한다.'
    },
    '6수03-01': {
      code: '[6수03-01]',
      grade: '초 5~6',
      gradeClass: 'g56',
      domain: '도형과 측정',
      text: '도형의 합동을 이해하고, 합동인 도형의 성질을 탐구하고 설명할 수 있다.',
      note: '합동인 두 도형에서 대응점, 대응변, 대응각을 각각 찾게 하고 대응변의 길이와 대응각의 크기를 비교하는 활동을 통해 합동인 도형의 성질을 탐구하고 설명하게 한다.'
    },
    '6수03-03': {
      code: '[6수03-03]',
      grade: '초 5~6',
      gradeClass: 'g56',
      domain: '도형과 측정',
      text: '직육면체와 정육면체를 이해하고, 구성 요소와 성질을 탐구하고 설명할 수 있다.'
    },
    '6수03-04': {
      code: '[6수03-04]',
      grade: '초 5~6',
      gradeClass: 'g56',
      domain: '도형과 측정',
      text: '직육면체와 정육면체의 겨냥도와 전개도를 그릴 수 있다.'
    },
    '6수03-05': {
      code: '[6수03-05]',
      grade: '초 5~6',
      gradeClass: 'g56',
      domain: '도형과 측정',
      text: '각기둥과 각뿔을 이해하고, 구성 요소와 성질을 탐구하고 설명할 수 있다.'
    },
    '6수03-06': {
      code: '[6수03-06]',
      grade: '초 5~6',
      gradeClass: 'g56',
      domain: '도형과 측정',
      text: '각기둥의 전개도를 그릴 수 있다.'
    },
    '6수03-07': {
      code: '[6수03-07]',
      grade: '초 5~6',
      gradeClass: 'g56',
      domain: '도형과 측정',
      text: '원기둥, 원뿔, 구를 이해하고, 구성 요소와 성질을 탐구하고 설명할 수 있다.'
    },
    '6수03-08': {
      code: '[6수03-08]',
      grade: '초 5~6',
      gradeClass: 'g56',
      domain: '도형과 측정',
      text: '원기둥의 전개도를 그릴 수 있다.'
    },
    '6수03-15': {
      code: '[6수03-15]',
      grade: '초 5~6',
      gradeClass: 'g56',
      domain: '도형과 측정',
      text: '여러 가지 원 모양 물체의 원주와 지름을 측정하는 활동을 통하여, 원주율이 일정한 값임을 알고 그 근삿값을 사용할 수 있다.',
      note: '여러 가지 원에서 (원주)÷(지름)의 값을 구하여 모든 원에서 원주율이 일정함을 이해하게 하고, 원주율의 근삿값으로 3.14를 사용하게 한다.'
    },
    '6수03-16': {
      code: '[6수03-16]',
      grade: '초 5~6',
      gradeClass: 'g56',
      domain: '도형과 측정',
      text: '원주와 원의 넓이를 구하는 방법을 이해하고, 이를 구할 수 있다.',
      note: '지름과 원주율을 이용하면 원주를 직접 측정하지 않고도 구할 수 있음을 알게 하고, 직사각형의 넓이를 구하는 방법을 이용하여 원의 넓이를 구하는 방법을 이해하게 한다.'
    },
    '6수03-17': {
      code: '[6수03-17]',
      grade: '초 5~6',
      gradeClass: 'g56',
      domain: '도형과 측정',
      text: '직육면체와 정육면체의 겉넓이를 구하는 방법을 이해하고, 이를 구할 수 있다.'
    },
    '6수03-19': {
      code: '[6수03-19]',
      grade: '초 5~6',
      gradeClass: 'g56',
      domain: '도형과 측정',
      text: '직육면체와 정육면체의 부피를 구하는 방법을 이해하고, 이를 구할 수 있다.'
    }
  };

  // Color palette inspired directly by the video's colored construction paper
  const SHAPE_CATALOG = [
    {
      id: 'hex_pyramid',
      name: '육각뿔 (별 모양 DIY)',
      english: 'Hexagonal Pyramid',
      videoTag: '영상 00:15~00:20 · 초록색 색지',
      badge: '6단계 실 꿰기 대표 모델',
      color: '#2eb872',
      baseColor: '#1f995c',
      accent: '#157347',
      stringColor: '#f2b705',
      category: '뿔 (Pyramid)',
      hasDIYSteps: true,
      standards: {
        primary: ['6수03-05'],
        related: ['2수03-03', '4수03-08', '4수03-11']
      },
      params: {
        sides: { label: '밑면 변의 수 (n각뿔)', min: 3, max: 8, step: 1, value: 6, unit: '각형' },
        slantRatio: { label: '옆면 높이 비율', min: 1.35, max: 2.3, step: 0.05, value: 1.85, unit: '배' }
      },
      summary: '정육각형 밑면 주위에 이등변삼각형 옆면 6개가 별 모양으로 펼쳐져 있어요. 6개 꼭짓점 구멍에 끈을 한 바퀴 꿰어 위로 당기면 순식간에 입체 육각뿔이 완성됩니다.',
      tip: '밑면 변의 수를 3~8로 바꿔 삼각뿔, 사각뿔, 오각뿔, 육각뿔을 비교해 보세요!'
    },
    {
      id: 'cube_stair',
      name: '정육면체 (계단형 전개도)',
      english: 'Cube · Staircase Net',
      videoTag: '영상 00:02 & 00:09 · 연두/연보라',
      badge: 'Pull 손잡이 · 전개도 다양성',
      color: '#a3d95b',
      baseColor: '#86c23b',
      accent: '#5c9120',
      stringColor: '#d9a441',
      category: '기둥/육면체',
      standards: {
        primary: ['6수03-03', '6수03-04'],
        related: ['6수03-01', '6수03-17', '6수03-19', '4수03-10', '2수03-01']
      },
      params: {
        size: { label: '한 모서리 길이', min: 3, max: 8, step: 0.5, value: 5, unit: 'cm' },
        paperStyle: { label: '도화지 스타일', type: 'select', options: [
          { value: 'green', label: '연두색 색지 (영상 #2)' },
          { value: 'lavender', label: '연보라 도화지 DIY (영상 #5)' }
        ], value: 'green' }
      },
      summary: '정사각형 6개가 계단 모양으로 이어진 전개도예요. 십자형과 전혀 다르게 생겼지만 끈을 당겨 접으면 똑같은 정육면체가 완성됩니다!',
      tip: '정육면체 전개도는 모두 11가지가 있어요. 십자형 직육면체와 비교해 보세요.'
    },
    {
      id: 'cuboid_cross',
      name: '직육면체 (십자형 전개도)',
      english: 'Rectangular Prism · Cross Net',
      videoTag: '영상 00:03~00:05 · 연두 도화지',
      badge: '바닥 고정형 · 치수 조절',
      color: '#c5e88b',
      baseColor: '#9fd05c',
      accent: '#6a992d',
      stringColor: '#e07a5f',
      category: '기둥/육면체',
      standards: {
        primary: ['6수03-03', '6수03-04'],
        related: ['6수03-17', '6수03-19', '4수03-10', '2수03-01', '2수03-03']
      },
      params: {
        width: { label: '가로 (W)', min: 3, max: 9, step: 0.5, value: 6, unit: 'cm' },
        depth: { label: '세로 (D)', min: 3, max: 8, step: 0.5, value: 4.5, unit: 'cm' },
        height: { label: '높이 (H)', min: 2.5, max: 7, step: 0.5, value: 3.5, unit: 'cm' }
      },
      summary: '가장 친숙한 십자(+)형 직육면체 전개도입니다. 바닥면을 도화지에 고정하고 끈을 당기면 네 옆면이 일어나고 윗면 뚜껑이 깔끔하게 닫혀요.',
      tip: '가로·세로·높이를 모두 같게 맞추면 십자형 정육면체가 됩니다!'
    },
    {
      id: 'hex_prism',
      name: '육각기둥 (노란색 색지)',
      english: 'Hexagonal Prism',
      videoTag: '영상 00:01~00:02 · 노란색 색지',
      badge: '밑면 2개 + 옆면 6개',
      color: '#f7d648',
      baseColor: '#e5b91e',
      accent: '#b58d07',
      stringColor: '#8d5b4c',
      category: '기둥 (Prism)',
      standards: {
        primary: ['6수03-05', '6수03-06'],
        related: ['6수03-01', '4수03-10', '4수03-11', '2수03-03']
      },
      params: {
        sides: { label: '밑면 변의 수 (n각기둥)', min: 3, max: 8, step: 1, value: 6, unit: '각기둥' },
        height: { label: '기둥 높이', min: 3, max: 9, step: 0.5, value: 6, unit: 'cm' }
      },
      summary: '가운데 직사각형 옆면 6개가 나란히 펼쳐지고 위아래에 정육각형 밑면 2개가 붙어 있어요. 두 가닥 끈을 당기면 옆면이 둥글게 감기며 육각기둥이 완성됩니다.',
      tip: '육각뿔과 비교해 보세요: 기둥은 합동인 밑면이 2개, 뿔은 밑면이 1개예요!'
    },
    {
      id: 'tetrahedron',
      name: '삼각뿔 (정삼각형 4면)',
      english: 'Triangular Pyramid',
      videoTag: '영상 00:06~00:08 · 하늘색 채색',
      badge: '정삼각형 4면 · PULL 손잡이',
      color: '#7cc6ee',
      baseColor: '#4da8dc',
      accent: '#2378ab',
      stringColor: '#e07a5f',
      category: '뿔 (Pyramid)',
      standards: {
        primary: ['6수03-05'],
        related: ['6수03-01', '4수03-08', '2수03-03', '2수03-04']
      },
      params: {
        netType: { label: '전개도 모양', type: 'select', options: [
          { value: 'strip', label: '평행사변형 띠형 (영상 #4)' },
          { value: 'star', label: '정삼각형 별형 (중앙 밑면)' }
        ], value: 'strip' },
        edge: { label: '한 모서리 길이', min: 4, max: 9, step: 0.5, value: 6.5, unit: 'cm' }
      },
      summary: '합동인 정삼각형 4개를 평행사변형 띠 모양으로 배치한 전개도입니다. 손잡이를 가볍게 당기면 순식간에 뾰족한 정사면체(삼각뿔)로 접혀 올라옵니다.',
      tip: '평행사변형 띠형과 정삼각형 별형 전개도를 전환하며 둘 다 같은 삼각뿔이 되는지 확인해 보세요!'
    },
    {
      id: 'cylinder',
      name: '원기둥 (18cm × 9cm 실측)',
      english: 'Cylinder · 18×9cm Model',
      videoTag: '영상 00:14 · 분홍색 색지',
      badge: '신발끈 지그재그 · 원주율(3.14) 체험',
      color: '#df56a5',
      baseColor: '#bd3885',
      accent: '#8f1f60',
      stringColor: '#f5f5f5',
      category: '회전체 (Cylinder)',
      standards: {
        primary: ['6수03-07', '6수03-08'],
        related: ['6수03-15', '6수03-16', '4수03-06', '2수03-01', '2수03-03']
      },
      params: {
        circumference: { label: '옆면 가로 (밑면 원주)', min: 12, max: 24, step: 1, value: 18, unit: 'cm' },
        height: { label: '옆면 세로 (원기둥 높이)', min: 5, max: 14, step: 0.5, value: 9, unit: 'cm' }
      },
      summary: '영상 속 실제 치수 그대로! 직사각형 옆면(18cm×9cm) 위아래에 지름 약 5.73cm 원형 밑면 2개를 붙이고, 좌우 끝에 신발끈처럼 지그재그로 끈을 꿰어 당기면 둥근 원기둥이 완성됩니다.',
      tip: '옆면의 가로 길이(원주)를 원주율 3.14로 나누면 딱 맞는 원형 밑면의 지름이 나와요!'
    }
  ];

  // Helper: create a 2D polygon mesh on the local XZ plane (y = 0)
  // points2D: array of [u, v] where u is +X and v is +Z
  // Returns { mesh, edgeLines, faceInfo, updateTexture }
  function createFaceMesh(points2D, options) {
    const {
      color = '#2eb872',
      isBase = false,
      label = '',
      faceIndex = 0,
      sticker = null,
      showGrid = false,
      opacity = 0.94,
      sideThick = false
    } = options;

    // Compute bounding box & centroid in 2D (u, v)
    let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;
    let cx = 0, cz = 0;
    for (const [u, v] of points2D) {
      if (u < minU) minU = u;
      if (u > maxU) maxU = u;
      if (v < minV) minV = v;
      if (v > maxV) maxV = v;
      cx += u;
      cz += v;
    }
    cx /= points2D.length;
    cz /= points2D.length;
    const spanU = Math.max(maxU - minU, 0.001);
    const spanV = Math.max(maxV - minV, 0.001);

    // Build THREE.Shape in XY where shape.x = u, shape.y = -v
    // Then rotateX(-PI/2) maps (x, y, 0) -> (x, 0, -y) = (u, 0, v)!
    const shape = new THREE.Shape();
    shape.moveTo(points2D[0][0], -points2D[0][1]);
    for (let i = 1; i < points2D.length; i++) {
      shape.lineTo(points2D[i][0], -points2D[i][1]);
    }
    shape.closePath();

    const geom = new THREE.ShapeGeometry(shape, 1);
    geom.rotateX(-Math.PI / 2);

    // Normalize UVs cleanly to [0, 1] x [0, 1] centered around polygon bounds
    const pos = geom.attributes.position;
    const uv = geom.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const pz = pos.getZ(i);
      const uNorm = (px - minU) / spanU;
      const vNorm = 1 - (pz - minV) / spanV;
      uv.setXY(i, uNorm, vNorm);
    }
    uv.needsUpdate = true;
    geom.computeVertexNormals();

    // Dynamic canvas texture so we can draw paper grain, labels, stickers, quiz highlights!
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    const texture = new THREE.CanvasTexture(canvas);
    texture.anisotropy = 4;

    const state = {
      baseColor: color,
      isBase,
      label,
      faceIndex,
      sticker: sticker || null,
      highlight: null, // null | 'base' | 'lateral' | 'quiz-target' | 'quiz-correct' | 'quiz-wrong' | 'hover'
      showFaceNumbers: false,
      paperPattern: showGrid
    };

    function redraw() {
      ctx.clearRect(0, 0, 512, 512);

      // Base fill color
      let fill = state.baseColor;
      if (state.highlight === 'base') fill = '#ff9f1c';
      else if (state.highlight === 'lateral') fill = '#2ec4b6';
      else if (state.highlight === 'quiz-target') fill = '#ff6b6b';
      else if (state.highlight === 'quiz-correct') fill = '#22c55e';
      else if (state.highlight === 'quiz-wrong') fill = '#ef4444';

      ctx.fillStyle = fill;
      ctx.fillRect(0, 0, 512, 512);

      // Subtle tactile paper fiber texture
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      for (let i = 0; i < 28; i++) {
        const y = (i * 19) % 512;
        ctx.fillRect(0, y, 512, 2);
      }

      // Optional hand-drawn colored pencil hatch (for Video #5 DIY paper look)
      if (state.paperPattern) {
        ctx.strokeStyle = 'rgba(130, 95, 175, 0.22)';
        ctx.lineWidth = 4;
        for (let k = -512; k < 1024; k += 20) {
          ctx.beginPath();
          ctx.moveTo(k, 0);
          ctx.lineTo(k + 260, 512);
          ctx.stroke();
        }
      }

      // Hover glow overlay
      if (state.highlight === 'hover') {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.26)';
        ctx.fillRect(0, 0, 512, 512);
      }

      // Compute centroid in canvas pixel coords
      const cU = ((cx - minU) / spanU) * 512;
      const cV = ((cz - minV) / spanV) * 512;

      // Subtle base badge ring
      if (state.isBase && !state.sticker) {
        ctx.save();
        ctx.strokeStyle = 'rgba(0,0,0,0.16)';
        ctx.lineWidth = 6;
        ctx.setLineDash([12, 10]);
        ctx.beginPath();
        ctx.arc(cU, cV, 70, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Draw sticker or face number at polygon centroid
      if (state.sticker) {
        ctx.save();
        // Sticker backing circle
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.shadowColor = 'rgba(0,0,0,0.18)';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(cU, cV, 76, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.lineWidth = 5;
        ctx.strokeStyle = 'rgba(15, 76, 92, 0.22)';
        ctx.stroke();

        // Sticker glyph
        ctx.fillStyle = '#172530';
        ctx.font = 'bold 84px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(state.sticker, cU, cV + 4);
        ctx.restore();
      } else if (state.showFaceNumbers && state.label) {
        ctx.save();
        ctx.fillStyle = 'rgba(255,255,255,0.82)';
        ctx.beginPath();
        ctx.arc(cU, cV, 54, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#172530';
        ctx.font = 'bold 52px "Pretendard", "Malgun Gothic", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(state.label, cU, cV + 2);
        ctx.restore();
      }

      texture.needsUpdate = true;
    }
    redraw();

    const mat = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.68,
      metalness: 0.04,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: opacity,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1
    });

    const mesh = new THREE.Mesh(geom, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    // Crisp outline border around polygon
    const borderPts = points2D.map(([u, v]) => new THREE.Vector3(u, 0.008, v));
    borderPts.push(borderPts[0].clone());
    const borderGeom = new THREE.BufferGeometry().setFromPoints(borderPts);
    const borderMat = new THREE.LineBasicMaterial({
      color: 0x1b2d38,
      transparent: true,
      opacity: sideThick ? 0.14 : 0.72
    });
    const edgeLine = new THREE.Line(borderGeom, borderMat);
    mesh.add(edgeLine);

    // Back-side subtle border so bottom view is also crisp
    const borderPtsBack = points2D.map(([u, v]) => new THREE.Vector3(u, -0.008, v));
    borderPtsBack.push(borderPtsBack[0].clone());
    const edgeLineBack = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(borderPtsBack),
      borderMat
    );
    mesh.add(edgeLineBack);

    const faceRecord = {
      mesh,
      material: mat,
      edgeLine,
      edgeLineBack,
      state,
      redraw,
      points2D,
      centroid2D: [cx, cz],
      isBase,
      faceIndex,
      label
    };
    mesh.userData.faceRecord = faceRecord;

    return faceRecord;
  }

  /**
   * Creates a punched hole marker on a face (small ring + dark eyelet)
   * Returns a dummy Object3D placed at the hole so we can read its live 3D world position!
   */
  function addHoleMarker(parentGroup, u, v, radius = 0.09) {
    const holeGroup = new THREE.Group();
    holeGroup.position.set(u, 0, v);

    // Subtle metallic/paper eyelet ring on both sides
    const ringGeo = new THREE.RingGeometry(radius * 0.55, radius * 1.15, 20);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x1f2937,
      side: THREE.DoubleSide
    });
    const ringTop = new THREE.Mesh(ringGeo, ringMat);
    ringTop.position.y = 0.014;
    const ringBot = new THREE.Mesh(ringGeo, ringMat);
    ringBot.position.y = -0.014;

    const innerGeo = new THREE.CircleGeometry(radius * 0.55, 16);
    innerGeo.rotateX(-Math.PI / 2);
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0xf8f6f1,
      side: THREE.DoubleSide
    });
    const innerTop = new THREE.Mesh(innerGeo, innerMat);
    innerTop.position.y = 0.015;
    const innerBot = new THREE.Mesh(innerGeo, innerMat);
    innerBot.position.y = -0.015;

    holeGroup.add(ringTop, ringBot, innerTop, innerBot);
    parentGroup.add(holeGroup);
    return holeGroup;
  }

  /**
   * Attaches a kinematic hinge along edge p1 -> p2 in parent's local XZ plane.
   * Convention: edge p1 -> p2 is oriented so that the child face lies on local +Z.
   * Rotating hinge.rotation.x = -angle folds the child UPWARD (+Y)!
   */
  function attachHinge(parentGroup, p1, p2, targetAngle, opts = {}) {
    const dx = p2[0] - p1[0];
    const dz = p2[1] - p1[1];
    const edgeLen = Math.hypot(dx, dz);
    const ex = dx / edgeLen;
    const ez = dz / edgeLen;

    const mount = new THREE.Group();
    mount.position.set(p1[0], 0, p1[1]);
    mount.rotation.y = Math.atan2(-ez, ex);
    parentGroup.add(mount);

    const hinge = new THREE.Group();
    mount.add(hinge);

    // Optional dashed fold-crease line along the hinge edge
    let creaseLine = null;
    if (!opts.hideCrease) {
      const creaseGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0.014, 0),
        new THREE.Vector3(edgeLen, 0.014, 0)
      ]);
      const creaseMat = new THREE.LineDashedMaterial({
        color: 0x0f4c5c,
        dashSize: 0.16,
        gapSize: 0.11,
        transparent: true,
        opacity: 0.85
      });
      creaseLine = new THREE.Line(creaseGeo, creaseMat);
      creaseLine.computeLineDistances();
      mount.add(creaseLine);
    }

    return {
      mount,
      hinge,
      edgeLen,
      targetAngle,
      phaseStart: opts.phaseStart || 0,
      phaseEnd: opts.phaseEnd || 1,
      creaseLine
    };
  }

  // Smooth easing per hinge phase
  function evalHingeT(globalT, start, end) {
    if (globalT <= start) return 0;
    if (globalT >= end) return 1;
    const x = (globalT - start) / (end - start);
    // Smoothstep-like ease for natural paper bending
    return x * x * (3 - 2 * x);
  }

  // Build regular n-gon vertices centered at (0,0) in CCW order (+X right, +Z down)
  // Edge 0 is at the bottom/front horizontal if phase adjusted
  function regularPolygon2D(n, R, startAngle = Math.PI / 2 - Math.PI / n) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      // Going clockwise in standard XY is CCW when +Z is down:
      // Actually check signed area for (x, z):
      // angle decreasing => (cos a, sin a):
      // For a = 0 -> (R, 0), a = -PI/2 -> (0, -R), wait:
      // Let's check cross product (p1-p0) x (0,1,0) for edge p0 -> p1:
      // If p(a) = (R cos a, R sin a), tangent d/da = (-R sin a, R cos a).
      // (dir) x Y = (-dir.z, 0, dir.x) = (-R cos a, 0, -R sin a) = INWARD!
      // Therefore decreasing angle (a_i = start - i * 2PI/n) gives tangent = (R sin a, -R cos a),
      // and dir x Y = (+R cos a, 0, +R sin a) = OUTWARD!!
      const a = startAngle - (i * 2 * Math.PI) / n;
      pts.push([R * Math.cos(a), R * Math.sin(a)]);
    }
    return pts;
  }

  // =========================================================================
  // SHAPE BUILDERS
  // Each builder returns a ModelInstance:
  //   root: THREE.Group
  //   hinges: [{ hinge, targetAngle, phaseStart, phaseEnd, ... }]
  //   faces: [faceRecord, ...]
  //   holes: [Object3D, ...]
  //   updateStrings(t, diyStep): updates string geometry in world/root space
  //   metrics: { F, E, V, euler, surfaceArea, volume, formulaText, oppositePairs, quizBank }
  //   pullDirection: 'up' | 'front'
  //   pullAnchorFn(t): returns THREE.Vector3 for the 3D PULL tag position
  // =========================================================================

  function createStringSystem(root, stringColor, numStrands = 1) {
    const group = new THREE.Group();
    root.add(group);

    const strandMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(stringColor),
      roughness: 0.55,
      metalness: 0.05
    });

    const meshes = [];
    for (let i = 0; i < numStrands; i++) {
      const geo = new THREE.BufferGeometry();
      const mesh = new THREE.Mesh(geo, strandMat);
      mesh.castShadow = true;
      group.add(mesh);
      meshes.push(mesh);
    }

    // Create a cute tactile 3D "PULL" paper tag!
    const pullGroup = new THREE.Group();
    const tagCanvas = document.createElement('canvas');
    tagCanvas.width = 256;
    tagCanvas.height = 128;
    const tctx = tagCanvas.getContext('2d');
    tctx.fillStyle = '#fff9e6';
    tctx.fillRect(0, 0, 256, 128);
    tctx.strokeStyle = '#d97706';
    tctx.lineWidth = 10;
    tctx.strokeRect(8, 8, 240, 112);
    tctx.fillStyle = '#172530';
    tctx.font = 'bold 54px "Pretendard", "Segoe UI", sans-serif';
    tctx.textAlign = 'center';
    tctx.textBaseline = 'middle';
    tctx.fillText('PULL', 128, 66);
    const tagTex = new THREE.CanvasTexture(tagCanvas);

    const tagGeo = new THREE.BoxGeometry(1.15, 0.05, 0.58);
    const tagMats = [
      new THREE.MeshStandardMaterial({ color: 0xfde68a }),
      new THREE.MeshStandardMaterial({ color: 0xfde68a }),
      new THREE.MeshStandardMaterial({ map: tagTex, roughness: 0.6 }),
      new THREE.MeshStandardMaterial({ map: tagTex, roughness: 0.6 }),
      new THREE.MeshStandardMaterial({ color: 0xfde68a }),
      new THREE.MeshStandardMaterial({ color: 0xfde68a })
    ];
    const tagMesh = new THREE.Mesh(tagGeo, tagMats);
    tagMesh.castShadow = true;
    pullGroup.add(tagMesh);
    group.add(pullGroup);

    function setStrandPoints(idx, points, radius = 0.036) {
      const mesh = meshes[idx];
      if (!mesh) return;
      if (!points || points.length < 2) {
        mesh.visible = false;
        return;
      }
      // Filter consecutive duplicate points
      const clean = [points[0]];
      for (let i = 1; i < points.length; i++) {
        if (points[i].distanceTo(clean[clean.length - 1]) > 0.002) {
          clean.push(points[i]);
        }
      }
      if (clean.length < 2) {
        mesh.visible = false;
        return;
      }
      mesh.visible = true;
      const curve = new THREE.CatmullRomCurve3(clean, false, 'catmullrom', 0.08);
      const tubularSegments = Math.max(12, clean.length * 10);
      const newGeo = new THREE.TubeGeometry(curve, tubularSegments, radius, 8, false);
      mesh.geometry.dispose();
      mesh.geometry = newGeo;
    }

    return {
      group,
      pullGroup,
      setStrandPoints,
      setVisible(v) {
        group.visible = v;
      },
      dispose() {
        meshes.forEach(m => m.geometry.dispose());
        strandMat.dispose();
        tagGeo.dispose();
        tagTex.dispose();
      }
    };
  }

  // Helper to get hole position in root local coordinates
  function getLocalPos(obj, root) {
    const wp = new THREE.Vector3();
    obj.getWorldPosition(wp);
    return root.worldToLocal(wp);
  }

  // -------------------------------------------------------------------------
  // 1. HEXAGONAL / N-GONAL PYRAMID (Video #7 — Green Star Model + 6 DIY Steps)
  // -------------------------------------------------------------------------
  function buildPyramid(config, params) {
    const n = Math.round(params.sides || 6);
    const slantRatio = params.slantRatio || 1.85;
    const scale = 0.55; // world units per cm approx
    const R = 3.2 * scale; // circumradius ~ 1.76
    const sideLen = 2 * R * Math.sin(Math.PI / n);
    const apothem = R * Math.cos(Math.PI / n);
    const slantH = apothem * slantRatio;
    const apexH = Math.sqrt(Math.max(0.01, slantH * slantH - apothem * apothem));
    const foldAngle = Math.PI - Math.acos(Math.min(0.999, apothem / slantH));

    const root = new THREE.Group();
    const hinges = [];
    const faces = [];
    const holes = [];

    // Base regular n-gon
    const basePts = regularPolygon2D(n, R, Math.PI / 2 + Math.PI / n);
    const baseFace = createFaceMesh(basePts, {
      color: config.baseColor,
      isBase: true,
      label: '밑',
      faceIndex: 0
    });
    root.add(baseFace.mesh);
    faces.push(baseFace);

    // Attach n isosceles triangular lateral faces
    for (let i = 0; i < n; i++) {
      const p1 = basePts[i];
      const p2 = basePts[(i + 1) % n];
      const h = attachHinge(root, p1, p2, foldAngle, {
        phaseStart: 0.0,
        phaseEnd: 1.0
      });
      hinges.push(h);

      const triPts = [
        [0, 0],
        [h.edgeLen, 0],
        [h.edgeLen / 2, slantH]
      ];
      const triFace = createFaceMesh(triPts, {
        color: config.color,
        isBase: false,
        label: String(i + 1),
        faceIndex: i + 1
      });
      h.hinge.add(triFace.mesh);
      faces.push(triFace);

      // Punched hole near apex (approx 5~7mm inside from tip, as in PDF!)
      const hole = addHoleMarker(h.hinge, h.edgeLen / 2, slantH * 0.82, 0.075);
      holes.push(hole);
    }

    const strings = createStringSystem(root, config.stringColor, 2);

    function updateStrings(t, diyStep) {
      root.updateMatrixWorld(true);
      const holePts = holes.map(h => getLocalPos(h, root));

      // DIY step mode (1..6) for Hexagonal Pyramid!
      // Step 1: fold creases & thread hole 1
      // Step 2: thread holes 1..5
      // Step 3: complete loop 1..6 & gather both ends
      // Step 4: lay flat neatly
      // Step 5: hold gathered string ready to pull
      // Step 6: pull upward to form 3D pyramid!
      if (diyStep && diyStep >= 1 && diyStep <= 6) {
        if (diyStep === 1) {
          const p0 = holePts[0];
          const pOut = p0.clone().multiplyScalar(1.35).add(new THREE.Vector3(0, 0.45, 0));
          const pIn = p0.clone().multiplyScalar(0.85).add(new THREE.Vector3(0, 0.08, 0));
          strings.setStrandPoints(0, [pOut, p0.clone().add(new THREE.Vector3(0, 0.04, 0)), pIn], 0.04);
          strings.setStrandPoints(1, [], 0.04);
          strings.pullGroup.visible = false;
          return;
        }
        if (diyStep === 2) {
          const partial = holePts.slice(0, Math.min(n - 1, 5)).map(p => p.clone().add(new THREE.Vector3(0, 0.06, 0)));
          const tail = partial[partial.length - 1].clone().multiplyScalar(1.22).add(new THREE.Vector3(0, 0.35, 0));
          partial.push(tail);
          strings.setStrandPoints(0, partial, 0.04);
          strings.setStrandPoints(1, [], 0.04);
          strings.pullGroup.visible = false;
          return;
        }
      }

      // Full loop through all n holes, gathering at top center above apex!
      const loopPts = holePts.map(p => p.clone().add(new THREE.Vector3(0, 0.05, 0)));
      loopPts.push(holePts[0].clone().add(new THREE.Vector3(0, 0.05, 0)));

      // Pull point rises smoothly as t increases!
      const pullY = 0.55 + t * (apexH + 1.55);
      const pullPos = new THREE.Vector3(0, pullY, 0);

      // First strand: loop around all holes
      strings.setStrandPoints(0, loopPts, 0.036);

      // Second strand: gathered double string from hole 0 & hole n-1 up to PULL handle
      const midStart = holePts[0].clone().lerp(holePts[n - 1], 0.5).add(new THREE.Vector3(0, 0.08, 0));
      const gatherMid = midStart.clone().lerp(pullPos, 0.45);
      gatherMid.y = Math.max(gatherMid.y, midStart.y + 0.35);
      strings.setStrandPoints(1, [
        holePts[0].clone().add(new THREE.Vector3(0, 0.05, 0)),
        gatherMid,
        pullPos
      ], 0.04);

      strings.pullGroup.visible = true;
      strings.pullGroup.position.copy(pullPos).add(new THREE.Vector3(0, 0.25, 0));
      strings.pullGroup.rotation.set(Math.PI / 2, 0, 0);
    }

    // Real-world cm metrics (base radius = 3.2 cm)
    const Rcm = 3.2;
    const acm = 2 * Rcm * Math.sin(Math.PI / n);
    const apCm = Rcm * Math.cos(Math.PI / n);
    const lCm = apCm * slantRatio;
    const hCm = Math.sqrt(Math.max(0.01, lCm * lCm - apCm * apCm));
    const baseArea = 0.5 * n * acm * apCm;
    const lateralArea = n * 0.5 * acm * lCm;
    const volume = (baseArea * hCm) / 3;

    // Quiz pairs: opposite triangular faces when n is even!
    const oppositePairs = [];
    if (n % 2 === 0) {
      for (let i = 0; i < n / 2; i++) {
        oppositePairs.push([i + 1, i + 1 + n / 2]);
      }
    }

    return {
      root,
      hinges,
      faces,
      holes,
      strings,
      updateStrings,
      pullDirection: 'up',
      unitToCm: 1 / scale,
      metrics: {
        F: n + 1,
        E: 2 * n,
        V: n + 1,
        ruleText: `${n}각뿔 규칙: 면(${n}+1) · 모서리(${n}×2) · 꼭짓점(${n}+1)`,
        baseCount: 1,
        lateralCount: n,
        baseShape: `정${n}각형`,
        lateralShape: '이등변삼각형',
        detailA: { label: '각뿔의 꼭짓점', value: '맨 위 뾰족한 점 1개' },
        detailB: { label: '각뿔의 높이', value: `약 ${hCm.toFixed(1)} cm` },
        extraFormula: `밑면이 ${n}각형이므로 이름은 "${n}각뿔"! 옆면은 모두 삼각형이에요.`,
        oppositePairs
      },
      cameraDist: 9.2
    };
  }

  // -------------------------------------------------------------------------
  // 2. CUBE — STAIRCASE NET (Video #2 Green & #5 Lavender DIY)
  // -------------------------------------------------------------------------
  function buildCubeStaircase(config, params) {
    const sCm = params.size || 5;
    const s = sCm * 0.42; // world side length
    const isLavender = params.paperStyle === 'lavender';
    const faceColor = isLavender ? '#c9b3e6' : config.color;
    const baseColor = isLavender ? '#b194dc' : config.baseColor;

    const root = new THREE.Group();
    // Center the cube at (0, 0, 0) on the XZ plane when folded!
    const offset = new THREE.Group();
    offset.position.set(-s / 2, 0, -s / 2);
    root.add(offset);

    const hinges = [];
    const faces = [];
    const holes = [];

    const sqPts = [[0, 0], [0, s], [s, s], [s, 0]]; // CCW when +X right, +Z down

    // Face 0: Bottom (y = 0)
    const f0 = createFaceMesh(sqPts, {
      color: baseColor,
      isBase: true,
      label: '1',
      faceIndex: 0,
      showGrid: isLavender
    });
    offset.add(f0.mesh);
    faces.push(f0);

    // Face 1: Front wall — attached to bottom edge (0, s) -> (s, s)
    const h1 = attachHinge(offset, [0, s], [s, s], Math.PI / 2, { phaseStart: 0.0, phaseEnd: 0.55 });
    hinges.push(h1);
    const f1 = createFaceMesh(sqPts, { color: faceColor, label: '2', faceIndex: 1, showGrid: isLavender });
    h1.hinge.add(f1.mesh);
    faces.push(f1);

    // Face 2: Right wall — attached to Face 1's right edge (s, s) -> (s, 0)
    const h2 = attachHinge(h1.hinge, [s, s], [s, 0], Math.PI / 2, { phaseStart: 0.12, phaseEnd: 0.68 });
    hinges.push(h2);
    const f2 = createFaceMesh(sqPts, { color: faceColor, label: '3', faceIndex: 2, showGrid: isLavender });
    h2.hinge.add(f2.mesh);
    faces.push(f2);

    // Face 3: Top lid — attached to Face 2's edge (0, 0) -> (0, s)
    const h3 = attachHinge(h2.hinge, [0, 0], [0, s], Math.PI / 2, { phaseStart: 0.25, phaseEnd: 0.80 });
    hinges.push(h3);
    const f3 = createFaceMesh(sqPts, { color: baseColor, isBase: true, label: '4', faceIndex: 3, showGrid: isLavender });
    h3.hinge.add(f3.mesh);
    faces.push(f3);

    // Face 4: Back wall — attached to Face 3's edge (s, s) -> (s, 0)
    const h4 = attachHinge(h3.hinge, [s, s], [s, 0], Math.PI / 2, { phaseStart: 0.38, phaseEnd: 0.90 });
    hinges.push(h4);
    const f4 = createFaceMesh(sqPts, { color: faceColor, label: '5', faceIndex: 4, showGrid: isLavender });
    h4.hinge.add(f4.mesh);
    faces.push(f4);

    // Face 5: Left wall — attached to Face 4's edge (0, 0) -> (0, s)
    const h5 = attachHinge(h4.hinge, [0, 0], [0, s], Math.PI / 2, { phaseStart: 0.50, phaseEnd: 1.0 });
    hinges.push(h5);
    const f5 = createFaceMesh(sqPts, { color: faceColor, label: '6', faceIndex: 5, showGrid: isLavender });
    h5.hinge.add(f5.mesh);
    faces.push(f5);

    // Add diagonal pull-string holes (matching Video #2 & #5!)
    const holeA0 = addHoleMarker(offset, s * 0.2, s * 0.8, 0.065);
    const holeA1 = addHoleMarker(h1.hinge, s * 0.8, s * 0.2, 0.065);
    const holeA2 = addHoleMarker(h2.hinge, s * 0.2, s * 0.8, 0.065);
    const holeA3 = addHoleMarker(h3.hinge, s * 0.8, s * 0.2, 0.065);
    const holeA4 = addHoleMarker(h4.hinge, s * 0.2, s * 0.8, 0.065);
    const holeA5 = addHoleMarker(h5.hinge, s * 0.2, s * 0.8, 0.065);
    holes.push(holeA0, holeA1, holeA2, holeA3, holeA4, holeA5);

    const strings = createStringSystem(root, config.stringColor, 2);

    function updateStrings(t) {
      root.updateMatrixWorld(true);
      const pts = holes.map(h => getLocalPos(h, root));
      const pullPos = new THREE.Vector3(-s * 0.3, 0.15, s * 1.6 + t * 2.1);

      // Two parallel twine strands weaving through the staircase to the PULL handle
      const strand1 = [pts[5], pts[3], pts[1], pts[0], pullPos];
      const strand2 = [pts[4], pts[2], pts[0], pullPos.clone().add(new THREE.Vector3(0.35, 0, 0))];
      strings.setStrandPoints(0, strand1, 0.032);
      strings.setStrandPoints(1, strand2, 0.032);

      strings.pullGroup.visible = true;
      strings.pullGroup.position.copy(pullPos).add(new THREE.Vector3(0.18, 0.03, 0.38));
      strings.pullGroup.rotation.set(0, 0, 0);
    }

    return {
      root,
      hinges,
      faces,
      holes,
      strings,
      updateStrings,
      pullDirection: 'front',
      unitToCm: 1 / 0.42,
      flatOffset: [-s * 1.0, -s * 1.5],
      metrics: {
        F: 6,
        E: 12,
        V: 8,
        ruleText: '정육면체: 합동인 정사각형 6면 · 모서리 길이 모두 같음',
        baseCount: 2,
        lateralCount: 4,
        baseShape: '정사각형',
        lateralShape: '정사각형',
        detailA: { label: '겉넓이 [6수03-17]', value: `${(6 * sCm * sCm).toFixed(1)} cm² (${sCm}×${sCm}×6)` },
        detailB: { label: '부피 [6수03-19]', value: `${(sCm * sCm * sCm).toFixed(1)} cm³ (${sCm}×${sCm}×${sCm})` },
        extraFormula: `한 모서리가 ${sCm} cm인 정육면체! 계단형 전개도를 접어도 똑같이 완성돼요.`,
        // Opposite pairs in staircase cube:
        // 0(Bottom) <-> 3(Top), 1(Front) <-> 4(Back), 2(Right) <-> 5(Left)
        oppositePairs: [[0, 3], [1, 4], [2, 5]]
      },
      cameraDist: 10.5
    };
  }

  // -------------------------------------------------------------------------
  // 3. CUBOID / RECTANGULAR PRISM — CROSS NET (Video #3, Floor-fixed)
  // -------------------------------------------------------------------------
  function buildCuboidCross(config, params) {
    const wCm = params.width || 6;
    const dCm = params.depth || 4.5;
    const hCm = params.height || 3.5;
    const sc = 0.42;
    const W = wCm * sc, D = dCm * sc, H = hCm * sc;

    const root = new THREE.Group();
    const offset = new THREE.Group();
    offset.position.set(-W / 2, 0, -D / 2);
    root.add(offset);

    const hinges = [];
    const faces = [];
    const holes = [];

    // Face 0: Bottom (W x D), fixed to floor
    const botPts = [[0, 0], [0, D], [W, D], [W, 0]];
    const f0 = createFaceMesh(botPts, { color: config.baseColor, isBase: true, label: '밑', faceIndex: 0 });
    offset.add(f0.mesh);
    faces.push(f0);

    // Face 1: Front wall (W x H) at z = D
    const hFront = attachHinge(offset, [0, D], [W, D], Math.PI / 2, { phaseStart: 0.0, phaseEnd: 0.75 });
    hinges.push(hFront);
    const fFront = createFaceMesh([[0, 0], [0, H], [W, H], [W, 0]], { color: config.color, label: '앞', faceIndex: 1 });
    hFront.hinge.add(fFront.mesh);
    faces.push(fFront);

    // Face 2: Right wall (D x H) at x = W
    const hRight = attachHinge(offset, [W, D], [W, 0], Math.PI / 2, { phaseStart: 0.05, phaseEnd: 0.78 });
    hinges.push(hRight);
    const fRight = createFaceMesh([[0, 0], [0, H], [D, H], [D, 0]], { color: config.color, label: '오', faceIndex: 2 });
    hRight.hinge.add(fRight.mesh);
    faces.push(fRight);

    // Face 3: Back wall (W x H) at z = 0
    const hBack = attachHinge(offset, [W, 0], [0, 0], Math.PI / 2, { phaseStart: 0.0, phaseEnd: 0.75 });
    hinges.push(hBack);
    const fBack = createFaceMesh([[0, 0], [0, H], [W, H], [W, 0]], { color: config.color, label: '뒤', faceIndex: 3 });
    hBack.hinge.add(fBack.mesh);
    faces.push(fBack);

    // Face 4: Left wall (D x H) at x = 0
    const hLeft = attachHinge(offset, [0, 0], [0, D], Math.PI / 2, { phaseStart: 0.05, phaseEnd: 0.78 });
    hinges.push(hLeft);
    const fLeft = createFaceMesh([[0, 0], [0, H], [D, H], [D, 0]], { color: config.color, label: '왼', faceIndex: 4 });
    hLeft.hinge.add(fLeft.mesh);
    faces.push(fLeft);

    // Face 5: Top lid (W x D) attached to Back wall's outer edge (0, H) -> (W, H)
    const hTop = attachHinge(hBack.hinge, [0, H], [W, H], Math.PI / 2, { phaseStart: 0.35, phaseEnd: 1.0 });
    hinges.push(hTop);
    const fTop = createFaceMesh([[0, 0], [0, D], [W, D], [W, 0]], { color: config.baseColor, isBase: true, label: '위', faceIndex: 5 });
    hTop.hinge.add(fTop.mesh);
    faces.push(fTop);

    // Holes on front, right, left, and top lid
    const holeL = addHoleMarker(hLeft.hinge, D * 0.5, H * 0.8, 0.065);
    const holeR = addHoleMarker(hRight.hinge, D * 0.5, H * 0.8, 0.065);
    const holeF = addHoleMarker(hFront.hinge, W * 0.5, H * 0.8, 0.065);
    const holeTL = addHoleMarker(hTop.hinge, W * 0.25, D * 0.82, 0.065);
    const holeTR = addHoleMarker(hTop.hinge, W * 0.75, D * 0.82, 0.065);
    holes.push(holeL, holeR, holeF, holeTL, holeTR);

    const strings = createStringSystem(root, config.stringColor, 2);

    function updateStrings(t) {
      root.updateMatrixWorld(true);
      const pL = getLocalPos(holeL, root);
      const pR = getLocalPos(holeR, root);
      const pF = getLocalPos(holeF, root);
      const pTL = getLocalPos(holeTL, root);
      const pTR = getLocalPos(holeTR, root);

      const pullPos = new THREE.Vector3(0, 0.22, D / 2 + H + 0.9 + t * 1.8);
      strings.setStrandPoints(0, [pTR, pL, pF, pullPos.clone().add(new THREE.Vector3(-0.18, 0, 0))], 0.032);
      strings.setStrandPoints(1, [pTL, pR, pF, pullPos.clone().add(new THREE.Vector3(0.18, 0, 0))], 0.032);

      strings.pullGroup.visible = true;
      strings.pullGroup.position.copy(pullPos).add(new THREE.Vector3(0, 0.03, 0.35));
      strings.pullGroup.rotation.set(0, 0, 0);
    }

    const isCube = Math.abs(wCm - dCm) < 0.01 && Math.abs(dCm - hCm) < 0.01;
    const surfArea = 2 * (wCm * dCm + dCm * hCm + hCm * wCm);
    const vol = wCm * dCm * hCm;
    return {
      root,
      hinges,
      faces,
      holes,
      strings,
      updateStrings,
      pullDirection: 'front',
      unitToCm: 1 / sc,
      flatOffset: [0, D * 0.5],
      metrics: {
        F: 6,
        E: 12,
        V: 8,
        ruleText: isCube
          ? '정육면체 완성! 6개 면이 모두 합동인 정사각형이에요'
          : '직육면체: 마주 보는 3쌍의 면이 서로 평행하고 합동이에요',
        baseCount: 2,
        lateralCount: 4,
        baseShape: isCube ? '정사각형' : '직사각형',
        lateralShape: isCube ? '정사각형' : '직사각형',
        detailA: { label: '겉넓이 [6수03-17]', value: `${surfArea.toFixed(1)} cm²` },
        detailB: { label: '부피 [6수03-19]', value: `${vol.toFixed(1)} cm³ (${wCm}×${dCm}×${hCm})` },
        extraFormula: `가로 ${wCm}cm · 세로 ${dCm}cm · 높이 ${hCm}cm — ${isCube ? '세 길이가 같아 정육면체!' : '마주 보는 면끼리 모양과 크기가 같아요!'}`,
        oppositePairs: [[0, 5], [1, 3], [2, 4]]
      },
      cameraDist: 10.2
    };
  }

  // -------------------------------------------------------------------------
  // 4. HEXAGONAL / N-GONAL PRISM (Video #1 — Yellow Model)
  // -------------------------------------------------------------------------
  function buildPrism(config, params) {
    const n = Math.round(params.sides || 6);
    const hCm = params.height || 6;
    const sc = 0.42;
    const Rcm = 2.6;
    const R = Rcm * sc;
    const H = hCm * sc;
    const sideLen = 2 * R * Math.sin(Math.PI / n);
    const exteriorAngle = (2 * Math.PI) / n;

    const root = new THREE.Group();
    const hinges = [];
    const faces = [];
    const holes = [];

    // Bottom n-gon base (flat on floor)
    const basePts = regularPolygon2D(n, R, Math.PI / 2 + Math.PI / n);
    const fBase = createFaceMesh(basePts, {
      color: config.baseColor,
      isBase: true,
      label: '밑',
      faceIndex: 0
    });
    root.add(fBase.mesh);
    faces.push(fBase);

    // Center side panel (panel 0) attached to back edge of base
    // Find back-most edge: edge index floor(n/2)
    const backIdx = Math.floor(n / 2);
    const p1 = basePts[backIdx];
    const p2 = basePts[(backIdx + 1) % n];

    const hCenter = attachHinge(root, p1, p2, Math.PI / 2, { phaseStart: 0.0, phaseEnd: 0.55 });
    hinges.push(hCenter);

    const rectPts = [[0, 0], [0, H], [sideLen, H], [sideLen, 0]];
    const fCenter = createFaceMesh(rectPts, {
      color: config.color,
      label: '1',
      faceIndex: 1
    });
    hCenter.hinge.add(fCenter.mesh);
    faces.push(fCenter);

    // Top n-gon lid attached to center panel's outer edge (0, H) -> (sideLen, H)
    const hTop = attachHinge(hCenter.hinge, [0, H], [sideLen, H], Math.PI / 2, { phaseStart: 0.45, phaseEnd: 1.0 });
    hinges.push(hTop);

    // Build top polygon starting along edge (0,0) -> (sideLen,0) going into +Z
    const topPts = [[0, 0], [sideLen, 0]];
    let curX = sideLen, curZ = 0, curAng = 0;
    for (let i = 1; i < n - 1; i++) {
      curAng += exteriorAngle;
      curX += sideLen * Math.cos(curAng);
      curZ += sideLen * Math.sin(curAng);
      topPts.push([curX, curZ]);
    }
    const fTop = createFaceMesh(topPts, {
      color: config.baseColor,
      isBase: true,
      label: '위',
      faceIndex: 2
    });
    hTop.hinge.add(fTop.mesh);
    faces.push(fTop);

    // Chain remaining (n - 1) side panels split evenly to left and right of center panel
    const rightCount = Math.floor((n - 1) / 2);
    const leftCount = n - 1 - rightCount;
    const rightHoles = [];
    let faceCounter = 3;

    // Right chain:
    let prevR = hCenter.hinge;
    let rEdgeP1 = [sideLen, H], rEdgeP2 = [sideLen, 0];
    for (let i = 0; i < rightCount; i++) {
      const hR = attachHinge(prevR, rEdgeP1, rEdgeP2, exteriorAngle, {
        phaseStart: 0.1 + i * 0.09,
        phaseEnd: 0.72 + i * 0.08
      });
      hinges.push(hR);
      const pRect = [[0, 0], [0, sideLen], [H, sideLen], [H, 0]];
      const fR = createFaceMesh(pRect, {
        color: config.color,
        label: String(i + 2),
        faceIndex: faceCounter++
      });
      hR.hinge.add(fR.mesh);
      faces.push(fR);

      if (i === rightCount - 1) {
        rightHoles.push(addHoleMarker(hR.hinge, H * 0.25, sideLen * 0.8, 0.065));
        rightHoles.push(addHoleMarker(hR.hinge, H * 0.75, sideLen * 0.8, 0.065));
      }
      prevR = hR.hinge;
      rEdgeP1 = [0, sideLen];
      rEdgeP2 = [H, sideLen];
    }

    // Clean Left chain:
    let prevL = hCenter.hinge;
    let lEdgeP1 = [0, 0], lEdgeP2 = [0, H];
    const leftHoles = [];
    for (let i = 0; i < leftCount; i++) {
      const hL = attachHinge(prevL, lEdgeP1, lEdgeP2, exteriorAngle, {
        phaseStart: 0.1 + i * 0.09,
        phaseEnd: 0.72 + i * 0.08
      });
      hinges.push(hL);
      const pRect = [[0, 0], [0, sideLen], [H, sideLen], [H, 0]];
      const fL = createFaceMesh(pRect, {
        color: config.color,
        label: String(rightCount + i + 2),
        faceIndex: faceCounter++
      });
      hL.hinge.add(fL.mesh);
      faces.push(fL);

      if (i === leftCount - 1) {
        leftHoles.push(addHoleMarker(hL.hinge, H * 0.25, sideLen * 0.8, 0.065));
        leftHoles.push(addHoleMarker(hL.hinge, H * 0.75, sideLen * 0.8, 0.065));
      }
      prevL = hL.hinge;
      lEdgeP1 = [0, sideLen];
      lEdgeP2 = [H, sideLen];
    }

    // Top lid hole for pull strings
    const topHole = addHoleMarker(hTop.hinge, sideLen * 0.5, R * 1.45, 0.065);
    holes.push(...rightHoles, ...leftHoles, topHole);

    const strings = createStringSystem(root, config.stringColor, 2);

    function updateStrings(t) {
      root.updateMatrixWorld(true);
      const pTop = getLocalPos(topHole, root);
      const rPts = rightHoles.map(h => getLocalPos(h, root));
      const lPts = leftHoles.map(h => getLocalPos(h, root));

      const pullPos = new THREE.Vector3(0, 0.2, R + 1.5 + t * 2.1);
      if (rPts.length >= 2 && lPts.length >= 2) {
        strings.setStrandPoints(0, [pTop, rPts[0], rPts[1], pullPos.clone().add(new THREE.Vector3(0.28, 0, 0))], 0.032);
        strings.setStrandPoints(1, [pTop, lPts[1], lPts[0], pullPos.clone().add(new THREE.Vector3(-0.28, 0, 0))], 0.032);
      }
      strings.pullGroup.visible = true;
      strings.pullGroup.position.copy(pullPos).add(new THREE.Vector3(0, 0.03, 0.35));
      strings.pullGroup.rotation.set(0, 0, 0);
    }

    const acm = 2 * Rcm * Math.sin(Math.PI / n);
    const apCm = Rcm * Math.cos(Math.PI / n);
    const baseArea = 0.5 * n * acm * apCm;
    const lateralArea = n * acm * hCm;

    return {
      root,
      hinges,
      faces,
      holes,
      strings,
      updateStrings,
      pullDirection: 'front',
      unitToCm: 1 / sc,
      flatOffset: [0, R + H * 0.5],
      metrics: {
        F: n + 2,
        E: 3 * n,
        V: 2 * n,
        ruleText: `${n}각기둥 규칙: 면(${n}+2) · 모서리(${n}×3) · 꼭짓점(${n}×2)`,
        baseCount: 2,
        lateralCount: n,
        baseShape: `정${n}각형 (서로 평행·합동)`,
        lateralShape: '직사각형',
        detailA: { label: '각기둥의 높이', value: `${hCm} cm (두 밑면 사이 거리)` },
        detailB: { label: '옆면 가로 합', value: `${(n * acm).toFixed(1)} cm (= 밑면 둘레)` },
        extraFormula: `두 밑면이 서로 평행하고 합동인 ${n}각형이므로 "${n}각기둥"이에요!`,
        oppositePairs: [[0, 2]] // Bottom <-> Top base
      },
      cameraDist: 10.8
    };
  }

  // -------------------------------------------------------------------------
  // 5. TETRAHEDRON / TRIANGULAR PYRAMID (Video #4 — Sky Blue, Strip or Star!)
  // -------------------------------------------------------------------------
  function buildTetrahedron(config, params) {
    const aCm = params.edge || 6.5;
    const sc = 0.45;
    const a = aCm * sc;
    const hTri = (Math.sqrt(3) / 2) * a;
    const foldAngle = Math.acos(-1 / 3); // 109.4712° exact!
    const netType = params.netType || 'strip';

    const root = new THREE.Group();
    const hinges = [];
    const faces = [];
    const holes = [];

    // Equilateral base centered at (0, 0) in XZ plane
    const R = a / Math.sqrt(3);
    const basePts = regularPolygon2D(3, R, -Math.PI / 2); // One flat edge at front (+Z)
    const f0 = createFaceMesh(basePts, {
      color: config.baseColor,
      isBase: true,
      label: '1',
      faceIndex: 0
    });
    root.add(f0.mesh);
    faces.push(f0);

    const triPts = [[0, 0], [a, 0], [a / 2, hTri]];

    if (netType === 'strip') {
      // Exact Video #4 Parallelogram Strip of 4 equilateral triangles!
      // Face 1 on edge 0->1
      const h1 = attachHinge(root, basePts[0], basePts[1], foldAngle, { phaseStart: 0.0, phaseEnd: 0.82 });
      hinges.push(h1);
      const f1 = createFaceMesh(triPts, { color: config.color, label: '2', faceIndex: 1 });
      h1.hinge.add(f1.mesh);
      faces.push(f1);

      // Face 2 on edge 2->0
      const h2 = attachHinge(root, basePts[2], basePts[0], foldAngle, { phaseStart: 0.05, phaseEnd: 0.85 });
      hinges.push(h2);
      const f2 = createFaceMesh(triPts, { color: config.color, label: '3', faceIndex: 2 });
      h2.hinge.add(f2.mesh);
      faces.push(f2);

      // Face 3 attached to outer edge of Face 1: (a/2, hTri) -> (a, 0) (outward normal!)
      const h3 = attachHinge(h1.hinge, [a / 2, hTri], [a, 0], foldAngle, { phaseStart: 0.25, phaseEnd: 1.0 });
      hinges.push(h3);
      const f3 = createFaceMesh(triPts, { color: config.color, label: '4', faceIndex: 3 });
      h3.hinge.add(f3.mesh);
      faces.push(f3);

      holes.push(
        addHoleMarker(h1.hinge, a * 0.5, hTri * 0.8, 0.065),
        addHoleMarker(h2.hinge, a * 0.5, hTri * 0.8, 0.065),
        addHoleMarker(h3.hinge, a * 0.5, hTri * 0.8, 0.065)
      );
    } else {
      // Star net: 3 triangles attached to all 3 edges of base
      for (let i = 0; i < 3; i++) {
        const h = attachHinge(root, basePts[i], basePts[(i + 1) % 3], foldAngle, { phaseStart: 0, phaseEnd: 1 });
        hinges.push(h);
        const f = createFaceMesh(triPts, { color: config.color, label: String(i + 2), faceIndex: i + 1 });
        h.hinge.add(f.mesh);
        faces.push(f);
        holes.push(addHoleMarker(h.hinge, a * 0.5, hTri * 0.8, 0.065));
      }
    }

    const strings = createStringSystem(root, config.stringColor, 2);

    function updateStrings(t) {
      root.updateMatrixWorld(true);
      const pts = holes.map(h => getLocalPos(h, root));
      const pullPos = new THREE.Vector3(0, 0.2, R + 1.4 + t * 1.9);

      strings.setStrandPoints(0, [pts[0], pts[1], pts[2], pts[0]], 0.032);
      const mid = pts[0].clone().add(pts[1]).add(pts[2]).divideScalar(3);
      strings.setStrandPoints(1, [mid, new THREE.Vector3(0, mid.y * 0.6 + 0.15, R * 0.7), pullPos], 0.035);

      strings.pullGroup.visible = true;
      strings.pullGroup.position.copy(pullPos).add(new THREE.Vector3(0, 0.03, 0.35));
      strings.pullGroup.rotation.set(0, 0, 0);
    }

    const heightCm = aCm * Math.sqrt(2 / 3);
    const surfaceArea = Math.sqrt(3) * aCm * aCm;
    const volume = (aCm * aCm * aCm) / (6 * Math.sqrt(2));

    return {
      root,
      hinges,
      faces,
      holes,
      strings,
      updateStrings,
      pullDirection: 'front',
      unitToCm: 1 / sc,
      flatOffset: [netType === 'strip' ? a * 0.25 : 0, 0],
      metrics: {
        F: 4,
        E: 6,
        V: 4,
        ruleText: '삼각뿔 규칙: 면(3+1) · 모서리(3×2) · 꼭짓점(3+1)',
        baseCount: 1,
        lateralCount: 3,
        baseShape: '정삼각형',
        lateralShape: '정삼각형 (모두 합동!)',
        detailA: { label: '한 모서리 길이', value: `${aCm} cm (6개 모두 같음)` },
        detailB: { label: '삼각뿔의 높이', value: `약 ${heightCm.toFixed(1)} cm` },
        extraFormula: `세 변의 길이가 같은 정삼각형 4장이 만나 뾰족한 삼각뿔이 돼요!`,
        oppositePairs: [] // Every face is adjacent to all other 3 faces
      },
      cameraDist: 9.0
    };
  }

  // -------------------------------------------------------------------------
  // 6. CYLINDER (Video #6 — Pink 18cm x 9cm with Shoelace String!)
  // -------------------------------------------------------------------------
  function buildCylinder(config, params) {
    const cCm = params.circumference || 18;
    const hCm = params.height || 9;
    const sc = 0.26; // fit 18cm nicely on screen (~4.68 units wide flat!)
    const C = cCm * sc;
    const H = hCm * sc;

    const N = 36; // 36 smooth curved strips
    const stripW = C / N;
    const stripAngle = (2 * Math.PI) / N;
    // Exact apothem of regular N-gon so circular bases touch the strips with zero gap!
    const R = (stripW / 2) / Math.tan(Math.PI / N);
    const Rcm = cCm / (2 * Math.PI);

    const root = new THREE.Group();
    const hinges = [];
    const faces = [];
    const holes = [];

    // Bottom circle (root, centered at (0, 0, 0))
    const circleSegs = 48;
    const botCirclePts = regularPolygon2D(circleSegs, R, Math.PI / 2);
    const fBot = createFaceMesh(botCirclePts, {
      color: config.baseColor,
      isBase: true,
      label: '밑',
      faceIndex: 0
    });
    root.add(fBot.mesh);
    faces.push(fBot);

    // Center spine strip attached at back tangent z = -R (edge goes right-to-left so outward is -Z!)
    const hSpine = attachHinge(root, [stripW / 2, -R], [-stripW / 2, -R], Math.PI / 2, {
      phaseStart: 0.0,
      phaseEnd: 0.65,
      hideCrease: false
    });
    hinges.push(hSpine);

    const stripRect = [[0, 0], [0, H], [stripW, H], [stripW, 0]];
    const fSpine = createFaceMesh(stripRect, {
      color: config.color,
      label: '',
      faceIndex: 1,
      sideThick: true
    });
    hSpine.hinge.add(fSpine.mesh);
    faces.push(fSpine);

    // Top circle attached to center spine's outer edge (0, H) -> (stripW, H)
    const hTop = attachHinge(hSpine.hinge, [0, H], [stripW, H], Math.PI / 2, {
      phaseStart: 0.42,
      phaseEnd: 1.0
    });
    hinges.push(hTop);

    // Top circle centered at (stripW/2, R) in hTop local frame
    const topCirclePts = regularPolygon2D(circleSegs, R, Math.PI / 2).map(([u, v]) => [u + stripW / 2, v + R]);
    const fTop = createFaceMesh(topCirclePts, {
      color: config.baseColor,
      isBase: true,
      label: '위',
      faceIndex: 2
    });
    hTop.hinge.add(fTop.mesh);
    faces.push(fTop);

    // Build 18 right strips and 17 left strips (total 1 + 18 + 17 = 36 strips!)
    const rightCount = N / 2;
    const leftCount = N - 1 - rightCount;
    let faceIdx = 3;

    let prevR = hSpine.hinge;
    let rP1 = [stripW, H], rP2 = [stripW, 0];
    let lastRightHinge = hSpine.hinge;
    for (let i = 0; i < rightCount; i++) {
      const hR = attachHinge(prevR, rP1, rP2, stripAngle, {
        phaseStart: 0.05,
        phaseEnd: 0.96,
        hideCrease: true
      });
      hinges.push(hR);
      const fR = createFaceMesh([[0, 0], [0, stripW], [H, stripW], [H, 0]], {
        color: config.color,
        label: '',
        faceIndex: faceIdx++,
        sideThick: true
      });
      hR.hinge.add(fR.mesh);
      faces.push(fR);
      prevR = hR.hinge;
      lastRightHinge = hR.hinge;
      rP1 = [0, stripW];
      rP2 = [H, stripW];
    }

    let prevL = hSpine.hinge;
    let lP1 = [0, 0], lP2 = [0, H];
    let lastLeftHinge = hSpine.hinge;
    for (let i = 0; i < leftCount; i++) {
      const hL = attachHinge(prevL, lP1, lP2, stripAngle, {
        phaseStart: 0.05,
        phaseEnd: 0.96,
        hideCrease: true
      });
      hinges.push(hL);
      const fL = createFaceMesh([[0, 0], [0, stripW], [H, stripW], [H, 0]], {
        color: config.color,
        label: '',
        faceIndex: faceIdx++,
        sideThick: true
      });
      hL.hinge.add(fL.mesh);
      faces.push(fL);
      prevL = hL.hinge;
      lastLeftHinge = hL.hinge;
      lP1 = [0, stripW];
      lP2 = [H, stripW];
    }

    // Shoelace crisscross holes on far-right & far-left edges!
    const rightEyelets = [];
    const leftEyelets = [];
    const eyeletLevels = [0.18, 0.42, 0.66, 0.88];
    // Note: on right chain, u=0 is top (H), u=H is bottom (0). On left chain, u=0 is bottom (0), u=H is top (H)!
    for (const frac of eyeletLevels) {
      const hr = addHoleMarker(lastRightHinge, H * (1 - frac), stripW * 0.65, 0.055);
      const hl = addHoleMarker(lastLeftHinge, H * frac, stripW * 0.65, 0.055);
      rightEyelets.push(hr);
      leftEyelets.push(hl);
      holes.push(hr, hl);
    }

    const strings = createStringSystem(root, config.stringColor, 2);

    function updateStrings(t) {
      root.updateMatrixWorld(true);
      const rPts = rightEyelets.map(h => getLocalPos(h, root));
      const lPts = leftEyelets.map(h => getLocalPos(h, root));

      // Crisscross shoelace pattern matching Video #6!
      const pullPos = new THREE.Vector3(0, 0.18, R + 1.45 + t * 2.1);
      const lace1 = [rPts[3], lPts[2], rPts[1], lPts[0], pullPos.clone().add(new THREE.Vector3(-0.22, 0, 0))];
      const lace2 = [lPts[3], rPts[2], lPts[1], rPts[0], pullPos.clone().add(new THREE.Vector3(0.22, 0, 0))];
      strings.setStrandPoints(0, lace1, 0.032);
      strings.setStrandPoints(1, lace2, 0.032);

      strings.pullGroup.visible = true;
      strings.pullGroup.position.copy(pullPos).add(new THREE.Vector3(0, 0.03, 0.35));
      strings.pullGroup.rotation.set(0, 0, 0);
    }

    const baseArea = Math.PI * Rcm * Rcm;
    const lateralArea = cCm * hCm;

    const diamApprox = cCm / 3.14;
    const radApprox = diamApprox / 2;
    return {
      root,
      hinges,
      faces,
      holes,
      strings,
      updateStrings,
      pullDirection: 'front',
      isCylinder: true,
      unitToCm: 1 / sc,
      flatOffset: [0, R + H * 0.5],
      metrics: {
        F: 3,
        E: 0,
        V: 0,
        ruleText: '원기둥: 평행하고 합동인 원 2개 + 굽은 옆면 1개 (꼭짓점 없음)',
        baseCount: 2,
        lateralCount: 1,
        baseShape: `원 (지름 약 ${diamApprox.toFixed(2)} cm)`,
        lateralShape: `직사각형 (${cCm}×${hCm} cm → 굽은 면)`,
        detailA: { label: '원주율(3.14) [6수03-15]', value: `지름 ≈ ${cCm} ÷ 3.14 ≈ ${diamApprox.toFixed(2)} cm` },
        detailB: { label: '밑면 넓이 [6수03-16]', value: `약 ${(radApprox * radApprox * 3.14).toFixed(1)} cm² (반지름×반지름×3.14)` },
        extraFormula: `원기둥 전개도에서 옆면의 가로(${cCm}cm)는 밑면의 원주(둘레)와 딱 같아요!`,
        oppositePairs: [[0, 2]]
      },
      cameraDist: 10.2
    };
  }

  // Factory dispatcher
  function buildShapeModel(shapeId, params) {
    const config = SHAPE_CATALOG.find(s => s.id === shapeId) || SHAPE_CATALOG[0];
    const mergedParams = {};
    if (config.params) {
      for (const [k, def] of Object.entries(config.params)) {
        mergedParams[k] = params && params[k] !== undefined ? params[k] : def.value;
      }
    }

    let model;
    switch (shapeId) {
      case 'hex_pyramid': model = buildPyramid(config, mergedParams); break;
      case 'cube_stair': model = buildCubeStaircase(config, mergedParams); break;
      case 'cuboid_cross': model = buildCuboidCross(config, mergedParams); break;
      case 'hex_prism': model = buildPrism(config, mergedParams); break;
      case 'tetrahedron': model = buildTetrahedron(config, mergedParams); break;
      case 'cylinder': model = buildCylinder(config, mergedParams); break;
      default: model = buildPyramid(config, mergedParams);
    }

    model.config = config;
    model.params = mergedParams;

    // Unified fold setter: t in [0, 1]
    model.setFold = function (t, diyStep) {
      const clamped = Math.max(0, Math.min(1, t));
      if (model.flatOffset) {
        const k = 1 - clamped;
        model.root.position.set(model.flatOffset[0] * k, 0, model.flatOffset[1] * k);
      }
      for (const h of model.hinges) {
        const localT = evalHingeT(clamped, h.phaseStart, h.phaseEnd);
        h.hinge.rotation.x = -h.targetAngle * localT;
      }
      if (model.updateStrings) {
        model.updateStrings(clamped, diyStep);
      }
    };

    // Dispose resources cleanly on shape switch
    model.dispose = function () {
      for (const f of model.faces) {
        f.mesh.geometry.dispose();
        if (f.material.map) f.material.map.dispose();
        f.material.dispose();
      }
      if (model.strings && model.strings.dispose) {
        model.strings.dispose();
      }
    };

    return model;
  }

  global.SolidLabShapes = {
    CATALOG: SHAPE_CATALOG,
    STANDARDS: CURRICULUM_STANDARDS,
    buildShapeModel
  };
})(window);
