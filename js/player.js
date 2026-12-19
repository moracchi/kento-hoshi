/* =========================================================
   けんと星 - かわいい3Dキャラ＆球面移動・ジャンプ・乗車制御
   ========================================================= */

(function (global) {
  'use strict';

  const R = KenSphere.PLANET_RADIUS;
  const WALK_SPEED = 6.8;
  const DASH_SPEED = 12.8;
  const GRAVITY = 24.5;
  const JUMP_VEL = 9.4;

  /**
   * ポップでかわいいプレイヤーキャラ「けんちゃん」の3Dモデル生成
   */
  function createCharacterMesh() {
    const root = new THREE.Group();
    const animGroup = new THREE.Group();
    root.add(animGroup);

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xffdec7, roughness: 0.75 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0x339af0, roughness: 0.65 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xffd43b, roughness: 0.5 });
    const shortsMat = new THREE.MeshStandardMaterial({ color: 0x364fc7, roughness: 0.75 });
    const capMat = new THREE.MeshStandardMaterial({ color: 0xfa5252, roughness: 0.55 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0xff6b6b, roughness: 0.6 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.2 });
    const cheekMat = new THREE.MeshStandardMaterial({ color: 0xff8787, roughness: 0.7 });
    const bagMat = new THREE.MeshStandardMaterial({ color: 0xffd43b, roughness: 0.55 });

    // 足（左・右ピボット）
    function makeLeg(x) {
      const pivot = new THREE.Group();
      pivot.position.set(x, 0.52, 0);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.42, 8), skinMat);
      leg.position.y = -0.21;
      pivot.add(leg);
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.34), shoeMat);
      shoe.position.set(0, -0.44, 0.05);
      shoe.castShadow = true;
      pivot.add(shoe);
      return pivot;
    }
    const legL = makeLeg(-0.16);
    const legR = makeLeg(0.16);
    animGroup.add(legL, legR);

    // 胴体（水色Tシャツ＋黄色い星ライン＋短パン）
    const shorts = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.29, 0.26, 12), shortsMat);
    shorts.position.y = 0.62;
    shorts.castShadow = true;
    animGroup.add(shorts);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.46, 12), shirtMat);
    torso.position.y = 0.94;
    torso.castShadow = true;
    animGroup.add(torso);

    const chestBand = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.265, 0.11, 12), stripeMat);
    chestBand.position.y = 0.96;
    animGroup.add(chestBand);

    // 後ろ姿がかわいい黄色いリュックサック！
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.42, 0.2), bagMat);
    bag.position.set(0, 0.94, -0.28);
    bag.castShadow = true;
    animGroup.add(bag);
    const bagPocket = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.06), capMat);
    bagPocket.position.set(0, 0.85, -0.39);
    animGroup.add(bagPocket);

    // 腕（左・右ピボット）
    function makeArm(x) {
      const pivot = new THREE.Group();
      pivot.position.set(x, 1.12, 0);
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.09, 0.18, 8), shirtMat);
      sleeve.position.y = -0.09;
      pivot.add(sleeve);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.075, 0.28, 8), skinMat);
      arm.position.y = -0.28;
      pivot.add(arm);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), skinMat);
      hand.position.y = -0.43;
      pivot.add(hand);
      return pivot;
    }
    const armL = makeArm(-0.32);
    const armR = makeArm(0.32);
    animGroup.add(armL, armR);

    // 頭（大きめでかわいい丸頭）
    const headGroup = new THREE.Group();
    headGroup.position.y = 1.48;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 14), skinMat);
    head.castShadow = true;
    headGroup.add(head);

    // 目＆ほっぺ（キャラの正面は +Z）
    [-0.12, 0.12].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), eyeMat);
      eye.position.set(ex, 0.02, 0.32);
      headGroup.add(eye);
      const shine = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), whiteMat);
      shine.position.set(ex + 0.02, 0.04, 0.365);
      headGroup.add(shine);

      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), cheekMat);
      cheek.scale.set(1.2, 0.6, 0.5);
      cheek.position.set(ex * 1.55, -0.06, 0.31);
      headGroup.add(cheek);
    });

    // 赤いポップなキャップ帽子
    const capDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.385, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
      capMat
    );
    capDome.position.y = 0.03;
    capDome.castShadow = true;
    headGroup.add(capDome);

    const capBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.05, 14), capMat);
    capBrim.scale.set(0.95, 1, 0.72);
    capBrim.position.set(0, 0.1, 0.24);
    capBrim.rotation.x = 0.12;
    headGroup.add(capBrim);

    const capBadge = new THREE.Mesh(new THREE.CircleGeometry(0.09, 10), whiteMat);
    capBadge.position.set(0, 0.2, 0.365);
    capBadge.rotation.x = -0.3;
    headGroup.add(capBadge);

    animGroup.add(headGroup);

    return {
      root,
      animGroup,
      legL,
      legR,
      armL,
      armR,
      headGroup
    };
  }

  /**
   * 球面プレイヤーコントローラー
   */
  class SpherePlayer {
    constructor(scene) {
      this.parts = createCharacterMesh();
      this.mesh = this.parts.root;
      scene.add(this.mesh);

      // ジャンプ位置や接地が分かりやすくなる足元の丸いドロップシャドウ
      const shadowGeo = new THREE.CircleGeometry(0.42, 16);
      shadowGeo.rotateX(-Math.PI / 2);
      this.dropShadowMat = new THREE.MeshBasicMaterial({
        color: 0x1e293b,
        transparent: true,
        opacity: 0.34,
        depthWrite: false
      });
      this.dropShadow = new THREE.Mesh(shadowGeo, this.dropShadowMat);
      scene.add(this.dropShadow);

      // 高速道路ドライブ用マイカー（真っ赤なスポーツオープンカー）
      this.carObj = KenInfra.buildPlayerSportsCar();
      this.carObj.group.visible = false;
      scene.add(this.carObj.group);

      // ワールドモード：'planet'（球面歩行） / 'secret-base'（中心ひみつきち） / 'highway-drive'（高速ドライブ）
      this.worldMode = 'planet';
      this.basePos = new THREE.Vector3(0, -3.5, -5.2);
      this.boostTimer = 0; // 自販機ジュースのスピードブースト残り秒数

      // 高速ドライブ状態
      this.driveHwy = null;
      this.driveTheta = 0;
      this.driveLateral = 1.55;
      this.driveSpeed = 0;
      this.driveHopY = 0;
      this.driveHopVel = 0;
      this.driveSteer = 0;
      this.driveBumpCooldown = 0;

      // 初期位置：けんちゃん駅前広場（駅ホーム・総武線・コンビニ・ビルが一望できる場所！）
      this.up = KenSphere.latLonToDir(9.5, 0);
      // 初期向き：南（駅＆総武線の方向）を見る
      const toStation = KenSphere.latLonToDir(0, 0).sub(this.up);
      toStation.addScaledVector(this.up, -toStation.dot(this.up)).normalize();

      this.facing = toStation.clone();
      this.camForward = toStation.clone();
      this.camPitch = 0.34; // カメラ仰角（ラジアン）

      this.altitude = 0;
      this.velY = 0;
      this.grounded = true;
      this.walkPhase = 0;
      this.squash = 1.0;

      // 総武線乗車状態
      this.ridingTrain = null;
      this.lastAnnouncedStation = '';

      this._syncTransform();
    }

    /** 星の中心「ひみつきち」へ入場する */
    enterSecretBase(floorY) {
      this.ridingTrain = null;
      this.worldMode = 'secret-base';
      this.basePos.set(0, floorY, -5.0);
      this.up.set(0, 1, 0);
      this.facing.set(0, 0, 1);     // 中央のホログラム司令台を向く
      this.camForward.set(0, 0, 1);
      this.camPitch = 0.28;
      this.altitude = 0;
      this.velY = 0;
      this.grounded = true;
      this.mesh.visible = true;
      this._syncTransform();
    }

    /** 地上の指定位置（エレベーター乗り場前など）へワープ到着する */
    teleportToPlanet(entryDir, forwardDir) {
      this.ridingTrain = null;
      this.worldMode = 'planet';
      this.up.copy(entryDir).normalize();
      this.up = KenSphere.WorldRegistry.resolveCollisions(this.up, 0.5, 0.2);
      const fwd = (forwardDir ? forwardDir.clone() : new THREE.Vector3(0, 1, 0));
      fwd.addScaledVector(this.up, -fwd.dot(this.up));
      if (fwd.lengthSq() < 1e-6) {
        const b = KenSphere.buildTangentBasis(this.up, 0);
        fwd.copy(b.forward);
      } else {
        fwd.normalize();
      }
      this.facing.copy(fwd);
      this.camForward.copy(fwd);
      this.camPitch = 0.34;
      this.altitude = KenSphere.WorldRegistry.getGroundHeight(this.up, 0.5);
      this.velY = 0;
      this.grounded = true;
      this.mesh.visible = true;
      this._syncTransform();
    }

    /** 球面接平面上でカメラ水平方向を回転 */
    rotateCameraYaw(deltaRad) {
      const q = new THREE.Quaternion().setFromAxisAngle(this.up, deltaRad);
      this.camForward.applyQuaternion(q);
      this.camForward.addScaledVector(this.up, -this.camForward.dot(this.up)).normalize();
    }

    /** カメラの仰角を変更（モードに応じて上下限あり） */
    rotateCameraPitch(deltaRad, isFirstPerson) {
      const minP = isFirstPerson ? -0.55 : 0.08;
      const maxP = isFirstPerson ? 0.85 : 1.18;
      this.camPitch = THREE.MathUtils.clamp(this.camPitch + deltaRad, minP, maxP);
    }

    /** 地上ジャンプ台からの大ジャンプ！ */
    superJump(power) {
      if (this.ridingTrain || this.worldMode === 'highway-drive') return;
      this.velY = power || 19.5;
      this.grounded = false;
      this.squash = 1.35;
      KenAudio.playSuperJump();
    }

    /** ジュースブーストを発動（10秒間スピードアップ） */
    activateSpeedBoost(seconds) {
      this.boostTimer = Math.max(this.boostTimer, seconds || 10);
    }

    /** マイカーで防音ガラス高速道路ドライブを開始！ */
    enterHighwayDrive(hwyObj, startTheta) {
      this.ridingTrain = null;
      this.worldMode = 'highway-drive';
      this.driveHwy = hwyObj;
      this.driveTheta = startTheta || 0;
      this.driveLateral = 1.45;
      this.driveSpeed = 16; // 気持ちよく自動発進！
      this.driveHopY = 0;
      this.driveHopVel = 0;
      this.driveSteer = 0;
      this.driveBumpCooldown = 0;
      this.carObj.group.visible = true;
      this.dropShadow.visible = false;
      this.camPitch = 0.24;
      this._syncHighwayTransform();
      KenAudio.playCarStart();
    }

    /** マイカー高速ドライブを終了し、最寄りICの地上へ降りる */
    exitHighwayDrive() {
      if (this.worldMode !== 'highway-drive' || !this.driveHwy) return null;
      const ic = this.driveHwy.findNearestIC(this.driveTheta);
      this.carObj.group.visible = false;
      this.carObj.flames.forEach((f) => { f.visible = false; });
      this.worldMode = 'planet';
      this.driveSpeed = 0;
      this.teleportToPlanet(ic.entryDir, ic.forward);
      KenAudio.playTrainExit();
      return ic;
    }

    /** 現在の時速（km/h 演出値）を返す */
    getDriveKmh() {
      return Math.round(Math.abs(this.driveSpeed) * 3.1);
    }

    /** ジャンプを発動 */
    jump() {
      if (this.ridingTrain) return false;
      if (this.worldMode === 'highway-drive') {
        if (this.driveHopY <= 0.05) {
          this.driveHopVel = 9.8;
          KenAudio.playJump();
          return true;
        }
        return false;
      }
      if (this.grounded) {
        this.velY = JUMP_VEL;
        this.grounded = false;
        this.squash = 1.24;
        KenAudio.playJump();
        return true;
      }
      return false;
    }

    /** 総武線に乗車する */
    boardTrain(train) {
      this.ridingTrain = train;
      this.velY = 0;
      this.grounded = true;
      this.lastAnnouncedStation = train.lastStationName || '';
      this.mesh.visible = false; // 車内に乗車中
      KenAudio.playTrainChime();
    }

    /** 総武線から降車する（安全に線路北側のホーム／地面へ） */
    exitTrain(railCircle) {
      if (!this.ridingTrain) return;
      const tr = this.ridingTrain;
      this.ridingTrain = null;

      // 先頭車〜2両目の横、北側（ホーム側：lateralOffset = +3.35）に降りる
      const exitTheta = tr.theta - 2.2 / R;
      const tempObj = new THREE.Object3D();
      const basis = railCircle.placeAtAngle(tempObj, exitTheta, 0, 3.35);
      this.up.copy(tempObj.position).normalize();
      this.up = KenSphere.WorldRegistry.resolveCollisions(this.up, 0.5, 0.8);

      // 降りた場所が駅ホームならホーム高さ、それ以外は地面
      this.altitude = KenSphere.WorldRegistry.getGroundHeight(this.up, 1.5);
      this.velY = 0;
      this.grounded = true;

      // カメラ＆キャラ向きを電車の進行方向に整える
      this.facing.copy(basis.fwd).addScaledVector(this.up, -basis.fwd.dot(this.up)).normalize();
      this.camForward.copy(this.facing);
      this.mesh.visible = true;
      this._syncTransform();
      KenAudio.playTrainExit();
    }

    /**
     * 毎フレームの物理・アニメーション更新
     * input: { moveX, moveZ, dash }
     */
    update(dt, input, cameraMode, secretBase) {
      if (this.boostTimer > 0) this.boostTimer = Math.max(0, this.boostTimer - dt);

      // マイカーでの防音ガラス高速道路ドライブモード！
      if (this.worldMode === 'highway-drive' && this.driveHwy) {
        const isTurbo = !!input.dash;
        const maxSpd = isTurbo ? 45 : 31;
        const accel = isTurbo ? 28 : 19;

        if (input.moveZ > 0.08) {
          this.driveSpeed += accel * input.moveZ * dt;
        } else if (input.moveZ < -0.08) {
          this.driveSpeed += 26 * input.moveZ * dt;
        } else {
          // 入力を離すとゆるやかに減速（惰性で気持ちよく流れる）
          this.driveSpeed *= Math.pow(0.55, dt);
          if (Math.abs(this.driveSpeed) < 0.25) this.driveSpeed = 0;
        }
        this.driveSpeed = THREE.MathUtils.clamp(this.driveSpeed, -10, maxSpd);

        // 左右ハンドル（画面右 = -xAxis なので -input.moveX で右車線へ）
        const steerInput = -input.moveX;
        const steerSpeed = 6.2;
        this.driveLateral = THREE.MathUtils.clamp(
          this.driveLateral + steerInput * steerSpeed * dt,
          -2.25,
          2.25
        );
        this.driveSteer = THREE.MathUtils.lerp(this.driveSteer, steerInput, Math.min(1, dt * 10));

        // 球面高架上の角度進行
        const angVel = this.driveSpeed / (R + KenInfra.HWY_ALT);
        this.driveTheta = (this.driveTheta + angVel * dt + Math.PI * 2) % (Math.PI * 2);

        // 車ホップ（ジャンプ）物理
        if (this.driveHopY > 0 || this.driveHopVel > 0) {
          this.driveHopVel -= 26 * dt;
          this.driveHopY += this.driveHopVel * dt;
          if (this.driveHopY <= 0) {
            this.driveHopY = 0;
            this.driveHopVel = 0;
          }
        }

        // AI走行車との軽いバウンス接触判定（ホップで飛び越え可能！）
        if (this.driveBumpCooldown > 0) this.driveBumpCooldown -= dt;
        if (this.driveBumpCooldown <= 0 && this.driveHopY < 1.15) {
          const list = this.driveHwy.vehicles || [];
          for (let i = 0; i < list.length; i++) {
            const v = list[i];
            let dAng = Math.abs((this.driveTheta - v.theta) % (Math.PI * 2));
            if (dAng > Math.PI) dAng = Math.PI * 2 - dAng;
            const arcD = dAng * (R + KenInfra.HWY_ALT);
            if (arcD < 2.85 && Math.abs(this.driveLateral - v.lateralOffset) < 1.3) {
              this.driveHopVel = 6.2;
              this.driveSpeed *= 0.55;
              this.driveBumpCooldown = 0.7;
              KenAudio.playBoing();
              break;
            }
          }
        }

        // ターボ炎エフェクト
        const showFlame = isTurbo && this.driveSpeed > 14;
        this.carObj.flames.forEach((fl) => {
          fl.visible = showFlame;
          if (showFlame) {
            fl.scale.set(1, 0.8 + Math.random() * 0.55, 1);
          }
        });

        this.mesh.visible = cameraMode !== 'first';
        this._syncHighwayTransform();
        return;
      }

      // 星の中心「ひみつきち」フラット床モードの歩行処理
      if (this.worldMode === 'secret-base') {
        this.mesh.visible = cameraMode !== 'first';
        this.up.set(0, 1, 0);
        const camRight = new THREE.Vector3().crossVectors(this.camForward, this.up).normalize();
        const moveVec = new THREE.Vector3()
          .addScaledVector(camRight, input.moveX)
          .addScaledVector(this.camForward, input.moveZ);
        const moveLen = moveVec.length();
        const isMoving = moveLen > 0.05;

        if (isMoving) {
          const moveMag = Math.min(1, moveLen);
          const moveDir = moveVec.clone().normalize();
          const speed = (input.dash ? DASH_SPEED * 0.8 : WALK_SPEED * 0.85) * moveMag;
          this.basePos.x += moveDir.x * speed * dt;
          this.basePos.z += moveDir.z * speed * dt;
          if (secretBase) {
            const fixed = secretBase.resolveInteriorPos(this.basePos.x, this.basePos.z);
            this.basePos.x = fixed.x;
            this.basePos.z = fixed.z;
          }
          this.facing.lerp(moveDir, Math.min(1, dt * 13));
          this.facing.y = 0;
          if (this.facing.lengthSq() > 1e-6) this.facing.normalize();
          this.walkPhase += dt * (input.dash ? 14.5 : 10.0) * moveMag;
          if (this.grounded) KenAudio.playStep(input.dash);
        } else {
          this.walkPhase = THREE.MathUtils.lerp(this.walkPhase, Math.round(this.walkPhase / Math.PI) * Math.PI, Math.min(1, dt * 8));
        }

        // ジャンプ物理（秘密基地内でもぴょんぴょん跳べる！）
        if (!this.grounded || this.altitude > 0.02) {
          this.velY -= GRAVITY * dt;
          this.altitude += this.velY * dt;
          if (this.altitude <= 0) {
            this.altitude = 0;
            if (!this.grounded && this.velY < -3.0) {
              this.squash = 0.78;
              KenAudio.playLand();
            }
            this.velY = 0;
            this.grounded = true;
          } else {
            this.grounded = false;
          }
        }
        this._updateLimbs(dt, isMoving, input.dash);
        this._syncTransform();
        return;
      }

      // 総武線に乗車中の場合
      if (this.ridingTrain) {
        const headCar = this.ridingTrain.cars[0];
        const carUp = headCar.position.clone().normalize();
        // 先頭車の進行方向 (+Z ローカル)
        const carFwd = new THREE.Vector3(0, 0, 1).applyQuaternion(headCar.quaternion).normalize();
        const prevUp = this.up.clone();
        this.up.copy(carUp);
        this.altitude = 1.45;
        this.facing.copy(carFwd);

        // カメラの前方向も球面移動に合わせて平行移動させる
        const qTransport = new THREE.Quaternion().setFromUnitVectors(prevUp, this.up);
        this.camForward.applyQuaternion(qTransport);
        this.camForward.addScaledVector(this.up, -this.camForward.dot(this.up)).normalize();

        this.mesh.visible = false;
        this._syncTransform();
        return;
      }

      // 一人称モード時は自分自身を非表示にして視界を遮らない
      this.mesh.visible = cameraMode !== 'first';

      // カメラ基準の右方向：camForward × up
      const camRight = new THREE.Vector3().crossVectors(this.camForward, this.up).normalize();
      const moveVec = new THREE.Vector3()
        .addScaledVector(camRight, input.moveX)
        .addScaledVector(this.camForward, input.moveZ);

      const moveLen = moveVec.length();
      const isMoving = moveLen > 0.05;

      if (isMoving) {
        const moveMag = Math.min(1, moveLen);
        const moveDir = moveVec.clone().normalize();
        const boostMult = this.boostTimer > 0 ? 1.38 : 1.0;
        const speed = (input.dash ? DASH_SPEED : WALK_SPEED) * boostMult * moveMag;
        const ds = speed * dt;

        // 球面上の大円平行移動（ジンバルロック完全ゼロ！）
        const axis = new THREE.Vector3().crossVectors(this.up, moveDir);
        if (axis.lengthSq() > 1e-8) {
          axis.normalize();
          const angle = ds / R;
          const qMove = new THREE.Quaternion().setFromAxisAngle(axis, angle);
          this.up.applyQuaternion(qMove).normalize();
          this.camForward.applyQuaternion(qMove);
          this.facing.applyQuaternion(qMove);
        }

        // キャラクターの向きを移動方向へ滑らかに補間
        const targetFacing = moveDir.clone();
        targetFacing.addScaledVector(this.up, -targetFacing.dot(this.up)).normalize();
        this.facing.lerp(targetFacing, Math.min(1, dt * 13));
        this.facing.addScaledVector(this.up, -this.facing.dot(this.up)).normalize();

        // 衝突判定＆押し出し解決
        const beforeCol = this.up.clone();
        this.up = KenSphere.WorldRegistry.resolveCollisions(this.up, 0.48, this.altitude);
        if (beforeCol.dot(this.up) < 0.9999999) {
          const qFix = new THREE.Quaternion().setFromUnitVectors(beforeCol, this.up);
          this.camForward.applyQuaternion(qFix);
          this.facing.applyQuaternion(qFix);
        }

        // 直交化
        this.camForward.addScaledVector(this.up, -this.camForward.dot(this.up)).normalize();
        this.facing.addScaledVector(this.up, -this.facing.dot(this.up)).normalize();

        // 歩行アニメーション位相＆足音
        this.walkPhase += dt * (input.dash ? 15.5 : 10.5) * moveMag;
        if (this.grounded) {
          KenAudio.playStep(input.dash);
        }
      } else {
        // 停止時は手足を自然に中央へ戻す
        this.walkPhase = THREE.MathUtils.lerp(this.walkPhase, Math.round(this.walkPhase / Math.PI) * Math.PI, Math.min(1, dt * 8));
      }

      // 垂直方向（ジャンプ・重力・ホーム段差）
      const groundH = KenSphere.WorldRegistry.getGroundHeight(this.up, this.altitude);
      if (!this.grounded || this.altitude > groundH + 0.02) {
        this.velY -= GRAVITY * dt;
        this.altitude += this.velY * dt;
        if (this.altitude <= groundH) {
          this.altitude = groundH;
          if (!this.grounded && this.velY < -3.0) {
            this.squash = 0.78;
            KenAudio.playLand();
          }
          this.velY = 0;
          this.grounded = true;
        } else {
          this.grounded = false;
        }
      } else {
        this.altitude = THREE.MathUtils.lerp(this.altitude, groundH, Math.min(1, dt * 18));
        this.velY = 0;
        this.grounded = true;
      }

      this._updateLimbs(dt, isMoving, input.dash);
      this._syncTransform();
    }

    /** 手足＆ぷにゅアニメーション共通更新 */
    _updateLimbs(dt, isMoving, isDash) {
      this.squash = THREE.MathUtils.lerp(this.squash, 1.0, Math.min(1, dt * 11));
      const swing = isMoving && this.grounded ? Math.sin(this.walkPhase) * (isDash ? 0.85 : 0.62) : 0;
      const bob = isMoving && this.grounded ? Math.abs(Math.sin(this.walkPhase)) * 0.1 : 0;

      if (!this.grounded) {
        this.parts.armL.rotation.x = THREE.MathUtils.lerp(this.parts.armL.rotation.x, -2.3, dt * 12);
        this.parts.armR.rotation.x = THREE.MathUtils.lerp(this.parts.armR.rotation.x, -2.3, dt * 12);
        this.parts.legL.rotation.x = THREE.MathUtils.lerp(this.parts.legL.rotation.x, 0.45, dt * 12);
        this.parts.legR.rotation.x = THREE.MathUtils.lerp(this.parts.legR.rotation.x, -0.35, dt * 12);
      } else {
        this.parts.legL.rotation.x = swing;
        this.parts.legR.rotation.x = -swing;
        this.parts.armL.rotation.x = -swing * 0.85;
        this.parts.armR.rotation.x = swing * 0.85;
      }

      this.parts.animGroup.position.y = bob;
      const invSq = 1 / Math.sqrt(this.squash);
      this.parts.animGroup.scale.set(invSq, this.squash, invSq);
    }

    /** 3Dメッシュの位置・クォータニオン・足元影を反映 */
    _syncTransform() {
      const xAxis = new THREE.Vector3().crossVectors(this.up, this.facing).normalize();
      const mat = new THREE.Matrix4().makeBasis(xAxis, this.up, this.facing);
      this.mesh.quaternion.setFromRotationMatrix(mat);

      if (this.worldMode === 'secret-base') {
        this.mesh.position.set(this.basePos.x, this.basePos.y + this.altitude, this.basePos.z);
        this.dropShadow.visible = !this.ridingTrain;
        this.dropShadow.position.set(this.basePos.x, this.basePos.y + 0.05, this.basePos.z);
        this.dropShadow.quaternion.identity();
      } else {
        this.mesh.position.copy(this.up).multiplyScalar(R + this.altitude);
        this.dropShadow.visible = !this.ridingTrain;
        const groundH = KenSphere.WorldRegistry.getGroundHeight(this.up, this.altitude);
        this.dropShadow.position.copy(this.up).multiplyScalar(R + groundH + 0.09);
        this.dropShadow.quaternion.copy(this.mesh.quaternion);
      }

      const hDiff = Math.max(0, this.altitude);
      const sScale = Math.max(0.45, 1 - hDiff * 0.22);
      this.dropShadow.scale.setScalar(sScale);
      this.dropShadowMat.opacity = Math.max(0.1, 0.34 - hDiff * 0.1);
    }

    /** 高速ドライブ中のマイカー・けんちゃん・カメラ基準軸を同期 */
    _syncHighwayTransform() {
      const hwyC = this.driveHwy.hwyCircle;
      const alt = KenInfra.HWY_ALT + 0.08 + this.driveHopY;
      const basis = hwyC.placeAtAngle(this.carObj.group, this.driveTheta, alt, this.driveLateral, R);

      // ステアリングに応じて車体を少し傾けてレーシング感を演出
      const qSteer = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), this.driveSteer * 0.16);
      this.carObj.group.quaternion.multiply(qSteer);

      this.up.copy(basis.up);
      this.facing.copy(basis.fwd);
      this.camForward.copy(basis.fwd);
      this.altitude = alt;

      // けんちゃんをオープンカーの運転席に乗せる
      this.mesh.position.copy(this.carObj.group.position)
        .addScaledVector(basis.up, 0.45)
        .addScaledVector(basis.fwd, -0.3);
      this.mesh.quaternion.copy(this.carObj.group.quaternion);
      this.parts.legL.rotation.x = -1.2;
      this.parts.legR.rotation.x = -1.2;
      this.parts.armL.rotation.x = -0.95;
      this.parts.armR.rotation.x = -0.95;
    }

    /** 現在のワールド3D座標（足元） */
    getWorldPosition() {
      if (this.worldMode === 'secret-base') {
        return new THREE.Vector3(this.basePos.x, this.basePos.y + this.altitude, this.basePos.z);
      }
      if (this.worldMode === 'highway-drive' && this.carObj) {
        return this.carObj.group.position.clone();
      }
      return this.up.clone().multiplyScalar(R + this.altitude);
    }
  }

  global.KenPlayer = {
    SpherePlayer
  };
})(window);
