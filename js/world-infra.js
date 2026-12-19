/* =========================================================
   けんと星 - 星本体・総武線・防音ガラス高速道路・雲の構築
   ========================================================= */

(function (global) {
  'use strict';

  const R = KenSphere.PLANET_RADIUS;
  const HWY_ALT = 6.2; // 高速道路の高架高さ（総武線の上を余裕で立体交差）

  /**
   * 大円に沿って2D断面プロファイルを1周押し出したカスタムメッシュを生成する
   * profile: [{ x: 横オフセット, y: 高度オフセット, u: 横UV }, ...]
   */
  function buildGreatCircleProfileGeometry(circle, profile, segments, uvRepeatV, closedProfile) {
    const segs = segments || 144;
    const pts = profile.length;
    const ringVerts = closedProfile ? pts + 1 : pts;
    const positions = [];
    const uvs = [];
    const indices = [];

    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const theta = t * Math.PI * 2;
      const up = circle.pointAt(theta);
      const fwd = circle.tangentAt(theta);
      const xAxis = new THREE.Vector3().crossVectors(up, fwd).normalize();

      for (let j = 0; j < ringVerts; j++) {
        const p = profile[j % pts];
        const pos = new THREE.Vector3()
          .addScaledVector(up, R + p.y)
          .addScaledVector(xAxis, p.x);
        positions.push(pos.x, pos.y, pos.z);
        const u = p.u !== undefined ? p.u : j / Math.max(1, ringVerts - 1);
        uvs.push(u, t * (uvRepeatV || 1));
      }
    }

    for (let i = 0; i < segs; i++) {
      const rowA = i * ringVerts;
      const rowB = (i + 1) * ringVerts;
      for (let j = 0; j < ringVerts - 1; j++) {
        const a = rowA + j;
        const b = rowB + j;
        const c = rowB + j + 1;
        const d = rowA + j + 1;
        indices.push(a, b, d);
        indices.push(b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  /**
   * 惑星本体（海なし！緑あふれるポップな球体＋地面装飾パッチ）を作成
   */
  function buildPlanetBody(scene) {
    const group = new THREE.Group();

    const groundTex = KenTextures.createPlanetGroundTexture();
    const planetGeo = new THREE.SphereGeometry(R, 72, 48);
    const planetMat = new THREE.MeshStandardMaterial({
      map: groundTex,
      roughness: 0.9,
      metalness: 0.02
    });
    const planetMesh = new THREE.Mesh(planetGeo, planetMat);
    planetMesh.receiveShadow = true;
    group.add(planetMesh);

    // 駅前ロータリー広場（けんちゃん駅北側・スタート地点の明るい石畳舗装パッチ）
    const plazaDir = KenSphere.latLonToDir(9, 0);
    const plazaMesh = createGroundPatch(9.5, 0xffe8cc, 0.06);
    KenSphere.placeOnSphere(plazaMesh, plazaDir, 0, 0);
    group.add(plazaMesh);

    // 駅前から街へ伸びる小さな舗装広場（しょうがっこうまえ駅前）
    const plaza2Dir = KenSphere.latLonToDir(9, 180);
    const plaza2Mesh = createGroundPatch(8.0, 0xf8f0d8, 0.06);
    KenSphere.placeOnSphere(plaza2Mesh, plaza2Dir, 0, 0);
    group.add(plaza2Mesh);

    // 街をぐるっとつなぐポップな遊歩道（北緯20度・南緯20度の細めの歩道リング）
    const walkMat = new THREE.MeshStandardMaterial({
      color: 0xf1e7d0,
      roughness: 0.92,
      polygonOffset: true,
      polygonOffsetFactor: -1
    });
    [22, -22].forEach((latDeg) => {
      const latRad = THREE.MathUtils.degToRad(latDeg);
      const ringR = (R + 0.05) * Math.cos(latRad);
      const ringY = (R + 0.05) * Math.sin(latRad);
      const walkGeo = new THREE.CylinderGeometry(ringR + 0.02, ringR + 0.02, 2.3, 96, 1, true);
      // 球面の傾きに合わせて円錐台にする
      const cosL = Math.cos(latRad);
      const sinL = Math.sin(latRad);
      const halfW = 1.15;
      const topR = (R + 0.05) * Math.cos(latRad + halfW / R);
      const botR = (R + 0.05) * Math.cos(latRad - halfW / R);
      const h = (R + 0.05) * (Math.sin(latRad + halfW / R) - Math.sin(latRad - halfW / R));
      walkGeo.dispose();
      const frustum = new THREE.CylinderGeometry(topR, botR, Math.abs(h), 96, 1, true);
      const mesh = new THREE.Mesh(frustum, walkMat);
      mesh.position.y = ringY;
      mesh.receiveShadow = true;
      // 見た目上のわずかな厚みを確保（DoubleSide）
      mesh.material = walkMat.clone();
      mesh.material.side = THREE.DoubleSide;
      group.add(mesh);
      // 未使用変数警告回避用コメント
      void cosL;
      void sinL;
    });

    scene.add(group);
    return group;
  }

  /** 球面上にピタッと沿う円形地面パッチ（公園・広場・駐車場ベース用） */
  function createGroundPatch(radiusMeters, colorHex, altOffset) {
    const segs = 28;
    const rings = 5;
    const positions = [];
    const indices = [];
    const alt = altOffset || 0.06;

    // 中心点（ローカル +Y が上、球心は (0, -R, 0)）
    positions.push(0, alt, 0);
    for (let ri = 1; ri <= rings; ri++) {
      const arc = (radiusMeters * ri) / rings;
      const ang = arc / R;
      const rr = (R + alt) * Math.sin(ang);
      const yy = (R + alt) * Math.cos(ang) - R;
      for (let si = 0; si < segs; si++) {
        const a = (si / segs) * Math.PI * 2;
        positions.push(Math.cos(a) * rr, yy, Math.sin(a) * rr);
      }
    }

    // 中心ファン
    for (let si = 0; si < segs; si++) {
      const next = (si + 1) % segs;
      indices.push(0, 1 + next, 1 + si);
    }
    // 外側リング
    for (let ri = 1; ri < rings; ri++) {
      const startA = 1 + (ri - 1) * segs;
      const startB = 1 + ri * segs;
      for (let si = 0; si < segs; si++) {
        const next = (si + 1) % segs;
        indices.push(startA + si, startA + next, startB + si);
        indices.push(startA + next, startB + next, startB + si);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({
      color: colorHex,
      roughness: 0.92,
      polygonOffset: true,
      polygonOffsetFactor: -2
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    return mesh;
  }

  /**
   * ふわふわ浮かぶ白い雲たち（星の周りをゆっくり漂う）
   */
  function buildClouds(scene) {
    const cloudPivot = new THREE.Group();
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.9,
      metalness: 0.0,
      transparent: true,
      opacity: 0.92
    });
    const rand = KenSphere.createSeededRandom(9988);

    for (let i = 0; i < 16; i++) {
      const cGroup = new THREE.Group();
      const puffs = 3 + Math.floor(rand() * 3);
      for (let p = 0; p < puffs; p++) {
        const rad = 1.8 + rand() * 1.6;
        const puff = new THREE.Mesh(new THREE.SphereGeometry(rad, 12, 10), cloudMat);
        puff.position.set(
          (p - (puffs - 1) / 2) * 1.9 + (rand() - 0.5) * 0.8,
          (rand() - 0.5) * 0.6,
          (rand() - 0.5) * 1.2
        );
        puff.scale.y = 0.68;
        cGroup.add(puff);
      }
      const lat = (rand() - 0.5) * 130;
      const lon = rand() * 360;
      const alt = 18 + rand() * 8;
      KenSphere.placeOnSphere(cGroup, KenSphere.latLonToDir(lat, lon), alt, rand() * Math.PI * 2);
      cloudPivot.add(cGroup);
    }

    scene.add(cloudPivot);
    return {
      group: cloudPivot,
      update: function (dt) {
        cloudPivot.rotation.y += dt * 0.025;
        cloudPivot.rotation.z += dt * 0.008;
      }
    };
  }

  /**
   * 総武線（線路・枕木・駅ホーム2か所・踏切4か所・走る4両編成×2）を構築
   */
  function buildSobuLine(scene) {
    const railGroup = new THREE.Group();
    const railCircle = KenSphere.WorldRegistry.railCircle;

    // 1. バラスト（砂利道床）
    const ballastProfile = [
      { x: -1.7, y: 0.0 },
      { x: -1.35, y: 0.16 },
      { x: 1.35, y: 0.16 },
      { x: 1.7, y: 0.0 }
    ];
    const ballastGeo = buildGreatCircleProfileGeometry(railCircle, ballastProfile, 160, 1, false);
    const ballastMat = new THREE.MeshStandardMaterial({ color: 0xd0d4dc, roughness: 0.95 });
    const ballastMesh = new THREE.Mesh(ballastGeo, ballastMat);
    ballastMesh.receiveShadow = true;
    railGroup.add(ballastMesh);

    // 2. 2本の金属レール
    const railMat = new THREE.MeshStandardMaterial({
      color: 0x9aa5b1,
      metalness: 0.65,
      roughness: 0.35
    });
    [-0.64, 0.64].forEach((offset) => {
      const rProf = [
        { x: offset - 0.07, y: 0.16 },
        { x: offset - 0.07, y: 0.29 },
        { x: offset + 0.07, y: 0.29 },
        { x: offset + 0.07, y: 0.16 }
      ];
      const rGeo = buildGreatCircleProfileGeometry(railCircle, rProf, 160, 1, false);
      railGroup.add(new THREE.Mesh(rGeo, railMat));
    });

    // 3. 枕木（InstancedMesh で軽量描画）
    const sleeperCount = 240;
    const sleeperGeo = new THREE.BoxGeometry(2.15, 0.1, 0.28);
    const sleeperMat = new THREE.MeshStandardMaterial({ color: 0x8d6e63, roughness: 0.9 });
    const sleeperInst = new THREE.InstancedMesh(sleeperGeo, sleeperMat, sleeperCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < sleeperCount; i++) {
      const theta = (i / sleeperCount) * Math.PI * 2;
      railCircle.placeAtAngle(dummy, theta, 0.17, 0);
      dummy.updateMatrix();
      sleeperInst.setMatrixAt(i, dummy.matrix);
    }
    sleeperInst.instanceMatrix.needsUpdate = true;
    railGroup.add(sleeperInst);

    // 4. 架線柱（駅・高速交差を避けて20本配置）
    const poleMat = new THREE.MeshStandardMaterial({ color: 0xb0bec5, roughness: 0.6, metalness: 0.3 });
    const wireMat = new THREE.MeshStandardMaterial({ color: 0x546e7a, roughness: 0.7 });
    for (let i = 0; i < 24; i++) {
      const theta = ((i + 0.5) / 24) * Math.PI * 2;
      const deg = (THREE.MathUtils.radToDeg(theta) + 360) % 360;
      // 駅ホーム付近・高速交差付近(90, 270)はスキップ
      if (Math.abs(deg) < 12 || Math.abs(deg - 360) < 12 || Math.abs(deg - 180) < 12) continue;
      if (Math.abs(deg - 90) < 10 || Math.abs(deg - 270) < 10) continue;

      const gantry = new THREE.Group();
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 4.4, 8), poleMat);
      post.position.set(-1.95, 2.2, 0);
      gantry.add(post);

      const arm = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 0.12), poleMat);
      arm.position.set(-0.7, 4.15, 0);
      gantry.add(arm);

      const hanger = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.08), wireMat);
      hanger.position.set(0, 3.9, 0);
      gantry.add(hanger);

      railCircle.placeAtAngle(gantry, theta, 0, 0);
      railGroup.add(gantry);
    }

    // 5. 駅ホーム（2駅：けんちゃん駅・しょうがっこうまえ駅＋発車ベルスイッチ！）
    const stations = [
      { id: 'st-kenchan', name: 'けんちゃん駅', signTitle: 'けんちゃん', signSub: 'Kenchan', theta: 0, melodyId: 0 },
      { id: 'st-school', name: 'しょうがっこうまえ駅', signTitle: 'しょうがっこうまえ', signSub: 'Shogakkomae', theta: Math.PI, melodyId: 1 }
    ];

    stations.forEach((st) => {
      const stGroup = buildStationPlatform(st.signTitle, st.signSub);
      // 線路の北側（railCircle の normal = +Y なので lateralOffset = +3.35 が北側）
      const basis = railCircle.placeAtAngle(stGroup, st.theta, 0, 3.35);
      railGroup.add(stGroup);

      // ホームの床を歩けるパッドとして登録（幅3.6、長さ14、高さ0.75）
      const stDir = stGroup.position.clone().normalize();
      KenSphere.WorldRegistry.addWalkablePad(stDir, basis.xAxis, basis.fwd, 1.85, 7.2, 0.75);
      // 駅の後ろ側の占有予約＆ランドマーク登録
      KenSphere.WorldRegistry.reserveSpot(stDir, 8.2);
      KenSphere.WorldRegistry.addLandmark(st.id, st.name, '🚉', stDir, 15);
      // 駅ホーム南寄りで「総武線 ピタッとていしゃチャレンジ」ミニゲーム
      const mgDir = stGroup.position.clone().addScaledVector(basis.fwd, -3.2).normalize();
      KenSphere.WorldRegistry.addInteractable({
        id: 'mg-train-' + st.id,
        type: 'minigame',
        gameId: 'train',
        label: st.name,
        buttonText: '🚃 総武線 ピタッとていしゃチャレンジ！',
        theme: 'train',
        dir: mgDir,
        radius: 4.5
      });
      // 駅ホーム北寄り（発車ベル柱前）で「🔔 発車ベルを鳴らす！」ギミック
      const bellDir = stGroup.position.clone().addScaledVector(basis.fwd, 3.5).normalize();
      KenSphere.WorldRegistry.addInteractable({
        id: 'bell-' + st.id,
        type: 'station-bell',
        stationId: st.id,
        stationName: st.name,
        melodyId: st.melodyId,
        theta: st.theta,
        label: st.name + ' 発車ベル',
        buttonText: '🔔 ' + st.name + ' 発車ベルを鳴らす！',
        theme: 'train',
        dir: bellDir,
        radius: 4.8
      });
    });

    // 6. 踏切（4か所：電車接近で遮断機＆警報灯が作動！）
    const crossingAngles = [45, 135, 225, 315].map((d) => THREE.MathUtils.degToRad(d));
    const crossings = crossingAngles.map((theta) => {
      const cObj = buildRailCrossing();
      railCircle.placeAtAngle(cObj.group, theta, 0, 0);
      railGroup.add(cObj.group);
      return {
        theta: theta,
        dir: railCircle.pointAt(theta),
        bars: cObj.bars,
        lampsA: cObj.lampsA,
        lampsB: cObj.lampsB,
        currentAngle: 0
      };
    });

    // 7. 走る総武線（1編成目：黄色い各駅停車 ／ 2編成目：青×クリームの総武快速線！速さは同じ）
    const trains = [
      buildSobuTrain(0, 0.25, 'yellow'),         // 1編成目：黄色い総武線（各駅停車）
      buildSobuTrain(1, Math.PI + 0.25, 'rapid') // 2編成目：青×クリームの総武快速線！
    ];
    trains.forEach((tr) => {
      tr.cars.forEach((car) => railGroup.add(car));
    });

    scene.add(railGroup);

    const carSpacingAngle = 5.45 / R; // 1両の長さ5.0 + 連結隙間0.45

    /** 角度差（-π〜+π） */
    function angleDiff(a, b) {
      let d = (a - b) % (Math.PI * 2);
      if (d > Math.PI) d -= Math.PI * 2;
      if (d < -Math.PI) d += Math.PI * 2;
      return d;
    }

    /** 毎フレーム更新：電車の走行・駅停車・踏切アニメーション */
    function update(dt, elapsed, playerDir) {
      const maxAngSpeed = 10.6 / R; // 約10.6 m/s（1周約34秒）

      trains.forEach((tr) => {
        // 駅停車チェック（theta = 0 と π で停止）
        if (tr.stopTimer > 0) {
          tr.stopTimer -= dt;
          tr.speed = THREE.MathUtils.lerp(tr.speed, 0, Math.min(1, dt * 8));
          if (tr.stopTimer <= 0) {
            tr.cooldown = 3.0; // 再発車後しばらく同じ駅に引っかからないように
          }
        } else {
          if (tr.cooldown > 0) tr.cooldown -= dt;
          // 駅に接近中かチェック（先頭から少し後ろの中心を駅中央に合わせる）
          let nearStation = null;
          if (tr.cooldown <= 0) {
            for (let s = 0; s < stations.length; s++) {
              const stTheta = stations[s].theta;
              const trainCenter = tr.theta - carSpacingAngle * 1.5;
              const d = Math.abs(angleDiff(trainCenter, stTheta));
              if (d < 0.032) {
                nearStation = stations[s];
                break;
              }
            }
          }
          if (nearStation) {
            tr.stopTimer = 3.6;
            tr.speed = 0;
            tr.lastStationName = nearStation.name;
            tr.justStoppedAt = nearStation.name;
          } else {
            tr.justStoppedAt = null;
            // 駅に近づくときは少し減速してリアルに
            let targetSpeed = maxAngSpeed;
            if (tr.cooldown <= 0) {
              for (let s = 0; s < stations.length; s++) {
                const trainCenter = tr.theta - carSpacingAngle * 1.5;
                const d = angleDiff(stations[s].theta, trainCenter);
                if (d > 0 && d < 0.22) {
                  targetSpeed = Math.max(maxAngSpeed * 0.35, maxAngSpeed * (d / 0.22));
                }
              }
            }
            tr.speed = THREE.MathUtils.lerp(tr.speed, targetSpeed, Math.min(1, dt * 3.5));
          }
        }

        tr.theta = (tr.theta + tr.speed * dt) % (Math.PI * 2);

        // 4両をそれぞれ球面カーブに沿って配置
        tr.cars.forEach((car, idx) => {
          const carTheta = tr.theta - idx * carSpacingAngle;
          railCircle.placeAtAngle(car, carTheta, 1.46, 0);
        });
      });

      // 踏切の遮断機＆警報灯更新
      crossings.forEach((cr) => {
        let trainNear = false;
        for (let t = 0; t < trains.length; t++) {
          const headD = Math.abs(angleDiff(trains[t].theta, cr.theta));
          const tailD = Math.abs(angleDiff(trains[t].theta - carSpacingAngle * 3, cr.theta));
          if (headD < 0.34 || tailD < 0.34) {
            trainNear = true;
            break;
          }
        }
        const targetBar = trainNear ? 0 : Math.PI * 0.44; // 0で水平遮断、上げる時は約80度
        cr.currentAngle = THREE.MathUtils.lerp(cr.currentAngle, targetBar, Math.min(1, dt * 5));
        // bars[0](南側): +Zへ伸びるので -rotation.x で上へ上がる
        // bars[1](北側): -Zへ伸びるので +rotation.x で上へ上がる
        cr.bars[0].rotation.x = -cr.currentAngle;
        cr.bars[1].rotation.x = cr.currentAngle;

        const blink = trainNear && Math.floor(elapsed * 4.5) % 2 === 0;
        const blinkB = trainNear && !blink;
        cr.lampsA.forEach((m) => {
          m.material.emissiveIntensity = blink ? 1.8 : 0.05;
        });
        cr.lampsB.forEach((m) => {
          m.material.emissiveIntensity = blinkB ? 1.8 : 0.05;
        });

        // プレイヤーが踏切の近くにいて鳴動中なら控えめにカンカン音を鳴らす
        if (trainNear && playerDir) {
          const dist = KenSphere.arcDistance(playerDir, cr.dir);
          if (dist < 14) {
            KenAudio.playCrossingBell(1 - dist / 14);
          }
        }
      });
    }

    /** プレイヤーに最も近い総武線編成とその距離を返す */
    function findNearestTrain(playerDir) {
      let bestTrain = null;
      let bestDist = Infinity;
      trains.forEach((tr) => {
        for (let i = 0; i < tr.cars.length; i++) {
          const carDir = tr.cars[i].position.clone().normalize();
          const d = KenSphere.arcDistance(playerDir, carDir);
          if (d < bestDist) {
            bestDist = d;
            bestTrain = tr;
          }
        }
      });
      return { train: bestTrain, distance: bestDist };
    }

    /** 駅の発車ベルが押された時、停車中の電車を即座に発車させる */
    function ringStationBell(stationTheta) {
      let departedTrain = null;
      trains.forEach((tr) => {
        const trainCenter = tr.theta - carSpacingAngle * 1.5;
        if (tr.stopTimer > 0 && Math.abs(angleDiff(trainCenter, stationTheta)) < 0.14) {
          tr.stopTimer = 0.35; // メロディ直後にドア閉→発車！
          departedTrain = tr;
        }
      });
      return departedTrain;
    }

    /** 電車クラクション時のヘッドライト瞬間パッシング演出 */
    function flashTrainHeadlights(train) {
      if (!train || !train.headlightMats) return;
      train.headlightMats.forEach((m) => { m.emissiveIntensity = 3.2; });
      setTimeout(() => {
        train.headlightMats.forEach((m) => { m.emissiveIntensity = 1.0; });
      }, 360);
    }

    return {
      group: railGroup,
      trains,
      stations,
      update,
      findNearestTrain,
      ringStationBell,
      flashTrainHeadlights,
      railCircle
    };
  }

  /** 駅ホーム（屋根・駅名標・ベンチ・スロープ付き）の3Dモデル */
  function buildStationPlatform(titleText, subText) {
    const g = new THREE.Group();

    // ホーム土台（幅3.6 × 高さ0.75 × 長さ14）
    const baseMat = new THREE.MeshStandardMaterial({ color: 0xedf2f7, roughness: 0.85 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.75, 14), baseMat);
    base.position.y = 0.375;
    base.castShadow = true;
    base.receiveShadow = true;
    g.add(base);

    // 黄色い点字ブロックライン（線路側 = -X 端）
    const lineMat = new THREE.MeshStandardMaterial({ color: 0xffd43b, roughness: 0.7 });
    const line = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 13.4), lineMat);
    line.position.set(-1.35, 0.76, 0);
    g.add(line);

    // 昇降スロープ（前後両端にゆるやかな階段スロープ）
    const rampGeo = new THREE.BoxGeometry(2.6, 0.75, 2.4);
    [-1, 1].forEach((s) => {
      const ramp = new THREE.Mesh(rampGeo, baseMat);
      ramp.position.set(0.2, 0.22, s * 7.8);
      ramp.rotation.x = s * 0.28;
      ramp.receiveShadow = true;
      g.add(ramp);
    });

    // 屋根を支えるポップな水色柱（3本）
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x4dabf7, roughness: 0.5 });
    [-4.5, 0, 4.5].forEach((z) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.0, 10), pillarMat);
      p.position.set(0.75, 2.25, z);
      p.castShadow = true;
      g.add(p);
    });

    // 駅屋根
    const roofMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 });
    const roof = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.22, 11.4), roofMat);
    roof.position.set(0.25, 3.8, 0);
    roof.castShadow = true;
    g.add(roof);

    // 屋根の総武線イエローライン装飾
    const trim = new THREE.Mesh(new THREE.BoxGeometry(3.46, 0.14, 11.46), lineMat);
    trim.position.set(0.25, 3.66, 0);
    g.add(trim);

    // 駅名標（JR風＋ポップアレンジ）
    const signTex = KenTextures.createSignTexture({
      width: 512,
      height: 160,
      bg: '#ffffff',
      border: '#37b24d',
      centerBand: '#fff9db',
      fg: '#2b2d42',
      text: titleText,
      subText: subText,
      fontSize: 44,
      subFontSize: 22
    });
    const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.45 });
    KenSphere.WorldRegistry.registerNightEmissive(signMat, 0xffffff, 0.65);

    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.95, 3.4), [
      signMat, signMat,
      new THREE.MeshStandardMaterial({ color: 0x37b24d }),
      new THREE.MeshStandardMaterial({ color: 0x37b24d }),
      new THREE.MeshStandardMaterial({ color: 0x37b24d }),
      new THREE.MeshStandardMaterial({ color: 0x37b24d })
    ]);
    signBoard.position.set(0.75, 2.95, 0);
    g.add(signBoard);

    // ベンチ2脚
    const benchMat = new THREE.MeshStandardMaterial({ color: 0xff8787, roughness: 0.6 });
    [-2.5, 2.5].forEach((z) => {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.1, 1.8), benchMat);
      seat.position.set(1.15, 1.15, z);
      g.add(seat);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 1.5), pillarMat);
      leg.position.set(1.15, 0.95, z);
      g.add(leg);
    });

    // ホーム照明（夜に光る白い蛍光灯バー）
    const lampMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
    KenSphere.WorldRegistry.registerNightEmissive(lampMat, 0xfff9db, 1.4);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.08, 8.0), lampMat);
    lamp.position.set(0.1, 3.64, 0);
    g.add(lamp);

    // 発車ベルスイッチ柱（ホーム北寄り z = +3.5 付近にJR駅風の黄色い押しボタン柱！）
    const bellPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.09, 1.65, 8),
      new THREE.MeshStandardMaterial({ color: 0x495057 })
    );
    bellPole.position.set(0.6, 1.55, 3.5);
    const bellBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.44, 0.24),
      new THREE.MeshStandardMaterial({ color: 0xffd43b, roughness: 0.4 })
    );
    bellBox.position.set(0.6, 2.15, 3.5);
    const bellBtn = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 0.08, 10),
      new THREE.MeshStandardMaterial({ color: 0x20c997, emissive: 0x20c997, emissiveIntensity: 0.7 })
    );
    bellBtn.rotation.z = Math.PI / 2;
    bellBtn.position.set(0.42, 2.18, 3.5);
    g.add(bellPole, bellBox, bellBtn);

    return g;
  }

  /**
   * 踏切（線路と直角に交わる横断板＋線路と平行に降りて道路を遮断する遮断機＋道路側向きの警報灯）
   * ローカル座標：Z軸 = 線路方向、X軸 = 横断道路方向
   */
  function buildRailCrossing() {
    const group = new THREE.Group();
    const bars = [];
    const lampsA = [];
    const lampsB = [];

    const postMat = new THREE.MeshStandardMaterial({ color: 0xffd43b, roughness: 0.5 });
    const blackMat = new THREE.MeshStandardMaterial({ color: 0x2b2d42, roughness: 0.6 });
    const deckMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.88 });
    const stripeGreenMat = new THREE.MeshStandardMaterial({ color: 0x20c997, roughness: 0.75 });
    const stripeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8f9fa, roughness: 0.75 });

    // 線路を直角（X方向）にまたぐ踏切の横断舗装板（レール高さを滑らかに覆う）
    const deck = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.14, 2.8), deckMat);
    deck.position.set(0, 0.18, 0);
    deck.receiveShadow = true;
    group.add(deck);

    // 歩行者用グリーン帯＆白線（横断方向がひと目で分かる！）
    [-1.15, 1.15].forEach((zOff) => {
      const gBand = new THREE.Mesh(new THREE.BoxGeometry(5.04, 0.02, 0.36), stripeGreenMat);
      gBand.position.set(0, 0.255, zOff);
      group.add(gBand);
    });
    [-2.05, 2.05].forEach((xOff) => {
      const stopLine = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.02, 2.6), stripeWhiteMat);
      stopLine.position.set(xOff, 0.255, 0);
      group.add(stopLine);
    });

    // 線路の左右（X = -2.3 と +2.3）に踏切機を向かい合わせに配置
    // side = -1: x = -2.3, z = -1.55（棒が +Z 方向へ伸びて道路を塞ぐ）
    // side = +1: x = +2.3, z = +1.55（棒が -Z 方向へ伸びて道路を塞ぐ）
    [-1, 1].forEach((side) => {
      const baseX = side * 2.3;
      const baseZ = side * 1.55;

      // 柱本体（黄色×黒のトラ柄アクセント）
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.25, 8), postMat);
      post.position.set(baseX, 1.62, baseZ);
      post.castShadow = true;
      group.add(post);

      for (let b = 0; b < 4; b++) {
        const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.22, 8), blackMat);
        ring.position.set(baseX, 0.45 + b * 0.65, baseZ);
        group.add(ring);
      }

      // バッテン標識＆警報灯ユニット（道路側から真正面に見えるよう Y軸90度回転して X向きに配置！）
      const headUnit = new THREE.Group();
      headUnit.position.set(baseX, 0, baseZ);
      headUnit.rotation.y = side * (Math.PI / 2);

      // バッテン標識（道路から正面に見える）
      const cross1 = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.16, 0.08), postMat);
      cross1.position.set(0, 2.95, 0.14);
      cross1.rotation.z = 0.6;
      headUnit.add(cross1);
      const cross2 = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.16, 0.08), blackMat);
      cross2.position.set(0, 2.95, 0.18);
      cross2.rotation.z = -0.6;
      headUnit.add(cross2);

      // 赤色警報灯2つ（横並びで道路に向かって点滅、背面からも見える球体）
      const lampMatA = new THREE.MeshStandardMaterial({
        color: 0xff5252,
        emissive: 0xff1744,
        emissiveIntensity: 0.05
      });
      const lampMatB = new THREE.MeshStandardMaterial({
        color: 0xff5252,
        emissive: 0xff1744,
        emissiveIntensity: 0.05
      });
      const lampBar = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.12, 0.1), blackMat);
      lampBar.position.set(0, 2.35, 0.1);
      headUnit.add(lampBar);

      const lA = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), lampMatA);
      lA.position.set(-0.24, 2.35, 0.14);
      const lB = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), lampMatB);
      lB.position.set(0.24, 2.35, 0.14);
      headUnit.add(lA, lB);
      lampsA.push(lA);
      lampsB.push(lB);

      group.add(headUnit);

      // 遮断機ボックス（黄色い根元ユニット）
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.32), postMat);
      box.position.set(baseX, 1.08, baseZ);
      group.add(box);

      // 遮断棒ピボット（線路と平行 = Z軸方向に伸びて、横断道路を塞ぐ！）
      const pivot = new THREE.Group();
      pivot.position.set(baseX, 1.12, baseZ);
      const barLen = 2.95;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, barLen), postMat);
      bar.position.z = -side * (barLen * 0.5);
      pivot.add(bar);
      // 黒いトラ柄ストライプ飾り
      for (let k = 0; k < 5; k++) {
        const st = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.125, 0.24), blackMat);
        st.position.z = -side * (0.35 + k * 0.56);
        pivot.add(st);
      }
      group.add(pivot);
      bars.push(pivot);
    });

    return { group, bars, lampsA, lampsB };
  }

  /** 総武線4両編成の3Dモデル生成（variant: 'yellow' = 黄色各停 / 'rapid' = 青×クリーム総武快速） */
  function buildSobuTrain(id, initialTheta, variant) {
    const isRapid = variant === 'rapid';
    const sideTex = isRapid ? KenTextures.createSobuRapidSideTexture() : KenTextures.createSobuSideTexture();
    const frontTex = isRapid ? KenTextures.createSobuRapidFrontTexture() : KenTextures.createSobuFrontTexture();

    const sideMat = new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.4, metalness: 0.25 });
    const frontMat = new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.4, metalness: 0.2 });
    const endMat = new THREE.MeshStandardMaterial({ color: 0xced4da, roughness: 0.6 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0xf1f3f5, roughness: 0.5 });
    const underMat = new THREE.MeshStandardMaterial({ color: 0x495057, roughness: 0.85 });
    const acMat = new THREE.MeshStandardMaterial({ color: 0xdee2e6, roughness: 0.6 });
    const pantMat = new THREE.MeshStandardMaterial({ color: 0x6c757d, metalness: 0.5, roughness: 0.4 });

    // 夜間に車内が暖かく光るように少し発光させる
    KenSphere.WorldRegistry.registerNightEmissive(sideMat, isRapid ? 0xd0ebff : 0xfff3bf, 0.42);
    KenSphere.WorldRegistry.registerNightEmissive(frontMat, isRapid ? 0xa5d8ff : 0xffec99, 0.5);

    const cars = [];
    const headlightMats = [];
    for (let i = 0; i < 4; i++) {
      const car = new THREE.Group();
      const isHead = i === 0;
      const isTail = i === 3;

      // BoxGeometry の面順: +X, -X, +Y, -Y, +Z(進行方向前), -Z(後)
      const mats = [
        sideMat,
        sideMat,
        roofMat,
        underMat,
        isHead ? frontMat : endMat,
        isTail ? frontMat : endMat
      ];
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.15, 2.25, 5.0), mats);
      body.castShadow = true;
      body.receiveShadow = true;
      car.add(body);

      // 床下台車・車輪風ブロック
      const bogie1 = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.42, 1.3), underMat);
      bogie1.position.set(0, -1.16, 1.5);
      const bogie2 = bogie1.clone();
      bogie2.position.z = -1.5;
      car.add(bogie1, bogie2);

      // 屋上クーラーユニット
      const ac = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.28, 2.2), acMat);
      ac.position.set(0, 1.24, 0);
      car.add(ac);

      // 中間車（2両目）にパンタグラフ
      if (i === 1) {
        const pBase = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.1, 0.7), pantMat);
        pBase.position.set(0, 1.2, 1.5);
        const pArm1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.65, 0.08), pantMat);
        pArm1.position.set(0, 1.48, 1.35);
        pArm1.rotation.x = 0.45;
        const pTop = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.07, 0.14), pantMat);
        pTop.position.set(0, 1.78, 1.5);
        car.add(pBase, pArm1, pTop);
      }

      // 先頭車にヘッドライトの光玉、最後尾に赤いテールライト
      if (isHead) {
        const hlMat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          emissive: 0xfff3bf,
          emissiveIntensity: 1.0
        });
        headlightMats.push(hlMat);
        [-0.6, 0.6].forEach((hx) => {
          const hl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), hlMat);
          hl.position.set(hx, -0.45, 2.52);
          car.add(hl);
        });
      }
      if (isTail) {
        const tlMat = new THREE.MeshStandardMaterial({
          color: 0xff5252,
          emissive: 0xff1744,
          emissiveIntensity: 1.2
        });
        [-0.6, 0.6].forEach((tx) => {
          const tl = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), tlMat);
          tl.position.set(tx, -0.45, -2.52);
          car.add(tl);
        });
      }

      cars.push(car);
    }

    return {
      id: id,
      variant: isRapid ? 'rapid' : 'yellow',
      name: isRapid ? '総武快速線（青×クリーム）' : '総武線（きいろ）',
      cars: cars,
      headlightMats: headlightMats,
      theta: initialTheta,
      speed: 10.6 / R,
      stopTimer: 0,
      cooldown: 0,
      lastStationName: '',
      justStoppedAt: null
    };
  }

  /**
   * 防音ガラスで囲まれた高架高速道路＋走るポップな車たちを構築
   */
  function buildSoundproofHighway(scene) {
    const hwyGroup = new THREE.Group();
    const hwyCircle = KenSphere.WorldRegistry.highwayCircle;
    const railCircle = KenSphere.WorldRegistry.railCircle;

    // 1. 高架コンクリート橋桁（路面下）
    const girderProfile = [
      { x: -3.5, y: HWY_ALT - 0.1 },
      { x: -3.5, y: HWY_ALT - 0.72 },
      { x: -2.4, y: HWY_ALT - 1.15 },
      { x: 2.4, y: HWY_ALT - 1.15 },
      { x: 3.5, y: HWY_ALT - 0.72 },
      { x: 3.5, y: HWY_ALT - 0.1 }
    ];
    const girderGeo = buildGreatCircleProfileGeometry(hwyCircle, girderProfile, 144, 1, false);
    const girderMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.78, side: THREE.DoubleSide });
    const girderMesh = new THREE.Mesh(girderGeo, girderMat);
    girderMesh.castShadow = true;
    girderMesh.receiveShadow = true;
    hwyGroup.add(girderMesh);

    // 2. アスファルト路面（2車線＋中央線）
    const roadProfile = [
      { x: -3.35, y: HWY_ALT, u: 0 },
      { x: 3.35, y: HWY_ALT, u: 1 }
    ];
    const roadGeo = buildGreatCircleProfileGeometry(hwyCircle, roadProfile, 144, 1, false);
    const roadTex = KenTextures.createHighwayRoadTexture();
    const roadMat = new THREE.MeshStandardMaterial({
      map: roadTex,
      roughness: 0.85,
      side: THREE.DoubleSide
    });
    const roadMesh = new THREE.Mesh(roadGeo, roadMat);
    roadMesh.receiveShadow = true;
    hwyGroup.add(roadMesh);

    // 3. 両サイドの下部ガード壁（パステルライトグレー＋ミント帯）
    const guardMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65, side: THREE.DoubleSide });
    [-1, 1].forEach((side) => {
      const gProf = [
        { x: side * 3.55, y: HWY_ALT - 0.15 },
        { x: side * 3.55, y: HWY_ALT + 0.85 },
        { x: side * 3.25, y: HWY_ALT + 0.85 },
        { x: side * 3.25, y: HWY_ALT - 0.05 }
      ];
      // 面法線が外向きになるように右側と左側で順序を調整
      if (side < 0) gProf.reverse();
      const gGeo = buildGreatCircleProfileGeometry(hwyCircle, gProf, 144, 1, true);
      hwyGroup.add(new THREE.Mesh(gGeo, guardMat));
    });

    // 4. 象徴的な「防音ガラス壁（左右＋上部内向きカーブフード）」！
    const glassTex = KenTextures.createSoundproofGlassTexture();
    const glassMat = new THREE.MeshStandardMaterial({
      map: glassTex,
      color: 0xd0f4ff,
      transparent: true,
      opacity: 0.72,
      roughness: 0.15,
      metalness: 0.25,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    [-1, 1].forEach((side) => {
      // 下から真っすぐ上がり、上部で道路内側へ丸くカーブする防音ガラスフード断面
      const glassProf = [
        { x: side * 3.4, y: HWY_ALT + 0.82, u: 0.0 },
        { x: side * 3.45, y: HWY_ALT + 2.25, u: 0.45 },
        { x: side * 3.1, y: HWY_ALT + 3.25, u: 0.75 },
        { x: side * 2.25, y: HWY_ALT + 3.78, u: 1.0 }
      ];
      if (side < 0) glassProf.reverse();
      const glassGeo = buildGreatCircleProfileGeometry(hwyCircle, glassProf, 144, 1, false);
      const glassMesh = new THREE.Mesh(glassGeo, glassMat);
      hwyGroup.add(glassMesh);
    });

    // 5. 防音ガラスを支える白いアルミアーチフレーム（60か所）＆夜間街灯（20か所）
    const ribMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4, metalness: 0.3 });
    const hwyLampMat = new THREE.MeshStandardMaterial({ color: 0xffe8cc, roughness: 0.3 });
    KenSphere.WorldRegistry.registerNightEmissive(hwyLampMat, 0xffd43b, 1.7);

    const ribCount = 60;
    for (let i = 0; i < ribCount; i++) {
      const theta = (i / ribCount) * Math.PI * 2;
      const frame = new THREE.Group();

      [-1, 1].forEach((side) => {
        // 垂直フレーム
        const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.55, 0.16), ribMat);
        vBar.position.set(side * 3.44, HWY_ALT + 1.55, 0);
        frame.add(vBar);
        // 上部カーブフレーム
        const cBar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.5, 0.16), ribMat);
        cBar.position.set(side * 2.95, HWY_ALT + 3.0, 0);
        cBar.rotation.z = side * 0.62;
        frame.add(cBar);
      });

      // 3本ごとに高速道路の街灯を設置
      if (i % 3 === 0) {
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 0.24), hwyLampMat);
        lamp.position.set(0, HWY_ALT + 3.65, 0);
        frame.add(lamp);
        // 中央をつなぐ細い天井バー
        const topTie = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.1, 0.12), ribMat);
        topTie.position.set(0, HWY_ALT + 3.74, 0);
        frame.add(topTie);
      }

      hwyCircle.placeAtAngle(frame, theta, 0, 0);
      hwyGroup.add(frame);
    }

    // 6. 高架橋脚（T字コンクリートピラー：総武線とぶつかる箇所は自動スキップ！）
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0xdbe4ee, roughness: 0.8 });
    const pillarCount = 34;
    for (let i = 0; i < pillarCount; i++) {
      const theta = (i / pillarCount) * Math.PI * 2;
      const dir = hwyCircle.pointAt(theta);
      // 線路（赤道）に近い場所は橋脚を置かずにロングスパン跨線橋にする！
      if (railCircle.distanceFromDir(dir) < 5.8) continue;

      const pillar = new THREE.Group();
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.78, HWY_ALT - 0.8, 10), pillarMat);
      shaft.position.y = (HWY_ALT - 0.8) * 0.5 - 0.2;
      shaft.castShadow = true;
      shaft.receiveShadow = true;
      pillar.add(shaft);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.65, 1.4), pillarMat);
      cap.position.y = HWY_ALT - 1.1;
      pillar.add(cap);

      hwyCircle.placeAtAngle(pillar, theta, 0, 0);
      hwyGroup.add(pillar);

      // 橋脚の足元をコライダーに登録
      KenSphere.WorldRegistry.addCircleCollider(dir, 0.9, HWY_ALT, 'highway-pillar');
    }

    // 高架高速道路の本線を歩いて通行できるようデッキ登録！
    KenSphere.WorldRegistry.setHighwayDeck(HWY_ALT + 0.08, 3.55);

    // 7. 高速道路IC（インターチェンジ×2か所：歩いて登れるランプスロープ＋ETC料金所＋マイカー発進所！）
    const icConfigs = [
      { id: 'ic-south', name: 'けんとみなみIC', theta: 2.68, side: 1 },
      { id: 'ic-north', name: 'けんときたIC', theta: -0.58, side: 1 }
    ];
    const interchanges = [];
    icConfigs.forEach((cfg) => {
      const icObj = buildHighwayIC(cfg.name);
      const basis = hwyCircle.placeAtAngle(icObj.group, cfg.theta, 0, 0, R);
      hwyGroup.add(icObj.group);

      // 徒歩で地上(x=10.8, z=2.4)から高架本線(x=3.0, z=-5.5)へ登れるスロープを登録！
      const originDir = hwyCircle.pointAt(cfg.theta);
      KenSphere.WorldRegistry.addWalkableRamp({
        originDir: originDir,
        xAxis: basis.xAxis,
        fwd: basis.fwd,
        startX: 10.8,
        startZ: 2.6,
        endX: 2.9,
        endZ: -5.6,
        startH: 0.05,
        endH: HWY_ALT + 0.1,
        halfWidth: 2.15
      });

      // IC地上料金所（ローカル +X = 11.2, +Z = 3.2 付近）の球面方向を求める
      const basePos = originDir.clone().multiplyScalar(R);
      const entryDir = basePos.clone()
        .addScaledVector(basis.xAxis, 11.2)
        .addScaledVector(basis.fwd, 3.2)
        .normalize();

      KenSphere.WorldRegistry.reserveSpot(entryDir, 8.2);
      KenSphere.WorldRegistry.addLandmark(cfg.id, cfg.name, '🛣️', entryDir, 14);
      KenSphere.WorldRegistry.addInteractable({
        id: 'act-' + cfg.id,
        type: 'highway-ic',
        icId: cfg.id,
        theta: cfg.theta,
        label: cfg.name,
        buttonText: '🚗 ' + cfg.name + '（車で走る／ミニゲーム）',
        theme: 'highway',
        dir: entryDir,
        radius: 7.4
      });

      interchanges.push({
        id: cfg.id,
        name: cfg.name,
        theta: cfg.theta,
        entryDir: entryDir,
        forward: basis.fwd.clone(),
        gateBar: icObj.gateBar,
        ring: icObj.ring,
        gem: icObj.gem
      });
    });

    // 8. 高速道路を走るポップな車たち（上り7台＋下り7台＝14台）
    const carPalette = [0xff6b6b, 0x4dabf7, 0xffd43b, 0x38d9a9, 0xf783ac, 0xff922b, 0x9775fa, 0xffffff];
    const vehicles = [];
    for (let i = 0; i < 14; i++) {
      const lane = i < 7 ? 1 : -1; // +1: 外回り、-1: 内回り
      const isTruck = i % 5 === 0;
      const color = isTruck ? 0xffffff : carPalette[i % carPalette.length];
      const mesh = buildPopVehicle(color, isTruck, lane === -1);
      const baseTheta = ((i % 7) / 7) * Math.PI * 2 + (lane < 0 ? 0.25 : 0);
      const speed = (14 + (i % 3) * 2.8) / (R + HWY_ALT);

      hwyGroup.add(mesh);
      vehicles.push({
        mesh,
        lane,
        theta: baseTheta,
        speed: speed * lane,
        lateralOffset: lane * 1.55
      });
    }

    scene.add(hwyGroup);

    function update(dt, elapsed, playerDir) {
      vehicles.forEach((v) => {
        v.theta = (v.theta + v.speed * dt + Math.PI * 2) % (Math.PI * 2);
        hwyCircle.placeAtAngle(v.mesh, v.theta, HWY_ALT + 0.08, v.lateralOffset, R);
      });
      // ICのETCゲートバー開閉＆光るリング回転
      interchanges.forEach((ic) => {
        const near = playerDir ? KenSphere.arcDistance(playerDir, ic.entryDir) < 10 : false;
        const targetRot = near ? Math.PI * 0.44 : 0;
        ic.gateBar.rotation.z = THREE.MathUtils.lerp(ic.gateBar.rotation.z, targetRot, Math.min(1, dt * 6));
        if (ic.ring) ic.ring.rotation.z = (elapsed || 0) * 1.5;
        if (ic.gem) {
          ic.gem.rotation.y = (elapsed || 0) * 2.2;
          ic.gem.position.y = 0.85 + Math.sin((elapsed || 0) * 3) * 0.16;
        }
      });
    }

    /** 現在地 theta に最も近い IC を返す */
    function findNearestIC(theta) {
      let best = interchanges[0];
      let bestD = Infinity;
      interchanges.forEach((ic) => {
        let d = Math.abs((theta - ic.theta) % (Math.PI * 2));
        if (d > Math.PI) d = Math.PI * 2 - d;
        if (d < bestD) {
          bestD = d;
          best = ic;
        }
      });
      return best;
    }

    return {
      group: hwyGroup,
      update,
      hwyCircle,
      vehicles,
      interchanges,
      findNearestIC
    };
  }

  /**
   * 高速道路IC（ランプスロープ＋ETC料金所＋高速緑看板＋展示スポーツカー）
   */
  function buildHighwayIC(icName) {
    const g = new THREE.Group();

    const roadMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 });
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.75 });
    const blueMat = new THREE.MeshStandardMaterial({ color: 0x228be6, roughness: 0.45 });
    const greenMat = new THREE.MeshStandardMaterial({ color: 0x2b8a3e, roughness: 0.45 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });

    // 高架本線(x=3.0, y=6.2, z=-5.6)から地上料金所(x=10.8, y=0.05, z=2.6)へ降りる徒歩もOKな滑らか接続ランプ！
    const steps = 14;
    const rampGreenMat = new THREE.MeshStandardMaterial({ color: 0x38d9a9, roughness: 0.7 });
    const rampYaw = Math.atan2(10.8 - 3.0, 2.6 - (-5.6));
    for (let i = 0; i < steps; i++) {
      const tm = (i + 0.5) / steps;
      const sx = THREE.MathUtils.lerp(3.0, 10.8, tm);
      const sz = THREE.MathUtils.lerp(-5.6, 2.6, tm);
      const drop = Math.sqrt(Math.max(1, R * R - (sx * sx + sz * sz))) - R;
      const sy = THREE.MathUtils.lerp(HWY_ALT - 0.08, 0.06, tm) + drop;

      const seg = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.36, 1.35), roadMat);
      seg.position.set(sx, sy, sz);
      seg.rotation.y = rampYaw;
      seg.rotation.x = 0.46;
      seg.castShadow = true;
      seg.receiveShadow = true;
      g.add(seg);

      // 徒歩で登れることがわかる緑色の歩道ライン（ランプの片側）
      const sideWalk = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.06, 1.35), rampGreenMat);
      sideWalk.position.set(sx + 0.95, sy + 0.18, sz - 0.85);
      sideWalk.rotation.y = rampYaw;
      sideWalk.rotation.x = 0.46;
      g.add(sideWalk);

      if (i === 3 || i === 7 || i === 11) {
        const h = Math.max(0.6, sy - drop);
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, h, 8), concreteMat);
        p.position.set(sx, drop + h * 0.5, sz);
        g.add(p);
      }
    }

    // 地上ETC料金所エリア（中心 x=11.0, z=3.2）
    const cx = 11.0;
    const cz = 3.2;
    const cDrop = Math.sqrt(Math.max(1, R * R - (cx * cx + cz * cz))) - R;

    const plaza = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.25, 6.2), roadMat);
    plaza.position.set(cx, cDrop + 0.05, cz);
    plaza.receiveShadow = true;
    g.add(plaza);

    // 料金所キャノピー（白い屋根＋ETCブルー帯）
    const roof = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.45, 2.8), whiteMat);
    roof.position.set(cx, cDrop + 3.7, cz - 0.3);
    roof.castShadow = true;
    g.add(roof);

    const etcBand = new THREE.Mesh(new THREE.BoxGeometry(5.7, 0.32, 2.9), blueMat);
    etcBand.position.set(cx, cDrop + 3.45, cz - 0.3);
    g.add(etcBand);

    // 料金所ブース柱（左右）
    [-2.2, 2.2].forEach((ox) => {
      const booth = new THREE.Mesh(new THREE.BoxGeometry(1.0, 3.4, 2.0), concreteMat);
      booth.position.set(cx + ox, cDrop + 1.7, cz - 0.3);
      booth.castShadow = true;
      g.add(booth);
    });

    // 緑の高速道路IC標識看板「🛣️ けんとIC / ETC専用」
    const signTex = KenTextures.createSignTexture({
      width: 512,
      height: 150,
      bg: '#2b8a3e',
      border: '#ffffff',
      fg: '#ffffff',
      text: '🛣️ ' + icName,
      subText: 'ETC マイカー高速ドライブ',
      subFg: '#fff3bf',
      fontSize: 40,
      subFontSize: 22
    });
    const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 });
    KenSphere.WorldRegistry.registerNightEmissive(signMat, 0xd8f5a2, 0.85);
    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.35, 0.22), [
      greenMat, greenMat, greenMat, greenMat, signMat, signMat
    ]);
    signBoard.position.set(cx, cDrop + 4.75, cz - 0.3);
    g.add(signBoard);

    // ETC開閉ゲートバー
    const gatePivot = new THREE.Group();
    gatePivot.position.set(cx - 1.55, cDrop + 1.05, cz - 0.2);
    const gBar = new THREE.Mesh(
      new THREE.BoxGeometry(2.9, 0.12, 0.12),
      new THREE.MeshStandardMaterial({ color: 0xffd43b })
    );
    gBar.position.x = 1.45;
    gatePivot.add(gBar);
    g.add(gatePivot);

    // IC横にピカピカの赤いスポーツカーを展示（ここで乗れるのが一目で分かる！）
    const demoCar = buildPlayerSportsCar();
    demoCar.group.position.set(cx + 3.6, cDrop + 0.08, cz + 0.8);
    demoCar.group.rotation.y = -0.5;
    g.add(demoCar.group);

    // 入口の光るリングマーカー
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x38d9a9,
      emissive: 0x20c997,
      emissiveIntensity: 0.9,
      transparent: true,
      opacity: 0.88
    });
    const ringHolder = new THREE.Group();
    ringHolder.position.set(cx, cDrop + 0.22, cz + 1.6);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.1, 8, 24), ringMat);
    ring.rotation.x = Math.PI / 2;
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), ringMat);
    gem.position.y = 0.85;
    ringHolder.add(ring, gem);
    g.add(ringHolder);

    return { group: g, gateBar: gatePivot, ring: ring, gem: gem };
  }

  /**
   * プレイヤーが運転できる真っ赤なポップ・オープンカー（ターボ炎付き！）
   */
  function buildPlayerSportsCar() {
    const g = new THREE.Group();

    const redMat = new THREE.MeshStandardMaterial({ color: 0xfa5252, roughness: 0.3, metalness: 0.25 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
    const seatMat = new THREE.MeshStandardMaterial({ color: 0x2b2d42, roughness: 0.8 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0xa5d8ff, transparent: true, opacity: 0.65, roughness: 0.15 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 });
    const wheelRimMat = new THREE.MeshStandardMaterial({ color: 0xffd43b, metalness: 0.4, roughness: 0.35 });

    // シャーシ本体
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.58, 3.2), redMat);
    chassis.position.set(0, 0.54, 0);
    chassis.castShadow = true;
    g.add(chassis);

    // 白いレーシングストライプ
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.6, 3.22), whiteMat);
    stripe.position.set(0, 0.55, 0);
    g.add(stripe);

    // オープンカーの座席＆背もたれ
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.45, 0.95), seatMat);
    seat.position.set(0, 0.78, -0.35);
    g.add(seat);

    // フロントガラス
    const wind = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.52, 0.08), glassMat);
    wind.position.set(0, 1.05, 0.42);
    wind.rotation.x = -0.45;
    g.add(wind);

    // リアウイング（スポイラー）
    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.12, 0.38), whiteMat);
    wing.position.set(0, 1.12, -1.42);
    g.add(wing);
    [-0.55, 0.55].forEach((wx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.32, 0.18), redMat);
      leg.position.set(wx, 0.94, -1.42);
      g.add(leg);
    });

    // タイヤ4本＋黄色ホイール
    [[-0.86, 0.95], [0.86, 0.95], [-0.86, -0.95], [0.86, -0.95]].forEach(([tx, tz]) => {
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 10), tireMat);
      tire.rotation.z = Math.PI / 2;
      tire.position.set(tx, 0.34, tz);
      g.add(tire);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.26, 8), wheelRimMat);
      rim.rotation.z = Math.PI / 2;
      rim.position.set(tx, 0.34, tz);
      g.add(rim);
    });

    // ヘッドライト＆テールライト
    const hlMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff9db, emissiveIntensity: 1.2 });
    const tlMat = new THREE.MeshStandardMaterial({ color: 0xff5252, emissive: 0xff1744, emissiveIntensity: 1.2 });
    [-0.52, 0.52].forEach((lx) => {
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), hlMat);
      hl.position.set(lx, 0.62, 1.58);
      g.add(hl);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.08), tlMat);
      tl.position.set(lx, 0.62, -1.61);
      g.add(tl);
    });

    // ターボ時の青いブースター炎（通常は非表示）
    const flameMat = new THREE.MeshBasicMaterial({ color: 0x4dabf7, transparent: true, opacity: 0.85 });
    const flames = [];
    [-0.35, 0.35].forEach((fx) => {
      const fl = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.95, 8), flameMat);
      fl.rotation.x = -Math.PI / 2;
      fl.position.set(fx, 0.44, -2.05);
      fl.visible = false;
      g.add(fl);
      flames.push(fl);
    });

    return { group: g, flames };
  }

  /** 高速道路を走るポップな車・トラックの3Dモデル */
  function buildPopVehicle(colorHex, isTruck, reverseDir) {
    const g = new THREE.Group();
    const inner = new THREE.Group();
    if (reverseDir) inner.rotation.y = Math.PI;
    g.add(inner);

    const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.45, metalness: 0.15 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.2, metalness: 0.4 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x2b2d42, roughness: 0.9 });
    const headMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfff9db,
      emissiveIntensity: 0.9
    });
    const tailMat = new THREE.MeshStandardMaterial({
      color: 0xff5252,
      emissive: 0xff1744,
      emissiveIntensity: 1.0
    });

    if (isTruck) {
      // かわいい配達トラック
      const cargo = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.55, 2.3), bodyMat);
      cargo.position.set(0, 1.05, -0.45);
      inner.add(cargo);
      // 荷台のポップなライン
      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(1.58, 0.28, 2.32),
        new THREE.MeshStandardMaterial({ color: 0x38d9a9 })
      );
      stripe.position.set(0, 1.05, -0.45);
      inner.add(stripe);

      const cab = new THREE.Mesh(
        new THREE.BoxGeometry(1.45, 1.25, 1.05),
        new THREE.MeshStandardMaterial({ color: 0x4dabf7, roughness: 0.45 })
      );
      cab.position.set(0, 0.9, 1.15);
      inner.add(cab);

      const wind = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.55, 0.08), glassMat);
      wind.position.set(0, 1.12, 1.67);
      inner.add(wind);
    } else {
      // ポップなコンパクトカー
      const lower = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.68, 2.75), bodyMat);
      lower.position.set(0, 0.56, 0);
      inner.add(lower);

      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.58, 1.45), bodyMat);
      cabin.position.set(0, 1.14, -0.1);
      inner.add(cabin);

      const wind = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.42, 1.12), glassMat);
      wind.position.set(0, 1.14, -0.05);
      inner.add(wind);
    }

    // タイヤ4本
    [[-0.72, 0.9], [0.72, 0.9], [-0.72, -0.9], [0.72, -0.9]].forEach(([tx, tz]) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.2, 8), tireMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(tx, 0.28, tz);
      inner.add(wheel);
    });

    // ヘッドライト＆テールライト
    const fz = isTruck ? 1.69 : 1.39;
    const bz = isTruck ? -1.61 : -1.39;
    [-0.45, 0.45].forEach((lx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.06), headMat);
      hl.position.set(lx, 0.55, fz);
      inner.add(hl);

      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.06), tailMat);
      tl.position.set(lx, 0.55, bz);
      inner.add(tl);
    });

    return g;
  }

  global.KenInfra = {
    HWY_ALT,
    createGroundPatch,
    buildPlanetBody,
    buildClouds,
    buildSobuLine,
    buildSoundproofHighway,
    buildPlayerSportsCar
  };
})(window);
