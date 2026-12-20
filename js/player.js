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

    // 赤いポップなキャップ帽子（デフォルト衣装グループ）
    const defaultCapGroup = new THREE.Group();
    const capDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.385, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
      capMat
    );
    capDome.position.y = 0.03;
    capDome.castShadow = true;
    defaultCapGroup.add(capDome);

    const capBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.05, 14), capMat);
    capBrim.scale.set(0.95, 1, 0.72);
    capBrim.position.set(0, 0.1, 0.24);
    capBrim.rotation.x = 0.12;
    defaultCapGroup.add(capBrim);

    const capBadge = new THREE.Mesh(new THREE.CircleGeometry(0.09, 10), whiteMat);
    capBadge.position.set(0, 0.2, 0.365);
    capBadge.rotation.x = -0.3;
    defaultCapGroup.add(capBadge);
    headGroup.add(defaultCapGroup);

    // ===== きせかえ衣装3Dパーツ群（クエストごほうびで解放！） =====
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd43b, emissive: 0xfab005, emissiveIntensity: 0.45, metalness: 0.5, roughness: 0.25 });

    // 1. 👑 スターおうかん＆赤いひらひらマント (royal)
    const royalHead = new THREE.Group();
    const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.2, 10), goldMat);
    crownBase.position.y = 0.36;
    royalHead.add(crownBase);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 4), goldMat);
      tip.position.set(Math.cos(a) * 0.23, 0.52, Math.sin(a) * 0.23);
      royalHead.add(tip);
    }
    royalHead.visible = false;
    headGroup.add(royalHead);

    const royalCape = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.74, 0.06),
      new THREE.MeshStandardMaterial({ color: 0xe03131, roughness: 0.6 })
    );
    royalCape.position.set(0, 0.85, -0.36);
    royalCape.rotation.x = 0.22;
    royalCape.visible = false;
    animGroup.add(royalCape);

    // 2. 🚃 総武線 運転士さん制帽 (conductor)
    const conductorHead = new THREE.Group();
    const navyMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.5 });
    const condTop = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.22, 14), navyMat);
    condTop.position.y = 0.32;
    const condBand = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 14), stripeMat);
    condBand.position.y = 0.23;
    const condBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.04, 14), eyeMat);
    condBrim.scale.set(0.95, 1, 0.72);
    condBrim.position.set(0, 0.18, 0.24);
    conductorHead.add(condTop, condBand, condBrim);
    conductorHead.visible = false;
    headGroup.add(conductorHead);

    // 3. 👨‍🍳 ファミレス コックさん帽＆赤いスカーフ (chef)
    const chefHead = new THREE.Group();
    const chefBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.33, 0.22, 14), whiteMat);
    chefBase.position.y = 0.34;
    const chefPuff = new THREE.Mesh(new THREE.SphereGeometry(0.37, 14, 10), whiteMat);
    chefPuff.scale.set(1.05, 0.78, 1.05);
    chefPuff.position.y = 0.56;
    chefHead.add(chefBase, chefPuff);
    chefHead.visible = false;
    headGroup.add(chefHead);

    const chefScarf = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.06, 8, 16),
      new THREE.MeshStandardMaterial({ color: 0xff6b6b })
    );
    chefScarf.rotation.x = Math.PI / 2;
    chefScarf.position.y = 1.18;
    chefScarf.visible = false;
    animGroup.add(chefScarf);

    // 4. 🚀 うちゅうヒーローヘルメット＆光るオーラリング (hero)
    const heroHead = new THREE.Group();
    const visor = new THREE.Mesh(
      new THREE.SphereGeometry(0.44, 16, 14),
      new THREE.MeshStandardMaterial({ color: 0x74c0fc, transparent: true, opacity: 0.42, roughness: 0.1, metalness: 0.3 })
    );
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.28, 6), whiteMat);
    ant.position.set(0.34, 0.32, 0);
    const antOrb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), goldMat);
    antOrb.position.set(0.34, 0.48, 0);
    heroHead.add(visor, ant, antOrb);
    heroHead.visible = false;
    headGroup.add(heroHead);

    const heroAura = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.055, 8, 24),
      new THREE.MeshStandardMaterial({ color: 0x4dabf7, emissive: 0x339af0, emissiveIntensity: 1.2 })
    );
    heroAura.rotation.x = Math.PI / 2;
    heroAura.position.y = 0.12;
    heroAura.visible = false;
    animGroup.add(heroAura);

    // 5. 🏁 レーサーヘルメット＆ゴーグル (racer)
    const racerHead = new THREE.Group();
    const rDome = new THREE.Mesh(new THREE.SphereGeometry(0.41, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.65), whiteMat);
    rDome.position.y = 0.04;
    const rStripe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.35, 0.72), capMat);
    rStripe.position.set(0, 0.28, 0);
    const rGoggle = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.16, 0.12),
      new THREE.MeshStandardMaterial({ color: 0xff922b, emissive: 0xf76707, emissiveIntensity: 0.4, roughness: 0.2 })
    );
    rGoggle.position.set(0, 0.12, 0.36);
    racerHead.add(rDome, rStripe, rGoggle);
    racerHead.visible = false;
    headGroup.add(racerHead);

    // 6. 🌈 レインボー・スター周りの回転星飾り (rainbow)
    const rainbowOrbit = new THREE.Group();
    rainbowOrbit.position.y = 1.05;
    [0xff6b6b, 0xffd43b, 0x38d9a9, 0x4dabf7, 0xb197fc].forEach((col, i) => {
      const a = (i / 5) * Math.PI * 2;
      const st = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.11, 0),
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.9 })
      );
      st.position.set(Math.cos(a) * 0.72, Math.sin(i * 1.4) * 0.25, Math.sin(a) * 0.72);
      rainbowOrbit.add(st);
    });
    rainbowOrbit.visible = false;
    animGroup.add(rainbowOrbit);

    // ===== メダルショップ限定 3Dきせかえパーツ群 =====
    // 7. 🎒 がっこう ランドセル＆きいろ帽子 (schoolkid)
    const schoolCapMat = new THREE.MeshStandardMaterial({ color: 0xffd43b, roughness: 0.55 });
    const schoolHead = new THREE.Group();
    const sDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.39, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
      schoolCapMat
    );
    sDome.position.y = 0.03;
    const sBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.05, 14), schoolCapMat);
    sBrim.scale.set(0.95, 1, 0.72);
    sBrim.position.set(0, 0.1, 0.24);
    sBrim.rotation.x = 0.12;
    const sBand = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.03, 6, 18), whiteMat);
    sBand.rotation.x = Math.PI / 2;
    sBand.position.y = 0.1;
    schoolHead.add(sDome, sBrim, sBand);
    schoolHead.visible = false;
    headGroup.add(schoolHead);

    const randoseru = new THREE.Group();
    const randoMat = new THREE.MeshStandardMaterial({ color: 0xe03131, roughness: 0.35, metalness: 0.08 });
    const rBody = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.5, 0.24), randoMat);
    rBody.position.set(0, 0.96, -0.3);
    const rFlap = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.38, 0.05), randoMat);
    rFlap.position.set(0, 0.95, -0.43);
    const rClasp = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.06), goldMat);
    rClasp.position.set(0, 0.78, -0.45);
    const rRefl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.03), stripeMat);
    rRefl.position.set(0, 0.87, -0.45);
    randoseru.add(rBody, rFlap, rClasp, rRefl);
    randoseru.visible = false;
    animGroup.add(randoseru);

    // 8. 🥷 けんと しのびニンジャ (ninja)
    const ninjaMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 });
    const ninjaHead = new THREE.Group();
    const nHood = new THREE.Mesh(new THREE.SphereGeometry(0.39, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.72), ninjaMat);
    nHood.position.y = 0.02;
    const nBand = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.04, 8, 18), new THREE.MeshStandardMaterial({ color: 0xfa5252 }));
    nBand.rotation.x = Math.PI / 2;
    nBand.position.y = 0.13;
    const nPlate = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 0.06), goldMat);
    nPlate.position.set(0, 0.14, 0.37);
    ninjaHead.add(nHood, nBand, nPlate);
    ninjaHead.visible = false;
    headGroup.add(ninjaHead);

    const ninjaGear = new THREE.Group();
    const nScarf = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.065, 8, 16), new THREE.MeshStandardMaterial({ color: 0xfa5252 }));
    nScarf.rotation.x = Math.PI / 2;
    nScarf.position.y = 1.18;
    const nTail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.5, 0.05), new THREE.MeshStandardMaterial({ color: 0xfa5252 }));
    nTail.position.set(0.08, 0.96, -0.34);
    nTail.rotation.x = 0.35;
    const katana = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.05, 8), ninjaMat);
    katana.position.set(0, 0.95, -0.32);
    katana.rotation.z = -0.58;
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.24, 8), goldMat);
    hilt.position.set(0.27, 1.38, -0.32);
    hilt.rotation.z = -0.58;
    ninjaGear.add(nScarf, nTail, katana, hilt);
    ninjaGear.visible = false;
    animGroup.add(ninjaGear);

    // 9. 🦖 きょうりゅう きぐるみ (dino)
    const dinoMat = new THREE.MeshStandardMaterial({ color: 0x2f9e44, roughness: 0.65 });
    const dinoSpikeMat = new THREE.MeshStandardMaterial({ color: 0xffd43b, roughness: 0.45 });
    const dinoHead = new THREE.Group();
    const dHood = new THREE.Mesh(new THREE.SphereGeometry(0.41, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.65), dinoMat);
    dHood.position.y = 0.04;
    dinoHead.add(dHood);
    for (let i = 0; i < 4; i++) {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.19, 4), dinoSpikeMat);
      sp.position.set(0, 0.42 - i * 0.07, 0.12 - i * 0.18);
      sp.rotation.x = -0.35 - i * 0.35;
      dinoHead.add(sp);
    }
    dinoHead.visible = false;
    headGroup.add(dinoHead);

    const dinoTail = new THREE.Group();
    dinoTail.position.set(0, 0.65, -0.26);
    const dTailBody = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.68, 8), dinoMat);
    dTailBody.rotation.x = -Math.PI * 0.42;
    dTailBody.position.set(0, -0.05, -0.3);
    const dTailSp1 = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 4), dinoSpikeMat);
    dTailSp1.position.set(0, 0.07, -0.22);
    const dTailSp2 = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.1, 4), dinoSpikeMat);
    dTailSp2.position.set(0, 0.02, -0.4);
    dinoTail.add(dTailBody, dTailSp1, dTailSp2);
    dinoTail.visible = false;
    animGroup.add(dinoTail);

    // 🪂 便利アイテム「ふわっとパラシュート（2段ジャンプ滑空時だけ頭上にパッと開く！）」
    const parachuteGroup = new THREE.Group();
    parachuteGroup.position.y = 2.05;
    const chuteCanopy = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
      new THREE.MeshStandardMaterial({ color: 0xff6b9d, roughness: 0.5, side: THREE.DoubleSide })
    );
    chuteCanopy.position.y = 0.55;
    const chuteBand = new THREE.Mesh(
      new THREE.TorusGeometry(0.94, 0.06, 8, 24),
      new THREE.MeshStandardMaterial({ color: 0xffd43b })
    );
    chuteBand.rotation.x = Math.PI / 2;
    chuteBand.position.y = 0.48;
    parachuteGroup.add(chuteCanopy, chuteBand);
    [[-0.65, 0.5], [0.65, 0.5], [-0.65, -0.5], [0.65, -0.5]].forEach(([sx, sz]) => {
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.0, 4), whiteMat);
      cord.position.set(sx * 0.5, 0.05, sz * 0.5);
      cord.rotation.z = sx * 0.55;
      cord.rotation.x = -sz * 0.45;
      parachuteGroup.add(cord);
    });
    parachuteGroup.visible = false;
    animGroup.add(parachuteGroup);

    animGroup.add(headGroup);

    return {
      root,
      animGroup,
      legL,
      legR,
      armL,
      armR,
      headGroup,
      shirtMat,
      capMat,
      bag,
      parachuteGroup,
      costumes: {
        defaultCapGroup,
        royalHead,
        royalCape,
        conductorHead,
        chefHead,
        chefScarf,
        heroHead,
        heroAura,
        racerHead,
        rainbowOrbit,
        schoolHead,
        randoseru,
        ninjaHead,
        ninjaGear,
        dinoHead,
        dinoTail
      }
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

      // ワールドモード：'planet'（球面歩行） / 'secret-base'（中心ひみつきち） / 'school-interior'（小学校校内） / 'highway-drive'（高速ドライブ）
      this.worldMode = 'planet';
      this.basePos = new THREE.Vector3(0, -3.5, -5.2);
      this.boostTimer = 0; // 自販機ジュースのスピードブースト残り秒数

      // クエストごほうび：きせかえ＆便利アイテム状態
      this.currentCostume = 'default';
      this.items = {
        rocketShoes: false,
        coinMagnet: false,
        parachute: false,
        warpDevice: false,
        superTurbo: false,
        fireworkRemote: false
      };
      this.doubleJumpUsed = false;
      this.gliding = false;
      this.rainbowHue = 0;
      this.walkCarCooldown = 0;

      // メダルショップ特典（キラキラ星あしあと／スーパーバネぐつ／マイカー塗装）
      this.shopPerks = {
        starTrail: false,
        superSpring: false,
        carPaint: 'default'
      };
      this._trailPool = [];
      this._trailSpawnCd = 0;
      const trailGeo = new THREE.OctahedronGeometry(0.12, 0);
      const trailCols = [0xffd43b, 0xff6b9d, 0x74c0fc, 0x63e6be, 0xd0bfff];
      for (let i = 0; i < 20; i++) {
        const m = new THREE.Mesh(
          trailGeo,
          new THREE.MeshBasicMaterial({ color: trailCols[i % trailCols.length], transparent: true, opacity: 0.9 })
        );
        m.visible = false;
        scene.add(m);
        this._trailPool.push({ mesh: m, life: 0, maxLife: 0.75, vel: new THREE.Vector3() });
      }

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
      this.mesh.scale.setScalar(1.0);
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

    /** けんちゃん小学校の3D校内へ入場する */
    enterSchoolInterior(x, z, dirX, dirZ) {
      this.ridingTrain = null;
      this.worldMode = 'school-interior';
      this.mesh.scale.setScalar(0.68); // 教室やドア・クラスメイトにぴったりの小学生サイズ！
      this.basePos.set(x || 0, 0, z !== undefined ? z : -1.6);
      this.up.set(0, 1, 0);
      this.facing.set(dirX || 0, 0, dirZ !== undefined ? dirZ : -1).normalize();
      this.camForward.copy(this.facing);
      this.camPitch = 0.08;
      this.altitude = 0;
      this.velY = 0;
      this.grounded = true;
      this.doubleJumpUsed = false;
      this.gliding = false;
      this.mesh.visible = true;
      this._syncTransform();
    }

    /** 🏠 けんちゃん家（3Dマイルーム）へ入場する */
    enterHouseInterior(x, z, dirX, dirZ) {
      this.ridingTrain = null;
      this.worldMode = 'house-interior';
      this.mesh.scale.setScalar(0.78);
      this.basePos.set(x || 0, 0, z !== undefined ? z : 2.35);
      this.up.set(0, 1, 0);
      this.facing.set(dirX || 0, 0, dirZ !== undefined ? dirZ : -1).normalize();
      this.camForward.copy(this.facing);
      this.camPitch = 0.14;
      this.altitude = 0;
      this.velY = 0;
      this.grounded = true;
      this.doubleJumpUsed = false;
      this.gliding = false;
      this.mesh.visible = true;
      this._syncTransform();
    }

    /** 地上の指定位置（エレベーター乗り場前・学校前・ツインタワー屋上など）へワープ到着する */
    teleportToPlanet(entryDir, forwardDir, altOverride) {
      this.ridingTrain = null;
      this.worldMode = 'planet';
      this.mesh.scale.setScalar(1.0);
      this.up.copy(entryDir).normalize();
      const targetAlt = altOverride !== undefined ? altOverride : 0.2;
      this.up = KenSphere.WorldRegistry.resolveCollisions(this.up, 0.5, targetAlt);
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
      this.altitude = altOverride !== undefined
        ? Math.max(altOverride, KenSphere.WorldRegistry.getGroundHeight(this.up, altOverride + 0.5))
        : KenSphere.WorldRegistry.getGroundHeight(this.up, 0.5);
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
      this.mesh.scale.setScalar(1.0);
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

    /** きせかえ衣装を適用する（見た目チェンジ！） */
    applyCostume(costumeId) {
      this.currentCostume = costumeId || 'default';
      const c = this.parts.costumes;
      c.defaultCapGroup.visible = (costumeId === 'default' || costumeId === 'rainbow');
      c.royalHead.visible = (costumeId === 'royal');
      c.royalCape.visible = (costumeId === 'royal');
      c.conductorHead.visible = (costumeId === 'conductor');
      c.chefHead.visible = (costumeId === 'chef');
      c.chefScarf.visible = (costumeId === 'chef');
      c.heroHead.visible = (costumeId === 'hero');
      c.heroAura.visible = (costumeId === 'hero');
      c.racerHead.visible = (costumeId === 'racer');
      c.rainbowOrbit.visible = (costumeId === 'rainbow');
      c.schoolHead.visible = (costumeId === 'schoolkid');
      c.randoseru.visible = (costumeId === 'schoolkid');
      c.ninjaHead.visible = (costumeId === 'ninja');
      c.ninjaGear.visible = (costumeId === 'ninja');
      c.dinoHead.visible = (costumeId === 'dino');
      c.dinoTail.visible = (costumeId === 'dino');
      if (this.parts.bag) {
        this.parts.bag.visible = (costumeId !== 'royal' && costumeId !== 'schoolkid' && costumeId !== 'ninja' && costumeId !== 'dino');
      }

      // 衣装に合わせたTシャツカラー
      const shirtColors = {
        default: 0x339af0,
        royal: 0x7048e8,
        conductor: 0x1e3a8a,
        chef: 0xffffff,
        hero: 0x22b8cf,
        racer: 0xfa5252,
        rainbow: 0xff6b9d,
        schoolkid: 0x339af0,
        ninja: 0x1e293b,
        dino: 0x2f9e44
      };
      this.parts.shirtMat.color.setHex(shirtColors[costumeId] || 0x339af0);
      this.parts.capMat.color.setHex(costumeId === 'rainbow' ? 0xffd43b : 0xfa5252);

      // レーサー衣装またはスーパーターボ所持時はマイカーをゴールデン・スポーツカーに！
      this._refreshCarPaint();
    }

    /** 所持している便利アイテム群を同期する */
    setItems(itemFlags) {
      Object.assign(this.items, itemFlags || {});
      this._refreshCarPaint();
    }

    /** メダルショップ特典（キラキラ足あと／スーパーバネぐつ／マイカーカラー）を同期する */
    setShopPerks(perks) {
      Object.assign(this.shopPerks, perks || {});
      this._refreshCarPaint();
    }

    /** スーパーターボ／レーサー衣装／ショップ塗装をマイカーに反映 */
    _refreshCarPaint() {
      if (!this.carObj || !this.carObj.group) return;
      const paint = this.shopPerks.carPaint || 'default';
      const paintMap = {
        blue: 0x228be6,
        emerald: 0x12b886,
        pink: 0xf06595
      };
      const isGold = (paint === 'default') && (this.currentCostume === 'racer' || this.items.superTurbo);
      const bodyMesh = this.carObj.group.children[0];
      if (bodyMesh && bodyMesh.material && bodyMesh.material.color && paint !== 'rainbow') {
        bodyMesh.material.color.setHex(paintMap[paint] || (isGold ? 0xffd43b : 0xfa5252));
      }
      this.carObj.flames.forEach((f) => {
        if (f.material && f.material.color) {
          f.material.color.setHex(paint === 'emerald' ? 0x63e6be : (paint === 'pink' ? 0xff87ab : (this.items.superTurbo ? 0xffd43b : 0x4dabf7)));
        }
      });
    }

    /** ジャンプを発動（🪂パラシュート所持時は空中で2段ジャンプ＆ふわっと滑空！） */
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
      const isIndoor = (this.worldMode === 'school-interior' || this.worldMode === 'house-interior');
      if (this.grounded) {
        const springMult = (!isIndoor && this.shopPerks.superSpring) ? 1.28 : 1.0;
        this.velY = isIndoor ? 7.4 : (JUMP_VEL * springMult);
        this.grounded = false;
        this.doubleJumpUsed = false;
        this.gliding = false;
        this.squash = 1.24;
        if (springMult > 1) KenAudio.playBoing();
        else KenAudio.playJump();
        return true;
      }
      // 便利アイテム「🪂 ふわっとパラシュート」による空中2段ジャンプ＆滑空（屋外のみ）
      if (this.items.parachute && !this.doubleJumpUsed && !isIndoor) {
        this.velY = JUMP_VEL * 0.92;
        this.doubleJumpUsed = true;
        this.gliding = true;
        this.squash = 1.2;
        KenAudio.playSuperJump();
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
    update(dt, input, cameraMode, secretBase, schoolInterior, houseInterior) {
      if (this.boostTimer > 0) this.boostTimer = Math.max(0, this.boostTimer - dt);

      // マイカーでの防音ガラス高速道路ドライブモード！
      if (this.worldMode === 'highway-drive' && this.driveHwy) {
        const isTurbo = !!input.dash;
        const superBoost = this.items.superTurbo ? 1.26 : 1.0;
        const maxSpd = (isTurbo ? 45 : 31) * superBoost;
        const accel = (isTurbo ? 28 : 19) * superBoost;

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

        if (this.shopPerks.carPaint === 'rainbow') {
          this.rainbowHue = (this.rainbowHue + dt * 0.45) % 1;
          const bodyMesh = this.carObj.group.children[0];
          if (bodyMesh && bodyMesh.material && bodyMesh.material.color && bodyMesh.material.color.setHSL) {
            bodyMesh.material.color.setHSL(this.rainbowHue, 0.85, 0.56);
          }
        }
        this.mesh.visible = cameraMode !== 'first';
        this._syncHighwayTransform();
        this._updateStarTrail(dt, false);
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

      // けんちゃん小学校 3D校内 ＆ 🏠 けんちゃん家（マイルーム）フラット床モードの歩行・ジャンプ処理
      if (this.worldMode === 'school-interior' || this.worldMode === 'house-interior') {
        const isHouse = this.worldMode === 'house-interior';
        const roomCtrl = isHouse ? houseInterior : schoolInterior;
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
          const shoeBonus = (this.items.rocketShoes ? 1.15 : 1.0) * (this.boostTimer > 0 ? 1.32 : 1.0);
          const speed = (input.dash ? 7.8 : 4.2) * shoeBonus * moveMag;
          const ox = this.basePos.x;
          const oz = this.basePos.z;
          const nx = ox + moveDir.x * speed * dt;
          const nz = oz + moveDir.z * speed * dt;
          if (roomCtrl) {
            const fixed = roomCtrl.resolvePos(ox, oz, nx, nz, this.altitude);
            this.basePos.x = fixed.x;
            this.basePos.z = fixed.z;
          } else {
            this.basePos.x = nx;
            this.basePos.z = nz;
          }
          this.facing.lerp(moveDir, Math.min(1, dt * 14));
          this.facing.y = 0;
          if (this.facing.lengthSq() > 1e-6) this.facing.normalize();
          this.walkPhase += dt * (input.dash ? 15.0 : 10.5) * moveMag;
          if (this.grounded) KenAudio.playStep(input.dash);
        } else {
          this.walkPhase = THREE.MathUtils.lerp(this.walkPhase, Math.round(this.walkPhase / Math.PI) * Math.PI, Math.min(1, dt * 8));
        }

        // 屋内ジャンプ物理（トランポリン＆すず＆ベッド跳ねにぴったりの高さ・天井クランプ付き）
        const maxAlt = isHouse ? 2.0 : 1.74;
        if (!this.grounded || this.altitude > 0.01) {
          this.velY -= 20.0 * dt;
          this.altitude += this.velY * dt;
          if (this.altitude > maxAlt) {
            this.altitude = maxAlt;
            if (this.velY > 0) this.velY = 0;
          }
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
        const boostMult = (this.boostTimer > 0 ? 1.38 : 1.0) * (this.items.rocketShoes ? 1.28 : 1.0);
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

      // 垂直方向（ジャンプ・重力・パラシュート滑空・ホーム段差）
      const groundH = KenSphere.WorldRegistry.getGroundHeight(this.up, this.altitude);
      if (!this.grounded || this.altitude > groundH + 0.02) {
        const effGrav = (this.gliding && this.velY < 0) ? GRAVITY * 0.26 : GRAVITY;
        this.velY -= effGrav * dt;
        if (this.gliding && this.velY < -3.2) this.velY = -3.2;
        this.altitude += this.velY * dt;
        if (this.altitude <= groundH) {
          this.altitude = groundH;
          if (!this.grounded && this.velY < -3.0) {
            this.squash = 0.78;
            KenAudio.playLand();
          }
          this.velY = 0;
          this.grounded = true;
          this.doubleJumpUsed = false;
          this.gliding = false;
        } else {
          this.grounded = false;
        }
      } else {
        this.altitude = THREE.MathUtils.lerp(this.altitude, groundH, Math.min(1, dt * 18));
        this.velY = 0;
        this.grounded = true;
        this.doubleJumpUsed = false;
        this.gliding = false;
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

      // パラシュート＆特殊きせかえアニメーション更新
      if (this.parts.parachuteGroup) {
        this.parts.parachuteGroup.visible = !!(this.gliding && !this.grounded);
      }
      if (this.parts.costumes) {
        if (this.parts.costumes.heroAura.visible) {
          this.parts.costumes.heroAura.rotation.z += dt * 2.5;
        }
        if (this.parts.costumes.rainbowOrbit.visible) {
          this.parts.costumes.rainbowOrbit.rotation.y += dt * 2.8;
          this.rainbowHue = (this.rainbowHue + dt * 0.35) % 1;
          if (this.parts.shirtMat.color.setHSL) {
            this.parts.shirtMat.color.setHSL(this.rainbowHue, 0.85, 0.6);
          }
        }
        if (this.parts.costumes.dinoTail && this.parts.costumes.dinoTail.visible) {
          this.parts.costumes.dinoTail.rotation.y = Math.sin(this.walkPhase * 1.4 + performance.now() * 0.004) * 0.38;
        }
      }
      this._updateStarTrail(dt, isMoving && !this.ridingTrain);
    }

    /** ショップ特典「✨ キラキラ星あしあと」パーティクル更新 */
    _updateStarTrail(dt, shouldSpawn) {
      if (!this._trailPool) return;
      if (this._trailSpawnCd > 0) this._trailSpawnCd -= dt;
      if (shouldSpawn && this.shopPerks.starTrail && this._trailSpawnCd <= 0) {
        this._trailSpawnCd = 0.09;
        for (let i = 0; i < this._trailPool.length; i++) {
          const p = this._trailPool[i];
          if (p.life <= 0) {
            const wp = this.getWorldPosition();
            const sc = (this.worldMode === 'school-interior' || this.worldMode === 'house-interior') ? 0.65 : 1.0;
            p.mesh.position.copy(wp)
              .addScaledVector(this.up, 0.16 * sc)
              .addScaledVector(this.facing, -0.35 * sc);
            p.vel.copy(this.up).multiplyScalar((0.75 + Math.random() * 0.5) * sc);
            p.mesh.scale.setScalar(sc);
            p.mesh.visible = true;
            p.life = p.maxLife;
            break;
          }
        }
      }
      for (let i = 0; i < this._trailPool.length; i++) {
        const p = this._trailPool[i];
        if (p.life <= 0) continue;
        p.life -= dt;
        if (p.life <= 0) {
          p.mesh.visible = false;
          continue;
        }
        const ratio = p.life / p.maxLife;
        p.mesh.position.addScaledVector(p.vel, dt);
        p.mesh.rotation.y += dt * 5;
        p.mesh.rotation.x += dt * 4;
        p.mesh.material.opacity = ratio;
        const sc = ((this.worldMode === 'school-interior' || this.worldMode === 'house-interior') ? 0.65 : 1.0) * (0.4 + ratio * 0.75);
        p.mesh.scale.setScalar(sc);
      }
    }

    /** 3Dメッシュの位置・クォータニオン・足元影を反映 */
    _syncTransform() {
      const xAxis = new THREE.Vector3().crossVectors(this.up, this.facing).normalize();
      const mat = new THREE.Matrix4().makeBasis(xAxis, this.up, this.facing);
      this.mesh.quaternion.setFromRotationMatrix(mat);

      if (this.worldMode === 'secret-base' || this.worldMode === 'school-interior' || this.worldMode === 'house-interior') {
        this.mesh.position.set(this.basePos.x, this.basePos.y + this.altitude, this.basePos.z);
        this.dropShadow.visible = !this.ridingTrain;
        this.dropShadow.position.set(this.basePos.x, this.basePos.y + 0.03, this.basePos.z);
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

    /** 徒歩で高架高速道路上を歩いているときのAI走行車とのポヨン接触チェック */
    checkHighwayPedestrianBounce(dt, highway) {
      if (this.walkCarCooldown > 0) this.walkCarCooldown -= dt;
      if (this.worldMode !== 'planet' || this.ridingTrain || !highway) return;
      if (this.altitude < KenInfra.HWY_ALT - 0.6 || this.altitude > KenInfra.HWY_ALT + 1.4) return;
      if (this.walkCarCooldown > 0) return;

      const myPos = this.getWorldPosition();
      const list = highway.vehicles || [];
      for (let i = 0; i < list.length; i++) {
        if (myPos.distanceTo(list[i].mesh.position) < 1.85) {
          this.velY = 8.2;
          this.grounded = false;
          this.walkCarCooldown = 0.85;
          KenAudio.playBoing();
          break;
        }
      }
    }

    /** 現在のワールド3D座標（足元） */
    getWorldPosition() {
      if (this.worldMode === 'secret-base' || this.worldMode === 'school-interior' || this.worldMode === 'house-interior') {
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
