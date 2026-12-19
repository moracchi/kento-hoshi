/* =========================================================
   けんと星 - 球面座標・大円・配置・当たり判定ユーティリティ
   ========================================================= */

(function (global) {
  'use strict';

  /** 惑星の半径（円周約364m：歩いて約1〜1.5分で1周できるおもちゃ箱サイズ） */
  const PLANET_RADIUS = 58;

  /**
   * 緯度・経度（度）から球面上の単位方向ベクトルを求める
   * latDeg: -90（南極）〜 +90（北極）
   * lonDeg: 0〜360（0が +X方向 = けんちゃん駅）
   */
  function latLonToDir(latDeg, lonDeg) {
    const lat = THREE.MathUtils.degToRad(latDeg);
    const lon = THREE.MathUtils.degToRad(lonDeg);
    const cosLat = Math.cos(lat);
    return new THREE.Vector3(
      cosLat * Math.cos(lon),
      Math.sin(lat),
      cosLat * Math.sin(lon)
    ).normalize();
  }

  /**
   * 単位方向ベクトルから緯度・経度（度）を求める
   */
  function dirToLatLon(dir) {
    const d = dir.clone().normalize();
    const lat = THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(d.y, -1, 1)));
    let lon = THREE.MathUtils.radToDeg(Math.atan2(d.z, d.x));
    if (lon < 0) lon += 360;
    return { lat, lon };
  }

  /**
   * 球面上の任意の単位ベクトル up に対して、右手系の直交接平面基底 (right, up, forward) を生成する
   * ※ Three.js の makeBasis(X, Y, Z) は右手系 (X × Y = Z, det = +1) が必須
   * yawRad で接平面内の回転角を指定できる
   */
  function buildTangentBasis(up, yawRad) {
    const u = up.clone().normalize();
    // 北極・南極付近でも破綻しない基準軸を選ぶ
    const ref = Math.abs(u.y) < 0.95 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    const right = new THREE.Vector3().crossVectors(ref, u).normalize();
    // X = right, Y = u に対して Z = right × u とすることで X × Y = Z（det = +1）を保証する
    const forward = new THREE.Vector3().crossVectors(right, u).normalize();

    if (yawRad && Math.abs(yawRad) > 1e-6) {
      const q = new THREE.Quaternion().setFromAxisAngle(u, yawRad);
      right.applyQuaternion(q).normalize();
      forward.applyQuaternion(q).normalize();
    }
    return { right, up: u, forward };
  }

  /**
   * 3Dオブジェクトを球面上の指定方向・高度に垂直配置する
   * @param {THREE.Object3D} obj - 配置対象
   * @param {THREE.Vector3} dir - 球面上の単位ベクトル
   * @param {number} altitude - 地表からの高さオフセット（デフォルト 0）
   * @param {number} yawRad - 接平面上での回転角（ラジアン）
   * @param {number} radius - 球半径（省略時は PLANET_RADIUS）
   */
  function placeOnSphere(obj, dir, altitude, yawRad, radius) {
    const alt = altitude || 0;
    const r = radius || PLANET_RADIUS;
    const basis = buildTangentBasis(dir, yawRad || 0);
    const mat = new THREE.Matrix4().makeBasis(basis.right, basis.up, basis.forward);
    obj.position.copy(basis.up).multiplyScalar(r + alt);
    obj.quaternion.setFromRotationMatrix(mat);
    return basis;
  }

  /**
   * 大円（軌道）を表すオブジェクトを作成する
   * normal: 大円平面の法線ベクトル（単位ベクトル）
   * startAxis: 角度 0 の方向（normal と直交させる）
   */
  function createGreatCircle(normal, startAxis) {
    const n = normal.clone().normalize();
    const u = startAxis.clone();
    u.addScaledVector(n, -u.dot(n)).normalize();
    const v = new THREE.Vector3().crossVectors(n, u).normalize();

    return {
      normal: n,
      u: u,
      v: v,
      /** 角度 theta（ラジアン）の位置の単位ベクトルを返す */
      pointAt: function (theta) {
        return new THREE.Vector3()
          .addScaledVector(u, Math.cos(theta))
          .addScaledVector(v, Math.sin(theta))
          .normalize();
      },
      /** 角度 theta における進行方向（theta増加方向）の単位接線ベクトル */
      tangentAt: function (theta) {
        return new THREE.Vector3()
          .addScaledVector(u, -Math.sin(theta))
          .addScaledVector(v, Math.cos(theta))
          .normalize();
      },
      /** 球面上の単位ベクトル dir から、この大円までの最短弧長距離（m） */
      distanceFromDir: function (dir, radius) {
        const r = radius || PLANET_RADIUS;
        const sinDist = Math.abs(dir.dot(n));
        return Math.asin(THREE.MathUtils.clamp(sinDist, 0, 1)) * r;
      },
      /** 球面上の単位ベクトル dir をこの大円に投影した角度 theta を返す */
      angleOfDir: function (dir) {
        return Math.atan2(dir.dot(v), dir.dot(u));
      },
      /** 角度 theta 上に進行方向 +Z、上方向 +Y（球面外向き）でオブジェクトを配置する */
      placeAtAngle: function (obj, theta, altitude, lateralOffset, radius) {
        const r = radius || PLANET_RADIUS;
        const alt = altitude || 0;
        const lat = lateralOffset || 0;

        // 大円上の位置から横方向（法線方向）へ少しオフセットした単位方向
        const baseUp = this.pointAt(theta);
        const forward = this.tangentAt(theta);
        let up = baseUp.clone();
        if (Math.abs(lat) > 1e-5) {
          const latAngle = lat / r;
          up = baseUp.clone().multiplyScalar(Math.cos(latAngle))
            .addScaledVector(n, Math.sin(latAngle))
            .normalize();
        }
        // forward を新しい up に直交化し、右手系基底 (xAxis × up = fwd) を構築する
        const fwd = forward.clone().addScaledVector(up, -forward.dot(up)).normalize();
        const xAxis = new THREE.Vector3().crossVectors(up, fwd).normalize();
        const mat = new THREE.Matrix4().makeBasis(xAxis, up, fwd);
        obj.position.copy(up).multiplyScalar(r + alt);
        obj.quaternion.setFromRotationMatrix(mat);
        return { xAxis, up, fwd };
      }
    };
  }

  /** 2つの単位ベクトル間の球面弧長距離 */
  function arcDistance(dirA, dirB, radius) {
    const r = radius || PLANET_RADIUS;
    const dot = THREE.MathUtils.clamp(dirA.dot(dirB), -1, 1);
    return Math.acos(dot) * r;
  }

  /**
   * 惑星全体のレイアウト・衝突・ランドマーク・夜間ライトの共有レジストリ
   */
  const WorldRegistry = {
    /** 総武線の大円（赤道：y = 0 平面、北極が法線） */
    railCircle: createGreatCircle(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(1, 0, 0)
    ),
    /** 防音ガラス高速道路の大円（赤道に対して約58度傾き、経度90度・270度で線路と立体交差） */
    highwayCircle: createGreatCircle(
      new THREE.Vector3(Math.sin(THREE.MathUtils.degToRad(58)), Math.cos(THREE.MathUtils.degToRad(58)), 0),
      new THREE.Vector3(0, 0, 1)
    ),
    /** 建物の球面コライダー一覧 { type: 'circle'|'box', dir, radius, halfW, halfD, right, forward, height, tag } */
    colliders: [],
    /** 歩行可能な床面（駅ホームなど）一覧 { dir, right, forward, halfW, halfD, height } */
    walkablePads: [],
    /** 歩いて昇降できる傾斜スロープ（高速ICランプ等）一覧 */
    walkableRamps: [],
    /** 高架高速道路の歩行高さ設定 */
    highwayDeck: null,
    /** ランドマーク一覧（エリア表示・コンパスナビ用） { id, name, icon, dir, radius } */
    landmarks: [],
    /** 近づくとアクションボタンが出るスポット一覧（ミニゲーム・エレベーター等） */
    interactables: [],
    /** 夕方・夜間に光らせるマテリアル一覧 { mat, baseColor, maxIntensity } */
    nightEmissives: [],
    /** 夜間に点灯する街灯ポイントライト・ヘッドライト等 */
    nightLights: [],
    /** 建物配置の占有領域（重複防止用） { dir, radius } */
    occupiedZones: [],

    /** レジストリを初期化 */
    reset: function () {
      this.colliders = [];
      this.walkablePads = [];
      this.walkableRamps = [];
      this.highwayDeck = null;
      this.landmarks = [];
      this.interactables = [];
      this.nightEmissives = [];
      this.nightLights = [];
      this.occupiedZones = [];
    },

    /** 円形コライダーを登録 */
    addCircleCollider: function (dir, radius, height, tag) {
      this.colliders.push({
        type: 'circle',
        dir: dir.clone().normalize(),
        radius: radius,
        height: height || 10,
        tag: tag || 'obj'
      });
    },

    /** 矩形コライダーを登録 */
    addBoxCollider: function (dir, right, forward, halfW, halfD, height, tag) {
      this.colliders.push({
        type: 'box',
        dir: dir.clone().normalize(),
        right: right.clone().normalize(),
        forward: forward.clone().normalize(),
        halfW: halfW,
        halfD: halfD,
        maxR: Math.hypot(halfW, halfD) + 1.5,
        height: height || 10,
        tag: tag || 'building'
      });
    },

    /** 乗れる床（ホーム等）を登録 */
    addWalkablePad: function (dir, right, forward, halfW, halfD, height) {
      this.walkablePads.push({
        dir: dir.clone().normalize(),
        right: right.clone().normalize(),
        forward: forward.clone().normalize(),
        halfW: halfW,
        halfD: halfD,
        maxR: Math.hypot(halfW, halfD) + 1.0,
        height: height
      });
    },

    /** 歩いて昇降できるスロープ（ICランプなど）を登録 */
    addWalkableRamp: function (ramp) {
      this.walkableRamps.push({
        originDir: ramp.originDir.clone().normalize(),
        xAxis: ramp.xAxis.clone().normalize(),
        fwd: ramp.fwd.clone().normalize(),
        startX: ramp.startX,
        startZ: ramp.startZ,
        endX: ramp.endX,
        endZ: ramp.endZ,
        startH: ramp.startH,
        endH: ramp.endH,
        halfWidth: ramp.halfWidth || 1.9
      });
    },

    /** 歩いて通行できる高架高速道路デッキを登録 */
    setHighwayDeck: function (height, halfWidth) {
      this.highwayDeck = { height: height, halfWidth: halfWidth || 3.45 };
    },

    /** ランドマーク登録 */
    addLandmark: function (id, name, icon, dir, areaRadius) {
      this.landmarks.push({
        id: id,
        name: name,
        icon: icon,
        dir: dir.clone().normalize(),
        areaRadius: areaRadius || 13
      });
    },

    /** インタラクティブスポット（ミニゲーム・エレベーター等）を登録 */
    addInteractable: function (item) {
      this.interactables.push({
        id: item.id,
        type: item.type, // 'minigame' | 'elevator'
        gameId: item.gameId || null,
        side: item.side || null,
        label: item.label,
        buttonText: item.buttonText,
        theme: item.theme || 'game',
        dir: item.dir.clone().normalize(),
        radius: item.radius || 5.8
      });
    },

    /** 夜間発光マテリアルを登録 */
    registerNightEmissive: function (mat, colorHex, maxIntensity) {
      this.nightEmissives.push({
        mat: mat,
        color: new THREE.Color(colorHex !== undefined ? colorHex : 0xfff3bf),
        maxIntensity: maxIntensity !== undefined ? maxIntensity : 1.0
      });
    },

    /** 配置可能かチェック（線路・高速道路・既配置と重ならないか） */
    isSpotFree: function (dir, clearance, allowNearHighway) {
      const d = dir.clone().normalize();
      // 総武線の線路帯（幅余裕をもたせる）
      if (this.railCircle.distanceFromDir(d) < clearance + 4.4) {
        return false;
      }
      // 高速道路の直下帯（橋脚や視覚的干渉を避ける）
      if (!allowNearHighway && this.highwayCircle.distanceFromDir(d) < clearance + 5.6) {
        return false;
      }
      // 既存の占有エリア
      for (let i = 0; i < this.occupiedZones.length; i++) {
        const z = this.occupiedZones[i];
        if (arcDistance(d, z.dir) < clearance + z.radius) {
          return false;
        }
      }
      return true;
    },

    /** 占有エリアを登録 */
    reserveSpot: function (dir, radius) {
      this.occupiedZones.push({
        dir: dir.clone().normalize(),
        radius: radius
      });
    },

    /** 指定位置の地面高さを求める（通常0、駅ホーム・ICスロープ・高架高速道路の上ならその高さ） */
    getGroundHeight: function (upDir, currentAltitude) {
      let ground = 0;
      const pVec = upDir.clone().multiplyScalar(PLANET_RADIUS);

      // 1. 駅ホーム等の水平パッド
      for (let i = 0; i < this.walkablePads.length; i++) {
        const pad = this.walkablePads[i];
        const dist = arcDistance(upDir, pad.dir);
        if (dist > pad.maxR) continue;
        const delta = pVec.clone().sub(pad.dir.clone().multiplyScalar(PLANET_RADIUS));
        const lx = delta.dot(pad.right);
        const lz = delta.dot(pad.forward);
        if (Math.abs(lx) <= pad.halfW && Math.abs(lz) <= pad.halfD) {
          if (currentAltitude >= pad.height - 0.95) {
            ground = Math.max(ground, pad.height);
          }
        }
      }

      // 2. 高速道路ICの徒歩昇降スロープ（地上 0m ⇄ 高架 6.2m を歩いて登り降り！）
      for (let i = 0; i < this.walkableRamps.length; i++) {
        const rmp = this.walkableRamps[i];
        if (arcDistance(upDir, rmp.originDir) > 18) continue;
        const delta = pVec.clone().sub(rmp.originDir.clone().multiplyScalar(PLANET_RADIUS));
        const lx = delta.dot(rmp.xAxis);
        const lz = delta.dot(rmp.fwd);
        const dx = rmp.endX - rmp.startX;
        const dz = rmp.endZ - rmp.startZ;
        const lenSq = dx * dx + dz * dz;
        if (lenSq < 1e-4) continue;
        const t = ((lx - rmp.startX) * dx + (lz - rmp.startZ) * dz) / lenSq;
        if (t >= -0.1 && t <= 1.1) {
          const ct = THREE.MathUtils.clamp(t, 0, 1);
          const projX = rmp.startX + dx * ct;
          const projZ = rmp.startZ + dz * ct;
          const perp = Math.hypot(lx - projX, lz - projZ);
          if (perp <= rmp.halfWidth) {
            const rampH = THREE.MathUtils.lerp(rmp.startH, rmp.endH, ct);
            if (currentAltitude >= rampH - 1.35) {
              ground = Math.max(ground, rampH);
            }
          }
        }
      }

      // 3. 高架高速道路の本線デッキ（スロープや大ジャンプで上がれば歩いて1周できる！）
      if (this.highwayDeck && currentAltitude >= this.highwayDeck.height - 1.35) {
        const distHwy = this.highwayCircle.distanceFromDir(upDir);
        if (distHwy <= this.highwayDeck.halfWidth) {
          ground = Math.max(ground, this.highwayDeck.height);
        }
      }

      return ground;
    },

    /**
     * 球面上の衝突解決：プレイヤー位置 upDir が建物にめり込んでいれば外側へ押し出す
     * @returns {THREE.Vector3} 補正後の単位方向ベクトル
     */
    resolveCollisions: function (upDir, playerRadius, playerAltitude) {
      const u = upDir.clone().normalize();
      const pPos = u.clone().multiplyScalar(PLANET_RADIUS);

      for (let i = 0; i < this.colliders.length; i++) {
        const c = this.colliders[i];
        if (playerAltitude > c.height) continue;

        if (c.type === 'circle') {
          const dist = arcDistance(u, c.dir);
          const minDist = c.radius + playerRadius;
          if (dist < minDist) {
            // 中心から外側への接線方向を計算
            const push = u.clone().addScaledVector(c.dir, -u.dot(c.dir));
            if (push.lengthSq() < 1e-6) {
              push.set(1, 0, 0);
            }
            push.normalize();
            const angle = minDist / PLANET_RADIUS;
            u.copy(c.dir).multiplyScalar(Math.cos(angle))
              .addScaledVector(push, Math.sin(angle))
              .normalize();
            pPos.copy(u).multiplyScalar(PLANET_RADIUS);
          }
        } else if (c.type === 'box') {
          const approxDist = arcDistance(u, c.dir);
          if (approxDist > c.maxR + playerRadius) continue;

          // 建物の接平面ローカル座標に変換
          const delta = pPos.clone().sub(c.dir.clone().multiplyScalar(PLANET_RADIUS));
          const lx = delta.dot(c.right);
          const lz = delta.dot(c.forward);
          const hw = c.halfW + playerRadius;
          const hd = c.halfD + playerRadius;

          if (Math.abs(lx) < hw && Math.abs(lz) < hd) {
            const penX = hw - Math.abs(lx);
            const penZ = hd - Math.abs(lz);
            let pushVec;
            let pushDist;
            if (penX < penZ) {
              pushVec = c.right.clone().multiplyScalar(lx >= 0 ? 1 : -1);
              pushDist = penX;
            } else {
              pushVec = c.forward.clone().multiplyScalar(lz >= 0 ? 1 : -1);
              pushDist = penZ;
            }
            // 接平面方向に押し出して再正規化
            pPos.addScaledVector(pushVec, pushDist);
            u.copy(pPos).normalize();
            pPos.copy(u).multiplyScalar(PLANET_RADIUS);
          }
        }
      }
      return u;
    }
  };

  /** 簡易擬似乱数（再現性があり配置が毎回ブレない） */
  function createSeededRandom(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  global.KenSphere = {
    PLANET_RADIUS,
    latLonToDir,
    dirToLatLon,
    buildTangentBasis,
    placeOnSphere,
    createGreatCircle,
    arcDistance,
    WorldRegistry,
    createSeededRandom
  };
})(window);
