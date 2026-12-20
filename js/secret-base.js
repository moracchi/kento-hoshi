/* =========================================================
   けんと星 - 星の中心「ひみつきち（コアベース）」3D空間モジュール
   星の中心 (0, 0, 0) に配置される3D歩行可能なドーム型秘密基地
   ========================================================= */

(function (global) {
  'use strict';

  const FLOOR_Y = -3.5;
  const WALK_RADIUS = 10.2;

  // 秘密基地の照明カラーテーマ（照明コンソールで切替可能）
  const THEMES = [
    { name: '💙 サイバーブルー', neon: 0x4dabf7, dome: 0x102042, core: 0x74c0fc, light: 0x74c0fc },
    { name: '💖 ポップピンク', neon: 0xff6b9d, dome: 0x351434, core: 0xffa8c5, light: 0xff87ab },
    { name: '💛 ゴールデンコア', neon: 0xffd43b, dome: 0x2c2210, core: 0xffe066, light: 0xffd43b },
    { name: '💚 ミントサイバー', neon: 0x38d9a9, dome: 0x0e2f2b, core: 0x63e6be, light: 0x38d9a9 }
  ];

  /**
   * 秘密基地内の巨大スコア＆スターボード用テクスチャを描画
   */
  function drawTrophyCanvas(canvas, stats) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);

    // ネオン枠
    ctx.strokeStyle = '#ffd43b';
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    ctx.fillStyle = '#ffd43b';
    ctx.font = '900 32px "M PLUS Rounded 1c", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🏆 けんと星 ひみつきち ボード', w / 2, 54);

    const clearedCount = stats ? stats.clearedCount : 0;
    const totalCount = stats ? stats.total : 9;
    const coinCount = stats ? (stats.coins || 0) : 0;
    ctx.fillStyle = '#74c0fc';
    ctx.font = '900 22px "M PLUS Rounded 1c", sans-serif';
    ctx.fillText('⭐ ' + clearedCount + '/' + totalCount + '   🪙 ほしコイン：' + coinCount + 'まい', w / 2, 92);

    const rows = [
      { id: 'school',   label: '🧮 スピードさんすう', unit: 'てん' },
      { id: 'school3d', label: '🏫 3Dさんすう学校',   unit: 'てん' },
      { id: 'famires',  label: '🍔 ファミレス',       unit: 'てん' },
      { id: 'house',    label: '🏠 けんちゃん家',     unit: 'てん' },
      { id: 'conbini',  label: '🏪 コンビニ',         unit: 'てん' },
      { id: 'core',     label: '✨ ひみつきち',       unit: 'てん' },
      { id: 'train',    label: '🚃 総武線ていしゃ',   unit: 'てん' },
      { id: 'park',     label: '🫧 公園ジャンプ',     unit: 'てん' },
      { id: 'highway',  label: '🛣️ 高速ドライブ',     unit: 'てん' }
    ];

    // 3列×3行で全9種のミニゲーム成績をきれいに一覧表示
    rows.forEach((r, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const bx = 20 + col * 204;
      const by = 118 + row * 86;
      const rec = stats && stats.games && stats.games[r.id] ? stats.games[r.id] : { best: 0, cleared: false };

      ctx.fillStyle = rec.cleared ? 'rgba(56, 217, 169, 0.24)' : 'rgba(255, 255, 255, 0.08)';
      ctx.fillRect(bx, by, 194, 74);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 15px "M PLUS Rounded 1c", sans-serif';
      ctx.fillText((rec.cleared ? '⭐ ' : '☆ ') + r.label, bx + 8, by + 28);

      ctx.fillStyle = rec.cleared ? '#ffd43b' : '#94a3b8';
      ctx.font = '800 14px "M PLUS Rounded 1c", sans-serif';
      ctx.fillText('ベスト：' + rec.best + r.unit, bx + 12, by + 56);
    });
  }

  /**
   * 秘密基地3D空間を構築してコントローラーを返す
   */
  function buildSecretBase(scene) {
    const group = new THREE.Group();
    group.visible = false; // 地上探索中は非表示で負荷ゼロ

    let themeIdx = 0;

    // 1. 星空ドーム（内向き球）
    const domeMat = new THREE.MeshStandardMaterial({
      color: THEMES[0].dome,
      roughness: 0.85,
      side: THREE.BackSide
    });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(14.6, 32, 24), domeMat);
    group.add(dome);

    // ドーム内のキラキラ星飾り
    const starPts = [];
    const rand = KenSphere.createSeededRandom(555123);
    for (let i = 0; i < 240; i++) {
      const u = rand() * 0.9 + 0.05; // 上半球中心
      const th = rand() * Math.PI * 2;
      const rad = 13.6;
      const sq = Math.sqrt(1 - u * u);
      starPts.push(rad * sq * Math.cos(th), rad * u - 1.5, rad * sq * Math.sin(th));
    }
    const baseStarGeo = new THREE.BufferGeometry();
    baseStarGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPts, 3));
    const baseStars = new THREE.Points(
      baseStarGeo,
      new THREE.PointsMaterial({ color: 0xfff3bf, size: 0.25 })
    );
    group.add(baseStars);

    // 2. 明るいポップな秘密基地フロア（円形・半径11.5m）
    const floorCanvas = document.createElement('canvas');
    floorCanvas.width = 512;
    floorCanvas.height = 512;
    const fctx = floorCanvas.getContext('2d');
    fctx.fillStyle = '#1e293b';
    fctx.fillRect(0, 0, 512, 512);
    // ポップな同心円と放射グリッド
    fctx.strokeStyle = 'rgba(116, 192, 252, 0.35)';
    fctx.lineWidth = 4;
    [70, 140, 210, 244].forEach((rr) => {
      fctx.beginPath();
      fctx.arc(256, 256, rr, 0, Math.PI * 2);
      fctx.stroke();
    });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      fctx.beginPath();
      fctx.moveTo(256, 256);
      fctx.lineTo(256 + Math.cos(a) * 250, 256 + Math.sin(a) * 250);
      fctx.stroke();
    }
    const floorTex = new THREE.CanvasTexture(floorCanvas);
    floorTex.encoding = THREE.sRGBEncoding;

    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(11.6, 11.6, 0.5, 36),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.55, metalness: 0.2 })
    );
    floor.position.y = FLOOR_Y - 0.25;
    floor.receiveShadow = true;
    group.add(floor);

    // 外周ネオンリング＆8本のドームアーチ柱
    const neonMat = new THREE.MeshStandardMaterial({
      color: THEMES[0].neon,
      emissive: THEMES[0].neon,
      emissiveIntensity: 1.1,
      roughness: 0.2
    });

    const floorRim = new THREE.Mesh(new THREE.TorusGeometry(11.1, 0.16, 10, 48), neonMat);
    floorRim.rotation.x = Math.PI / 2;
    floorRim.position.y = FLOOR_Y + 0.08;
    group.add(floorRim);

    const archMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45, metalness: 0.3 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 7.5, 8), archMat);
      pillar.position.set(Math.cos(a) * 11.1, FLOOR_Y + 3.6, Math.sin(a) * 11.1);
      group.add(pillar);

      const glowStrip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 6.2, 0.14), neonMat);
      glowStrip.position.set(Math.cos(a) * 10.85, FLOOR_Y + 3.2, Math.sin(a) * 10.85);
      group.add(glowStrip);
    }

    // 3. 中央「✨ けんと星コア＆ミニホログラム司令台」
    const coreGroup = new THREE.Group();
    coreGroup.position.set(0, FLOOR_Y, 0);

    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(2.1, 2.5, 1.0, 20),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.4, metalness: 0.2 })
    );
    pedestal.position.y = 0.5;
    coreGroup.add(pedestal);

    const pedRing = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.1, 8, 32), neonMat);
    pedRing.rotation.x = Math.PI / 2;
    pedRing.position.y = 1.02;
    coreGroup.add(pedRing);

    // 浮かぶミニ「けんと星」ホログラム！
    const holoGroup = new THREE.Group();
    holoGroup.position.y = 3.1;
    const miniPlanet = new THREE.Mesh(
      new THREE.SphereGeometry(1.1, 20, 16),
      new THREE.MeshStandardMaterial({
        color: 0x8ce99a,
        emissive: 0x38d9a9,
        emissiveIntensity: 0.45,
        roughness: 0.35,
        transparent: true,
        opacity: 0.9
      })
    );
    holoGroup.add(miniPlanet);

    // ミニ総武線イエローリング＆ミニ防音ガラスリング
    const miniRail = new THREE.Mesh(
      new THREE.TorusGeometry(1.22, 0.055, 8, 36),
      new THREE.MeshStandardMaterial({ color: 0xffd43b, emissive: 0xffd43b, emissiveIntensity: 0.9 })
    );
    miniRail.rotation.x = Math.PI / 2;
    holoGroup.add(miniRail);

    const miniHwy = new THREE.Mesh(
      new THREE.TorusGeometry(1.42, 0.06, 8, 36),
      new THREE.MeshStandardMaterial({
        color: 0x74c0fc,
        emissive: 0x4dabf7,
        emissiveIntensity: 0.85,
        transparent: true,
        opacity: 0.78
      })
    );
    miniHwy.rotation.set(Math.PI / 2 - 1.0, 0.3, 0);
    holoGroup.add(miniHwy);

    // コア上空に浮かぶ星クリスタル
    const crystalMat = new THREE.MeshStandardMaterial({
      color: THEMES[0].core,
      emissive: THEMES[0].core,
      emissiveIntensity: 1.2,
      roughness: 0.1
    });
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), crystalMat);
    crystal.position.y = 5.4;
    coreGroup.add(holoGroup, crystal);
    group.add(coreGroup);

    // 4. 北側（z = -8.4）：地上へ貫通するガラスエレベーターシャフト！
    const elevGroup = new THREE.Group();
    elevGroup.position.set(0, FLOOR_Y, -8.4);

    const shaftGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(1.7, 1.7, 22, 18, 1, true),
      new THREE.MeshStandardMaterial({
        color: 0x74c0fc,
        transparent: true,
        opacity: 0.4,
        side: THREE.DoubleSide
      })
    );
    shaftGlass.position.y = 7.0;
    elevGroup.add(shaftGlass);

    // 貫通シャフトの4本支柱
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 22, 8), archMat);
      bar.position.set(Math.cos(a) * 1.75, 7.0, Math.sin(a) * 1.75);
      elevGroup.add(bar);
    }

    const elevSignTex = KenTextures.createSignTexture({
      width: 512,
      height: 128,
      bg: '#1c7ed6',
      border: '#ffd43b',
      fg: '#ffffff',
      text: '🛗 ほしエレベーター',
      subText: 'きた側 ／ みなみ側（うらがわ）へ',
      subFg: '#fff3bf',
      fontSize: 38,
      subFontSize: 22
    });
    const elevSign = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 0.95, 0.16),
      new THREE.MeshStandardMaterial({ map: elevSignTex, emissive: 0xd0ebff, emissiveIntensity: 0.35 })
    );
    elevSign.position.set(0, 3.6, 1.85);
    elevGroup.add(elevSign);

    const elevRing = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.1, 8, 24), neonMat);
    elevRing.rotation.x = Math.PI / 2;
    elevRing.position.set(0, 0.14, 2.5);
    elevGroup.add(elevRing);
    group.add(elevGroup);

    // 5. 右奥（x = 6.8, z = -3.8）：大型トロフィー＆ハイスコアモニター
    const trophyCanvas = document.createElement('canvas');
    trophyCanvas.width = 640;
    trophyCanvas.height = 400;
    drawTrophyCanvas(trophyCanvas, null);
    const trophyTex = new THREE.CanvasTexture(trophyCanvas);
    trophyTex.encoding = THREE.sRGBEncoding;

    const screenGroup = new THREE.Group();
    screenGroup.position.set(6.8, FLOOR_Y, -3.6);
    screenGroup.rotation.y = -Math.PI * 0.34;

    const screenFrame = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 3.3, 0.25),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 })
    );
    screenFrame.position.y = 2.5;
    screenGroup.add(screenFrame);

    const screenFace = new THREE.Mesh(
      new THREE.PlaneGeometry(4.85, 3.0),
      new THREE.MeshBasicMaterial({ map: trophyTex })
    );
    screenFace.position.set(0, 2.5, 0.14);
    screenGroup.add(screenFace);

    const standL = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 1.2, 8), archMat);
    standL.position.set(-1.6, 0.6, 0);
    const standR = standL.clone();
    standR.position.x = 1.6;
    screenGroup.add(standL, standR);
    group.add(screenGroup);

    // 6. 左手前（x = -6.2, z = 2.6）：秘密基地くつろぎソファ＆ラグ＆お菓子テーブル＆本棚
    const lounge = new THREE.Group();
    lounge.position.set(-6.0, FLOOR_Y, 2.6);
    lounge.rotation.y = Math.PI * 0.32;

    // まるい黄色ラグマット
    const rug = new THREE.Mesh(
      new THREE.CylinderGeometry(2.8, 2.8, 0.06, 24),
      new THREE.MeshStandardMaterial({ color: 0xffd43b, roughness: 0.9 })
    );
    rug.position.y = 0.03;
    lounge.add(rug);

    // 赤いポップソファ
    const sofaMat = new THREE.MeshStandardMaterial({ color: 0xff6b6b, roughness: 0.75 });
    const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.65, 1.2), sofaMat);
    sofaBase.position.set(0, 0.35, -1.2);
    const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.9, 0.35), sofaMat);
    sofaBack.position.set(0, 0.95, -1.65);
    lounge.add(sofaBase, sofaBack);

    // クッション2個
    [[-0.9, 0x74c0fc], [0.9, 0x63e6be]].forEach(([cx, col]) => {
      const cush = new THREE.Mesh(
        new THREE.BoxGeometry(0.6, 0.55, 0.25),
        new THREE.MeshStandardMaterial({ color: col })
      );
      cush.position.set(cx, 0.85, -1.32);
      cush.rotation.z = cx > 0 ? 0.12 : -0.12;
      lounge.add(cush);
    });

    // ローテーブル＆おやつ＆ジュース
    const tbl = new THREE.Mesh(
      new THREE.CylinderGeometry(1.0, 1.0, 0.12, 18),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })
    );
    tbl.position.set(0, 0.55, 0.45);
    const tblLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.52, 10), archMat);
    tblLeg.position.set(0, 0.26, 0.45);
    const snackBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.28, 0.35),
      new THREE.MeshStandardMaterial({ color: 0xff922b })
    );
    snackBox.position.set(-0.25, 0.75, 0.4);
    const drinkCan = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 0.26, 10),
      new THREE.MeshStandardMaterial({ color: 0x339af0 })
    );
    drinkCan.position.set(0.32, 0.74, 0.52);
    lounge.add(tbl, tblLeg, snackBox, drinkCan);
    group.add(lounge);

    // 7. 右手前（x = 6.2, z = 4.2）：照明＆ミュージック切替コンソール！
    const consoleGroup = new THREE.Group();
    consoleGroup.position.set(6.2, FLOOR_Y, 4.2);
    consoleGroup.rotation.y = -Math.PI * 0.72;

    const cBody = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 1.1, 1.0),
      new THREE.MeshStandardMaterial({ color: 0x495057, roughness: 0.45 })
    );
    cBody.position.y = 0.55;
    consoleGroup.add(cBody);

    // 光るカラフルボタン3つ
    [0xff6b9d, 0xffd43b, 0x38d9a9].forEach((col, i) => {
      const btn = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.24, 0.18, 12),
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.9 })
      );
      btn.position.set(-0.55 + i * 0.55, 1.15, 0);
      consoleGroup.add(btn);
    });
    group.add(consoleGroup);

    // 8. 秘密基地専用ライト（明るく見やすいポップな室内光）
    const baseAmbient = new THREE.AmbientLight(0xffffff, 0.65);
    const coreLight = new THREE.PointLight(THEMES[0].light, 1.8, 32);
    coreLight.position.set(0, 4.5, 0);
    const fillPt1 = new THREE.PointLight(0xffffff, 0.9, 26);
    fillPt1.position.set(-7, 3.0, 6);
    const fillPt2 = new THREE.PointLight(0xffe066, 0.8, 26);
    fillPt2.position.set(7, 3.0, -5);
    group.add(baseAmbient, coreLight, fillPt1, fillPt2);

    scene.add(group);

    // 秘密基地内のインタラクションスポット（フラット座標 x, z）
    const interiorSpots = [
      {
        id: 'base-elevator',
        type: 'elevator',
        side: 'core',
        x: 0,
        z: -5.8,
        radius: 3.3,
        buttonText: '🛗 エレベーターにのる（地上へ）',
        theme: 'elevator'
      },
      {
        id: 'base-core-game',
        type: 'minigame',
        gameId: 'core',
        x: 0,
        z: 0,
        radius: 4.1,
        buttonText: '✨ スター防衛ミッションであそぶ！',
        theme: 'core'
      },
      {
        id: 'base-lighting',
        type: 'base-theme',
        x: 6.2,
        z: 4.2,
        radius: 2.9,
        buttonText: '💡 ひみつきちの ライトをきりかえ！',
        theme: 'house'
      }
    ];

    function refreshBoard(stats) {
      drawTrophyCanvas(trophyCanvas, stats);
      trophyTex.needsUpdate = true;
    }

    function cycleTheme() {
      themeIdx = (themeIdx + 1) % THEMES.length;
      const t = THEMES[themeIdx];
      domeMat.color.setHex(t.dome);
      neonMat.color.setHex(t.neon);
      neonMat.emissive.setHex(t.neon);
      crystalMat.color.setHex(t.core);
      crystalMat.emissive.setHex(t.core);
      coreLight.color.setHex(t.light);
      return t.name;
    }

    function update(dt, elapsed) {
      if (!group.visible) return;
      holoGroup.rotation.y = elapsed * 0.55;
      miniHwy.rotation.z = elapsed * 0.35;
      crystal.rotation.y = elapsed * 1.3;
      crystal.position.y = 5.3 + Math.sin(elapsed * 2.4) * 0.25;
      elevRing.rotation.z = elapsed * 1.4;
      baseStars.rotation.y = elapsed * 0.04;
    }

    /** 秘密基地内の移動境界＆中央台座の簡易衝突解決 */
    function resolveInteriorPos(x, z) {
      let rx = x;
      let rz = z;
      // 外周円形壁
      const dOuter = Math.hypot(rx, rz);
      if (dOuter > WALK_RADIUS) {
        rx = (rx / dOuter) * WALK_RADIUS;
        rz = (rz / dOuter) * WALK_RADIUS;
      }
      // 中央ホログラム台座（半径2.65）
      const dCore = Math.hypot(rx, rz);
      if (dCore < 2.65) {
        if (dCore < 0.001) {
          rz = 2.65;
        } else {
          rx = (rx / dCore) * 2.65;
          rz = (rz / dCore) * 2.65;
        }
      }
      // 北側エレベーターシャフト柱（中心 0, -8.4, 半径 2.1）
      const dxE = rx - 0;
      const dzE = rz - (-8.4);
      const dElev = Math.hypot(dxE, dzE);
      if (dElev < 2.1) {
        if (dElev < 0.001) {
          rz = -6.3;
        } else {
          rx = (dxE / dElev) * 2.1;
          rz = -8.4 + (dzE / dElev) * 2.1;
        }
      }
      return { x: rx, z: rz };
    }

    function findNearestSpot(x, z) {
      let best = null;
      let bestD = Infinity;
      for (let i = 0; i < interiorSpots.length; i++) {
        const sp = interiorSpots[i];
        const d = Math.hypot(x - sp.x, z - sp.z);
        if (d < sp.radius && d < bestD) {
          bestD = d;
          best = sp;
        }
      }
      return best;
    }

    return {
      group,
      FLOOR_Y,
      setActive: function (active) {
        group.visible = !!active;
      },
      update,
      refreshBoard,
      cycleTheme,
      resolveInteriorPos,
      findNearestSpot
    };
  }

  /**
   * 3D地中貫通エレベーターシャフト（多層地層・化石・キラキラ鉱石・コアゲート・ガラスキャビン）を構築
   * Y = +58 が「きた側地表」、Y = 0 が「ほしの中心（ひみつきち）」、Y = -58 が「うらがわ地表」
   */
  function buildUndergroundShaft(scene) {
    const group = new THREE.Group();
    group.visible = false;

    const R = KenSphere.PLANET_RADIUS; // 58
    const shaftRadius = 4.6;
    const rand = KenSphere.createSeededRandom(20260401);

    // 1. 地層テクスチャ（土→岩盤→深層岩→星コア→深層岩→岩盤→土の対称グラデーション＆ブロック模様）
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 1024;
    const ctx = c.getContext('2d');

    // 上端(0) = きた地表(+58m), 中央(512) = 星の中心(0m), 下端(1024) = うらがわ地表(-58m)
    const g = ctx.createLinearGradient(0, 0, 0, 1024);
    g.addColorStop(0.00, '#74b816'); // 芝生・表土
    g.addColorStop(0.03, '#8d5b3c'); // 土の層
    g.addColorStop(0.14, '#794c31'); // 深い土
    g.addColorStop(0.18, '#64748b'); // 岩盤層
    g.addColorStop(0.32, '#475569'); // 硬い岩盤
    g.addColorStop(0.36, '#263147'); // 深層岩・鉱石層
    g.addColorStop(0.45, '#1b1d3c'); // 星コア近傍
    g.addColorStop(0.50, '#1e3a8a'); // ほしの中心コア！
    g.addColorStop(0.55, '#1b1d3c');
    g.addColorStop(0.64, '#263147');
    g.addColorStop(0.68, '#475569');
    g.addColorStop(0.82, '#64748b');
    g.addColorStop(0.86, '#794c31');
    g.addColorStop(0.97, '#8d5b3c');
    g.addColorStop(1.00, '#74b816');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 1024);

    // マイクラ風の地層ブロック・小石テクスチャ模様
    for (let row = 0; row < 64; row++) {
      const y = row * 16;
      for (let col = 0; col < 16; col++) {
        const x = col * 32;
        const alpha = 0.05 + rand() * 0.14;
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,' + alpha + ')' : 'rgba(0,0,0,' + alpha + ')';
        ctx.fillRect(x, y, 30, 14);
      }
    }

    // 深度目盛りライン（10mごと）
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    for (let y = 64; y < 1024; y += 64) {
      ctx.fillRect(0, y, 512, 3);
    }

    const wallTex = new THREE.CanvasTexture(c);
    wallTex.encoding = THREE.sRGBEncoding;
    wallTex.wrapS = THREE.RepeatWrapping;
    wallTex.repeat.set(2, 1);

    const tunnelWall = new THREE.Mesh(
      new THREE.CylinderGeometry(shaftRadius, shaftRadius, R * 2 + 4, 24, 1, true),
      new THREE.MeshStandardMaterial({
        map: wallTex,
        roughness: 0.85,
        side: THREE.BackSide
      })
    );
    group.add(tunnelWall);

    // 上端＆下端に地上へつながる明るい空キャップ
    const skyCapMat = new THREE.MeshBasicMaterial({ color: 0xa5d8ff, side: THREE.DoubleSide });
    const topCap = new THREE.Mesh(new THREE.CircleGeometry(shaftRadius + 0.2, 20), skyCapMat);
    topCap.rotation.x = Math.PI / 2;
    topCap.position.y = R + 2;
    const botCap = topCap.clone();
    botCap.position.y = -(R + 2);
    group.add(topCap, botCap);

    // 2. 縦に貫く4本のエレベーターガイドレール＆光る深度リング
    const railMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.5, roughness: 0.35 });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const rMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, R * 2, 8), railMat);
      rMesh.position.set(Math.cos(a) * 2.15, 0, Math.sin(a) * 2.15);
      group.add(rMesh);
    }

    const ringCols = [0x74c0fc, 0x38d9a9, 0xffd43b, 0xb197fc];
    for (let y = -52; y <= 52; y += 8) {
      const distCore = Math.abs(y);
      const col = distCore < 10 ? 0xffd43b : ringCols[Math.abs(y / 8) % ringCols.length];
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(shaftRadius - 0.12, distCore < 10 ? 0.16 : 0.09, 8, 28),
        new THREE.MeshStandardMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: distCore < 10 ? 1.4 : 0.75
        })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = y;
      group.add(ring);
    }

    // 3. 地層ごとの3Dオブジェクト（土の根っこ・地下パイプ・化石・マイクラ風鉱石・星コア結晶！）
    const rootMat = new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.9 });
    const pipeMat = new THREE.MeshStandardMaterial({ color: 0xff922b, roughness: 0.45, metalness: 0.25 });
    const boneMat = new THREE.MeshStandardMaterial({ color: 0xf8f9fa, roughness: 0.7 });
    const orePalette = [
      { col: 0x38d9a9, em: 0x20c997 }, // エメラルド
      { col: 0x4dabf7, em: 0x22b8cf }, // ダイヤモンド
      { col: 0xffd43b, em: 0xfab005 }, // ゴールド
      { col: 0xff6b6b, em: 0xfa5252 }, // レッドストーン
      { col: 0xcc5de8, em: 0x9775fa }  // アメジスト
    ];
    const oreMats = orePalette.map((o) => new THREE.MeshStandardMaterial({
      color: o.col,
      emissive: o.em,
      emissiveIntensity: 0.95,
      roughness: 0.2
    }));

    const spinCrystals = [];

    // 北側(+y)と南側(-y)の両側の地層を賑やかに装飾
    [-1, 1].forEach((hemi) => {
      // (a) 浅い層（深度 3〜14m）：突き出す木の根っこ＆カラフル地下水道管
      for (let i = 0; i < 16; i++) {
        const depth = 3 + rand() * 11;
        const y = hemi * (R - depth);
        const ang = rand() * Math.PI * 2;
        const isPipe = i % 3 === 0;
        const obj = new THREE.Mesh(
          isPipe
            ? new THREE.CylinderGeometry(0.22, 0.22, 1.4, 10)
            : new THREE.CylinderGeometry(0.08, 0.18, 1.5, 6),
          isPipe ? pipeMat : rootMat
        );
        obj.position.set(Math.cos(ang) * (shaftRadius - 0.55), y, Math.sin(ang) * (shaftRadius - 0.55));
        obj.rotation.z = Math.PI / 2 + (rand() - 0.5) * 0.5;
        obj.rotation.y = -ang;
        group.add(obj);
      }

      // (b) 岩盤層（深度 15〜29m）：突き出す岩ブロック＆白い恐竜の化石骨！
      const rockMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 });
      for (let i = 0; i < 18; i++) {
        const depth = 15 + rand() * 14;
        const y = hemi * (R - depth);
        const ang = rand() * Math.PI * 2;
        if (i % 4 === 0) {
          // 化石（白いボーン）
          const bone = new THREE.Group();
          const mid = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.1, 8), boneMat);
          mid.rotation.z = Math.PI / 2;
          const k1 = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), boneMat);
          k1.position.x = -0.52;
          const k2 = k1.clone();
          k2.position.x = 0.52;
          bone.add(mid, k1, k2);
          bone.position.set(Math.cos(ang) * (shaftRadius - 0.35), y, Math.sin(ang) * (shaftRadius - 0.35));
          bone.rotation.y = -ang + Math.PI / 2;
          bone.rotation.z = (rand() - 0.5) * 0.6;
          group.add(bone);
        } else {
          const rock = new THREE.Mesh(
            new THREE.DodecahedronGeometry(0.45 + rand() * 0.35, 0),
            rockMat
          );
          rock.position.set(Math.cos(ang) * (shaftRadius - 0.25), y, Math.sin(ang) * (shaftRadius - 0.25));
          group.add(rock);
        }
      }

      // (c) 深層鉱石層（深度 30〜48m）：マイクラ風にキラキラ光る宝石・鉱石クラスター！
      for (let i = 0; i < 34; i++) {
        const depth = 30 + rand() * 18;
        const y = hemi * (R - depth);
        const ang = rand() * Math.PI * 2;
        const mat = oreMats[i % oreMats.length];
        const ore = new THREE.Mesh(
          i % 2 === 0
            ? new THREE.OctahedronGeometry(0.42 + rand() * 0.28, 0)
            : new THREE.BoxGeometry(0.65, 0.65, 0.65),
          mat
        );
        ore.position.set(Math.cos(ang) * (shaftRadius - 0.35), y, Math.sin(ang) * (shaftRadius - 0.35));
        ore.rotation.set(rand() * 3, rand() * 3, rand() * 3);
        group.add(ore);
      }

      // (d) コア層（深度 49〜57m）：星の中心を囲む光るクリスタル柱！
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const y = hemi * (3.5 + (i % 2) * 3.5);
        const cry = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.65, 0),
          oreMats[i % 3]
        );
        cry.position.set(Math.cos(ang) * (shaftRadius - 0.8), y, Math.sin(ang) * (shaftRadius - 0.8));
        group.add(cry);
        spinCrystals.push(cry);
      }
    });

    // 4. 乗って移動する「シースルーガラスエレベーターキャビン」本体！
    const cabin = new THREE.Group();

    const cabFloor = new THREE.Mesh(
      new THREE.CylinderGeometry(1.85, 1.95, 0.24, 20),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.4, metalness: 0.25 })
    );
    cabFloor.position.y = -0.12;
    cabin.add(cabFloor);

    const cabRim = new THREE.Mesh(
      new THREE.TorusGeometry(1.86, 0.08, 8, 28),
      new THREE.MeshStandardMaterial({ color: 0xffd43b, emissive: 0xffd43b, emissiveIntensity: 0.9 })
    );
    cabRim.rotation.x = Math.PI / 2;
    cabRim.position.y = 0.04;
    cabin.add(cabRim);

    const cabRoof = new THREE.Mesh(
      new THREE.CylinderGeometry(1.65, 1.9, 0.28, 20),
      new THREE.MeshStandardMaterial({ color: 0x339af0, roughness: 0.35 })
    );
    cabRoof.position.y = 2.7;
    cabin.add(cabRoof);

    // 透明なガラス手すり＆4本の細い柱（外の地層がばっちり見える！）
    const cabGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(1.8, 1.8, 1.25, 20, 1, true),
      new THREE.MeshStandardMaterial({
        color: 0xd0f4ff,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    cabGlass.position.y = 0.65;
    cabin.add(cabGlass);

    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.7, 8), railMat);
      p.position.set(Math.cos(a) * 1.78, 1.35, Math.sin(a) * 1.78);
      cabin.add(p);
    }

    // キャビン搭載ライト（地層や鉱石をドラマチックに照らす！）
    const cabLight = new THREE.PointLight(0xfff9db, 2.2, 24);
    cabLight.position.set(0, 2.2, 0);
    const cabDownLight = new THREE.PointLight(0x74c0fc, 1.4, 28);
    cabDownLight.position.set(0, -1.8, 0);
    cabin.add(cabLight, cabDownLight);

    // 全体補助の環境光
    const shaftAmb = new THREE.AmbientLight(0xd0ebff, 0.52);
    group.add(shaftAmb);
    group.add(cabin);
    scene.add(group);

    /** シャフト内の高さ y (-58〜+58) から現在の地層ラベルを返す */
    function getLayerLabel(y) {
      const depth = Math.max(0, R - Math.abs(y));
      if (depth < 3) return '🌿 ちひょう（でぐち）';
      if (depth < 15) return '🌱 土と根っこ・地下パイプの層';
      if (depth < 30) return '🪨 岩盤と恐竜の化石の層';
      if (depth < 49) return '💎 キラキラ鉱石の層（ダイヤ・エメラルド）';
      return '✨ けんと星コア・エネルギー層';
    }

    function update(dt, elapsed, cabinY) {
      if (!group.visible) return;
      cabin.position.y = cabinY;
      for (let i = 0; i < spinCrystals.length; i++) {
        spinCrystals[i].rotation.y = elapsed * 1.6 + i;
      }
    }

    return {
      group,
      cabin,
      setActive: function (active) {
        group.visible = !!active;
      },
      update,
      getLayerLabel
    };
  }

  global.KenSecretBase = {
    buildSecretBase,
    buildUndergroundShaft,
    FLOOR_Y
  };
})(window);
