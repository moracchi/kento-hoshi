/* =========================================================
   けんと星 - 🚁 ヘリコプター＆ヘリポート ＆ ✏️ えんぴつ削りモニュメント（Asmix PS60）
   ・ヘリポート2か所（中央・うらがわ）＋乗って自由に星を飛べる3Dヘリコプター
   ・4種類の空中視点（チェイス／コックピット／真下バードアイ／スカイパノラマ）
   ・上空を彩る6つのゴールド・スカイリング（くぐると🪙+3！）
   ・添付画像そのままの「Asmix PENCIL SHARPENER PS60」巨大モニュメント
   ========================================================= */

(function (global) {
  'use strict';

  const R = KenSphere.PLANET_RADIUS;
  const reg = KenSphere.WorldRegistry;
  const FONT = '"M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", sans-serif';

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

  /* =========================================================
     1. 🚁 ヘリポート2か所 ＋ 乗れる3Dヘリコプター ＋ スカイリング6個
     ========================================================= */
  const HELI_CAM_MODES = [
    { key: 'chase',    icon: '🎥', label: 'チェイス' },
    { key: 'cockpit',  icon: '👀', label: 'コックピット' },
    { key: 'birdeye',  icon: '🦅', label: '真下ビュー' },
    { key: 'panorama', icon: '🌏', label: 'パノラマ' }
  ];

  function createHelipadTexture() {
    return makeCanvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#334155';
      g.fillRect(0, 0, w, h);
      // アスファルト質感
      for (let i = 0; i < 420; i++) {
        g.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)';
        g.fillRect((i * 73) % w, (i * 137) % h, 4, 4);
      }
      // 外周の警戒イエローライン
      g.strokeStyle = '#ffd43b';
      g.lineWidth = 18;
      g.beginPath();
      g.arc(w / 2, h / 2, 214, 0, Math.PI * 2);
      g.stroke();

      // 内側の白リング
      g.strokeStyle = '#ffffff';
      g.lineWidth = 10;
      g.beginPath();
      g.arc(w / 2, h / 2, 184, 0, Math.PI * 2);
      g.stroke();

      // くっきり巨大な H マーク
      g.fillStyle = '#ffd43b';
      g.fillRect(172, 146, 36, 220);
      g.fillRect(304, 146, 36, 220);
      g.fillRect(172, 236, 168, 38);
    });
  }

  function buildSingleHeliport(surfaceGroup, id, name, lat, lon, yaw) {
    const dir = KenSphere.latLonToDir(lat, lon);
    const g = new THREE.Group();

    const padTex = createHelipadTexture();
    const padSideMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.78 });
    const padTopMat = new THREE.MeshStandardMaterial({ map: padTex, roughness: 0.65 });
    const deck = new THREE.Mesh(
      new THREE.CylinderGeometry(5.1, 5.5, 0.42, 8),
      [padSideMat, padTopMat, padSideMat]
    );
    deck.position.y = 0.21;
    deck.receiveShadow = true;
    g.add(deck);

    // 外周8灯の誘導LEDライト（夕方・夜にキラキラ点滅！）
    const edgeLights = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const lx = Math.cos(a) * 5.05;
      const lz = Math.sin(a) * 5.05;
      const lMat = new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? 0x38d9a9 : 0xffd43b,
        emissive: i % 2 === 0 ? 0x20c997 : 0xfab005,
        emissiveIntensity: 0.4,
        roughness: 0.25
      });
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), lMat);
      lamp.position.set(lx, 0.52 + sphereDrop(lx, lz), lz);
      g.add(lamp);
      edgeLights.push({ mat: lMat, phase: i * 0.78 });
    }

    // 吹き流し（オレンジ×白ストライプの風見袋！）
    const wsX = -4.9, wsZ = -3.2;
    const wsY = sphereDrop(wsX, wsZ);
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.1, 3.6, 8),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.35 })
    );
    pole.position.set(wsX, 1.8 + wsY, wsZ);
    const sockPivot = new THREE.Group();
    sockPivot.position.set(wsX, 3.45 + wsY, wsZ);
    const sockTex = makeCanvasTex(128, 64, (ctx, w, h) => {
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#ff6b35' : '#ffffff';
        ctx.fillRect((w / 5) * i, 0, w / 5 + 1, h);
      }
    });
    const sock = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.34, 1.55, 10, 1, true),
      new THREE.MeshStandardMaterial({ map: sockTex, side: THREE.DoubleSide, roughness: 0.7 })
    );
    sock.rotation.z = -Math.PI / 2.15;
    sock.position.set(0.82, -0.08, 0);
    sockPivot.add(sock);
    g.add(pole, sockPivot);

    // ミニ管制レーダー塔
    const rX = 5.1, rZ = -3.1;
    const rY = sphereDrop(rX, rZ);
    const booth = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 2.2, 1.5),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 })
    );
    booth.position.set(rX, 1.1 + rY, rZ);
    booth.castShadow = true;
    const boothWin = new THREE.Mesh(
      new THREE.BoxGeometry(1.45, 0.72, 1.56),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.45, roughness: 0.2 })
    );
    boothWin.position.set(rX, 1.65 + rY, rZ);
    const radarPivot = new THREE.Group();
    radarPivot.position.set(rX, 2.55 + rY, rZ);
    const radarBar = new THREE.Mesh(
      new THREE.BoxGeometry(1.45, 0.14, 0.24),
      new THREE.MeshStandardMaterial({ color: 0xffd43b, metalness: 0.4 })
    );
    radarPivot.add(radarBar);
    g.add(booth, boothWin, radarPivot);

    const basis = KenSphere.placeOnSphere(g, dir, 0, yaw);
    surfaceGroup.add(g);

    reg.addWalkablePad(dir, basis.right, basis.forward, 5.1, 5.1, 0.42);
    reg.reserveSpot(dir, 8.8);
    reg.addLandmark(id, name, '🚁', dir, 12);

    return { id, name, dir, basis, edgeLights, sockPivot, radarPivot };
  }

  /** 3D ポップヘリコプター「けんと星スカイヘリ 1号」を構築 */
  function createHelicopterMesh() {
    const g = new THREE.Group();
    const bodyTilt = new THREE.Group(); // 飛行中の前後左右の傾き用
    g.add(bodyTilt);

    const blueMat = new THREE.MeshStandardMaterial({ color: 0x1c9cf6, roughness: 0.3, metalness: 0.28 });
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xffd43b, roughness: 0.35, metalness: 0.2 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.4 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xa5f3fc,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.22,
      roughness: 0.1,
      metalness: 0.35,
      transparent: true,
      opacity: 0.62
    });

    // メインキャビン胴体（丸みのあるかわいい流線型）
    const hull = new THREE.Mesh(new THREE.SphereGeometry(1.28, 18, 14), blueMat);
    hull.scale.set(0.92, 0.88, 1.48);
    hull.position.set(0, 1.45, 0.12);
    hull.castShadow = true;
    bodyTilt.add(hull);

    // 黄色いアクセントストライプ
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.26, 2.3), yellowMat);
    stripe.position.set(0, 1.18, 0.05);
    bodyTilt.add(stripe);

    // パノラマガラス・バブルキャノピー（正面）
    const canopy = new THREE.Mesh(new THREE.SphereGeometry(1.18, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), glassMat);
    canopy.scale.set(0.92, 0.84, 1.38);
    canopy.position.set(0, 1.56, 0.32);
    canopy.rotation.x = 0.22;
    bodyTilt.add(canopy);

    // キャビン内のミニ操縦席＆光る計器パネル
    const dash = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.34, 0.45),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x20c997, emissiveIntensity: 0.55 })
    );
    dash.position.set(0, 1.38, 1.05);
    bodyTilt.add(dash);

    // 着陸スキッド（左右のそり＆支柱）
    [-0.95, 0.95].forEach((sx) => {
      const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.1, 8), darkMat);
      skid.rotation.x = Math.PI / 2;
      skid.position.set(sx, 0.12, 0.15);
      const strutF = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 6), whiteMat);
      strutF.position.set(sx * 0.82, 0.56, 0.8);
      strutF.rotation.z = sx > 0 ? 0.28 : -0.28;
      const strutB = strutF.clone();
      strutB.position.z = -0.65;
      bodyTilt.add(skid, strutF, strutB);
    });

    // テールブーム（尾翼へと伸びるフレーム）
    const tailBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.42, 3.25, 10), whiteMat);
    tailBoom.rotation.x = Math.PI / 2;
    tailBoom.position.set(0, 1.62, -2.55);
    tailBoom.castShadow = true;
    const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.25, 0.72), yellowMat);
    tailFin.position.set(0, 1.98, -4.05);
    tailFin.rotation.x = -0.22;
    const hStab = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.1, 0.42), blueMat);
    hStab.position.set(0, 1.62, -3.5);
    bodyTilt.add(tailBoom, tailFin, hStab);

    // 回転テールローター
    const tailRotor = new THREE.Group();
    tailRotor.position.set(0.18, 1.98, -4.1);
    const trBlade1 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.92, 0.14), darkMat);
    const trBlade2 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.92), darkMat);
    tailRotor.add(trBlade1, trBlade2);
    bodyTilt.add(tailRotor);

    // メインローターマスト＆4枚プロペラ＆高速回転ブラーディスク
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.72, 10), darkMat);
    mast.position.set(0, 2.66, 0.02);
    bodyTilt.add(mast);

    const mainRotor = new THREE.Group();
    mainRotor.position.set(0, 3.02, 0.02);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 12), yellowMat);
    mainRotor.add(hub);
    for (let i = 0; i < 4; i++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 3.15), darkMat);
      b.position.set(0, 0, 1.62);
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.06, 0.35), yellowMat);
      tip.position.set(0, 0, 3.05);
      const arm = new THREE.Group();
      arm.rotation.y = (i / 4) * Math.PI * 2;
      arm.add(b, tip);
      mainRotor.add(arm);
    }
    const rotorBlurMat = new THREE.MeshBasicMaterial({
      color: 0xe2e8f0, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false
    });
    const rotorBlur = new THREE.Mesh(new THREE.CircleGeometry(3.25, 28), rotorBlurMat);
    rotorBlur.rotation.x = -Math.PI / 2;
    mainRotor.add(rotorBlur);
    bodyTilt.add(mainRotor);

    // 航空灯（左＝赤、右＝緑）＆夜間下向きサーチライト
    const navLMat = new THREE.MeshBasicMaterial({ color: 0xff4d4f });
    const navRMat = new THREE.MeshBasicMaterial({ color: 0x38d9a9 });
    const navL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), navLMat);
    navL.position.set(-1.26, 1.35, 0.2);
    const navR = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), navRMat);
    navR.position.set(1.26, 1.35, 0.2);
    bodyTilt.add(navL, navR);

    const searchMat = new THREE.MeshBasicMaterial({
      color: 0xfff3bf, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending
    });
    const searchCone = new THREE.Mesh(new THREE.ConeGeometry(2.6, 11.5, 16, 1, true), searchMat);
    searchCone.position.set(0, -4.6, 2.2);
    searchCone.rotation.x = -0.32;
    bodyTilt.add(searchCone);

    return { group: g, bodyTilt, mainRotor, tailRotor, rotorBlurMat, searchMat, searchCone, navLMat, navRMat };
  }

  function buildHeliSystem(surfaceGroup, callbacks) {
    const cb = callbacks || {};

    // ヘリポートを2か所設置（中央＆星のうらがわ）
    const padMain = buildSingleHeliport(surfaceGroup, 'heliport-main', 'けんちゃんヘリポート', -14, 14, 0.35);
    const padBack = buildSingleHeliport(surfaceGroup, 'heliport-back', 'うらがわヘリポート', 34, 196, -0.4);
    const pads = [padMain, padBack];

    // 3Dヘリコプター本体を中央ヘリポートに初期駐機
    const heli = createHelicopterMesh();
    let heliUp = padMain.dir.clone();
    let heliFwd = padMain.basis.forward.clone();
    let heliAlt = 0.42;
    let flying = false;
    let speed = 0;
    let pitchTilt = 0;
    let rollTilt = 0;
    let rotorSpin = 2.8;
    let camIdx = 0;
    let rotorSfxAccum = 0;
    let currentTimeKey = 'day';

    // 駐機中ヘリコプターのキラキラ乗車リング
    const boardRingMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.85, transparent: true, opacity: 0.9
    });
    const boardRing = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.1, 8, 28), boardRingMat);
    boardRing.rotation.x = Math.PI / 2;
    boardRing.position.y = 0.16;
    heli.group.add(boardRing);

    function syncHeliTransform() {
      const fwd = heliFwd.clone().addScaledVector(heliUp, -heliFwd.dot(heliUp));
      if (fwd.lengthSq() < 1e-6) {
        const b = KenSphere.buildTangentBasis(heliUp, 0);
        fwd.copy(b.forward);
      } else {
        fwd.normalize();
      }
      heliFwd.copy(fwd);
      const xAxis = new THREE.Vector3().crossVectors(heliUp, heliFwd).normalize();
      const mat = new THREE.Matrix4().makeBasis(xAxis, heliUp, heliFwd);
      heli.group.position.copy(heliUp).multiplyScalar(R + heliAlt);
      heli.group.quaternion.setFromRotationMatrix(mat);
      heli.bodyTilt.rotation.set(pitchTilt, 0, rollTilt);
    }
    syncHeliTransform();
    surfaceGroup.add(heli.group);

    // 空中散歩がもっと楽しくなる「🪙 スカイリング（全6か所・くぐると🪙+3！）」
    const skyRingCoords = [
      [9, 0, 17.5],      // けんちゃん駅 上空
      [28, 26, 25.0],    // けんちゃんツインタワー 上空
      [31, 342, 16.5],   // えんぴつ削りモニュメント 上空
      [25, 176, 18.0],   // けんちゃん小学校 上空
      [56, 42, 20.0],    // けんちゃん北公園 上空
      [-54, 146, 20.0]   // けんちゃん南公園 上空
    ];
    const skyRings = [];
    const hoopGeo = new THREE.TorusGeometry(3.2, 0.24, 10, 28);
    const hoopCoinGeo = new THREE.CylinderGeometry(0.95, 0.95, 0.22, 16);
    hoopCoinGeo.rotateX(Math.PI / 2);
    skyRingCoords.forEach(([lat, lon, alt], idx) => {
      const d = KenSphere.latLonToDir(lat, lon);
      const grp = new THREE.Group();
      const hMat = new THREE.MeshStandardMaterial({
        color: 0xffd43b, emissive: 0xfab005, emissiveIntensity: 0.78, roughness: 0.25, metalness: 0.45
      });
      const hoop = new THREE.Mesh(hoopGeo, hMat);
      const coin = new THREE.Mesh(hoopCoinGeo, hMat);
      grp.add(hoop, coin);
      KenSphere.placeOnSphere(grp, d, alt, idx * 0.9);
      surfaceGroup.add(grp);
      skyRings.push({
        group: grp,
        coin,
        pos: grp.position.clone(),
        respawn: 0,
        phase: idx * 1.1
      });
    });

    // 動的インタラクションスポット（ヘリを降りた場所からまた乗れる！）
    const boardSpot = {
      id: 'board-helicopter',
      type: 'board-heli',
      label: 'けんと星スカイヘリ',
      buttonText: '🚁 ヘリコプターに のる！',
      theme: 'highway',
      dir: heliUp.clone(),
      radius: 6.4
    };
    reg.addInteractable(boardSpot);

    function enterHeli(player) {
      flying = true;
      boardRing.visible = false;
      heliAlt = Math.max(heliAlt, 4.8);
      speed = 0;
      pitchTilt = 0;
      rollTilt = 0;
      player.ridingTrain = null;
      player.worldMode = 'helicopter';
      player.up.copy(heliUp);
      player.facing.copy(heliFwd);
      player.camForward.copy(heliFwd);
      player.altitude = heliAlt;
      player.mesh.scale.setScalar(0.85);
      player.dropShadow.visible = false;
      if (typeof KenAudio !== 'undefined' && KenAudio.playHeliTakeoff) {
        KenAudio.playHeliTakeoff();
      }
      syncHeliTransform();
    }

    function exitHeli(player) {
      if (!flying) return null;
      flying = false;
      boardRing.visible = true;
      pitchTilt = 0;
      rollTilt = 0;
      speed = 0;

      // 最寄りのヘリポートが近ければキレイにHマーク上へ着陸！
      let landPad = null;
      for (let i = 0; i < pads.length; i++) {
        if (KenSphere.arcDistance(heliUp, pads[i].dir) < 10.5) {
          landPad = pads[i];
          break;
        }
      }
      if (landPad) {
        heliUp.copy(landPad.dir);
        heliAlt = 0.42;
      } else {
        // 建物の真上でもすぐ隣の空き地へ安全に押し出してその場に着陸！
        const resolved = reg.resolveCollisions(heliUp, 2.0, 0.5);
        heliUp.copy(resolved);
        heliAlt = Math.max(0.05, reg.getGroundHeight(heliUp, 1.0));
      }

      // 乗車スポットの現在地を更新（着陸した場所からまた乗れる！）
      boardSpot.dir.copy(heliUp);
      syncHeliTransform();

      // けんちゃんをヘリの横へ安全に降ろす
      const right = new THREE.Vector3().crossVectors(heliUp, heliFwd).normalize();
      const stepDir = heliUp.clone().multiplyScalar(R).addScaledVector(right, 3.2).normalize();
      player.teleportToPlanet(stepDir, heliFwd);
      if (typeof KenAudio !== 'undefined') KenAudio.playTrainExit();
      return landPad ? landPad.name : null;
    }

    function cycleCamMode() {
      camIdx = (camIdx + 1) % HELI_CAM_MODES.length;
      return HELI_CAM_MODES[camIdx];
    }

    function getCamMode() {
      return HELI_CAM_MODES[camIdx];
    }

    function setTimeMode(modeKey) {
      currentTimeKey = modeKey || 'day';
    }

    function updateFlight(dt, elapsed, player, input) {
      if (!flying) return;

      // 高度操作（上昇・下降）
      const climbInput = (input.ascend ? 1 : 0) - (input.descend ? 1 : 0);
      if (climbInput !== 0) {
        heliAlt = THREE.MathUtils.clamp(heliAlt + climbInput * 13.5 * dt, 3.4, 44.0);
      } else {
        // 離陸直後に最低巡航高度（8.5m）までふわっとホバリング
        if (heliAlt < 7.8) heliAlt = Math.min(7.8, heliAlt + 7.5 * dt);
      }

      // カメラ基準の水平大円移動（どのカメラ視点でも直感的に操作できる！）
      const camRight = new THREE.Vector3().crossVectors(player.camForward, heliUp).normalize();
      const moveVec = new THREE.Vector3()
        .addScaledVector(camRight, input.moveX)
        .addScaledVector(player.camForward, input.moveZ);
      const moveLen = moveVec.length();
      const maxSpd = input.dash ? 30.0 : 19.5;

      if (moveLen > 0.05) {
        const mag = Math.min(1, moveLen);
        const moveDir = moveVec.clone().normalize();
        speed = THREE.MathUtils.lerp(speed, maxSpd * mag, Math.min(1, dt * 5.2));
        const ds = speed * dt;
        const axis = new THREE.Vector3().crossVectors(heliUp, moveDir);
        if (axis.lengthSq() > 1e-8) {
          axis.normalize();
          const angle = ds / (R + heliAlt);
          const qMove = new THREE.Quaternion().setFromAxisAngle(axis, angle);
          heliUp.applyQuaternion(qMove).normalize();
          heliFwd.applyQuaternion(qMove);
          player.camForward.applyQuaternion(qMove);
        }
        // 機体の向きを進行方向へなめらかに旋回
        const targetFwd = moveDir.clone().addScaledVector(heliUp, -moveDir.dot(heliUp)).normalize();
        heliFwd.lerp(targetFwd, Math.min(1, dt * 5.8));
        heliFwd.addScaledVector(heliUp, -heliFwd.dot(heliUp)).normalize();
        player.camForward.addScaledVector(heliUp, -player.camForward.dot(heliUp)).normalize();

        // 進行＆旋回に応じたリアルな機体傾き（ピッチ＆バンク！）
        const sideDot = targetFwd.dot(new THREE.Vector3().crossVectors(heliUp, heliFwd).normalize());
        pitchTilt = THREE.MathUtils.lerp(pitchTilt, 0.2 * mag * (input.dash ? 1.25 : 1), Math.min(1, dt * 6));
        rollTilt = THREE.MathUtils.lerp(rollTilt, THREE.MathUtils.clamp(-sideDot * 0.48, -0.35, 0.35), Math.min(1, dt * 6));
      } else {
        speed = THREE.MathUtils.lerp(speed, 0, Math.min(1, dt * 4.5));
        pitchTilt = THREE.MathUtils.lerp(pitchTilt, 0, Math.min(1, dt * 5));
        rollTilt = THREE.MathUtils.lerp(rollTilt, 0, Math.min(1, dt * 5));
      }

      // プレイヤーを操縦席に同期配置（コックピット視点では自キャラ非表示）
      player.up.copy(heliUp);
      player.facing.copy(heliFwd);
      player.altitude = heliAlt;
      syncHeliTransform();

      const cMode = HELI_CAM_MODES[camIdx].key;
      player.mesh.visible = (cMode !== 'cockpit');
      player.mesh.position.copy(heli.group.position)
        .addScaledVector(heliUp, 1.1)
        .addScaledVector(heliFwd, 0.32);
      player.mesh.quaternion.copy(heli.group.quaternion);
      player.parts.legL.rotation.x = -1.25;
      player.parts.legR.rotation.x = -1.25;
      player.parts.armL.rotation.x = -0.9;
      player.parts.armR.rotation.x = -0.9;

      // やさしいヘリプロペラ効果音（リズミカルにパタパタ）
      rotorSfxAccum += dt;
      const interval = input.dash ? 0.14 : 0.19;
      if (rotorSfxAccum >= interval) {
        rotorSfxAccum = 0;
        if (typeof KenAudio !== 'undefined' && KenAudio.playHeliChop) {
          KenAudio.playHeliChop(input.dash);
        }
      }

      // 空中スカイリングの通過判定（くぐると🪙+3ボーナス！）
      const hPos = heli.group.position;
      for (let i = 0; i < skyRings.length; i++) {
        const sr = skyRings[i];
        if (sr.respawn > 0) continue;
        if (hPos.distanceTo(sr.pos) < 4.5) {
          sr.respawn = 24;
          sr.group.visible = false;
          if (typeof KenAudio !== 'undefined') KenAudio.playFanfare();
          if (cb.onEarnCoins) cb.onEarnCoins(3);
          if (cb.onAnnounce) cb.onAnnounce('🌟 スカイリング くぐり成功！ 🪙+3 ほしコイン！');
        }
      }
    }

    function getCameraTransform(player, elapsed) {
      const mode = HELI_CAM_MODES[camIdx].key;
      const hPos = heli.group.position;
      const desiredPos = new THREE.Vector3();
      const desiredTarget = new THREE.Vector3();
      const desiredUp = heliUp.clone();

      if (mode === 'cockpit') {
        // 👀 コックピット視点（バブルガラス越しに球形の星と街並みを斜め下へ一望！）
        desiredPos.copy(hPos)
          .addScaledVector(heliUp, 1.72)
          .addScaledVector(heliFwd, 1.48);
        const pitch = THREE.MathUtils.clamp(player.camPitch - 0.34, -0.78, 0.35);
        const lookDir = player.camForward.clone().multiplyScalar(Math.cos(pitch))
          .addScaledVector(heliUp, Math.sin(pitch)).normalize();
        desiredTarget.copy(desiredPos).addScaledVector(lookDir, 18.0);
      } else if (mode === 'birdeye') {
        // 🦅 真下バードアイ視点（ドローン／ジオラマ風に星の真下を見下ろす！）
        desiredPos.copy(hPos)
          .addScaledVector(heliUp, 11.5)
          .addScaledVector(player.camForward, -2.8);
        desiredTarget.copy(heliUp).multiplyScalar(R + 1.0)
          .addScaledVector(player.camForward, 3.5);
        desiredUp.copy(player.camForward);
      } else if (mode === 'panorama') {
        // 🌏 スカイパノラマ大俯瞰（星全体とヘリを横斜めからドラマチックに映す！）
        const side = new THREE.Vector3().crossVectors(player.camForward, heliUp).normalize();
        desiredPos.copy(hPos)
          .addScaledVector(heliUp, 16.0)
          .addScaledVector(player.camForward, -22.0)
          .addScaledVector(side, Math.sin(elapsed * 0.25) * 9.0);
        desiredTarget.copy(heliUp).multiplyScalar(R * 0.72);
      } else {
        // 🎥 ダイナミック・チェイス視点
        const dist = 12.2;
        const pitch = THREE.MathUtils.clamp(player.camPitch, 0.12, 0.78);
        desiredPos.copy(hPos)
          .addScaledVector(player.camForward, -Math.cos(pitch) * dist)
          .addScaledVector(heliUp, Math.sin(pitch) * dist + 2.8);
        desiredTarget.copy(hPos)
          .addScaledVector(player.camForward, 5.5)
          .addScaledVector(heliUp, 0.5);
      }

      return { desiredPos, desiredTarget, desiredUp };
    }

    function update(dt, elapsed) {
      // ローター回転（飛行中は高速ブラー、駐機中はゆるやかアイドリング）
      const targetRpm = flying ? 26.0 : 2.6;
      rotorSpin = THREE.MathUtils.lerp(rotorSpin, targetRpm, Math.min(1, dt * 3.5));
      heli.mainRotor.rotation.y += rotorSpin * dt;
      heli.tailRotor.rotation.x += rotorSpin * 1.45 * dt;
      heli.rotorBlurMat.opacity = flying ? 0.32 : 0.0;

      // 航空灯＆夜間サーチライト演出
      const blink = Math.sin(elapsed * 6.0) > 0;
      heli.navLMat.color.setHex(blink ? 0xff4d4f : 0x7f1d1d);
      heli.navRMat.color.setHex(!blink ? 0x38d9a9 : 0x0f5132);
      const isDark = currentTimeKey === 'night' || currentTimeKey === 'evening';
      heli.searchCone.visible = flying && isDark;
      heli.searchMat.opacity = currentTimeKey === 'night' ? 0.24 : 0.12;

      if (!flying) {
        boardRing.rotation.z = elapsed * 1.6;
      }

      // ヘリポートの誘導灯・吹き流し・レーダー回転
      const padGlow = currentTimeKey === 'night' ? 1.55 : (currentTimeKey === 'evening' ? 0.95 : 0.35);
      for (let i = 0; i < pads.length; i++) {
        const p = pads[i];
        p.radarPivot.rotation.y = elapsed * 1.8 + i;
        p.sockPivot.rotation.y = Math.sin(elapsed * 1.4 + i) * 0.32;
        p.sockPivot.rotation.z = Math.sin(elapsed * 3.8 + i) * 0.08;
        for (let k = 0; k < p.edgeLights.length; k++) {
          const el = p.edgeLights[k];
          el.mat.emissiveIntensity = padGlow * (0.55 + 0.45 * Math.sin(elapsed * 4.0 + el.phase));
        }
      }

      // スカイリング回転＆リスポーン
      for (let i = 0; i < skyRings.length; i++) {
        const sr = skyRings[i];
        if (sr.respawn > 0) {
          sr.respawn -= dt;
          if (sr.respawn <= 0) sr.group.visible = true;
          continue;
        }
        sr.coin.rotation.y = elapsed * 2.4 + sr.phase;
        sr.group.rotation.z = Math.sin(elapsed * 1.2 + sr.phase) * 0.1;
      }
    }

    return {
      pads,
      heli,
      isFlying: () => flying,
      getAltitude: () => Math.round(heliAlt),
      getSpeedKmh: () => Math.round(speed * 3.4),
      getHeliPos: () => heli.group.position.clone(),
      enterHeli,
      exitHeli,
      cycleCamMode,
      getCamMode,
      setTimeMode,
      updateFlight,
      getCameraTransform,
      update
    };
  }

  /* =========================================================
     2. ✏️ 巨大えんぴつ削りモニュメント（Asmix PENCIL SHARPENER PS60 忠実再現！）
     ========================================================= */
  function createAsmixTrayTexture() {
    return makeCanvasTex(512, 512, (g, w, h) => {
      // スモークダークグレーの透明くずケース質感
      const grad = g.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, 'rgba(34, 48, 62, 0.78)');
      grad.addColorStop(0.45, 'rgba(18, 28, 38, 0.84)');
      grad.addColorStop(1, 'rgba(28, 42, 56, 0.80)');
      g.fillStyle = grad;
      g.fillRect(0, 0, w, h);

      // ガラスの斜めハイライト反射
      g.fillStyle = 'rgba(255, 255, 255, 0.14)';
      g.beginPath();
      g.moveTo(28, 0); g.lineTo(106, 0); g.lineTo(48, h); g.lineTo(0, h);
      g.fill();

      // 底面の縁ライン
      g.strokeStyle = 'rgba(255,255,255,0.22)';
      g.lineWidth = 8;
      g.strokeRect(12, 12, w - 24, h - 24);

      // 添付画像のロゴ「Asmix / PENCIL SHARPENER PS60」をくっきり再現！
      g.fillStyle = '#ffffff';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = '900 72px "Trebuchet MS", sans-serif';
      g.fillText('Asmix', w / 2, h - 122);
      g.font = '700 28px "Trebuchet MS", sans-serif';
      g.fillText('PENCIL SHARPENER PS60', w / 2, h - 62);
    });
  }

  function buildPencilSharpenerMonument(surfaceGroup) {
    // けんちゃん家・北エレベーターの北西すぐ近く（けんちゃん駅から約28m！）
    const lat = 31;
    const lon = 342;
    const dir = KenSphere.latLonToDir(lat, lon);
    // けんちゃん駅方向へ正面（白い顔＋くずケース＋巨大えんぴつ側）を向ける
    const staDir = KenSphere.latLonToDir(9, 0);
    const baseB = KenSphere.buildTangentBasis(dir, 0);
    const toSta = staDir.clone().addScaledVector(dir, -staDir.dot(dir)).normalize();
    const yaw = Math.atan2(toSta.dot(baseB.right), toSta.dot(baseB.forward));

    const root = new THREE.Group();

    // 1. ミュージアム風の丸い展示台座＆スポットライト
    const baseMat = new THREE.MeshStandardMaterial({ color: 0xf8f9fa, roughness: 0.55 });
    const woodTrimMat = new THREE.MeshStandardMaterial({ color: 0xd9ad73, roughness: 0.65 });
    const ped1 = new THREE.Mesh(new THREE.CylinderGeometry(4.3, 4.7, 0.42, 28), baseMat);
    ped1.position.y = 0.21;
    ped1.receiveShadow = true;
    const ped2 = new THREE.Mesh(new THREE.CylinderGeometry(3.45, 3.65, 0.48, 28), woodTrimMat);
    ped2.position.y = 0.62;
    ped2.receiveShadow = true;
    root.add(ped1, ped2);

    // 記念プレート看板（足元正面）
    const plaqueTex = makeCanvasTex(512, 160, (g, w, h) => {
      g.fillStyle = '#0f172a'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#5bc3e2'; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16);
      g.fillStyle = '#ffffff'; g.font = '900 36px ' + FONT; g.textAlign = 'center';
      g.fillText('✏️ えんぴつ削りモニュメント', w / 2, 68);
      g.fillStyle = '#7dd3fc'; g.font = '800 24px ' + FONT;
      g.fillText('ぐるぐる回して遊べるよ！(Asmix PS60)', w / 2, 118);
    });
    const plaque = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.85, 0.14),
      [baseMat, baseMat, baseMat, baseMat, new THREE.MeshBasicMaterial({ map: plaqueTex }), baseMat]
    );
    plaque.position.set(0, 0.72, 3.9);
    plaque.rotation.x = -0.35;
    root.add(plaque);

    // 2. 巨大「Asmix PS60」えんぴつ削り本体（高さ約 6.0m！）
    const bodyGroup = new THREE.Group();
    bodyGroup.position.set(0, 0.85, 0);
    root.add(bodyGroup);

    const aquaMat = new THREE.MeshStandardMaterial({ color: 0x5bc3e2, roughness: 0.36, metalness: 0.08 });
    const whiteGlossMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.24, metalness: 0.06 });
    const darkHoleMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.5 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.2, metalness: 0.8 });

    // 水色のメイン本体（やわらかな丸み＆アーチ天井！）
    const mainBlock = new THREE.Mesh(new THREE.BoxGeometry(3.25, 4.75, 3.65), aquaMat);
    mainBlock.position.set(0, 2.38, -0.38);
    mainBlock.castShadow = true;
    mainBlock.receiveShadow = true;
    bodyGroup.add(mainBlock);

    // 上面の丸いカーブ屋根（添付写真そっくりのアーチトップ！）
    const archTop = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.62, 3.65, 24), aquaMat);
    archTop.rotation.x = Math.PI / 2;
    archTop.scale.set(1.0, 1.0, 0.38);
    archTop.position.set(0, 4.75, -0.38);
    archTop.castShadow = true;
    bodyGroup.add(archTop);

    // 正面上部：つやつや白いフェイスプレート
    const whiteFace = new THREE.Mesh(new THREE.BoxGeometry(3.12, 2.08, 0.92), whiteGlossMat);
    whiteFace.position.set(0, 3.74, 1.48);
    whiteFace.castShadow = true;
    bodyGroup.add(whiteFace);
    const whiteArch = new THREE.Mesh(new THREE.CylinderGeometry(1.56, 1.56, 0.92, 20), whiteGlossMat);
    whiteArch.rotation.x = Math.PI / 2;
    whiteArch.scale.set(1.0, 1.0, 0.35);
    whiteArch.position.set(0, 4.76, 1.48);
    bodyGroup.add(whiteArch);

    // 特徴的な2本の白いツマミ（チャックレバー！）
    [-0.68, 0.68].forEach((lx) => {
      const lever = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.95, 0.36), whiteGlossMat);
      lever.position.set(lx, 5.42, 1.42);
      lever.castShadow = true;
      bodyGroup.add(lever);
    });

    // 正面中央の鉛筆さしこみ穴（白リング＋黒いチャック奥＋銀のリング）
    const holeRim = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.09, 10, 20), whiteGlossMat);
    holeRim.position.set(0, 3.85, 1.96);
    const holeCore = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.16, 16), darkHoleMat);
    holeCore.rotation.x = Math.PI / 2;
    holeCore.position.set(0, 3.85, 1.92);
    const holeChuck = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 8, 16), chromeMat);
    holeChuck.position.set(0, 3.85, 1.97);
    bodyGroup.add(holeRim, holeCore, holeChuck);

    // 正面下部：スモーク半透明くずケース（Asmix PENCIL SHARPENER PS60 印刷つき！）
    const trayTex = createAsmixTrayTexture();
    const traySideMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b, roughness: 0.16, metalness: 0.25, transparent: true, opacity: 0.68
    });
    const trayFrontMat = new THREE.MeshStandardMaterial({
      map: trayTex, roughness: 0.14, metalness: 0.22, transparent: true, opacity: 0.9
    });
    const trayBox = new THREE.Mesh(
      new THREE.BoxGeometry(3.04, 2.55, 1.02),
      [traySideMat, traySideMat, traySideMat, traySideMat, trayFrontMat, traySideMat]
    );
    trayBox.position.set(0, 1.38, 1.44);
    bodyGroup.add(trayBox);

    // くずケースの中に見えるカラフルな鉛筆削りくず（くるくる踊る！）
    const shavingPieces = [];
    const shCols = [0xf5d0a9, 0xffe066, 0xff8787, 0x74c0fc, 0x69db7c, 0xf3d9fa];
    for (let i = 0; i < 12; i++) {
      const sMesh = new THREE.Mesh(
        new THREE.ConeGeometry(0.24, 0.42, 6),
        new THREE.MeshStandardMaterial({ color: shCols[i % shCols.length], roughness: 0.75 })
      );
      sMesh.position.set(-0.95 + (i % 4) * 0.64, 0.42 + Math.floor(i / 4) * 0.34, 1.32);
      sMesh.rotation.set(i * 0.7, i * 1.1, i * 0.5);
      bodyGroup.add(sMesh);
      shavingPieces.push({ mesh: sMesh, baseY: sMesh.position.y, phase: i * 0.85 });
    }

    // 正面の穴にささっている巨大なポップ黄色えんぴつ！
    const pencilGroup = new THREE.Group();
    pencilGroup.position.set(0, 3.85, 1.98);
    const penBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 3.1, 6),
      new THREE.MeshStandardMaterial({ color: 0xffd43b, roughness: 0.42 })
    );
    penBody.rotation.x = Math.PI / 2;
    penBody.position.z = 1.55;
    penBody.castShadow = true;
    const penFerrule = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.34, 12), chromeMat);
    penFerrule.rotation.x = Math.PI / 2;
    penFerrule.position.z = 3.22;
    const penEraser = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.44, 12),
      new THREE.MeshStandardMaterial({ color: 0xf783ac, roughness: 0.7 })
    );
    penEraser.rotation.x = Math.PI / 2;
    penEraser.position.z = 3.58;
    pencilGroup.add(penBody, penFerrule, penEraser);
    bodyGroup.add(pencilGroup);

    // 背面：白い歯車キャップ ＋ 水色の手回しクランクハンドル（くるくる回転！）
    const gearCap = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.28, 0.44, 20), whiteGlossMat);
    gearCap.rotation.x = Math.PI / 2;
    gearCap.position.set(0, 3.15, -2.36);
    bodyGroup.add(gearCap);

    const crankPivot = new THREE.Group();
    crankPivot.position.set(0, 3.15, -2.62);
    const crankArm = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.85, 0.32), aquaMat);
    crankArm.position.set(0, -0.78, -0.14);
    const crankGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 1.15, 14), aquaMat);
    crankGrip.rotation.x = Math.PI / 2;
    crankGrip.position.set(0, -1.52, -0.78);
    const crankCenter = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.34, 14), whiteGlossMat);
    crankCenter.rotation.x = Math.PI / 2;
    crankPivot.add(crankArm, crankGrip, crankCenter);
    bodyGroup.add(crankPivot);

    // 夜間にモニュメントを優しく照らす足元アップライト
    const spotGlowMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc, emissive: 0x38bdf8, emissiveIntensity: 0.4, roughness: 0.2
    });
    reg.registerNightEmissive(spotGlowMat, 0x38bdf8, 1.4);
    [-2.4, 2.4].forEach((sx) => {
      const lp = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.2, 12), spotGlowMat);
      lp.position.set(sx, 0.92, 2.6);
      root.add(lp);
    });

    // 正面のキラキラアクションリング
    const ringHolder = new THREE.Group();
    const ringZ = 5.1;
    ringHolder.position.set(0, 0.22 + sphereDrop(0, ringZ), ringZ);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x5bc3e2, emissive: 0x38bdf8, emissiveIntensity: 0.9, transparent: true, opacity: 0.9
    });
    const actRing = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.1, 8, 24), ringMat);
    actRing.rotation.x = Math.PI / 2;
    const actGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), new THREE.MeshStandardMaterial({
      color: 0xffd43b, emissive: 0xfab005, emissiveIntensity: 0.9
    }));
    actGem.position.y = 0.88;
    ringHolder.add(actRing, actGem);
    root.add(ringHolder);

    const basis = KenSphere.placeOnSphere(root, dir, 0, yaw);
    surfaceGroup.add(root);

    const entryDir = dir.clone().multiplyScalar(R).addScaledVector(basis.forward, 5.2).normalize();
    reg.addCircleCollider(dir, 3.5, 6.8, 'pencil-sharpener');
    reg.reserveSpot(dir, 7.6);
    reg.addLandmark('pencil-sharpener', 'えんぴつ削りモニュメント', '✏️', dir, 12);
    reg.addInteractable({
      id: 'mg-sharpener',
      type: 'minigame',
      gameId: 'sharpener',
      label: 'えんぴつ削りモニュメント',
      buttonText: '✏️ ぐるぐる！えんぴつ削りゲーム！',
      theme: 'school',
      dir: entryDir,
      radius: 5.8
    });

    let turboSpinTimer = 0;

    function triggerCelebrationSpin() {
      turboSpinTimer = 4.5;
    }

    function update(dt, elapsed) {
      if (turboSpinTimer > 0) turboSpinTimer = Math.max(0, turboSpinTimer - dt);
      const crankSpd = turboSpinTimer > 0 ? 11.5 : 1.75;
      crankPivot.rotation.z -= crankSpd * dt;
      pencilGroup.rotation.z += crankSpd * 0.45 * dt;

      // 削りくずがケースの中でふわふわ跳ねる！
      const shAmp = turboSpinTimer > 0 ? 0.28 : 0.04;
      for (let i = 0; i < shavingPieces.length; i++) {
        const s = shavingPieces[i];
        s.mesh.position.y = s.baseY + Math.abs(Math.sin(elapsed * (turboSpinTimer > 0 ? 11 : 2.2) + s.phase)) * shAmp;
        s.mesh.rotation.y += (turboSpinTimer > 0 ? 5.5 : 0.6) * dt;
      }

      actRing.rotation.z = elapsed * 1.5;
      actGem.rotation.y = elapsed * 2.3;
      actGem.position.y = 0.88 + Math.sin(elapsed * 3.0) * 0.16;
    }

    return {
      root,
      dir,
      basis,
      entryDir,
      triggerCelebrationSpin,
      update
    };
  }

  global.KenHeliMonument = {
    HELI_CAM_MODES,
    buildHeliSystem,
    buildPencilSharpenerMonument
  };
})(window);
