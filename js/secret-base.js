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
    ctx.fillStyle = '#74c0fc';
    ctx.font = '900 26px "M PLUS Rounded 1c", sans-serif';
    ctx.fillText('あつめたスター： ' + '⭐'.repeat(clearedCount) + '☆'.repeat(5 - clearedCount) + ' (' + clearedCount + '/5)', w / 2, 98);

    const rows = [
      { id: 'school', label: '🏫 小学校 さんすう', unit: 'もん' },
      { id: 'famires', label: '🍔 ファミレス 配膳', unit: 'くみ' },
      { id: 'house', label: '🏠 けんちゃん家 片づけ', unit: 'てん' },
      { id: 'conbini', label: '🏪 コンビニ レジうち', unit: 'こ' },
      { id: 'core', label: '✨ ひみつきち 防衛', unit: 'こ' }
    ];

    ctx.textAlign = 'left';
    rows.forEach((r, idx) => {
      const y = 148 + idx * 44;
      const rec = stats && stats.games && stats.games[r.id] ? stats.games[r.id] : { best: 0, cleared: false };
      ctx.fillStyle = rec.cleared ? 'rgba(56, 217, 169, 0.22)' : 'rgba(255, 255, 255, 0.08)';
      ctx.fillRect(28, y - 26, w - 56, 36);

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 22px "M PLUS Rounded 1c", sans-serif';
      ctx.fillText(r.label, 42, y);

      ctx.textAlign = 'right';
      ctx.fillStyle = rec.cleared ? '#ffd43b' : '#94a3b8';
      ctx.fillText((rec.cleared ? '⭐ ' : '') + 'ベスト ' + rec.best + r.unit, w - 42, y);
      ctx.textAlign = 'left';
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

  global.KenSecretBase = {
    buildSecretBase,
    FLOOR_Y
  };
})(window);
