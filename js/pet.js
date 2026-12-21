/* =========================================================
   けんと星 - ついてくるかわいいペット（ワンちゃん ＆ ミニロボ）
   地上・高速道路・秘密基地・エレベーター・マイカー並走すべて対応！
   ========================================================= */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'kento-hoshi-pet-v1';
  const R = KenSphere.PLANET_RADIUS;

  const PET_LIST = [
    { id: 'dog',    icon: '🐶', name: 'ぽち（しば犬）',      desc: 'しっぽをブンブン振って後ろをトコトコついてくるよ！' },
    { id: 'robo',   icon: '🤖', name: 'けんとミニロボ',      desc: 'プロペラでふわふわ浮かびながら一緒に探検するよ！' },
    { id: 'cat',    icon: '🐱', name: 'たま（ちゃトラねこ）', desc: 'メダルショップ解放！ニャ〜ンと可愛くついてくるよ！', shopOnly: true },
    { id: 'dragon', icon: '🐉', name: 'プチドラゴン',        desc: 'メダルショップ解放！ツバサで空を飛んでついてくるよ！', shopOnly: true },
    { id: 'none',   icon: '💤', name: 'おやすみ中',          desc: 'ペットをおうちでお留守番させるよ' }
  ];

  /** かわいい柴犬ワンちゃん「ぽち」の3Dモデル */
  function createDogMesh() {
    const g = new THREE.Group();
    const furMat = new THREE.MeshStandardMaterial({ color: 0xe8a85c, roughness: 0.78 });
    const bellyMat = new THREE.MeshStandardMaterial({ color: 0xfff4e0, roughness: 0.8 });
    const noseMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3 });
    const collarMat = new THREE.MeshStandardMaterial({ color: 0xfa5252, roughness: 0.5 });
    const bellMat = new THREE.MeshStandardMaterial({ color: 0xffd43b, metalness: 0.5, roughness: 0.25 });

    // 胴体
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.38, 0.76), furMat);
    body.position.set(0, 0.42, 0);
    body.castShadow = true;
    g.add(body);

    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.3, 0.24), bellyMat);
    chest.position.set(0, 0.4, 0.32);
    g.add(chest);

    // 赤い首輪＆金の鈴
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.045, 8, 14), collarMat);
    collar.position.set(0, 0.54, 0.34);
    collar.rotation.x = 0.55;
    g.add(collar);
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), bellMat);
    bell.position.set(0, 0.43, 0.48);
    g.add(bell);

    // 頭（まるくてかわいい顔）
    const head = new THREE.Group();
    head.position.set(0, 0.72, 0.44);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 10), furMat);
    skull.castShadow = true;
    head.add(skull);

    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.2), bellyMat);
    snout.position.set(0, -0.05, 0.2);
    head.add(snout);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), noseMat);
    nose.position.set(0, -0.01, 0.3);
    head.add(nose);

    // 目＆三角耳
    [-0.1, 0.1].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), noseMat);
      eye.position.set(ex, 0.05, 0.22);
      head.add(eye);
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.19, 4), furMat);
      ear.position.set(ex * 1.45, 0.24, -0.02);
      ear.rotation.z = ex > 0 ? -0.25 : 0.25;
      head.add(ear);
    });
    g.add(head);

    // 4本の足
    const legs = [];
    [[-0.14, 0.24], [0.14, 0.24], [-0.14, -0.24], [0.14, -0.24]].forEach(([lx, lz]) => {
      const piv = new THREE.Group();
      piv.position.set(lx, 0.28, lz);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.28, 8), furMat);
      leg.position.y = -0.14;
      piv.add(leg);
      g.add(piv);
      legs.push(piv);
    });

    // ブンブン振るくるん尻尾
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.56, -0.38);
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.32, 8), furMat);
    tail.position.set(0, 0.14, -0.08);
    tail.rotation.x = -0.6;
    tailPivot.add(tail);
    g.add(tailPivot);

    return { group: g, legs, tailPivot, head };
  }

  /** 浮遊してついてくる「けんとミニロボ」の3Dモデル */
  function createRoboMesh() {
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x4dabf7, roughness: 0.3, metalness: 0.3 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });
    const faceMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 });
    const glowMat = new THREE.MeshStandardMaterial({ color: 0x63e6be, emissive: 0x38d9a9, emissiveIntensity: 1.4 });
    const propMat = new THREE.MeshStandardMaterial({ color: 0xffd43b, roughness: 0.3 });

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 14), bodyMat);
    body.position.y = 0.72;
    body.castShadow = true;
    g.add(body);

    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.365, 0.045, 8, 20), whiteMat);
    belt.rotation.x = Math.PI / 2;
    belt.position.y = 0.68;
    g.add(belt);

    // 顔ディスプレイ＆光る目
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.12), faceMat);
    visor.position.set(0, 0.76, 0.31);
    g.add(visor);
    [-0.1, 0.1].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), glowMat);
      eye.position.set(ex, 0.76, 0.37);
      g.add(eye);
    });

    // くるくる回る頭のプロペラ！
    const propGroup = new THREE.Group();
    propGroup.position.y = 1.18;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 6), whiteMat);
    stem.position.y = -0.06;
    const blade1 = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.03, 0.09), propMat);
    const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.03, 0.68), propMat);
    propGroup.add(stem, blade1, blade2);
    g.add(propGroup);

    // 足元ホバー光リング
    const hoverRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.035, 8, 16), glowMat);
    hoverRing.rotation.x = Math.PI / 2;
    hoverRing.position.y = 0.28;
    g.add(hoverRing);

    return { group: g, propGroup, hoverRing };
  }

  /** メダルショップ限定：かわいい茶トラねこ「たま」の3Dモデル */
  function createCatMesh() {
    const g = new THREE.Group();
    const furMat = new THREE.MeshStandardMaterial({ color: 0xf2a541, roughness: 0.72 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.75 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xfff8eb, roughness: 0.8 });
    const pinkMat = new THREE.MeshStandardMaterial({ color: 0xff8fab, roughness: 0.6 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.25 });
    const collarMat = new THREE.MeshStandardMaterial({ color: 0x38d9a9, roughness: 0.45 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.32, 0.72), furMat);
    body.position.set(0, 0.36, 0);
    body.castShadow = true;
    g.add(body);
    const belly = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.56), whiteMat);
    belly.position.set(0, 0.24, 0.04);
    g.add(belly);
    [-0.14, 0.06].forEach((sz) => {
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.09), stripeMat);
      st.position.set(0, 0.52, sz);
      g.add(st);
    });
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 8, 14), collarMat);
    collar.position.set(0, 0.48, 0.32);
    collar.rotation.x = 0.55;
    g.add(collar);

    const head = new THREE.Group();
    head.position.set(0, 0.62, 0.42);
    head.add(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.32, 0.34), furMat));
    const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.08), whiteMat);
    muzzle.position.set(0, -0.05, 0.18);
    head.add(muzzle);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), pinkMat);
    nose.position.set(0, -0.01, 0.21);
    head.add(nose);
    [-0.1, 0.1].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), darkMat);
      eye.position.set(ex, 0.04, 0.17);
      head.add(eye);
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.16, 4), furMat);
      ear.position.set(ex * 1.3, 0.22, 0.02);
      head.add(ear);
      const inEar = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.1, 4), pinkMat);
      inEar.position.set(ex * 1.3, 0.21, 0.045);
      head.add(inEar);
    });
    g.add(head);

    const legs = [];
    [[-0.12, 0.22], [0.12, 0.22], [-0.12, -0.22], [0.12, -0.22]].forEach(([lx, lz]) => {
      const piv = new THREE.Group();
      piv.position.set(lx, 0.22, lz);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.22, 8), furMat);
      leg.position.y = -0.11;
      piv.add(leg);
      g.add(piv);
      legs.push(piv);
    });

    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.44, -0.35);
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.42, 8), furMat);
    tail.position.set(0, 0.18, -0.08);
    tail.rotation.x = -0.45;
    tailPivot.add(tail);
    g.add(tailPivot);

    return { group: g, legs, tailPivot };
  }

  /** メダルショップ限定：空飛ぶ「プチドラゴン」の3Dモデル */
  function createDragonMesh() {
    const g = new THREE.Group();
    const scaleMat = new THREE.MeshStandardMaterial({ color: 0x20c997, roughness: 0.4 });
    const bellyMat = new THREE.MeshStandardMaterial({ color: 0xffe066, roughness: 0.5 });
    const wingMat = new THREE.MeshStandardMaterial({ color: 0x63e6be, emissive: 0x12b886, emissiveIntensity: 0.3, side: THREE.DoubleSide });
    const hornMat = new THREE.MeshStandardMaterial({ color: 0xffd43b, metalness: 0.35, roughness: 0.3 });
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.2 });

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), scaleMat);
    body.scale.set(0.95, 0.9, 1.35);
    body.position.set(0, 0.86, 0);
    g.add(body);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), bellyMat);
    belly.position.set(0, 0.78, 0.1);
    g.add(belly);

    const head = new THREE.Group();
    head.position.set(0, 1.08, 0.42);
    head.add(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.28, 0.38), scaleMat));
    [-0.1, 0.1].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), eyeMat);
      eye.position.set(ex, 0.04, 0.19);
      head.add(eye);
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.18, 6), hornMat);
      horn.position.set(ex * 1.1, 0.21, -0.04);
      horn.rotation.x = -0.35;
      head.add(horn);
    });
    g.add(head);

    const wingL = new THREE.Group();
    wingL.position.set(-0.24, 0.96, 0.04);
    const wlMesh = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.04, 0.34), wingMat);
    wlMesh.position.set(-0.26, 0, -0.04);
    wingL.add(wlMesh);
    const wingR = new THREE.Group();
    wingR.position.set(0.24, 0.96, 0.04);
    const wrMesh = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.04, 0.34), wingMat);
    wrMesh.position.set(0.26, 0, -0.04);
    wingR.add(wrMesh);
    g.add(wingL, wingR);

    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.56, 8), scaleMat);
    tail.rotation.x = -Math.PI * 0.45;
    tail.position.set(0, 0.84, -0.56);
    g.add(tail);

    return { group: g, wingL, wingR };
  }

  /** なでなでした時に頭にふわっと浮かぶピンクのハート演出 */
  function createHeartFx() {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: 0xff6b9d,
      emissive: 0xf06595,
      emissiveIntensity: 0.9,
      roughness: 0.3
    });
    const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), mat);
    s1.position.set(-0.09, 0.08, 0);
    const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), mat);
    s2.position.set(0.09, 0.08, 0);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.26, 8), mat);
    tip.rotation.z = Math.PI;
    tip.position.set(0, -0.08, 0);
    g.add(s1, s2, tip);
    g.visible = false;
    return g;
  }

  class CompanionPet {
    constructor(scene) {
      this.root = new THREE.Group();
      this.dog = createDogMesh();
      this.robo = createRoboMesh();
      this.cat = createCatMesh();
      this.dragon = createDragonMesh();
      this.heart = createHeartFx();
      this.root.add(this.dog.group, this.robo.group, this.cat.group, this.dragon.group, this.heart);
      scene.add(this.root);

      this.type = this._loadType();
      this.up = KenSphere.latLonToDir(9.8, 358.8);
      this.facing = new THREE.Vector3(0, 0, 1);
      this.altitude = 0;
      this.basePos = new THREE.Vector3(1.5, -3.5, -5.2);
      this.walkPhase = 0;
      this.happyTimer = 0;

      this.setPetType(this.type);
    }

    _loadType() {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved === 'dog' || saved === 'robo' || saved === 'cat' || saved === 'dragon' || saved === 'none') return saved;
      } catch (_) {}
      return 'dog';
    }

    setPetType(type) {
      this.type = type || 'dog';
      try { localStorage.setItem(STORAGE_KEY, this.type); } catch (_) {}
      this.dog.group.visible = (this.type === 'dog');
      this.robo.group.visible = (this.type === 'robo');
      this.cat.group.visible = (this.type === 'cat');
      this.dragon.group.visible = (this.type === 'dragon');
      this.root.visible = (this.type !== 'none');
    }

    /** なでなですると大喜びしてジャンプ＆くるっと一回転＆ハート！ */
    pat(isTreat) {
      if (this.type === 'none') return null;
      this.happyTimer = isTreat ? 2.6 : 1.4;
      if (this.type === 'dog') {
        KenAudio.playDogBark();
        return isTreat
          ? '🍖 ぽち「ワンワンッ！！」特製おやつを食べて大喜びしてるよ！'
          : '🐶 ぽち「ワンッ！ワンッ！」うれしそうにしっぽを振ってるよ！';
      }
      if (this.type === 'cat') {
        KenAudio.playCatMeow();
        return isTreat
          ? '🐟 たま「ニャ〜〜ン♪」特製おやつにゴロゴロ大よろこび！'
          : '🐱 たま「ニャ〜ン♪」しっぽを立ててスリスリしてるよ！';
      }
      if (this.type === 'dragon') {
        KenAudio.playDragonChirp();
        return isTreat
          ? '🔥 プチドラゴン「ギャオ〜♪」特製おやつで空中でクルクル宙返り！'
          : '🐉 プチドラゴン「キュルル♪」ツバサをパタパタ喜んでるよ！';
      }
      KenAudio.playRoboBeep();
      return isTreat
        ? '⚡ ミニロボ「ピピピポパ♪」特製エネルギーおやつでフルパワー！'
        : '🤖 ミニロボ「ピポパ♪」キラキラ喜んでクルッと回ったよ！';
    }

    /** 毎フレーム追従＆アニメーション更新 */
    update(dt, elapsed, player, elevRide, schoolInterior, houseInterior) {
      if (this.type === 'none') {
        this.root.visible = false;
        return;
      }
      this.root.scale.setScalar(player.worldMode === 'school-interior' ? 0.7 : (player.worldMode === 'house-interior' ? 0.78 : 1.0));

      // 1. 3D地中エレベーター乗車中：キャビン内のけんちゃんの隣にちょこんと乗る！
      if (elevRide && elevRide.active) {
        this.root.visible = true;
        const isFull = (elevRide.from !== 'core' && elevRide.to !== 'core');
        let rollAngle = 0;
        if (isFull) {
          rollAngle = (1 - THREE.MathUtils.smoothstep(elevRide.cabinY, -10, 10)) * Math.PI;
        } else if (elevRide.from === 'south' || elevRide.to === 'south') {
          rollAngle = Math.PI;
        }
        const qFlip = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), rollAngle);
        const offset = new THREE.Vector3(0.9, 0, 0.35).applyQuaternion(qFlip);
        this.root.position.set(0, elevRide.cabinY, 0).add(offset);
        this.root.quaternion.copy(qFlip);
        this._animateModel(dt, elapsed, false);
        return;
      }

      // 2. 総武線乗車中は車内に一緒に乗車
      if (player.ridingTrain) {
        this.root.visible = false;
        this.up.copy(player.up);
        this.altitude = player.altitude;
        return;
      }

      // 2.5. ヘリコプター飛行中：飛行ペット（ロボ・ドラゴン）は横を並走、ワンちゃん・ねこちゃんは機内でおとなしく同乗！
      if (player.worldMode === 'helicopter') {
        if (this.type === 'robo' || this.type === 'dragon') {
          this.root.visible = true;
          const pRight = new THREE.Vector3().crossVectors(player.up, player.facing).normalize();
          this.root.position.copy(player.up).multiplyScalar(R + player.altitude + 1.45 + Math.sin(elapsed * 4.5) * 0.22)
            .addScaledVector(pRight, 2.35)
            .addScaledVector(player.facing, -0.4);
          const xAxis = new THREE.Vector3().crossVectors(player.up, player.facing).normalize();
          const mat = new THREE.Matrix4().makeBasis(xAxis, player.up, player.facing);
          this.root.quaternion.setFromRotationMatrix(mat);
          this._animateModel(dt, elapsed, true);
        } else {
          this.root.visible = false;
          this.up.copy(player.up);
          this.altitude = player.altitude;
        }
        return;
      }

      this.root.visible = true;

      // 3. 高速道路マイカー運転中：オープンカーの横（ロボは空中並走、ワンちゃんは助手席横に寄り添う！）
      if (player.worldMode === 'highway-drive' && player.carObj) {
        const car = player.carObj.group;
        const right = new THREE.Vector3(1, 0, 0).applyQuaternion(car.quaternion);
        const up = new THREE.Vector3(0, 1, 0).applyQuaternion(car.quaternion);
        const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(car.quaternion);
        if (this.type === 'dog' || this.type === 'cat') {
          this.root.position.copy(car.position)
            .addScaledVector(up, 0.72)
            .addScaledVector(right, 0.52)
            .addScaledVector(fwd, -0.2);
        } else {
          this.root.position.copy(car.position)
            .addScaledVector(up, 1.35 + Math.sin(elapsed * 4) * 0.14)
            .addScaledVector(right, 1.45)
            .addScaledVector(fwd, -0.35);
        }
        this.root.quaternion.copy(car.quaternion);
        this._animateModel(dt, elapsed, true);
        return;
      }

      // 4. 秘密基地・小学校校内・けんちゃん家フラット床追従
      if (player.worldMode === 'secret-base' || player.worldMode === 'school-interior' || player.worldMode === 'house-interior') {
        const roomCtrl = player.worldMode === 'house-interior' ? houseInterior : (player.worldMode === 'school-interior' ? schoolInterior : null);
        const followDist = roomCtrl ? 1.15 : 1.6;
        const sideOff = roomCtrl ? 0.35 : 0.5;
        let targetX = player.basePos.x - player.facing.x * followDist + sideOff;
        let targetZ = player.basePos.z - player.facing.z * followDist + (roomCtrl ? 0.15 : 0.4);
        if (roomCtrl && !roomCtrl.isWalkable(targetX, targetZ)) {
          targetX = player.basePos.x - player.facing.x * 0.7;
          targetZ = player.basePos.z - player.facing.z * 0.7;
          if (!roomCtrl.isWalkable(targetX, targetZ)) {
            targetX = player.basePos.x;
            targetZ = player.basePos.z;
          }
        }
        const dx = targetX - this.basePos.x;
        const dz = targetZ - this.basePos.z;
        const dist = Math.hypot(dx, dz);
        let moving = false;
        if (dist > 7.5 || (roomCtrl && !roomCtrl.isWalkable(this.basePos.x, this.basePos.z))) {
          this.basePos.set(targetX, player.basePos.y, targetZ);
        } else if (dist > 0.35) {
          const step = Math.min(dist, dt * 6.8);
          const nx = this.basePos.x + (dx / dist) * step;
          const nz = this.basePos.z + (dz / dist) * step;
          if (roomCtrl) {
            const fixed = roomCtrl.resolvePos(this.basePos.x, this.basePos.z, nx, nz, 0);
            this.basePos.x = fixed.x;
            this.basePos.z = fixed.z;
          } else {
            this.basePos.x = nx;
            this.basePos.z = nz;
          }
          this.facing.set(dx / dist, 0, dz / dist);
          moving = true;
        }
        this.basePos.y = player.basePos.y;
        const happyY = this.happyTimer > 0 ? Math.abs(Math.sin(this.happyTimer * 9)) * 0.45 : 0;
        this.root.position.set(this.basePos.x, this.basePos.y + happyY, this.basePos.z);
        const xAxis = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), this.facing).normalize();
        const mat = new THREE.Matrix4().makeBasis(xAxis, new THREE.Vector3(0, 1, 0), this.facing);
        this.root.quaternion.setFromRotationMatrix(mat);
        this._animateModel(dt, elapsed, moving);
        return;
      }

      // 5. 球面地上・高速道路上の追従（プレイヤーの斜め後ろ約1.8mを追いかける）
      const pRight = new THREE.Vector3().crossVectors(player.up, player.facing).normalize();
      const targetPos = player.up.clone().multiplyScalar(R)
        .addScaledVector(player.facing, -1.65)
        .addScaledVector(pRight, 0.75);
      const targetDir = targetPos.normalize();
      const distArc = KenSphere.arcDistance(this.up, targetDir);

      let moving = false;
      if (distArc > 18) {
        // ワープや長距離移動時はすぐ近くに瞬間合流
        this.up.copy(targetDir);
        this.altitude = player.altitude;
      } else if (distArc > 0.35) {
        const followSpeed = Math.max(6.2, distArc * 3.4);
        const step = Math.min(distArc, followSpeed * dt);
        const moveVec = targetDir.clone().addScaledVector(this.up, -targetDir.dot(this.up));
        if (moveVec.lengthSq() > 1e-6) {
          moveVec.normalize();
          const axis = new THREE.Vector3().crossVectors(this.up, moveVec).normalize();
          const q = new THREE.Quaternion().setFromAxisAngle(axis, step / R);
          this.up.applyQuaternion(q).normalize();
          this.facing.lerp(moveVec, Math.min(1, dt * 10));
          this.facing.addScaledVector(this.up, -this.facing.dot(this.up)).normalize();
          moving = true;
        }
      } else {
        // 止まっている時はけんちゃんと同じ向き〜少し顔を向ける
        this.facing.lerp(player.facing, Math.min(1, dt * 5));
        this.facing.addScaledVector(this.up, -this.facing.dot(this.up)).normalize();
      }

      // 高架高速道路やホーム高さも含めて滑らかに追従
      const targetAlt = player.grounded ? player.altitude : Math.max(KenSphere.WorldRegistry.getGroundHeight(this.up, this.altitude), player.altitude * 0.45);
      this.altitude = THREE.MathUtils.lerp(this.altitude, targetAlt, Math.min(1, dt * 10));

      const happyY = this.happyTimer > 0 ? Math.abs(Math.sin(this.happyTimer * 9)) * 0.55 : 0;
      const xAxis = new THREE.Vector3().crossVectors(this.up, this.facing).normalize();
      const mat = new THREE.Matrix4().makeBasis(xAxis, this.up, this.facing);
      this.root.position.copy(this.up).multiplyScalar(R + this.altitude + happyY);
      this.root.quaternion.setFromRotationMatrix(mat);
      this._animateModel(dt, elapsed, moving);
    }

    _animateModel(dt, elapsed, moving) {
      if (this.happyTimer > 0) {
        this.happyTimer = Math.max(0, this.happyTimer - dt);
        this.heart.visible = true;
        this.heart.position.set(0, 1.45 + (1.4 - this.happyTimer) * 0.45, 0);
        this.heart.rotation.y = elapsed * 4;
      } else {
        this.heart.visible = false;
      }

      if (this.type === 'dog') {
        this.walkPhase += dt * (moving ? 14 : 3);
        const legSwing = moving ? Math.sin(this.walkPhase) * 0.65 : 0;
        this.dog.legs[0].rotation.x = legSwing;
        this.dog.legs[1].rotation.x = -legSwing;
        this.dog.legs[2].rotation.x = -legSwing;
        this.dog.legs[3].rotation.x = legSwing;
        this.dog.tailPivot.rotation.z = Math.sin(elapsed * (this.happyTimer > 0 ? 22 : 11)) * 0.55;
        this.dog.group.rotation.y = this.happyTimer > 0 ? (1.4 - this.happyTimer) * Math.PI * 2.5 : 0;
      } else if (this.type === 'cat') {
        this.walkPhase += dt * (moving ? 15 : 3);
        const legSwing = moving ? Math.sin(this.walkPhase) * 0.65 : 0;
        this.cat.legs[0].rotation.x = legSwing;
        this.cat.legs[1].rotation.x = -legSwing;
        this.cat.legs[2].rotation.x = -legSwing;
        this.cat.legs[3].rotation.x = legSwing;
        this.cat.tailPivot.rotation.z = Math.sin(elapsed * (this.happyTimer > 0 ? 20 : 8)) * 0.48;
        this.cat.group.rotation.y = this.happyTimer > 0 ? (1.4 - this.happyTimer) * Math.PI * 2.5 : 0;
      } else if (this.type === 'dragon') {
        const flap = Math.sin(elapsed * (this.happyTimer > 0 ? 24 : 13)) * 0.68;
        this.dragon.wingL.rotation.z = flap;
        this.dragon.wingR.rotation.z = -flap;
        this.dragon.group.position.y = Math.sin(elapsed * 4.5) * 0.14;
        this.dragon.group.rotation.y = this.happyTimer > 0 ? (1.4 - this.happyTimer) * Math.PI * 3 : 0;
      } else if (this.type === 'robo') {
        this.robo.propGroup.rotation.y = elapsed * 16;
        this.robo.group.position.y = Math.sin(elapsed * 4.2) * 0.12;
        this.robo.group.rotation.y = this.happyTimer > 0 ? (1.4 - this.happyTimer) * Math.PI * 3 : 0;
      }
    }
  }

  global.KenPet = {
    PET_LIST,
    CompanionPet
  };
})(window);
