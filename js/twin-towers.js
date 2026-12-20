/* =========================================================
   けんと星 - 🏙️ けんちゃんツインタワー（ランドマーク＆昼夕夜ライトアップ＆ギミック）
   ・青＆ピンクのメタリックパネル円筒ツインタワー＋めくれ窓（黄／エメラルド発光）
   ・高層＆低層ガラススカイブリッジ＋水辺リフレクション広場＋光るLEDライン＆植栽
   ・昼／夕方（マジックアワー）／夜（サーチライト＆ネオンイルミ）の3段階演出
   ・4種イルミネーションショー切替／音楽ふんすいショー／歩ける展望屋上＆スカイダイブ台
   ・📸 記念フォトモード用カメラアングル／🎈 遊覧ひこうせん「ツインタワー号」
   ========================================================= */

(function (global) {
  'use strict';

  const R = KenSphere.PLANET_RADIUS;
  const reg = KenSphere.WorldRegistry;
  const FONT = '"M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", sans-serif';

  const LIGHT_SHOWS = [
    {
      id: 'classic',
      name: '💎 オリジナル（青×ピンク）',
      blueBody: 0x0e88d3, pinkBody: 0xe6399b,
      blueWin: 0xffd43b, pinkWin: 0x2ecc71,
      beamL: 0x4dabf7, beamR: 0xff66c4,
      fountainCols: [0x4dabf7, 0xffd43b, 0xff66c4, 0x38d9a9],
      rainbow: false
    },
    {
      id: 'rainbow',
      name: '🌈 レインボーウェーブ',
      blueBody: 0x1c9cf6, pinkBody: 0xff4fb0,
      blueWin: 0xffe066, pinkWin: 0x63e6be,
      beamL: 0xffd43b, beamR: 0x63e6be,
      fountainCols: [0xff6b6b, 0xffd43b, 0x51cf66, 0x4dabf7, 0xb197fc],
      rainbow: true
    },
    {
      id: 'sakura',
      name: '🌸 さくら＆スカイ',
      blueBody: 0x38bdf8, pinkBody: 0xf472b6,
      blueWin: 0xfff3bf, pinkWin: 0xfbcfe8,
      beamL: 0x7dd3fc, beamR: 0xf9a8d4,
      fountainCols: [0xf9a8d4, 0x7dd3fc, 0xfff3bf, 0xffffff],
      rainbow: false
    },
    {
      id: 'aurora',
      name: '🌌 ギャラクシーオーロラ',
      blueBody: 0x3b5bdb, pinkBody: 0x9c36b5,
      blueWin: 0x63e6be, pinkWin: 0xd0bfff,
      beamL: 0x20c997, beamR: 0xcc5de8,
      fountainCols: [0x20c997, 0x748ffc, 0xcc5de8, 0xffe066],
      rainbow: false
    }
  ];

  function sphereDrop(x, z) {
    const d2 = x * x + z * z;
    return Math.sqrt(Math.max(1, R * R - d2)) - R;
  }

  function makeCanvasTex(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  /** メタリック円筒タワーのパネルグリッドテクスチャ */
  function createTowerPanelTexture(baseHex, hiHex, seamHex) {
    return makeCanvasTex(512, 512, (g, w, h) => {
      const grad = g.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, baseHex);
      grad.addColorStop(0.28, hiHex);
      grad.addColorStop(0.55, baseHex);
      grad.addColorStop(0.82, hiHex);
      grad.addColorStop(1, baseHex);
      g.fillStyle = grad;
      g.fillRect(0, 0, w, h);

      // パネルごとの微妙な輝度ムラ（建築アルミパネル感！）
      const cols = 16;
      const rows = 20;
      const cw = w / cols;
      const rh = h / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const v = ((r * 7 + c * 13) % 5) - 2;
          g.fillStyle = v > 0 ? 'rgba(255,255,255,' + (v * 0.032) + ')' : 'rgba(0,0,0,' + (-v * 0.028) + ')';
          g.fillRect(c * cw + 1, r * rh + 1, cw - 2, rh - 2);
        }
      }
      // 縦横の目地ライン
      g.strokeStyle = seamHex;
      g.lineWidth = 2;
      for (let c = 0; c <= cols; c++) {
        g.beginPath(); g.moveTo(c * cw, 0); g.lineTo(c * cw, h); g.stroke();
      }
      for (let r = 0; r <= rows; r++) {
        g.beginPath(); g.moveTo(0, r * rh); g.lineTo(w, r * rh); g.stroke();
      }
    });
  }

  /** 頭上に輝く「けんちゃんツインタワー」ネオンロゴ（添付画像の雰囲気を忠実に再現！） */
  function createTwinLogoTexture() {
    return makeCanvasTex(1024, 340, (g, w, h) => {
      g.clearRect(0, 0, w, h);

      // 上部のツインタワー線画アイコン＆光線
      g.save();
      g.strokeStyle = '#fff9db';
      g.shadowColor = '#ffd43b';
      g.shadowBlur = 18;
      g.lineWidth = 5;
      // 左タワーアイコン
      g.strokeRect(w / 2 - 64, 34, 52, 92);
      g.beginPath(); g.ellipse(w / 2 - 38, 34, 26, 8, 0, 0, Math.PI * 2); g.stroke();
      g.strokeRect(w / 2 - 52, 62, 14, 14);
      // 右タワーアイコン
      g.strokeRect(w / 2 + 12, 42, 50, 84);
      g.beginPath(); g.ellipse(w / 2 + 37, 42, 25, 8, 0, 0, Math.PI * 2); g.stroke();
      g.strokeRect(w / 2 + 28, 66, 14, 14);

      // 周囲をぐるっと囲む光のオーバル軌跡
      g.lineWidth = 6;
      g.strokeStyle = '#ffe8a3';
      g.beginPath();
      g.ellipse(w / 2, 198, 445, 76, -0.05, 0.08, Math.PI * 1.92);
      g.stroke();

      // 光のきらめき星（リングの前後）
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(w / 2 - 8, 274, 8, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(w / 2 + 330, 128, 6, 0, Math.PI * 2); g.fill();
      g.restore();

      // メインタイトル文字「けんちゃんツインタワー」
      g.save();
      g.font = '900 84px ' + FONT;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.shadowColor = '#ffe066';
      g.shadowBlur = 24;
      g.lineWidth = 10;
      g.strokeStyle = 'rgba(20, 30, 62, 0.72)';
      g.strokeText('けんちゃんツインタワー', w / 2, 196);
      const tGrad = g.createLinearGradient(0, 140, 0, 240);
      tGrad.addColorStop(0, '#ffffff');
      tGrad.addColorStop(0.55, '#fff4cc');
      tGrad.addColorStop(1, '#ffd97d');
      g.fillStyle = tGrad;
      g.fillText('けんちゃんツインタワー', w / 2, 196);
      g.restore();
    });
  }

  /** 球面上にピタッと沿う四角い広場パッチ */
  function createCurvedPatch(width, depth, material, altOffset, offsetX, offsetZ) {
    const geo = new THREE.PlaneGeometry(width, depth, 12, 12);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const alt = altOffset || 0.09;
    const ox = offsetX || 0;
    const oz = offsetZ || 0;
    for (let i = 0; i < pos.count; i++) {
      const wx = pos.getX(i) + ox;
      const wz = pos.getZ(i) + oz;
      const y = Math.sqrt(Math.max(1, (R + alt) * (R + alt) - wx * wx - wz * wz)) - R;
      pos.setXYZ(i, wx, y, wz);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, material);
    m.receiveShadow = true;
    return m;
  }

  /**
   * 🏙️ けんちゃんツインタワー ＆ 🎈 遊覧ひこうせんを構築
   */
  function buildTwinTowers(surfaceGroup, callbacks) {
    const cb = callbacks || {};

    // けんちゃん駅（lat=9, lon=0）の北東方向・見晴らし抜群の好立地！
    // 線路からも高速道路からも十分離れており、スタート直後から水平線にそびえる！
    const lat = 28;
    const lon = 26;
    const dir = KenSphere.latLonToDir(lat, lon);
    // けんちゃん駅 (9, 0) 方向へ正面（+Z：水辺リフレクション広場側）を向ける角度を計算
    const stationDir = KenSphere.latLonToDir(9, 0);
    const baseB = KenSphere.buildTangentBasis(dir, 0);
    const toSta = stationDir.clone().addScaledVector(dir, -stationDir.dot(dir)).normalize();
    const yaw = Math.atan2(toSta.dot(baseB.right), toSta.dot(baseB.forward));

    const root = new THREE.Group();

    const BLUE_X = -3.75;
    const BLUE_R = 3.2;
    const BLUE_H = 18.2;
    const PINK_X = 3.9;
    const PINK_R = 3.5;
    const PINK_H = 19.6;
    const TOWER_Z = -2.2;

    /* ---------- 1. 水辺リフレクション広場＆光るLEDライン ---------- */
    const plazaTex = makeCanvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#d8dee9';
      g.fillRect(0, 0, w, h);
      // タイル舗装
      g.strokeStyle = 'rgba(100, 116, 139, 0.28)';
      g.lineWidth = 2;
      for (let i = 0; i <= 16; i++) {
        g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke();
        g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke();
      }
      // 広場を彩るカーブした光る黄金LEDライン
      g.strokeStyle = '#ffe066';
      g.lineWidth = 7;
      g.beginPath();
      g.moveTo(24, 340);
      g.quadraticCurveTo(256, 280, 488, 340);
      g.stroke();
      g.beginPath();
      g.moveTo(40, 470);
      g.quadraticCurveTo(256, 420, 472, 470);
      g.stroke();
    });
    const plazaMat = new THREE.MeshStandardMaterial({
      map: plazaTex,
      roughness: 0.72,
      metalness: 0.08,
      polygonOffset: true,
      polygonOffsetFactor: -2
    });
    root.add(createCurvedPatch(20.5, 19.0, plazaMat, 0.09, 0, 2.2));

    // 動的リフレクション水盤（時間帯・イルミ色に合わせて青＆ピンクの光がゆらめく！）
    const poolCanvas = document.createElement('canvas');
    poolCanvas.width = 256; poolCanvas.height = 128;
    const poolTex = new THREE.CanvasTexture(poolCanvas);
    poolTex.encoding = THREE.sRGBEncoding;
    const poolMat = new THREE.MeshStandardMaterial({
      map: poolTex,
      emissiveMap: poolTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.15,
      roughness: 0.12,
      metalness: 0.55,
      polygonOffset: true,
      polygonOffsetFactor: -4
    });
    const poolGeo = new THREE.CylinderGeometry(5.3, 5.3, 0.12, 32);
    poolGeo.scale(1.25, 1, 0.52);
    const poolMesh = new THREE.Mesh(poolGeo, poolMat);
    poolMesh.position.set(0.1, 0.14 + sphereDrop(0.1, 7.6), 7.6);
    root.add(poolMesh);

    // 水盤の縁取り（光るゴールドLEDリム）
    const poolRimMat = new THREE.MeshStandardMaterial({
      color: 0xffe066,
      emissive: 0xffc048,
      emissiveIntensity: 0.25,
      roughness: 0.35
    });
    const poolRimGeo = new THREE.TorusGeometry(5.35, 0.12, 8, 36);
    poolRimGeo.rotateX(Math.PI / 2);
    poolRimGeo.scale(1.25, 1, 0.52);
    const poolRim = new THREE.Mesh(poolRimGeo, poolRimMat);
    poolRim.position.set(0.1, 0.21 + sphereDrop(0.1, 7.6), 7.6);
    root.add(poolRim);

    // 広場の丸い花壇＆ボラード照明（写真の雰囲気！）
    const bollardGlowMat = new THREE.MeshStandardMaterial({
      color: 0xfff3bf,
      emissive: 0xffbe55,
      emissiveIntensity: 0.2,
      roughness: 0.25
    });
    const bollardBaseMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 });
    [
      [-7.2, 4.2], [-4.5, 4.8], [-1.8, 4.8], [1.8, 4.8], [4.5, 4.8], [7.2, 4.2],
      [-7.4, 8.2], [7.4, 8.2]
    ].forEach(([bx, bz]) => {
      const by = sphereDrop(bx, bz);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.65, 8), bollardBaseMat);
      post.position.set(bx, 0.32 + by, bz);
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.28, 8), bollardGlowMat);
      tip.position.set(bx, 0.72 + by, bz);
      root.add(post, tip);
    });

    // 左右のおしゃれな植栽プランター＆木
    [[-8.2, 6.2], [8.3, 6.2], [-8.8, 0.8], [8.8, 0.8]].forEach(([px, pz]) => {
      const py = sphereDrop(px, pz);
      const planter = new THREE.Mesh(
        new THREE.CylinderGeometry(1.35, 1.45, 0.42, 14),
        new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.7 })
      );
      planter.position.set(px, 0.2 + py, pz);
      const bush = new THREE.Mesh(
        new THREE.SphereGeometry(0.95, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0x40c057, roughness: 0.82 })
      );
      bush.scale.set(1.15, 0.65, 1.15);
      bush.position.set(px, 0.56 + py, pz);
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.22, 1.9, 8),
        new THREE.MeshStandardMaterial({ color: 0x7c5332, roughness: 0.85 })
      );
      trunk.position.set(px, 1.35 + py, pz);
      const crown = new THREE.Mesh(
        new THREE.SphereGeometry(1.25, 12, 10),
        new THREE.MeshStandardMaterial({ color: 0x51cf66, roughness: 0.78 })
      );
      crown.position.set(px, 2.75 + py, pz);
      crown.castShadow = true;
      root.add(planter, bush, trunk, crown);
    });

    /* ---------- 2. メタリック青タワー ＆ ピンクタワー本体 ---------- */
    const bluePanelTex = createTowerPanelTexture('#0e88d3', '#38bdf8', 'rgba(7, 65, 118, 0.55)');
    const pinkPanelTex = createTowerPanelTexture('#e6399b', '#ff6ec7', 'rgba(130, 18, 86, 0.52)');

    const blueTowerMat = new THREE.MeshStandardMaterial({
      map: bluePanelTex,
      color: 0xffffff,
      emissive: 0x0b5ea8,
      emissiveIntensity: 0.06,
      roughness: 0.34,
      metalness: 0.42
    });
    const pinkTowerMat = new THREE.MeshStandardMaterial({
      map: pinkPanelTex,
      color: 0xffffff,
      emissive: 0xa61e69,
      emissiveIntensity: 0.06,
      roughness: 0.34,
      metalness: 0.42
    });

    const blueTowerGroup = new THREE.Group();
    blueTowerGroup.position.set(BLUE_X, sphereDrop(BLUE_X, TOWER_Z), TOWER_Z);
    const blueCyl = new THREE.Mesh(new THREE.CylinderGeometry(BLUE_R, BLUE_R, BLUE_H - 2.3, 32), blueTowerMat);
    blueCyl.position.y = 2.3 + (BLUE_H - 2.3) / 2;
    blueCyl.castShadow = true;
    blueCyl.receiveShadow = true;
    blueTowerGroup.add(blueCyl);

    const pinkTowerGroup = new THREE.Group();
    pinkTowerGroup.position.set(PINK_X, sphereDrop(PINK_X, TOWER_Z), TOWER_Z);
    const pinkCyl = new THREE.Mesh(new THREE.CylinderGeometry(PINK_R, PINK_R, PINK_H - 2.3, 32), pinkTowerMat);
    pinkCyl.position.y = 2.3 + (PINK_H - 2.3) / 2;
    pinkCyl.castShadow = true;
    pinkCyl.receiveShadow = true;
    pinkTowerGroup.add(pinkCyl);

    // 1F カーブガラスロビー（暖かく光るエントランス！）
    const lobbyGlassMat = new THREE.MeshStandardMaterial({
      color: 0xfff3bf,
      emissive: 0xffb703,
      emissiveIntensity: 0.32,
      roughness: 0.16,
      metalness: 0.25,
      transparent: true,
      opacity: 0.9
    });
    const mullionMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 });
    [
      { grp: blueTowerGroup, r: BLUE_R },
      { grp: pinkTowerGroup, r: PINK_R }
    ].forEach(({ grp, r }) => {
      const lobby = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.96, r * 0.96, 2.35, 28), lobbyGlassMat);
      lobby.position.y = 1.18;
      grp.add(lobby);
      // ガラス柱フレーム
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.4, 0.14), mullionMat);
        bar.position.set(Math.sin(a) * (r * 0.97), 1.2, Math.cos(a) * (r * 0.97));
        bar.rotation.y = a;
        grp.add(bar);
      }
      // エントランス庇アーチリング
      const rim = new THREE.Mesh(new THREE.TorusGeometry(r + 0.08, 0.13, 8, 32), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 }));
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 2.36;
      grp.add(rim);
    });

    // 足元の建築アップライト（夕方・夜に青＆ピンクに下から照らし上げるグロー！）
    const blueUplightMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false
    });
    const pinkUplightMat = new THREE.MeshBasicMaterial({
      color: 0xff66c4, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false
    });
    const blueUpCone = new THREE.Mesh(new THREE.CylinderGeometry(BLUE_R + 0.65, BLUE_R + 0.18, 5.2, 24, 1, true), blueUplightMat);
    blueUpCone.position.y = 4.5;
    blueTowerGroup.add(blueUpCone);
    const pinkUpCone = new THREE.Mesh(new THREE.CylinderGeometry(PINK_R + 0.65, PINK_R + 0.18, 5.6, 24, 1, true), pinkUplightMat);
    pinkUpCone.position.y = 4.7;
    pinkTowerGroup.add(pinkUpCone);

    /* ---------- 3. 名物「めくれカットアウト窓」（青タワー＝黄金発光／ピンクタワー＝エメラルド発光！） ---------- */
    const blueWinMat = new THREE.MeshStandardMaterial({
      color: 0xffe066,
      emissive: 0xffb703,
      emissiveIntensity: 0.45,
      roughness: 0.25
    });
    const pinkWinMat = new THREE.MeshStandardMaterial({
      color: 0x40c057,
      emissive: 0x2ecc71,
      emissiveIntensity: 0.45,
      roughness: 0.25
    });
    const ringLightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const winFlapBlueMat = new THREE.MeshStandardMaterial({ color: 0x1c9cf6, roughness: 0.3, metalness: 0.45, side: THREE.DoubleSide });
    const winFlapPinkMat = new THREE.MeshStandardMaterial({ color: 0xff4fb0, roughness: 0.3, metalness: 0.45, side: THREE.DoubleSide });

    function addPeelingWindow(parentGrp, cylR, y, angleRad, w, h, cavityMat, flapMat, flapSide, addCeilingRing) {
      const holder = new THREE.Group();
      holder.position.set(Math.sin(angleRad) * cylR, y, Math.cos(angleRad) * cylR);
      holder.rotation.y = angleRad;

      // 暗い外枠フレーム
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.18, h + 0.18, 0.22),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
      );
      frame.position.z = -0.02;
      // 光る内部キャビティ（黄金／エメラルド）
      const cavity = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.28), cavityMat);
      cavity.position.z = 0.04;
      holder.add(frame, cavity);

      // ピンクタワー窓内の丸いシーリングライト（写真の象徴ディテール！）
      if (addCeilingRing) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(Math.min(w, h) * 0.22, 0.045, 6, 16), ringLightMat);
        ring.rotation.x = Math.PI / 2.2;
        ring.position.set(0, h * 0.28, 0.2);
        holder.add(ring);
      }

      // 建物の外壁がペリッと外にめくれた立体フラップ！
      const flap = new THREE.Mesh(new THREE.BoxGeometry(w * 0.92, h * 1.08, 0.1), flapMat);
      const hinge = new THREE.Group();
      if (flapSide === 'left') {
        hinge.position.set(-w * 0.48, 0, 0.12);
        flap.position.set(w * 0.46, 0, 0);
        hinge.rotation.y = -0.78;
      } else if (flapSide === 'right') {
        hinge.position.set(w * 0.48, 0, 0.12);
        flap.position.set(-w * 0.46, 0, 0);
        hinge.rotation.y = 0.78;
      } else {
        hinge.position.set(0, h * 0.5, 0.12);
        flap.position.set(0, -h * 0.52, 0);
        hinge.rotation.x = -0.62;
      }
      hinge.add(flap);
      holder.add(hinge);

      parentGrp.add(holder);
    }

    // 青タワーのめくれ窓（正面〜全周にリズムよく配置）
    const blueWindows = [
      [15.4, -0.35, 1.35, 1.85, 'left'],
      [12.0, -0.78, 1.55, 1.7,  'top'],
      [11.6,  0.42, 1.85, 2.75, 'right'], // 大きなめくれパネル（写真中央左！）
      [8.2,  -0.65, 1.3,  1.65, 'left'],
      [6.4,   0.18, 1.6,  1.45, 'right'],
      [4.2,   0.52, 1.5,  2.1,  'left'],
      [13.5,  2.4,  1.5,  1.8,  'right'],
      [8.5,   3.2,  1.6,  1.9,  'left'],
      [11.2, -2.2,  1.45, 1.85, 'top']
    ];
    blueWindows.forEach(([y, a, w, h, s]) => addPeelingWindow(blueTowerGroup, BLUE_R, y, a, w, h, blueWinMat, winFlapBlueMat, s, false));

    // ピンクタワーのめくれ窓（エメラルド発光＋シーリングリング付き！）
    const pinkWindows = [
      [15.2,  0.42, 1.95, 2.15, 'right', true],  // 写真右上の象徴的な大窓！
      [14.4, -0.68, 1.45, 1.8,  'left',  true],
      [11.6, -0.18, 1.35, 1.65, 'top',   false],
      [10.8,  0.72, 1.45, 1.85, 'right', true],
      [7.6,  -0.25, 1.75, 2.25, 'left',  true],
      [6.9,   0.62, 1.65, 2.05, 'right', false],
      [4.1,  -0.55, 1.35, 2.15, 'left',  false],
      [13.8,  2.35, 1.65, 1.95, 'right', true],
      [8.8,   3.35, 1.55, 1.85, 'left',  true],
      [11.8, -2.25, 1.5,  1.75, 'top',   false]
    ];
    pinkWindows.forEach(([y, a, w, h, s, ring]) => addPeelingWindow(pinkTowerGroup, PINK_R, y, a, w, h, pinkWinMat, winFlapPinkMat, s, ring));

    /* ---------- 4. 高層＆低層 2本のガラススカイブリッジ ---------- */
    const bridgeGlassMat = new THREE.MeshStandardMaterial({
      color: 0xfff3bf,
      emissive: 0xffd43b,
      emissiveIntensity: 0.42,
      roughness: 0.18,
      transparent: true,
      opacity: 0.88
    });
    const bridgeFrameMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.4, roughness: 0.35 });

    // 高層スカイブリッジ（y = 14.2）
    const hiBridge = new THREE.Group();
    hiBridge.position.set(0.05, 14.2, TOWER_Z);
    const hbBody = new THREE.Mesh(new THREE.BoxGeometry(3.3, 2.1, 1.75), bridgeGlassMat);
    const hbTop = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.24, 1.95), bridgeFrameMat);
    hbTop.position.y = 1.12;
    const hbBot = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.28, 1.95), bridgeFrameMat);
    hbBot.position.y = -1.12;
    hiBridge.add(hbBody, hbTop, hbBot);
    // スカイブリッジを歩くお客さんシルエット（動くよ！）
    const bridgeWalkers = [];
    const silMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
    for (let i = 0; i < 4; i++) {
      const wkr = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.85, 6), silMat);
      wkr.position.set(-1.1 + i * 0.72, -0.52, 0.2);
      hiBridge.add(wkr);
      bridgeWalkers.push({ mesh: wkr, phase: i * 1.6, dir: i % 2 === 0 ? 1 : -1 });
    }
    root.add(hiBridge);

    // 低層2F連絡ブリッジ（y = 3.2）
    const loBridge = new THREE.Group();
    loBridge.position.set(0.05, 3.2, TOWER_Z + 0.65);
    const lbBody = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.8, 1.6), bridgeGlassMat);
    const lbTop = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.22, 1.75), bridgeFrameMat);
    lbTop.position.y = 0.96;
    const lbBot = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.24, 1.75), bridgeFrameMat);
    lbBot.position.y = -0.96;
    loBridge.add(lbBody, lbTop, lbBot);
    root.add(loBridge);

    /* ---------- 5. 歩ける屋上展望デッキ＆連絡ガラススカイウォーク＆スカイダイブ台！ ---------- */
    const deckFloorMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65 });
    const deckRailMat = new THREE.MeshStandardMaterial({
      color: 0xa5d8ff,
      emissive: 0x4dabf7,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.52,
      roughness: 0.15
    });
    const railTopMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffe066, emissiveIntensity: 0.35 });

    // 青タワー屋上（y = BLUE_H）
    const blueRoofDeck = new THREE.Mesh(new THREE.CylinderGeometry(BLUE_R + 0.12, BLUE_R + 0.12, 0.24, 32), deckFloorMat);
    blueRoofDeck.position.y = BLUE_H;
    const blueRail = new THREE.Mesh(new THREE.CylinderGeometry(BLUE_R + 0.08, BLUE_R + 0.08, 1.05, 28, 1, true), deckRailMat);
    blueRail.position.y = BLUE_H + 0.55;
    blueRail.material = deckRailMat.clone();
    blueRail.material.side = THREE.DoubleSide;
    const blueRailRim = new THREE.Mesh(new THREE.TorusGeometry(BLUE_R + 0.08, 0.08, 8, 32), railTopMat);
    blueRailRim.rotation.x = Math.PI / 2;
    blueRailRim.position.y = BLUE_H + 1.08;
    blueTowerGroup.add(blueRoofDeck, blueRail, blueRailRim);

    // ピンクタワー屋上（y = PINK_H）
    const pinkRoofDeck = new THREE.Mesh(new THREE.CylinderGeometry(PINK_R + 0.12, PINK_R + 0.12, 0.24, 32), deckFloorMat);
    pinkRoofDeck.position.y = PINK_H;
    const pinkRail = new THREE.Mesh(new THREE.CylinderGeometry(PINK_R + 0.08, PINK_R + 0.08, 1.05, 28, 1, true), deckRailMat.clone());
    pinkRail.material.side = THREE.DoubleSide;
    pinkRail.position.y = PINK_H + 0.55;
    const pinkRailRim = new THREE.Mesh(new THREE.TorusGeometry(PINK_R + 0.08, 0.08, 8, 32), railTopMat);
    pinkRailRim.rotation.x = Math.PI / 2;
    pinkRailRim.position.y = PINK_H + 1.08;
    pinkTowerGroup.add(pinkRoofDeck, pinkRail, pinkRailRim);

    // 屋上どうしをつなぐ歩ける光るガラス・スカイウォーク（BLUE_H ⇄ PINK_H ゆるやかなスロープ！）
    const swStartX = BLUE_X + 1.4;
    const swEndX = PINK_X - 1.5;
    const swDx = swEndX - swStartX;
    const swDy = PINK_H - BLUE_H;
    const skyWalkLen = Math.hypot(swDx, swDy);
    const skyWalkMidX = (swStartX + swEndX) * 0.5;
    const skyWalkMidY = (BLUE_H + PINK_H) * 0.5 + sphereDrop(0, TOWER_Z);
    const skyWalkTilt = Math.atan2(swDy, swDx);
    const skyWalk = new THREE.Mesh(
      new THREE.BoxGeometry(skyWalkLen + 0.4, 0.22, 2.3),
      new THREE.MeshStandardMaterial({ color: 0xe7f5ff, emissive: 0x74c0fc, emissiveIntensity: 0.42, transparent: true, opacity: 0.88 })
    );
    skyWalk.position.set(skyWalkMidX, skyWalkMidY, TOWER_Z);
    skyWalk.rotation.z = skyWalkTilt;
    root.add(skyWalk);

    // 青屋上：1階ロビーへおりるリフトパッド表示
    const downPad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.05, 0.16, 18),
      new THREE.MeshStandardMaterial({ color: 0x339af0, emissive: 0x4dabf7, emissiveIntensity: 0.75 })
    );
    downPad.position.set(-1.1, BLUE_H + 0.18, 0.6);
    blueTowerGroup.add(downPad);

    // ピンク屋上：🚀 スカイダイブ大ジャンプ台（乗ると空高く大ジャンプ！）
    const skydiveBase = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.3, 0.22, 18),
      new THREE.MeshStandardMaterial({ color: 0xf06595, emissive: 0xe6399b, emissiveIntensity: 0.55 })
    );
    skydiveBase.position.set(0.9, PINK_H + 0.18, 0.6);
    const skydiveSpring = new THREE.Mesh(
      new THREE.CylinderGeometry(0.88, 0.88, 0.2, 18),
      new THREE.MeshStandardMaterial({ color: 0xffd43b, emissive: 0xfab005, emissiveIntensity: 0.85 })
    );
    skydiveSpring.position.set(0.9, PINK_H + 0.36, 0.6);
    pinkTowerGroup.add(skydiveBase, skydiveSpring);

    root.add(blueTowerGroup, pinkTowerGroup);

    /* ---------- 6. 頭上に輝く「けんちゃんツインタワー」ネオン看板（裏表どちらも正文字で読める！） ---------- */
    const logoTex = createTwinLogoTexture();
    const logoMat = new THREE.MeshBasicMaterial({
      map: logoTex,
      transparent: true,
      side: THREE.FrontSide,
      depthWrite: false
    });
    const logoGroup = new THREE.Group();
    logoGroup.position.set(0.1, PINK_H + 4.3, TOWER_Z + 1.2);
    const logoFront = new THREE.Mesh(new THREE.PlaneGeometry(15.2, 5.05), logoMat);
    const logoBack = new THREE.Mesh(new THREE.PlaneGeometry(15.2, 5.05), logoMat);
    logoBack.rotation.y = Math.PI;
    logoBack.position.z = -0.08;
    logoGroup.add(logoFront, logoBack);
    root.add(logoGroup);

    /* ---------- 7. 夜間に空を舞う2本のツイン・サーチライトビーム！ ---------- */
    const beamMatL = new THREE.MeshBasicMaterial({
      color: 0x4dabf7, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending
    });
    const beamMatR = new THREE.MeshBasicMaterial({
      color: 0xff66c4, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending
    });
    const beamPivotL = new THREE.Group();
    beamPivotL.position.set(BLUE_X, BLUE_H + 0.4, TOWER_Z);
    const beamConeL = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 0.38, 28, 16, 1, true), beamMatL);
    beamConeL.position.y = 14;
    beamPivotL.add(beamConeL);

    const beamPivotR = new THREE.Group();
    beamPivotR.position.set(PINK_X, PINK_H + 0.4, TOWER_Z);
    const beamConeR = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 0.38, 28, 16, 1, true), beamMatR);
    beamConeR.position.y = 14;
    beamPivotR.add(beamConeR);
    root.add(beamPivotL, beamPivotR);

    /* ---------- 8. ⛲ 水辺リフレクション広場の3D音楽ふんすいジェット群 ---------- */
    const fountainJets = [];
    const fountainDropletGeo = new THREE.SphereGeometry(0.16, 7, 7);
    const fountainNozzles = [
      [-4.2, 7.6], [-2.1, 7.2], [0.1, 7.6], [2.3, 7.2], [4.4, 7.6],
      [-1.2, 8.6], [1.4, 8.6]
    ];
    fountainNozzles.forEach(([nx, nz], ni) => {
      const ny = 0.25 + sphereDrop(nx, nz);
      const col = LIGHT_SHOWS[0].fountainCols[ni % 4];
      const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85 });
      const drops = [];
      for (let k = 0; k < 6; k++) {
        const d = new THREE.Mesh(fountainDropletGeo, mat);
        d.position.set(nx, ny, nz);
        root.add(d);
        drops.push(d);
      }
      fountainJets.push({ nx, ny, nz, drops, mat, phase: ni * 0.72 });
    });

    // 夜間に広場を舞うキラキラ光の粒（ホタル・イルミオーブ）
    const orbPool = [];
    const orbGeo = new THREE.SphereGeometry(0.13, 6, 6);
    for (let i = 0; i < 16; i++) {
      const oMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xffe066 : (i % 4 === 1 ? 0x74c0fc : 0xff87c2),
        transparent: true, opacity: 0
      });
      const om = new THREE.Mesh(orbGeo, oMat);
      const angle = (i / 16) * Math.PI * 2;
      const rad = 4.2 + (i % 4) * 1.9;
      om.position.set(Math.cos(angle) * rad, 1.0 + (i % 5) * 1.2, 3.0 + Math.sin(angle) * 4.5);
      root.add(om);
      orbPool.push({ mesh: om, mat: oMat, baseX: om.position.x, baseZ: om.position.z, phase: i * 0.65 });
    }

    // 広場入口のキラキラアクションリング
    const ringHolder = new THREE.Group();
    const ringZ = 3.55;
    ringHolder.position.set(0.1, 0.24 + sphereDrop(0.1, ringZ), ringZ);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xff66c4, emissive: 0xe6399b, emissiveIntensity: 0.9, roughness: 0.2, transparent: true, opacity: 0.92
    });
    const actRing = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.11, 8, 26), ringMat);
    actRing.rotation.x = Math.PI / 2;
    const actGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), new THREE.MeshStandardMaterial({
      color: 0x4dabf7, emissive: 0x38bdf8, emissiveIntensity: 0.95
    }));
    actGem.position.y = 0.95;
    ringHolder.add(actRing, actGem);
    root.add(ringHolder);

    /* ---------- 球面配置＆コライダー＆屋上歩行パッド登録 ---------- */
    const basis = KenSphere.placeOnSphere(root, dir, 0, yaw);
    surfaceGroup.add(root);

    function localToDir(lx, lz) {
      return dir.clone().multiplyScalar(R)
        .addScaledVector(basis.right, lx)
        .addScaledVector(basis.forward, lz)
        .normalize();
    }

    const blueDir = localToDir(BLUE_X, TOWER_Z);
    const pinkDir = localToDir(PINK_X, TOWER_Z);
    const plazaFrontDir = localToDir(0.1, ringZ);
    const poolSpotDir = localToDir(0.1, 5.1);
    const blueRoofCenterDir = localToDir(BLUE_X, TOWER_Z);
    const pinkRoofCenterDir = localToDir(PINK_X, TOWER_Z);
    const blueRoofSpawnDir = localToDir(BLUE_X, TOWER_Z);
    const skydiveDir = localToDir(PINK_X + 0.9, TOWER_Z + 0.6);
    const downSpotDir = localToDir(BLUE_X - 1.1, TOWER_Z + 0.6);

    // 建物コライダー（高さは屋上デッキの少し下までなので屋上に立てる！）
    reg.addCircleCollider(blueDir, BLUE_R + 0.15, BLUE_H - 0.85, 'twin-tower-blue');
    reg.addCircleCollider(pinkDir, PINK_R + 0.15, PINK_H - 0.85, 'twin-tower-pink');
    reg.reserveSpot(dir, 14.8);

    // 歩ける屋上デッキパッド（青タワー屋上・ピンクタワー屋上）＆連絡スロープ！
    reg.addWalkablePad(blueRoofCenterDir, basis.right, basis.forward, BLUE_R + 0.15, BLUE_R + 0.15, BLUE_H + 0.14);
    reg.addWalkablePad(pinkRoofCenterDir, basis.right, basis.forward, PINK_R + 0.15, PINK_R + 0.15, PINK_H + 0.14);
    reg.addWalkableRamp({
      originDir: dir,
      xAxis: basis.right,
      fwd: basis.forward,
      startX: BLUE_X + 1.4,
      startZ: TOWER_Z,
      endX: PINK_X - 1.5,
      endZ: TOWER_Z,
      startH: BLUE_H + 0.14,
      endH: PINK_H + 0.14,
      halfWidth: 1.55
    });

    // 屋上ボーナスほしコイン（青屋上＆ピンク屋上に1枚ずつ！）
    const roofCoinGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.16, 14);
    roofCoinGeo.rotateX(Math.PI / 2);
    const roofCoinMat = new THREE.MeshStandardMaterial({
      color: 0xffd43b, emissive: 0xfab005, emissiveIntensity: 0.85, metalness: 0.55, roughness: 0.2
    });
    const roofCoins = [
      { dir: localToDir(BLUE_X + 1.2, TOWER_Z - 0.8), alt: BLUE_H + 1.15, respawn: 0 },
      { dir: localToDir(PINK_X - 0.6, TOWER_Z - 1.1), alt: PINK_H + 1.15, respawn: 0 }
    ].map((rc) => {
      const m = new THREE.Mesh(roofCoinGeo, roofCoinMat);
      KenSphere.placeOnSphere(m, rc.dir, rc.alt, 0);
      surfaceGroup.add(m);
      return Object.assign(rc, { mesh: m, pos: m.position.clone() });
    });

    // ランドマーク＆インタラクティブスポット登録
    reg.addLandmark('twin-towers', 'けんちゃんツインタワー', '🏙️', dir, 17);
    reg.addInteractable({
      id: 'twin-tower-hub',
      type: 'twin-tower',
      label: 'けんちゃんツインタワー',
      buttonText: '🏙️ ツインタワー 展望＆ギミック！',
      theme: 'park',
      dir: plazaFrontDir,
      radius: 6.0
    });

    /* ---------- 9. 🎈 けんと星 遊覧ひこうせん「ツインタワー号」（空をゆっくり1周！） ---------- */
    const blimpGroup = new THREE.Group();
    const blimpBody = new THREE.Mesh(
      new THREE.SphereGeometry(2.2, 18, 14),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35, metalness: 0.25 })
    );
    blimpBody.scale.set(0.92, 0.88, 2.35);
    const blimpStripe = new THREE.Mesh(
      new THREE.TorusGeometry(2.04, 0.22, 8, 24),
      new THREE.MeshStandardMaterial({ color: 0xff4fb0, emissive: 0xe6399b, emissiveIntensity: 0.35 })
    );
    const blimpCabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.85, 2.2),
      new THREE.MeshStandardMaterial({ color: 0xffe066, emissive: 0xffb703, emissiveIntensity: 0.5 })
    );
    blimpCabin.position.set(0, -2.05, 0.2);
    const finMat = new THREE.MeshStandardMaterial({ color: 0xff4fb0, roughness: 0.4 });
    const finTop = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.6, 1.5), finMat);
    finTop.position.set(0, 1.4, -3.6);
    const finL = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.14, 1.5), finMat);
    finL.position.set(-1.3, 0, -3.6);
    const finR = finL.clone(); finR.position.x = 1.3;
    const blimpBannerTex = makeCanvasTex(512, 128, (g, w, h) => {
      g.fillStyle = '#0f172a'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#ffd43b'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12);
      g.fillStyle = '#ffe066'; g.font = '900 40px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('🏙️ けんちゃんツインタワー', w / 2, h / 2 + 2);
    });
    const blimpSignMat = new THREE.MeshBasicMaterial({ map: blimpBannerTex });
    const signL = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.96), blimpSignMat);
    signL.position.set(-2.06, 0, 0.2); signL.rotation.y = -Math.PI / 2;
    const signR = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.96), blimpSignMat);
    signR.position.set(2.06, 0, 0.2); signR.rotation.y = Math.PI / 2;
    const blimpBeaconMat = new THREE.MeshBasicMaterial({ color: 0xffe066 });
    const blimpBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), blimpBeaconMat);
    blimpBeacon.position.set(0, 2.25, 0.8);
    blimpGroup.add(blimpBody, blimpStripe, blimpCabin, finTop, finL, finR, signL, signR, blimpBeacon);
    surfaceGroup.add(blimpGroup);

    const blimpCircle = KenSphere.createGreatCircle(
      new THREE.Vector3(-0.35, 0.88, 0.32),
      dir.clone()
    );
    let blimpTheta = 0.25;

    /* ---------- 時間帯（昼／夕／夜）＆イルミショー＆ふんすいショー制御 ---------- */
    let currentTimeKey = 'day';
    let lightShowIdx = 0;
    let fountainShowTimer = 0;
    let fountainRewardCd = 0;
    let skydiveCd = 0;
    let poolDrawAccum = 0;

    function drawReflectionPool(elapsed) {
      const g = poolCanvas.getContext('2d');
      const w = poolCanvas.width, h = poolCanvas.height;
      const sh = LIGHT_SHOWS[lightShowIdx];
      const isNight = currentTimeKey === 'night';
      const isEve = currentTimeKey === 'evening';

      // 水面のベース色（昼＝爽やか空色／夕＝夕焼け紫オレンジ／夜＝深い紺にネオン反射！）
      const bg = g.createLinearGradient(0, 0, 0, h);
      if (isNight) {
        bg.addColorStop(0, '#0c1638');
        bg.addColorStop(1, '#18244a');
      } else if (isEve) {
        bg.addColorStop(0, '#4f4675');
        bg.addColorStop(0.55, '#c96f85');
        bg.addColorStop(1, '#f4a261');
      } else {
        bg.addColorStop(0, '#5ec2ff');
        bg.addColorStop(1, '#a5e1ff');
      }
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);

      // 左右ツインタワーの水面反射柱（波でゆらゆら揺れる！）
      const refAlpha = isNight ? 0.72 : (isEve ? 0.56 : 0.28);
      const bCol = new THREE.Color(sh.blueBody);
      const pCol = new THREE.Color(sh.pinkBody);
      if (sh.rainbow) {
        bCol.setHSL((elapsed * 0.16) % 1, 0.88, 0.56);
        pCol.setHSL((elapsed * 0.16 + 0.42) % 1, 0.88, 0.58);
      }
      const bCss = 'rgba(' + Math.round(bCol.r * 255) + ',' + Math.round(bCol.g * 255) + ',' + Math.round(bCol.b * 255) + ',' + refAlpha + ')';
      const pCss = 'rgba(' + Math.round(pCol.r * 255) + ',' + Math.round(pCol.g * 255) + ',' + Math.round(pCol.b * 255) + ',' + refAlpha + ')';

      for (let y = 4; y < h; y += 6) {
        const wave = Math.sin(elapsed * 3.2 + y * 0.18) * 9;
        g.fillStyle = bCss;
        g.fillRect(36 + wave, y, 76, 4);
        g.fillStyle = pCss;
        g.fillRect(142 - wave, y, 80, 4);
      }
      // 黄金の窓反射スパークル
      if (isNight || isEve || fountainShowTimer > 0) {
        g.fillStyle = 'rgba(255, 224, 102, 0.72)';
        for (let i = 0; i < 14; i++) {
          const sx = (i * 37 + Math.sin(elapsed * 2 + i) * 18 + w) % w;
          const sy = (i * 19 + 8) % h;
          g.fillRect(sx, sy, 14, 2.5);
        }
      }
      poolTex.needsUpdate = true;
    }

    function applyLightingState(elapsed) {
      const sh = LIGHT_SHOWS[lightShowIdx];
      const isNight = currentTimeKey === 'night';
      const isEve = currentTimeKey === 'evening';
      const showBoost = fountainShowTimer > 0 ? 0.45 : 0;

      if (sh.rainbow) {
        const h1 = (elapsed * 0.16) % 1;
        const h2 = (elapsed * 0.16 + 0.42) % 1;
        blueTowerMat.color.setHSL(h1, 0.55, 0.85);
        pinkTowerMat.color.setHSL(h2, 0.55, 0.85);
        blueTowerMat.emissive.setHSL(h1, 0.85, 0.45);
        pinkTowerMat.emissive.setHSL(h2, 0.85, 0.45);
        blueWinMat.emissive.setHSL((h1 + 0.15) % 1, 0.9, 0.55);
        pinkWinMat.emissive.setHSL((h2 + 0.2) % 1, 0.9, 0.55);
        beamMatL.color.setHSL(h1, 0.9, 0.62);
        beamMatR.color.setHSL(h2, 0.9, 0.62);
        blueUplightMat.color.setHSL(h1, 0.9, 0.62);
        pinkUplightMat.color.setHSL(h2, 0.9, 0.62);
      } else {
        blueTowerMat.color.setHex(sh.id === 'classic' ? 0xffffff : sh.blueBody);
        pinkTowerMat.color.setHex(sh.id === 'classic' ? 0xffffff : sh.pinkBody);
        blueTowerMat.emissive.setHex(sh.blueBody);
        pinkTowerMat.emissive.setHex(sh.pinkBody);
        blueWinMat.emissive.setHex(sh.blueWin);
        pinkWinMat.emissive.setHex(sh.pinkWin);
        beamMatL.color.setHex(sh.beamL);
        beamMatR.color.setHex(sh.beamR);
        blueUplightMat.color.setHex(sh.beamL);
        pinkUplightMat.color.setHex(sh.beamR);
      }

      // 昼・夕・夜ごとのライトアップ強度！
      const towerEm = isNight ? 0.52 : (isEve ? 0.28 : 0.05);
      const winEm = isNight ? 1.55 : (isEve ? 1.05 : 0.22);
      blueTowerMat.emissiveIntensity = towerEm + showBoost * 0.3;
      pinkTowerMat.emissiveIntensity = towerEm + showBoost * 0.3;
      blueWinMat.emissiveIntensity = winEm + showBoost;
      pinkWinMat.emissiveIntensity = winEm + showBoost;
      lobbyGlassMat.emissiveIntensity = isNight ? 1.35 : (isEve ? 0.85 : 0.18);
      bridgeGlassMat.emissiveIntensity = isNight ? 1.25 : (isEve ? 0.78 : 0.2);
      poolMat.emissiveIntensity = isNight ? 0.88 : (isEve ? 0.52 : 0.1);
      poolRimMat.emissiveIntensity = isNight ? 1.35 : (isEve ? 0.85 : 0.18);
      bollardGlowMat.emissiveIntensity = isNight ? 1.5 : (isEve ? 0.95 : 0.12);

      // 建築アップライト（夕方からじわっと点灯、夜に鮮やかに！）
      const upOp = isNight ? 0.38 : (isEve ? 0.24 : (fountainShowTimer > 0 ? 0.16 : 0.0));
      blueUplightMat.opacity = upOp;
      pinkUplightMat.opacity = upOp;

      // サーチライト（夜は常時スイング、昼夕もふんすいショー中は点灯！）
      const beamOp = isNight ? 0.3 : (isEve ? 0.14 : (fountainShowTimer > 0 ? 0.2 : 0.0));
      beamMatL.opacity = beamOp;
      beamMatR.opacity = beamOp;
      beamPivotL.visible = beamOp > 0.01;
      beamPivotR.visible = beamOp > 0.01;
      if (beamPivotL.visible) {
        const spd = fountainShowTimer > 0 ? 1.65 : 0.72;
        beamPivotL.rotation.z = Math.sin(elapsed * spd) * 0.42 - 0.12;
        beamPivotL.rotation.x = Math.cos(elapsed * spd * 0.7) * 0.28;
        beamPivotR.rotation.z = -Math.sin(elapsed * spd + 0.8) * 0.42 + 0.12;
        beamPivotR.rotation.x = Math.sin(elapsed * spd * 0.7) * 0.28;
      }

      // 広場を漂う光の粒
      const orbOp = isNight ? 0.85 : (isEve ? 0.45 : (fountainShowTimer > 0 ? 0.75 : 0));
      for (let i = 0; i < orbPool.length; i++) {
        const o = orbPool[i];
        o.mesh.visible = orbOp > 0.02;
        if (!o.mesh.visible) continue;
        o.mat.opacity = orbOp * (0.5 + 0.5 * Math.sin(elapsed * 2.8 + o.phase));
        o.mesh.position.y = 0.9 + ((elapsed * 0.65 + o.phase) % 5.5);
        o.mesh.position.x = o.baseX + Math.sin(elapsed * 1.3 + o.phase) * 0.45;
      }
    }

    function setTimeMode(modeKey) {
      currentTimeKey = modeKey || 'day';
      drawReflectionPool(performance.now() / 1000);
      applyLightingState(performance.now() / 1000);
    }

    function cycleLightShow() {
      lightShowIdx = (lightShowIdx + 1) % LIGHT_SHOWS.length;
      const sh = LIGHT_SHOWS[lightShowIdx];
      fountainJets.forEach((fj, idx) => {
        fj.mat.color.setHex(sh.fountainCols[idx % sh.fountainCols.length]);
      });
      drawReflectionPool(performance.now() / 1000);
      applyLightingState(performance.now() / 1000);
      return sh.name;
    }

    function triggerFountainShow() {
      fountainShowTimer = 10.5;
      if (typeof KenAudio !== 'undefined' && KenAudio.playFountainShow) {
        KenAudio.playFountainShow();
      } else if (typeof KenAudio !== 'undefined') {
        KenAudio.playFanfare();
      }
      let earned = 0;
      if (fountainRewardCd <= 0) {
        fountainRewardCd = 16;
        earned = 3;
        if (cb.onEarnCoins) cb.onEarnCoins(3);
      }
      return earned;
    }

    /** 📸 記念フォトモード用のベストカメラ＆ポーズ位置を返す（広場内から水盤・けんちゃん・ツインタワー・看板を一望！） */
    function getPhotoShot() {
      const camPos = dir.clone().multiplyScalar(R + 4.8)
        .addScaledVector(basis.forward, 16.8)
        .addScaledVector(basis.right, 0.15);
      const targetPos = dir.clone().multiplyScalar(R + 10.6)
        .addScaledVector(basis.forward, -1.2);
      const poseDir = localToDir(0.1, 4.1);
      const poseFwd = basis.forward.clone(); // カメラのほう（正面）を向いてポーズ！
      return { camPos, targetPos, up: dir.clone(), poseDir, poseFwd };
    }

    function getRooftopInfo() {
      return {
        spawnDir: blueRoofSpawnDir,
        spawnAlt: BLUE_H + 0.2,
        forward: basis.right.clone(), // 青屋上中央から光るスカイウォーク＆ピンク屋上を向く！
        groundDir: plazaFrontDir,
        groundFwd: basis.forward.clone().negate(),
        downSpotDir: downSpotDir,
        roofHeight: BLUE_H
      };
    }

    function update(dt, elapsed, player, onCoinCollect) {
      if (fountainShowTimer > 0) fountainShowTimer = Math.max(0, fountainShowTimer - dt);
      if (fountainRewardCd > 0) fountainRewardCd = Math.max(0, fountainRewardCd - dt);
      if (skydiveCd > 0) skydiveCd = Math.max(0, skydiveCd - dt);

      // アクションリング＆頭上ロゴのやわらかな浮遊
      actRing.rotation.z = elapsed * 1.5;
      actGem.rotation.y = elapsed * 2.4;
      actGem.position.y = 0.95 + Math.sin(elapsed * 3.1) * 0.16;
      logoGroup.position.y = PINK_H + 4.3 + Math.sin(elapsed * 1.4) * 0.24;

      // スカイブリッジを行き来するお客さんシルエット
      for (let i = 0; i < bridgeWalkers.length; i++) {
        const w = bridgeWalkers[i];
        w.mesh.position.x = Math.sin(elapsed * 0.55 * w.dir + w.phase) * 1.25;
      }

      // 音楽ふんすいアニメーション（通常時は控えめにキラキラ、ショー中は高くダンス！）
      const showActive = fountainShowTimer > 0;
      for (let i = 0; i < fountainJets.length; i++) {
        const fj = fountainJets[i];
        const maxH = showActive
          ? (4.8 + Math.sin(elapsed * 4.5 + fj.phase) * 2.2)
          : (1.55 + Math.sin(elapsed * 2.2 + fj.phase) * 0.45);
        for (let k = 0; k < fj.drops.length; k++) {
          const u = ((elapsed * (showActive ? 1.8 : 0.95) + k / fj.drops.length + fj.phase) % 1);
          const arcY = 4 * u * (1 - u) * maxH;
          const spread = (u - 0.5) * (showActive ? 1.35 : 0.55);
          fj.drops[k].position.set(
            fj.nx + Math.cos(fj.phase) * spread,
            fj.ny + arcY,
            fj.nz + Math.sin(fj.phase) * spread
          );
          const sc = (showActive ? 1.35 : 0.85) * (0.65 + 0.5 * Math.sin(u * Math.PI));
          fj.drops[k].scale.setScalar(sc);
        }
      }

      // 🎈 遊覧ひこうせん「ツインタワー号」が星の上空をゆっくり周回！
      blimpTheta = (blimpTheta + dt * 0.045) % (Math.PI * 2);
      blimpCircle.placeAtAngle(blimpGroup, blimpTheta, 29.0 + Math.sin(elapsed * 0.8) * 0.9, 0, R);
      blimpBeaconMat.color.setHex(Math.sin(elapsed * 5.2) > 0 ? 0xffe066 : 0xff66c4);

      // 屋上の🚀スカイダイブ大ジャンプ台判定＆屋上ボーナスほしコイン取得！
      if (player && player.worldMode === 'planet' && !player.ridingTrain) {
        if (skydiveCd <= 0 && player.altitude > PINK_H - 1.2 && KenSphere.arcDistance(player.up, skydiveDir) < 1.5) {
          skydiveCd = 1.6;
          player.superJump(22.5);
          if (cb.onAnnounce) cb.onAnnounce('🚀 ツインタワー屋上から スカイダイブ大ジャンプ!!');
        }
        const pPos = player.getWorldPosition();
        for (let i = 0; i < roofCoins.length; i++) {
          const rc = roofCoins[i];
          if (rc.respawn > 0) {
            rc.respawn -= dt;
            if (rc.respawn <= 0) rc.mesh.visible = true;
            continue;
          }
          rc.mesh.rotateY(dt * 2.5);
          if (pPos.distanceTo(rc.pos) < 2.0) {
            rc.mesh.visible = false;
            rc.respawn = 25;
            if (typeof KenAudio !== 'undefined') KenAudio.playCoin();
            if (onCoinCollect) onCoinCollect(rc);
          }
        }
      }

      // リフレクション水面＆ライトアップ演出更新
      applyLightingState(elapsed);
      poolDrawAccum += dt;
      if (poolDrawAccum >= 0.09) {
        poolDrawAccum = 0;
        drawReflectionPool(elapsed);
      }
    }

    drawReflectionPool(0);
    applyLightingState(0);

    return {
      root,
      dir,
      basis,
      plazaFrontDir,
      poolSpotDir,
      setTimeMode,
      cycleLightShow,
      getLightShowName: () => LIGHT_SHOWS[lightShowIdx].name,
      triggerFountainShow,
      getPhotoShot,
      getRooftopInfo,
      isOnRooftop: (player) => !!(player && player.worldMode === 'planet' && player.altitude > BLUE_H - 1.8 && KenSphere.arcDistance(player.up, dir) < 11.5),
      update
    };
  }

  global.KenTwinTowers = {
    LIGHT_SHOWS,
    buildTwinTowers
  };
})(window);
