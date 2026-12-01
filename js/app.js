/**
 * app.js
 * Interactive 3D Pull-String Solid Geometry Lab
 * Manages Three.js stage, custom OrbitControls, tactile PULL handle,
 * face sticker raycasting, opposite-face spatial quiz, 6-step DIY simulator,
 * and live printable SVG net preview.
 */
(function () {
  'use strict';

  const { CATALOG, STANDARDS, buildShapeModel } = window.SolidLabShapes;
  const { buildNetSVG, downloadSVG, printSVG } = window.SolidLabPrint;

  // -------------------------------------------------------------------------
  // DIY 6-Step Walkthrough Data (PDF Page 4 — Green Hexagonal Pyramid)
  // -------------------------------------------------------------------------
  const DIY_STEPS = [
    {
      step: 1,
      time: '00:15',
      title: '접는 선 접기 & 첫 구멍 통과',
      desc: '정육각형 밑면과 6개 삼각형 사이의 점선을 따라 안쪽으로 미리 접어 자국을 낸 뒤, 첫 번째 삼각형 꼭짓점 구멍에 끈을 꿥니다.',
      fold: 0.08,
      cam: { theta: 0.45, phi: 0.85, radius: 9.0 }
    },
    {
      step: 2,
      time: '00:16',
      title: '6개 꼭짓점 구멍 순서대로 꿰기',
      desc: '시계 방향(또는 반시계 방향)으로 돌아가며 나머지 삼각형 꼭짓점의 구멍마다 끈을 일정한 방향으로 통과시킵니다.',
      fold: 0.04,
      cam: { theta: 0.25, phi: 0.55, radius: 9.2 }
    },
    {
      step: 3,
      time: '00:17',
      title: '한 바퀴 완주 후 양끝 끈 모으기',
      desc: '여섯 번째 마지막 구멍까지 끈을 모두 통과시키면 시작했던 끈과 끝 끈이 한 지점에서 만납니다. 두 가닥 길이를 비슷하게 맞춥니다.',
      fold: 0.02,
      cam: { theta: 0.6, phi: 0.72, radius: 9.0 }
    },
    {
      step: 4,
      time: '00:18',
      title: '밑면 배치 및 끈 정리하기',
      desc: '전개도를 스케치북이나 도화지 위에 평평하게 펼쳐 놓습니다. 바닥이 움직이지 않도록 밑면 가운데를 테이프로 가볍게 고정해도 좋습니다.',
      fold: 0.0,
      cam: { theta: 0.0, phi: 0.25, radius: 9.6 }
    },
    {
      step: 5,
      time: '00:18',
      title: '평면 전개도 관찰 & 끈 잡기',
      desc: '아이와 함께 평면 상태의 별 모양 전개도(밑면 1개 + 삼각형 옆면 6개)를 관찰한 뒤, 모아둔 두 가닥 끈을 손으로 가볍게 잡습니다.',
      fold: 0.14,
      cam: { theta: 0.55, phi: 0.92, radius: 8.8 }
    },
    {
      step: 6,
      time: '00:20',
      title: '위로 잡아당겨 입체 육각뿔 완성!',
      desc: '끈을 위쪽으로 천천히 당기면 6개의 삼각형 꼭짓점이 한 점으로 모이며 입체 육각뿔이 완성됩니다. 끈을 놓으면 다시 평면으로 펼쳐집니다!',
      fold: 1.0,
      cam: { theta: 0.72, phi: 1.05, radius: 8.4 }
    }
  ];

  const STICKERS = ['⭐', '❤️', '🍀', '🚀', '🐱', '🌈', '1', '2', '3', '4', '5', '6'];

  // -------------------------------------------------------------------------
  // 2022 개정 초등 수학과 성취기준 연계 3단계 학년군별 퀴즈 은행
  // -------------------------------------------------------------------------
  const ELEMENTARY_QUIZ_BANKS = {
    g12: {
      title: '🌱 초 1~2학년 · 모양 찾기 퀴즈',
      subtitle: '평면 전개도와 입체도형의 모양을 관찰해 맞혀요!',
      questions: [
        {
          stdKey: '2수03-01',
          shapeId: 'cylinder',
          startFold: 0,
          revealFold: 1,
          cam: 'top',
          revealCam: 'iso',
          highlight: 'none',
          question: '분홍색 평면 전개도의 끈을 당기면 어떤 모양이 될까요?',
          choices: ['상자 모양 (직육면체)', '둥근 기둥 모양 (원기둥)', '공 모양 (구)', '뾰족한 뿔 모양 (각뿔)'],
          answer: 1,
          explain: '직사각형 옆면이 둥글게 말리고 위아래에 동그란 원이 만나 둥근 기둥 모양(원기둥)이 돼요!'
        },
        {
          stdKey: '2수03-01',
          shapeId: 'cuboid_cross',
          startFold: 1,
          revealFold: 1,
          cam: 'iso',
          revealCam: 'iso',
          highlight: 'none',
          question: '화면에 보이는 이 직육면체 모양과 가장 비슷한 생활 속 물건은 무엇일까요?',
          choices: ['축구공', '음료수 캔', '우유갑 · 직사각형 필통', '아이스크림 콘'],
          answer: 2,
          explain: '우유갑, 필통, 지우개, 책 등은 모두 6개의 평평한 면으로 이루어진 상자 모양(직육면체)이에요!'
        },
        {
          stdKey: '2수03-03',
          shapeId: 'hex_pyramid',
          params: { sides: 6 },
          startFold: 0,
          revealFold: 0.75,
          cam: 'top',
          revealCam: 'iso',
          highlight: 'lateral',
          question: '초록색 별 모양 전개도에서 민트색으로 빛나는 6개의 옆면은 어떤 모양인가요?',
          choices: ['삼각형 (세모)', '사각형 (네모)', '원 (동그라미)', '별 모양'],
          answer: 0,
          explain: '변이 3개, 꼭짓점이 3개인 뾰족한 삼각형(세모) 6개가 모여 육각뿔의 옆면이 돼요!'
        },
        {
          stdKey: '2수03-03',
          shapeId: 'cylinder',
          startFold: 0,
          revealFold: 1,
          cam: 'top',
          revealCam: 'iso',
          highlight: 'base',
          question: '원기둥 전개도에서 주황색으로 빛나는 위·아래 밑면은 어떤 모양인가요?',
          choices: ['삼각형 (세모)', '사각형 (네모)', '원 (동그라미)', '육각형'],
          answer: 2,
          explain: '원기둥의 위와 아래에는 둥근 원(동그라미) 모양 밑면이 2개 붙어 있어요!'
        },
        {
          stdKey: '2수03-04',
          shapeId: 'cube_stair',
          startFold: 0,
          revealFold: 1,
          cam: 'top',
          revealCam: 'iso',
          highlight: 'none',
          question: '계단 모양으로 이어진 사각형(네모) 6장의 끈을 당기면 어떤 모양이 될까요?',
          choices: ['주사위 같은 정육면체', '둥근 원기둥', '뾰족한 삼각뿔', '공 모양'],
          answer: 0,
          explain: '똑같은 정사각형 6장을 접으면 주사위처럼 반듯한 정육면체가 완성돼요!'
        }
      ]
    },
    g34: {
      title: '🌿 초 3~4학년 · 도형 성질 퀴즈',
      subtitle: '삼각형·사각형·정다각형·원의 성질을 3D로 확인해요!',
      questions: [
        {
          stdKey: '4수03-08',
          shapeId: 'tetrahedron',
          params: { netType: 'strip' },
          startFold: 0,
          revealFold: 1,
          cam: 'top',
          revealCam: 'iso',
          highlight: 'none',
          question: '하늘색 삼각뿔 전개도는 세 변의 길이가 모두 같은 삼각형 4장으로 이루어져 있어요. 이 삼각형의 이름은?',
          choices: ['직각삼각형', '정삼각형', '둔각삼각형', '사다리꼴'],
          answer: 1,
          explain: '세 변의 길이가 모두 같고 세 각이 모두 60°인 삼각형을 정삼각형이라고 해요!'
        },
        {
          stdKey: '4수03-08',
          shapeId: 'hex_pyramid',
          params: { sides: 6 },
          startFold: 0,
          revealFold: 1,
          cam: 'top',
          revealCam: 'iso',
          highlight: 'lateral',
          question: '초록색 육각뿔의 옆면은 두 변의 길이가 같은 삼각형이에요. 두 변의 길이가 같은 삼각형을 무엇이라 부를까요?',
          choices: ['이등변삼각형', '직각삼각형', '평행사변형', '마름모'],
          answer: 0,
          explain: '두 변의 길이가 같은 삼각형은 이등변삼각형이에요. 육각뿔의 옆면 6개는 모두 합동인 이등변삼각형이랍니다!'
        },
        {
          stdKey: '4수03-10',
          shapeId: 'cube_stair',
          startFold: 0,
          revealFold: 1,
          cam: 'top',
          revealCam: 'iso',
          highlight: 'none',
          question: '정육면체를 이루는 6개의 면은 네 변의 길이가 모두 같고 네 각이 모두 직각이에요. 어떤 사각형일까요?',
          choices: ['사다리꼴', '평행사변형', '정사각형', '삼각형'],
          answer: 2,
          explain: '네 변의 길이가 모두 같고 네 각이 모두 직각(90°)인 사각형은 정사각형이에요!'
        },
        {
          stdKey: '4수03-11',
          shapeId: 'hex_prism',
          params: { sides: 6 },
          startFold: 0,
          revealFold: 1,
          cam: 'top',
          revealCam: 'iso',
          highlight: 'base',
          question: '노란색 육각기둥에서 주황색으로 빛나는 밑면은 변이 6개이고 변의 길이와 각의 크기가 모두 같아요. 이 도형은?',
          choices: ['정오각형', '정육각형', '정팔각형', '직사각형'],
          answer: 1,
          explain: '변의 길이가 모두 같고 각의 크기가 모두 같은 6각형을 정육각형이라고 해요!'
        },
        {
          stdKey: '4수03-06',
          shapeId: 'cylinder',
          params: { circumference: 18, height: 9 },
          startFold: 0,
          revealFold: 1,
          cam: 'top',
          revealCam: 'iso',
          highlight: 'base',
          question: '원기둥 밑면(원)의 지름이 약 6cm라면, 원의 중심에서 원 위의 한 점까지의 거리인 반지름은 약 몇 cm일까요?',
          choices: ['2 cm', '3 cm', '6 cm', '12 cm'],
          answer: 1,
          explain: '원의 반지름은 지름의 정확히 절반이에요! 지름이 6cm이면 반지름은 6 ÷ 2 = 3cm가 돼요.'
        }
      ]
    },
    g56: {
      title: '🌳 초 5~6학년 · 전개도·원주율·부피 퀴즈',
      subtitle: '초등 5~6학년 도형과 측정 핵심 성취기준 완전 정복!',
      questions: [
        {
          stdKey: '6수03-05',
          shapeId: 'hex_prism',
          params: { sides: 6 },
          startFold: 1,
          revealFold: 1,
          cam: 'iso',
          revealCam: 'iso',
          highlight: 'none',
          question: '육각기둥의 면, 모서리, 꼭짓점의 수는 각각 몇 개일까요?',
          choices: ['면 7개, 모서리 12개, 꼭짓점 7개', '면 8개, 모서리 18개, 꼭짓점 12개', '면 6개, 모서리 12개, 꼭짓점 8개', '면 8개, 모서리 12개, 꼭짓점 12개'],
          answer: 1,
          explain: 'n각기둥은 면(n+2), 모서리(n×3), 꼭짓점(n×2)! 그래서 육각기둥은 면 8개, 모서리 18개, 꼭짓점 12개예요.'
        },
        {
          stdKey: '6수03-05',
          shapeId: 'hex_pyramid',
          params: { sides: 6 },
          startFold: 0,
          revealFold: 1,
          cam: 'top',
          revealCam: 'iso',
          highlight: 'base',
          question: '육각기둥과 육각뿔을 비교했을 때, 육각뿔만의 특징으로 알맞은 것은 무엇일까요?',
          choices: ['밑면이 2개이고 서로 평행하다', '옆면이 모두 직사각형이다', '밑면이 1개이고 옆면이 모두 삼각형이다', '꼭짓점이 없다'],
          answer: 2,
          explain: '각기둥은 합동인 밑면이 2개이고 옆면이 직사각형이지만, 각뿔은 밑면이 1개이고 옆면이 모두 삼각형으로 한 점(각뿔의 꼭짓점)에 모여요!'
        },
        {
          stdKey: '6수03-08',
          shapeId: 'cylinder',
          params: { circumference: 18, height: 9 },
          startFold: 0,
          revealFold: 1,
          cam: 'top',
          revealCam: 'iso',
          highlight: 'none',
          question: '원기둥의 전개도에서 직사각형 모양 옆면의 가로 길이(18cm)는 원기둥의 어느 길이와 똑같을까요?',
          choices: ['밑면의 반지름', '밑면의 지름', '밑면의 원주 (원의 둘레)', '원기둥의 높이'],
          answer: 2,
          explain: '끈을 당겨 옆면을 둥글게 말면 밑면 원의 테두리를 딱 감싸므로, 옆면의 가로는 밑면의 원주(둘레)와 같아요!'
        },
        {
          stdKey: '6수03-15',
          shapeId: 'cylinder',
          params: { circumference: 19, height: 9 },
          startFold: 1,
          revealFold: 1,
          cam: 'iso',
          revealCam: 'iso',
          highlight: 'base',
          question: '원기둥 밑면의 지름이 6cm일 때, 원주율을 3.14로 계산한 밑면의 원주(옆면 가로)는 몇 cm일까요?',
          choices: ['9.42 cm', '12.56 cm', '18.84 cm', '28.26 cm'],
          answer: 2,
          explain: '(원주) = (지름) × (원주율) = 6 × 3.14 = 18.84 cm예요!'
        },
        {
          stdKey: '6수03-17',
          shapeId: 'cube_stair',
          params: { size: 5 },
          startFold: 0,
          revealFold: 1,
          cam: 'top',
          revealCam: 'iso',
          highlight: 'none',
          question: '한 모서리의 길이가 5cm인 정육면체의 겉넓이는 몇 cm²일까요?',
          choices: ['25 cm²', '100 cm²', '125 cm²', '150 cm²'],
          answer: 3,
          explain: '정사각형 한 면의 넓이는 5 × 5 = 25 cm²이고, 합동인 면이 6개이므로 25 × 6 = 150 cm²예요!'
        },
        {
          stdKey: '6수03-19',
          shapeId: 'cuboid_cross',
          params: { width: 6, depth: 4, height: 3 },
          startFold: 1,
          revealFold: 1,
          cam: 'iso',
          revealCam: 'iso',
          highlight: 'none',
          question: '가로 6cm, 세로 4cm, 높이 3cm인 직육면체의 부피는 몇 cm³일까요?',
          choices: ['13 cm³', '48 cm³', '72 cm³', '108 cm³'],
          answer: 2,
          explain: '(직육면체의 부피) = 가로 × 세로 × 높이 = 6 × 4 × 3 = 72 cm³예요!'
        }
      ]
    }
  };

  // -------------------------------------------------------------------------
  // Application State
  // -------------------------------------------------------------------------
  const state = {
    shapeId: 'hex_pyramid',
    paramsByShape: {},
    foldT: 0.0,
    targetFoldT: 0.0,
    autoPlay: false,
    autoDir: 1,
    autoSpeed: 0.45,
    xray: false,
    showStrings: true,
    showNumbers: true,
    anatomyHighlight: 'none', // 'none' | 'base' | 'lateral'
    activeTab: 'anatomy', // 'anatomy' | 'sticker' | 'diy' | 'print'
    selectedSticker: '⭐',
    eraserMode: false,
    diyStep: null, // null or 1..6
    printColorFill: true,
    quiz: {
      active: false,
      mode: 'g56', // 'g12' | 'g34' | 'g56' | 'opposite'
      qIndex: 0,
      pickedChoice: -1,
      type: null, // 'choice' | 'opposite' | 'no-opposite'
      targetFaceIndex: -1,
      correctFaceIndex: -1,
      answered: false,
      finished: false,
      score: 0,
      streak: 0,
      total: 0
    }
  };

  // Initialize default params for every shape
  for (const cfg of CATALOG) {
    state.paramsByShape[cfg.id] = {};
    if (cfg.params) {
      for (const [k, def] of Object.entries(cfg.params)) {
        state.paramsByShape[cfg.id][k] = def.value;
      }
    }
  }

  // -------------------------------------------------------------------------
  // Three.js Scene & Custom Orbit Controller
  // -------------------------------------------------------------------------
  const viewportEl = document.getElementById('viewport');
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#f4f1ea');

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 120);
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;
  viewportEl.appendChild(renderer.domElement);

  // Studio Lighting (bright warm paper-craft table feel)
  const hemiLight = new THREE.HemisphereLight(0xfffdf8, 0xd9e4e6, 0.85);
  hemiLight.position.set(0, 20, 0);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfffaf0, 0.88);
  keyLight.position.set(8, 15, 10);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 2048;
  keyLight.shadow.mapSize.height = 2048;
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 36;
  const scBound = 10;
  keyLight.shadow.camera.left = -scBound;
  keyLight.shadow.camera.right = scBound;
  keyLight.shadow.camera.top = scBound;
  keyLight.shadow.camera.bottom = -scBound;
  keyLight.shadow.bias = -0.0006;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xd8eef5, 0.38);
  fillLight.position.set(-9, 8, -7);
  scene.add(fillLight);

  // Craft Cutting Mat / Sketchbook Desk Surface
  function createCuttingMat() {
    const matGroup = new THREE.Group();
    const size = 22;
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    // Warm cream-mint studio desk surface
    ctx.fillStyle = '#faf8f3';
    ctx.fillRect(0, 0, 1024, 1024);

    // Subtle 1cm-feel drafting grid
    const step = 32;
    ctx.strokeStyle = 'rgba(15, 76, 92, 0.065)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= 1024; x += step) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1024); ctx.stroke();
    }
    for (let y = 0; y <= 1024; y += step) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1024, y); ctx.stroke();
    }

    // Major grid lines every 4 cells
    ctx.strokeStyle = 'rgba(15, 76, 92, 0.13)';
    ctx.lineWidth = 1.5;
    for (let x = 0; x <= 1024; x += step * 4) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1024); ctx.stroke();
    }
    for (let y = 0; y <= 1024; y += step * 4) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1024, y); ctx.stroke();
    }

    // Soft center crosshair
    ctx.strokeStyle = 'rgba(27, 153, 139, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(512, 0); ctx.lineTo(512, 1024); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 512); ctx.lineTo(1024, 512); ctx.stroke();

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 8;

    const planeGeo = new THREE.PlaneGeometry(size, size);
    planeGeo.rotateX(-Math.PI / 2);
    const planeMat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.92,
      metalness: 0.0
    });
    const plane = new THREE.Mesh(planeGeo, planeMat);
    plane.position.y = -0.025;
    plane.receiveShadow = true;
    matGroup.add(plane);

    // Subtle border frame
    const ringPts = [
      new THREE.Vector3(-size / 2, -0.02, -size / 2),
      new THREE.Vector3(size / 2, -0.02, -size / 2),
      new THREE.Vector3(size / 2, -0.02, size / 2),
      new THREE.Vector3(-size / 2, -0.02, size / 2),
      new THREE.Vector3(-size / 2, -0.02, -size / 2)
    ];
    const border = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(ringPts),
      new THREE.LineBasicMaterial({ color: 0xcbd5dc })
    );
    matGroup.add(border);

    return matGroup;
  }
  scene.add(createCuttingMat());

  // Custom Smooth Spherical Orbit Camera
  const camCtrl = {
    theta: 0.62,
    phi: 0.95,
    radius: 9.5,
    targetTheta: 0.62,
    targetPhi: 0.95,
    targetRadius: 9.5,
    lookAt: new THREE.Vector3(0, 0.85, 0),
    targetLookAt: new THREE.Vector3(0, 0.85, 0),
    dragging: false,
    moved: false,
    lastX: 0,
    lastY: 0,
    downX: 0,
    downY: 0
  };

  function setCameraPreset(preset) {
    const baseR = currentModel ? currentModel.cameraDist : 9.5;
    if (preset === 'iso') {
      camCtrl.targetTheta = 0.62;
      camCtrl.targetPhi = 0.96;
      camCtrl.targetRadius = baseR;
      camCtrl.targetLookAt.set(0, 0.85, 0);
    } else if (preset === 'top') {
      camCtrl.targetTheta = 0.0;
      camCtrl.targetPhi = 0.12;
      camCtrl.targetRadius = baseR * 1.12;
      camCtrl.targetLookAt.set(0, 0.0, 0);
    } else if (preset === 'front') {
      camCtrl.targetTheta = 0.0;
      camCtrl.targetPhi = 1.28;
      camCtrl.targetRadius = baseR * 0.95;
      camCtrl.targetLookAt.set(0, 1.0, 0);
    } else if (preset === 'side') {
      camCtrl.targetTheta = Math.PI / 2;
      camCtrl.targetPhi = 1.12;
      camCtrl.targetRadius = baseR * 0.98;
      camCtrl.targetLookAt.set(0, 0.9, 0);
    }
  }

  function updateCamera() {
    const damp = 0.12;
    camCtrl.theta += (camCtrl.targetTheta - camCtrl.theta) * damp;
    camCtrl.phi += (camCtrl.targetPhi - camCtrl.phi) * damp;
    camCtrl.radius += (camCtrl.targetRadius - camCtrl.radius) * damp;
    camCtrl.lookAt.lerp(camCtrl.targetLookAt, damp);

    const sinPhi = Math.sin(camCtrl.phi);
    camera.position.set(
      camCtrl.lookAt.x + camCtrl.radius * sinPhi * Math.sin(camCtrl.theta),
      camCtrl.lookAt.y + camCtrl.radius * Math.cos(camCtrl.phi),
      camCtrl.lookAt.z + camCtrl.radius * sinPhi * Math.cos(camCtrl.theta)
    );
    camera.lookAt(camCtrl.lookAt);
  }

  // Pointer orbit + face clicking (raycaster)
  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2();
  let hoveredFace = null;

  function getHitFace(clientX, clientY) {
    if (!currentModel) return null;
    const rect = renderer.domElement.getBoundingClientRect();
    pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, camera);
    const meshes = currentModel.faces.map(f => f.mesh);
    const hits = raycaster.intersectObjects(meshes, false);
    if (hits.length > 0 && hits[0].object.userData.faceRecord) {
      return hits[0].object.userData.faceRecord;
    }
    return null;
  }

  renderer.domElement.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    camCtrl.dragging = true;
    camCtrl.moved = false;
    camCtrl.lastX = e.clientX;
    camCtrl.lastY = e.clientY;
    camCtrl.downX = e.clientX;
    camCtrl.downY = e.clientY;
    renderer.domElement.setPointerCapture(e.pointerId);
  });

  renderer.domElement.addEventListener('pointermove', (e) => {
    if (camCtrl.dragging) {
      const dx = e.clientX - camCtrl.lastX;
      const dy = e.clientY - camCtrl.lastY;
      camCtrl.lastX = e.clientX;
      camCtrl.lastY = e.clientY;
      if (Math.hypot(e.clientX - camCtrl.downX, e.clientY - camCtrl.downY) > 5) {
        camCtrl.moved = true;
      }
      camCtrl.targetTheta -= dx * 0.008;
      camCtrl.targetPhi = Math.max(0.1, Math.min(Math.PI / 2 - 0.04, camCtrl.targetPhi - dy * 0.008));
      return;
    }

    // Hover feedback when in Sticker or Quiz mode
    if (state.activeTab === 'sticker' || state.quiz.active) {
      const hit = getHitFace(e.clientX, e.clientY);
      if (hit !== hoveredFace) {
        if (hoveredFace && hoveredFace.state.highlight === 'hover') {
          hoveredFace.state.highlight = null;
          hoveredFace.redraw();
        }
        hoveredFace = hit;
        if (hoveredFace && !hoveredFace.state.highlight) {
          hoveredFace.state.highlight = 'hover';
          hoveredFace.redraw();
        }
      }
      renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
    } else {
      renderer.domElement.style.cursor = 'grab';
    }
  });

  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!camCtrl.dragging) return;
    camCtrl.dragging = false;
    try { renderer.domElement.releasePointerCapture(e.pointerId); } catch (_) {}

    if (!camCtrl.moved) {
      const hit = getHitFace(e.clientX, e.clientY);
      if (hit) handleFaceClick(hit);
    }
  });

  renderer.domElement.addEventListener('wheel', (e) => {
    e.preventDefault();
    camCtrl.targetRadius = Math.max(4.5, Math.min(20, camCtrl.targetRadius + e.deltaY * 0.006));
  }, { passive: false });

  // -------------------------------------------------------------------------
  // Current 3D Model Management
  // -------------------------------------------------------------------------
  let currentModel = null;

  function loadShape(shapeId, preserveFold = false, keepQuiz = false) {
    state.shapeId = shapeId;
    if (currentModel) {
      scene.remove(currentModel.root);
      currentModel.dispose();
      currentModel = null;
    }
    hoveredFace = null;

    // Reset quiz if user manually switched shapes
    if (state.quiz.active && !keepQuiz) {
      stopQuiz();
    }

    const params = state.paramsByShape[shapeId];
    currentModel = buildShapeModel(shapeId, params);
    scene.add(currentModel.root);

    if (!preserveFold) {
      state.foldT = 0;
      state.targetFoldT = 0;
      state.autoPlay = false;
      state.diyStep = null;
      setCameraPreset('iso');
    }

    applyVisualOptions();
    currentModel.setFold(state.foldT, state.diyStep);

    renderShapeList();
    renderParamControls();
    renderAnatomyPanel();
    renderPrintPreview();
    syncFoldUI();
    updateStageBanner();
  }

  function applyVisualOptions() {
    if (!currentModel) return;
    const opacity = state.xray ? 0.52 : 0.95;
    for (const f of currentModel.faces) {
      f.material.opacity = opacity;
      f.state.showFaceNumbers = state.showNumbers;

      // Apply anatomy highlight unless quiz is controlling colors
      if (!state.quiz.active) {
        if (state.anatomyHighlight === 'base') {
          f.state.highlight = f.isBase ? 'base' : null;
        } else if (state.anatomyHighlight === 'lateral') {
          f.state.highlight = !f.isBase ? 'lateral' : null;
        } else if (f.state.highlight === 'base' || f.state.highlight === 'lateral') {
          f.state.highlight = null;
        }
      }
      f.redraw();
    }
    if (currentModel.strings) {
      currentModel.strings.setVisible(state.showStrings);
    }
    for (const hole of currentModel.holes) {
      hole.visible = state.showStrings;
    }
  }

  // -------------------------------------------------------------------------
  // Tactile PULL Handle & Fold Progress Sync
  // -------------------------------------------------------------------------
  const foldSlider = document.getElementById('fold-slider');
  const foldPctEl = document.getElementById('fold-pct');
  const foldStateBadge = document.getElementById('fold-state-badge');
  const playBtn = document.getElementById('btn-play');
  const pullTrack = document.getElementById('pull-track');
  const pullHandle = document.getElementById('pull-handle');
  const pullStringLine = document.getElementById('pull-string-line');

  function setTargetFold(val, cancelAuto = true) {
    const v = Math.max(0, Math.min(1, val));
    state.targetFoldT = v;
    if (cancelAuto) {
      state.autoPlay = false;
      playBtn.classList.remove('active');
      playBtn.innerHTML = '▶ 자동 당기기';
    }
    if (state.diyStep !== null && Math.abs(v - DIY_STEPS[state.diyStep - 1].fold) > 0.05) {
      state.diyStep = null;
      renderDIYSteps();
    }
    syncFoldUI();
  }

  function syncFoldUI() {
    const pct = Math.round(state.targetFoldT * 100);
    foldSlider.value = pct;
    foldPctEl.textContent = `${pct}%`;

    if (pct <= 4) {
      foldStateBadge.textContent = '평면 전개도 (2D)';
      foldStateBadge.className = 'status-pill flat';
    } else if (pct >= 96) {
      foldStateBadge.textContent = '입체도형 완성 (3D)!';
      foldStateBadge.className = 'status-pill solid';
    } else {
      foldStateBadge.textContent = '끈 당겨 접는 중...';
      foldStateBadge.className = 'status-pill folding';
    }

    // Update tactile visual PULL handle position along vertical track
    if (pullTrack && pullHandle && pullStringLine) {
      const trackH = pullTrack.clientHeight || 160;
      const handleH = pullHandle.offsetHeight || 42;
      const maxTravel = Math.max(20, trackH - handleH - 8);
      const topPx = 4 + state.targetFoldT * maxTravel;
      pullHandle.style.top = `${topPx}px`;
      pullStringLine.style.height = `${topPx + 14}px`;
    }
  }

  foldSlider.addEventListener('input', (e) => {
    const v = Number(e.target.value) / 100;
    state.foldT = v;
    setTargetFold(v, true);
    if (currentModel) currentModel.setFold(state.foldT, state.diyStep);
  });

  // Draggable PULL Paper Tag!
  let pullingTag = false;
  if (pullHandle) {
    pullHandle.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      pullingTag = true;
      pullHandle.classList.add('grabbing');
      pullHandle.setPointerCapture(e.pointerId);
    });
    pullHandle.addEventListener('pointermove', (e) => {
      if (!pullingTag) return;
      const rect = pullTrack.getBoundingClientRect();
      const handleH = pullHandle.offsetHeight || 42;
      const maxTravel = Math.max(20, rect.height - handleH - 8);
      const relY = e.clientY - rect.top - handleH / 2 - 4;
      const t = Math.max(0, Math.min(1, relY / maxTravel));
      state.foldT = t;
      setTargetFold(t, true);
      if (currentModel) currentModel.setFold(state.foldT, state.diyStep);
    });
    const endPull = (e) => {
      if (!pullingTag) return;
      pullingTag = false;
      pullHandle.classList.remove('grabbing');
      try { pullHandle.releasePointerCapture(e.pointerId); } catch (_) {}
      // Magnetic snap at very ends (0% or 100%)
      if (state.targetFoldT > 0.93) setTargetFold(1, true);
      else if (state.targetFoldT < 0.06) setTargetFold(0, true);
    };
    pullHandle.addEventListener('pointerup', endPull);
    pullHandle.addEventListener('pointercancel', endPull);
  }

  playBtn.addEventListener('click', () => {
    state.autoPlay = !state.autoPlay;
    if (state.autoPlay) {
      state.diyStep = null;
      renderDIYSteps();
      if (state.targetFoldT >= 0.98) state.autoDir = -1;
      else if (state.targetFoldT <= 0.02) state.autoDir = 1;
      playBtn.classList.add('active');
      playBtn.innerHTML = '⏸ 멈추기';
    } else {
      playBtn.classList.remove('active');
      playBtn.innerHTML = '▶ 자동 당기기';
    }
  });

  document.getElementById('btn-flat').addEventListener('click', () => setTargetFold(0, true));
  document.getElementById('btn-half').addEventListener('click', () => setTargetFold(0.5, true));
  document.getElementById('btn-solid').addEventListener('click', () => setTargetFold(1, true));

  // Camera Preset & Toggle Buttons
  document.querySelectorAll('[data-cam]').forEach(btn => {
    btn.addEventListener('click', () => setCameraPreset(btn.dataset.cam));
  });

  document.getElementById('toggle-xray').addEventListener('click', (e) => {
    state.xray = !state.xray;
    e.currentTarget.classList.toggle('active', state.xray);
    applyVisualOptions();
  });

  document.getElementById('toggle-strings').addEventListener('click', (e) => {
    state.showStrings = !state.showStrings;
    e.currentTarget.classList.toggle('active', state.showStrings);
    applyVisualOptions();
  });

  document.getElementById('toggle-numbers').addEventListener('click', (e) => {
    state.showNumbers = !state.showNumbers;
    e.currentTarget.classList.toggle('active', state.showNumbers);
    applyVisualOptions();
  });

  // -------------------------------------------------------------------------
  // Face Click Handler: Sticker Mode & Opposite-Face Quiz Mode
  // -------------------------------------------------------------------------
  function handleFaceClick(face) {
    if (state.quiz.active && state.quiz.type === 'opposite') {
      handleQuizFacePick(face);
      return;
    }
    if (state.quiz.active && state.quiz.type === 'choice') {
      showToast('퀴즈가 진행 중이에요! 오른쪽 보기에서 정답을 골라 보세요.');
      return;
    }

    if (state.activeTab === 'sticker') {
      if (currentModel && currentModel.isCylinder && !face.isBase) {
        showToast('원기둥은 위·아래 원형 밑면에 스티커를 붙일 수 있어요!');
        return;
      }
      face.state.sticker = state.eraserMode ? null : state.selectedSticker;
      face.redraw();
      renderPrintPreview();
      return;
    }

    // In default Anatomy mode, clicking a face gently announces what part it is!
    const partType = face.isBase ? '밑면' : '옆면';
    showToast(`선택한 면: ${partType} (${face.label || '곡면'}) — 스티커 탭에서 스티커를 붙이거나 퀴즈에 도전해 보세요!`);
  }

  // -------------------------------------------------------------------------
  // Elementary Achievement-Standard Quiz Engine (초 1~2 / 초 3~4 / 초 5~6 + 3D 마주보는 면)
  // -------------------------------------------------------------------------
  const quizBox = document.getElementById('quiz-box');

  function startChoiceQuiz(modeKey) {
    const bank = ELEMENTARY_QUIZ_BANKS[modeKey];
    if (!bank) return;
    state.quiz.active = true;
    state.quiz.mode = modeKey;
    state.quiz.type = 'choice';
    state.quiz.qIndex = 0;
    state.quiz.pickedChoice = -1;
    state.quiz.answered = false;
    state.quiz.finished = false;
    state.quiz.score = 0;
    state.quiz.total = bank.questions.length;
    loadChoiceQuestion(0);
  }

  function loadChoiceQuestion(idx) {
    const bank = ELEMENTARY_QUIZ_BANKS[state.quiz.mode];
    if (!bank || idx >= bank.questions.length) {
      state.quiz.finished = true;
      renderQuizUI();
      updateStageBanner();
      return;
    }
    const item = bank.questions[idx];
    state.quiz.qIndex = idx;
    state.quiz.pickedChoice = -1;
    state.quiz.answered = false;

    // Apply shape params if specified by question
    if (item.params && state.paramsByShape[item.shapeId]) {
      Object.assign(state.paramsByShape[item.shapeId], item.params);
    }

    state.anatomyHighlight = item.highlight || 'none';
    state.xray = false;
    document.getElementById('toggle-xray').classList.remove('active');

    loadShape(item.shapeId, true, true);
    state.foldT = item.startFold;
    state.targetFoldT = item.startFold;
    if (currentModel) {
      currentModel.setFold(item.startFold, null);
    }
    setCameraPreset(item.cam || 'iso');
    syncFoldUI();

    renderQuizUI();
    updateStageBanner();
  }

  function handleChoicePick(choiceIdx) {
    if (!state.quiz.active || state.quiz.type !== 'choice' || state.quiz.answered) return;
    const bank = ELEMENTARY_QUIZ_BANKS[state.quiz.mode];
    const item = bank.questions[state.quiz.qIndex];
    state.quiz.answered = true;
    state.quiz.pickedChoice = choiceIdx;
    const isCorrect = choiceIdx === item.answer;
    if (isCorrect) {
      state.quiz.score += 1;
      state.quiz.streak += 1;
    } else {
      state.quiz.streak = 0;
    }

    // Visually reveal the 3D solid by automatically pulling the string!
    if (item.revealCam) setCameraPreset(item.revealCam);
    if (item.revealFold !== undefined) {
      setTimeout(() => setTargetFold(item.revealFold, true), 200);
    }

    renderQuizUI(isCorrect);
    updateStageBanner();
  }

  function startOppositeQuiz() {
    if (!currentModel) return;
    const pairs = currentModel.metrics.oppositePairs || [];

    clearAllStickers(false);
    state.anatomyHighlight = 'none';
    state.quiz.mode = 'opposite';

    if (pairs.length === 0) {
      state.quiz.active = true;
      state.quiz.type = 'no-opposite';
      renderQuizUI();
      updateStageBanner();
      return;
    }

    const pair = pairs[Math.floor(Math.random() * pairs.length)];
    const flip = Math.random() < 0.5;
    const targetIdx = flip ? pair[0] : pair[1];
    const correctIdx = flip ? pair[1] : pair[0];

    state.quiz.active = true;
    state.quiz.type = 'opposite';
    state.quiz.targetFaceIndex = targetIdx;
    state.quiz.correctFaceIndex = correctIdx;
    state.quiz.answered = false;
    state.quiz.finished = false;

    setTargetFold(0, true);
    setCameraPreset('top');

    for (const f of currentModel.faces) {
      f.state.highlight = null;
      f.state.sticker = (f.faceIndex === targetIdx) ? '⭐' : null;
      if (f.faceIndex === targetIdx) f.state.highlight = 'quiz-target';
      f.redraw();
    }

    renderQuizUI();
    updateStageBanner();
  }

  function handleQuizFacePick(face) {
    if (!state.quiz.active || state.quiz.answered) return;
    if (face.faceIndex === state.quiz.targetFaceIndex) {
      showToast('⭐가 붙은 면 말고, 입체로 접었을 때 마주 보는 다른 면을 골라 보세요!');
      return;
    }

    state.quiz.answered = true;
    state.quiz.total += 1;
    const isCorrect = face.faceIndex === state.quiz.correctFaceIndex;

    if (isCorrect) {
      state.quiz.score += 1;
      state.quiz.streak += 1;
      face.state.sticker = '⭕';
      face.state.highlight = 'quiz-correct';
      face.redraw();
    } else {
      state.quiz.streak = 0;
      face.state.sticker = '❌';
      face.state.highlight = 'quiz-wrong';
      face.redraw();

      const rightFace = currentModel.faces.find(f => f.faceIndex === state.quiz.correctFaceIndex);
      if (rightFace) {
        rightFace.state.sticker = '🎯';
        rightFace.state.highlight = 'quiz-correct';
        rightFace.redraw();
      }
    }

    setCameraPreset('iso');
    state.xray = true;
    document.getElementById('toggle-xray').classList.add('active');
    for (const f of currentModel.faces) f.material.opacity = 0.56;
    setTimeout(() => {
      setTargetFold(1, true);
    }, 280);

    renderQuizUI(isCorrect);
    updateStageBanner();
  }

  function stopQuiz() {
    state.quiz.active = false;
    state.quiz.answered = false;
    state.quiz.finished = false;
    state.anatomyHighlight = 'none';
    if (currentModel) {
      for (const f of currentModel.faces) {
        f.state.highlight = null;
        f.state.sticker = null;
        f.redraw();
      }
    }
    applyVisualOptions();
    renderQuizUI();
    updateStageBanner();
  }

  function renderQuizModeTabs() {
    const modes = [
      { id: 'g12', label: '🌱 초 1~2' },
      { id: 'g34', label: '🌿 초 3~4' },
      { id: 'g56', label: '🌳 초 5~6' },
      { id: 'opposite', label: '🎯 마주보는 면' }
    ];
    return `<div class="quiz-mode-tabs">${modes.map(m =>
      `<button class="qmode-btn ${state.quiz.mode === m.id ? 'active' : ''}" data-qmode="${m.id}">${m.label}</button>`
    ).join('')}</div>`;
  }

  function bindQuizModeTabs() {
    quizBox.querySelectorAll('[data-qmode]').forEach(btn => {
      btn.addEventListener('click', () => {
        const m = btn.dataset.qmode;
        state.quiz.mode = m;
        state.quiz.active = false;
        state.quiz.score = 0;
        state.quiz.total = 0;
        state.quiz.streak = 0;
        if (m === 'opposite') {
          startOppositeQuiz();
        } else {
          startChoiceQuiz(m);
        }
      });
    });
  }

  function renderQuizUI(lastCorrect) {
    if (!quizBox) return;
    const q = state.quiz;
    const tabsHtml = renderQuizModeTabs();

    // Idle launcher screen
    if (!q.active) {
      const bank = ELEMENTARY_QUIZ_BANKS[q.mode] || ELEMENTARY_QUIZ_BANKS.g56;
      quizBox.innerHTML = `
        <div class="quiz-intro">
          <div class="quiz-badge">🏆 2022 개정 초등 성취기준 퀴즈</div>
          ${tabsHtml}
          <h4>${bank.title}</h4>
          <p>${bank.subtitle}</p>
          <p class="quiz-sub">문제를 풀면 3D 전개도의 끈이 자동으로 당겨지며 정답을 눈으로 바로 확인할 수 있어요!</p>
          <button class="btn-primary full" id="btn-start-quiz">퀴즈 시작하기 ▶</button>
        </div>`;
      bindQuizModeTabs();
      document.getElementById('btn-start-quiz').addEventListener('click', () => {
        if (q.mode === 'opposite') startOppositeQuiz();
        else startChoiceQuiz(q.mode);
      });
      return;
    }

    // Multiple-choice Elementary Quiz Completed Screen
    if (q.type === 'choice' && q.finished) {
      const bank = ELEMENTARY_QUIZ_BANKS[q.mode];
      const stars = '⭐'.repeat(q.score) + '☆'.repeat(Math.max(0, q.total - q.score));
      const praise = q.score === q.total
        ? '완벽해요! 초등 도형 박사님 등극! 🎉'
        : q.score >= Math.ceil(q.total * 0.6)
          ? '아주 잘했어요! 3D 전개도를 돌려보며 한 번 더 도전해 볼까요?'
          : '괜찮아요! 끈을 직접 당겨 보며 다시 도전해 봐요!';
      const nextMode = q.mode === 'g12' ? 'g34' : q.mode === 'g34' ? 'g56' : 'opposite';
      const nextLabel = q.mode === 'g12' ? '🌿 초 3~4 퀴즈 도전 →'
        : q.mode === 'g34' ? '🌳 초 5~6 퀴즈 도전 →' : '🎯 3D 마주보는 면 도전 →';

      quizBox.innerHTML = `
        <div class="quiz-card finish">
          ${tabsHtml}
          <div class="finish-stars">${stars}</div>
          <h4>${bank.title} 완료!</h4>
          <div class="finish-score">${q.total}문제 중 <strong>${q.score}문제</strong> 정답!</div>
          <p>${praise}</p>
          <div class="quiz-actions">
            <button class="btn-ghost" id="btn-quiz-retry">다시 풀기</button>
            <button class="btn-primary" id="btn-quiz-levelup">${nextLabel}</button>
          </div>
        </div>`;
      bindQuizModeTabs();
      document.getElementById('btn-quiz-retry').addEventListener('click', () => startChoiceQuiz(q.mode));
      document.getElementById('btn-quiz-levelup').addEventListener('click', () => {
        if (nextMode === 'opposite') startOppositeQuiz();
        else startChoiceQuiz(nextMode);
      });
      return;
    }

    // Active Multiple-Choice Elementary Question
    if (q.type === 'choice') {
      const bank = ELEMENTARY_QUIZ_BANKS[q.mode];
      const item = bank.questions[q.qIndex];
      const std = STANDARDS[item.stdKey];
      const progressPct = Math.round(((q.qIndex + (q.answered ? 1 : 0)) / q.total) * 100);

      const choicesHtml = item.choices.map((ch, idx) => {
        let cls = 'choice-btn';
        if (q.answered) {
          if (idx === item.answer) cls += ' correct';
          else if (idx === q.pickedChoice) cls += ' wrong';
        }
        return `<button class="${cls}" data-choice="${idx}" ${q.answered ? 'disabled' : ''}>
          <span class="choice-num">${idx + 1}</span>
          <span>${ch}</span>
        </button>`;
      }).join('');

      let feedbackHtml = '';
      if (q.answered) {
        feedbackHtml = lastCorrect
          ? `<div class="quiz-feedback ok">🎉 정답이에요! ${item.explain}</div>`
          : `<div class="quiz-feedback wrong">아쉬워요! 정답은 <strong>${item.answer + 1}번</strong>이에요. ${item.explain}</div>`;
      }

      quizBox.innerHTML = `
        <div class="quiz-card active">
          ${tabsHtml}
          <div class="quiz-progress-row">
            <span>문제 <strong>${q.qIndex + 1}</strong> / ${q.total}</span>
            <span>맞힌 개수 <strong>${q.score}⭐</strong></span>
          </div>
          <div class="quiz-progress-bar"><div class="quiz-progress-fill" style="width:${progressPct}%"></div></div>

          ${std ? `<div class="quiz-std-tag"><span class="std-code">${std.code}</span> <span class="grade-pill ${std.gradeClass}">${std.grade}</span></div>` : ''}
          <div class="quiz-question-text">${item.question}</div>

          <div class="choice-list">${choicesHtml}</div>
          ${feedbackHtml}

          <div class="quiz-actions">
            ${q.answered
              ? `<button class="btn-primary" id="btn-choice-next">${q.qIndex + 1 < q.total ? '다음 문제 →' : '결과 보기 🏆'}</button>`
              : `<button class="btn-ghost" id="btn-choice-hint">끈 살짝 당겨보기</button>`}
            <button class="btn-ghost" id="btn-quiz-stop">그만하기</button>
          </div>
        </div>`;

      bindQuizModeTabs();
      quizBox.querySelectorAll('[data-choice]').forEach(btn => {
        btn.addEventListener('click', () => handleChoicePick(Number(btn.dataset.choice)));
      });
      const nextBtn = document.getElementById('btn-choice-next');
      if (nextBtn) nextBtn.addEventListener('click', () => loadChoiceQuestion(q.qIndex + 1));
      const hintBtn = document.getElementById('btn-choice-hint');
      if (hintBtn) hintBtn.addEventListener('click', () => {
        setTargetFold(state.targetFoldT > 0.35 ? 0 : 0.45, true);
      });
      document.getElementById('btn-quiz-stop').addEventListener('click', stopQuiz);
      return;
    }

    // 3D Opposite-Face Quiz: No-opposite shape fallback
    if (q.type === 'no-opposite') {
      quizBox.innerHTML = `
        <div class="quiz-card">
          ${tabsHtml}
          <h4>💡 이 도형은 마주 보는 면이 없어요!</h4>
          <p>삼각뿔이나 홀수 각뿔은 모든 면이 서로 맞닿아 있어서 평행하게 마주 보는 면이 없어요.</p>
          <div class="quiz-actions">
            <button class="btn-primary" id="btn-quiz-cube">계단형 정육면체로 도전</button>
            <button class="btn-ghost" id="btn-quiz-exit">닫기</button>
          </div>
        </div>`;
      bindQuizModeTabs();
      document.getElementById('btn-quiz-cube').addEventListener('click', () => {
        loadShape('cube_stair', false, true);
        startOppositeQuiz();
      });
      document.getElementById('btn-quiz-exit').addEventListener('click', stopQuiz);
      return;
    }

    // 3D Opposite-Face Active Quiz ([6수03-03], [6수03-04], [6수03-06])
    let statusHtml = `<p class="quiz-prompt">위에서 본 평면 전개도에서 <strong>⭐ 면과 마주 보게 될 면</strong>을 3D 화면에서 직접 클릭하세요!</p>`;
    if (q.answered) {
      statusHtml = lastCorrect
        ? `<div class="quiz-feedback ok">🎉 정답이에요! 끈을 당겨 반투명 입체로 확인해 보세요 — ⭐와 ⭕가 정확히 마주 보고 있어요!</div>`
        : `<div class="quiz-feedback wrong">아쉬워요! 🎯 표시된 면이 ⭐와 마주 보는 면이에요. 끈이 당겨져 접히는 모습을 돌려보며 확인해 보세요!</div>`;
    }

    quizBox.innerHTML = `
      <div class="quiz-card active">
        ${tabsHtml}
        <div class="quiz-std-tag"><span class="std-code">[6수03-03] · [6수03-04]</span> <span class="grade-pill g56">초 5~6</span></div>
        <div class="quiz-stats">
          <span>정답 <strong>${q.score}</strong> / ${q.total}</span>
          <span>연속 <strong>${q.streak}🔥</strong></span>
        </div>
        ${statusHtml}
        <div class="quiz-actions">
          ${q.answered ? `<button class="btn-primary" id="btn-quiz-next">다음 문제 →</button>` : `<button class="btn-ghost" id="btn-quiz-peek">잠깐 접어보기</button>`}
          <button class="btn-ghost" id="btn-quiz-stop">퀴즈 종료</button>
        </div>
      </div>`;

    bindQuizModeTabs();
    const nextBtn = document.getElementById('btn-quiz-next');
    if (nextBtn) nextBtn.addEventListener('click', startOppositeQuiz);
    const peekBtn = document.getElementById('btn-quiz-peek');
    if (peekBtn) peekBtn.addEventListener('click', () => {
      setTargetFold(state.targetFoldT > 0.3 ? 0 : 0.45, true);
    });
    document.getElementById('btn-quiz-stop').addEventListener('click', stopQuiz);
  }

  function clearAllStickers(redrawPrint = true) {
    if (!currentModel) return;
    for (const f of currentModel.faces) {
      f.state.sticker = null;
      f.redraw();
    }
    if (redrawPrint) renderPrintPreview();
  }

  // -------------------------------------------------------------------------
  // UI Rendering Functions
  // -------------------------------------------------------------------------
  function renderShapeList() {
    const container = document.getElementById('shape-list');
    container.innerHTML = CATALOG.map(s => {
      const active = s.id === state.shapeId ? 'active' : '';
      const stdChips = (s.standards && s.standards.primary)
        ? `<div class="shape-std-chips">${s.standards.primary.map(k => `<span class="shape-std-chip">[${k}]</span>`).join('')}</div>`
        : '';
      return `
        <button class="shape-card ${active}" data-shape="${s.id}">
          <span class="shape-swatch" style="background:${s.color};border-color:${s.accent}"></span>
          <div class="shape-meta">
            <div class="shape-name">${s.name}</div>
            <div class="shape-sub">${s.videoTag}</div>
            ${stdChips}
          </div>
        </button>`;
    }).join('');

    container.querySelectorAll('.shape-card').forEach(btn => {
      btn.addEventListener('click', () => loadShape(btn.dataset.shape));
    });
  }

  function renderParamControls() {
    const container = document.getElementById('param-controls');
    const cfg = CATALOG.find(s => s.id === state.shapeId);
    const curParams = state.paramsByShape[state.shapeId];

    if (!cfg || !cfg.params) {
      container.innerHTML = '';
      return;
    }

    let html = `<div class="section-label">모양·치수 실험 조절</div>`;
    for (const [key, def] of Object.entries(cfg.params)) {
      const val = curParams[key];
      if (def.type === 'select') {
        const opts = def.options.map(o =>
          `<option value="${o.value}" ${o.value === val ? 'selected' : ''}>${o.label}</option>`
        ).join('');
        html += `
          <div class="param-row">
            <label>${def.label}</label>
            <select data-param="${key}">${opts}</select>
          </div>`;
      } else {
        html += `
          <div class="param-row">
            <div class="param-head">
              <label>${def.label}</label>
              <span class="param-val" id="pval-${key}">${val}${def.unit || ''}</span>
            </div>
            <input type="range" data-param="${key}" min="${def.min}" max="${def.max}" step="${def.step}" value="${val}">
          </div>`;
      }
    }
    container.innerHTML = html;

    container.querySelectorAll('input[type="range"]').forEach(inp => {
      inp.addEventListener('input', (e) => {
        const k = e.target.dataset.param;
        const v = Number(e.target.value);
        state.paramsByShape[state.shapeId][k] = v;
        const valEl = document.getElementById(`pval-${k}`);
        if (valEl) valEl.textContent = `${v}${cfg.params[k].unit || ''}`;
        loadShape(state.shapeId, true);
      });
    });

    container.querySelectorAll('select').forEach(sel => {
      sel.addEventListener('change', (e) => {
        const k = e.target.dataset.param;
        state.paramsByShape[state.shapeId][k] = e.target.value;
        loadShape(state.shapeId, true);
      });
    });
  }

  function renderAnatomyPanel() {
    if (!currentModel) return;
    const cfg = currentModel.config;
    const m = currentModel.metrics;

    document.getElementById('anatomy-title').textContent = cfg.name;
    document.getElementById('anatomy-badge').textContent = cfg.badge;
    document.getElementById('anatomy-summary').textContent = cfg.summary;
    document.getElementById('anatomy-tip').textContent = cfg.tip;

    document.getElementById('metric-F').textContent = m.F;
    document.getElementById('metric-E').textContent = m.E;
    document.getElementById('metric-V').textContent = m.V;
    document.getElementById('metric-rule').textContent = m.ruleText;

    document.getElementById('metric-base').textContent = `${m.baseCount}개 (${m.baseShape})`;
    document.getElementById('metric-lateral').textContent = `${m.lateralCount}개 (${m.lateralShape})`;
    document.getElementById('metric-detailA-label').textContent = m.detailA.label;
    document.getElementById('metric-detailA-val').textContent = m.detailA.value;
    document.getElementById('metric-detailB-label').textContent = m.detailB.label;
    document.getElementById('metric-detailB-val').textContent = m.detailB.value;
    document.getElementById('metric-formula').textContent = m.extraFormula;

    document.querySelectorAll('[data-highlight]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.highlight === state.anatomyHighlight);
    });

    renderShapeStandards(cfg);
  }

  function renderStandardItemHTML(stdKey, roleLabel, isPrimary, shapesForBtn) {
    const std = STANDARDS[stdKey];
    if (!std) return '';
    const noteHtml = std.note ? `<div class="std-note"><strong>해설:</strong> ${std.note}</div>` : '';
    const shapesHtml = shapesForBtn && shapesForBtn.length
      ? `<div class="modal-std-shapes">${shapesForBtn.map(s =>
          `<button class="jump-shape-btn" data-jump-shape="${s.id}"><span class="jump-dot" style="background:${s.color}"></span>${s.name} 체험 →</button>`
        ).join('')}</div>`
      : '';
    return `
      <div class="std-item ${isPrimary ? 'primary' : ''}">
        <div class="std-item-head">
          <span class="std-code">${std.code}</span>
          <span class="grade-pill ${std.gradeClass}">${std.grade} · ${std.domain}</span>
          ${roleLabel ? `<span class="std-role ${isPrimary ? '' : 'rel'}">${roleLabel}</span>` : ''}
        </div>
        <div class="std-text">${std.text}</div>
        ${noteHtml}
        ${shapesHtml}
      </div>`;
  }

  function renderShapeStandards(cfg) {
    const el = document.getElementById('shape-standards-list');
    if (!el || !cfg || !cfg.standards) return;
    const primary = cfg.standards.primary || [];
    const related = cfg.standards.related || [];
    let html = '';
    if (primary.length) {
      html += `<div class="std-group-title">핵심 성취기준</div>`;
      html += primary.map(k => renderStandardItemHTML(k, '핵심', true)).join('');
    }
    if (related.length) {
      html += `<div class="std-group-title">연계·심화 성취기준</div>`;
      html += related.map(k => renderStandardItemHTML(k, '연계', false)).join('');
    }
    el.innerHTML = html;
  }

  // Curriculum Standards Overview Modal
  const stdModal = document.getElementById('standards-modal');
  const stdModalBody = document.getElementById('standards-modal-body');
  let activeGradeFilter = 'all';

  function openStandardsModal() {
    if (!stdModal) return;
    renderStandardsModal();
    stdModal.hidden = false;
  }

  function closeStandardsModal() {
    if (stdModal) stdModal.hidden = true;
  }

  function renderStandardsModal() {
    if (!stdModalBody) return;
    const keys = Object.keys(STANDARDS).filter(k => {
      if (activeGradeFilter === 'all') return true;
      return STANDARDS[k].grade === activeGradeFilter;
    });

    stdModalBody.innerHTML = keys.map(k => {
      const matchedShapes = CATALOG.filter(s =>
        s.standards && (s.standards.primary.includes(k) || s.standards.related.includes(k))
      );
      const isPrimaryAny = CATALOG.some(s => s.standards && s.standards.primary.includes(k));
      return renderStandardItemHTML(k, isPrimaryAny ? '핵심' : '연계·심화', isPrimaryAny, matchedShapes);
    }).join('');

    stdModalBody.querySelectorAll('[data-jump-shape]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sid = btn.dataset.jumpShape;
        closeStandardsModal();
        loadShape(sid);
        const anatTab = document.querySelector('.lab-tab[data-tab="anatomy"]');
        if (anatTab) anatTab.click();
      });
    });
  }

  document.getElementById('btn-open-standards').addEventListener('click', openStandardsModal);
  document.getElementById('btn-all-standards').addEventListener('click', openStandardsModal);
  document.getElementById('btn-close-standards').addEventListener('click', closeStandardsModal);
  stdModal.addEventListener('click', (e) => {
    if (e.target === stdModal) closeStandardsModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && stdModal && !stdModal.hidden) closeStandardsModal();
  });
  document.querySelectorAll('#std-grade-filters .filter-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      activeGradeFilter = btn.dataset.grade;
      document.querySelectorAll('#std-grade-filters .filter-chip').forEach(b =>
        b.classList.toggle('active', b.dataset.grade === activeGradeFilter)
      );
      renderStandardsModal();
    });
  });

  function renderStickerPalette() {
    const pal = document.getElementById('sticker-palette');
    pal.innerHTML = STICKERS.map(st => `
      <button class="sticker-btn ${!state.eraserMode && state.selectedSticker === st ? 'active' : ''}" data-sticker="${st}">${st}</button>
    `).join('') + `
      <button class="sticker-btn eraser ${state.eraserMode ? 'active' : ''}" data-eraser="1" title="스티커 지우기">🧹</button>
    `;

    pal.querySelectorAll('[data-sticker]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.eraserMode = false;
        state.selectedSticker = btn.dataset.sticker;
        if (state.quiz.active) stopQuiz();
        renderStickerPalette();
        updateStageBanner();
      });
    });

    pal.querySelector('[data-eraser]').addEventListener('click', () => {
      state.eraserMode = !state.eraserMode;
      if (state.quiz.active) stopQuiz();
      renderStickerPalette();
      updateStageBanner();
    });
  }

  function renderDIYSteps() {
    const list = document.getElementById('diy-step-list');
    list.innerHTML = DIY_STEPS.map(s => `
      <button class="diy-step-card ${state.diyStep === s.step ? 'active' : ''}" data-step="${s.step}">
        <div class="diy-step-head">
          <span class="diy-num">STEP ${s.step}</span>
          <span class="diy-time">${s.time}</span>
        </div>
        <div class="diy-step-title">${s.title}</div>
        <div class="diy-step-desc">${s.desc}</div>
      </button>
    `).join('');

    list.querySelectorAll('.diy-step-card').forEach(btn => {
      btn.addEventListener('click', () => {
        const stepNum = Number(btn.dataset.step);
        activateDIYStep(stepNum);
      });
    });
  }

  function activateDIYStep(stepNum) {
    const info = DIY_STEPS.find(s => s.step === stepNum);
    if (!info) return;

    // Ensure green 6-sided hexagonal pyramid is active!
    state.paramsByShape.hex_pyramid.sides = 6;
    if (state.shapeId !== 'hex_pyramid') {
      loadShape('hex_pyramid', true);
    } else {
      loadShape('hex_pyramid', true);
    }

    state.diyStep = stepNum;
    state.showStrings = true;
    document.getElementById('toggle-strings').classList.add('active');
    applyVisualOptions();

    state.autoPlay = false;
    playBtn.classList.remove('active');
    playBtn.innerHTML = '▶ 자동 당기기';
    state.targetFoldT = info.fold;

    camCtrl.targetTheta = info.cam.theta;
    camCtrl.targetPhi = info.cam.phi;
    camCtrl.targetRadius = info.cam.radius;

    renderDIYSteps();
    syncFoldUI();
    updateStageBanner();
  }

  function renderPrintPreview() {
    if (!currentModel) return;
    const previewEl = document.getElementById('print-svg-preview');
    if (!previewEl) return;
    const svg = buildNetSVG(currentModel, state.foldT, state.diyStep, {
      colorFill: state.printColorFill
    });
    previewEl.innerHTML = svg;
  }

  function updateStageBanner() {
    const banner = document.getElementById('stage-banner');
    if (!banner) return;
    if (state.quiz.active && state.quiz.type === 'choice' && !state.quiz.finished) {
      const bank = ELEMENTARY_QUIZ_BANKS[state.quiz.mode];
      banner.textContent = state.quiz.answered
        ? '🔍 3D 입체도형을 돌려보며 정답을 눈으로 직접 확인해 보세요!'
        : `📝 ${bank.title} (${state.quiz.qIndex + 1}/${state.quiz.total}) — 3D 화면을 관찰하고 오른쪽에서 정답을 골라 보세요!`;
      banner.className = 'stage-banner quiz';
    } else if (state.quiz.active && state.quiz.type === 'opposite') {
      banner.textContent = state.quiz.answered
        ? '🔍 반투명 입체를 360° 돌려보며 ⭐ 면과 마주 보는 면을 확인하세요!'
        : '🎯 퀴즈 진행 중: 평면 전개도에서 ⭐와 마주 보게 될 면을 클릭하세요!';
      banner.className = 'stage-banner quiz';
    } else if (state.diyStep !== null) {
      const s = DIY_STEPS[state.diyStep - 1];
      banner.textContent = `🧵 육각뿔 DIY STEP ${s.step} (${s.time}) — ${s.title}`;
      banner.className = 'stage-banner diy';
    } else if (state.activeTab === 'sticker') {
      banner.textContent = state.eraserMode
        ? '🧹 지우개 모드: 도형의 면을 클릭하면 스티커가 지워집니다.'
        : `✨ 스티커 모드 (${state.selectedSticker}): 도형의 원하는 면을 클릭해 붙인 뒤 끈을 당겨 보세요!`;
      banner.className = 'stage-banner sticker';
    } else {
      banner.textContent = '💡 오른쪽 PULL 손잡이나 하단 슬라이더를 당겨 평면 전개도가 입체로 변하는 순간을 관찰해 보세요!';
      banner.className = 'stage-banner';
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  }

  // -------------------------------------------------------------------------
  // Tab Switching & Panel Controls
  // -------------------------------------------------------------------------
  document.querySelectorAll('.lab-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      state.activeTab = tab;
      document.querySelectorAll('.lab-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
      document.querySelectorAll('.tab-pane').forEach(p => p.classList.toggle('active', p.id === `pane-${tab}`));
      if (tab === 'print') renderPrintPreview();
      if (tab !== 'diy' && state.diyStep !== null) {
        state.diyStep = null;
        renderDIYSteps();
      }
      updateStageBanner();
    });
  });

  document.querySelectorAll('[data-highlight]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.anatomyHighlight = btn.dataset.highlight;
      applyVisualOptions();
      renderAnatomyPanel();
    });
  });

  document.getElementById('btn-clear-stickers').addEventListener('click', () => {
    clearAllStickers(true);
    showToast('모든 스티커를 지웠어요.');
  });

  document.getElementById('btn-diy-prev').addEventListener('click', () => {
    const next = state.diyStep ? Math.max(1, state.diyStep - 1) : 1;
    activateDIYStep(next);
  });

  document.getElementById('btn-diy-next').addEventListener('click', () => {
    const next = state.diyStep ? Math.min(6, state.diyStep + 1) : 1;
    activateDIYStep(next);
  });

  document.getElementById('chk-print-color').addEventListener('change', (e) => {
    state.printColorFill = e.target.checked;
    renderPrintPreview();
  });

  document.getElementById('btn-print-net').addEventListener('click', () => {
    if (!currentModel) return;
    const svg = buildNetSVG(currentModel, state.foldT, state.diyStep, { colorFill: state.printColorFill });
    printSVG(svg, currentModel.config.name);
  });

  document.getElementById('btn-download-svg').addEventListener('click', () => {
    if (!currentModel) return;
    const svg = buildNetSVG(currentModel, state.foldT, state.diyStep, { colorFill: state.printColorFill });
    downloadSVG(svg, `전개도_${currentModel.config.id}.svg`);
    showToast('SVG 전개도 도안을 저장했어요!');
  });

  document.getElementById('btn-open-print-tab').addEventListener('click', () => {
    const printTabBtn = document.querySelector('.lab-tab[data-tab="print"]');
    if (printTabBtn) printTabBtn.click();
  });

  // -------------------------------------------------------------------------
  // Resize & Main 60fps Loop
  // -------------------------------------------------------------------------
  function handleResize() {
    const w = viewportEl.clientWidth || 800;
    const h = viewportEl.clientHeight || 560;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    syncFoldUI();
  }
  window.addEventListener('resize', handleResize);

  let lastTime = performance.now();
  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (state.autoPlay) {
      state.targetFoldT += state.autoDir * state.autoSpeed * dt;
      if (state.targetFoldT >= 1) {
        state.targetFoldT = 1;
        state.autoDir = -1;
      } else if (state.targetFoldT <= 0) {
        state.targetFoldT = 0;
        state.autoDir = 1;
      }
      syncFoldUI();
    }

    // Smooth elastic interpolation toward targetFoldT
    const diff = state.targetFoldT - state.foldT;
    if (Math.abs(diff) > 0.0005) {
      state.foldT += diff * Math.min(1, dt * 11);
      if (Math.abs(state.targetFoldT - state.foldT) <= 0.0008) {
        state.foldT = state.targetFoldT;
      }
      if (currentModel) {
        currentModel.setFold(state.foldT, state.diyStep);
      }
    }

    updateCamera();
    renderer.render(scene, camera);
  }

  // Boot!
  renderStickerPalette();
  renderDIYSteps();
  renderQuizUI();
  loadShape('hex_pyramid');
  handleResize();
  requestAnimationFrame(animate);
})();
