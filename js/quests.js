/* =========================================================
   けんと星 - おつかいクエスト＆きせかえ・便利アイテム管理モジュール
   ========================================================= */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'kento-hoshi-quests-v1';
  const R = KenSphere.PLANET_RADIUS;

  /** きせかえ（見た目チェンジ）カタログ */
  const COSTUMES = [
    { id: 'default',   icon: '🧢', name: 'ふつうのけんちゃん',   desc: 'おなじみの赤いキャップと黄色リュック' },
    { id: 'royal',     icon: '👑', name: 'スターおうかん＆マント', desc: 'キラキラ金の王冠と赤いひらひらマント！' },
    { id: 'conductor', icon: '🚃', name: '総武線 うんてんし',     desc: 'カナリアイエロー帯の運転士さん帽子！' },
    { id: 'chef',      icon: '👨‍🍳', name: 'ファミレス コックさん', desc: 'ふわふわ白いコック帽と赤いスカーフ！' },
    { id: 'hero',      icon: '🚀', name: 'うちゅうヒーロー',      desc: '宇宙ヘルメット＆足元に光るスターオーラ！' },
    { id: 'racer',     icon: '🏁', name: 'ゴールデンレーサー',    desc: 'レーサー帽＆マイカーが金色に進化！' },
    { id: 'rainbow',   icon: '🌈', name: 'レインボーけんちゃん',  desc: '体が虹色に光り、星がまわりをくるくる！' }
  ];

  /** 便利アイテムカタログ */
  const ITEMS = [
    { id: 'rocketShoes',    icon: '👟', name: 'ロケットスニーカー',   desc: '歩く・ダッシュの速さが ずっとアップ！' },
    { id: 'coinMagnet',     icon: '🧲', name: 'コインマグネット',     desc: '近くのほしコインを自動でシュッと吸いよせる！' },
    { id: 'parachute',      icon: '🪂', name: 'ふわっとパラシュート', desc: '空中でジャンプすると2段ジャンプ＆ゆっくり滑空！' },
    { id: 'warpDevice',     icon: '📡', name: 'どこでもワープ装置',   desc: '⭐スポット手帳から好きな場所へ一発ワープ！' },
    { id: 'superTurbo',     icon: '⚡', name: 'スーパーターボ',       desc: '高速ドライブが黄金炎＆180km/hにパワーアップ！' },
    { id: 'fireworkRemote', icon: '🎆', name: 'どこでも花火リモコン', desc: '右上の🎆ボタンでいつでも空へ3D花火を打ち上げ！' }
  ];

  /** 全6つのおつかいクエスト定義 */
  const QUESTS = [
    {
      id: 'q_onigiri',
      icon: '🍙',
      title: 'コンビニおにぎり おつかい！',
      steps: [
        { targetId: 'conbini-1', locationName: 'コンビニ けんマート', guide: 'コンビニで おにぎりを受け取ろう！', btnText: '🍙 おにぎりセットを受け取る！' },
        { targetId: 'kenchan-house', locationName: 'けんちゃん家', guide: 'けんちゃん家へ おにぎりを届けよう！', btnText: '🎁 けんちゃん家に とどける！' }
      ],
      rewardCostume: 'royal',
      rewardItem: 'rocketShoes',
      coinReward: 15
    },
    {
      id: 'q_letter',
      icon: '📮',
      title: 'けんちゃん駅へ おてがみ配達！',
      steps: [
        { targetId: 'kenchan-house', locationName: 'けんちゃん家', guide: 'けんちゃん家で お手紙を受け取ろう！', btnText: '✉️ だいじなお手紙を受け取る！' },
        { targetId: 'st-kenchan', locationName: 'けんちゃん駅', guide: 'けんちゃん駅へ お手紙を届けよう！', btnText: '📮 けんちゃん駅に とどける！' }
      ],
      rewardCostume: 'conductor',
      rewardItem: 'coinMagnet',
      coinReward: 15
    },
    {
      id: 'q_parfait',
      icon: '🍨',
      title: 'ファミレスから小学校へ 差し入れ！',
      steps: [
        { targetId: 'famires-1', locationName: 'ファミレス けんちゃんズ', guide: 'ファミレスで パフェを受け取ろう！', btnText: '🍨 スペシャルパフェを受け取る！' },
        { targetId: 'school', locationName: 'けんちゃん小学校', guide: 'けんちゃん小学校へ 届けよう！', btnText: '🎁 小学校に とどける！' }
      ],
      rewardCostume: 'chef',
      rewardItem: 'parachute',
      coinReward: 20
    },
    {
      id: 'q_crystal',
      icon: '💎',
      title: 'ひみつきちへ 結晶をとどけよう！',
      steps: [
        { targetId: 'park-north', locationName: 'けんちゃん北公園', guide: '北公園で ひかる結晶をひろおう！', btnText: '💎 ひかる結晶を ひろう！' },
        { targetId: 'secret-base', locationName: 'ひみつきち（星の中心）', guide: 'エレベーターで ひみつきち司令台へ！', btnText: '✨ 司令台に 結晶をセット！', inSecretBase: true }
      ],
      rewardCostume: 'hero',
      rewardItem: 'warpDevice',
      coinReward: 25
    },
    {
      id: 'q_turbo',
      icon: '🔋',
      title: '高速ICへ ターボパーツ配達！',
      steps: [
        { targetId: 'conbini-2', locationName: 'けんマート みなみ店', guide: 'うらがわの みなみ店でパーツ受取！', btnText: '🔋 ターボ電池を受け取る！' },
        { targetId: 'ic-south', locationName: 'けんとみなみIC', guide: 'けんとみなみICへ パーツを届けよう！', btnText: '🚗 ターボ電池を とどける！' }
      ],
      rewardCostume: 'racer',
      rewardItem: 'superTurbo',
      coinReward: 25
    },
    {
      id: 'q_festival',
      icon: '🎆',
      title: 'けんと星 おまつり大作戦！',
      steps: [
        { targetId: 'park-south', locationName: 'けんちゃん南公園', guide: '南公園で おまつり花火玉を受け取ろう！', btnText: '🧨 おまつり花火玉を受け取る！' },
        { targetId: 'st-kenchan', locationName: 'けんちゃん駅 まえ', guide: 'けんちゃん駅へ 花火玉を届けよう！', btnText: '🎆 おまつり花火を とどける！' }
      ],
      rewardCostume: 'rainbow',
      rewardItem: 'fireworkRemote',
      coinReward: 30
    }
  ];

  /** 遠くからでもひと目で分かる「おつかい光のビーム柱＆プレゼント箱」3Dマーカーを生成 */
  function createQuestBeaconMesh() {
    const g = new THREE.Group();

    // 空高く伸びる半透明ゴールドの光柱
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xffd43b,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.35, 22, 16, 1, true), beamMat);
    beam.position.y = 11;
    g.add(beam);

    // 地面の光るリング
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xffd43b, transparent: true, opacity: 0.9 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.12, 8, 24), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.25;
    g.add(ring);

    // くるくる浮かぶ赤いリボン付きプレゼント箱！
    const gift = new THREE.Group();
    gift.position.y = 2.0;
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.95, 0.95),
      new THREE.MeshStandardMaterial({ color: 0xffd43b, emissive: 0xfab005, emissiveIntensity: 0.65, roughness: 0.3 })
    );
    const rib1 = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 1.0, 0.22),
      new THREE.MeshStandardMaterial({ color: 0xfa5252, emissive: 0xe03131, emissiveIntensity: 0.45 })
    );
    const rib2 = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 1.0, 1.0),
      new THREE.MeshStandardMaterial({ color: 0xfa5252, emissive: 0xe03131, emissiveIntensity: 0.45 })
    );
    gift.add(box, rib1, rib2);
    g.add(gift);

    g.visible = false;
    return { group: g, gift: gift, ring: ring, beam: beam };
  }

  class QuestManager {
    constructor(surfaceGroup, secretBaseGroup) {
      this.state = this._loadState();
      this.surfaceBeacon = createQuestBeaconMesh();
      this.baseBeacon = createQuestBeaconMesh();
      this.baseBeacon.beam.scale.set(0.6, 0.35, 0.6);
      this.baseBeacon.beam.position.y = 4;
      this.baseBeacon.group.position.set(0, KenSecretBase.FLOOR_Y, 2.9);

      if (surfaceGroup) surfaceGroup.add(this.surfaceBeacon.group);
      if (secretBaseGroup) secretBaseGroup.add(this.baseBeacon.group);

      this.onChange = null;
      this.onQuestComplete = null;
      this._refreshBeaconPlacement();
    }

    _loadState() {
      const def = {
        completed: [],
        activeId: QUESTS[0].id,
        step: 0,
        unlockedCostumes: ['default'],
        equippedCostume: 'default',
        unlockedItems: []
      };
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const p = JSON.parse(raw);
          if (p) {
            if (Array.isArray(p.completed)) def.completed = p.completed;
            if (p.activeId !== undefined) def.activeId = p.activeId;
            if (typeof p.step === 'number') def.step = p.step;
            if (Array.isArray(p.unlockedCostumes)) def.unlockedCostumes = p.unlockedCostumes;
            if (p.equippedCostume) def.equippedCostume = p.equippedCostume;
            if (Array.isArray(p.unlockedItems)) def.unlockedItems = p.unlockedItems;
          }
        }
      } catch (_) {}
      // 未設定で未クリアがある場合は最初の未クリアを自動アクティブ化
      if (!def.activeId) {
        const next = QUESTS.find((q) => !def.completed.includes(q.id));
        if (next) def.activeId = next.id;
      }
      return def;
    }

    _saveState() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      } catch (_) {}
    }

    getActiveQuest() {
      if (!this.state.activeId) return null;
      return QUESTS.find((q) => q.id === this.state.activeId) || null;
    }

    getCurrentStep() {
      const q = this.getActiveQuest();
      if (!q) return null;
      return q.steps[this.state.step] || null;
    }

    getItemFlags() {
      const flags = {};
      ITEMS.forEach((it) => {
        flags[it.id] = this.state.unlockedItems.includes(it.id);
      });
      return flags;
    }

    hasItem(itemId) {
      return this.state.unlockedItems.includes(itemId);
    }

    /** ランドマークIDから球面方向ベクトルを取得 */
    _findLandmarkDir(id) {
      const list = KenSphere.WorldRegistry.landmarks;
      for (let i = 0; i < list.length; i++) {
        if (list[i].id === id) return list[i].dir.clone();
      }
      return null;
    }

    /** 現在のクエスト目標位置（地上 or 秘密基地）を返す */
    getCurrentTargetInfo(playerWorldMode) {
      const step = this.getCurrentStep();
      if (!step) return null;

      if (step.inSecretBase) {
        if (playerWorldMode === 'secret-base') {
          return { inSecretBase: true, x: 0, z: 2.9, radius: 3.4, step };
        }
        // 地上にいるときは最寄りのエレベーター塔へ案内！
        const elevDir = this._findLandmarkDir('elev-north');
        return { inSecretBase: false, redirectElevator: true, dir: elevDir, radius: 0, step };
      }

      const dir = this._findLandmarkDir(step.targetId);
      if (!dir) return null;
      return { inSecretBase: false, redirectElevator: false, dir, radius: 11.5, step };
    }

    /** 3D光の柱マーカーを現在目標の位置へ配置 */
    _refreshBeaconPlacement() {
      const step = this.getCurrentStep();
      if (!step) {
        this.surfaceBeacon.group.visible = false;
        this.baseBeacon.group.visible = false;
        return;
      }

      if (step.inSecretBase) {
        this.baseBeacon.group.visible = true;
        // 地上ではエレベーター塔を目立たせる
        const elevDir = this._findLandmarkDir('elev-north');
        if (elevDir) {
          KenSphere.placeOnSphere(this.surfaceBeacon.group, elevDir, 0, 0);
          this.surfaceBeacon.group.visible = true;
        }
      } else {
        this.baseBeacon.group.visible = false;
        const dir = this._findLandmarkDir(step.targetId);
        if (dir) {
          KenSphere.placeOnSphere(this.surfaceBeacon.group, dir, 0, 0);
          this.surfaceBeacon.group.visible = true;
        } else {
          this.surfaceBeacon.group.visible = false;
        }
      }
    }

    /** 毎フレームの光柱＆プレゼント箱アニメーション */
    update(dt, elapsed) {
      [this.surfaceBeacon, this.baseBeacon].forEach((b) => {
        if (!b.group.visible) return;
        b.gift.rotation.y = elapsed * 1.8;
        b.gift.position.y = 2.0 + Math.sin(elapsed * 3.0) * 0.25;
        b.ring.rotation.z = elapsed * 1.5;
        b.beam.material.opacity = 0.2 + Math.sin(elapsed * 3.5) * 0.06;
      });
    }

    /** プレイヤーが現在のおつかい目標の実行範囲内にいるか判定 */
    checkActionAvailable(player) {
      const q = this.getActiveQuest();
      const step = this.getCurrentStep();
      if (!q || !step) return null;
      if (player.ridingTrain || player.worldMode === 'highway-drive') return null;

      if (step.inSecretBase) {
        if (player.worldMode !== 'secret-base') return null;
        const d = Math.hypot(player.basePos.x - 0, player.basePos.z - 2.9);
        if (d < 4.4) return { quest: q, step };
        return null;
      }

      if (step.targetId === 'school' && player.worldMode === 'school-interior') {
        return { quest: q, step };
      }
      if (step.targetId === 'kenchan-house' && player.worldMode === 'house-interior') {
        return { quest: q, step };
      }

      if (player.worldMode !== 'planet') return null;
      const dir = this._findLandmarkDir(step.targetId);
      if (!dir) return null;
      if (KenSphere.arcDistance(player.up, dir) < 11.5) {
        return { quest: q, step };
      }
      return null;
    }

    /** おつかいアクション（受け取る／とどける）を実行！ */
    advanceActiveQuest() {
      const q = this.getActiveQuest();
      if (!q) return null;

      if (this.state.step === 0) {
        // ステップ1（受け取り）完了 → 配達ステップへ！
        this.state.step = 1;
        this._saveState();
        this._refreshBeaconPlacement();
        KenAudio.playCorrect();
        if (this.onChange) this.onChange();
        return { type: 'step', quest: q, nextStep: q.steps[1] };
      }

      // ステップ2（配達）完了 → クエストクリア＆ごほうび獲得！
      if (!this.state.completed.includes(q.id)) {
        this.state.completed.push(q.id);
      }
      if (q.rewardCostume && !this.state.unlockedCostumes.includes(q.rewardCostume)) {
        this.state.unlockedCostumes.push(q.rewardCostume);
      }
      if (q.rewardItem && !this.state.unlockedItems.includes(q.rewardItem)) {
        this.state.unlockedItems.push(q.rewardItem);
      }
      // ゲットした新しい見た目に自動で着替え！
      if (q.rewardCostume) {
        this.state.equippedCostume = q.rewardCostume;
      }

      // 次の未クリアクエストを自動で受注！
      const nextQ = QUESTS.find((cand) => !this.state.completed.includes(cand.id));
      this.state.activeId = nextQ ? nextQ.id : null;
      this.state.step = 0;

      this._saveState();
      this._refreshBeaconPlacement();
      KenAudio.playFanfare();

      const costumeObj = COSTUMES.find((c) => c.id === q.rewardCostume);
      const itemObj = ITEMS.find((it) => it.id === q.rewardItem);
      if (this.onChange) this.onChange();
      if (this.onQuestComplete) {
        this.onQuestComplete({ quest: q, costume: costumeObj, item: itemObj, nextQuest: nextQ });
      }
      return { type: 'complete', quest: q, costume: costumeObj, item: itemObj };
    }

    /** 任意の未クリアクエストを受注し直す */
    selectQuest(questId) {
      if (this.state.completed.includes(questId)) return;
      this.state.activeId = questId;
      this.state.step = 0;
      this._saveState();
      this._refreshBeaconPlacement();
      if (this.onChange) this.onChange();
    }

    /** きせかえを着替える（ショップ購入済み衣装も対応） */
    equipCostume(costumeId, allowExternal) {
      if (!allowExternal && !this.state.unlockedCostumes.includes(costumeId)) return false;
      this.state.equippedCostume = costumeId;
      this._saveState();
      if (this.onChange) this.onChange();
      return true;
    }
  }

  global.KenQuests = {
    COSTUMES,
    ITEMS,
    QUESTS,
    QuestManager
  };
})(window);
