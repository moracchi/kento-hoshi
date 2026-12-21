/* =========================================================
   けんと星 - メインエントリー・シーン・エレベーター・秘密基地・ミニゲーム統合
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
    if (e.target.closest('.house-draw-canvas') || !e.target.closest('.modal-card, .title-card, .sch-board, .sch-cert')) {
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
  const questBanner = document.getElementById('questBanner');
  const questArrow = document.getElementById('questArrow');
  const questKicker = document.getElementById('questKicker');
  const questBannerText = document.getElementById('questBannerText');
  const coordsBox = document.getElementById('coordsBox');
  const speedoBox = document.getElementById('speedoBox');

  const btnPatPet = document.getElementById('btnPatPet');
  const petBtnIcon = document.getElementById('petBtnIcon');
  const btnWardrobe = document.getElementById('btnWardrobe');
  const questCountLabel = document.getElementById('questCountLabel');
  const btnRemoteFirework = document.getElementById('btnRemoteFirework');
  const btnMap = document.getElementById('btnMap');
  const btnShop = document.getElementById('btnShop');
  const starCountLabel = document.getElementById('starCountLabel');
  const coinCountLabel = document.getElementById('coinCountLabel');

  // メダルショップ＆ガチャモーダル
  const shopModal = document.getElementById('shopModal');
  const btnCloseShop = document.getElementById('btnCloseShop');
  const shopBalanceBadge = document.getElementById('shopBalanceBadge');
  const shopTabBtns = document.querySelectorAll('#shopModal .s-tab');
  const shopTabGacha = document.getElementById('shopTabGacha');
  const shopTabWear = document.getElementById('shopTabWear');
  const shopTabCustom = document.getElementById('shopTabCustom');
  const shopTabUse = document.getElementById('shopTabUse');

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

  const trainControlsRow = document.getElementById('trainControlsRow');
  const btnTrainHorn = document.getElementById('btnTrainHorn');
  const btnTrainAnnounce = document.getElementById('btnTrainAnnounce');
  const heliControlsRow = document.getElementById('heliControlsRow');
  const btnHeliUp = document.getElementById('btnHeliUp');
  const btnHeliDown = document.getElementById('btnHeliDown');
  const btnHeliCam = document.getElementById('btnHeliCam');
  const btnQuestAction = document.getElementById('btnQuestAction');
  const questActionText = document.getElementById('questActionText');
  const btnSpotAction = document.getElementById('btnSpotAction');
  const spotActionText = document.getElementById('spotActionText');
  const btnTrainAction = document.getElementById('btnTrainAction');
  const trainActionText = document.getElementById('trainActionText');

  const joystickArea = document.getElementById('joystickArea');
  const joystickKnob = document.getElementById('joystickKnob');
  const btnJump = document.getElementById('btnJump');
  const btnDash = document.getElementById('btnDash');

  // エレベーター関連モーダル
  const elevatorModal = document.getElementById('elevatorModal');
  const btnCloseElev = document.getElementById('btnCloseElev');
  const elevCurrentText = document.getElementById('elevCurrentText');
  const tagNorth = document.getElementById('tagNorth');
  const tagCore = document.getElementById('tagCore');
  const tagSouth = document.getElementById('tagSouth');
  const elevFloorBtns = document.querySelectorAll('#elevatorModal .elev-floor-btn');

  const elevatorRideOverlay = document.getElementById('elevatorRideOverlay');
  const elevRideTitle = document.getElementById('elevRideTitle');
  const elevRideLayer = document.getElementById('elevRideLayer');
  const elevRideDepth = document.getElementById('elevRideDepth');
  const elevProgressBar = document.getElementById('elevProgressBar');
  const elevCabinDot = document.getElementById('elevCabinDot');

  // 高速道路IC選択モーダル
  const icModal = document.getElementById('icModal');
  const icModalTitle = document.getElementById('icModalTitle');
  const btnCloseIc = document.getElementById('btnCloseIc');
  const btnStartFreeDrive = document.getElementById('btnStartFreeDrive');
  const btnStartHwyGame = document.getElementById('btnStartHwyGame');
  const btnWalkHighway = document.getElementById('btnWalkHighway');

  // おつかい・きせかえ・ペット・アイテムモーダル
  const questModal = document.getElementById('questModal');
  const btnCloseQuest = document.getElementById('btnCloseQuest');
  const questTabBtns = document.querySelectorAll('#questModal .q-tab');
  const questTabQuests = document.getElementById('questTabQuests');
  const questTabCostumes = document.getElementById('questTabCostumes');
  const questTabPet = document.getElementById('questTabPet');
  const questTabItems = document.getElementById('questTabItems');

  // クエスト達成お祝いモーダル
  const questClearModal = document.getElementById('questClearModal');
  const qclearQuestName = document.getElementById('qclearQuestName');
  const qclearCostume = document.getElementById('qclearCostume');
  const qclearItem = document.getElementById('qclearItem');
  const qclearItemDesc = document.getElementById('qclearItemDesc');
  const qclearCoins = document.getElementById('qclearCoins');
  const btnCloseQuestClear = document.getElementById('btnCloseQuestClear');

  // 🏙️ けんちゃんツインタワー モーダル＆記念フォトモード
  const twinTowerModal = document.getElementById('twinTowerModal');
  const btnCloseTwin = document.getElementById('btnCloseTwin');
  const twinLightStatus = document.getElementById('twinLightStatus');
  const btnTwinRoof = document.getElementById('btnTwinRoof');
  const btnTwinGame = document.getElementById('btnTwinGame');
  const btnTwinLight = document.getElementById('btnTwinLight');
  const btnTwinFountain = document.getElementById('btnTwinFountain');
  const btnTwinPhoto = document.getElementById('btnTwinPhoto');
  const towerPhotoOverlay = document.getElementById('towerPhotoOverlay');
  const towerPhotoFlash = document.getElementById('towerPhotoFlash');
  const towerPhotoCaption = document.getElementById('towerPhotoCaption');
  const btnPhotoTime = document.getElementById('btnPhotoTime');
  const btnPhotoLight = document.getElementById('btnPhotoLight');
  const btnPhotoSnap = document.getElementById('btnPhotoSnap');
  const btnPhotoExit = document.getElementById('btnPhotoExit');

  // スポット＆スター手帳モーダル
  const mapModal = document.getElementById('mapModal');
  const btnCloseMap = document.getElementById('btnCloseMap');
  const mapStarSummary = document.getElementById('mapStarSummary');
  const mapWarpHint = document.getElementById('mapWarpHint');
  const mapSpotsTitle = document.getElementById('mapSpotsTitle');
  const mapGamesList = document.getElementById('mapGamesList');
  const mapSpotsList = document.getElementById('mapSpotsList');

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

  // 地上ワールド一式をまとめるグループ（秘密基地入場時に切り替え）
  const surfaceGroup = new THREE.Group();
  scene.add(surfaceGroup);

  /* ---------- 地上ライティング・太陽・月・星空 ---------- */
  const hemiLight = new THREE.HemisphereLight(0xd0ebff, 0x74b816, 0.85);
  surfaceGroup.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff9e6, 1.15);
  sunLight.position.set(110, 95, 70);
  sunLight.castShadow = true;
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
  surfaceGroup.add(sunLight);

  const fillLight = new THREE.DirectionalLight(0xa5d8ff, 0.42);
  fillLight.position.set(-90, -70, -80);
  surfaceGroup.add(fillLight);

  const sunMesh = new THREE.Mesh(
    new THREE.SphereGeometry(8.5, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xffe066 })
  );
  sunMesh.position.set(145, 115, 95);
  surfaceGroup.add(sunMesh);

  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(6.8, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xfff3bf })
  );
  moonMesh.position.set(-140, 105, -90);
  surfaceGroup.add(moonMesh);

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
  surfaceGroup.add(starField);

  /* ---------- 地上ワールド＆星の中心ひみつきち構築 ---------- */
  KenSphere.WorldRegistry.reset();
  KenInfra.buildPlanetBody(surfaceGroup);
  const clouds = KenInfra.buildClouds(surfaceGroup);
  const sobuLine = KenInfra.buildSobuLine(surfaceGroup);
  const highway = KenInfra.buildSoundproofHighway(surfaceGroup);
  const twinTowers = KenTwinTowers.buildTwinTowers(surfaceGroup, {
    onEarnCoins: function (amount) {
      miniGames.addCoins(amount || 1);
    },
    onAnnounce: function (msg) {
      showAnnounce(msg);
    }
  });
  const heliSystem = KenHeliMonument.buildHeliSystem(surfaceGroup, {
    onEarnCoins: function (amount) {
      miniGames.addCoins(amount || 1);
    },
    onAnnounce: function (msg) {
      showAnnounce(msg);
    }
  });
  const sharpenerMonument = KenHeliMonument.buildPencilSharpenerMonument(surfaceGroup);
  const buildings = KenBuildings.buildAllBuildings(surfaceGroup);

  const secretBase = KenSecretBase.buildSecretBase(scene);
  const undergroundShaft = KenSecretBase.buildUndergroundShaft(scene);
  const player = new KenPlayer.SpherePlayer(scene);
  const pet = new KenPet.CompanionPet(scene);

  const schoolInterior = KenSchoolInterior.buildSchoolInterior(scene, {
    onExitSchool: function () {
      exitSchoolInterior();
    },
    onEarnCoins: function (amount) {
      miniGames.addCoins(amount || 1);
    },
    onOpenSpeedMath: function () {
      resetJoystick({});
      miniGames.open('school');
    },
    onAdventureFinish: function (res) {
      if (res) {
        miniGames.recordExternalResult('school3d', res.score || 300, !!res.cleared, res.bonusCoins || 15);
      }
    },
    onResetCamera: function () {
      camInitialized = false;
    }
  });

  function enterSchoolInterior() {
    if (player.worldMode === 'school-interior') return;
    KenAudio.unlock();
    KenAudio.playDepartureMelody(1);
    resetJoystick({});
    surfaceGroup.visible = false;
    secretBase.setActive(false);
    if (houseInterior) houseInterior.setActive(false);
    document.body.classList.remove('in-house');
    schoolInterior.setTimeMode(TIME_MODES[timeIndex].key);
    schoolInterior.setActive(true);
    const sp = schoolInterior.START_POS;
    player.enterSchoolInterior(sp.x, sp.z, sp.dirX, sp.dirZ);
    document.body.classList.add('in-school');
    applyTimeVisuals(1, true);
    camInitialized = false;
    const tKey = TIME_MODES[timeIndex].key;
    showAnnounce(
      tKey === 'night'
        ? '🌙 よるの けんちゃん小学校へ ようこそ！ ともだちは 下校して せんせいたちだけ のこっているよ！'
        : (tKey === 'evening'
          ? '🌇 ゆうがたの けんちゃん小学校へ ようこそ！ まどから ゆうやけが きれいだよ！'
          : '🏫 けんちゃん小学校へ ようこそ！ 全11エリアを たんけんしよう！')
    );
  }

  function exitSchoolInterior() {
    if (player.worldMode !== 'school-interior') return;
    KenAudio.unlock();
    KenAudio.playTrainExit();
    resetJoystick({});
    schoolInterior.setActive(false);
    document.body.classList.remove('in-school', 'school-adventure');
    surfaceGroup.visible = true;
    const sc = buildings.school;
    if (sc && sc.exitDir) {
      player.teleportToPlanet(sc.exitDir, sc.forward);
    } else {
      const lm = KenSphere.WorldRegistry.landmarks.find((l) => l.id === 'school');
      if (lm) {
        const b = KenSphere.buildTangentBasis(lm.dir, 0);
        const safeDir = lm.dir.clone().multiplyScalar(R).addScaledVector(b.forward, 4.5).normalize();
        player.teleportToPlanet(safeDir, b.forward);
      }
    }
    applyTimeVisuals(1, true);
    camInitialized = false;
    showAnnounce('🌍 けんちゃん小学校から けんと星へ でたよ！');
  }

  let houseInterior = null;

  function enterHouseInterior() {
    if (!houseInterior || player.worldMode === 'house-interior') return;
    KenAudio.unlock();
    KenAudio.playDepartureMelody(0);
    resetJoystick({});
    surfaceGroup.visible = false;
    secretBase.setActive(false);
    schoolInterior.setActive(false);
    document.body.classList.remove('in-school', 'school-adventure');
    houseInterior.setTimeMode(TIME_MODES[timeIndex].key);
    houseInterior.setActive(true);
    const sp = houseInterior.START_POS;
    player.enterHouseInterior(sp.x, sp.z, sp.dirX, sp.dirZ);
    document.body.classList.add('in-house');
    applyTimeVisuals(1, true);
    camInitialized = false;
    showAnnounce('🏠 けんちゃん家へ ようこそ！ 🎨おえかき・📺TV・🛏️ベッド・🎹ピアノであそべるよ！');
  }

  function exitHouseInterior() {
    if (!houseInterior || player.worldMode !== 'house-interior') return;
    KenAudio.unlock();
    KenAudio.playTrainExit();
    resetJoystick({});
    houseInterior.setActive(false);
    document.body.classList.remove('in-house');
    surfaceGroup.visible = true;
    const hs = buildings.house;
    if (hs && hs.exitDir) {
      player.teleportToPlanet(hs.exitDir, hs.forward);
    } else {
      const lm = KenSphere.WorldRegistry.landmarks.find((l) => l.id === 'kenchan-house');
      if (lm) {
        const b = KenSphere.buildTangentBasis(lm.dir, 0);
        const safeDir = lm.dir.clone().multiplyScalar(R).addScaledVector(b.forward, 5.2).normalize();
        player.teleportToPlanet(safeDir, b.right);
      }
    }
    applyTimeVisuals(1, true);
    camInitialized = false;
    showAnnounce('🌍 けんちゃん家から けんと星へ でたよ！');
  }

  function syncPetUI() {
    if (!btnPatPet || !petBtnIcon) return;
    if (pet.type === 'none') {
      btnPatPet.classList.add('hidden');
    } else {
      btnPatPet.classList.remove('hidden');
      const icons = { dog: '🐶', robo: '🤖', cat: '🐱', dragon: '🐉' };
      petBtnIcon.textContent = icons[pet.type] || '🐶';
    }
  }
  syncPetUI();

  if (btnPatPet) {
    btnPatPet.addEventListener('click', () => {
      KenAudio.unlock();
      const msg = pet.pat();
      if (msg) showAnnounce(msg);
    });
  }

  /* ---------- おつかいクエスト＆きせかえ・アイテム管理＆メダルショップ ---------- */
  const shopMgr = new KenShop.ShopManager();
  const questMgr = new KenQuests.QuestManager(surfaceGroup, secretBase.group);

  function syncQuestAndPlayer() {
    player.applyCostume(questMgr.state.equippedCostume);
    player.setItems(questMgr.getItemFlags());
    player.setShopPerks(shopMgr.getActivePerks());
    if (houseInterior) houseInterior.refreshTrophyShelf();
    if (questCountLabel) {
      questCountLabel.textContent = questMgr.state.completed.length + '/' + KenQuests.QUESTS.length;
    }
    if (btnRemoteFirework) {
      btnRemoteFirework.classList.toggle('hidden', !questMgr.hasItem('fireworkRemote'));
    }
  }
  questMgr.onChange = syncQuestAndPlayer;
  shopMgr.onChange = syncQuestAndPlayer;
  syncQuestAndPlayer();

  /* ---------- ミニゲーム管理＆スター進捗同期 ---------- */
  const miniGames = new KenMiniGames.MiniGameManager();

  function syncStarUI(stats) {
    if (starCountLabel) {
      starCountLabel.textContent = stats.clearedCount + '/' + stats.total;
    }
    if (coinCountLabel) {
      coinCountLabel.textContent = String(stats.coins || 0);
    }
    if (shopBalanceBadge) {
      shopBalanceBadge.textContent = '🪙 もっているメダル：' + (stats.coins || 0) + 'まい';
    }
    secretBase.refreshBoard(stats);
  }
  miniGames.onProgressChange = syncStarUI;
  miniGames.onClose = function () {
    if (sharpenerMonument) sharpenerMonument.triggerCelebrationSpin();
  };
  syncStarUI(miniGames.getStats());

  houseInterior = KenHouseInterior.buildHouseInterior(scene, {
    onExitHouse: function () {
      exitHouseInterior();
    },
    onEarnCoins: function (amount) {
      miniGames.addCoins(amount || 1);
    },
    onAnnounce: function (msg) {
      showAnnounce(msg);
    },
    getStats: function () {
      return miniGames.getStats();
    },
    getGachaMap: function () {
      return shopMgr.state.gacha;
    },
    onRestInBed: function () {
      timeIndex = (timeIndex + 1) % TIME_MODES.length;
      const t = TIME_MODES[timeIndex];
      timeIconEl.textContent = t.icon;
      timeLabelEl.textContent = t.label;
      schoolInterior.setTimeMode(t.key);
      houseInterior.setTimeMode(t.key);
      twinTowers.setTimeMode(t.key);
      heliSystem.setTimeMode(t.key);
      applyTimeVisuals(1, true);
      player.activateSpeedBoost(20);
      if (t.key === 'day') {
        miniGames.addCoins(2);
        showAnnounce('☀️ おはよう！ ぐっすり寝て げんき100%！ 20びょうスピードUP & 🪙+2！');
      } else if (t.key === 'evening') {
        showAnnounce('🌇 おひるねしたら ゆうがたになったよ！ 20びょうスピードUP!!');
      } else {
        showAnnounce('🌙 よるになったよ！ あったかいナイトランプが てらしてくれるよ♪');
      }
    },
    onEatSnack: function () {
      player.activateSpeedBoost(20);
      if (pet.type !== 'none') pet.pat();
      showAnnounce('🍰 いちごケーキ＆ジュース おいしい！ 20びょう間 スピードUP!!');
    },
    onOpenShop: function (tab) {
      openShopModal(tab || 'gacha');
    },
    onOpenCostumes: function () {
      openQuestModal('costumes');
    }
  });

  /* ---------- 🪙 メダルショップ＆ガチャ モーダル ---------- */
  let currentShopTab = 'gacha';
  let lastGachaResult = null;

  function useShopConsumable(item) {
    if (item.schoolAdventureOnly && !(player.worldMode === 'school-interior' && schoolInterior.isAdventureActive())) {
      KenAudio.playWrong();
      showAnnounce('🏫 「3Dさんすう学校 大ぼうけん！」のプレイ中に使えるよ！');
      return;
    }
    if (item.id === 'petTreat' && pet.type === 'none') {
      KenAudio.playWrong();
      showAnnounce('🐾 まずはペットを「おやすみ中」以外にしてね！');
      return;
    }
    if (!miniGames.spendCoins(item.price)) {
      KenAudio.playWrong();
      showAnnounce('🪙 メダルが たりないよ！（あと ' + (item.price - miniGames.getCoins()) + 'まい）');
      return;
    }
    KenAudio.playPurchase();
    if (shopModal) shopModal.classList.add('hidden');
    if (item.id === 'megaFirework') {
      if (player.worldMode === 'school-interior') {
        schoolInterior.triggerPartyConfetti();
        setTimeout(() => schoolInterior.triggerPartyConfetti(), 450);
        showAnnounce('🎆 校内で 特大スタークラッカー れんぱつ！');
      } else if (player.worldMode === 'house-interior') {
        KenAudio.playFanfare();
        showAnnounce('🎉 おへやで スターパーティー花火を うちあげたよ！');
      } else if (player.worldMode === 'secret-base') {
        secretBase.cycleTheme();
        KenAudio.playFanfare();
        showAnnounce('🎆 ひみつきち スターパーティー発動！');
      } else {
        buildings.launchFireworks(player.up);
        setTimeout(() => buildings.launchFireworks(player.up), 550);
        showAnnounce('🎆 スター大はなび 5れんぱつ打ち上げ！！');
      }
    } else if (item.id === 'ultraDash') {
      player.activateSpeedBoost(30);
      KenAudio.playSuperJump();
      showAnnounce('⚡ ウルトラダッシュ発動！ 30びょう間 スピード爆上がり！！');
    } else if (item.id === 'petTreat') {
      const msg = pet.pat(true);
      if (msg) showAnnounce(msg);
    } else if (item.id === 'schoolRainbowCard') {
      schoolInterior.giveShopRainbowCard();
      showAnnounce('🌈 にじいろカードを 1まい ゲットしたよ！');
    }
  }

  function renderShopModal() {
    if (!shopModal) return;
    const coins = miniGames.getCoins();
    if (shopBalanceBadge) shopBalanceBadge.textContent = '🪙 もっているメダル：' + coins + 'まい';
    shopTabBtns.forEach((b) => b.classList.toggle('active', b.dataset.stab === currentShopTab));
    shopTabGacha.classList.toggle('hidden', currentShopTab !== 'gacha');
    shopTabWear.classList.toggle('hidden', currentShopTab !== 'wear');
    shopTabCustom.classList.toggle('hidden', currentShopTab !== 'custom');
    shopTabUse.classList.toggle('hidden', currentShopTab !== 'use');

    // 1. 🎰 メダルガチャ＆図鑑タブ
    if (currentShopTab === 'gacha') {
      const gotCount = shopMgr.getGachaCount();
      const totalFig = KenShop.GACHA_FIGURES.length;
      const canRoll = coins >= KenShop.GACHA_COST;
      let resHtml = '';
      if (lastGachaResult) {
        const fg = lastGachaResult.figure;
        const rCls = 'rarity-' + fg.rarity;
        resHtml =
          '<div class="gacha-result ' + rCls + '">' +
            '<div class="gr-top">' +
              '<span class="gr-badge ' + rCls + '">' + fg.rarity + '</span>' +
              (lastGachaResult.isNew ? '<span class="gr-new">✨ NEW!</span>' : '<span class="gr-dupe">かぶり還元 🪙+' + lastGachaResult.refund + '</span>') +
            '</div>' +
            '<div class="gr-icon">' + fg.icon + '</div>' +
            '<div class="gr-name">' + fg.name + '</div>' +
            '<div class="gr-desc">' + fg.desc + '</div>' +
            (lastGachaResult.completeBonus ? '<div class="gr-comp">🎉 ぜんぶコンプリート！ 🪙+' + lastGachaResult.completeBonus + 'ボーナス！</div>' : '') +
          '</div>';
      }
      shopTabGacha.innerHTML =
        '<div class="gacha-hero">' +
          '<div class="gacha-title">🎰 けんと星 メダルガチャ</div>' +
          '<p class="gacha-sub">ハズレなし！ 全' + totalFig + '種のけんと星フィギュアをあつめよう！<br>かぶっても 🪙+' + KenShop.DUPE_REFUND + 'まい キャッシュバック！</p>' +
          '<button id="btnRollGacha" class="btn-gacha-roll"' + (canRoll ? '' : ' disabled') + '>🎰 1回 まわす！（🪙 ' + KenShop.GACHA_COST + 'まい）</button>' +
          resHtml +
        '</div>' +
        '<div class="shop-sec-title">🏆 フィギュア図鑑（' + gotCount + ' / ' + totalFig + '）</div>' +
        '<div class="gacha-grid">' +
          KenShop.GACHA_FIGURES.map((f) => {
            const cnt = shopMgr.state.gacha[f.id] || 0;
            return '<div class="gacha-cell ' + (cnt > 0 ? 'owned rarity-' + f.rarity : 'locked') + '" title="' + (cnt > 0 ? f.name + '：' + f.desc : '未入手') + '">' +
              '<span class="gc-rar">' + f.rarity + '</span>' +
              '<span class="gc-ic">' + (cnt > 0 ? f.icon : '❓') + '</span>' +
              '<span class="gc-nm">' + (cnt > 0 ? f.name : '？？？') + '</span>' +
              (cnt > 1 ? '<span class="gc-cnt">×' + cnt + '</span>' : '') +
            '</div>';
          }).join('') +
        '</div>';
      const rollBtn = document.getElementById('btnRollGacha');
      if (rollBtn) {
        rollBtn.addEventListener('click', () => {
          KenAudio.unlock();
          const res = shopMgr.rollGacha(miniGames);
          if (!res.ok) {
            KenAudio.playWrong();
            showAnnounce('🪙 メダルが たりないよ！');
            return;
          }
          KenAudio.playGachaRoll();
          if (res.figure.rarity === 'SSR' || res.figure.rarity === 'SR') {
            setTimeout(() => KenAudio.playFanfare(), 420);
          }
          lastGachaResult = res;
          renderShopModal();
        });
      }
    }

    // 2. 👕 とくべつ 3Dきせかえ＆ペットタブ
    if (currentShopTab === 'wear') {
      shopTabWear.innerHTML = '<div class="shop-sec-title">👕 ショップ限定 3Dきせかえ</div>';
      KenShop.SHOP_COSTUMES.forEach((c) => {
        const owned = shopMgr.hasCostume(c.id);
        const equipped = questMgr.state.equippedCostume === c.id;
        const row = document.createElement('div');
        row.className = 'shop-row' + (equipped ? ' active' : (owned ? ' owned' : ''));
        row.innerHTML =
          '<div class="sr-ic">' + c.icon + '</div>' +
          '<div class="sr-info"><div class="sr-nm">' + c.name + '</div><div class="sr-desc">' + c.desc + '</div></div>' +
          '<button class="sr-btn ' + (equipped ? 'equipped' : (owned ? 'equip' : (coins >= c.price ? 'buy' : 'poor'))) + '">' +
            (equipped ? 'きがえ中' : (owned ? 'きがえる' : '🪙 ' + c.price)) +
          '</button>';
        row.querySelector('.sr-btn').addEventListener('click', () => {
          KenAudio.unlock();
          if (owned) {
            KenAudio.playTimeShift();
            questMgr.equipCostume(c.id, true);
            showAnnounce('👕 「' + c.name + '」に きがえたよ！');
          } else {
            const res = shopMgr.buyCostume(c.id, miniGames);
            if (!res.ok) { KenAudio.playWrong(); showAnnounce('🪙 メダルが たりないよ！'); return; }
            KenAudio.playPurchase();
            questMgr.equipCostume(c.id, true);
            showAnnounce('🎉 「' + c.name + '」を ゲットして きがえたよ！');
          }
          renderShopModal();
        });
        shopTabWear.appendChild(row);
      });

      const pTitle = document.createElement('div');
      pTitle.className = 'shop-sec-title';
      pTitle.textContent = '🐾 ショップ限定 3Dペット';
      shopTabWear.appendChild(pTitle);

      KenShop.SHOP_PETS.forEach((p) => {
        const owned = shopMgr.hasPet(p.id);
        const active = pet.type === p.id;
        const row = document.createElement('div');
        row.className = 'shop-row' + (active ? ' active' : (owned ? ' owned' : ''));
        row.innerHTML =
          '<div class="sr-ic">' + p.icon + '</div>' +
          '<div class="sr-info"><div class="sr-nm">' + p.name + '</div><div class="sr-desc">' + p.desc + '</div></div>' +
          '<button class="sr-btn ' + (active ? 'equipped' : (owned ? 'equip' : (coins >= p.price ? 'buy' : 'poor'))) + '">' +
            (active ? 'いっしょ！' : (owned ? 'よぶ' : '🪙 ' + p.price)) +
          '</button>';
        row.querySelector('.sr-btn').addEventListener('click', () => {
          KenAudio.unlock();
          if (owned) {
            pet.setPetType(p.id);
            syncPetUI();
            const msg = pet.pat();
            if (msg) showAnnounce(msg);
          } else {
            const res = shopMgr.buyPet(p.id, miniGames);
            if (!res.ok) { KenAudio.playWrong(); showAnnounce('🪙 メダルが たりないよ！'); return; }
            KenAudio.playPurchase();
            pet.setPetType(p.id);
            syncPetUI();
            const msg = pet.pat();
            showAnnounce('🎉 ' + p.name + ' が なかまに なったよ！ ' + (msg || ''));
          }
          renderShopModal();
        });
        shopTabWear.appendChild(row);
      });
    }

    // 3. 🚗 マイカー塗装＆スーパー効果タブ
    if (currentShopTab === 'custom') {
      shopTabCustom.innerHTML = '<div class="shop-sec-title">✨ 3Dスーパーこうか（ON/OFFできるよ）</div>';
      KenShop.SHOP_PERKS.forEach((pk) => {
        const owned = shopMgr.hasPerk(pk.id);
        const active = shopMgr.isPerkActive(pk.id);
        const row = document.createElement('div');
        row.className = 'shop-row' + (active ? ' active' : (owned ? ' owned' : ''));
        row.innerHTML =
          '<div class="sr-ic">' + pk.icon + '</div>' +
          '<div class="sr-info"><div class="sr-nm">' + pk.name + '</div><div class="sr-desc">' + pk.desc + '</div></div>' +
          '<button class="sr-btn ' + (active ? 'equipped' : (owned ? 'equip' : (coins >= pk.price ? 'buy' : 'poor'))) + '">' +
            (owned ? (active ? 'ON 中' : 'OFF') : '🪙 ' + pk.price) +
          '</button>';
        row.querySelector('.sr-btn').addEventListener('click', () => {
          KenAudio.unlock();
          const res = shopMgr.buyOrTogglePerk(pk.id, miniGames);
          if (!res.ok) { KenAudio.playWrong(); showAnnounce('🪙 メダルが たりないよ！'); return; }
          if (res.bought) {
            KenAudio.playPurchase();
            showAnnounce('✨ 「' + pk.name + '」を ゲットしたよ！');
          } else {
            KenAudio.playClick();
            showAnnounce(pk.icon + ' ' + pk.name + '：' + (res.active ? 'ON' : 'OFF'));
          }
          renderShopModal();
        });
        shopTabCustom.appendChild(row);
      });

      const cTitle = document.createElement('div');
      cTitle.className = 'shop-sec-title';
      cTitle.textContent = '🚗 マイカー ペイント（高速ドライブで変身！）';
      shopTabCustom.appendChild(cTitle);

      KenShop.CAR_PAINTS.forEach((cp) => {
        const owned = shopMgr.hasCarPaint(cp.id);
        const equipped = shopMgr.state.equippedCarPaint === cp.id;
        const row = document.createElement('div');
        row.className = 'shop-row' + (equipped ? ' active' : (owned ? ' owned' : ''));
        row.innerHTML =
          '<div class="sr-swatch" style="background:' + cp.color + '">' + cp.icon + '</div>' +
          '<div class="sr-info"><div class="sr-nm">' + cp.name + '</div><div class="sr-desc">' + cp.desc + '</div></div>' +
          '<button class="sr-btn ' + (equipped ? 'equipped' : (owned ? 'equip' : (coins >= cp.price ? 'buy' : 'poor'))) + '">' +
            (equipped ? 'そうび中' : (owned ? 'ぬりかえ' : '🪙 ' + cp.price)) +
          '</button>';
        row.querySelector('.sr-btn').addEventListener('click', () => {
          KenAudio.unlock();
          const res = shopMgr.buyOrEquipCarPaint(cp.id, miniGames);
          if (!res.ok) { KenAudio.playWrong(); showAnnounce('🪙 メダルが たりないよ！'); return; }
          if (res.bought) KenAudio.playPurchase();
          else KenAudio.playTimeShift();
          showAnnounce('🚗 マイカーを「' + cp.name + '」に ぬりかえたよ！');
          renderShopModal();
        });
        shopTabCustom.appendChild(row);
      });
    }

    // 4. 🎉 いつでも使えるお楽しみアイテムタブ
    if (currentShopTab === 'use') {
      shopTabUse.innerHTML = '<div class="shop-sec-title">🎉 いつでも使える お楽しみアイテム</div>';
      const inAdv = player.worldMode === 'school-interior' && schoolInterior.isAdventureActive();
      KenShop.SHOP_CONSUMABLES.forEach((it) => {
        const avail = (!it.schoolAdventureOnly || inAdv) && coins >= it.price;
        const row = document.createElement('div');
        row.className = 'shop-row';
        row.innerHTML =
          '<div class="sr-ic">' + it.icon + '</div>' +
          '<div class="sr-info">' +
            '<div class="sr-nm">' + it.name + '</div>' +
            '<div class="sr-desc">' + it.desc + (it.schoolAdventureOnly && !inAdv ? '（※3Dさんすう大ぼうけん中に使えます）' : '') + '</div>' +
          '</div>' +
          '<button class="sr-btn ' + (avail ? 'buy' : 'poor') + '">🪙 ' + it.price + '</button>';
        row.querySelector('.sr-btn').addEventListener('click', () => {
          KenAudio.unlock();
          useShopConsumable(it);
        });
        shopTabUse.appendChild(row);
      });
    }
  }

  function openShopModal(tab) {
    KenAudio.unlock();
    KenAudio.playClick();
    if (tab) currentShopTab = tab;
    renderShopModal();
    if (shopModal) shopModal.classList.remove('hidden');
  }

  if (btnShop) btnShop.addEventListener('click', () => openShopModal());
  if (btnCloseShop) btnCloseShop.addEventListener('click', () => shopModal.classList.add('hidden'));
  if (shopModal) {
    shopModal.addEventListener('click', (e) => {
      if (e.target === shopModal) shopModal.classList.add('hidden');
    });
  }
  shopTabBtns.forEach((b) => {
    b.addEventListener('click', () => {
      KenAudio.playClick();
      currentShopTab = b.dataset.stab;
      renderShopModal();
    });
  });

  // クエストクリア時のごほうびお祝いモーダル＆コイン加算
  questMgr.onQuestComplete = function (info) {
    miniGames.addCoins(info.quest.coinReward || 15);
    if (qclearQuestName) qclearQuestName.textContent = info.quest.icon + ' ' + info.quest.title;
    if (qclearCostume && info.costume) qclearCostume.textContent = info.costume.icon + ' ' + info.costume.name;
    if (qclearItem && info.item) qclearItem.textContent = info.item.icon + ' ' + info.item.name;
    if (qclearItemDesc && info.item) qclearItemDesc.textContent = info.item.desc;
    if (qclearCoins) qclearCoins.textContent = '🪙 +' + (info.quest.coinReward || 15) + ' ほしコイン ゲット！';
    if (questClearModal) questClearModal.classList.remove('hidden');
  };

  /* ---------- おつかい・きせかえ・アイテムモーダル ---------- */
  let currentQuestTab = 'quests';

  function renderQuestModal() {
    questTabBtns.forEach((b) => b.classList.toggle('active', b.dataset.qtab === currentQuestTab));
    questTabQuests.classList.toggle('hidden', currentQuestTab !== 'quests');
    questTabCostumes.classList.toggle('hidden', currentQuestTab !== 'costumes');
    if (questTabPet) questTabPet.classList.toggle('hidden', currentQuestTab !== 'pet');
    questTabItems.classList.toggle('hidden', currentQuestTab !== 'items');

    // 1. おつかいタブ
    questTabQuests.innerHTML = '';
    KenQuests.QUESTS.forEach((q) => {
      const done = questMgr.state.completed.includes(q.id);
      const isAct = questMgr.state.activeId === q.id;
      const cos = KenQuests.COSTUMES.find((c) => c.id === q.rewardCostume);
      const it = KenQuests.ITEMS.find((i) => i.id === q.rewardItem);
      const row = document.createElement('div');
      row.className = 'quest-row' + (done ? ' done' : (isAct ? ' active' : ''));
      const stepText = done
        ? '✅ クリアずみ！'
        : (isAct ? '▶ ' + q.steps[questMgr.state.step].guide : '① ' + q.steps[0].locationName + ' → ② ' + q.steps[1].locationName);
      row.innerHTML =
        '<div class="qr-icon">' + q.icon + '</div>' +
        '<div class="qr-info">' +
          '<div class="qr-title">' + q.title + '</div>' +
          '<div class="qr-step">' + stepText + '</div>' +
          '<div class="qr-rew">ごほうび：' + (cos ? cos.icon + cos.name : '') + ' ／ ' + (it ? it.icon + it.name : '') + '</div>' +
        '</div>' +
        '<button class="qr-btn ' + (done ? 'done' : (isAct ? 'equipped' : '')) + '">' +
          (done ? 'クリア' : (isAct ? '進行中' : 'うける')) +
        '</button>';
      const btn = row.querySelector('.qr-btn');
      if (!done && !isAct && btn) {
        btn.addEventListener('click', () => {
          KenAudio.playClick();
          questMgr.selectQuest(q.id);
          renderQuestModal();
          showAnnounce('📜 おつかい「' + q.title + '」を はじめたよ！');
        });
      }
      questTabQuests.appendChild(row);
    });

    // 2. きせかえタブ（おつかい報酬＋メダルショップ限定3Dきせかえも表示！）
    questTabCostumes.innerHTML = '';
    const cGrid = document.createElement('div');
    cGrid.className = 'costume-grid';
    const allCostumes = KenQuests.COSTUMES.map((c) => Object.assign({ source: 'quest' }, c))
      .concat(KenShop.SHOP_COSTUMES.map((c) => Object.assign({ source: 'shop' }, c)));
    allCostumes.forEach((c) => {
      const unlocked = c.source === 'shop'
        ? shopMgr.hasCostume(c.id)
        : questMgr.state.unlockedCostumes.includes(c.id);
      const equipped = questMgr.state.equippedCostume === c.id;
      const card = document.createElement('button');
      card.className = 'costume-card' + (equipped ? ' equipped' : '') + (!unlocked ? ' locked' : '');
      card.innerHTML =
        '<div class="cc-icon">' + (unlocked ? c.icon : (c.source === 'shop' ? '🪙' : '🔒')) + '</div>' +
        '<div class="cc-name">' + (unlocked ? c.name : (c.source === 'shop' ? c.name : '？？？')) + '</div>' +
        '<div class="cc-desc">' + (unlocked ? (equipped ? '✨ いま着ているよ！' : c.desc) : (c.source === 'shop' ? 'ショップで 🪙' + c.price + 'まい' : 'おつかいクリアで解放！')) + '</div>';
      if (unlocked) {
        card.addEventListener('click', () => {
          KenAudio.playTimeShift();
          questMgr.equipCostume(c.id, c.source === 'shop');
          renderQuestModal();
          showAnnounce('👕 「' + c.name + '」に きがえたよ！');
        });
      } else if (c.source === 'shop') {
        card.addEventListener('click', () => {
          questModal.classList.add('hidden');
          openShopModal('wear');
        });
      }
      cGrid.appendChild(card);
    });
    questTabCostumes.appendChild(cGrid);

    // 2.5. ペットタブ（🐶 ぽち / 🤖 ミニロボ / 🐱 たま / 🐉 プチドラゴン / おやすみ）
    if (questTabPet) {
      questTabPet.innerHTML = '';
      KenPet.PET_LIST.forEach((pt) => {
        const locked = !!pt.shopOnly && !shopMgr.hasPet(pt.id);
        const shopInfo = pt.shopOnly ? KenShop.SHOP_PETS.find((x) => x.id === pt.id) : null;
        const active = pet.type === pt.id;
        const row = document.createElement('div');
        row.className = 'quest-row' + (active ? ' active' : '');
        row.innerHTML =
          '<div class="qr-icon">' + pt.icon + '</div>' +
          '<div class="qr-info">' +
            '<div class="qr-title">' + pt.name + '</div>' +
            '<div class="qr-step">' + pt.desc + '</div>' +
          '</div>' +
          '<button class="qr-btn ' + (active ? 'equipped' : '') + '">' +
            (locked ? ('🪙 ' + (shopInfo ? shopInfo.price : 20)) : (active ? 'いっしょ！' : 'えらぶ')) +
          '</button>';
        const btn = row.querySelector('.qr-btn');
        if (btn) {
          btn.addEventListener('click', () => {
            KenAudio.unlock();
            if (locked) {
              questModal.classList.add('hidden');
              openShopModal('wear');
              return;
            }
            pet.setPetType(pt.id);
            syncPetUI();
            if (pt.id !== 'none') {
              const msg = pet.pat();
              if (msg) showAnnounce(msg);
            } else {
              KenAudio.playClick();
              showAnnounce('💤 ペットをおうちでお留守番させたよ');
            }
            renderQuestModal();
          });
        }
        questTabPet.appendChild(row);
      });
    }

    // 3. べんりアイテムタブ
    questTabItems.innerHTML = '';
    KenQuests.ITEMS.forEach((it) => {
      const has = questMgr.hasItem(it.id);
      const row = document.createElement('div');
      row.className = 'quest-row' + (has ? ' done' : '');
      row.innerHTML =
        '<div class="qr-icon">' + (has ? it.icon : '🔒') + '</div>' +
        '<div class="qr-info">' +
          '<div class="qr-title">' + (has ? it.name : '？？？') + '</div>' +
          '<div class="qr-step">' + (has ? it.desc : 'おつかいを達成すると手に入るよ！') + '</div>' +
        '</div>' +
        '<span class="qr-btn ' + (has ? 'done' : 'locked') + '">' + (has ? 'そうび中' : '未入手') + '</span>';
      questTabItems.appendChild(row);
    });
  }

  function openQuestModal(tab) {
    KenAudio.unlock();
    KenAudio.playClick();
    if (tab) currentQuestTab = tab;
    renderQuestModal();
    if (questModal) questModal.classList.remove('hidden');
  }

  if (btnWardrobe) btnWardrobe.addEventListener('click', () => openQuestModal('quests'));
  if (questBanner) questBanner.addEventListener('click', () => openQuestModal('quests'));
  if (btnCloseQuest) btnCloseQuest.addEventListener('click', () => questModal.classList.add('hidden'));
  if (questModal) {
    questModal.addEventListener('click', (e) => {
      if (e.target === questModal) questModal.classList.add('hidden');
    });
  }
  questTabBtns.forEach((b) => {
    b.addEventListener('click', () => {
      KenAudio.playClick();
      currentQuestTab = b.dataset.qtab;
      renderQuestModal();
    });
  });
  if (btnCloseQuestClear) {
    btnCloseQuestClear.addEventListener('click', () => {
      KenAudio.playClick();
      questClearModal.classList.add('hidden');
    });
  }

  // 🎆 便利アイテム「どこでも花火リモコン」ボタン
  if (btnRemoteFirework) {
    btnRemoteFirework.addEventListener('click', () => {
      KenAudio.unlock();
      if (player.worldMode === 'school-interior') {
        schoolInterior.triggerPartyConfetti();
        showAnnounce('🎉 校内で クラッカー花火を うちあげたよ！');
        return;
      }
      if (player.worldMode === 'house-interior') {
        KenAudio.playFanfare();
        showAnnounce('🎉 けんちゃん家で パーティークラッカーを ならしたよ！');
        return;
      }
      if (player.worldMode === 'secret-base') {
        KenAudio.playTimeShift();
        const themeName = secretBase.cycleTheme();
        showAnnounce('🎆 ひみつきちパーティー照明：' + themeName);
        return;
      }
      buildings.launchFireworks(player.up);
      showAnnounce('🎆 どこでも花火リモコンで 3れんぱつ打ち上げ！');
    });
  }

  /* ---------- 🏙️ けんちゃんツインタワー ハブ＆記念フォトモード ---------- */
  let towerPhotoMode = false;
  let photoRewardedThisSession = false;

  function openTwinTowerModal() {
    KenAudio.unlock();
    KenAudio.playClick();
    if (twinLightStatus) {
      const t = TIME_MODES[timeIndex];
      twinLightStatus.textContent = t.icon + ' ' + t.label + ' ／ イルミ：' + twinTowers.getLightShowName();
    }
    if (twinTowerModal) twinTowerModal.classList.remove('hidden');
  }

  function enterTowerPhotoMode() {
    KenAudio.unlock();
    KenAudio.playClick();
    if (twinTowerModal) twinTowerModal.classList.add('hidden');
    resetJoystick({});
    towerPhotoMode = true;
    photoRewardedThisSession = false;
    const shot = twinTowers.getPhotoShot();
    player.teleportToPlanet(shot.poseDir, shot.poseFwd);
    hud.classList.add('hidden');
    if (towerPhotoOverlay) towerPhotoOverlay.classList.remove('hidden');
    updatePhotoCaption();
    camInitialized = false;
  }

  function exitTowerPhotoMode() {
    if (!towerPhotoMode) return;
    towerPhotoMode = false;
    if (towerPhotoOverlay) towerPhotoOverlay.classList.add('hidden');
    hud.classList.remove('hidden');
    camInitialized = false;
    KenAudio.playClick();
  }

  function updatePhotoCaption() {
    if (!towerPhotoCaption) return;
    const t = TIME_MODES[timeIndex];
    towerPhotoCaption.textContent = '📸 けんちゃんツインタワー（' + t.icon + t.label + '・' + twinTowers.getLightShowName() + '）';
  }

  function snapTowerPhoto() {
    KenAudio.unlock();
    if (KenAudio.playCameraShutter) KenAudio.playCameraShutter();
    if (towerPhotoFlash) {
      towerPhotoFlash.classList.add('flash');
      setTimeout(() => towerPhotoFlash.classList.remove('flash'), 260);
    }
    try {
      renderer.render(scene, camera);
      const out = document.createElement('canvas');
      out.width = canvas.width;
      out.height = canvas.height;
      const g = out.getContext('2d');
      g.drawImage(canvas, 0, 0);
      // 記念ポストカード枠＆文字スタンプを合成！
      const bw = Math.max(8, Math.round(out.width * 0.012));
      g.strokeStyle = 'rgba(255, 224, 102, 0.9)';
      g.lineWidth = bw;
      g.strokeRect(bw / 2, bw / 2, out.width - bw, out.height - bw);
      const fs = Math.max(20, Math.round(out.width * 0.028));
      g.font = '900 ' + fs + 'px "M PLUS Rounded 1c", sans-serif';
      g.textAlign = 'right';
      g.fillStyle = 'rgba(15, 23, 42, 0.72)';
      g.fillText('🏙️ けんちゃんツインタワー ★ けんと星', out.width - bw * 2 + 2, out.height - bw * 2 + 2);
      g.fillStyle = '#fff3bf';
      g.fillText('🏙️ けんちゃんツインタワー ★ けんと星', out.width - bw * 2, out.height - bw * 2);
      const a = document.createElement('a');
      a.download = 'kenchan-twin-towers.png';
      a.href = out.toDataURL('image/png');
      a.click();
    } catch (_) {}
    if (!photoRewardedThisSession) {
      photoRewardedThisSession = true;
      miniGames.addCoins(2);
      if (towerPhotoCaption) towerPhotoCaption.textContent = '📸 パシャッ！きねん写真を保存したよ！ 🪙+2 ゲット！';
      showAnnounce('📸 きねん写真を とったよ！ 🪙+2 ほしコイン ゲット！');
    } else {
      if (towerPhotoCaption) towerPhotoCaption.textContent = '📸 パシャッ！ばっちり とれたよ！';
      showAnnounce('📸 ばっちり とれたよ！');
    }
  }

  if (btnCloseTwin) btnCloseTwin.addEventListener('click', () => twinTowerModal.classList.add('hidden'));
  if (twinTowerModal) {
    twinTowerModal.addEventListener('click', (e) => {
      if (e.target === twinTowerModal) twinTowerModal.classList.add('hidden');
    });
  }
  if (btnTwinRoof) {
    btnTwinRoof.addEventListener('click', () => {
      KenAudio.unlock();
      KenAudio.playElevatorDing();
      twinTowerModal.classList.add('hidden');
      const rInfo = twinTowers.getRooftopInfo();
      player.teleportToPlanet(rInfo.spawnDir, rInfo.forward, rInfo.spawnAlt);
      camInitialized = false;
      showAnnounce('🔭 ツインタワー屋上展望デッキ（地上20m）へ到着！ スカイウォーク＆スカイダイブ台で遊べるよ！');
    });
  }
  if (btnTwinGame) {
    btnTwinGame.addEventListener('click', () => {
      KenAudio.unlock();
      KenAudio.playClick();
      twinTowerModal.classList.add('hidden');
      resetJoystick({});
      miniGames.open('twintower');
    });
  }
  if (btnTwinLight) {
    btnTwinLight.addEventListener('click', () => {
      KenAudio.unlock();
      KenAudio.playTimeShift();
      const nm = twinTowers.cycleLightShow();
      if (twinLightStatus) {
        const t = TIME_MODES[timeIndex];
        twinLightStatus.textContent = t.icon + ' ' + t.label + ' ／ イルミ：' + nm;
      }
      showAnnounce('✨ ツインタワー イルミネーション：' + nm);
    });
  }
  if (btnTwinFountain) {
    btnTwinFountain.addEventListener('click', () => {
      KenAudio.unlock();
      twinTowerModal.classList.add('hidden');
      const earned = twinTowers.triggerFountainShow();
      showAnnounce(earned > 0
        ? '⛲ 音楽ふんすいショー 開幕！！ サーチライト＆キラキラ水しぶき！ 🪙+' + earned + '！'
        : '⛲ 音楽ふんすいショー 開幕！！ キラキラ水しぶきを たのしもう♪');
    });
  }
  if (btnTwinPhoto) btnTwinPhoto.addEventListener('click', enterTowerPhotoMode);
  if (btnPhotoTime) btnPhotoTime.addEventListener('click', () => { cycleTimeMode(); updatePhotoCaption(); });
  if (btnPhotoLight) btnPhotoLight.addEventListener('click', () => {
    KenAudio.unlock();
    KenAudio.playTimeShift();
    twinTowers.cycleLightShow();
    updatePhotoCaption();
  });
  if (btnPhotoSnap) btnPhotoSnap.addEventListener('click', snapTowerPhoto);
  if (btnPhotoExit) btnPhotoExit.addEventListener('click', exitTowerPhotoMode);

  /* ---------- 高速道路IC選択モーダル操作 ---------- */
  let activeIcSpot = null;

  function openIcModal(spot) {
    KenAudio.unlock();
    KenAudio.playClick();
    activeIcSpot = spot;
    if (icModalTitle) icModalTitle.textContent = '🛣️ ' + (spot.label || 'けんとIC');
    if (icModal) icModal.classList.remove('hidden');
  }

  if (btnCloseIc) btnCloseIc.addEventListener('click', () => icModal.classList.add('hidden'));
  if (icModal) {
    icModal.addEventListener('click', (e) => {
      if (e.target === icModal) icModal.classList.add('hidden');
    });
  }
  if (btnStartFreeDrive) {
    btnStartFreeDrive.addEventListener('click', () => {
      KenAudio.unlock();
      icModal.classList.add('hidden');
      const theta = activeIcSpot ? activeIcSpot.theta : 2.68;
      player.enterHighwayDrive(highway, theta);
      camInitialized = false;
      showAnnounce('🚗 防音ガラス高速ドライブ スタート！ 💨でターボ・⬆️でホップ！');
    });
  }
  if (btnStartHwyGame) {
    btnStartHwyGame.addEventListener('click', () => {
      KenAudio.unlock();
      KenAudio.playClick();
      icModal.classList.add('hidden');
      miniGames.open('highway');
    });
  }
  if (btnWalkHighway) {
    btnWalkHighway.addEventListener('click', () => {
      KenAudio.unlock();
      KenAudio.playClick();
      icModal.classList.add('hidden');
      showAnnounce('🚶 となりの緑ライン坂道を そのまま歩いて高速道路にのぼれるよ！');
    });
  }

  /* ---------- エレベーター地中もぐり状態（applyTimeVisuals より前に初期化） ---------- */
  let currentElevatorOrigin = 'north';
  let isElevatorTraveling = false;
  const elevRide = {
    active: false,
    from: 'north',
    to: 'core',
    startY: R,
    endY: 0,
    cabinY: R,
    elapsed: 0,
    duration: 3.2,
    yaw: 0.4,
    pitch: 0.14
  };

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
  const _schBgTmp = new THREE.Color();
  const _schFogTmp = new THREE.Color();

  function applyTimeVisuals(dt, instant) {
    // エレベーター地中もぐり中は暗い地中背景＋霧なし
    if (elevRide.active) {
      scene.background.setHex(0x0b1020);
      scene.fog.density = 0;
      return;
    }
    // けんちゃん小学校 校内滞在中は ☀️ひる / 🌇ゆう / 🌙よる の校内背景＆霧へなめらかに同期！
    if (player.worldMode === 'school-interior') {
      const pr = schoolInterior.getTimePreset();
      const k = instant ? 1 : Math.min(1, dt * 3.6);
      scene.background.lerp(_schBgTmp.setHex(pr.bg), k);
      scene.fog.color.lerp(_schFogTmp.setHex(pr.fog), k);
      scene.fog.density = THREE.MathUtils.lerp(scene.fog.density, pr.fogDensity, k);
      return;
    }
    // 🏠 けんちゃん家（3Dマイルーム）滞在中は部屋の時間帯プリセットに同期！
    if (player.worldMode === 'house-interior' && houseInterior) {
      const pr = houseInterior.getTimePreset();
      const k = instant ? 1 : Math.min(1, dt * 3.6);
      scene.background.lerp(_schBgTmp.setHex(pr.bg), k);
      scene.fog.color.lerp(_schFogTmp.setHex(pr.fog), k);
      scene.fog.density = THREE.MathUtils.lerp(scene.fog.density, pr.fogDensity, k);
      return;
    }
    // 秘密基地に滞在中は専用宇宙空間背景を維持
    if (player.worldMode === 'secret-base') {
      scene.background.setHex(0x090d1f);
      scene.fog.density = 0;
      return;
    }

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
    if (player.worldMode === 'secret-base') {
      const themeName = secretBase.cycleTheme();
      KenAudio.playTimeShift();
      showAnnounce('💡 ひみつきち照明：' + themeName);
      return;
    }
    KenAudio.playTimeShift();
    timeIndex = (timeIndex + 1) % TIME_MODES.length;
    const t = TIME_MODES[timeIndex];
    timeIconEl.textContent = t.icon;
    timeLabelEl.textContent = t.label;
    schoolInterior.setTimeMode(t.key);
    if (houseInterior) houseInterior.setTimeMode(t.key);
    twinTowers.setTimeMode(t.key);
    heliSystem.setTimeMode(t.key);
    if (player.worldMode === 'school-interior') {
      showAnnounce(
        t.key === 'night'
          ? '🌙 「よる」の がっこうに なったよ！ せんせいたちだけ のこっているよ！'
          : (t.key === 'evening'
            ? '🌇 「ゆう」の がっこうに なったよ！ まどから ゆうやけが さしこむよ！'
            : '☀️ 「ひる」の がっこうに なったよ！ ともだちも とうこうしてきたよ！')
      );
    } else if (player.worldMode === 'house-interior') {
      showAnnounce(
        t.key === 'night'
          ? '🌙 よるの けんちゃん家！ ナイトランプと ほしぞらが きれいだよ！'
          : (t.key === 'evening'
            ? '🌇 ゆうがたの けんちゃん家！ ゆうやけが さしこむよ！'
            : '☀️ ひるの けんちゃん家！ あかるい まどから けんと星が見えるよ！')
      );
    } else {
      showAnnounce(t.icon + ' 「' + t.label + '」の けんと星に なったよ！');
    }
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
    if (player.worldMode === 'helicopter') {
      const hm = heliSystem.cycleCamMode();
      camIconEl.textContent = hm.icon;
      camLabelEl.textContent = hm.label;
      showAnnounce(hm.icon + ' ヘリ視点：' + hm.label);
      return;
    }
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
    announceTimer = 2.8;
  }

  /* ---------- 方角コンパス＆スポット手帳 ---------- */
  const navTargets = KenSphere.WorldRegistry.landmarks.slice();
  let navIndex = 0;
  const heliIdx = navTargets.findIndex((l) => l.id === 'heliport-main');
  if (heliIdx >= 0) navIndex = heliIdx;

  compassBar.addEventListener('click', () => {
    KenAudio.unlock();
    KenAudio.playClick();
    if (player.worldMode === 'school-interior') {
      const rm = schoolInterior.cycleNavRoom();
      if (rm) showAnnounce('🧭 校内ガイド：「' + rm.icon + ' ' + rm.name + '」');
      return;
    }
    if (navTargets.length === 0) return;
    navIndex = (navIndex + 1) % navTargets.length;
  });

  function openMapModal() {
    KenAudio.unlock();
    KenAudio.playClick();
    const stats = miniGames.getStats();
    mapStarSummary.textContent = '⭐ スター：' + stats.clearedCount + ' / ' + stats.total + '　🪙 コイン：' + stats.coins + 'まい';

    // ミニゲーム成績一覧
    const gameMeta = KenMiniGames.GAME_META;
    mapGamesList.innerHTML = '';
    Object.keys(gameMeta).forEach((gid) => {
      const m = gameMeta[gid];
      const rec = stats.games[gid] || { best: 0, cleared: false };
      const row = document.createElement('div');
      row.className = 'map-game-row' + (rec.cleared ? ' cleared' : '');
      row.innerHTML =
        '<span>' + m.title + '</span>' +
        '<span>' + (rec.cleared ? '⭐ ' : '☆ ') + 'ベスト ' + rec.best + m.unit + '</span>';
      mapGamesList.appendChild(row);
    });

    // スポット一覧（📡どこでもワープ装置があればワンタップワープ！なければコンパス設定）
    const canWarp = questMgr.hasItem('warpDevice') && !player.ridingTrain && player.worldMode !== 'highway-drive' && player.worldMode !== 'helicopter';
    if (mapWarpHint) mapWarpHint.classList.toggle('hidden', !canWarp);
    if (mapSpotsTitle) {
      mapSpotsTitle.textContent = canWarp
        ? '📡 どこでもワープ（タップで一発移動！）'
        : '📍 ばしょ案内（タップでコンパス設定）';
    }

    mapSpotsList.innerHTML = '';

    // 校内／けんちゃん家滞在中は「🚪 そとへ出る」ショートカットを先頭に追加！
    if (player.worldMode === 'school-interior' || player.worldMode === 'house-interior') {
      const exitBtn = document.createElement('button');
      exitBtn.className = 'map-spot-btn selected';
      exitBtn.innerHTML =
        '<span>🚪 けんと星（そと）へ でる</span>' +
        '<span class="map-spot-dist"><span class="map-warp-pill">でる</span></span>';
      exitBtn.addEventListener('click', () => {
        mapModal.classList.add('hidden');
        if (player.worldMode === 'house-interior') exitHouseInterior();
        else exitSchoolInterior();
      });
      mapSpotsList.appendChild(exitBtn);
    }

    // どこでもワープ所持時は「🏠 けんちゃん家（おへや）」「🏫 小学校（校内）」「✨ ひみつきち」直行ボタンも追加！
    if (canWarp) {
      const houseInBtn = document.createElement('button');
      houseInBtn.className = 'map-spot-btn selected';
      houseInBtn.innerHTML =
        '<span>🏠 けんちゃん家（おへや）</span>' +
        '<span class="map-spot-dist"><span class="map-warp-pill">⚡ワープ</span></span>';
      houseInBtn.addEventListener('click', () => {
        KenAudio.playTimeShift();
        mapModal.classList.add('hidden');
        enterHouseInterior();
      });
      mapSpotsList.appendChild(houseInBtn);

      const schoolInBtn = document.createElement('button');
      schoolInBtn.className = 'map-spot-btn selected';
      schoolInBtn.innerHTML =
        '<span>🏫 けんちゃん小学校（校内）</span>' +
        '<span class="map-spot-dist"><span class="map-warp-pill">⚡ワープ</span></span>';
      schoolInBtn.addEventListener('click', () => {
        KenAudio.playTimeShift();
        mapModal.classList.add('hidden');
        enterSchoolInterior();
      });
      mapSpotsList.appendChild(schoolInBtn);

      const baseBtn = document.createElement('button');
      baseBtn.className = 'map-spot-btn selected';
      baseBtn.innerHTML =
        '<span>✨ ひみつきち</span>' +
        '<span class="map-spot-dist"><span class="map-warp-pill">⚡ワープ</span></span>';
      baseBtn.addEventListener('click', () => {
        KenAudio.playTimeShift();
        mapModal.classList.add('hidden');
        schoolInterior.setActive(false);
        if (houseInterior) houseInterior.setActive(false);
        document.body.classList.remove('in-school', 'school-adventure', 'in-house');
        surfaceGroup.visible = false;
        secretBase.setActive(true);
        secretBase.refreshBoard(miniGames.getStats());
        player.enterSecretBase(secretBase.FLOOR_Y);
        camInitialized = false;
        showAnnounce('📡 ひみつきちへ 一発ワープしたよ！');
      });
      mapSpotsList.appendChild(baseBtn);
    }

    navTargets.forEach((lm, idx) => {
      const btn = document.createElement('button');
      btn.className = 'map-spot-btn' + (idx === navIndex ? ' selected' : '');
      const distText = (player.worldMode === 'secret-base' || player.worldMode === 'school-interior' || player.worldMode === 'house-interior')
        ? '地上'
        : Math.round(KenSphere.arcDistance(player.up, lm.dir)) + 'm';
      const sx = Math.round(lm.dir.x * R);
      const sy = Math.round(lm.dir.y * R);
      const sz = Math.round(lm.dir.z * R);
      btn.innerHTML =
        '<span>' + lm.icon + ' ' + lm.name + '</span>' +
        '<span class="map-spot-dist">' + distText +
          (canWarp ? '<span class="map-warp-pill">⚡ワープ</span>' : '<span class="map-spot-coord">' + sx + ', ' + sy + ', ' + sz + '</span>') +
        '</span>';
      btn.addEventListener('click', () => {
        if (canWarp) {
          KenAudio.playTimeShift();
          mapModal.classList.add('hidden');
          secretBase.setActive(false);
          schoolInterior.setActive(false);
          if (houseInterior) houseInterior.setActive(false);
          document.body.classList.remove('in-school', 'school-adventure', 'in-house');
          surfaceGroup.visible = true;
          // 建物の中心ではなく少し手前へ安全ワープ
          if (lm.id === 'twin-towers') {
            player.teleportToPlanet(twinTowers.plazaFrontDir, twinTowers.basis.forward.clone().negate());
          } else if (lm.id === 'pencil-sharpener') {
            player.teleportToPlanet(sharpenerMonument.entryDir, sharpenerMonument.basis.forward.clone().negate());
          } else {
            const b = KenSphere.buildTangentBasis(lm.dir, 0);
            const safeDir = lm.dir.clone().multiplyScalar(R).addScaledVector(b.forward, 6.2).normalize();
            player.teleportToPlanet(safeDir, b.forward.clone().negate());
          }
          applyTimeVisuals(1, true);
          camInitialized = false;
          showAnnounce('📡 「' + lm.name + '」へ 一発ワープしたよ！');
        } else {
          KenAudio.playClick();
          navIndex = idx;
          mapModal.classList.add('hidden');
          showAnnounce('🧭 ガイドを「' + lm.name + '」に セットしたよ！');
        }
      });
      mapSpotsList.appendChild(btn);
    });

    mapModal.classList.remove('hidden');
  }

  btnMap.addEventListener('click', openMapModal);
  btnCloseMap.addEventListener('click', () => mapModal.classList.add('hidden'));
  mapModal.addEventListener('click', (e) => {
    if (e.target === mapModal) mapModal.classList.add('hidden');
  });

  /* ---------- エレベーター行き先選択＆3D地中貫通もぐり演出 ---------- */
  function sideToShaftY(side) {
    if (side === 'north') return R - 0.5;
    if (side === 'south') return -(R - 0.5);
    return 0;
  }

  function openElevatorModal(originSide) {
    KenAudio.unlock();
    KenAudio.playClick();
    currentElevatorOrigin = originSide;

    tagNorth.textContent = originSide === 'north' ? 'いまここ' : '地上';
    tagCore.textContent = originSide === 'core' ? 'いまここ' : '地下 58m';
    tagSouth.textContent = originSide === 'south' ? 'いまここ' : '星のうらがわ';

    elevFloorBtns.forEach((btn) => {
      btn.classList.toggle('current', btn.dataset.dest === originSide);
    });
    elevCurrentText.textContent =
      originSide === 'core'
        ? 'いまは「ひみつきち」にいるよ！どちらの地上に出る？'
        : 'どこへ いく？ けんと星の地中を まっすぐもぐるよ！';

    elevatorModal.classList.remove('hidden');
  }

  function travelByElevator(dest) {
    if (isElevatorTraveling) return;
    if (dest !== 'north' && dest !== 'core' && dest !== 'south') return;
    if (dest === currentElevatorOrigin) {
      elevatorModal.classList.add('hidden');
      showAnnounce('🛗 いま そのフロアにいるよ！');
      return;
    }

    isElevatorTraveling = true;
    elevatorModal.classList.add('hidden');
    hud.classList.add('hidden');
    // 乗車中も左上のマイクラ座標だけは見えるように coordsBox を一時的に前面オーバーレイへ移動
    if (coordsBox && elevatorRideOverlay) {
      elevatorRideOverlay.appendChild(coordsBox);
      coordsBox.style.position = 'fixed';
      coordsBox.style.top = 'max(14px, env(safe-area-inset-top))';
      coordsBox.style.left = 'max(14px, env(safe-area-inset-left))';
    }
    elevatorRideOverlay.classList.remove('hidden');
    KenAudio.playElevatorMove();

    const titles = {
      north: '🌍 きた側（けんちゃん駅エリア）へ 上昇中！',
      core: '✨ ほしの中心「ひみつきち」へ 地中もぐり中！',
      south: '🌏 ほしのうらがわ（小学校エリア）へ 貫通中！'
    };
    elevRideTitle.textContent = titles[dest] || '地中をいどうちゅう…';

    const isFullThrough = (currentElevatorOrigin !== 'core' && dest !== 'core');
    elevRide.active = true;
    elevRide.from = currentElevatorOrigin;
    elevRide.to = dest;
    elevRide.startY = sideToShaftY(currentElevatorOrigin);
    elevRide.endY = sideToShaftY(dest);
    elevRide.cabinY = elevRide.startY;
    elevRide.elapsed = 0;
    elevRide.duration = isFullThrough ? 4.8 : 3.2;
    elevRide.yaw = 0.35;
    elevRide.pitch = 0.16;

    // 3D空間を地中貫通シャフトへ切り替え！
    surfaceGroup.visible = false;
    secretBase.setActive(false);
    undergroundShaft.setActive(true);
    player.mesh.visible = true;
    player.dropShadow.visible = false;
    applyTimeVisuals(1, true);
  }

  /** 毎フレームの3D地中エレベーター移動更新 */
  function updateElevatorRide(dt, elapsed) {
    elevRide.elapsed += dt;
    const rawT = Math.min(1, elevRide.elapsed / elevRide.duration);
    // なめらかな加減速（smoothstep）
    const ease = rawT * rawT * (3 - 2 * rawT);
    elevRide.cabinY = THREE.MathUtils.lerp(elevRide.startY, elevRide.endY, ease);

    // ドラッグしていないときはゆっくり見回して鉱石や化石をぐるっと眺める
    if (!dragState.active) {
      elevRide.yaw += dt * 0.42;
    }

    // 移動ルートに応じた重力方向（ロール角）：
    // ・きた⇄中心 は北が上 (0)、うら⇄中心 はうら地表が上 (π)
    // ・きた⇄うら の全貫通時のみ、中心通過 (-10〜+10m) で重力がくるっと180度反転！
    let rollAngle = 0;
    const isFullThrough = (elevRide.from !== 'core' && elevRide.to !== 'core');
    if (isFullThrough) {
      const flipT = THREE.MathUtils.smoothstep(elevRide.cabinY, -10, 10);
      rollAngle = (1 - flipT) * Math.PI;
    } else if (elevRide.from === 'south' || elevRide.to === 'south') {
      rollAngle = Math.PI;
    }
    const qFlip = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), rollAngle);
    const localUp = new THREE.Vector3(0, 1, 0).applyQuaternion(qFlip).normalize();

    // ガラスキャビン＆中のけんちゃんを同期配置
    undergroundShaft.update(dt, elapsed, elevRide.cabinY);
    undergroundShaft.cabin.quaternion.copy(qFlip);

    player.mesh.position.set(0, elevRide.cabinY, 0);
    // けんちゃんもキャビンと一緒に立ち、中心通過で重力がひっくり返る！
    player.mesh.quaternion.copy(qFlip);

    // 3Dカメラ：キャビン斜め後ろ（半径3.15mなのでトンネル壁4.6mの内側）から地層とキャラを映す
    const camDist = 3.15;
    const localOffset = new THREE.Vector3(
      Math.sin(elevRide.yaw) * camDist,
      1.65 + elevRide.pitch * 1.4,
      Math.cos(elevRide.yaw) * camDist
    ).applyQuaternion(qFlip);
    const lookOffset = new THREE.Vector3(0, 1.05, 0).applyQuaternion(qFlip);

    camera.position.set(0, elevRide.cabinY, 0).add(localOffset);
    camera.up.copy(localUp);
    camera.lookAt(new THREE.Vector3(0, elevRide.cabinY, 0).add(lookOffset));

    // 地層名・深度・貫通ゲージ・リアルタイムマイクラ座標を更新！
    const depth = Math.max(0, Math.round(R - Math.abs(elevRide.cabinY)));
    if (isFullThrough && Math.abs(elevRide.cabinY) < 9) {
      elevRideLayer.textContent = '🌀 ほしの中心を突破！重力がひっくり返るよ！';
    } else {
      elevRideLayer.textContent = undergroundShaft.getLayerLabel(elevRide.cabinY);
    }
    if (elevRide.cabinY > 1) {
      elevRideDepth.textContent = 'きた側 地下 ' + depth + 'm';
    } else if (elevRide.cabinY < -1) {
      elevRideDepth.textContent = 'うらがわ 地下 ' + depth + 'm';
    } else {
      elevRideDepth.textContent = '✨ ほしの中心 地下 58m！';
    }

    // 0% = きた側(+58), 50% = 中心(0), 100% = うらがわ(-58)
    const routePct = THREE.MathUtils.clamp(((R - elevRide.cabinY) / (R * 2)) * 100, 0, 100);
    elevProgressBar.style.width = routePct.toFixed(1) + '%';
    if (elevCabinDot) elevCabinDot.style.left = routePct.toFixed(1) + '%';

    // けんと星の貫通軸上の本物の3D座標を左上の座標ボックスへリアルタイム反映！
    if (coordsBox && buildings.elevators && buildings.elevators.north) {
      const axis = buildings.elevators.north.dir;
      const rx = Math.round(axis.x * elevRide.cabinY);
      const ry = Math.round(axis.y * elevRide.cabinY);
      const rz = Math.round(axis.z * elevRide.cabinY);
      coordsBox.textContent = '位置: ' + rx + ', ' + ry + ', ' + rz;
    }

    // 到着判定
    if (rawT >= 1) {
      finishElevatorRide();
    }
  }

  function finishElevatorRide() {
    const dest = elevRide.to;
    elevRide.active = false;
    undergroundShaft.setActive(false);

    // 座標ボックスを元の左上 HUD コンテナに戻す
    const topLeft = document.querySelector('.hud-top-left');
    if (coordsBox && topLeft) {
      coordsBox.style.position = '';
      coordsBox.style.top = '';
      coordsBox.style.left = '';
      topLeft.appendChild(coordsBox);
    }

    if (dest === 'core') {
      surfaceGroup.visible = false;
      secretBase.setActive(true);
      secretBase.refreshBoard(miniGames.getStats());
      player.enterSecretBase(secretBase.FLOOR_Y);
      showAnnounce('✨ けんと星の中心「ひみつきち」へ とうちゃく！');
    } else {
      secretBase.setActive(false);
      surfaceGroup.visible = true;
      const targetElev = dest === 'north' ? buildings.elevators.north : buildings.elevators.south;
      player.teleportToPlanet(targetElev.entryDir, targetElev.forward);
      applyTimeVisuals(1, true);
      showAnnounce(
        dest === 'north'
          ? '🌍 きた側（けんちゃん駅エリア）に とうちゃく！'
          : '🌏 ほしのうらがわ（小学校エリア）に とうちゃく！'
      );
    }

    camInitialized = false;
    KenAudio.playElevatorDing();
    elevatorRideOverlay.classList.add('hidden');
    hud.classList.remove('hidden');
    isElevatorTraveling = false;
  }

  elevFloorBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      KenAudio.unlock();
      travelByElevator(btn.dataset.dest);
    });
  });
  btnCloseElev.addEventListener('click', () => elevatorModal.classList.add('hidden'));
  elevatorModal.addEventListener('click', (e) => {
    if (e.target === elevatorModal) elevatorModal.classList.add('hidden');
  });

  /* ---------- UIモーダルが開いているか判定 ---------- */
  function isInputLocked() {
    return (
      !gameStarted ||
      isElevatorTraveling ||
      towerPhotoMode ||
      miniGames.active ||
      schoolInterior.isModalOpen() ||
      (houseInterior && houseInterior.isModalOpen()) ||
      !elevatorModal.classList.contains('hidden') ||
      (twinTowerModal && !twinTowerModal.classList.contains('hidden')) ||
      (icModal && !icModal.classList.contains('hidden')) ||
      (questModal && !questModal.classList.contains('hidden')) ||
      (questClearModal && !questClearModal.classList.contains('hidden')) ||
      (shopModal && !shopModal.classList.contains('hidden')) ||
      !mapModal.classList.contains('hidden') ||
      !helpModal.classList.contains('hidden')
    );
  }

  /* ---------- 入力状態（PCキーボード＋タッチ/マウス＋ジョイスティック） ---------- */
  let gameStarted = false;
  const keys = {};
  let dashToggle = false;
  let heliUpHold = false;
  let heliDownHold = false;
  let jumpHold = false;
  const joyState = { active: false, pointerId: null, x: 0, y: 0 };
  const dragState = { active: false, pointerId: null, lastX: 0, lastY: 0, velYaw: 0, velPitch: 0 };

  window.addEventListener('keydown', (e) => {
    if (!gameStarted) {
      if (e.code === 'Enter' || e.code === 'Space') startGame();
      return;
    }
    if (player.worldMode === 'school-interior' && schoolInterior.handleKeyDown(e.code, e.key)) {
      e.preventDefault();
      return;
    }
    if (player.worldMode === 'house-interior' && houseInterior && houseInterior.handleKeyDown(e.code)) {
      e.preventDefault();
      return;
    }
    if (e.code === 'Escape') {
      if (towerPhotoMode) { exitTowerPhotoMode(); return; }
      helpModal.classList.add('hidden');
      elevatorModal.classList.add('hidden');
      if (twinTowerModal) twinTowerModal.classList.add('hidden');
      if (icModal) icModal.classList.add('hidden');
      if (questModal) questModal.classList.add('hidden');
      if (questClearModal) questClearModal.classList.add('hidden');
      if (shopModal) shopModal.classList.add('hidden');
      mapModal.classList.add('hidden');
      if (miniGames.active) miniGames.close();
      return;
    }
    if (isInputLocked()) return;

    keys[e.code] = true;
    if (e.code === 'Space') {
      e.preventDefault();
      KenAudio.unlock();
      if (player.worldMode !== 'helicopter') player.jump();
    } else if (e.code === 'KeyE') {
      if (activeQuestActionCache) {
        triggerQuestAction();
      } else if (nearestSpotCache) {
        triggerSpotAction();
      } else {
        handleTrainAction();
      }
    } else if (e.code === 'KeyQ') {
      openQuestModal('quests');
    } else if (e.code === 'KeyH') {
      if (player.ridingTrain) triggerTrainHorn();
    } else if (e.code === 'KeyF') {
      triggerSpotAction();
    } else if (e.code === 'KeyC') {
      cycleCameraMode();
    } else if (e.code === 'KeyT') {
      cycleTimeMode();
    } else if (e.code === 'KeyM') {
      openMapModal();
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  // キャンバス上のドラッグ・スワイプによるカメラ回転（エレベーター地中もぐり中も見回し可能！）
  canvas.addEventListener('pointerdown', (e) => {
    if (isInputLocked() && !elevRide.active) return;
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

    if (elevRide.active) {
      elevRide.yaw -= dx * 0.008;
      elevRide.pitch = THREE.MathUtils.clamp(elevRide.pitch + dy * 0.004, -0.35, 0.55);
      return;
    }

    const mode = CAMERA_MODES[camModeIdx].key;
    const yawSens = mode === 'first' ? 0.0062 : 0.0072;
    const pitchSens = 0.0052;
    const dYaw = -dx * yawSens;
    const dPitch = dy * pitchSens * (mode === 'first' ? -1 : 1);
    player.rotateCameraYaw(dYaw);
    player.rotateCameraPitch(dPitch, mode === 'first');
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

  // 仮想ジョイスティック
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
    joyState.y = -dy / maxR;
    joystickKnob.style.transform = 'translate(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px)';
  }

  joystickArea.addEventListener('pointerdown', (e) => {
    if (isInputLocked()) return;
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
    heliUpHold = false;
    heliDownHold = false;
    jumpHold = false;
  });

  // ジャンプ＆ダッシュボタン（ヘリ飛行中はジャンプ長押し＝上昇！）
  btnJump.addEventListener('pointerdown', (e) => {
    if (isInputLocked()) return;
    e.preventDefault();
    e.stopPropagation();
    KenAudio.unlock();
    jumpHold = true;
    if (player.worldMode !== 'helicopter') player.jump();
  });
  const endJumpHold = () => { jumpHold = false; };
  btnJump.addEventListener('pointerup', endJumpHold);
  btnJump.addEventListener('pointercancel', endJumpHold);
  window.addEventListener('pointerup', endJumpHold);

  // ヘリコプター専用 高度＆視点ボタン
  if (btnHeliUp) {
    btnHeliUp.addEventListener('pointerdown', (e) => { e.preventDefault(); KenAudio.unlock(); heliUpHold = true; });
    const endUp = () => { heliUpHold = false; };
    btnHeliUp.addEventListener('pointerup', endUp);
    btnHeliUp.addEventListener('pointercancel', endUp);
    window.addEventListener('pointerup', endUp);
  }
  if (btnHeliDown) {
    btnHeliDown.addEventListener('pointerdown', (e) => { e.preventDefault(); KenAudio.unlock(); heliDownHold = true; });
    const endDown = () => { heliDownHold = false; };
    btnHeliDown.addEventListener('pointerup', endDown);
    btnHeliDown.addEventListener('pointercancel', endDown);
    window.addEventListener('pointerup', endDown);
  }
  if (btnHeliCam) btnHeliCam.addEventListener('click', cycleCameraMode);

  btnDash.addEventListener('pointerdown', (e) => {
    if (isInputLocked()) return;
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

  /* ---------- 総武線＆おつかい＆スポットアクションハンドリング ---------- */
  let nearestTrainCache = { train: null, distance: Infinity };
  let nearestSpotCache = null;
  let activeQuestActionCache = null;

  function triggerQuestAction() {
    if (!activeQuestActionCache) return;
    KenAudio.unlock();
    const res = questMgr.advanceActiveQuest();
    if (res && res.type === 'step') {
      showAnnounce('📦 受け取ったよ！ つぎは「' + res.nextStep.locationName + '」へ届けよう！');
    }
  }
  if (btnQuestAction) btnQuestAction.addEventListener('click', triggerQuestAction);

  function handleTrainAction() {
    if (player.worldMode !== 'planet') return;
    KenAudio.unlock();
    if (player.ridingTrain) {
      const name = player.ridingTrain.name || '電車';
      player.exitTrain(sobuLine.railCircle);
      showAnnounce('🚶 ' + name + 'から おりたよ！');
      return;
    }
    if (nearestTrainCache.train && nearestTrainCache.distance < 11.5) {
      const tr = nearestTrainCache.train;
      player.boardTrain(tr);
      showAnnounce('🚃 ' + (tr.name || '総武線') + 'に のったよ！ 📯クラクションも鳴らせるよ！');
    }
  }
  btnTrainAction.addEventListener('click', handleTrainAction);

  /** 乗車中の電車クラクション（警笛＋ヘッドライト瞬間パッシング！） */
  function triggerTrainHorn() {
    if (!player.ridingTrain) return;
    KenAudio.unlock();
    const isRapid = player.ridingTrain.variant === 'rapid';
    KenAudio.playTrainHorn(isRapid);
    sobuLine.flashTrainHeadlights(player.ridingTrain);
    showAnnounce(isRapid ? '📯 ブァ〜〜ン♪（総武快速線 警笛！）' : '📯 ファ〜〜ン♪（総武線 警笛！）');
  }
  if (btnTrainHorn) btnTrainHorn.addEventListener('click', triggerTrainHorn);

  /** 乗車中の車内アナウンスギミック */
  let announceMsgIdx = 0;
  function triggerTrainAnnounce() {
    if (!player.ridingTrain) return;
    KenAudio.unlock();
    KenAudio.playAnnounceChime();
    const isRapid = player.ridingTrain.variant === 'rapid';
    const lineName = isRapid ? '総武快速線（青×クリーム）' : '総武線各駅停車（きいろ）';
    const lines = [
      '📢 本日も ' + lineName + ' をご利用ありがとうございます！',
      '📢 まもなく防音ガラス高速道路の下をくぐります！窓の外を見てね！',
      '📢 次は けんちゃん駅・しょうがっこうまえ駅 方面へまいります！',
      '📢 けんと星じゅんかん線です！お忘れ物のないようお気をつけください♪'
    ];
    showAnnounce(lines[announceMsgIdx % lines.length]);
    announceMsgIdx++;
  }
  if (btnTrainAnnounce) btnTrainAnnounce.addEventListener('click', triggerTrainAnnounce);

  function triggerSpotAction() {
    if (player.worldMode === 'helicopter') {
      KenAudio.unlock();
      heliUpHold = false;
      heliDownHold = false;
      const padName = heliSystem.exitHeli(player);
      const m = CAMERA_MODES[camModeIdx];
      camIconEl.textContent = m.icon;
      camLabelEl.textContent = m.label;
      if (heliControlsRow) heliControlsRow.classList.add('hidden');
      camInitialized = false;
      showAnnounce(padName ? '🛬 ' + padName + 'に ナイス着陸！' : '🛬 けんと星に ぶじ着陸したよ！');
      return;
    }
    if (player.worldMode === 'highway-drive') {
      KenAudio.unlock();
      const ic = player.exitHighwayDrive();
      camInitialized = false;
      showAnnounce('🛣️ ' + (ic ? ic.name : 'IC') + 'で 車からおりたよ！');
      return;
    }
    if (!nearestSpotCache || player.ridingTrain) return;
    KenAudio.unlock();
    const sp = nearestSpotCache;
    if (sp.type === 'enter-school') {
      enterSchoolInterior();
    } else if (sp.type === 'exit-school') {
      exitSchoolInterior();
    } else if (sp.type === 'school-action') {
      schoolInterior.triggerSpotAction(sp);
    } else if (sp.type === 'enter-house') {
      enterHouseInterior();
    } else if (sp.type === 'exit-house') {
      exitHouseInterior();
    } else if (sp.type === 'house-action') {
      if (houseInterior) houseInterior.triggerSpotAction(sp);
    } else if (sp.type === 'board-heli') {
      resetJoystick({});
      heliSystem.enterHeli(player);
      const hm = heliSystem.getCamMode();
      camIconEl.textContent = hm.icon;
      camLabelEl.textContent = hm.label;
      camInitialized = false;
      showAnnounce('🚁 ヘリコプター離陸！ ⬆️上昇・⬇️下降・🎥視点切替で けんと星を空から楽しもう！');
    } else if (sp.type === 'twin-tower') {
      resetJoystick({});
      openTwinTowerModal();
    } else if (sp.type === 'twin-tower-down') {
      KenAudio.playElevatorDing();
      const rInfo = twinTowers.getRooftopInfo();
      player.teleportToPlanet(rInfo.groundDir, rInfo.groundFwd);
      camInitialized = false;
      showAnnounce('🛗 ツインタワー 1階ロビーへ おりたよ！');
    } else if (sp.type === 'minigame') {
      KenAudio.playClick();
      resetJoystick({});
      miniGames.open(sp.gameId);
    } else if (sp.type === 'elevator') {
      resetJoystick({});
      openElevatorModal(sp.side);
    } else if (sp.type === 'highway-ic') {
      resetJoystick({});
      openIcModal(sp);
    } else if (sp.type === 'station-bell') {
      KenAudio.playDepartureMelody(sp.melodyId);
      const dep = sobuLine.ringStationBell(sp.theta);
      if (dep) {
        showAnnounce('🔔 ' + sp.stationName + ' 発車ベル♪ ドアがしまります！ ' + dep.name + ' 発車！');
      } else {
        showAnnounce('🔔 ' + sp.stationName + ' 発車メロディ♪ まもなく次の電車がまいります！');
      }
    } else if (sp.type === 'firework') {
      buildings.launchFireworks(sp.dir);
      showAnnounce('🎆 けんと星の空に はなびを 3れんぱつ打ち上げたよ！');
    } else if (sp.type === 'vending') {
      KenAudio.playVending();
      const drinks = ['🌽 あったかコーンスープ', '🍈 メロンソーダ', '🍊 みかんジュース'];
      const picked = drinks[Math.floor(Math.random() * drinks.length)];
      player.activateSpeedBoost(10);
      showAnnounce('🥤 ' + picked + 'をのんだ！ 10びょう間 スピードUP!!');
    } else if (sp.type === 'base-theme') {
      KenAudio.playTimeShift();
      const name = secretBase.cycleTheme();
      showAnnounce('💡 ひみつきち照明：' + name);
    }
  }
  btnSpotAction.addEventListener('click', triggerSpotAction);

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

  /* ---------- ウィンドウリサイズ・画面回転対応 ---------- */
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

  /* ---------- HUD更新（現在地・座標・方角ガイド・電車＆スポットボタン） ---------- */
  function updateHUD() {
    const keySuffix = isTouchDevice ? '' : '（E）';

    // マイクラ風のリアルタイム座標表示（地上・総武線乗車中・ひみつきち全て対応）
    if (coordsBox) {
      const p = player.getWorldPosition();
      coordsBox.textContent = '位置: ' + Math.round(p.x) + ', ' + Math.round(p.y) + ', ' + Math.round(p.z);
    }

    // おつかいクエストバナー＆おつかいアクションボタン更新
    const actQ = questMgr.getActiveQuest();
    const actStep = questMgr.getCurrentStep();
    if (questBanner) {
      if (actQ && actStep) {
        const qNum = questMgr.state.completed.length + 1;
        questKicker.textContent = '📜 おつかい ' + qNum + '/' + KenQuests.QUESTS.length + (questMgr.state.step === 1 ? '（おとどけ中！）' : '');
        const tInfo = questMgr.getCurrentTargetInfo(player.worldMode);
        if (tInfo && !tInfo.inSecretBase && tInfo.dir && player.worldMode !== 'secret-base' && player.worldMode !== 'school-interior' && player.worldMode !== 'house-interior') {
          const d = Math.round(KenSphere.arcDistance(player.up, tInfo.dir));
          questBannerText.textContent = actStep.guide + ' (' + d + 'm)';
          const toT = tInfo.dir.clone().addScaledVector(player.up, -tInfo.dir.dot(player.up));
          if (toT.lengthSq() > 1e-6) {
            toT.normalize();
            const cRight = new THREE.Vector3().crossVectors(player.camForward, player.up).normalize();
            const ang = THREE.MathUtils.radToDeg(Math.atan2(toT.dot(cRight), toT.dot(player.camForward)));
            questArrow.style.transform = 'rotate(' + ang.toFixed(1) + 'deg)';
          }
        } else {
          questBannerText.textContent = actStep.guide;
          questArrow.style.transform = 'rotate(0deg)';
        }
      } else {
        questKicker.textContent = '👑 全おつかいコンプリート！';
        questBannerText.textContent = 'タップで じゆうに きせかえよう！';
        questArrow.style.transform = 'rotate(0deg)';
      }
    }

    activeQuestActionCache = questMgr.checkActionAvailable(player);
    if (btnQuestAction) {
      if (activeQuestActionCache) {
        btnQuestAction.classList.remove('hidden');
        questActionText.textContent = activeQuestActionCache.step.btnText;
      } else {
        btnQuestAction.classList.add('hidden');
      }
    }

    // スピードメーター＆高度計表示制御（高速ドライブ＆ヘリ飛行中）
    if (speedoBox) {
      if (player.worldMode === 'highway-drive') {
        speedoBox.classList.remove('hidden');
        speedoBox.textContent = '🚗 ' + player.getDriveKmh() + ' km/h';
      } else if (player.worldMode === 'helicopter') {
        speedoBox.classList.remove('hidden');
        speedoBox.textContent = '🚁 高度 ' + heliSystem.getAltitude() + 'm / ' + heliSystem.getSpeedKmh() + ' km/h';
      } else {
        speedoBox.classList.add('hidden');
      }
    }

    if (heliControlsRow) {
      heliControlsRow.classList.toggle('hidden', player.worldMode !== 'helicopter');
    }

    // 🚁 ヘリコプター飛行中の HUD
    if (player.worldMode === 'helicopter') {
      const hm = heliSystem.getCamMode();
      areaIconEl.textContent = '🚁';
      areaNameEl.textContent = 'ヘリ飛行（' + hm.label + '）';
      btnTrainAction.classList.add('hidden');
      if (trainControlsRow) trainControlsRow.classList.add('hidden');
      btnSpotAction.className = 'btn-spot theme-highway';
      spotActionText.textContent = '🛬 ここで着陸して おりる' + keySuffix;
      if (navTargets.length > 0) {
        const target = navTargets[navIndex];
        const dist = Math.round(KenSphere.arcDistance(player.up, target.dir));
        compassTarget.textContent = target.icon + ' ' + target.name + 'まで ' + dist + 'm';
        const toTarget = target.dir.clone().addScaledVector(player.up, -target.dir.dot(player.up));
        if (toTarget.lengthSq() > 1e-6) {
          toTarget.normalize();
          const camRight = new THREE.Vector3().crossVectors(player.camForward, player.up).normalize();
          const ang = THREE.MathUtils.radToDeg(Math.atan2(toTarget.dot(camRight), toTarget.dot(player.camForward)));
          compassArrow.style.transform = 'rotate(' + ang.toFixed(1) + 'deg)';
        }
      }
      return;
    }

    // 高速道路ドライブ中の HUD
    if (player.worldMode === 'highway-drive') {
      areaIconEl.textContent = '🚗';
      areaNameEl.textContent = '防音ガラス高速 ドライブ中！';
      compassTarget.textContent = '🪙 コインをあつめて ほしを1周しよう！';
      compassArrow.style.transform = 'rotate(0deg)';
      btnTrainAction.classList.add('hidden');
      if (trainControlsRow) trainControlsRow.classList.add('hidden');
      btnSpotAction.className = 'btn-spot theme-highway';
      spotActionText.textContent = '🛣️ 最寄りICで 車からおりる' + keySuffix;
      return;
    }

    // けんちゃん小学校 校内モードの HUD
    if (player.worldMode === 'school-interior') {
      const aInfo = schoolInterior.getAreaInfo(player.basePos.x, player.basePos.z);
      areaIconEl.textContent = aInfo.icon;
      areaNameEl.textContent = aInfo.name;
      btnTrainAction.classList.add('hidden');
      if (trainControlsRow) trainControlsRow.classList.add('hidden');
      document.body.classList.toggle('school-adventure', schoolInterior.isAdventureActive());

      // 校内コンパスガイド（部屋切替 or 回答席ガイド）
      const cInfo = schoolInterior.getCompassInfo(player.basePos.x, player.basePos.z);
      if (cInfo) {
        const dx = cInfo.x - player.basePos.x;
        const dz = cInfo.z - player.basePos.z;
        const dist = Math.round(Math.hypot(dx, dz));
        compassTarget.textContent = cInfo.icon + ' ' + cInfo.name + 'まで ' + dist + 'm';
        const len = Math.hypot(dx, dz);
        if (len > 0.2) {
          const toT = new THREE.Vector3(dx / len, 0, dz / len);
          const camRight = new THREE.Vector3().crossVectors(player.camForward, player.up).normalize();
          const ang = THREE.MathUtils.radToDeg(Math.atan2(toT.dot(camRight), toT.dot(player.camForward)));
          compassArrow.style.transform = 'rotate(' + ang.toFixed(1) + 'deg)';
        }
      }

      nearestSpotCache = schoolInterior.findNearestSpot(
        player.basePos.x,
        player.basePos.z,
        player.camForward.x,
        player.camForward.z
      );
      if (nearestSpotCache) {
        btnSpotAction.className = 'btn-spot theme-' + (nearestSpotCache.theme || 'school');
        spotActionText.textContent = nearestSpotCache.buttonText + keySuffix;
      } else {
        btnSpotAction.classList.add('hidden');
      }
      return;
    }

    // 🏠 けんちゃん家（3Dマイルーム）モードの HUD
    if (player.worldMode === 'house-interior' && houseInterior) {
      areaIconEl.textContent = '🏠';
      areaNameEl.textContent = 'けんちゃん家（マイルーム）';
      compassTarget.textContent = '🎨 おえかき・📺 TV・🛏️ ベッド・🎹 ピアノであそぼう！';
      compassArrow.style.transform = 'rotate(0deg)';
      btnTrainAction.classList.add('hidden');
      if (trainControlsRow) trainControlsRow.classList.add('hidden');

      nearestSpotCache = houseInterior.findNearestSpot(player.basePos.x, player.basePos.z);
      if (nearestSpotCache) {
        btnSpotAction.className = 'btn-spot theme-' + (nearestSpotCache.theme || 'house');
        spotActionText.textContent = nearestSpotCache.buttonText + keySuffix;
      } else {
        btnSpotAction.classList.add('hidden');
      }
      return;
    }

    // 秘密基地モードの HUD
    if (player.worldMode === 'secret-base') {
      areaIconEl.textContent = '✨';
      areaNameEl.textContent = 'けんと星 ひみつきち';
      compassTarget.textContent = '🛗 エレベーターで 地上へ戻れるよ';
      compassArrow.style.transform = 'rotate(0deg)';
      btnTrainAction.classList.add('hidden');
      if (trainControlsRow) trainControlsRow.classList.add('hidden');

      nearestSpotCache = secretBase.findNearestSpot(player.basePos.x, player.basePos.z);
      if (nearestSpotCache) {
        btnSpotAction.className = 'btn-spot theme-' + (nearestSpotCache.theme || 'core');
        spotActionText.textContent = nearestSpotCache.buttonText;
      } else {
        btnSpotAction.classList.add('hidden');
      }
      return;
    }

    // 1. 地上の現在地エリア判定
    if (player.ridingTrain) {
      const tr = player.ridingTrain;
      areaIconEl.textContent = tr.variant === 'rapid' ? '🚆' : '🚃';
      areaNameEl.textContent = (tr.name || '総武線') + ' じょうしゃ中！';
      if (tr.justStoppedAt && tr.justStoppedAt !== player.lastAnnouncedStation) {
        player.lastAnnouncedStation = tr.justStoppedAt;
        KenAudio.playTrainChime();
        showAnnounce('🚉 まもなく「' + tr.justStoppedAt + '」に とまります');
      }
    } else if (twinTowers.isOnRooftop(player)) {
      areaIconEl.textContent = '🏙️';
      areaNameEl.textContent = 'ツインタワー 屋上デッキ';
    } else if (player.altitude > 4.2 && KenSphere.WorldRegistry.highwayCircle.distanceFromDir(player.up) < 4.2) {
      areaIconEl.textContent = '🛣️';
      areaNameEl.textContent = '防音ガラス高速（とほ散歩中！）';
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

    // 2. 近くのスポット（ミニゲーム・エレベーター・ツインタワー屋上降下）判定
    nearestSpotCache = null;
    if (!player.ridingTrain && twinTowers.isOnRooftop(player)) {
      nearestSpotCache = {
        id: 'twin-tower-down',
        type: 'twin-tower-down',
        buttonText: '🛗 ツインタワー 1階ロビーへおりる' + keySuffix,
        theme: 'park'
      };
    } else if (!player.ridingTrain) {
      const spots = KenSphere.WorldRegistry.interactables;
      let bestD = Infinity;
      for (let i = 0; i < spots.length; i++) {
        const d = KenSphere.arcDistance(player.up, spots[i].dir);
        if (d < spots[i].radius && d < bestD) {
          bestD = d;
          nearestSpotCache = spots[i];
        }
      }
    }
    if (nearestSpotCache) {
      btnSpotAction.className = 'btn-spot theme-' + (nearestSpotCache.theme || 'game');
      spotActionText.textContent = nearestSpotCache.buttonText;
    } else {
      btnSpotAction.classList.add('hidden');
    }

    // 3. 電車乗降＆クラクション・アナウンスボタンの表示更新
    nearestTrainCache = sobuLine.findNearestTrain(player.up);
    if (player.ridingTrain) {
      btnTrainAction.classList.remove('hidden');
      btnTrainAction.classList.add('riding');
      trainActionText.textContent = '🚶 ' + (player.ridingTrain.variant === 'rapid' ? '快速電車' : '総武線') + 'から おりる' + keySuffix;
      if (trainControlsRow) trainControlsRow.classList.remove('hidden');
    } else if (nearestTrainCache.distance < 11.5) {
      const isRapidNear = nearestTrainCache.train && nearestTrainCache.train.variant === 'rapid';
      btnTrainAction.classList.remove('hidden', 'riding');
      trainActionText.textContent = (isRapidNear ? '🚆 総武快速（青）に のる！' : '🚃 総武線（黄）に のる！') + keySuffix;
      if (trainControlsRow) trainControlsRow.classList.add('hidden');
    } else {
      btnTrainAction.classList.add('hidden');
      if (trainControlsRow) trainControlsRow.classList.add('hidden');
    }

    // 4. 方角コンパスガイド更新
    if (navTargets.length > 0) {
      const target = navTargets[navIndex];
      const dist = Math.round(KenSphere.arcDistance(player.up, target.dir));
      compassTarget.textContent = target.icon + ' ' + target.name + 'まで ' + dist + 'm';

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

    // 📸 ツインタワー記念フォトモード専用ローアングルカメラ！
    if (towerPhotoMode) {
      const shot = twinTowers.getPhotoShot();
      if (!camInitialized) {
        camPosSmooth.copy(shot.camPos);
        camTargetSmooth.copy(shot.targetPos);
        camUpSmooth.copy(shot.up);
        camInitialized = true;
      } else {
        const k = Math.min(1, dt * 6.5);
        camPosSmooth.lerp(shot.camPos, k);
        camTargetSmooth.lerp(shot.targetPos, k);
        camUpSmooth.lerp(shot.up, k).normalize();
      }
      camera.position.copy(camPosSmooth);
      camera.up.copy(camUpSmooth);
      camera.lookAt(camTargetSmooth);
      return;
    }

    const mode = CAMERA_MODES[camModeIdx].key;
    const pPos = player.getWorldPosition();
    let desiredPos = new THREE.Vector3();
    let desiredTarget = new THREE.Vector3();
    let desiredUp = player.up.clone();

    if (player.worldMode === 'helicopter') {
      const shot = heliSystem.getCameraTransform(player, elapsed);
      desiredPos.copy(shot.desiredPos);
      desiredTarget.copy(shot.desiredTarget);
      desiredUp.copy(shot.desiredUp);
    } else if (player.worldMode === 'highway-drive') {
      // 防音ガラス高速道路マイカー運転カメラ（ガラス天井内に収まり爽快感MAX！）
      const carPos = player.carObj.group.position;
      if (mode === 'first') {
        desiredPos.copy(carPos)
          .addScaledVector(player.up, 1.42)
          .addScaledVector(player.camForward, 0.35);
        desiredTarget.copy(desiredPos)
          .addScaledVector(player.camForward, 14.0)
          .addScaledVector(player.up, -1.2);
      } else if (mode === 'space') {
        desiredPos.copy(player.up).multiplyScalar(R + R * 1.25)
          .addScaledVector(player.camForward, -R * 0.45);
        desiredTarget.copy(carPos);
      } else {
        desiredPos.copy(carPos)
          .addScaledVector(player.camForward, -5.6)
          .addScaledVector(player.up, 2.35);
        desiredTarget.copy(carPos)
          .addScaledVector(player.camForward, 6.5)
          .addScaledVector(player.up, 1.0);
      }
    } else if (player.worldMode === 'school-interior') {
      // けんちゃん小学校 校内専用カメラ（1人称はさんすう学校と同じ目線、3人称は壁・天井クランプ付き！）
      if (mode === 'first') {
        desiredPos.set(pPos.x, Math.min(pPos.y + 1.12, 2.82), pPos.z);
        const lookDir = player.camForward.clone().multiplyScalar(Math.cos(player.camPitch))
          .addScaledVector(player.up, Math.sin(player.camPitch)).normalize();
        desiredTarget.copy(desiredPos).addScaledVector(lookDir, 8);
      } else if (mode === 'space') {
        const dist = 3.8;
        const rawPos = pPos.clone()
          .addScaledVector(player.camForward, -dist)
          .add(new THREE.Vector3(0, 2.35, 0));
        desiredPos.copy(schoolInterior.clampCameraPos(pPos.x, pPos.y + 1.15, pPos.z, rawPos.x, rawPos.y, rawPos.z));
        desiredTarget.copy(pPos).add(new THREE.Vector3(0, 0.95, 0)).addScaledVector(player.camForward, 1.4);
      } else {
        const dist = 2.6;
        const pitch = THREE.MathUtils.clamp(player.camPitch, 0.04, 0.42);
        const rawPos = pPos.clone()
          .addScaledVector(player.camForward, -Math.cos(pitch) * dist)
          .add(new THREE.Vector3(0, Math.sin(pitch) * dist + 1.38, 0));
        desiredPos.copy(schoolInterior.clampCameraPos(pPos.x, pPos.y + 1.1, pPos.z, rawPos.x, rawPos.y, rawPos.z));
        desiredTarget.copy(pPos).add(new THREE.Vector3(0, 1.05, 0)).addScaledVector(player.camForward, 1.8);
      }
      desiredUp.set(0, 1, 0);
    } else if (player.worldMode === 'house-interior' && houseInterior) {
      // 🏠 けんちゃん家（3Dマイルーム）専用カメラ（壁・天井クランプ付き！）
      if (mode === 'first') {
        desiredPos.set(pPos.x, Math.min(pPos.y + 1.24, 3.0), pPos.z);
        const lookDir = player.camForward.clone().multiplyScalar(Math.cos(player.camPitch))
          .addScaledVector(player.up, Math.sin(player.camPitch)).normalize();
        desiredTarget.copy(desiredPos).addScaledVector(lookDir, 6);
      } else if (mode === 'space') {
        desiredPos.set(player.basePos.x * 0.35, 3.12, 4.15);
        desiredTarget.set(0, 1.0, -1.6);
      } else {
        const dist = 3.2;
        const pitch = THREE.MathUtils.clamp(player.camPitch, 0.06, 0.48);
        const rawPos = pPos.clone()
          .addScaledVector(player.camForward, -Math.cos(pitch) * dist)
          .add(new THREE.Vector3(0, Math.sin(pitch) * dist + 1.48, 0));
        desiredPos.copy(houseInterior.clampCameraPos(pPos.x, pPos.y + 1.15, pPos.z, rawPos.x, rawPos.y, rawPos.z));
        desiredTarget.copy(pPos).add(new THREE.Vector3(0, 1.05, 0)).addScaledVector(player.camForward, 1.6);
      }
      desiredUp.set(0, 1, 0);
    } else if (player.worldMode === 'secret-base') {
      // 秘密基地内部専用カメラ（ドームの壁を突き抜けないよう安全クランプ）
      if (mode === 'first') {
        desiredPos.copy(pPos).add(new THREE.Vector3(0, 1.55, 0));
        const lookDir = player.camForward.clone().multiplyScalar(Math.cos(player.camPitch))
          .addScaledVector(player.up, Math.sin(player.camPitch)).normalize();
        desiredTarget.copy(desiredPos).addScaledVector(lookDir, 8);
      } else if (mode === 'space') {
        // 秘密基地全体を見渡すドーム天井ビュー
        desiredPos.set(player.basePos.x * 0.4, 5.8, player.basePos.z * 0.4 + 6.5);
        desiredTarget.set(0, secretBase.FLOOR_Y + 1.4, 0);
      } else {
        const dist = 6.2;
        const pitch = THREE.MathUtils.clamp(player.camPitch, 0.12, 0.72);
        desiredPos.copy(pPos)
          .addScaledVector(player.camForward, -Math.cos(pitch) * dist)
          .add(new THREE.Vector3(0, Math.sin(pitch) * dist + 1.6, 0));
        // 秘密基地ドーム内（半径12.8以内）に収める
        const rLen = Math.hypot(desiredPos.x, desiredPos.z);
        if (rLen > 12.2) {
          desiredPos.x = (desiredPos.x / rLen) * 12.2;
          desiredPos.z = (desiredPos.z / rLen) * 12.2;
        }
        desiredTarget.copy(pPos).add(new THREE.Vector3(0, 1.4, 0)).addScaledVector(player.camForward, 1.6);
      }
      desiredUp.set(0, 1, 0);
    } else if (mode === 'first') {
      if (player.ridingTrain) {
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
        desiredPos.copy(pPos).addScaledVector(player.up, 1.58);
        const lookDir = player.camForward.clone().multiplyScalar(Math.cos(player.camPitch))
          .addScaledVector(player.up, Math.sin(player.camPitch))
          .normalize();
        desiredTarget.copy(desiredPos).addScaledVector(lookDir, 10.0);
      }
    } else if (mode === 'space') {
      const backDist = R * 0.55;
      const upDist = R * 1.38;
      desiredPos.copy(player.up).multiplyScalar(R + upDist)
        .addScaledVector(player.camForward, -backDist);
      desiredTarget.copy(player.up).multiplyScalar(R * 0.52);
    } else {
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

    // 3D地中エレベーター乗車中の専用フレーム更新
    if (elevRide.active) {
      applyTimeVisuals(dt, false);
      updateElevatorRide(dt, elapsed);
      pet.update(dt, elapsed, player, elevRide);
      renderer.render(scene, camera);
      return;
    }

    // ワールド＆秘密基地＆小学校校内＆おつかい光柱のアニメーション更新
    questMgr.update(dt, elapsed);
    if (player.worldMode === 'secret-base') {
      secretBase.update(dt, elapsed);
    } else if (player.worldMode === 'school-interior') {
      schoolInterior.update(dt, elapsed, player, camera);
    } else if (player.worldMode === 'house-interior') {
      if (houseInterior) houseInterior.update(dt, elapsed, player);
    } else {
      clouds.update(dt);
      sobuLine.update(dt, elapsed, gameStarted ? player.up : null);
      highway.update(dt, elapsed, (gameStarted && player.worldMode === 'planet') ? player.up : null);
      buildings.update(dt, elapsed, gameStarted ? player : null, () => {
        const totalCoins = miniGames.addCoins(1);
        if (totalCoins % 5 === 0) {
          showAnnounce('🪙 ほしコイン ' + totalCoins + 'まい たっせい！');
        }
      });
      twinTowers.update(dt, elapsed, gameStarted ? player : null, () => {
        const totalCoins = miniGames.addCoins(1);
        showAnnounce('🪙 ツインタワー屋上コイン ゲット！（計 ' + totalCoins + 'まい）');
      });
      heliSystem.update(dt, elapsed);
      sharpenerMonument.update(dt, elapsed);
    }
    applyTimeVisuals(dt, false);

    if (gameStarted && !isInputLocked()) {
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
      if (player.worldMode === 'helicopter') {
        const ascend = heliUpHold || jumpHold || !!keys['Space'] || !!keys['KeyR'];
        const descend = heliDownHold || !!keys['ControlLeft'] || !!keys['ControlRight'] || !!keys['KeyX'] || !!keys['KeyZ'];
        heliSystem.updateFlight(dt, elapsed, player, { moveX: mx, moveZ: mz, dash: isDash, ascend, descend });
      } else {
        player.update(dt, { moveX: mx, moveZ: mz, dash: isDash }, CAMERA_MODES[camModeIdx].key, secretBase, schoolInterior, houseInterior);
        player.checkHighwayPedestrianBounce(dt, highway);
      }
      pet.update(dt, elapsed, player, elevRide, schoolInterior, houseInterior);
      updateHUD();
    } else if (gameStarted && player.worldMode === 'planet' && player.ridingTrain) {
      // モーダル中は電車だけ位置同期
      player.update(dt, { moveX: 0, moveZ: 0, dash: false }, CAMERA_MODES[camModeIdx].key, secretBase, schoolInterior, houseInterior);
      pet.update(dt, elapsed, player, elevRide, schoolInterior, houseInterior);
    } else {
      pet.update(dt, elapsed, player, elevRide, schoolInterior, houseInterior);
    }

    if (announceTimer > 0) {
      announceTimer -= dt;
      if (announceTimer <= 0) {
        announceBanner.classList.add('hidden');
      }
    }

    updateCamera(dt, elapsed);
    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);
})();
