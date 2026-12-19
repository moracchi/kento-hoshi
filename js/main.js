/* =========================================================
   けんと星 - メインエントリー・シーン・時間切替・カメラ・入力統合
   ========================================================= */

(function () {
  'use strict';

  // Three.js が読み込まれていない場合のガード
  if (typeof THREE === 'undefined') {
    const errEl = document.getElementById('errorScreen');
    if (errEl) errEl.classList.remove('hidden');
    return;
  }

  const R = KenSphere.PLANET_RADIUS;

  // タッチデバイス（iPhone / iPad 等）判定
  const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);

  // iOS Safari の二本指ピンチズーム・ジェスチャー誤爆を完全防止
  ['gesturestart', 'gesturechange', 'gestureend'].forEach((evName) => {
    document.addEventListener(evName, (e) => e.preventDefault(), { passive: false });
  });
  // iOS Safari でキャンバス・HUDをドラッグ中にページ全体がバウンスするのを防止
  document.addEventListener('touchmove', (e) => {
    if (!e.target.closest('.modal-card, .title-card')) {
      e.preventDefault();
    }
  }, { passive: false });

  /* ---------- DOM要素 ---------- */
  const canvas = document.getElementById('canvas3d');
  const titleScreen = document.getElementById('titleScreen');
  const btnStart = document.getElementById('btnStart');
  const hud = document.getElementById('hud');

  const areaIconEl = document.getElementById('areaIcon');
  const areaNameEl = document.getElementById('areaName');
  const compassBar = document.getElementById('compassBar');
  const compassArrow = document.getElementById('compassArrow');
  const compassTarget = document.getElementById('compassTarget');

  const btnTime = document.getElementById('btnTime');
  const timeIconEl = document.getElementById('timeIcon');
  const timeLabelEl = document.getElementById('timeLabel');

  const btnCamera = document.getElementById('btnCamera');
  const camIconEl = document.getElementById('camIcon');
  const camLabelEl = document.getElementById('camLabel');

  const btnSound = document.getElementById('btnSound');
  const soundIconEl = document.getElementById('soundIcon');

  const btnHelp = document.getElementById('btnHelp');
  const helpModal = document.getElementById('helpModal');
  const btnCloseHelp = document.getElementById('btnCloseHelp');
  const btnHelpOk = document.getElementById('btnHelpOk');

  const announceBanner = document.getElementById('announceBanner');
  const announceText = document.getElementById('announceText');

  const btnTrainAction = document.getElementById('btnTrainAction');
  const trainActionText = document.getElementById('trainActionText');

  const joystickArea = document.getElementById('joystickArea');
  const joystickKnob = document.getElementById('joystickKnob');
  const btnJump = document.getElementById('btnJump');
  const btnDash = document.getElementById('btnDash');

  /* ---------- レンダラー＆シーン構築 ---------- */
  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x74c0fc);
  scene.fog = new THREE.FogExp2(0x99d6ff, 0.0022);

  const camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.15, 420);

  /* ---------- ライティング・太陽・月・星空 ---------- */
  const hemiLight = new THREE.HemisphereLight(0xd0ebff, 0x74b816, 0.85);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff9e6, 1.15);
  sunLight.position.set(110, 95, 70);
  sunLight.castShadow = true;
  // iPhone / iPad ではフレームレートと省電力を両立するためシャドウ解像度を最適化
  const shadowSize = isTouchDevice ? 1024 : 2048;
  sunLight.shadow.mapSize.set(shadowSize, shadowSize);
  sunLight.shadow.camera.near = 20;
  sunLight.shadow.camera.far = 260;
  const shadowExtent = 78;
  sunLight.shadow.camera.left = -shadowExtent;
  sunLight.shadow.camera.right = shadowExtent;
  sunLight.shadow.camera.top = shadowExtent;
  sunLight.shadow.camera.bottom = -shadowExtent;
  sunLight.shadow.bias = -0.0008;
  scene.add(sunLight);

  // 星の裏側もポップに見える柔らかいフィルライト
  const fillLight = new THREE.DirectionalLight(0xa5d8ff, 0.42);
  fillLight.position.set(-90, -70, -80);
  scene.add(fillLight);

  // 太陽と月の3Dオブジェ（空に浮かぶかわいい飾り）
  const sunMesh = new THREE.Mesh(
    new THREE.SphereGeometry(8.5, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xffe066 })
  );
  sunMesh.position.set(145, 115, 95);
  scene.add(sunMesh);

  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(6.8, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xfff3bf })
  );
  moonMesh.position.set(-140, 105, -90);
  scene.add(moonMesh);

  // 夜空に輝く星パーティクル（800個）
  const starGeo = new THREE.BufferGeometry();
  const starPositions = [];
  const starRand = KenSphere.createSeededRandom(314159);
  for (let i = 0; i < 800; i++) {
    const u = starRand() * 2 - 1;
    const theta = starRand() * Math.PI * 2;
    const rad = 185 + starRand() * 90;
    const sq = Math.sqrt(1 - u * u);
    starPositions.push(rad * sq * Math.cos(theta), rad * u, rad * sq * Math.sin(theta));
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 1.8,
    transparent: true,
    opacity: 0,
    depthWrite: false
  });
  const starField = new THREE.Points(starGeo, starMat);
  scene.add(starField);

  /* ---------- ワールド構築 ---------- */
  KenSphere.WorldRegistry.reset();
  KenInfra.buildPlanetBody(scene);
  const clouds = KenInfra.buildClouds(scene);
  const sobuLine = KenInfra.buildSobuLine(scene);
  const highway = KenInfra.buildSoundproofHighway(scene);
  KenBuildings.buildAllBuildings(scene);

  const player = new KenPlayer.SpherePlayer(scene);

  /* ---------- 昼・夕方・夜のプリセット ---------- */
  const TIME_MODES = [
    {
      key: 'day',
      icon: '☀️',
      label: 'ひる',
      bg: new THREE.Color(0x74c0fc),
      fog: new THREE.Color(0x99d6ff),
      fogDensity: 0.0018,
      hemiSky: new THREE.Color(0xd0ebff),
      hemiGround: new THREE.Color(0x74b816),
      hemiInt: 0.86,
      sunCol: new THREE.Color(0xfff9e6),
      sunInt: 1.15,
      sunPos: new THREE.Vector3(110, 95, 70),
      fillCol: new THREE.Color(0xa5d8ff),
      fillInt: 0.44,
      starOpacity: 0.0,
      nightGlow: 0.0,
      sunScale: 1.0,
      moonScale: 0.001
    },
    {
      key: 'evening',
      icon: '🌇',
      label: 'ゆう',
      bg: new THREE.Color(0xff926b),
      fog: new THREE.Color(0xffa987),
      fogDensity: 0.0024,
      hemiSky: new THREE.Color(0xffb4a2),
      hemiGround: new THREE.Color(0x6d597a),
      hemiInt: 0.72,
      sunCol: new THREE.Color(0xffb703),
      sunInt: 1.25,
      sunPos: new THREE.Vector3(140, 26, 40),
      fillCol: new THREE.Color(0x9775fa),
      fillInt: 0.36,
      starOpacity: 0.32,
      nightGlow: 0.55,
      sunScale: 1.15,
      moonScale: 0.5
    },
    {
      key: 'night',
      icon: '🌙',
      label: 'よる',
      bg: new THREE.Color(0x0d1530),
      fog: new THREE.Color(0x132046),
      fogDensity: 0.0022,
      hemiSky: new THREE.Color(0x364fc7),
      hemiGround: new THREE.Color(0x1b263b),
      hemiInt: 0.52,
      sunCol: new THREE.Color(0xa5d8ff),
      sunInt: 0.58,
      sunPos: new THREE.Vector3(-110, 90, -70),
      fillCol: new THREE.Color(0x3b5bdb),
      fillInt: 0.28,
      starOpacity: 0.95,
      nightGlow: 1.0,
      sunScale: 0.001,
      moonScale: 1.05
    }
  ];

  let timeIndex = 0;
  let currentNightGlow = 0;

  function applyTimeVisuals(dt, instant) {
    const t = TIME_MODES[timeIndex];
    const k = instant ? 1 : Math.min(1, dt * 3.2);

    scene.background.lerp(t.bg, k);
    scene.fog.color.lerp(t.fog, k);
    scene.fog.density = THREE.MathUtils.lerp(scene.fog.density, t.fogDensity, k);

    hemiLight.color.lerp(t.hemiSky, k);
    hemiLight.groundColor.lerp(t.hemiGround, k);
    hemiLight.intensity = THREE.MathUtils.lerp(hemiLight.intensity, t.hemiInt, k);

    sunLight.color.lerp(t.sunCol, k);
    sunLight.intensity = THREE.MathUtils.lerp(sunLight.intensity, t.sunInt, k);
    sunLight.position.lerp(t.sunPos, k);

    fillLight.color.lerp(t.fillCol, k);
    fillLight.intensity = THREE.MathUtils.lerp(fillLight.intensity, t.fillInt, k);

    starMat.opacity = THREE.MathUtils.lerp(starMat.opacity, t.starOpacity, k);

    const sSc = THREE.MathUtils.lerp(sunMesh.scale.x, t.sunScale, k);
    sunMesh.scale.setScalar(Math.max(0.001, sSc));
    sunMesh.visible = sSc > 0.05;

    const mSc = THREE.MathUtils.lerp(moonMesh.scale.x, t.moonScale, k);
    moonMesh.scale.setScalar(Math.max(0.001, mSc));
    moonMesh.visible = mSc > 0.05;

    // 建物窓・街灯・看板・電車の夜間発光を一斉更新
    currentNightGlow = THREE.MathUtils.lerp(currentNightGlow, t.nightGlow, k);
    const list = KenSphere.WorldRegistry.nightEmissives;
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      item.mat.emissive.copy(item.color);
      item.mat.emissiveIntensity = currentNightGlow * item.maxIntensity;
    }
  }
  applyTimeVisuals(1, true);

  function cycleTimeMode() {
    KenAudio.unlock();
    KenAudio.playTimeShift();
    timeIndex = (timeIndex + 1) % TIME_MODES.length;
    const t = TIME_MODES[timeIndex];
    timeIconEl.textContent = t.icon;
    timeLabelEl.textContent = t.label;
    showAnnounce(t.icon + ' 「' + t.label + '」の けんと星に なったよ！');
  }

  /* ---------- カメラ3モード管理 ---------- */
  const CAMERA_MODES = [
    { key: 'third', icon: '🎥', label: '3にんしょう' },
    { key: 'first', icon: '👀', label: '1にんしょう' },
    { key: 'space', icon: '🚀', label: 'うちゅう' }
  ];
  let camModeIdx = 0;
  let camPosSmooth = new THREE.Vector3();
  let camUpSmooth = player.up.clone();
  let camTargetSmooth = player.getWorldPosition();
  let camInitialized = false;

  function cycleCameraMode() {
    KenAudio.unlock();
    KenAudio.playClick();
    camModeIdx = (camModeIdx + 1) % CAMERA_MODES.length;
    const m = CAMERA_MODES[camModeIdx];
    camIconEl.textContent = m.icon;
    camLabelEl.textContent = m.label;
    if (m.key === 'first') {
      player.camPitch = 0.04;
    } else if (m.key === 'third') {
      player.camPitch = 0.34;
    }
    showAnnounce(m.icon + ' してん：' + m.label);
  }

  /* ---------- アナウンスバナー ---------- */
  let announceTimer = 0;
  function showAnnounce(text) {
    announceText.textContent = text;
    announceBanner.classList.remove('hidden');
    announceTimer = 2.6;
  }

  /* ---------- 方角コンパス（ランドマーク巡回ナビ） ---------- */
  const navTargets = KenSphere.WorldRegistry.landmarks.slice();
  let navIndex = 0;
  // 最初は「けんちゃん小学校」を案内先にしておく
  const schoolIdx = navTargets.findIndex((l) => l.id === 'school');
  if (schoolIdx >= 0) navIndex = schoolIdx;

  compassBar.addEventListener('click', () => {
    KenAudio.unlock();
    KenAudio.playClick();
    if (navTargets.length === 0) return;
    navIndex = (navIndex + 1) % navTargets.length;
  });

  /* ---------- 入力状態（PCキーボード＋タッチ/マウス＋ジョイスティック） ---------- */
  let gameStarted = false;
  const keys = {};
  let dashToggle = false;
  const joyState = { active: false, pointerId: null, x: 0, y: 0 };
  const dragState = { active: false, pointerId: null, lastX: 0, lastY: 0, velYaw: 0, velPitch: 0 };

  // キーボード
  window.addEventListener('keydown', (e) => {
    if (!gameStarted) {
      if (e.code === 'Enter' || e.code === 'Space') startGame();
      return;
    }
    keys[e.code] = true;
    if (e.code === 'Space') {
      e.preventDefault();
      KenAudio.unlock();
      player.jump();
    } else if (e.code === 'KeyE') {
      handleTrainAction();
    } else if (e.code === 'KeyC') {
      cycleCameraMode();
    } else if (e.code === 'KeyT') {
      cycleTimeMode();
    } else if (e.code === 'Escape') {
      helpModal.classList.add('hidden');
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  // キャンバス上のドラッグ・スワイプによるカメラ回転（ポインターID分離でマルチタッチ完全対応！）
  canvas.addEventListener('pointerdown', (e) => {
    if (!gameStarted) return;
    e.preventDefault();
    KenAudio.unlock();
    if (dragState.active) return;
    dragState.active = true;
    dragState.pointerId = e.pointerId;
    dragState.lastX = e.clientX;
    dragState.lastY = e.clientY;
    dragState.velYaw = 0;
    dragState.velPitch = 0;
    if (canvas.setPointerCapture) {
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!dragState.active || e.pointerId !== dragState.pointerId) return;
    e.preventDefault();
    const dx = e.clientX - dragState.lastX;
    const dy = e.clientY - dragState.lastY;
    dragState.lastX = e.clientX;
    dragState.lastY = e.clientY;

    const mode = CAMERA_MODES[camModeIdx].key;
    const yawSens = mode === 'first' ? 0.0062 : 0.0072;
    const pitchSens = 0.0052;
    const dYaw = -dx * yawSens;
    const dPitch = dy * pitchSens * (mode === 'first' ? -1 : 1);
    player.rotateCameraYaw(dYaw);
    player.rotateCameraPitch(dPitch, mode === 'first');
    // タッチスワイプの気持ちよい慣性を記録
    dragState.velYaw = dYaw;
    dragState.velPitch = dPitch;
  });

  function endCanvasDrag(e) {
    if (dragState.active && (e.pointerId === undefined || e.pointerId === dragState.pointerId)) {
      dragState.active = false;
      dragState.pointerId = null;
    }
  }
  canvas.addEventListener('pointerup', endCanvasDrag);
  canvas.addEventListener('pointercancel', endCanvasDrag);
  window.addEventListener('pointerup', endCanvasDrag);
  window.addEventListener('pointercancel', endCanvasDrag);

  // 仮想ジョイスティック（左手で移動しながら右手でカメラ操作可能！）
  function updateJoystickFromPointer(clientX, clientY) {
    const rect = joystickArea.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.34;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    joyState.x = dx / maxR;
    joyState.y = -dy / maxR; // 上が前進 (+1)
    joystickKnob.style.transform = 'translate(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px)';
  }

  joystickArea.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    KenAudio.unlock();
    if (joyState.active) return;
    joyState.active = true;
    joyState.pointerId = e.pointerId;
    if (joystickArea.setPointerCapture) {
      try { joystickArea.setPointerCapture(e.pointerId); } catch (_) {}
    }
    updateJoystickFromPointer(e.clientX, e.clientY);
  });

  joystickArea.addEventListener('pointermove', (e) => {
    if (!joyState.active || e.pointerId !== joyState.pointerId) return;
    e.preventDefault();
    e.stopPropagation();
    updateJoystickFromPointer(e.clientX, e.clientY);
  });

  function resetJoystick(e) {
    if (!joyState.active || (e.pointerId !== undefined && e.pointerId !== joyState.pointerId)) return;
    joyState.active = false;
    joyState.pointerId = null;
    joyState.x = 0;
    joyState.y = 0;
    joystickKnob.style.transform = 'translate(0px, 0px)';
  }
  joystickArea.addEventListener('pointerup', resetJoystick);
  joystickArea.addEventListener('pointercancel', resetJoystick);
  window.addEventListener('pointerup', resetJoystick);
  window.addEventListener('pointercancel', resetJoystick);
  window.addEventListener('blur', () => {
    resetJoystick({});
    endCanvasDrag({});
  });

  // ジャンプ＆ダッシュボタン（ダブルタップズーム防止付き）
  btnJump.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    KenAudio.unlock();
    player.jump();
  });

  btnDash.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    KenAudio.unlock();
    KenAudio.playClick();
    dashToggle = !dashToggle;
    btnDash.classList.toggle('active', dashToggle);
  });

  // UIボタンイベント
  btnTime.addEventListener('click', cycleTimeMode);
  btnCamera.addEventListener('click', cycleCameraMode);
  btnSound.addEventListener('click', () => {
    const muted = KenAudio.toggleMute();
    soundIconEl.textContent = muted ? '🔇' : '🔊';
  });
  btnHelp.addEventListener('click', () => {
    KenAudio.unlock();
    KenAudio.playClick();
    helpModal.classList.remove('hidden');
  });
  btnCloseHelp.addEventListener('click', () => helpModal.classList.add('hidden'));
  btnHelpOk.addEventListener('click', () => {
    KenAudio.playClick();
    helpModal.classList.add('hidden');
  });
  helpModal.addEventListener('click', (e) => {
    if (e.target === helpModal) helpModal.classList.add('hidden');
  });

  /* ---------- 総武線の乗車・降車ハンドリング ---------- */
  let nearestTrainCache = { train: null, distance: Infinity };

  function handleTrainAction() {
    KenAudio.unlock();
    if (player.ridingTrain) {
      player.exitTrain(sobuLine.railCircle);
      showAnnounce('🚶 総武線から おりたよ！');
      return;
    }
    if (nearestTrainCache.train && nearestTrainCache.distance < 11.5) {
      player.boardTrain(nearestTrainCache.train);
      showAnnounce('🚃 総武線に のったよ！ ほしを1周しよう！');
    }
  }
  btnTrainAction.addEventListener('click', handleTrainAction);

  /* ---------- スタート処理 ---------- */
  function startGame() {
    if (gameStarted) return;
    KenAudio.unlock();
    KenAudio.playTrainChime();
    gameStarted = true;
    titleScreen.classList.add('hidden');
    hud.classList.remove('hidden');
    showAnnounce('🌍 けんと星へ ようこそ！ じゆうに歩いてみてね');
  }
  btnStart.addEventListener('click', startGame);

  /* ---------- ウィンドウリサイズ・画面回転対応（iPhone / iPad対応） ---------- */
  function handleViewportResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', handleViewportResize);
  window.addEventListener('orientationchange', () => {
    setTimeout(handleViewportResize, 120);
  });

  /* ---------- HUD更新（現在地・方角ガイド・電車ボタン） ---------- */
  function updateHUD() {
    // 1. 現在地エリア判定
    if (player.ridingTrain) {
      areaIconEl.textContent = '🚃';
      areaNameEl.textContent = '総武線 じょうしゃちゅう！';
      // 駅到着アナウンス
      const tr = player.ridingTrain;
      if (tr.justStoppedAt && tr.justStoppedAt !== player.lastAnnouncedStation) {
        player.lastAnnouncedStation = tr.justStoppedAt;
        KenAudio.playTrainChime();
        showAnnounce('🚉 まもなく「' + tr.justStoppedAt + '」に とまります');
      }
    } else {
      let bestLm = null;
      let bestD = Infinity;
      const list = KenSphere.WorldRegistry.landmarks;
      for (let i = 0; i < list.length; i++) {
        const d = KenSphere.arcDistance(player.up, list[i].dir);
        if (d < list[i].areaRadius && d < bestD) {
          bestD = d;
          bestLm = list[i];
        }
      }
      if (bestLm) {
        areaIconEl.textContent = bestLm.icon;
        areaNameEl.textContent = bestLm.name;
      } else if (KenSphere.WorldRegistry.highwayCircle.distanceFromDir(player.up) < 7.5) {
        areaIconEl.textContent = '🛣️';
        areaNameEl.textContent = '防音ガラス高速の した';
      } else if (KenSphere.WorldRegistry.railCircle.distanceFromDir(player.up) < 5.5) {
        areaIconEl.textContent = '🚃';
        areaNameEl.textContent = '総武線の せんろぞい';
      } else {
        areaIconEl.textContent = '🌿';
        areaNameEl.textContent = 'けんと星の まち';
      }
    }

    // 2. 総武線乗降ボタンの表示更新（タッチ端末ではキーボード表記をすっきり省略）
    nearestTrainCache = sobuLine.findNearestTrain(player.up);
    const keySuffix = isTouchDevice ? '' : '（E）';
    if (player.ridingTrain) {
      btnTrainAction.classList.remove('hidden');
      btnTrainAction.classList.add('riding');
      trainActionText.textContent = '🚶 総武線から おりる' + keySuffix;
    } else if (nearestTrainCache.distance < 11.5) {
      btnTrainAction.classList.remove('hidden', 'riding');
      trainActionText.textContent = '🚃 総武線に のる！' + keySuffix;
    } else {
      btnTrainAction.classList.add('hidden');
    }

    // 3. 方角コンパスガイド更新
    if (navTargets.length > 0) {
      const target = navTargets[navIndex];
      const dist = Math.round(KenSphere.arcDistance(player.up, target.dir));
      compassTarget.textContent = target.icon + ' ' + target.name + 'まで ' + dist + 'm';

      // プレイヤーのカメラ前方向を基準にした方角角を計算
      const toTarget = target.dir.clone().addScaledVector(player.up, -target.dir.dot(player.up));
      if (toTarget.lengthSq() > 1e-6) {
        toTarget.normalize();
        const camRight = new THREE.Vector3().crossVectors(player.camForward, player.up).normalize();
        const fDot = toTarget.dot(player.camForward);
        const rDot = toTarget.dot(camRight);
        const angleDeg = THREE.MathUtils.radToDeg(Math.atan2(rDot, fDot));
        compassArrow.style.transform = 'rotate(' + angleDeg.toFixed(1) + 'deg)';
      }
    }
  }

  /* ---------- カメラ更新 ---------- */
  function updateCamera(dt, elapsed) {
    if (!gameStarted) {
      // タイトル画面：けんと星全体を斜め上からゆっくり周回して見せる！
      const a = elapsed * 0.16;
      const dist = R * 2.45;
      camera.position.set(
        Math.cos(a) * dist,
        Math.sin(elapsed * 0.25) * 32 + 24,
        Math.sin(a) * dist
      );
      camera.up.set(0, 1, 0);
      camera.lookAt(0, 0, 0);
      return;
    }

    const mode = CAMERA_MODES[camModeIdx].key;
    const pPos = player.getWorldPosition();
    let desiredPos = new THREE.Vector3();
    let desiredTarget = new THREE.Vector3();
    let desiredUp = player.up.clone();

    if (mode === 'first') {
      if (player.ridingTrain) {
        // 総武線の先頭運転席からの前面展望！！
        const headCar = player.ridingTrain.cars[0];
        const carFwd = new THREE.Vector3(0, 0, 1).applyQuaternion(headCar.quaternion).normalize();
        const carUp = headCar.position.clone().normalize();
        desiredPos.copy(headCar.position)
          .addScaledVector(carFwd, 2.65)
          .addScaledVector(carUp, 0.45);
        desiredTarget.copy(desiredPos)
          .addScaledVector(carFwd, 12.0)
          .addScaledVector(carUp, -1.2);
        desiredUp.copy(carUp);
      } else {
        // キャラクターの目線視点
        desiredPos.copy(pPos).addScaledVector(player.up, 1.58);
        const lookDir = player.camForward.clone().multiplyScalar(Math.cos(player.camPitch))
          .addScaledVector(player.up, Math.sin(player.camPitch))
          .normalize();
        desiredTarget.copy(desiredPos).addScaledVector(lookDir, 10.0);
      }
    } else if (mode === 'space') {
      // 宇宙からの俯瞰視点：丸い星全体とキャラ＆電車＆高速道路が一望！
      const backDist = R * 0.55;
      const upDist = R * 1.38;
      desiredPos.copy(player.up).multiplyScalar(R + upDist)
        .addScaledVector(player.camForward, -backDist);
      desiredTarget.copy(player.up).multiplyScalar(R * 0.52);
    } else {
      // 三人称視点（マリオギャラクシー風の気持ちよい斜め後ろ追従）
      const dist = player.ridingTrain ? 16.5 : 9.4;
      const pitch = player.ridingTrain ? Math.max(0.28, player.camPitch) : player.camPitch;
      const horiz = Math.cos(pitch) * dist;
      const vert = Math.sin(pitch) * dist + 1.5;

      desiredPos.copy(pPos)
        .addScaledVector(player.camForward, -horiz)
        .addScaledVector(player.up, vert);
      desiredTarget.copy(pPos)
        .addScaledVector(player.up, 1.5)
        .addScaledVector(player.camForward, 2.2);
    }

    if (!camInitialized) {
      camPosSmooth.copy(desiredPos);
      camTargetSmooth.copy(desiredTarget);
      camUpSmooth.copy(desiredUp);
      camInitialized = true;
    } else {
      const followRate = mode === 'first' ? 18 : 9.5;
      const k = Math.min(1, dt * followRate);
      camPosSmooth.lerp(desiredPos, k);
      camTargetSmooth.lerp(desiredTarget, k);
      camUpSmooth.lerp(desiredUp, Math.min(1, dt * 8.5)).normalize();
    }

    camera.position.copy(camPosSmooth);
    camera.up.copy(camUpSmooth);
    camera.lookAt(camTargetSmooth);
  }

  /* ---------- メインゲームループ ---------- */
  let lastTime = performance.now();
  let elapsed = 0;

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    elapsed += dt;

    // ワールドのアニメーション更新（タイトル中もライブで動く！）
    clouds.update(dt);
    sobuLine.update(dt, elapsed, gameStarted ? player.up : null);
    highway.update(dt);
    applyTimeVisuals(dt, false);

    // プレイ中の入力集計とプレイヤー更新
    if (gameStarted) {
      // 指を離したあとのカメラ回転にわずかな慣性をつけて滑らかに
      if (!dragState.active && (Math.abs(dragState.velYaw) > 0.0004 || Math.abs(dragState.velPitch) > 0.0004)) {
        const mode = CAMERA_MODES[camModeIdx].key;
        const damp = Math.pow(0.06, dt);
        dragState.velYaw *= damp;
        dragState.velPitch *= damp;
        player.rotateCameraYaw(dragState.velYaw);
        player.rotateCameraPitch(dragState.velPitch * 0.5, mode === 'first');
      }

      let mx = joyState.x;
      let mz = joyState.y;
      if (keys['KeyA'] || keys['ArrowLeft']) mx -= 1;
      if (keys['KeyD'] || keys['ArrowRight']) mx += 1;
      if (keys['KeyW'] || keys['ArrowUp']) mz += 1;
      if (keys['KeyS'] || keys['ArrowDown']) mz -= 1;

      const isDash = dashToggle || !!(keys['ShiftLeft'] || keys['ShiftRight']);
      player.update(dt, { moveX: mx, moveZ: mz, dash: isDash }, CAMERA_MODES[camModeIdx].key);
      updateHUD();

      // アナウンスバナーの自動非表示
      if (announceTimer > 0) {
        announceTimer -= dt;
        if (announceTimer <= 0) {
          announceBanner.classList.add('hidden');
        }
      }
    }

    updateCamera(dt, elapsed);
    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);
})();
