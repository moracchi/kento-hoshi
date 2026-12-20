/* =========================================================
   けんと星 - 🪙 ほしコイン（メダル）ショップ＆ガチャ管理モジュール
   ・メダルガチャ（全12種フィギュア図鑑＋かぶりキャッシュバック）
   ・ショップ限定 3Dきせかえ（ランドセル／ニンジャ／きょうりゅう）
   ・ショップ限定 3Dペット（ちゃトラねこ「たま」／そらとぶプチドラゴン）
   ・マイカーカラー＆3Dスーパー効果（キラキラ足あと／スーパーバネぐつ）
   ・いつでも使えるお楽しみアイテム（5連花火／30秒ターボ／ペットおやつ／虹カード）
   ========================================================= */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'kento-hoshi-shop-v1';
  const GACHA_COST = 10;
  const DUPE_REFUND = 3;

  /** ショップ限定 3Dきせかえカタログ */
  const SHOP_COSTUMES = [
    {
      id: 'schoolkid',
      icon: '🎒',
      name: 'ランドセル＆きいろ帽子',
      desc: 'ピカピカの赤いランドセルと黄色い通学帽！小学校たんけんにぴったり！',
      price: 15
    },
    {
      id: 'ninja',
      icon: '🥷',
      name: 'けんと しのびニンジャ',
      desc: 'クールな頭巾と赤いマフラー＆背中の刀！気分はスーパー忍者！',
      price: 25
    },
    {
      id: 'dino',
      icon: '🦖',
      name: 'きょうりゅう きぐるみ',
      desc: 'トゲトゲ頭としっぽがゆれる！かわいいみどりの恐竜スーツ！',
      price: 35
    }
  ];

  /** ショップ限定 3Dペットカタログ */
  const SHOP_PETS = [
    {
      id: 'cat',
      icon: '🐱',
      name: 'たま（ちゃトラねこ）',
      desc: '小学校のろうかから遊びにきた茶トラねこ！ニャ〜ンとついてくるよ！',
      price: 20
    },
    {
      id: 'dragon',
      icon: '🐉',
      name: 'プチドラゴン',
      desc: '小さなツバサでパタパタ空を飛んでついてくる伝説のミニドラゴン！',
      price: 40
    }
  ];

  /** マイカーペイントカタログ */
  const CAR_PAINTS = [
    { id: 'default', icon: '🚗', name: 'クラシックレッド', desc: 'おなじみの真っ赤なスポーツオープンカー', price: 0, color: '#fa5252' },
    { id: 'blue',    icon: '🚙', name: 'サイバーブルー',   desc: 'クールな青い流線型ボディ＆青いターボ！', price: 10, color: '#228be6' },
    { id: 'emerald', icon: '💚', name: 'エメラルドターボ', desc: 'キラキラ光るミントグリーンの高速マシン！', price: 10, color: '#12b886' },
    { id: 'pink',    icon: '💖', name: 'ポップピンク',     desc: 'キュートで目立つストロベリーピンク塗装！', price: 10, color: '#f06595' },
    { id: 'rainbow', icon: '🌈', name: 'レインボーマシン', desc: '走るたびに車体が虹色にきらめく伝説カラー！', price: 30, color: 'linear-gradient(135deg,#ff6b6b,#ffd43b,#38d9a9,#4dabf7,#cc5de8)' }
  ];

  /** 3Dスーパー効果（ON/OFF切替可能） */
  const SHOP_PERKS = [
    {
      id: 'starTrail',
      icon: '✨',
      name: 'キラキラ星あしあと',
      desc: '歩いたり走ったりするたびに足元から3Dの星パーティクルが舞うよ！',
      price: 18
    },
    {
      id: 'superSpring',
      icon: '🦘',
      name: 'スーパーバネぐつ',
      desc: 'けんと星でのジャンプ力がさらにアップ！屋根の上にもラクラク届く！',
      price: 22
    }
  ];

  /** いつでも何度でも使えるお楽しみアイテム */
  const SHOP_CONSUMABLES = [
    {
      id: 'megaFirework',
      icon: '🎆',
      name: 'スター大はなび 5れんぱつ！',
      desc: 'いまいる場所の空にド派手な5連発3D花火（校内では巨大クラッカー）！',
      price: 5
    },
    {
      id: 'ultraDash',
      icon: '⚡',
      name: 'ウルトラダッシュ（30びょう）',
      desc: '30秒間スピード大幅アップ！広い星や160mの廊下もびゅんびゅん！',
      price: 5
    },
    {
      id: 'petTreat',
      icon: '🍖',
      name: 'ペットの とくせいおやつ',
      desc: 'いっしょのペットが大喜びでジャンプ＆ハート連発！',
      price: 3
    },
    {
      id: 'schoolRainbowCard',
      icon: '🌈',
      name: 'にじいろカード（3Dさんすう用）',
      desc: '「3Dさんすう学校 大ぼうけん！」中にどの数字にもなれる虹カードを1枚ゲット！',
      price: 8,
      schoolAdventureOnly: true
    }
  ];

  /** メダルガチャ 全12種コレクションフィギュア */
  const GACHA_FIGURES = [
    { id: 'fig_sobu_y',   icon: '🚃', name: '黄色い総武線 ミニ模型',      rarity: 'N',   weight: 14, desc: 'けんと星をぐるぐる回るおなじみの黄色い電車！' },
    { id: 'fig_sobu_b',   icon: '🚆', name: '総武快速線 ミニ模型',        rarity: 'R',   weight: 10, desc: '青とクリーム帯のカッコいい快速電車モデル！' },
    { id: 'fig_school',   icon: '🏫', name: 'けんちゃん小学校 ジオラマ',  rarity: 'R',   weight: 10, desc: '赤い時計台と桜の木がかわいいミニ校舎！' },
    { id: 'fig_chalk',    icon: '✏️', name: 'きんのチョーク＆黒板消し',   rarity: 'N',   weight: 14, desc: '2ねん1くみの黒板で使われている特別なチョーク！' },
    { id: 'fig_bowl',     icon: '🎳', name: 'ストライク金色ピン',         rarity: 'R',   weight: 9,  desc: 'プレイルームのボウリング名人のあかし！' },
    { id: 'fig_fish',     icon: '🐠', name: 'すいそうの キラキラ熱帯魚',  rarity: 'N',   weight: 13, desc: 'すいそうのみちで元気に泳いでいるお魚フィギュア！' },
    { id: 'fig_cat',      icon: '🐱', name: 'すうじドロボウねこ人形',     rarity: 'R',   weight: 9,  desc: 'ろうかを猛ダッシュで逃げる茶トラねこのミニ人形！' },
    { id: 'fig_car',      icon: '🏎️', name: '防音ガラス高速 ミニカー',    rarity: 'N',   weight: 13, desc: '防音ガラスの高速道路を爆走するスポーツカー！' },
    { id: 'fig_crystal',  icon: '💎', name: 'ひみつきち コアクリスタル',  rarity: 'SR',  weight: 6,  desc: 'けんと星の中心でまぶしく輝くふしぎな結晶！' },
    { id: 'fig_shiba',    icon: '🐕', name: 'ゴールデンぽち像',           rarity: 'SR',  weight: 6,  desc: 'しっぽをフリフリする黄金のしば犬トロフィー！' },
    { id: 'fig_planet',   icon: '🪐', name: 'ミニチュアけんと星 スノードーム', rarity: 'SSR', weight: 3, desc: '振ると星と桜が舞う超レアなけんと星ドーム！' },
    { id: 'fig_trophy',   icon: '🏆', name: 'レインボーさんすう王トロフィー', rarity: 'SSR', weight: 3, desc: '伝説のさんすう博士だけが手にできる虹色トロフィー！' }
  ];

  class ShopManager {
    constructor() {
      this.state = this._load();
      this.onChange = null;
    }

    _load() {
      const def = {
        ownedCostumes: [],
        ownedPets: [],
        ownedCarPaints: ['default'],
        equippedCarPaint: 'default',
        ownedPerks: [],
        enabledPerks: { starTrail: true, superSpring: true },
        gacha: {},
        gachaCompleteBonusClaimed: false
      };
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const p = JSON.parse(raw);
          if (p) {
            if (Array.isArray(p.ownedCostumes)) def.ownedCostumes = p.ownedCostumes;
            if (Array.isArray(p.ownedPets)) def.ownedPets = p.ownedPets;
            if (Array.isArray(p.ownedCarPaints)) def.ownedCarPaints = p.ownedCarPaints;
            if (!def.ownedCarPaints.includes('default')) def.ownedCarPaints.unshift('default');
            if (p.equippedCarPaint) def.equippedCarPaint = p.equippedCarPaint;
            if (Array.isArray(p.ownedPerks)) def.ownedPerks = p.ownedPerks;
            if (p.enabledPerks) Object.assign(def.enabledPerks, p.enabledPerks);
            if (p.gacha && typeof p.gacha === 'object') def.gacha = p.gacha;
            if (p.gachaCompleteBonusClaimed) def.gachaCompleteBonusClaimed = true;
          }
        }
      } catch (_) {}
      return def;
    }

    _save() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      } catch (_) {}
      if (this.onChange) this.onChange();
    }

    hasCostume(id) { return this.state.ownedCostumes.includes(id); }
    hasPet(id) { return this.state.ownedPets.includes(id); }
    hasCarPaint(id) { return this.state.ownedCarPaints.includes(id); }
    hasPerk(id) { return this.state.ownedPerks.includes(id); }
    isPerkActive(id) { return this.hasPerk(id) && !!this.state.enabledPerks[id]; }

    getActivePerks() {
      return {
        starTrail: this.isPerkActive('starTrail'),
        superSpring: this.isPerkActive('superSpring'),
        carPaint: this.state.equippedCarPaint || 'default'
      };
    }

    getGachaCount() {
      return Object.keys(this.state.gacha).filter((k) => this.state.gacha[k] > 0).length;
    }

    buyCostume(id, miniGames) {
      const item = SHOP_COSTUMES.find((c) => c.id === id);
      if (!item || this.hasCostume(id)) return { ok: false, reason: 'owned' };
      if (!miniGames.spendCoins(item.price)) return { ok: false, reason: 'coins' };
      this.state.ownedCostumes.push(id);
      this._save();
      return { ok: true, item };
    }

    buyPet(id, miniGames) {
      const item = SHOP_PETS.find((p) => p.id === id);
      if (!item || this.hasPet(id)) return { ok: false, reason: 'owned' };
      if (!miniGames.spendCoins(item.price)) return { ok: false, reason: 'coins' };
      this.state.ownedPets.push(id);
      this._save();
      return { ok: true, item };
    }

    buyOrEquipCarPaint(id, miniGames) {
      const item = CAR_PAINTS.find((c) => c.id === id);
      if (!item) return { ok: false, reason: 'invalid' };
      let bought = false;
      if (!this.hasCarPaint(id)) {
        if (!miniGames.spendCoins(item.price)) return { ok: false, reason: 'coins' };
        this.state.ownedCarPaints.push(id);
        bought = true;
      }
      this.state.equippedCarPaint = id;
      this._save();
      return { ok: true, item, bought };
    }

    buyOrTogglePerk(id, miniGames) {
      const item = SHOP_PERKS.find((p) => p.id === id);
      if (!item) return { ok: false, reason: 'invalid' };
      if (!this.hasPerk(id)) {
        if (!miniGames.spendCoins(item.price)) return { ok: false, reason: 'coins' };
        this.state.ownedPerks.push(id);
        this.state.enabledPerks[id] = true;
        this._save();
        return { ok: true, item, bought: true, active: true };
      }
      this.state.enabledPerks[id] = !this.state.enabledPerks[id];
      this._save();
      return { ok: true, item, bought: false, active: this.state.enabledPerks[id] };
    }

    rollGacha(miniGames) {
      if (!miniGames.spendCoins(GACHA_COST)) return { ok: false, reason: 'coins' };
      // 未所持フィギュアが出やすいやさしい重み付け！
      const weighted = GACHA_FIGURES.map((f) => {
        const owned = (this.state.gacha[f.id] || 0) > 0;
        return { f, w: owned ? f.weight * 0.55 : f.weight * 1.45 };
      });
      const totalW = weighted.reduce((sum, x) => sum + x.w, 0);
      let r = Math.random() * totalW;
      let picked = GACHA_FIGURES[0];
      for (let i = 0; i < weighted.length; i++) {
        r -= weighted[i].w;
        if (r <= 0) { picked = weighted[i].f; break; }
      }
      const prev = this.state.gacha[picked.id] || 0;
      const isNew = prev === 0;
      this.state.gacha[picked.id] = prev + 1;
      let refund = 0;
      if (!isNew) {
        refund = DUPE_REFUND;
        miniGames.addCoins(refund);
      }
      let completeBonus = 0;
      if (!this.state.gachaCompleteBonusClaimed && this.getGachaCount() >= GACHA_FIGURES.length) {
        this.state.gachaCompleteBonusClaimed = true;
        completeBonus = 50;
        miniGames.addCoins(completeBonus);
      }
      this._save();
      return { ok: true, figure: picked, isNew, refund, completeBonus };
    }
  }

  global.KenShop = {
    GACHA_COST,
    DUPE_REFUND,
    SHOP_COSTUMES,
    SHOP_PETS,
    CAR_PAINTS,
    SHOP_PERKS,
    SHOP_CONSUMABLES,
    GACHA_FIGURES,
    ShopManager
  };
})(window);
