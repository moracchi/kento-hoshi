/* =========================================================
   けんと星 - 🏠 けんちゃん家（3Dマイルーム）モジュール
   ・🎨 おえかきボード（描いた絵が3Dイーゼル＆壁の額縁にリアルタイム反映＆保存！）
   ・📺 リアルタイム動画3Dテレビ（全5チャンネル＋実際のスター/コイン連動ニュース）
   ・🛏️ ベッド（ひとやすみで時間帯チェンジ＆元気ブースト＋ぽよん跳ねマットレス！）
   ・🎹 弾けるミニピアノ（鍵盤演奏＋自動演奏3曲）
   ・🏆 メダルガチャ3Dフィギュアかざり棚
   ・🧸 おもちゃ箱（既存おかたづけゲーム）／👗 クローゼット／🍰 おやつテーブル
   ・🎨 部屋カラー4テーマ切替＆☀️ひる/🌇ゆう/🌙よる 窓＆ナイトランプ連動
   ========================================================= */

(function (global) {
  'use strict';

  const FLOOR_Y = 0;
  const ROOM_HW = 5.9;
  const ROOM_HD = 4.9;
  const ROOM_H = 3.5;
  const START_POS = { x: 0, z: 2.35, dirX: 0, dirZ: -1 };
  const ART_KEY = 'kento-hoshi-house-art-v1';
  const THEME_KEY = 'kento-hoshi-house-theme-v1';
  const FONT = '"M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", sans-serif';

  const ROOM_THEMES = [
    { name: '☀️ ナチュラルクリーム', wall: 0xfff8e7, wain: 0xa5d8ff, floor: '#d9ad73', rug: 0xffd43b, rugRing: 0xff8787 },
    { name: '💙 そらいろマイルーム', wall: 0xe7f5ff, wain: 0x74c0fc, floor: '#cfa676', rug: 0x74c0fc, rugRing: 0xffe066 },
    { name: '🌸 さくらポップルーム', wall: 0xfff0f6, wain: 0xffb3c7, floor: '#e2bc8a', rug: 0xffa8c5, rugRing: 0xffe066 },
    { name: '🌌 ほしぞらルーム',     wall: 0x1e2948, wain: 0x3b5bdb, floor: '#5c4b3c', rug: 0x5c7cfa, rugRing: 0xffd43b }
  ];

  const TV_CHANNELS = [
    { id: 'news',   name: '📺 1ch：けんと星ニュース' },
    { id: 'train',  name: '🚃 2ch：そうぶせんライブ' },
    { id: 'math',   name: '🧮 3ch：さんすうクイズTV' },
    { id: 'space',  name: '🚀 4ch：うちゅうアニメ' },
    { id: 'off',    name: '💤 テレビ電源OFF' }
  ];

  const TIME_PRESETS = {
    day: {
      bg: 0xf7efe0, fog: 0xf7efe0, fogDensity: 0.004,
      hemiSky: 0xffffff, hemiGround: 0xd4b996, hemiInt: 0.92,
      sunCol: 0xfff6e0, sunInt: 0.58,
      lampInt: 0.25, ceilInt: 0.2
    },
    evening: {
      bg: 0xe29d73, fog: 0xe29d73, fogDensity: 0.005,
      hemiSky: 0xffcfa3, hemiGround: 0x875447, hemiInt: 0.82,
      sunCol: 0xff922b, sunInt: 0.65,
      lampInt: 0.85, ceilInt: 0.45
    },
    night: {
      bg: 0x151e38, fog: 0x151e38, fogDensity: 0.006,
      hemiSky: 0x748ffc, hemiGround: 0x222c4a, hemiInt: 0.56,
      sunCol: 0xa5d8ff, sunInt: 0.22,
      lampInt: 1.55, ceilInt: 0.72
    }
  };

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function lerp(a, b, k) { return a + (b - a) * k; }

  function makeCanvasTex(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function playNote(freq, dur, type, vol, delay) {
    if (typeof KenAudio === 'undefined' || KenAudio.muted) return;
    if (!KenAudio.ctx) KenAudio.unlock();
    const ac = KenAudio.ctx;
    if (!ac) return;
    try {
      const t = ac.currentTime + (delay || 0);
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = type || 'triangle';
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol || 0.14, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.35));
      o.connect(g); g.connect(ac.destination);
      o.start(t); o.stop(t + (dur || 0.35) + 0.04);
    } catch (_) {}
  }

  function buildHouseInterior(scene, callbacks) {
    const cb = callbacks || {};
    const group = new THREE.Group();
    group.visible = false;
    scene.add(group);

    let currentTimeMode = 'day';
    let themeIdx = 0;
    try {
      const savedT = Number(localStorage.getItem(THEME_KEY));
      if (!isNaN(savedT) && savedT >= 0 && savedT < ROOM_THEMES.length) themeIdx = savedT;
    } catch (_) {}

    /* ---------- 照明 ---------- */
    const hemi = new THREE.HemisphereLight(0xffffff, 0xd4b996, 0.92);
    const sun = new THREE.DirectionalLight(0xfff6e0, 0.58);
    sun.position.set(7, 9, 4);
    const ceilLight = new THREE.PointLight(0xfff4d6, 0.25, 16);
    ceilLight.position.set(0, ROOM_H - 0.35, -0.5);
    const bedsideLamp = new THREE.PointLight(0xffd27d, 0.35, 11);
    bedsideLamp.position.set(5.1, 1.35, -4.1);
    const tvGlow = new THREE.PointLight(0x74c0fc, 0.25, 6);
    tvGlow.position.set(0, 1.5, -3.7);
    group.add(hemi, sun, ceilLight, bedsideLamp, tvGlow);

    /* ---------- 壁紙・床・ラグ（テーマ切替対応） ---------- */
    const wallMat = new THREE.MeshStandardMaterial({ color: ROOM_THEMES[themeIdx].wall, roughness: 0.85 });
    const wainMat = new THREE.MeshStandardMaterial({ color: ROOM_THEMES[themeIdx].wain, roughness: 0.78 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0xb07d4f, roughness: 0.65 });
    const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x7c5332, roughness: 0.65 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 });
    const rugMat = new THREE.MeshStandardMaterial({ color: ROOM_THEMES[themeIdx].rug, roughness: 0.92 });
    const rugRingMat = new THREE.MeshStandardMaterial({ color: ROOM_THEMES[themeIdx].rugRing, roughness: 0.9 });

    const floorCanvas = document.createElement('canvas');
    floorCanvas.width = 256; floorCanvas.height = 256;
    const floorTex = new THREE.CanvasTexture(floorCanvas);
    floorTex.encoding = THREE.sRGBEncoding;
    floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
    floorTex.repeat.set(6, 5);

    function drawFloor(baseHex) {
      const g = floorCanvas.getContext('2d');
      g.fillStyle = baseHex;
      g.fillRect(0, 0, 256, 256);
      g.fillStyle = 'rgba(255,255,255,0.08)';
      for (let i = 0; i < 4; i++) if (i % 2 === 0) g.fillRect(i * 64, 0, 62, 256);
      g.fillStyle = 'rgba(80,45,15,0.22)';
      for (let i = 0; i <= 4; i++) g.fillRect(i * 64 - 1, 0, 2, 256);
      for (let i = 0; i < 4; i++) g.fillRect(i * 64, (i % 2) * 128 + 50, 64, 2);
      floorTex.needsUpdate = true;
    }
    drawFloor(ROOM_THEMES[themeIdx].floor);

    const floorMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(ROOM_HW * 2, ROOM_HD * 2),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.75 })
    );
    floorMesh.rotation.x = -Math.PI / 2;
    group.add(floorMesh);

    const ceilMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(ROOM_HW * 2, ROOM_HD * 2),
      new THREE.MeshStandardMaterial({ color: 0xfffdf8, roughness: 0.9 })
    );
    ceilMesh.rotation.x = Math.PI / 2;
    ceilMesh.position.y = ROOM_H;
    group.add(ceilMesh);

    // シーリングライト（星モチーフ）
    const ceilFixture = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.75, 0.14, 20),
      new THREE.MeshStandardMaterial({ color: 0xfff9db, emissive: 0xffe066, emissiveIntensity: 0.7 })
    );
    ceilFixture.position.set(0, ROOM_H - 0.08, -0.5);
    group.add(ceilFixture);

    // 4面の壁＋腰板
    function addWall(x, z, w, d) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, ROOM_H, d), wallMat);
      m.position.set(x, ROOM_H / 2, z);
      group.add(m);
    }
    addWall(0, -ROOM_HD - 0.1, ROOM_HW * 2 + 0.4, 0.2); // 北壁（テレビ・イーゼル・ベッド側）
    addWall(0, ROOM_HD + 0.1, ROOM_HW * 2 + 0.4, 0.2);  // 南壁（玄関側）
    addWall(-ROOM_HW - 0.1, 0, 0.2, ROOM_HD * 2 + 0.4); // 西壁（フィギュア棚側）
    addWall(ROOM_HW + 0.1, 0, 0.2, ROOM_HD * 2 + 0.4);  // 東壁（大きな窓側）

    // 腰板アクセント
    [
      [0, -ROOM_HD + 0.02, ROOM_HW * 2, 0.04],
      [0, ROOM_HD - 0.02, ROOM_HW * 2, 0.04],
      [-ROOM_HW + 0.02, 0, 0.04, ROOM_HD * 2],
      [ROOM_HW - 0.02, 0, 0.04, ROOM_HD * 2]
    ].forEach(([x, z, w, d]) => {
      const wain = new THREE.Mesh(new THREE.BoxGeometry(w, 0.95, d), wainMat);
      wain.position.set(x, 0.475, z);
      group.add(wain);
    });

    // 中央のまるいポップラグ
    const rug = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.55, 0.03, 32), rugMat);
    rug.position.set(0, 0.015, -1.3);
    const rugRing = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.08, 8, 36), rugRingMat);
    rugRing.rotation.x = Math.PI / 2;
    rugRing.position.set(0, 0.03, -1.3);
    group.add(rug, rugRing);

    /* ---------- 東壁の大きな窓（☀️ひる / 🌇ゆう / 🌙よる の外の景色が連動！） ---------- */
    const winCanvas = document.createElement('canvas');
    winCanvas.width = 512; winCanvas.height = 256;
    const winTex = new THREE.CanvasTexture(winCanvas);
    winTex.encoding = THREE.sRGBEncoding;

    function drawWindowCanvas(modeKey) {
      const g = winCanvas.getContext('2d');
      const w = 512, h = 256;
      const gr = g.createLinearGradient(0, 0, 0, h);
      if (modeKey === 'evening') {
        gr.addColorStop(0, '#4c2a70');
        gr.addColorStop(0.5, '#f76707');
        gr.addColorStop(1, '#ffe066');
      } else if (modeKey === 'night') {
        gr.addColorStop(0, '#070b1e');
        gr.addColorStop(0.6, '#142147');
        gr.addColorStop(1, '#1e3566');
      } else {
        gr.addColorStop(0, '#4dabf7');
        gr.addColorStop(0.68, '#bae6fd');
        gr.addColorStop(1, '#e7f5ff');
      }
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);

      if (modeKey === 'night') {
        for (let i = 0; i < 45; i++) {
          g.fillStyle = i % 4 === 0 ? '#fff3bf' : '#ffffff';
          g.fillRect((i * 89 + 17) % w, (i * 47 + 13) % 150, i % 3 === 0 ? 2.6 : 1.6, i % 3 === 0 ? 2.6 : 1.6);
        }
        g.fillStyle = '#fff9db';
        g.beginPath(); g.arc(385, 62, 22, 0, Math.PI * 2); g.fill();
      } else if (modeKey === 'evening') {
        g.fillStyle = '#fff3bf';
        g.beginPath(); g.arc(170, 145, 24, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgba(255, 210, 165, 0.72)';
        [[70, 50], [310, 74]].forEach(([x, y]) => {
          for (let i = 0; i < 4; i++) g.fillRect(x + i * 18, y + (i % 2) * 6, 36, 16);
        });
      } else {
        g.fillStyle = '#ffffff';
        [[60, 44], [290, 68], [410, 34]].forEach(([x, y]) => {
          for (let i = 0; i < 4; i++) g.fillRect(x + i * 16, y + (i % 2) * 6, 34, 18);
        });
      }
      // 遠くの緑の丘＆黄色い総武線がチラッと見える景色！
      g.fillStyle = modeKey === 'night' ? '#1b3a4b' : (modeKey === 'evening' ? '#4a5d3f' : '#69db7c');
      g.beginPath();
      g.ellipse(256, 265, 340, 88, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#ffd43b';
      g.fillRect(140, 198, 92, 16);
      g.fillStyle = '#1e293b';
      for (let i = 0; i < 5; i++) g.fillRect(146 + i * 17, 201, 11, 7);
      winTex.needsUpdate = true;
    }
    drawWindowCanvas('day');

    const winGroup = new THREE.Group();
    winGroup.position.set(ROOM_HW - 0.05, 1.95, -0.5);
    winGroup.rotation.y = -Math.PI / 2;
    winGroup.add(new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.75, 0.08), whiteMat));
    const winPane = new THREE.Mesh(new THREE.PlaneGeometry(3.15, 1.52), new THREE.MeshBasicMaterial({ map: winTex }));
    winPane.position.z = 0.05;
    winGroup.add(winPane);
    // 窓枠の十字桟＋かわいいカーテン
    const mullV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.56, 0.09), whiteMat);
    mullV.position.z = 0.05;
    const mullH = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 0.09), whiteMat);
    mullH.position.z = 0.05;
    const curtainMat = new THREE.MeshStandardMaterial({ color: 0xff8787, roughness: 0.85 });
    const curtL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.92, 0.14), curtainMat);
    curtL.position.set(-1.68, 0, 0.08);
    const curtR = curtL.clone(); curtR.position.x = 1.68;
    winGroup.add(mullV, mullH, curtL, curtR);
    group.add(winGroup);

    /* ---------- 家具コライダー管理 ---------- */
    const BOXES = [];
    function addCollider(x0, x1, z0, z1, h) {
      BOXES.push([x0, x1, z0, z1, h || 1.8]);
    }

    /* ---------- 1. 🚪 玄関ドア（南壁 z = +ROOM_HD） ---------- */
    const exitRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.85, 0.07, 8, 28),
      new THREE.MeshBasicMaterial({ color: 0xff922b, transparent: true, opacity: 0.88 })
    );
    {
      const doorM = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.25, 0.12), new THREE.MeshStandardMaterial({ color: 0xff922b, roughness: 0.5 }));
      doorM.position.set(0, 1.125, ROOM_HD - 0.04);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), new THREE.MeshStandardMaterial({ color: 0xffd43b, metalness: 0.5, roughness: 0.25 }));
      knob.position.set(-0.52, 1.05, ROOM_HD - 0.13);
      const exitSignTex = makeCanvasTex(512, 112, (g, w, h) => {
        g.fillStyle = '#fff9db'; g.fillRect(0, 0, w, h);
        g.strokeStyle = '#ff922b'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
        g.fillStyle = '#d9480f'; g.font = '900 42px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText('🚪 げんかん（けんと星へ）', w / 2, h / 2 + 2);
      });
      const signM = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.46), new THREE.MeshBasicMaterial({ map: exitSignTex }));
      signM.rotation.y = Math.PI; signM.position.set(0, 2.65, ROOM_HD - 0.05);
      const matMesh = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.03, 0.85), new THREE.MeshStandardMaterial({ color: 0x38d9a9, roughness: 0.9 }));
      matMesh.position.set(0, 0.015, ROOM_HD - 0.72);
      exitRing.rotation.x = Math.PI / 2;
      exitRing.position.set(0, 0.05, ROOM_HD - 0.72);
      group.add(doorM, knob, signM, matMesh, exitRing);
    }

    /* ---------- 2. 📺 リアルタイム動画3Dテレビ＆ソファ＆おやつテーブル ---------- */
    const tvCanvas = document.createElement('canvas');
    tvCanvas.width = 512; tvCanvas.height = 288;
    const tvTex = new THREE.CanvasTexture(tvCanvas);
    tvTex.encoding = THREE.sRGBEncoding;
    let tvChannelIdx = 0;
    let tvFrameAccum = 0;

    function drawTvScreen(elapsed) {
      const g = tvCanvas.getContext('2d');
      const w = 512, h = 288;
      const ch = TV_CHANNELS[tvChannelIdx].id;
      if (ch === 'off') {
        g.fillStyle = '#111827'; g.fillRect(0, 0, w, h);
        g.fillStyle = 'rgba(255,255,255,0.06)';
        g.beginPath(); g.moveTo(0, 0); g.lineTo(240, 0); g.lineTo(100, h); g.lineTo(0, h); g.fill();
        g.fillStyle = '#475569'; g.font = '800 22px ' + FONT; g.textAlign = 'center';
        g.fillText('💤 電源OFF（Eでオン！）', w / 2, h / 2);
        tvTex.needsUpdate = true;
        return;
      }
      if (ch === 'news') {
        const gr = g.createLinearGradient(0, 0, 0, h);
        gr.addColorStop(0, '#1c7ed6'); gr.addColorStop(1, '#1864ab');
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
        g.fillStyle = '#fa5252'; g.fillRect(16, 16, 195, 34);
        g.fillStyle = '#ffffff'; g.font = '900 20px ' + FONT; g.textAlign = 'left';
        g.fillText('🔴 LIVE けんと星TV', 26, 40);
        const st = cb.getStats ? cb.getStats() : { clearedCount: 0, total: 9, coins: 0 };
        g.fillStyle = '#fff9db'; g.font = '900 34px ' + FONT; g.textAlign = 'center';
        g.fillText('🪐 けんと星 そくほう！', w / 2, 108);
        g.fillStyle = '#ffd43b'; g.font = '900 32px ' + FONT;
        g.fillText('⭐ ' + st.clearedCount + '/' + st.total + '   🪙 ' + st.coins + 'まい', w / 2, 166);
        // ニューステロップスクロール
        g.fillStyle = 'rgba(15,23,42,0.85)'; g.fillRect(0, h - 54, w, 54);
        const ticker = '🌟 けんちゃん小学校では3Dさんすう大ぼうけんが人気！ 🪙メダルショップで限定ペットやガチャも好評です！   ';
        const offset = (elapsed * 75) % 920;
        g.fillStyle = '#ffe066'; g.font = '800 22px ' + FONT; g.textAlign = 'left';
        g.fillText(ticker + ticker, 20 - offset, h - 19);
      } else if (ch === 'train') {
        g.fillStyle = '#74c0fc'; g.fillRect(0, 0, w, h);
        // 富士山＆草原＆線路
        g.fillStyle = '#339af0'; g.beginPath(); g.moveTo(260, 175); g.lineTo(370, 52); g.lineTo(480, 175); g.fill();
        g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(338, 88); g.lineTo(370, 52); g.lineTo(402, 88); g.fill();
        g.fillStyle = '#69db7c'; g.fillRect(0, 175, w, 113);
        g.fillStyle = '#495057'; g.fillRect(0, 205, w, 16);
        // 走る黄色い総武線
        const tx = ((elapsed * 140) % (w + 260)) - 220;
        for (let c = 0; c < 3; c++) {
          const cx = tx + c * 68;
          g.fillStyle = '#e9ecef'; g.fillRect(cx, 168, 62, 36);
          g.fillStyle = '#ffd43b'; g.fillRect(cx, 186, 62, 9);
          g.fillStyle = '#1c7ed6';
          for (let wi = 0; wi < 3; wi++) g.fillRect(cx + 6 + wi * 18, 173, 13, 10);
        }
        g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(14, 14, 240, 34);
        g.fillStyle = '#ffd43b'; g.font = '900 20px ' + FONT; g.textAlign = 'left';
        g.fillText('🚃 2ch そうぶせんライブ', 24, 38);
      } else if (ch === 'math') {
        g.fillStyle = '#2f5d4a'; g.fillRect(0, 0, w, h);
        g.strokeStyle = '#b57b42'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14);
        const facts = ['2¹⁰ = 1024！', '6! = 720！', '12 × 12 = 144！', '3⁵ = 243！', '99 × 99 = 9801！'];
        const idx = Math.floor(elapsed / 2.2) % facts.length;
        const bounce = Math.sin(elapsed * 5) * 6;
        g.fillStyle = '#ffe066'; g.font = '900 24px ' + FONT; g.textAlign = 'center';
        g.fillText('🧮 3ch けんちゃんの さんすうTV', w / 2, 58);
        g.fillStyle = '#ffffff'; g.font = '900 54px ' + FONT;
        g.fillText(facts[idx], w / 2, 166 + bounce);
        g.fillStyle = '#b2f2bb'; g.font = '800 22px ' + FONT;
        g.fillText('すごいぞ！ すうじはかせ！', w / 2, 236);
      } else if (ch === 'space') {
        g.fillStyle = '#0b1026'; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 36; i++) {
          const sx = (i * 79 + Math.floor(elapsed * 40)) % w;
          const sy = (i * 53) % h;
          g.fillStyle = i % 3 === 0 ? '#ffd43b' : '#ffffff';
          g.fillRect(w - sx, sy, 3, 3);
        }
        const ry = 145 + Math.sin(elapsed * 3.5) * 28;
        g.font = '56px sans-serif'; g.textAlign = 'center';
        g.fillText('🚀', 250, ry);
        g.font = '44px sans-serif';
        g.fillText('🪐', 410, 90 + Math.cos(elapsed * 2) * 10);
        g.fillStyle = '#74c0fc'; g.font = '900 22px ' + FONT; g.textAlign = 'left';
        g.fillText('🚀 4ch うちゅうヒーロー！', 18, 36);
      }
      tvTex.needsUpdate = true;
    }
    drawTvScreen(0);

    {
      // TV台＋大型3Dテレビ＋ゲーム機
      const tvStand = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.56, 0.65), woodMat);
      tvStand.position.set(0, 0.28, -4.45);
      const tvFrame = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.52, 0.14), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35 }));
      tvFrame.position.set(0, 1.48, -4.52);
      const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(2.34, 1.32), new THREE.MeshBasicMaterial({ map: tvTex }));
      tvScreen.position.set(0, 1.48, -4.44);
      const tvNeck = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.16), new THREE.MeshStandardMaterial({ color: 0x334155 }));
      tvNeck.position.set(0, 0.66, -4.5);
      // ゲーム機＆コントローラー飾り
      const consoleM = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.1, 0.32), new THREE.MeshStandardMaterial({ color: 0x339af0, roughness: 0.3 }));
      consoleM.position.set(-0.9, 0.61, -4.38);
      const ctrlM = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.16), new THREE.MeshStandardMaterial({ color: 0xff6b6b }));
      ctrlM.position.set(0.85, 0.59, -4.32);
      group.add(tvStand, tvFrame, tvScreen, tvNeck, consoleM, ctrlM);
      addCollider(-1.45, 1.45, -4.85, -4.08, 2.2);

      // ふかふかソファ（テレビ正面）
      const sofaMat = new THREE.MeshStandardMaterial({ color: 0xff6b6b, roughness: 0.82 });
      const sofaSeat = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.48, 0.95), sofaMat);
      sofaSeat.position.set(0, 0.24, -1.1);
      const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.62, 0.24), sofaMat);
      sofaBack.position.set(0, 0.65, -0.7);
      const armL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.56, 0.95), sofaMat);
      armL.position.set(-1.25, 0.42, -1.1);
      const armR = armL.clone(); armR.position.x = 1.25;
      const cush1 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.38, 0.18), new THREE.MeshStandardMaterial({ color: 0xffe066 }));
      cush1.position.set(-0.75, 0.58, -0.92); cush1.rotation.z = -0.14;
      const cush2 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.38, 0.18), new THREE.MeshStandardMaterial({ color: 0x74c0fc }));
      cush2.position.set(0.75, 0.58, -0.92); cush2.rotation.z = 0.14;
      group.add(sofaSeat, sofaBack, armL, armR, cush1, cush2);
      addCollider(-1.4, 1.4, -1.62, -0.58, 1.0);

      // ローテーブル＆いちごケーキ＆オレンジジュース
      const tbl = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.8), woodMat);
      tbl.position.set(0, 0.42, -2.55);
      [[-0.65, -0.32], [0.65, -0.32], [-0.65, 0.32], [0.65, 0.32]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.4, 8), darkWoodMat);
        leg.position.set(lx, 0.2, -2.55 + lz);
        group.add(leg);
      });
      const plateM = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.03, 16), whiteMat);
      plateM.position.set(-0.22, 0.47, -2.55);
      const cake = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.16, 12), new THREE.MeshStandardMaterial({ color: 0xfff5f5 }));
      cake.position.set(-0.22, 0.56, -2.55);
      const berry = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), new THREE.MeshStandardMaterial({ color: 0xfa5252 }));
      berry.position.set(-0.22, 0.67, -2.55);
      const juice = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.22, 12), new THREE.MeshStandardMaterial({ color: 0xff922b, roughness: 0.25 }));
      juice.position.set(0.32, 0.57, -2.52);
      group.add(tbl, plateM, cake, berry, juice);
      addCollider(-0.78, 0.78, -2.98, -2.12, 0.75);
    }

    /* ---------- 3. 🎨 お絵描きイーゼル ＆ 自分の絵が飾られる壁ギャラリー ---------- */
    const artCanvas = document.createElement('canvas');
    artCanvas.width = 512; artCanvas.height = 384;
    const artTex = new THREE.CanvasTexture(artCanvas);
    artTex.encoding = THREE.sRGBEncoding;

    function drawDefaultArt() {
      const g = artCanvas.getContext('2d');
      g.fillStyle = '#fffdf7'; g.fillRect(0, 0, 512, 384);
      // 初期のかわいいサンプル絵（けんと星と太陽と虹）
      const rb = ['#ff6b6b', '#ff922b', '#ffd43b', '#51cf66', '#4dabf7', '#9775fa'];
      rb.forEach((col, i) => {
        g.strokeStyle = col; g.lineWidth = 10;
        g.beginPath(); g.arc(256, 300, 175 - i * 11, Math.PI, 0); g.stroke();
      });
      g.fillStyle = '#ffd43b'; g.beginPath(); g.arc(92, 82, 34, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#69db7c'; g.beginPath(); g.arc(256, 355, 110, Math.PI, 0); g.fill();
      g.fillStyle = '#1864ab'; g.font = '900 28px ' + FONT; g.textAlign = 'center';
      g.fillText('🎨 おえかきして へやに かざろう！', 256, 352);
      artTex.needsUpdate = true;
    }
    drawDefaultArt();
    try {
      const savedArt = localStorage.getItem(ART_KEY);
      if (savedArt && savedArt.startsWith('data:image/')) {
        const img = new Image();
        img.onload = () => {
          const g = artCanvas.getContext('2d');
          g.clearRect(0, 0, 512, 384);
          g.drawImage(img, 0, 0, 512, 384);
          artTex.needsUpdate = true;
        };
        img.src = savedArt;
      }
    } catch (_) {}

    {
      // 壁の大きなギャラリー額縁（描いた絵がドーンと飾られる！）
      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.25, 1.72, 0.08), woodMat);
      frame.position.set(-3.8, 2.05, -ROOM_HD + 0.06);
      const pic = new THREE.Mesh(new THREE.PlaneGeometry(2.02, 1.5), new THREE.MeshBasicMaterial({ map: artTex }));
      pic.position.set(-3.8, 2.05, -ROOM_HD + 0.11);
      group.add(frame, pic);

      // 3D 木製イーゼル＆絵の具パレット
      const ez = new THREE.Group();
      ez.position.set(-4.1, 0, -3.5);
      ez.rotation.y = 0.42;
      const leg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.65, 8), darkWoodMat);
      leg1.position.set(-0.32, 0.8, 0.12); leg1.rotation.z = -0.14; leg1.rotation.x = 0.12;
      const leg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.65, 8), darkWoodMat);
      leg2.position.set(0.32, 0.8, 0.12); leg2.rotation.z = 0.14; leg2.rotation.x = 0.12;
      const leg3 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.62, 8), darkWoodMat);
      leg3.position.set(0, 0.78, -0.34); leg3.rotation.x = -0.28;
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.06, 0.18), woodMat);
      shelf.position.set(0, 0.82, 0.18);
      const boardBack = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.78, 0.05), whiteMat);
      boardBack.position.set(0, 1.24, 0.08); boardBack.rotation.x = -0.14;
      const boardFace = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 0.7), new THREE.MeshBasicMaterial({ map: artTex }));
      boardFace.position.set(0, 1.24, 0.115); boardFace.rotation.x = -0.14;
      ez.add(leg1, leg2, leg3, shelf, boardBack, boardFace);
      group.add(ez);
      addCollider(-4.65, -3.55, -4.05, -3.0, 1.7);
    }

    /* ---------- 4. 🛏️ けんちゃんのベッド＆あったかナイトランプ ---------- */
    const BED_BOUNDS = { x0: 3.15, x1: 5.35, z0: -4.45, z1: -2.05 };
    const lampShadeMat = new THREE.MeshStandardMaterial({ color: 0xffe066, emissive: 0xffd43b, emissiveIntensity: 0.4, roughness: 0.4 });
    {
      const bed = new THREE.Group();
      bed.position.set(4.15, 0, -3.25);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.36, 2.35), woodMat);
      frame.position.y = 0.24;
      const headBoard = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.96, 0.14), darkWoodMat);
      headBoard.position.set(0, 0.56, -1.12);
      const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.26, 2.2), whiteMat);
      mattress.position.y = 0.5;
      const blanketTex = makeCanvasTex(256, 256, (g, w, h) => {
        g.fillStyle = '#4dabf7'; g.fillRect(0, 0, w, h);
        g.fillStyle = '#ffe066'; g.font = '32px sans-serif'; g.textAlign = 'center';
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
          g.fillText((r + c) % 2 ? '⭐' : '🪐', 32 + c * 64, 42 + r * 64);
        }
      });
      const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.28, 1.55), new THREE.MeshStandardMaterial({ map: blanketTex, roughness: 0.85 }));
      blanket.position.set(0, 0.53, 0.32);
      const pillow = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.18, 0.48), new THREE.MeshStandardMaterial({ color: 0xfff5f5, roughness: 0.85 }));
      pillow.position.set(0, 0.71, -0.76);
      bed.add(frame, headBoard, mattress, blanket, pillow);
      group.add(bed);
      // サイドテーブル＆ナイトランプ
      const nTbl = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.56, 0.58), woodMat);
      nTbl.position.set(5.35, 0.28, -4.1);
      const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.28, 10), whiteMat);
      lBase.position.set(5.35, 0.7, -4.1);
      const lShade = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.3, 12), lampShadeMat);
      lShade.position.set(5.35, 0.96, -4.1);
      group.add(nTbl, lBase, lShade);
      addCollider(5.0, 5.7, -4.45, -3.75, 1.2);
      // ベッド本体は高さを低め(0.55)にしてジャンプで上に乗ってぽよん跳ねできるように！
      addCollider(3.25, 5.05, -4.42, -2.08, 0.55);
    }

    /* ---------- 5. 🏆 メダルガチャ 3Dフィギュアかざり棚（西壁 x = -5.5） ---------- */
    const shelfCanvas = document.createElement('canvas');
    shelfCanvas.width = 512; shelfCanvas.height = 112;
    const shelfSignTex = new THREE.CanvasTexture(shelfCanvas);
    shelfSignTex.encoding = THREE.sRGBEncoding;
    const trophySlots = [];
    {
      const sh = new THREE.Group();
      sh.position.set(-ROOM_HW + 0.32, 0, 0.2);
      sh.rotation.y = Math.PI / 2;
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.05, 0.5), woodMat);
      body.position.y = 1.025;
      sh.add(body);
      // 3段のディスプレイくぼみ＋12個のフィギュア台座
      for (let row = 0; row < 3; row++) {
        const y = 0.46 + row * 0.58;
        const back = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.46, 0.36), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 }));
        back.position.set(0, y, 0.1);
        sh.add(back);
        for (let col = 0; col < 4; col++) {
          const sx = -0.84 + col * 0.56;
          const idx = row * 4 + col;
          const gem = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.14, 0),
            new THREE.MeshStandardMaterial({ color: 0xffd43b, emissive: 0xfab005, emissiveIntensity: 0.55, roughness: 0.25 })
          );
          gem.position.set(sx, y - 0.02, 0.22);
          gem.visible = false;
          sh.add(gem);
          trophySlots.push({ mesh: gem, idx });
        }
      }
      const signM = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.46), new THREE.MeshBasicMaterial({ map: shelfSignTex }));
      signM.position.set(0, 2.38, 0.08);
      sh.add(signM);
      group.add(sh);
      addCollider(-ROOM_HW, -ROOM_HW + 0.72, -1.15, 1.55, 2.2);
    }

    function refreshTrophyShelf() {
      const ownedMap = cb.getGachaMap ? cb.getGachaMap() : {};
      const figs = (typeof KenShop !== 'undefined' && KenShop.GACHA_FIGURES) ? KenShop.GACHA_FIGURES : [];
      const rarCols = { N: 0x74c0fc, R: 0x63e6be, SR: 0xb197fc, SSR: 0xffd43b };
      let cnt = 0;
      trophySlots.forEach((slot, i) => {
        const f = figs[i];
        const has = !!(f && ownedMap[f.id] > 0);
        if (has) cnt++;
        slot.mesh.visible = has;
        if (has && f) {
          const col = rarCols[f.rarity] || 0xffd43b;
          slot.mesh.material.color.setHex(col);
          slot.mesh.material.emissive.setHex(col);
        }
      });
      const g = shelfCanvas.getContext('2d');
      g.fillStyle = '#fff9db'; g.fillRect(0, 0, 512, 112);
      g.strokeStyle = '#fab005'; g.lineWidth = 10; g.strokeRect(5, 5, 502, 102);
      g.fillStyle = '#8f4f00'; g.font = '900 38px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('🏆 ガチャ棚 ' + cnt + ' / ' + (figs.length || 12), 256, 58);
      shelfSignTex.needsUpdate = true;
    }

    /* ---------- 6. 🎹 ミニピアノ（東壁手前 x = 4.9, z = 1.4） ---------- */
    {
      const pi = new THREE.Group();
      pi.position.set(5.15, 0, 1.45);
      pi.rotation.y = -Math.PI / 2;
      const pMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3 });
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.15, 0.62), pMat);
      body.position.set(0, 0.575, 0);
      const keysW = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.08, 0.28), whiteMat);
      keysW.position.set(0, 0.74, 0.36);
      pi.add(body, keysW);
      for (let i = 0; i < 6; i++) {
        if (i === 2) continue;
        const bk = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.16), pMat);
        bk.position.set(-0.48 + i * 0.19, 0.8, 0.32);
        pi.add(bk);
      }
      const stool = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.44, 0.36), darkWoodMat);
      stool.position.set(0, 0.22, 0.78);
      pi.add(stool);
      group.add(pi);
      addCollider(4.5, 5.8, 0.65, 2.25, 1.3);
    }

    /* ---------- 7. 🧸 おもちゃ箱（既存おかたづけゲーム起動！ 西手前） ---------- */
    {
      const tb = new THREE.Group();
      tb.position.set(-4.65, 0, 3.25);
      tb.rotation.y = 0.5;
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.65, 0.78), new THREE.MeshStandardMaterial({ color: 0xff922b, roughness: 0.55 }));
      box.position.y = 0.325;
      const rim = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.1, 0.84), new THREE.MeshStandardMaterial({ color: 0xffd43b }));
      rim.position.y = 0.66;
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), new THREE.MeshStandardMaterial({ color: 0xfa5252 }));
      ball.position.set(-0.25, 0.78, 0);
      const block = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), new THREE.MeshStandardMaterial({ color: 0x339af0 }));
      block.position.set(0.24, 0.8, 0.08); block.rotation.y = 0.4;
      tb.add(box, rim, ball, block);
      group.add(tb);
      addCollider(-5.3, -4.0, 2.7, 3.85, 1.0);
    }

    /* ---------- 8. 👗 クローゼット（きせかえ！ 東手前） ---------- */
    {
      const cl = new THREE.Group();
      cl.position.set(4.95, 0, 3.55);
      cl.rotation.y = -Math.PI / 2;
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.35, 2.15, 0.68), new THREE.MeshStandardMaterial({ color: 0xe8c396, roughness: 0.6 }));
      body.position.y = 1.075;
      const mirror = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1.45), new THREE.MeshStandardMaterial({ color: 0xd0ebff, metalness: 0.45, roughness: 0.12 }));
      mirror.position.set(-0.28, 1.15, 0.35);
      const handle = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), new THREE.MeshStandardMaterial({ color: 0xffd43b }));
      handle.position.set(0.12, 1.1, 0.37);
      cl.add(body, mirror, handle);
      group.add(cl);
      addCollider(4.5, 5.7, 2.85, 4.25, 2.2);
    }

    /* ---------- 衝突解決＆3人称カメラ壁クランプ ---------- */
    function isWalkable(x, z) {
      return x >= -ROOM_HW + 0.45 && x <= ROOM_HW - 0.45 && z >= -ROOM_HD + 0.45 && z <= ROOM_HD - 0.45;
    }

    function resolvePos(ox, oz, nx, nz, altitude) {
      let x = clamp(nx, -ROOM_HW + 0.45, ROOM_HW - 0.45);
      let z = clamp(nz, -ROOM_HD + 0.45, ROOM_HD - 0.45);
      const alt = altitude || 0;
      for (let i = 0; i < BOXES.length; i++) {
        const b = BOXES[i];
        if (alt >= b[4]) continue;
        const x0 = b[0] - 0.32, x1 = b[1] + 0.32, z0 = b[2] - 0.32, z1 = b[3] + 0.32;
        if (x > x0 && x < x1 && z > z0 && z < z1) {
          const d0 = x - x0, d1 = x1 - x, d2 = z - z0, d3 = z1 - z;
          const m = Math.min(d0, d1, d2, d3);
          if (m === d0) x = x0;
          else if (m === d1) x = x1;
          else if (m === d2) z = z0;
          else z = z1;
        }
      }
      return { x: clamp(x, -ROOM_HW + 0.45, ROOM_HW - 0.45), z: clamp(z, -ROOM_HD + 0.45, ROOM_HD - 0.45) };
    }

    function clampCameraPos(ax, ay, az, dx, dy, dz) {
      return new THREE.Vector3(
        clamp(dx, -ROOM_HW + 0.52, ROOM_HW - 0.52),
        clamp(dy, 0.55, ROOM_H - 0.32),
        clamp(dz, -ROOM_HD + 0.52, ROOM_HD - 0.52)
      );
    }

    /* ---------- インタラクションスポット ---------- */
    let bedBounceCd = 0;
    let snackCd = 0;
    let artRewardedThisVisit = false;

    const SPOTS = [
      { id: 'house-exit',    type: 'exit-house',   x: 0,     z: 4.35,  r: 1.65, theme: 'house',   buttonText: '🚪 けんと星（そと）へ でる' },
      { id: 'house-draw',    type: 'house-action', x: -3.7,  z: -2.8,  r: 2.35, theme: 'park',    buttonText: '🎨 おえかきボードで かく！' },
      { id: 'house-tv',      type: 'house-action', x: 0,     z: -3.5,  r: 2.1,  theme: 'school',  buttonText: '📺 テレビの チャンネルをかえる！' },
      { id: 'house-snack',   type: 'house-action', x: 0,     z: -2.3,  r: 1.8,  theme: 'famires', buttonText: '🍰 ケーキ＆ジュースを たべる！' },
      { id: 'house-bed',     type: 'house-action', x: 3.1,   z: -3.1,  r: 2.25, theme: 'core',    buttonText: '🛏️ ベッドで ひとやすみ！' },
      { id: 'house-shelf',   type: 'house-action', x: -4.75, z: 0.2,   r: 2.15, theme: 'house',   buttonText: '🏆 フィギュア棚＆メダルガチャ！' },
      { id: 'house-piano',   type: 'house-action', x: 4.25,  z: 1.45,  r: 2.15, theme: 'park',    buttonText: '🎹 ミニピアノを ひく！' },
      { id: 'house-toys',    type: 'minigame',     gameId: 'house', x: -4.1, z: 2.85, r: 2.1, theme: 'house', buttonText: '🧸 おもちゃ おかたづけタイム！' },
      { id: 'house-closet',  type: 'house-action', x: 4.15,  z: 3.4,   r: 2.1,  theme: 'conbini', buttonText: '👕 クローゼットで きがえる！' }
    ];

    function findNearestSpot(px, pz) {
      let best = null, bestD = Infinity;
      for (let i = 0; i < SPOTS.length; i++) {
        const s = SPOTS[i];
        const d = Math.hypot(px - s.x, pz - s.z);
        if (d < s.r && d < bestD) { bestD = d; best = s; }
      }
      return best;
    }

    /* ---------- 🎨 おえかきボード モーダル ---------- */
    const $ = (id) => document.getElementById(id);
    const houseTopBar = $('houseTopBar');
    const drawModal = $('houseDrawModal');
    const pianoModal = $('housePianoModal');
    const drawCanvas = $('houseDrawCanvas');
    const drawCtx = drawCanvas ? drawCanvas.getContext('2d') : null;
    const drawUndoStack = [];
    let drawColor = '#fa5252';
    let drawSize = 10;
    let drawTool = 'pen'; // 'pen' | 'rainbow' | 'eraser' | 'stamp'
    let drawStamp = '⭐';
    let drawHue = 0;
    let drawingActive = false;
    let drawLast = null;

    function pushDrawUndo() {
      if (!drawCanvas) return;
      drawUndoStack.push(drawCanvas.toDataURL('image/png'));
      if (drawUndoStack.length > 15) drawUndoStack.shift();
    }

    function openDrawModal() {
      if (!drawModal || !drawCanvas || !drawCtx) return;
      drawCtx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
      drawCtx.drawImage(artCanvas, 0, 0, drawCanvas.width, drawCanvas.height);
      drawUndoStack.length = 0;
      pushDrawUndo();
      drawModal.classList.remove('hidden');
    }

    function saveDrawingToRoom() {
      if (!drawCanvas) return;
      const g = artCanvas.getContext('2d');
      g.clearRect(0, 0, artCanvas.width, artCanvas.height);
      g.drawImage(drawCanvas, 0, 0, artCanvas.width, artCanvas.height);
      artTex.needsUpdate = true;
      try { localStorage.setItem(ART_KEY, artCanvas.toDataURL('image/png')); } catch (_) {}
      if (drawModal) drawModal.classList.add('hidden');
      if (typeof KenAudio !== 'undefined') KenAudio.playFanfare();
      if (!artRewardedThisVisit) {
        artRewardedThisVisit = true;
        if (cb.onEarnCoins) cb.onEarnCoins(3);
        if (cb.onAnnounce) cb.onAnnounce('🎨 すてきな絵を へやに かざったよ！ 🪙+3 ほしコイン！');
      } else {
        if (cb.onAnnounce) cb.onAnnounce('🖼️ あたらしい絵を へやの額縁に かざったよ！');
      }
    }

    if (drawCanvas && drawCtx) {
      const getPos = (e) => {
        const r = drawCanvas.getBoundingClientRect();
        return {
          x: (e.clientX - r.left) * (drawCanvas.width / r.width),
          y: (e.clientY - r.top) * (drawCanvas.height / r.height)
        };
      };
      drawCanvas.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (drawCanvas.setPointerCapture) try { drawCanvas.setPointerCapture(e.pointerId); } catch (_) {}
        const p = getPos(e);
        pushDrawUndo();
        if (drawTool === 'stamp') {
          drawCtx.font = (drawSize * 3 + 22) + 'px sans-serif';
          drawCtx.textAlign = 'center';
          drawCtx.textBaseline = 'middle';
          drawCtx.fillText(drawStamp, p.x, p.y);
          playNote(880, 0.12, 'sine', 0.1);
          return;
        }
        drawingActive = true;
        drawLast = p;
        drawCtx.lineCap = 'round';
        drawCtx.lineJoin = 'round';
        drawCtx.beginPath();
        drawCtx.arc(p.x, p.y, drawSize / 2, 0, Math.PI * 2);
        drawCtx.fillStyle = drawTool === 'eraser' ? '#fffdf7' : (drawTool === 'rainbow' ? 'hsl(' + drawHue + ',90%,55%)' : drawColor);
        drawCtx.fill();
      });
      drawCanvas.addEventListener('pointermove', (e) => {
        if (!drawingActive || !drawLast) return;
        e.preventDefault();
        const p = getPos(e);
        drawCtx.lineCap = 'round';
        drawCtx.lineJoin = 'round';
        drawCtx.lineWidth = drawSize;
        if (drawTool === 'rainbow') {
          drawHue = (drawHue + 8) % 360;
          drawCtx.strokeStyle = 'hsl(' + drawHue + ',90%,55%)';
        } else {
          drawCtx.strokeStyle = drawTool === 'eraser' ? '#fffdf7' : drawColor;
        }
        drawCtx.beginPath();
        drawCtx.moveTo(drawLast.x, drawLast.y);
        drawCtx.lineTo(p.x, p.y);
        drawCtx.stroke();
        drawLast = p;
      });
      const endDraw = () => { drawingActive = false; drawLast = null; };
      drawCanvas.addEventListener('pointerup', endDraw);
      drawCanvas.addEventListener('pointercancel', endDraw);
    }

    if (drawModal) {
      drawModal.querySelectorAll('[data-dcol]').forEach((b) => {
        b.addEventListener('click', () => {
          const val = b.dataset.dcol;
          drawModal.querySelectorAll('[data-dcol], [data-dstamp]').forEach((x) => x.classList.remove('active'));
          b.classList.add('active');
          if (val === 'rainbow') drawTool = 'rainbow';
          else if (val === 'eraser') drawTool = 'eraser';
          else { drawTool = 'pen'; drawColor = val; }
          playNote(660, 0.08, 'triangle', 0.08);
        });
      });
      drawModal.querySelectorAll('[data-dsize]').forEach((b) => {
        b.addEventListener('click', () => {
          drawModal.querySelectorAll('[data-dsize]').forEach((x) => x.classList.remove('active'));
          b.classList.add('active');
          drawSize = Number(b.dataset.dsize) || 10;
          playNote(580, 0.08, 'triangle', 0.08);
        });
      });
      drawModal.querySelectorAll('[data-dstamp]').forEach((b) => {
        b.addEventListener('click', () => {
          drawModal.querySelectorAll('[data-dcol], [data-dstamp]').forEach((x) => x.classList.remove('active'));
          b.classList.add('active');
          drawTool = 'stamp';
          drawStamp = b.dataset.dstamp;
          playNote(780, 0.08, 'sine', 0.08);
        });
      });
      if ($('btnDrawUndo')) $('btnDrawUndo').addEventListener('click', () => {
        if (drawUndoStack.length <= 1 || !drawCtx) return;
        drawUndoStack.pop();
        const prev = drawUndoStack[drawUndoStack.length - 1];
        const img = new Image();
        img.onload = () => { drawCtx.clearRect(0, 0, drawCanvas.width, drawCanvas.height); drawCtx.drawImage(img, 0, 0); };
        img.src = prev;
        playNote(440, 0.08, 'triangle', 0.08);
      });
      if ($('btnDrawClear')) $('btnDrawClear').addEventListener('click', () => {
        if (!drawCtx) return;
        pushDrawUndo();
        drawCtx.fillStyle = '#fffdf7';
        drawCtx.fillRect(0, 0, drawCanvas.width, drawCanvas.height);
        playNote(360, 0.1, 'triangle', 0.08);
      });
      if ($('btnDrawSave')) $('btnDrawSave').addEventListener('click', saveDrawingToRoom);
      if ($('btnCloseDraw')) $('btnCloseDraw').addEventListener('click', () => drawModal.classList.add('hidden'));
      drawModal.addEventListener('click', (e) => { if (e.target === drawModal) drawModal.classList.add('hidden'); });
    }

    /* ---------- 🎹 ミニピアノ モーダル ---------- */
    const PIANO_NOTES = {
      C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88, C5: 523.25
    };
    const AUTO_SONGS = {
      twinkle: [['C4',0],['C4',0.32],['G4',0.64],['G4',0.96],['A4',1.28],['A4',1.6],['G4',1.92],['F4',2.45],['F4',2.77],['E4',3.09],['E4',3.41],['D4',3.73],['D4',4.05],['C4',4.37]],
      sobu:    [['C4',0],['E4',0.16],['G4',0.32],['B4',0.48],['C5',0.66],['G4',0.86],['C5',1.06]],
      chime:   [['A4',0],['F4',0.36],['G4',0.72],['C4',1.08],['C4',1.58],['G4',1.94],['A4',2.3],['F4',2.66]]
    };
    if (pianoModal) {
      pianoModal.querySelectorAll('[data-note]').forEach((k) => {
        k.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          const n = k.dataset.note;
          if (PIANO_NOTES[n]) playNote(PIANO_NOTES[n], 0.42, 'triangle', 0.16);
          k.classList.add('pressed');
          setTimeout(() => k.classList.remove('pressed'), 160);
        });
      });
      pianoModal.querySelectorAll('[data-song]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const seq = AUTO_SONGS[btn.dataset.song];
          if (!seq) return;
          seq.forEach(([n, d]) => {
            playNote(PIANO_NOTES[n], 0.34, 'triangle', 0.14, d);
            setTimeout(() => {
              const keyEl = pianoModal.querySelector('[data-note="' + n + '"]');
              if (keyEl) { keyEl.classList.add('pressed'); setTimeout(() => keyEl.classList.remove('pressed'), 180); }
            }, d * 1000);
          });
        });
      });
      if ($('btnClosePiano')) $('btnClosePiano').addEventListener('click', () => pianoModal.classList.add('hidden'));
      pianoModal.addEventListener('click', (e) => { if (e.target === pianoModal) pianoModal.classList.add('hidden'); });
    }

    /* ---------- 部屋テーマ切替＆時間帯適用 ---------- */
    function applyRoomTheme(idx) {
      themeIdx = ((idx % ROOM_THEMES.length) + ROOM_THEMES.length) % ROOM_THEMES.length;
      try { localStorage.setItem(THEME_KEY, String(themeIdx)); } catch (_) {}
      const t = ROOM_THEMES[themeIdx];
      wallMat.color.setHex(t.wall);
      wainMat.color.setHex(t.wain);
      rugMat.color.setHex(t.rug);
      rugRingMat.color.setHex(t.rugRing);
      drawFloor(t.floor);
      return t.name;
    }

    function setTimeMode(modeKey) {
      const key = TIME_PRESETS[modeKey] ? modeKey : 'day';
      currentTimeMode = key;
      const pr = TIME_PRESETS[key];
      drawWindowCanvas(key);
      hemi.color.setHex(pr.hemiSky);
      hemi.groundColor.setHex(pr.hemiGround);
      hemi.intensity = pr.hemiInt;
      sun.color.setHex(pr.sunCol);
      sun.intensity = pr.sunInt;
      bedsideLamp.intensity = pr.lampInt;
      ceilLight.intensity = pr.ceilInt;
      lampShadeMat.emissiveIntensity = key === 'night' ? 1.4 : (key === 'evening' ? 0.9 : 0.35);
      return pr;
    }

    // トップバーボタン登録
    if ($('houseBtnDraw')) $('houseBtnDraw').addEventListener('click', () => { if (typeof KenAudio !== 'undefined') KenAudio.playClick(); openDrawModal(); });
    if ($('houseBtnTheme')) $('houseBtnTheme').addEventListener('click', () => {
      if (typeof KenAudio !== 'undefined') KenAudio.playTimeShift();
      const nm = applyRoomTheme(themeIdx + 1);
      if (cb.onAnnounce) cb.onAnnounce('🎨 おへやテーマ：' + nm);
    });
    if ($('houseBtnExit')) $('houseBtnExit').addEventListener('click', () => {
      if (typeof KenAudio !== 'undefined') KenAudio.playClick();
      if (cb.onExitHouse) cb.onExitHouse();
    });

    /* ---------- スポットアクション実行 ---------- */
    function triggerSpotAction(spot) {
      if (!spot) return false;
      if (spot.id === 'house-draw') {
        if (typeof KenAudio !== 'undefined') KenAudio.playClick();
        openDrawModal();
        return true;
      }
      if (spot.id === 'house-tv') {
        tvChannelIdx = (tvChannelIdx + 1) % TV_CHANNELS.length;
        drawTvScreen(performance.now() / 1000);
        tvGlow.intensity = TV_CHANNELS[tvChannelIdx].id === 'off' ? 0 : 0.38;
        if (typeof KenAudio !== 'undefined') KenAudio.playBeep();
        if (cb.onAnnounce) cb.onAnnounce(TV_CHANNELS[tvChannelIdx].name + ' に きりかえたよ！');
        return true;
      }
      if (spot.id === 'house-bed') {
        // 子守唄チャイム＆時間帯チェンジ＋元気スピードUP！
        playNote(392, 0.28, 'sine', 0.12, 0);
        playNote(329.63, 0.28, 'sine', 0.12, 0.22);
        playNote(261.63, 0.45, 'sine', 0.12, 0.44);
        if (cb.onRestInBed) cb.onRestInBed();
        return true;
      }
      if (spot.id === 'house-snack') {
        if (snackCd > 0) {
          if (cb.onAnnounce) cb.onAnnounce('🍰 おなかいっぱい！ すこし あそんでから また たべよう♪');
          return true;
        }
        snackCd = 15;
        if (typeof KenAudio !== 'undefined') KenAudio.playCorrect();
        if (cb.onEatSnack) cb.onEatSnack();
        return true;
      }
      if (spot.id === 'house-shelf') {
        if (cb.onOpenShop) cb.onOpenShop('gacha');
        return true;
      }
      if (spot.id === 'house-piano') {
        if (typeof KenAudio !== 'undefined') KenAudio.playClick();
        if (pianoModal) pianoModal.classList.remove('hidden');
        return true;
      }
      if (spot.id === 'house-closet') {
        if (cb.onOpenCostumes) cb.onOpenCostumes();
        return true;
      }
      return false;
    }

    function setActive(active) {
      group.visible = !!active;
      if (active) {
        artRewardedThisVisit = false;
        refreshTrophyShelf();
        if (houseTopBar) houseTopBar.classList.remove('hidden');
      } else {
        if (houseTopBar) houseTopBar.classList.add('hidden');
        if (drawModal) drawModal.classList.add('hidden');
        if (pianoModal) pianoModal.classList.add('hidden');
      }
    }

    function isModalOpen() {
      return !!(
        (drawModal && !drawModal.classList.contains('hidden')) ||
        (pianoModal && !pianoModal.classList.contains('hidden'))
      );
    }

    function handleKeyDown(code) {
      if (!group.visible) return false;
      if (code === 'Escape') {
        if (drawModal && !drawModal.classList.contains('hidden')) { drawModal.classList.add('hidden'); return true; }
        if (pianoModal && !pianoModal.classList.contains('hidden')) { pianoModal.classList.add('hidden'); return true; }
      }
      // ピアノが開いているときは A S D F G H J K キーで演奏！
      if (pianoModal && !pianoModal.classList.contains('hidden')) {
        const keyMap = { KeyA: 'C4', KeyS: 'D4', KeyD: 'E4', KeyF: 'F4', KeyG: 'G4', KeyH: 'A4', KeyJ: 'B4', KeyK: 'C5' };
        const n = keyMap[code];
        if (n) {
          playNote(PIANO_NOTES[n], 0.42, 'triangle', 0.16);
          const el = pianoModal.querySelector('[data-note="' + n + '"]');
          if (el) { el.classList.add('pressed'); setTimeout(() => el.classList.remove('pressed'), 160); }
          return true;
        }
      }
      return false;
    }

    function update(dt, elapsed, playerObj) {
      if (!group.visible) return;
      exitRing.rotation.z = elapsed * 1.4;
      if (bedBounceCd > 0) bedBounceCd -= dt;
      if (snackCd > 0) snackCd -= dt;

      // 3Dフィギュア棚の宝石をくるくる回転
      for (let i = 0; i < trophySlots.length; i++) {
        if (trophySlots[i].mesh.visible) trophySlots[i].mesh.rotation.y = elapsed * 1.8 + i * 0.4;
      }

      // ライブ3Dテレビ画面更新（約15fpsで超軽量にアニメーション！）
      tvFrameAccum += dt;
      if (tvFrameAccum >= 0.068) {
        tvFrameAccum = 0;
        drawTvScreen(elapsed);
      }

      // ベッドぽよんジャンプ判定！（ベッドの上に着地したらトランポリンみたいに弾む！）
      if (playerObj && bedBounceCd <= 0) {
        const px = playerObj.basePos.x, pz = playerObj.basePos.z;
        if (px > BED_BOUNDS.x0 && px < BED_BOUNDS.x1 && pz > BED_BOUNDS.z0 && pz < BED_BOUNDS.z1 && playerObj.altitude > 0.35 && playerObj.altitude < 0.85 && playerObj.velY <= 0.2) {
          bedBounceCd = 0.55;
          playerObj.velY = 8.4;
          playerObj.grounded = false;
          playerObj.squash = 1.3;
          if (typeof KenAudio !== 'undefined') KenAudio.playBoing();
        }
      }
    }

    return {
      group,
      FLOOR_Y,
      START_POS,
      setActive,
      setTimeMode,
      getTimePreset: () => TIME_PRESETS[currentTimeMode] || TIME_PRESETS.day,
      refreshTrophyShelf,
      resolvePos,
      isWalkable,
      clampCameraPos,
      findNearestSpot,
      triggerSpotAction,
      openDrawModal,
      isModalOpen,
      handleKeyDown,
      update
    };
  }

  global.KenHouseInterior = {
    FLOOR_Y,
    START_POS,
    buildHouseInterior
  };
})(window);
