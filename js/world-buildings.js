/* =========================================================
   けんと星 - 建物（小学校・コンビニ・ファミレス・ビル・家・公園・木）の構築
   ========================================================= */

(function (global) {
  'use strict';

  const R = KenSphere.PLANET_RADIUS;
  const reg = KenSphere.WorldRegistry;

  /** アニメーションする装飾メッシュ（光るマーカーやエレベーターリング） */
  let animatedProps = [];

  /**
   * 入口前に置く「くるくる光るポップな星リングマーカー」を作成
   */
  function createActionRing(colorHex, x, z) {
    const holder = new THREE.Group();
    const drop = sphereDrop(x || 0, z || 0);
    holder.position.set(x || 0, 0.22 + drop, z || 0);

    const ringMat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.85,
      roughness: 0.2,
      transparent: true,
      opacity: 0.88
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.1, 8, 24), ringMat);
    ring.rotation.x = Math.PI / 2;
    holder.add(ring);

    // 浮かぶダイヤ星マーク
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), ringMat);
    gem.position.y = 0.85;
    holder.add(gem);

    animatedProps.push({ type: 'ring', ring: ring, gem: gem, phase: Math.random() * Math.PI * 2 });
    return holder;
  }

  /**
   * 接平面座標 (x, z) における球面の垂れ下がり量（負の値）を求める
   */
  function sphereDrop(x, z) {
    const d2 = x * x + z * z;
    return Math.sqrt(Math.max(1, R * R - d2)) - R;
  }

  /**
   * 球面上に沿う四角い地面パッチ（校庭・駐車場用）を生成
   * offsetX, offsetZ を含めて球面の丸みにぴったりフィットさせる
   */
  function createCurvedRectPatch(width, depth, material, altOffset, offsetX, offsetZ) {
    const segW = 10;
    const segD = 10;
    const alt = altOffset || 0.08;
    const ox = offsetX || 0;
    const oz = offsetZ || 0;
    const geo = new THREE.PlaneGeometry(width, depth, segW, segD);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const wx = pos.getX(i) + ox;
      const wz = pos.getZ(i) + oz;
      const distSq = wx * wx + wz * wz;
      const rTotal = R + alt;
      const y = Math.sqrt(Math.max(1, rTotal * rTotal - distSq)) - R;
      pos.setXYZ(i, wx, y, wz);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, material);
    mesh.receiveShadow = true;
    return mesh;
  }

  /**
   * けんちゃん小学校（校舎・時計台・広いトラック付き校庭・鉄棒・ゴール・桜）
   */
  function buildSchool(scene, lat, lon, yaw) {
    const dir = KenSphere.latLonToDir(lat, lon);
    const g = new THREE.Group();

    // 校庭（校舎の前 +Z 方向に広がるトラック付きグラウンド）
    const groundMat = new THREE.MeshStandardMaterial({
      map: KenTextures.createPlaygroundTexture(),
      roughness: 0.92,
      polygonOffset: true,
      polygonOffsetFactor: -2
    });
    const playground = createCurvedRectPatch(15.5, 11.5, groundMat, 0.09, 0, 4.2);
    g.add(playground);

    // 校舎本体（2階建てワイド校舎）
    const wallTex = KenTextures.createSchoolWallTexture(false);
    const emitTex = KenTextures.createSchoolWallTexture(true);
    const frontMat = new THREE.MeshStandardMaterial({
      map: wallTex,
      emissiveMap: emitTex,
      emissive: 0xfff3bf,
      emissiveIntensity: 0,
      roughness: 0.65
    });
    reg.registerNightEmissive(frontMat, 0xfff3bf, 0.95);

    const creamMat = new THREE.MeshStandardMaterial({ color: 0xfff9eb, roughness: 0.72 });
    const blueTrimMat = new THREE.MeshStandardMaterial({ color: 0x4dabf7, roughness: 0.5 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0xe9ecef, roughness: 0.8 });

    const building = new THREE.Mesh(
      new THREE.BoxGeometry(13.0, 5.8, 4.2),
      [creamMat, creamMat, roofMat, creamMat, frontMat, frontMat]
    );
    building.position.set(0, 2.75, -3.5);
    building.castShadow = true;
    building.receiveShadow = true;
    g.add(building);

    // 屋上フェンス枠（水色ライン）
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.45, 4.4), blueTrimMat);
    parapet.position.set(0, 5.75, -3.5);
    g.add(parapet);

    // 玄関ポーチ（中央飛び出し＋入れるガラス引き戸）
    const porch = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.6, 1.4), creamMat);
    porch.position.set(0, 1.2, -1.0);
    porch.castShadow = true;
    g.add(porch);

    const doorFrameMat = new THREE.MeshStandardMaterial({ color: 0x8a5a2c, roughness: 0.65 });
    const doorGlassMat = new THREE.MeshStandardMaterial({
      color: 0xa5d8ff,
      emissive: 0xffe066,
      emissiveIntensity: 0.35,
      roughness: 0.2,
      metalness: 0.1
    });
    reg.registerNightEmissive(doorGlassMat, 0xffe066, 0.9);
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(2.15, 2.05, 0.14), doorFrameMat);
    doorFrame.position.set(0, 1.0, -0.32);
    g.add(doorFrame);
    const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.85, 0.16), doorGlassMat);
    doorGlass.position.set(0, 1.0, -0.31);
    g.add(doorGlass);
    const doorDivider = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.9, 0.18), doorFrameMat);
    doorDivider.position.set(0, 1.0, -0.3);
    g.add(doorDivider);

    const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.35, 1.7), blueTrimMat);
    porchRoof.position.set(0, 2.6, -1.0);
    g.add(porchRoof);

    // 校名看板「けんちゃん小学校」
    const signTex = KenTextures.createSignTexture({
      width: 512,
      height: 112,
      bg: '#ffffff',
      border: '#339af0',
      fg: '#1864ab',
      text: '🏫 けんちゃん小学校',
      fontSize: 40
    });
    const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4 });
    reg.registerNightEmissive(signMat, 0xffffff, 0.55);
    const sign = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.95, 0.14), signMat);
    sign.position.set(0, 3.25, -0.35);
    g.add(sign);

    // 屋上の赤い屋根付き時計台！
    const tower = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.6, 2.2), creamMat);
    tower.position.set(0, 6.9, -3.2);
    tower.castShadow = true;
    g.add(tower);

    const towerRoof = new THREE.Mesh(
      new THREE.ConeGeometry(2.0, 1.8, 4),
      new THREE.MeshStandardMaterial({ color: 0xff6b6b, roughness: 0.55 })
    );
    towerRoof.rotation.y = Math.PI / 4;
    towerRoof.position.set(0, 9.0, -3.2);
    towerRoof.castShadow = true;
    g.add(towerRoof);

    // 時計文字盤
    const clockMat = new THREE.MeshStandardMaterial({
      map: KenTextures.createClockTexture(),
      roughness: 0.35
    });
    reg.registerNightEmissive(clockMat, 0xfff9db, 0.7);
    const clock = new THREE.Mesh(new THREE.CircleGeometry(0.72, 20), clockMat);
    clock.position.set(0, 7.1, -2.07);
    g.add(clock);

    // 校庭の遊具：カラフル鉄棒
    const barMat = new THREE.MeshStandardMaterial({ color: 0xffd43b, metalness: 0.35, roughness: 0.4 });
    const postCols = [0xff6b6b, 0x38d9a9, 0x4dabf7, 0xff922b];
    const barHeights = [1.0, 1.3, 1.55];
    const barDrop = sphereDrop(-3.9, 2.2);
    for (let i = 0; i < 4; i++) {
      const h = i < 3 ? barHeights[i] : barHeights[2];
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, h, 8),
        new THREE.MeshStandardMaterial({ color: postCols[i] })
      );
      post.position.set(-5.6 + i * 1.15, h / 2 + barDrop, 2.2);
      g.add(post);
      if (i < 3) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.15, 8), barMat);
        bar.rotation.z = Math.PI / 2;
        bar.position.set(-5.6 + i * 1.15 + 0.575, barHeights[i] + barDrop, 2.2);
        g.add(bar);
      }
    }

    // サッカーゴール（校庭の右端）
    const goalMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
    const goalDrop = sphereDrop(5.8, 4.2);
    const gPost1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.7, 8), goalMat);
    gPost1.position.set(5.8, 0.85 + goalDrop, 3.0);
    const gPost2 = gPost1.clone();
    gPost2.position.set(5.8, 0.85 + goalDrop, 5.4);
    const gCross = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 8), goalMat);
    gCross.rotation.x = Math.PI / 2;
    gCross.position.set(5.8, 1.7 + goalDrop, 4.2);
    g.add(gPost1, gPost2, gCross);

    // 校門（2本の門柱）
    const gateMat = new THREE.MeshStandardMaterial({ color: 0xf1f3f5, roughness: 0.7 });
    [-2.4, 2.4].forEach((gx) => {
      const gp = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.0, 0.7), gateMat);
      gp.position.set(gx, 0.95 + sphereDrop(gx, 9.6), 9.6);
      g.add(gp);
    });

    // 桜の木を校舎の左右に4本
    [[-7.8, -1.8], [7.8, -1.8], [-7.5, 7.2], [7.5, 7.2]].forEach(([tx, tz]) => {
      const sakura = buildPopTree(true);
      sakura.position.set(tx, sphereDrop(tx, tz) - 0.1, tz);
      g.add(sakura);
    });

    // 玄関ポーチ前＆校門前に「校内へ入る」光るマーカーを設置
    g.add(createActionRing(0x38d9a9, 0, 0.9));
    g.add(createActionRing(0xffd43b, 0, 10.6));

    const basis = KenSphere.placeOnSphere(g, dir, 0, yaw || 0);
    scene.add(g);

    // 校舎部分の矩形コライダー登録（校庭は自由に走り回れる！）
    const schoolPos = dir.clone().multiplyScalar(R).addScaledVector(basis.forward, -3.5).normalize();
    reg.addBoxCollider(schoolPos, basis.right, basis.forward, 6.7, 2.4, 9.5, 'school');
    reg.reserveSpot(dir, 12.2);
    reg.addLandmark('school', 'けんちゃん小学校', '🏫', dir, 16);

    // 玄関ポーチ＆校庭・校門から「けんちゃん小学校の校内」へ入れるように登録！
    const schoolPorchDir = dir.clone().multiplyScalar(R).addScaledVector(basis.forward, 2.2).normalize();
    const schoolGateDir = dir.clone().multiplyScalar(R).addScaledVector(basis.forward, 8.2).normalize();
    reg.addInteractable({
      id: 'enter-school-porch',
      type: 'enter-school',
      label: 'けんちゃん小学校',
      buttonText: '🏫 けんちゃん小学校に はいる！',
      theme: 'school',
      dir: schoolPorchDir,
      radius: 6.2
    });
    reg.addInteractable({
      id: 'enter-school-gate',
      type: 'enter-school',
      label: 'けんちゃん小学校',
      buttonText: '🏫 けんちゃん小学校に はいる！',
      theme: 'school',
      dir: schoolGateDir,
      radius: 6.5
    });

    const schoolExitDir = dir.clone().multiplyScalar(R).addScaledVector(basis.forward, 10.6).normalize();
    return {
      exitDir: schoolExitDir,
      forward: basis.forward.clone()
    };
  }

  /**
   * コンビニ「けんマート 24h」（鮮やかな3色ストライプ看板・ガラス張り店内・自販機・駐車場）
   */
  function buildConbini(scene, id, label, lat, lon, yaw) {
    const dir = KenSphere.latLonToDir(lat, lon);
    const g = new THREE.Group();

    // アスファルト駐車場パッチ
    const parkMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.9,
      polygonOffset: true,
      polygonOffsetFactor: -2
    });
    const park = createCurvedRectPatch(11.0, 9.0, parkMat, 0.07, 0, 1.5);
    g.add(park);

    // 白い駐車枠ライン
    const lineMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });
    [-3.2, -1.1, 1.1, 3.2].forEach((lx) => {
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 2.4), lineMat);
      l.position.set(lx, 0.09 + sphereDrop(lx, 4.1), 4.1);
      g.add(l);
    });

    // 店舗本体
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xf8f9fa, roughness: 0.65 });
    const glassMat = new THREE.MeshStandardMaterial({
      map: KenTextures.createConbiniFrontTexture(),
      roughness: 0.25
    });
    // コンビニは夜にめちゃくちゃ明るく光る！
    reg.registerNightEmissive(glassMat, 0xfff9db, 1.05);

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(7.8, 3.3, 4.6),
      [wallMat, wallMat, wallMat, wallMat, glassMat, wallMat]
    );
    body.position.set(0, 1.55, -1.6);
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    // コンビニ特有の3色ストライプ看板ファサード（ひさし部分）
    const signTex = KenTextures.createSignTexture({
      width: 512,
      height: 140,
      stripes: ['#ff922b', '#ffffff', '#20c997', '#ff6b6b'],
      centerBand: '#ffffff',
      fg: '#2b2d42',
      text: '🏪 けんマート 24h',
      fontSize: 42
    });
    const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.3 });
    reg.registerNightEmissive(signMat, 0xffffff, 0.95);

    const fascia = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.1, 5.1), [
      signMat, signMat, wallMat, wallMat, signMat, signMat
    ]);
    fascia.position.set(0, 3.6, -1.45);
    fascia.castShadow = true;
    g.add(fascia);

    // 店頭の青い自動販売機
    const vendMat = new THREE.MeshStandardMaterial({ color: 0x339af0, roughness: 0.4 });
    const vend = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.75, 0.65), vendMat);
    vend.position.set(3.3, 0.85, 0.95);
    g.add(vend);
    const vendWin = new THREE.Mesh(
      new THREE.BoxGeometry(0.72, 0.72, 0.05),
      new THREE.MeshStandardMaterial({ color: 0xfff3bf, emissive: 0xfff3bf, emissiveIntensity: 0.6 })
    );
    vendWin.position.set(3.3, 1.15, 1.28);
    g.add(vendWin);

    // のぼり旗（ポップな赤と黄）
    [[-4.3, 2.2, 0xff6b6b], [-4.3, 3.8, 0xffd43b]].forEach(([fx, fz, col]) => {
      const fd = sphereDrop(fx, fz);
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 2.6, 6),
        new THREE.MeshStandardMaterial({ color: 0xe9ecef })
      );
      pole.position.set(fx, 1.25 + fd, fz);
      g.add(pole);
      const flag = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 1.25, 0.55),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 })
      );
      flag.position.set(fx, 1.85 + fd, fz + 0.28);
      g.add(flag);
    });

    // 入口前にミニゲーム用マーカーを設置
    g.add(createActionRing(0x38d9a9, 0, 2.2));

    const basis = KenSphere.placeOnSphere(g, dir, 0, yaw || 0);
    scene.add(g);

    const colPos = dir.clone().multiplyScalar(R).addScaledVector(basis.forward, -1.6).normalize();
    reg.addBoxCollider(colPos, basis.right, basis.forward, 4.1, 2.5, 4.6, 'conbini');
    reg.reserveSpot(dir, 8.2);
    reg.addLandmark(id, label, '🏪', dir, 13);

    const entryDir = dir.clone().multiplyScalar(R).addScaledVector(basis.forward, 2.2).normalize();
    reg.addInteractable({
      id: 'mg-' + id,
      type: 'minigame',
      gameId: 'conbini',
      label: label,
      buttonText: '🏪 レジうち名人に ちょうせん！',
      theme: 'conbini',
      dir: entryDir,
      radius: 6.2
    });
  }

  /**
   * ファミレス「けんちゃんズ」（赤い三角屋根・高いポール看板・大きな窓・テラスパラソル）
   */
  function buildFamires(scene, id, label, lat, lon, yaw) {
    const dir = KenSphere.latLonToDir(lat, lon);
    const g = new THREE.Group();

    // レンガ調ポップ舗装パッチ
    const patchMat = new THREE.MeshStandardMaterial({
      color: 0xe9d8c4,
      roughness: 0.9,
      polygonOffset: true,
      polygonOffsetFactor: -2
    });
    const patch = createCurvedRectPatch(12.5, 10.0, patchMat, 0.07, 0, 1.2);
    g.add(patch);

    // 本体（クリーム色の壁＋暖色ライトの大窓）
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xfff4e6, roughness: 0.68 });
    const winMat = new THREE.MeshStandardMaterial({ color: 0xffe8cc, roughness: 0.25 });
    reg.registerNightEmissive(winMat, 0xffd8a8, 1.0);

    const body = new THREE.Mesh(new THREE.BoxGeometry(8.6, 3.4, 5.6), wallMat);
    body.position.set(0, 1.6, -1.4);
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    // 大きな横長ウィンドウ（前・左右）
    const frontWin = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.75, 0.14), winMat);
    frontWin.position.set(0, 1.65, 1.4);
    g.add(frontWin);
    [-4.32, 4.32].forEach((wx) => {
      const sideWin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.75, 3.6), winMat);
      sideWin.position.set(wx, 1.65, -1.4);
      g.add(sideWin);
    });

    // ポップな赤い屋根（台形寄棟風）
    const roofMat = new THREE.MeshStandardMaterial({ color: 0xfa5252, roughness: 0.55 });
    const roof = new THREE.Mesh(new THREE.ConeGeometry(6.9, 2.6, 4), roofMat);
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.05, 1, 0.78);
    roof.position.set(0, 4.5, -1.4);
    roof.castShadow = true;
    g.add(roof);

    // 屋根の黄色い帯トリム
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(9.2, 0.35, 6.2),
      new THREE.MeshStandardMaterial({ color: 0xffd43b, roughness: 0.5 })
    );
    trim.position.set(0, 3.35, -1.4);
    g.add(trim);

    // 正面看板「けんちゃんズ」
    const signTex = KenTextures.createSignTexture({
      width: 512,
      height: 140,
      bg: '#ff6b6b',
      border: '#ffd43b',
      fg: '#ffffff',
      text: '🍔 けんちゃんズ',
      subText: 'FAMILY RESTAURANT',
      subFg: '#fff3bf',
      fontSize: 44,
      subFontSize: 22
    });
    const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.3 });
    reg.registerNightEmissive(signMat, 0xffe8cc, 0.9);
    const frontSign = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.25, 0.2), signMat);
    frontSign.position.set(0, 4.0, 1.65);
    g.add(frontSign);

    // ファミレス名物：遠くからでも見える背の高いポール看板！
    const poleDrop = sphereDrop(5.2, 3.2);
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.2, 8.2, 10),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })
    );
    pole.position.set(5.2, 4.0 + poleDrop, 3.2);
    pole.castShadow = true;
    g.add(pole);

    const poleSign = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.65, 0.32), [
      new THREE.MeshStandardMaterial({ color: 0xffd43b }),
      new THREE.MeshStandardMaterial({ color: 0xffd43b }),
      new THREE.MeshStandardMaterial({ color: 0xffd43b }),
      new THREE.MeshStandardMaterial({ color: 0xffd43b }),
      signMat,
      signMat
    ]);
    poleSign.position.set(5.2, 7.6 + poleDrop, 3.2);
    g.add(poleSign);

    // テラス席（赤いパラソル＆白テーブル）
    const paraDrop = sphereDrop(-4.0, 3.2);
    const paraPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 2.2, 8),
      new THREE.MeshStandardMaterial({ color: 0xe9ecef })
    );
    paraPole.position.set(-4.0, 1.05 + paraDrop, 3.2);
    g.add(paraPole);

    const paraTop = new THREE.Mesh(
      new THREE.ConeGeometry(1.35, 0.6, 8),
      new THREE.MeshStandardMaterial({ color: 0xff922b, roughness: 0.6 })
    );
    paraTop.position.set(-4.0, 2.25 + paraDrop, 3.2);
    g.add(paraTop);

    const table = new THREE.Mesh(
      new THREE.CylinderGeometry(0.7, 0.7, 0.1, 12),
      new THREE.MeshStandardMaterial({ color: 0xffffff })
    );
    table.position.set(-4.0, 0.8 + paraDrop, 3.2);
    g.add(table);

    // 入口前にミニゲーム用マーカーを設置
    g.add(createActionRing(0xff6b6b, 0, 2.8));

    const basis = KenSphere.placeOnSphere(g, dir, 0, yaw || 0);
    scene.add(g);

    const colPos = dir.clone().multiplyScalar(R).addScaledVector(basis.forward, -1.4).normalize();
    reg.addBoxCollider(colPos, basis.right, basis.forward, 4.5, 3.0, 5.8, 'famires');
    reg.reserveSpot(dir, 9.2);
    reg.addLandmark(id, label, '🍔', dir, 14);

    const entryDir = dir.clone().multiplyScalar(R).addScaledVector(basis.forward, 2.8).normalize();
    reg.addInteractable({
      id: 'mg-' + id,
      type: 'minigame',
      gameId: 'famires',
      label: label,
      buttonText: '🍔 ファミレス おとどけ大作戦！',
      theme: 'famires',
      dir: entryDir,
      radius: 6.8
    });
  }

  /**
   * 特別なランドマーク「🏠 けんちゃん家」（かわいい2階建て＋表札＋お庭＋赤いポスト）
   */
  function buildKenchanHouse(scene, lat, lon, yaw) {
    const dir = KenSphere.latLonToDir(lat, lon);
    const g = new THREE.Group();

    // 明るいお庭タイルパッチ
    const yardMat = new THREE.MeshStandardMaterial({
      color: 0xd8f5a2,
      roughness: 0.9,
      polygonOffset: true,
      polygonOffsetFactor: -2
    });
    g.add(createCurvedRectPatch(10.8, 9.6, yardMat, 0.07, 0, 1.0));

    // 玄関へ続く石畳の小道
    const pathMat = new THREE.MeshStandardMaterial({
      color: 0xffe8cc,
      roughness: 0.88,
      polygonOffset: true,
      polygonOffsetFactor: -3
    });
    g.add(createCurvedRectPatch(2.2, 4.2, pathMat, 0.09, 0, 2.6));

    // 2階建てのおうち本体（あたたかいクリーム＋水色アクセント）
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xfff9db, roughness: 0.68 });
    const blueWallMat = new THREE.MeshStandardMaterial({ color: 0xa5d8ff, roughness: 0.68 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0xff6b6b, roughness: 0.52 });
    const winMat = new THREE.MeshStandardMaterial({ color: 0xd0ebff, roughness: 0.2 });
    reg.registerNightEmissive(winMat, 0xffe066, 1.15);

    const floor1 = new THREE.Mesh(new THREE.BoxGeometry(6.6, 2.8, 4.8), wallMat);
    floor1.position.set(0, 1.3, -1.2);
    floor1.castShadow = true;
    floor1.receiveShadow = true;
    g.add(floor1);

    const floor2 = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.2, 4.2), blueWallMat);
    floor2.position.set(-0.3, 3.7, -1.2);
    floor2.castShadow = true;
    g.add(floor2);

    // ポップな赤い屋根
    const roof = new THREE.Mesh(new THREE.ConeGeometry(4.8, 2.3, 4), roofMat);
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.0, 1.0, 0.82);
    roof.position.set(-0.3, 5.9, -1.2);
    roof.castShadow = true;
    g.add(roof);

    // 煙突
    const chim = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 1.4, 0.65),
      new THREE.MeshStandardMaterial({ color: 0xffffff })
    );
    chim.position.set(1.5, 5.7, -1.7);
    g.add(chim);

    // 玄関ドア＆ひさし
    const door = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 1.9, 0.14),
      new THREE.MeshStandardMaterial({ color: 0xff922b, roughness: 0.5 })
    );
    door.position.set(0, 0.9, 1.22);
    g.add(door);

    const awning = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.25, 0.9), roofMat);
    awning.position.set(0, 2.1, 1.55);
    g.add(awning);

    // 窓（1階・2階・側面）
    [[-1.9, 1.5, 1.22], [1.9, 1.5, 1.22], [-1.5, 3.7, 0.92], [0.9, 3.7, 0.92]].forEach(([wx, wy, wz]) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.0, 0.12), winMat);
      win.position.set(wx, wy, wz);
      g.add(win);
    });

    // かわいい表札看板「🏠 けんちゃん家」
    const signTex = KenTextures.createSignTexture({
      width: 448,
      height: 128,
      bg: '#fff9db',
      border: '#ff6b6b',
      fg: '#2b2d42',
      text: '🏠 けんちゃん家',
      fontSize: 44
    });
    const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 });
    reg.registerNightEmissive(signMat, 0xfff3bf, 0.85);
    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.9, 0.16), signMat);
    signBoard.position.set(0, 2.75, 1.45);
    g.add(signBoard);

    // お庭の赤いポスト＆白い柵＆かわいい花壇
    const pDrop = sphereDrop(2.4, 3.8);
    const postBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.95, 0.4),
      new THREE.MeshStandardMaterial({ color: 0xfa5252 })
    );
    postBox.position.set(2.4, 0.55 + pDrop, 3.8);
    g.add(postBox);

    // 入口前の光る星マーカー
    g.add(createActionRing(0xff922b, 0, 3.2));

    const basis = KenSphere.placeOnSphere(g, dir, 0, yaw || 0);
    scene.add(g);

    const colPos = dir.clone().multiplyScalar(R).addScaledVector(basis.forward, -1.2).normalize();
    reg.addBoxCollider(colPos, basis.right, basis.forward, 3.5, 2.6, 6.8, 'kenchan-house');
    reg.reserveSpot(dir, 8.6);
    reg.addLandmark('kenchan-house', 'けんちゃん家', '🏠', dir, 13);

    const entryDir = dir.clone().multiplyScalar(R).addScaledVector(basis.forward, 3.2).normalize();
    reg.addInteractable({
      id: 'enter-house',
      type: 'enter-house',
      label: 'けんちゃん家',
      buttonText: '🏠 けんちゃん家に はいる！',
      theme: 'house',
      dir: entryDir,
      radius: 6.6
    });

    return {
      exitDir: entryDir,
      forward: basis.right.clone()
    };
  }

  /**
   * 星を貫通する「🚀 けんとエレベーター塔」（北側 ⇄ 星の中心ひみつきち ⇄ 真裏の南側）
   */
  function buildElevatorTower(scene, id, label, sideKey, lat, lon, yaw) {
    const dir = KenSphere.latLonToDir(lat, lon);
    const g = new THREE.Group();

    // 未来ポップな丸い乗り場ベース
    const padMat = new THREE.MeshStandardMaterial({ color: 0xe7f5ff, roughness: 0.55 });
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.7, 0.45, 20), padMat);
    pad.position.y = 0.15;
    pad.receiveShadow = true;
    g.add(pad);

    // ガラス張りの貫通エレベーターチューブ
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x74c0fc,
      transparent: true,
      opacity: 0.46,
      roughness: 0.15,
      metalness: 0.3,
      side: THREE.DoubleSide
    });
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 8.4, 18, 1, true), glassMat);
    tube.position.y = 4.4;
    g.add(tube);

    // 4本の白いフレーム柱
    const frameMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4, metalness: 0.25 });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 8.8, 8), frameMat);
      col.position.set(Math.cos(a) * 1.82, 4.5, Math.sin(a) * 1.82);
      col.castShadow = true;
      g.add(col);
    }

    // 上部ドームキャップ＆光るアンテナビーコン
    const capMat = new THREE.MeshStandardMaterial({
      color: sideKey === 'north' ? 0x339af0 : 0x9775fa,
      roughness: 0.35
    });
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.2, 1.1, 16), capMat);
    cap.position.y = 9.0;
    cap.castShadow = true;
    g.add(cap);

    const orbMat = new THREE.MeshStandardMaterial({
      color: 0xfff3bf,
      emissive: 0x4dabf7,
      emissiveIntensity: 1.2
    });
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 10), orbMat);
    orb.position.y = 10.1;
    g.add(orb);

    // チューブの中で上下する光るエレベーターキャビン（ライブ演出！）
    const cabinMat = new THREE.MeshStandardMaterial({
      color: 0xffd43b,
      emissive: 0xffd43b,
      emissiveIntensity: 0.65,
      roughness: 0.3
    });
    const cabin = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 1.6, 14), cabinMat);
    cabin.position.y = 2.0;
    g.add(cabin);
    animatedProps.push({ type: 'elevator', cabin: cabin, orb: orb, phase: sideKey === 'north' ? 0 : Math.PI });

    // 看板「🛗 ほしエレベーター」
    const signTex = KenTextures.createSignTexture({
      width: 512,
      height: 140,
      bg: sideKey === 'north' ? '#1c7ed6' : '#7048e8',
      border: '#ffd43b',
      fg: '#ffffff',
      text: '🛗 ほしエレベーター',
      subText: 'ひみつきち ＆ 星のうらがわ行き',
      subFg: '#fff3bf',
      fontSize: 38,
      subFontSize: 22
    });
    const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.3 });
    reg.registerNightEmissive(signMat, 0xd0ebff, 0.95);
    const sign = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.05, 0.2), signMat);
    sign.position.set(0, 4.1, 2.05);
    g.add(sign);

    // 入口前の青い光るマーカー
    g.add(createActionRing(0x4dabf7, 0, 3.6));

    const basis = KenSphere.placeOnSphere(g, dir, 0, yaw || 0);
    scene.add(g);

    reg.addCircleCollider(dir, 2.1, 10, 'elevator');
    reg.reserveSpot(dir, 6.2);
    reg.addLandmark(id, label, '🛗', dir, 12);

    const entryDir = dir.clone().multiplyScalar(R).addScaledVector(basis.forward, 3.4).normalize();
    reg.addInteractable({
      id: 'el-' + sideKey,
      type: 'elevator',
      side: sideKey,
      label: label,
      buttonText: '🛗 エレベーターにのる（ひみつきち／うらがわへ）',
      theme: 'elevator',
      dir: entryDir,
      radius: 6.5
    });

    return { dir: dir, entryDir: entryDir, forward: basis.forward };
  }

  /**
   * ポップな高層・中層ビルを生成
   */
  function buildPopBuilding(colorHex, w, d, h, seed, hasRoofSign) {
    const g = new THREE.Group();
    const cols = Math.max(2, Math.round(w * 0.75));
    const rows = Math.max(4, Math.round(h * 0.55));
    const wallHexStr = '#' + new THREE.Color(colorHex).getHexString();

    const sideTex = KenTextures.createBuildingWindowTexture(wallHexStr, cols, rows, seed, false);
    const emitTex = KenTextures.createBuildingWindowTexture(wallHexStr, cols, rows, seed, true);
    const sideMat = new THREE.MeshStandardMaterial({
      map: sideTex,
      emissiveMap: emitTex,
      emissive: 0xfff3bf,
      emissiveIntensity: 0,
      roughness: 0.55
    });
    reg.registerNightEmissive(sideMat, 0xfff3bf, 0.95);

    const topMat = new THREE.MeshStandardMaterial({ color: 0xe9ecef, roughness: 0.8 });
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      [sideMat, sideMat, topMat, topMat, sideMat, sideMat]
    );
    body.position.y = h / 2 - 0.35; // 球面の曲率で端が浮かないよう少し埋める
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    // 屋上のアクセント枠
    const capMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.25, 0.35, d + 0.25), capMat);
    cap.position.y = h - 0.25;
    g.add(cap);

    // 屋上設備（ペントハウスやアンテナ）
    const pent = new THREE.Mesh(new THREE.BoxGeometry(w * 0.45, 1.2, d * 0.45), capMat);
    pent.position.set(w * 0.12, h + 0.45, -d * 0.1);
    g.add(pent);

    if (hasRoofSign) {
      const signLabels = ['⭐ けんちゃんビル', '✨ POP TOWER', '🌈 ほしデパート', '🎵 ワクワク館'];
      const signBgs = ['#ff6b9d', '#4dabf7', '#ffd43b', '#38d9a9'];
      const idx = seed % signLabels.length;
      const stex = KenTextures.createSignTexture({
        width: 384,
        height: 112,
        bg: signBgs[idx],
        border: '#ffffff',
        fg: idx === 2 ? '#2b2d42' : '#ffffff',
        text: signLabels[idx],
        fontSize: 34
      });
      const smat = new THREE.MeshStandardMaterial({ map: stex, roughness: 0.3 });
      reg.registerNightEmissive(smat, 0xffffff, 0.85);
      const board = new THREE.Mesh(new THREE.BoxGeometry(w * 0.95, 1.35, 0.24), smat);
      board.position.set(0, h + 0.9, d * 0.35);
      g.add(board);
    } else if (h > 13) {
      // 高いビルにポップなアンテナ＋赤いランプ
      const ant = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.09, 2.8, 6),
        new THREE.MeshStandardMaterial({ color: 0xadb5bd })
      );
      ant.position.set(0, h + 2.1, 0);
      g.add(ant);
      const beacon = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0xff5252, emissive: 0xff1744, emissiveIntensity: 1.5 })
      );
      beacon.position.set(0, h + 3.55, 0);
      g.add(beacon);
    }

    return g;
  }

  /**
   * カラフルでポップな一軒家を生成
   */
  function buildPopHouse(wallColor, roofColor, scale) {
    const s = scale || 1.0;
    const g = new THREE.Group();

    const w = 3.6 * s;
    const h = 2.6 * s;
    const d = 3.2 * s;

    const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.72 });
    const roofMat = new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.6 });
    const winMat = new THREE.MeshStandardMaterial({ color: 0xa5d8ff, roughness: 0.2 });
    reg.registerNightEmissive(winMat, 0xffe066, 1.05);

    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
    body.position.y = h / 2 - 0.22;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    // 三角屋根（四角錐または三角柱）
    const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 0.82, 1.85 * s, 4), roofMat);
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.0, 1.0, d / w);
    roof.position.y = h + 0.65 * s;
    roof.castShadow = true;
    g.add(roof);

    // 小さな煙突
    const chimney = new THREE.Mesh(
      new THREE.BoxGeometry(0.45 * s, 1.0 * s, 0.45 * s),
      new THREE.MeshStandardMaterial({ color: 0xf8f9fa, roughness: 0.7 })
    );
    chimney.position.set(w * 0.26, h + 0.9 * s, -d * 0.15);
    g.add(chimney);

    // かわいい玄関ドア
    const door = new THREE.Mesh(
      new THREE.BoxGeometry(0.75 * s, 1.35 * s, 0.1),
      new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.55 })
    );
    door.position.set(-w * 0.18, 0.55 * s, d / 2 + 0.02);
    g.add(door);

    // 窓（正面・裏・左右）
    const winFront = new THREE.Mesh(new THREE.BoxGeometry(0.85 * s, 0.78 * s, 0.1), winMat);
    winFront.position.set(w * 0.22, h * 0.52, d / 2 + 0.02);
    g.add(winFront);

    const winBack = winFront.clone();
    winBack.position.set(0, h * 0.52, -d / 2 - 0.02);
    g.add(winBack);

    [-1, 1].forEach((side) => {
      const ws = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.75 * s, 0.85 * s), winMat);
      ws.position.set(side * (w / 2 + 0.02), h * 0.52, 0);
      g.add(ws);
    });

    return g;
  }

  /**
   * 公園（すべり台・花壇・ベンチ・木々）
   */
  function buildPark(scene, id, label, lat, lon) {
    const dir = KenSphere.latLonToDir(lat, lon);
    const g = new THREE.Group();

    const sand = KenInfra.createGroundPatch(7.5, 0xd8f5a2, 0.07);
    g.add(sand);

    // ポップなすべり台
    const slideMat = new THREE.MeshStandardMaterial({ color: 0xffd43b, roughness: 0.4 });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x4dabf7, roughness: 0.5 });

    const plat = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.15, 1.2), frameMat);
    plat.position.set(0, 1.85, -0.8);
    g.add(plat);

    [[-0.5, -1.3], [0.5, -1.3], [-0.5, -0.3], [0.5, -0.3]].forEach(([px, pz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.9, 8), frameMat);
      leg.position.set(px, 0.9, pz);
      g.add(leg);
    });

    const chute = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 2.7), slideMat);
    chute.position.set(0, 0.98, 0.85);
    chute.rotation.x = 0.65;
    chute.castShadow = true;
    g.add(chute);

    // カラフル花壇
    const flowerColors = [0xff6b9d, 0xffd43b, 0x9775fa, 0xff8787];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const fx = Math.cos(a) * 4.4;
      const fz = Math.sin(a) * 4.4;
      const bush = new THREE.Mesh(
        new THREE.SphereGeometry(0.45, 8, 8),
        new THREE.MeshStandardMaterial({ color: flowerColors[i % flowerColors.length], roughness: 0.7 })
      );
      bush.position.set(fx, 0.2, fz);
      g.add(bush);
    }

    // ベンチ2脚
    const benchMat = new THREE.MeshStandardMaterial({ color: 0xff922b, roughness: 0.6 });
    [[-3.2, 0], [3.2, 0]].forEach(([bx, bz]) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.45, 1.8), benchMat);
      b.position.set(bx, 0.25, bz);
      g.add(b);
    });

    // 公園ミニゲーム用の光るマーカーをすべり台前に設置
    g.add(createActionRing(0xf783ac, 0, 3.5));

    const basis = KenSphere.placeOnSphere(g, dir, 0, 0);
    scene.add(g);

    reg.addCircleCollider(dir, 1.6, 2.2, 'park-slide');
    reg.reserveSpot(dir, 7.6);
    reg.addLandmark(id, label, '🌳', dir, 12);

    const entryDir = dir.clone().multiplyScalar(R).addScaledVector(basis.forward, 3.5).normalize();
    reg.addInteractable({
      id: 'mg-' + id,
      type: 'minigame',
      gameId: 'park',
      label: label,
      buttonText: '🫧 シャボン玉トランポリンであそぶ！',
      theme: 'park',
      dir: entryDir,
      radius: 6.5
    });
  }

  /**
   * まるくてポップな木（通常グリーン or 桜ピンク）
   */
  function buildPopTree(isSakura) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.26, 1.5, 7),
      new THREE.MeshStandardMaterial({ color: 0xa06a42, roughness: 0.9 })
    );
    trunk.position.y = 0.7;
    trunk.castShadow = true;
    g.add(trunk);

    const leafColor = isSakura ? 0xffb3c6 : (Math.random() > 0.5 ? 0x51cf66 : 0x40c057);
    const leafMat = new THREE.MeshStandardMaterial({ color: leafColor, roughness: 0.8 });
    const crown1 = new THREE.Mesh(new THREE.SphereGeometry(1.05, 10, 8), leafMat);
    crown1.position.y = 2.05;
    crown1.castShadow = true;
    g.add(crown1);

    const crown2 = new THREE.Mesh(new THREE.SphereGeometry(0.72, 10, 8), leafMat);
    crown2.position.set(0.42, 2.55, 0.25);
    g.add(crown2);

    return g;
  }

  /**
   * ポップな街灯（夜になると丸いランプが暖かく点灯！）
   */
  function buildStreetLamp() {
    const g = new THREE.Group();
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x495057, roughness: 0.5, metalness: 0.3 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 3.4, 8), poleMat);
    pole.position.y = 1.65;
    g.add(pole);

    const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfff9db, roughness: 0.2 });
    reg.registerNightEmissive(bulbMat, 0xffd43b, 2.0);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), bulbMat);
    bulb.position.y = 3.45;
    g.add(bulb);
    return g;
  }

  /**
   * けんちゃん駅前の赤い郵便ポスト＆ポップ自販機（ジュースでスピードUP！）
   */
  function buildStationPlazaProps(scene) {
    const dir = KenSphere.latLonToDir(11, 355);
    const g = new THREE.Group();

    // 赤い郵便ポスト
    const postMat = new THREE.MeshStandardMaterial({ color: 0xfa5252, roughness: 0.4 });
    const pBody = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.2, 0.52), postMat);
    pBody.position.y = 0.8;
    pBody.castShadow = true;
    const pLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.45, 8), postMat);
    pLeg.position.y = 0.2;
    const pSlot = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.09, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x2b2d42 })
    );
    pSlot.position.set(0, 1.15, 0.26);
    g.add(pBody, pLeg, pSlot);

    // 隣のポップなジュース自販機（押すとジュースが出てスピードUP！）
    const vDrop = sphereDrop(1.6, 0.2);
    const vend = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 1.9, 0.72),
      new THREE.MeshStandardMaterial({ color: 0x339af0, roughness: 0.35 })
    );
    vend.position.set(1.6, 0.95 + vDrop, 0.2);
    vend.castShadow = true;
    const vWin = new THREE.Mesh(
      new THREE.BoxGeometry(0.82, 0.85, 0.06),
      new THREE.MeshStandardMaterial({ color: 0xfff3bf, emissive: 0xfff3bf, emissiveIntensity: 0.7 })
    );
    vWin.position.set(1.6, 1.28 + vDrop, 0.56);
    const vSlot = new THREE.Mesh(
      new THREE.BoxGeometry(0.66, 0.24, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x1e293b })
    );
    vSlot.position.set(1.6, 0.35 + vDrop, 0.56);
    g.add(vend, vWin, vSlot);

    KenSphere.placeOnSphere(g, dir, 0, 0.3);
    scene.add(g);
    reg.addCircleCollider(dir, 0.45, 1.5, 'post');
    reg.addInteractable({
      id: 'gimmick-vending',
      type: 'vending',
      label: '駅前じはんき',
      buttonText: '🥤 ジュースを買う（スピードUP!）',
      theme: 'conbini',
      dir: dir,
      radius: 4.5
    });
  }

  /**
   * ぽよん大ジャンプ台（乗るだけで空高くびよーん！）を構築
   */
  function buildJumpPads(scene) {
    const padCoords = [
      [7, 10],    // けんちゃん駅前広場ちかく
      [20, 166],  // けんちゃん小学校ちかく
      [50, 48],   // けんちゃん北公園ちかく
      [-11, 351]  // ファミレス1ちかく
    ];
    const pads = [];
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x4dabf7, roughness: 0.4 });
    const topMat = new THREE.MeshStandardMaterial({
      color: 0xffd43b,
      emissive: 0xfab005,
      emissiveIntensity: 0.65,
      roughness: 0.3
    });

    padCoords.forEach(([lat, lon]) => {
      const dir = KenSphere.latLonToDir(lat, lon);
      const g = new THREE.Group();
      const base = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.55, 0.28, 16), baseMat);
      base.position.y = 0.14;
      const spring = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.24, 16), topMat);
      spring.position.y = 0.38;
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.35, 0.08, 8, 24),
        new THREE.MeshStandardMaterial({ color: 0xfff3bf, emissive: 0xffd43b, emissiveIntensity: 0.9 })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.48;
      g.add(base, spring, ring);

      KenSphere.placeOnSphere(g, dir, 0, 0);
      scene.add(g);
      reg.reserveSpot(dir, 2.4);

      pads.push({ dir, spring, ring, cooldown: 0 });
    });

    return pads;
  }

  /**
   * 3D打ち上げ花火ランチャー＆パーティクルシステム（夜空や青空にドーン！と3連発）
   */
  function buildFireworkSystem(scene) {
    const launcherCoords = [
      { id: 'fw-plaza', label: '駅前はなび発射台', lat: 12, lon: 7 },
      { id: 'fw-south', label: '南公園はなび発射台', lat: -48, lon: 140 }
    ];
    const fwMat = new THREE.MeshStandardMaterial({ color: 0xf783ac, roughness: 0.45 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd43b, emissive: 0xfab005, emissiveIntensity: 0.7 });

    launcherCoords.forEach((cfg) => {
      const dir = KenSphere.latLonToDir(cfg.lat, cfg.lon);
      const g = new THREE.Group();
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.8, 1.1), fwMat);
      box.position.y = 0.4;
      const tube1 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 1.4, 10), goldMat);
      tube1.position.set(-0.22, 1.0, 0);
      tube1.rotation.z = 0.14;
      const tube2 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 1.4, 10), goldMat);
      tube2.position.set(0.22, 1.0, 0);
      tube2.rotation.z = -0.14;
      g.add(box, tube1, tube2);
      g.add(createActionRing(0xf783ac, 0, 0));

      KenSphere.placeOnSphere(g, dir, 0, 0);
      scene.add(g);
      reg.reserveSpot(dir, 2.5);
      reg.addInteractable({
        id: cfg.id,
        type: 'firework',
        label: cfg.label,
        buttonText: '🎆 うちあげ花火を うちあげる！',
        theme: 'park',
        dir: dir,
        radius: 4.8
      });
    });

    // 打ち上げ花火パーティクル群
    const activeBursts = [];
    const sparkGeo = new THREE.SphereGeometry(0.26, 6, 6);
    const burstColors = [0xff6b6b, 0xffd43b, 0x4dabf7, 0x38d9a9, 0xf783ac, 0xb197fc];

    function launchAt(originDir) {
      const up = originDir.clone().normalize();
      const basis = KenSphere.buildTangentBasis(up, Math.random() * Math.PI * 2);

      // 3発を時間差で打ち上げる
      for (let shot = 0; shot < 3; shot++) {
        const delay = shot * 0.42;
        const offsetX = (shot - 1) * 4.5;
        const center = up.clone().multiplyScalar(R + 17 + shot * 2.5)
          .addScaledVector(basis.right, offsetX);
        const col = burstColors[Math.floor(Math.random() * burstColors.length)];
        const col2 = burstColors[Math.floor(Math.random() * burstColors.length)];

        activeBursts.push({
          delay: delay,
          started: false,
          age: 0,
          maxAge: 1.9,
          center: center,
          up: up.clone(),
          col1: col,
          col2: col2,
          particles: []
        });
      }
      KenAudio.playFireworkLaunch();
    }

    function update(dt) {
      for (let i = activeBursts.length - 1; i >= 0; i--) {
        const b = activeBursts[i];
        if (!b.started) {
          b.delay -= dt;
          if (b.delay <= 0) {
            b.started = true;
            KenAudio.playFireworkBoom();
            for (let k = 0; k < 26; k++) {
              const u = Math.random() * 2 - 1;
              const th = Math.random() * Math.PI * 2;
              const sq = Math.sqrt(1 - u * u);
              const spd = 6.5 + Math.random() * 5.5;
              const vel = new THREE.Vector3(sq * Math.cos(th), u, sq * Math.sin(th)).multiplyScalar(spd);
              const mat = new THREE.MeshBasicMaterial({
                color: k % 2 === 0 ? b.col1 : b.col2,
                transparent: true,
                opacity: 1
              });
              const m = new THREE.Mesh(sparkGeo, mat);
              m.position.copy(b.center);
              scene.add(m);
              b.particles.push({ mesh: m, mat: mat, vel: vel });
            }
          }
          continue;
        }

        b.age += dt;
        const remain = Math.max(0, 1 - b.age / b.maxAge);
        for (let k = 0; k < b.particles.length; k++) {
          const p = b.particles[k];
          p.vel.multiplyScalar(Math.pow(0.32, dt));
          p.vel.addScaledVector(b.up, -3.5 * dt);
          p.mesh.position.addScaledVector(p.vel, dt);
          p.mesh.scale.setScalar(Math.max(0.1, remain * 1.2));
          p.mat.opacity = remain;
        }

        if (b.age >= b.maxAge) {
          b.particles.forEach((p) => {
            scene.remove(p.mesh);
            p.mat.dispose();
          });
          activeBursts.splice(i, 1);
        }
      }
    }

    return { launchAt, update };
  }

  /**
   * 街じゅう＆高速道路上に浮かぶキラキラ「🪙 ほしコイン」（全24枚）を構築
   */
  function buildStarCoins(scene) {
    const coins = [];
    const coinGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.16, 14);
    coinGeo.rotateX(Math.PI / 2);
    const coinMat = new THREE.MeshStandardMaterial({
      color: 0xffd43b,
      emissive: 0xfab005,
      emissiveIntensity: 0.75,
      roughness: 0.2,
      metalness: 0.55
    });

    // 1. 地上のコイン（16枚：駅前・お店・小学校・公園・住宅街）
    const groundSpots = [
      [8, 4], [11, 12], [13, 350], [18, 350], [-8, 352], [-14, 355],
      [22, 176], [28, 180], [6, 180], [-14, 186],
      [54, 44], [-52, 144], [32, 62], [4, 45], [-4, 135], [4, 225]
    ];
    groundSpots.forEach(([lat, lon], idx) => {
      const dir = KenSphere.latLonToDir(lat, lon);
      const mesh = new THREE.Mesh(coinGeo, coinMat);
      KenSphere.placeOnSphere(mesh, dir, 1.05, 0);
      scene.add(mesh);
      coins.push({
        mesh,
        pos: mesh.position.clone(),
        dir,
        onHighway: false,
        respawn: 0,
        phase: idx * 0.5
      });
    });

    // 2. 防音ガラス高速道路上のコイン（8枚：マイカーで走りながら連続ゲット！）
    const hwyCircle = reg.highwayCircle;
    for (let i = 0; i < 8; i++) {
      const theta = (i / 8) * Math.PI * 2 + 0.18;
      const lat = i % 2 === 0 ? 1.45 : -1.45;
      const mesh = new THREE.Mesh(coinGeo, coinMat);
      hwyCircle.placeAtAngle(mesh, theta, KenInfra.HWY_ALT + 1.15, lat, R);
      scene.add(mesh);
      coins.push({
        mesh,
        pos: mesh.position.clone(),
        dir: mesh.position.clone().normalize(),
        onHighway: true,
        respawn: 0,
        phase: i * 0.8
      });
    }

    function update(dt, elapsed, playerWorldPos, onCollect, hasMagnet) {
      for (let i = 0; i < coins.length; i++) {
        const c = coins[i];
        if (c.respawn > 0) {
          c.respawn -= dt;
          if (c.respawn <= 0) {
            c.mesh.visible = true;
            c.mesh.position.copy(c.pos);
          }
          continue;
        }
        // コインをくるくる回してキラキラ感演出
        c.mesh.rotateY(dt * 2.4);
        if (playerWorldPos) {
          const dist = playerWorldPos.distanceTo(c.mesh.position);
          // 🧲 便利アイテム「コインマグネット」所持時は 9m 以内のコインを吸い寄せる！
          if (hasMagnet && dist < 9.2 && dist > 0.2) {
            c.mesh.position.lerp(playerWorldPos, Math.min(1, dt * 8.5));
          }
          const collectRange = (c.onHighway ? 2.8 : 1.85) + (hasMagnet ? 0.9 : 0);
          if (playerWorldPos.distanceTo(c.mesh.position) < collectRange) {
            c.mesh.visible = false;
            c.mesh.position.copy(c.pos);
            c.respawn = 28; // 28秒後に復活して何度でも遊べる！
            KenAudio.playCoin();
            if (onCollect) onCollect(c);
          }
        }
      }
    }

    return { coins, update };
  }

  /**
   * すべてのランドマーク・ビル・住宅・公園・木・街灯を配置するメイン関数
   */
  function buildAllBuildings(scene) {
    const group = new THREE.Group();
    const rand = KenSphere.createSeededRandom(77777);
    animatedProps = [];

    // スタート地点（けんちゃん駅前広場）を建物が塞がないように予約
    reg.reserveSpot(KenSphere.latLonToDir(9, 0), 6.2);

    // 1. 主要ランドマークを厳選したベストロケーションに配置（駅や通りに向かって正面を向ける）
    const schoolInfo = buildSchool(group, 25, 176, 0.08);
    const houseInfo = buildKenchanHouse(group, 16, 344, -0.45);
    buildConbini(group, 'conbini-1', 'コンビニ けんマート', 14, 17, 0.55);
    buildConbini(group, 'conbini-2', 'けんマート みなみ店', -21, 198, Math.PI + 0.35);
    buildFamires(group, 'famires-1', 'ファミレス けんちゃんズ', -16, 344, Math.PI - 0.45);
    buildFamires(group, 'famires-2', 'けんちゃんズ きた店', 36, 65, -0.35);

    // 星の北側と真裏（対蹠点！）を貫通するエレベーター塔を2基設置
    const elevatorNorth = buildElevatorTower(group, 'elev-north', 'エレベーター（きた側）', 'north', 21, 3, 0.05);
    const elevatorSouth = buildElevatorTower(group, 'elev-south', 'エレベーター（うらがわ）', 'south', -21, 183, Math.PI);

    buildPark(group, 'park-north', 'けんちゃん北公園', 56, 42);
    buildPark(group, 'park-south', 'けんちゃん南公園', -54, 146);
    buildStationPlazaProps(group);

    // 街のわくわくギミック群（ぽよん大ジャンプ台・3D打ち上げ花火・ほしコイン24枚）
    const jumpPads = buildJumpPads(group);
    const fireworks = buildFireworkSystem(group);
    const starCoins = buildStarCoins(group);

    // 2. ポップなビル群（駅前ビジネス＆カラフルタワーエリア中心に配置）
    const bldColors = [0x74c0fc, 0x63e6be, 0xffa8a8, 0xffec99, 0xd0bfff, 0xffc078, 0xa5d8ff, 0xf8f9fa];
    const bldCandidates = [
      // けんちゃん駅周辺（見晴らしの良いビル街）
      [15, 342], [23, 354], [25, 12], [18, 34], [-15, 12], [-22, 26],
      [-26, 355], [-19, 326], [30, 336], [13, 326],
      // しょうがっこうまえ駅の南側＆その他エリア
      [-15, 168], [-17, 182], [-27, 174], [17, 206], [28, 214],
      [-34, 48], [38, 28], [-32, 232]
    ];

    let bldCount = 0;
    bldCandidates.forEach(([lat, lon], idx) => {
      const dir = KenSphere.latLonToDir(lat, lon);
      const w = 3.8 + rand() * 2.4;
      const d = 3.8 + rand() * 2.2;
      const h = 8.5 + rand() * 11.5;
      const clearance = Math.hypot(w, d) * 0.55 + 1.2;

      if (!reg.isSpotFree(dir, clearance)) return;

      const color = bldColors[idx % bldColors.length];
      const yaw = rand() * Math.PI * 2;
      const bld = buildPopBuilding(color, w, d, h, 1000 + idx * 37, idx % 3 === 0);
      const basis = KenSphere.placeOnSphere(bld, dir, 0, yaw);
      group.add(bld);

      reg.addBoxCollider(dir, basis.right, basis.forward, w * 0.52, d * 0.52, h + 1, 'building');
      reg.reserveSpot(dir, clearance);
      bldCount++;
    });

    // 駅前ビル街をランドマーク登録
    reg.addLandmark('bldg-area', '駅前ビルがい', '🏢', KenSphere.latLonToDir(22, 352), 14);

    // 3. カラフルな一軒家群（星じゅうに34軒を自動衝突回避しながら点在！）
    const houseWalls = [0xfff9db, 0xffffff, 0xfff0f6, 0xe7f5ff, 0xebfbee, 0xfff4e6];
    const houseRoofs = [0xff6b6b, 0x339af0, 0xff922b, 0x20c997, 0xf06595, 0xfcc419, 0x845ef7];
    let housePlaced = 0;
    for (let attempt = 0; attempt < 260 && housePlaced < 34; attempt++) {
      // 球面上に均等分布するランダム点（極に偏らないよう asin を使用）
      const u = rand() * 2 - 1;
      const lat = THREE.MathUtils.radToDeg(Math.asin(u));
      const lon = rand() * 360;
      const dir = KenSphere.latLonToDir(lat, lon);
      const sc = 0.9 + rand() * 0.28;
      const clearance = 3.4 * sc;

      if (!reg.isSpotFree(dir, clearance)) continue;

      const wallCol = houseWalls[Math.floor(rand() * houseWalls.length)];
      const roofCol = houseRoofs[Math.floor(rand() * houseRoofs.length)];
      const yaw = rand() * Math.PI * 2;
      const house = buildPopHouse(wallCol, roofCol, sc);
      const basis = KenSphere.placeOnSphere(house, dir, 0, yaw);
      group.add(house);

      reg.addBoxCollider(dir, basis.right, basis.forward, 1.9 * sc, 1.7 * sc, 4.5 * sc, 'house');
      reg.reserveSpot(dir, clearance);
      housePlaced++;
    }

    // 4. まるくてポップな街路樹・木々（約65本）
    let treePlaced = 0;
    for (let attempt = 0; attempt < 300 && treePlaced < 65; attempt++) {
      const u = rand() * 2 - 1;
      const lat = THREE.MathUtils.radToDeg(Math.asin(u));
      const lon = rand() * 360;
      const dir = KenSphere.latLonToDir(lat, lon);

      if (!reg.isSpotFree(dir, 1.8, true)) continue;
      // 高速道路の真下ギリギリ（橋脚位置）だけは避ける
      if (reg.highwayCircle.distanceFromDir(dir) < 2.4) continue;

      const isSakura = rand() < 0.16;
      const tree = buildPopTree(isSakura);
      const sc = 0.8 + rand() * 0.45;
      tree.scale.setScalar(sc);
      KenSphere.placeOnSphere(tree, dir, -0.15, rand() * Math.PI * 2);
      group.add(tree);

      reg.addCircleCollider(dir, 0.38 * sc, 2.5, 'tree');
      reg.reserveSpot(dir, 1.6);
      treePlaced++;
    }

    // 5. 夜に星をかわいく照らす街灯（約30本）
    let lampPlaced = 0;
    for (let i = 0; i < 60 && lampPlaced < 30; i++) {
      const lat = (i % 2 === 0 ? 1 : -1) * (10 + (i % 4) * 14);
      const lon = (i * 23) % 360;
      const dir = KenSphere.latLonToDir(lat, lon);
      if (!reg.isSpotFree(dir, 1.2, true)) continue;

      const lamp = buildStreetLamp();
      KenSphere.placeOnSphere(lamp, dir, -0.05, 0);
      group.add(lamp);
      reg.addCircleCollider(dir, 0.25, 3.5, 'lamp');
      reg.reserveSpot(dir, 1.2);
      lampPlaced++;
    }

    scene.add(group);

    function update(dt, elapsed, player, onCoinCollect) {
      for (let i = 0; i < animatedProps.length; i++) {
        const p = animatedProps[i];
        if (p.type === 'ring') {
          p.ring.rotation.z = elapsed * 1.4 + p.phase;
          p.gem.rotation.y = elapsed * 2.2 + p.phase;
          p.gem.position.y = 0.85 + Math.sin(elapsed * 3.0 + p.phase) * 0.18;
        } else if (p.type === 'elevator') {
          p.cabin.position.y = 4.2 + Math.sin(elapsed * 1.1 + p.phase) * 2.6;
          p.orb.scale.setScalar(1 + Math.sin(elapsed * 3.5 + p.phase) * 0.08);
        }
      }

      // ジャンプ台判定（地上で乗ったら自動的に大ジャンプ！）
      for (let i = 0; i < jumpPads.length; i++) {
        const jp = jumpPads[i];
        if (jp.cooldown > 0) jp.cooldown -= dt;
        jp.ring.rotation.z = elapsed * 1.6 + i;
        jp.spring.position.y = 0.38 + Math.sin(elapsed * 4.5 + i) * 0.05;
        if (player && player.worldMode === 'planet' && !player.ridingTrain && jp.cooldown <= 0) {
          if (player.altitude < 1.0 && KenSphere.arcDistance(player.up, jp.dir) < 1.55) {
            jp.cooldown = 1.2;
            player.superJump(19.5);
          }
        }
      }

      // 3D打ち上げ花火＆ほしコイン更新（🧲マグネット所持時は吸引！）
      fireworks.update(dt);
      if (player) {
        const hasMagnet = !!(player.items && player.items.coinMagnet);
        starCoins.update(dt, elapsed, player.getWorldPosition(), onCoinCollect, hasMagnet);
      }
    }

    return {
      group,
      update,
      launchFireworks: fireworks.launchAt,
      elevators: {
        north: elevatorNorth,
        south: elevatorSouth
      },
      school: schoolInfo,
      house: houseInfo,
      stats: { buildings: bldCount, houses: housePlaced, trees: treePlaced, lamps: lampPlaced }
    };
  }

  global.KenBuildings = {
    buildAllBuildings
  };
})(window);
