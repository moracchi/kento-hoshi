/* =========================================================
   けんと星 - リッチ演出＆ご当地ミニゲーム全8種＋スター＆コイン収集
   1. 小学校：スピードさんすうチャレンジ
   2. ファミレス：おとどけ大作戦！
   3. けんちゃん家：おもちゃおかたづけタイム！
   4. コンビニ：ぴぴっとレジうち名人！
   5. ひみつきち：けんと星スター防衛ミッション！
   6. 駅（新）：総武線 ピタッとていしゃチャレンジ！
   7. 公園（新）：シャボン玉トランポリンジャンパー！
   8. 高速IC（新）：防音ガラス高速 ターボドライブ！
   ========================================================= */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'kento-hoshi-progress-v2';

  const GAME_META = {
    school: {
      id: 'school',
      title: '🏫 スピードさんすうチャレンジ',
      subtitle: '黒板のもんだいに サクサクこたえて FEVER をねらおう！',
      goal: 6,
      unit: 'てん',
      duration: 30,
      accent: '#339af0'
    },
    school3d: {
      id: 'school3d',
      title: '🏫 3Dさんすう学校 大ぼうけん！',
      subtitle: '校内の全11エリアのしかけで数字をあつめて、かいとうせきで答えよう！',
      goal: 300,
      unit: 'てん',
      duration: 0,
      isExternal3D: true,
      accent: '#2f9e44'
    },
    famires: {
      id: 'famires',
      title: '🍔 ファミレス おとどけ大作戦！',
      subtitle: '注文どおりにトレイへ！連続クリアでボーナスUP！',
      goal: 5,
      unit: 'てん',
      duration: 35,
      accent: '#fa5252'
    },
    house: {
      id: 'house',
      title: '🏠 おもちゃ おかたづけタイム！',
      subtitle: 'とびだすおもちゃ＆宝箱をタップ！💤おばけに注意！',
      goal: 18,
      unit: 'てん',
      duration: 26,
      accent: '#ff922b'
    },
    conbini: {
      id: 'conbini',
      title: '🏪 ぴぴっと レジうち名人！',
      subtitle: '赤いスキャン枠に商品がきたらレーザーで「ピッ！」',
      goal: 14,
      unit: 'てん',
      duration: 28,
      accent: '#20c997'
    },
    core: {
      id: 'core',
      title: '✨ けんと星 スター防衛ミッション！',
      subtitle: '星⭐と隕石☄️を直接タップして けんと星を守ろう！',
      goal: 16,
      unit: 'てん',
      duration: 26,
      accent: '#9775fa'
    },
    train: {
      id: 'train',
      title: '🚃 総武線 ピタッとていしゃチャレンジ！',
      subtitle: 'ブレーキ長押しで 赤い停止ライン(0.0m)にピタッと停めよう！(3回勝負)',
      goal: 180,
      unit: 'てん',
      duration: 99, // ラウンド制
      isRoundBased: true,
      accent: '#fab005'
    },
    park: {
      id: 'park',
      title: '🫧 シャボン玉トランポリンジャンパー！',
      subtitle: '画面タップで大ジャンプ！虹色シャボン玉と金星をわろう！',
      goal: 18,
      unit: 'てん',
      duration: 28,
      accent: '#f783ac'
    },
    highway: {
      id: 'highway',
      title: '🛣️ 防音ガラス高速 ターボドライブ！',
      subtitle: '左右タップで車線変更！コイン＆⚡ターボを取って爆走しよう！',
      goal: 20,
      unit: 'てん',
      duration: 30,
      accent: '#22b8cf'
    },
    twintower: {
      id: 'twintower',
      title: '🏙️ ツインタワー イルミ・ライトアップ大作戦！',
      subtitle: '青＆ピンクのタワーに光る窓や⭐をタップして 虹色イルミを完成させよう！',
      goal: 18,
      unit: 'てん',
      duration: 28,
      accent: '#e6399b'
    }
  };

  class MiniGameManager {
    constructor() {
      this.progress = this._loadProgress();
      this.active = false;
      this.currentGameId = null;
      this.cleanupFn = null;
      this.timerId = null;
      this.rafId = null;
      this.onProgressChange = null;
      this.onClose = null;

      this.modal = document.getElementById('minigameModal');
      this.titleEl = document.getElementById('mgTitle');
      this.subEl = document.getElementById('mgSubtitle');
      this.timerEl = document.getElementById('mgTimer');
      this.scoreEl = document.getElementById('mgScore');
      this.goalEl = document.getElementById('mgGoal');
      this.comboEl = document.getElementById('mgComboBadge');
      this.stageEl = document.getElementById('mgStage');
      this.btnClose = document.getElementById('btnCloseMg');

      if (this.btnClose) {
        this.btnClose.addEventListener('click', () => {
          KenAudio.playClick();
          this.close();
        });
      }
    }

    _loadProgress() {
      const def = { coins: 0, games: {} };
      Object.keys(GAME_META).forEach((k) => {
        def.games[k] = { best: 0, cleared: false };
      });
      try {
        // 旧データ(v1)からの引き継ぎもサポート
        const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('kento-hoshi-progress-v1');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed) {
            if (typeof parsed.coins === 'number') def.coins = parsed.coins;
            if (parsed.games) {
              Object.keys(def.games).forEach((k) => {
                if (parsed.games[k]) {
                  def.games[k] = {
                    best: Number(parsed.games[k].best) || 0,
                    cleared: !!parsed.games[k].cleared
                  };
                }
              });
            }
          }
        }
      } catch (_) {}
      return def;
    }

    _saveProgress() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.progress));
      } catch (_) {}
    }

    getCoins() {
      return this.progress.coins || 0;
    }

    addCoins(amount) {
      this.progress.coins = (this.progress.coins || 0) + (amount || 1);
      this._saveProgress();
      if (this.onProgressChange) this.onProgressChange(this.getStats());
      return this.progress.coins;
    }

    /** ほしコイン（メダル）を消費する（足りなければ false） */
    spendCoins(amount) {
      const cost = Math.max(0, Math.floor(amount || 0));
      if ((this.progress.coins || 0) < cost) return false;
      this.progress.coins = (this.progress.coins || 0) - cost;
      this._saveProgress();
      if (this.onProgressChange) this.onProgressChange(this.getStats());
      return true;
    }

    /** 3D校内探索ミニゲームなど外部3Dミニゲームの成績・スター・コインを保存 */
    recordExternalResult(gameId, score, cleared, bonusCoins) {
      const rec = this.progress.games[gameId] || { best: 0, cleared: false };
      if (score > rec.best) rec.best = Math.round(score);
      if (cleared) rec.cleared = true;
      this.progress.games[gameId] = rec;
      if (bonusCoins) {
        this.progress.coins = (this.progress.coins || 0) + bonusCoins;
      }
      this._saveProgress();
      if (this.onProgressChange) this.onProgressChange(this.getStats());
      return rec;
    }

    getStats() {
      const keys = Object.keys(GAME_META);
      let clearedCount = 0;
      keys.forEach((k) => {
        if (this.progress.games[k] && this.progress.games[k].cleared) clearedCount++;
      });
      return {
        clearedCount: clearedCount,
        total: keys.length,
        coins: this.progress.coins || 0,
        games: this.progress.games
      };
    }

    open(gameId) {
      const meta = GAME_META[gameId];
      if (!meta || !this.modal) return;
      this._stopLoop();

      this.active = true;
      this.currentGameId = gameId;
      this.modal.classList.remove('hidden');
      this.titleEl.textContent = meta.title;
      this.subEl.textContent = meta.subtitle;
      this.goalEl.textContent = '★クリア：' + meta.goal + meta.unit;
      this._setCombo(0);
      this._startCurrentGame();
    }

    close() {
      this._stopLoop();
      this.active = false;
      this.currentGameId = null;
      if (this.modal) this.modal.classList.add('hidden');
      if (this.stageEl) this.stageEl.innerHTML = '';
      if (this.onClose) this.onClose();
    }

    _stopLoop() {
      if (this.timerId) {
        clearInterval(this.timerId);
        this.timerId = null;
      }
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      if (this.cleanupFn) {
        this.cleanupFn();
        this.cleanupFn = null;
      }
    }

    _setCombo(c) {
      if (!this.comboEl) return;
      if (c >= 5) {
        this.comboEl.textContent = '🌈 FEVER! x' + c;
        this.comboEl.className = 'mg-combo-badge fever';
      } else if (c >= 2) {
        this.comboEl.textContent = '🔥 ' + c + 'コンボ';
        this.comboEl.className = 'mg-combo-badge hot';
      } else {
        this.comboEl.textContent = '';
        this.comboEl.className = 'mg-combo-badge hidden';
      }
    }

    /** ステージ上にフローティング加点ポップアップを表示するリッチ演出 */
    _spawnPop(text, colorHex) {
      if (!this.stageEl) return;
      const pop = document.createElement('div');
      pop.className = 'mg-float-pop';
      pop.textContent = text;
      if (colorHex) pop.style.color = colorHex;
      pop.style.left = (35 + Math.random() * 30) + '%';
      pop.style.top = (25 + Math.random() * 25) + '%';
      this.stageEl.appendChild(pop);
      setTimeout(() => pop.remove(), 680);
    }

    _startCurrentGame() {
      this._stopLoop();
      const id = this.currentGameId;
      const meta = GAME_META[id];
      let timeLeft = meta.duration;
      let score = 0;
      let combo = 0;
      let finished = false;

      const setScore = (v) => {
        score = Math.max(0, Math.round(v));
        this.scoreEl.textContent = score + meta.unit;
      };
      const addCombo = (hit) => {
        combo = hit ? combo + 1 : 0;
        this._setCombo(combo);
        return combo;
      };

      setScore(0);
      this._setCombo(0);

      const finishGame = () => {
        if (finished) return;
        finished = true;
        this._stopLoop();
        this._showResult(id, score);
      };

      if (meta.isRoundBased) {
        this.timerEl.textContent = '🚃 1 / 3 かいめ';
      } else {
        this.timerEl.textContent = '⏱️ ' + timeLeft + 'びょう';
        this.timerId = setInterval(() => {
          timeLeft -= 1;
          this.timerEl.textContent = '⏱️ ' + Math.max(0, timeLeft) + 'びょう';
          if (timeLeft <= 0) finishGame();
        }, 1000);
      }

      const api = {
        setScore,
        getScore: () => score,
        addCombo,
        getCombo: () => combo,
        setTimerText: (t) => { this.timerEl.textContent = t; },
        pop: (txt, col) => this._spawnPop(txt, col),
        finish: finishGame
      };

      if (id === 'school') this._runSchoolGame(api);
      else if (id === 'famires') this._runFamiresGame(api);
      else if (id === 'house') this._runHouseGame(api);
      else if (id === 'conbini') this._runConbiniGame(api);
      else if (id === 'core') this._runCoreGame(api);
      else if (id === 'train') this._runTrainStopGame(api);
      else if (id === 'park') this._runParkJumpGame(api);
      else if (id === 'highway') this._runHighwayRaceGame(api);
      else if (id === 'twintower') this._runTwinTowerGame(api);
    }

    _showResult(gameId, score) {
      const meta = GAME_META[gameId];
      const rec = this.progress.games[gameId];
      const cleared = score >= meta.goal;
      const isNewBest = score > rec.best;
      const isNewStar = cleared && !rec.cleared;

      // ランク計算 (S / A / B / C)
      const ratio = score / Math.max(1, meta.goal);
      const rank = ratio >= 1.5 ? 'S' : (ratio >= 1.0 ? 'A' : (ratio >= 0.65 ? 'B' : 'C'));
      const coinBonus = rank === 'S' ? 15 : (rank === 'A' ? 10 : (rank === 'B' ? 5 : 2));

      if (isNewBest) rec.best = score;
      if (cleared) rec.cleared = true;
      this.progress.coins = (this.progress.coins || 0) + coinBonus;
      this._saveProgress();

      if (cleared) KenAudio.playFanfare();
      else KenAudio.playClick();

      if (this.onProgressChange) this.onProgressChange(this.getStats());

      // リッチ紙吹雪HTML（クリア時）
      let confettiHtml = '';
      if (cleared) {
        const cols = ['#ff6b6b', '#ffd43b', '#4dabf7', '#38d9a9', '#f783ac', '#b197fc'];
        for (let i = 0; i < 18; i++) {
          confettiHtml +=
            '<span class="mg-confetti" style="left:' + (5 + i * 5.2) + '%;background:' +
            cols[i % cols.length] + ';animation-delay:' + ((i % 6) * 0.12) + 's"></span>';
        }
      }

      this.stageEl.innerHTML =
        '<div class="mg-result">' +
          confettiHtml +
          '<div class="mg-rank-badge rank-' + rank + '">ランク ' + rank + '</div>' +
          '<div class="mg-res-title">' +
            (isNewStar ? '⭐ あたらしいスターを ゲット！' : (cleared ? '🎉 クリア おめでとう！' : '👏 いいちょうし！もうひと息！')) +
          '</div>' +
          '<div class="mg-res-score">' + score + ' <span>' + meta.unit + '</span></div>' +
          '<div class="mg-res-meta">' +
            (isNewBest ? '<span class="mg-badge-new">🏆 ベストこうしん！</span>' : '') +
            '<span class="mg-badge-coin">🪙 +' + coinBonus + ' コイン</span>' +
            '<span>ベスト：' + rec.best + meta.unit + '</span>' +
          '</div>' +
          '<div class="mg-res-btns">' +
            '<button class="mg-btn-retry" id="mgBtnRetry">🔁 もう1回あそぶ</button>' +
            '<button class="mg-btn-done" id="mgBtnDone">🌍 まちへもどる</button>' +
          '</div>' +
        '</div>';

      const retryBtn = document.getElementById('mgBtnRetry');
      const doneBtn = document.getElementById('mgBtnDone');
      if (retryBtn) retryBtn.addEventListener('click', () => { KenAudio.playClick(); this._startCurrentGame(); });
      if (doneBtn) doneBtn.addEventListener('click', () => { KenAudio.playClick(); this.close(); });
    }

    /* =======================================================
       1. 🏫 けんちゃん小学校：スピードさんすうチャレンジ（FEVER強化）
       ======================================================= */
    _runSchoolGame(api) {
      this.stageEl.innerHTML =
        '<div class="mg-school">' +
          '<div class="mg-blackboard">' +
            '<div class="mg-combo" id="mgSchoolCombo">じゅんび OK！5れんぞくで FEVER 2倍！</div>' +
            '<div class="mg-question" id="mgSchoolQ">3 + 4 = ?</div>' +
          '</div>' +
          '<div class="mg-choices" id="mgSchoolChoices"></div>' +
        '</div>';

      const qEl = document.getElementById('mgSchoolQ');
      const comboEl = document.getElementById('mgSchoolCombo');
      const choicesEl = document.getElementById('mgSchoolChoices');

      const nextQuestion = () => {
        const sc = api.getScore();
        let a, b, op, ans;
        const r = Math.random();
        if (sc < 4 || r < 0.42) {
          a = 2 + Math.floor(Math.random() * (sc > 8 ? 20 : 11));
          b = 1 + Math.floor(Math.random() * (sc > 8 ? 16 : 9));
          op = '+'; ans = a + b;
        } else if (r < 0.74) {
          a = 7 + Math.floor(Math.random() * 18);
          b = 1 + Math.floor(Math.random() * (a - 1));
          op = '−'; ans = a - b;
        } else {
          a = 2 + Math.floor(Math.random() * 8);
          b = 2 + Math.floor(Math.random() * 8);
          op = '×'; ans = a * b;
        }

        qEl.textContent = a + ' ' + op + ' ' + b + ' = ?';
        const opts = new Set([ans]);
        while (opts.size < 4) {
          const delta = (Math.floor(Math.random() * 9) - 4) || 3;
          const cand = ans + delta;
          if (cand >= 0 && cand !== ans) opts.add(cand);
        }
        const list = Array.from(opts).sort(() => Math.random() - 0.5);

        choicesEl.innerHTML = '';
        list.forEach((val) => {
          const btn = document.createElement('button');
          btn.className = 'mg-choice-btn';
          btn.textContent = String(val);
          btn.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            if (val === ans) {
              const c = api.addCombo(true);
              const pts = c >= 5 ? 2 : 1;
              api.setScore(api.getScore() + pts);
              KenAudio.playCorrect();
              api.pop(pts >= 2 ? '🌈 FEVER +2!' : '⭕ +1!', pts >= 2 ? '#ffd43b' : '#20c997');
              comboEl.textContent = c >= 5 ? '🌈 FEVER!! とくてん 2ばい！' : (c >= 3 ? '🔥 ' + c + 'れんぞく せいかい！' : '⭕ せいかい！すごい！');
              nextQuestion();
            } else {
              api.addCombo(false);
              KenAudio.playWrong();
              comboEl.textContent = '💦 おしい！もういっかい！';
              btn.classList.add('wrong');
            }
          });
          choicesEl.appendChild(btn);
        });
      };
      nextQuestion();
    }

    /* =======================================================
       2. 🍔 ファミレス けんちゃんズ：おとどけ大作戦！（VIP注文追加）
       ======================================================= */
    _runFamiresGame(api) {
      const MENU = [
        { key: 'burger', icon: '🍔', name: 'バーガー' },
        { key: 'fries', icon: '🍟', name: 'ポテト' },
        { key: 'pasta', icon: '🍝', name: 'パスタ' },
        { key: 'parfait', icon: '🍨', name: 'パフェ' },
        { key: 'juice', icon: '🧃', name: 'ジュース' }
      ];
      let order = [];
      let tray = [];
      let isVip = false;

      this.stageEl.innerHTML =
        '<div class="mg-famires">' +
          '<div class="mg-customer-box" id="mgCustBox">' +
            '<div class="mg-cust-face" id="mgCustFace">😊 おきゃくさま</div>' +
            '<div class="mg-order-bubble" id="mgOrderBubble"></div>' +
          '</div>' +
          '<div class="mg-tray-box">' +
            '<div class="mg-tray-label">🍽️ トレイ（左からじゅんばんにタップ！）</div>' +
            '<div class="mg-tray-items" id="mgTrayItems"></div>' +
          '</div>' +
          '<div class="mg-kitchen-row" id="mgKitchenRow"></div>' +
        '</div>';

      const custBox = document.getElementById('mgCustBox');
      const faceEl = document.getElementById('mgCustFace');
      const orderEl = document.getElementById('mgOrderBubble');
      const trayEl = document.getElementById('mgTrayItems');
      const kitchenEl = document.getElementById('mgKitchenRow');
      const faces = ['😊 おきゃくさま', '👧 わくわくガール', '👦 はらぺこボーイ', '👩‍🏫 せんせい', '🐶 わんちゃん連れ'];

      const renderTray = () => {
        trayEl.innerHTML = '';
        for (let i = 0; i < order.length; i++) {
          const slot = document.createElement('span');
          slot.className = 'mg-tray-slot' + (tray[i] ? ' filled' : '');
          slot.textContent = tray[i] ? tray[i].icon : '？';
          trayEl.appendChild(slot);
        }
      };

      const nextOrder = () => {
        tray = [];
        isVip = api.getScore() > 0 && Math.random() < 0.28;
        const count = isVip ? 4 : (api.getScore() >= 3 ? 3 : 2);
        order = [];
        for (let i = 0; i < count; i++) order.push(MENU[Math.floor(Math.random() * MENU.length)]);
        custBox.classList.toggle('vip', isVip);
        faceEl.textContent = isVip ? '👑 VIPおきゃくさま（ボーナス+2!）' : faces[Math.floor(Math.random() * faces.length)];
        orderEl.innerHTML = order.map((m) => '<span class="mg-ord-chip">' + m.icon + ' ' + m.name + '</span>').join('');
        renderTray();
      };

      MENU.forEach((item) => {
        const btn = document.createElement('button');
        btn.className = 'mg-menu-btn';
        btn.innerHTML = '<span class="em">' + item.icon + '</span><span>' + item.name + '</span>';
        btn.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          const needIdx = tray.length;
          if (!order[needIdx]) return;
          if (order[needIdx].key === item.key) {
            tray.push(item);
            KenAudio.playClick();
            renderTray();
            if (tray.length === order.length) {
              const c = api.addCombo(true);
              const pts = (isVip ? 2 : 1) + (c >= 4 ? 1 : 0);
              api.setScore(api.getScore() + pts);
              KenAudio.playCorrect();
              api.pop(isVip ? '👑 VIPクリア +' + pts + '!' : '🍽️ おとどけ +' + pts + '!', '#ff922b');
              faceEl.textContent = '😋 おいしそう！ありがとう！';
              setTimeout(nextOrder, 240);
            }
          } else {
            api.addCombo(false);
            KenAudio.playWrong();
            tray = [];
            renderTray();
            faceEl.textContent = '💦 あれ？左からじゅんばんに のせてね！';
          }
        });
        kitchenEl.appendChild(btn);
      });
      nextOrder();
    }

    /* =======================================================
       3. 🏠 けんちゃん家：おもちゃ おかたづけタイム！（宝箱追加）
       ======================================================= */
    _runHouseGame(api) {
      const ITEMS = [
        { icon: '🚗', pts: 1, kind: 'good' },
        { icon: '🤖', pts: 1, kind: 'good' },
        { icon: '📚', pts: 1, kind: 'good' },
        { icon: '🍪', pts: 2, kind: 'good' },
        { icon: '🌟', pts: 3, kind: 'gold' },
        { icon: '🎁', pts: 5, kind: 'rainbow' },
        { icon: '💤', pts: -2, kind: 'bad' }
      ];

      this.stageEl.innerHTML =
        '<div class="mg-house">' +
          '<div class="mg-house-msg" id="mgHouseMsg">おもちゃ＆🎁たからばこをタップ！ 💤には注意！</div>' +
          '<div class="mg-room-grid" id="mgRoomGrid"></div>' +
        '</div>';

      const msgEl = document.getElementById('mgHouseMsg');
      const gridEl = document.getElementById('mgRoomGrid');
      const cells = [];

      for (let i = 0; i < 9; i++) {
        const cell = document.createElement('button');
        cell.className = 'mg-room-cell';
        cell.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          const cur = cell._item;
          if (!cur) return;
          cell._item = null;
          cell.textContent = '';
          cell.className = 'mg-room-cell';

          if (cur.pts > 0) {
            const c = api.addCombo(true);
            const bonus = c >= 5 ? 1 : 0;
            const total = cur.pts + bonus;
            api.setScore(api.getScore() + total);
            KenAudio.playCorrect();
            api.pop('+' + total + (cur.pts >= 5 ? ' 🎁超大あたり!' : ' ✨'), cur.pts >= 3 ? '#f59f00' : '#20c997');
            msgEl.textContent = cur.pts >= 5 ? '🎁 たからばこ発見！ +' + total + 'てん！' : '✨ かたづけた！ +' + total;
          } else {
            api.addCombo(false);
            api.setScore(api.getScore() + cur.pts);
            KenAudio.playWrong();
            api.pop('💤 -2', '#fa5252');
            msgEl.textContent = '💤 ねむねむ時計だ〜！ -2てん';
          }
        });
        gridEl.appendChild(cell);
        cells.push(cell);
      }

      const spawnTimer = setInterval(() => {
        const emptyCells = cells.filter((c) => !c._item);
        if (emptyCells.length === 0) return;
        const target = emptyCells[Math.floor(Math.random() * emptyCells.length)];
        const r = Math.random();
        let item;
        if (r < 0.08) item = ITEMS[5];      // レインボー宝箱 +5
        else if (r < 0.22) item = ITEMS[4]; // ゴールデン星 +3
        else if (r < 0.37) item = ITEMS[6]; // ねむねむ時計 -2
        else item = ITEMS[Math.floor(Math.random() * 4)];

        target._item = item;
        target.textContent = item.icon;
        target.className = 'mg-room-cell active ' + item.kind;

        setTimeout(() => {
          if (target._item === item) {
            target._item = null;
            target.textContent = '';
            target.className = 'mg-room-cell';
          }
        }, item.pts >= 5 ? 1150 : 1400);
      }, 460);

      this.cleanupFn = () => clearInterval(spawnTimer);
    }

    /* =======================================================
       4. 🏪 コンビニ けんマート：ぴぴっと レジうち名人！（レーザー演出）
       ======================================================= */
    _runConbiniGame(api) {
      const GOODS = [
        { icon: '🍙', pts: 1 }, { icon: '🥤', pts: 1 }, { icon: '🥪', pts: 1 },
        { icon: '🍦', pts: 1 }, { icon: '🍩', pts: 1 }, { icon: '🍱', pts: 3, gold: true }
      ];

      this.stageEl.innerHTML =
        '<div class="mg-conbini">' +
          '<div class="mg-belt-msg" id="mgBeltMsg">赤いレーザーわくに 来たらタップ！（🍱は3ばい！）</div>' +
          '<div class="mg-belt" id="mgBelt">' +
            '<div class="mg-scan-zone" id="mgScanZone"></div>' +
            '<div class="mg-belt-items" id="mgBeltItems"></div>' +
          '</div>' +
          '<button class="mg-scan-btn" id="mgScanBtn">🔊 ピッ！スキャンする</button>' +
        '</div>';

      const msgEl = document.getElementById('mgBeltMsg');
      const scanZone = document.getElementById('mgScanZone');
      const itemsWrap = document.getElementById('mgBeltItems');
      const scanBtn = document.getElementById('mgScanBtn');

      const items = [];
      let spawnAcc = 0.5;
      let lastTs = performance.now();

      const spawnItem = () => {
        const g = Math.random() < 0.18 ? GOODS[5] : GOODS[Math.floor(Math.random() * 5)];
        const el = document.createElement('div');
        el.className = 'mg-belt-item' + (g.gold ? ' gold' : '');
        el.textContent = g.icon;
        itemsWrap.appendChild(el);
        items.push({ el, g, x: 108, speed: 36 + Math.random() * 16, scanned: false });
      };

      const doScan = () => {
        scanZone.classList.add('flash');
        setTimeout(() => scanZone.classList.remove('flash'), 120);

        let best = null;
        let bestDist = Infinity;
        for (let i = 0; i < items.length; i++) {
          const it = items[i];
          if (it.scanned) continue;
          const d = Math.abs(it.x - 50);
          if (d < 16 && d < bestDist) { bestDist = d; best = it; }
        }
        if (best) {
          best.scanned = true;
          best.el.classList.add('scanned');
          api.addCombo(true);
          const perf = bestDist < 7;
          const pts = best.g.pts + (perf ? 1 : 0);
          api.setScore(api.getScore() + pts);
          KenAudio.playBeep();
          api.pop(perf ? '✨ PERFECT +' + pts : '👌 ピッ +' + pts, perf ? '#ffd43b' : '#38d9a9');
          msgEl.textContent = perf ? '✨ どまんなかレーザー！ +' + pts + '！' : '👌 ピッ！おかいあげ +' + pts;
        } else {
          api.addCombo(false);
          KenAudio.playWrong();
          msgEl.textContent = '💦 からぶり！赤い枠をねらってね';
        }
      };

      scanBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); doScan(); });

      const tick = (now) => {
        const dt = Math.min(0.05, (now - lastTs) / 1000);
        lastTs = now;
        spawnAcc -= dt;
        if (spawnAcc <= 0) {
          spawnItem();
          spawnAcc = 0.78 + Math.random() * 0.42;
        }
        for (let i = items.length - 1; i >= 0; i--) {
          const it = items[i];
          it.x -= it.speed * dt;
          it.el.style.left = it.x.toFixed(1) + '%';
          if (it.x < -12) { it.el.remove(); items.splice(i, 1); }
        }
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    /* =======================================================
       5. ✨ ひみつきち：けんと星 スター防衛ミッション！（Canvasリッチ演出！）
       ======================================================= */
    _runCoreGame(api) {
      this.stageEl.innerHTML =
        '<div class="mg-canvas-wrap">' +
          '<canvas id="mgCoreCanvas" width="440" height="270" class="mg-game-canvas"></canvas>' +
        '</div>';

      const cv = document.getElementById('mgCoreCanvas');
      const ctx = cv.getContext('2d');
      const W = cv.width, H = cv.height, cx = W / 2, cy = H / 2;

      const objs = [];
      const sparks = [];
      const bgStars = Array.from({ length: 48 }, () => ({
        x: Math.random() * W, y: Math.random() * H, r: 0.8 + Math.random() * 1.6, p: Math.random() * 6
      }));

      let spawnAcc = 0.25;
      let shieldFlash = 0;
      let lastTs = performance.now();

      const spawnObj = () => {
        const a = Math.random() * Math.PI * 2;
        const rad = Math.hypot(W, H) * 0.56;
        const sx = cx + Math.cos(a) * rad;
        const sy = cy + Math.sin(a) * rad;
        const r = Math.random();
        const type = r < 0.2 ? 'gold' : (r < 0.5 ? 'meteor' : 'star');
        const spd = (68 + Math.random() * 44) * (type === 'meteor' ? 1.1 : 1.0);
        objs.push({
          x: sx, y: sy,
          vx: ((cx - sx) / rad) * spd,
          vy: ((cy - sy) / rad) * spd,
          r: type === 'gold' ? 24 : 21,
          type
        });
      };

      const addBurst = (x, y, col) => {
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2 + Math.random() * 0.3;
          const sp = 50 + Math.random() * 85;
          sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.45, col });
        }
      };

      cv.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        const rect = cv.getBoundingClientRect();
        const px = ((e.clientX - rect.left) / rect.width) * W;
        const py = ((e.clientY - rect.top) / rect.height) * H;

        for (let i = objs.length - 1; i >= 0; i--) {
          const o = objs[i];
          if (Math.hypot(px - o.x, py - o.y) < o.r + 22) {
            objs.splice(i, 1);
            api.addCombo(true);
            const pts = o.type === 'gold' ? 3 : (o.type === 'meteor' ? 2 : 1);
            api.setScore(api.getScore() + pts);
            KenAudio.playCorrect();
            addBurst(o.x, o.y, o.type === 'meteor' ? '#ff6b6b' : '#ffd43b');
            api.pop('+' + pts + (o.type === 'gold' ? ' 🌟' : ' ✨'), '#ffd43b');
            return;
          }
        }
      });

      const tick = (now) => {
        const dt = Math.min(0.05, (now - lastTs) / 1000);
        lastTs = now;
        const t = now * 0.001;

        spawnAcc -= dt;
        if (spawnAcc <= 0) { spawnObj(); spawnAcc = 0.52; }
        if (shieldFlash > 0) shieldFlash = Math.max(0, shieldFlash - dt * 3);

        // 背景宇宙
        const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, W * 0.65);
        grad.addColorStop(0, '#1e3a8a');
        grad.addColorStop(1, '#090d1f');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);

        // 瞬く星
        bgStars.forEach((s) => {
          ctx.fillStyle = 'rgba(255,255,255,' + (0.35 + 0.55 * Math.abs(Math.sin(t * 2 + s.p))) + ')';
          ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
        });

        // 中央のミニけんと星＆エネルギーシールド
        ctx.strokeStyle = shieldFlash > 0 ? 'rgba(255,107,107,0.9)' : 'rgba(116,192,252,0.55)';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(cx, cy, 42 + Math.sin(t * 4) * 2, 0, Math.PI * 2); ctx.stroke();

        ctx.fillStyle = '#8ce99a';
        ctx.beginPath(); ctx.arc(cx, cy, 30, 0, Math.PI * 2); ctx.fill();
        // 総武線イエロー帯
        ctx.strokeStyle = '#ffd43b'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(cx, cy, 32, 10, 0.15, 0, Math.PI * 2); ctx.stroke();

        // 飛来オブジェクト
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        for (let i = objs.length - 1; i >= 0; i--) {
          const o = objs[i];
          o.x += o.vx * dt; o.y += o.vy * dt;

          // 軌跡グロー
          ctx.fillStyle = o.type === 'meteor' ? 'rgba(255,82,82,0.28)' : (o.type === 'gold' ? 'rgba(255,212,59,0.34)' : 'rgba(116,192,252,0.25)');
          ctx.beginPath(); ctx.arc(o.x, o.y, o.r + 4, 0, Math.PI * 2); ctx.fill();

          ctx.font = (o.type === 'gold' ? '32px' : '27px') + ' sans-serif';
          ctx.fillText(o.type === 'gold' ? '🌟' : (o.type === 'meteor' ? '☄️' : '⭐'), o.x, o.y);

          if (Math.hypot(o.x - cx, o.y - cy) < 38) {
            objs.splice(i, 1);
            if (o.type === 'meteor') {
              shieldFlash = 1;
              api.addCombo(false);
              api.setScore(api.getScore() - 2);
              KenAudio.playWrong();
              addBurst(o.x, o.y, '#ff5252');
            }
          }
        }

        // パーティクル
        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
          if (s.life <= 0) { sparks.splice(i, 1); continue; }
          ctx.globalAlpha = s.life / 0.45;
          ctx.fillStyle = s.col;
          ctx.beginPath(); ctx.arc(s.x, s.y, 4, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;

        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    /* =======================================================
       6. 🚃 けんちゃん駅（新！）：総武線 ピタッとていしゃチャレンジ！
       ======================================================= */
    _runTrainStopGame(api) {
      this.stageEl.innerHTML =
        '<div class="mg-train-game">' +
          '<canvas id="mgTrainCanvas" width="440" height="200" class="mg-game-canvas"></canvas>' +
          '<div class="mg-train-status" id="mgTrainStatus">ブレーキを ながおしして 赤いせん(0.0m)で 停めよう！</div>' +
          '<button class="mg-brake-btn" id="mgBrakeBtn">🛑 ブレーキ（おしている間 げんそく！）</button>' +
        '</div>';

      const cv = document.getElementById('mgTrainCanvas');
      const ctx = cv.getContext('2d');
      const statusEl = document.getElementById('mgTrainStatus');
      const brakeBtn = document.getElementById('mgBrakeBtn');
      const W = cv.width, H = cv.height;

      let round = 1;
      const maxRounds = 3;
      let trainX = -220;     // 先頭位置（px）
      const targetX = 345;   // 停止位置目標（px）
      let speed = 155;
      let braking = false;
      let roundDone = false;
      let lastTs = performance.now();

      const startRound = () => {
        api.setTimerText('🚃 ' + round + ' / ' + maxRounds + ' かいめ');
        trainX = -40;
        speed = 150 + (round - 1) * 32 + Math.random() * 25;
        braking = false;
        roundDone = false;
        brakeBtn.classList.remove('pressing');
        statusEl.textContent = 'スピード ' + Math.round(speed * 0.45) + 'km/h！ 赤い停止ラインをねらって！';
      };

      const setBrake = (on) => {
        if (roundDone) return;
        braking = on;
        brakeBtn.classList.toggle('pressing', on);
      };
      brakeBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); setBrake(true); });
      brakeBtn.addEventListener('pointerup', () => setBrake(false));
      brakeBtn.addEventListener('pointerleave', () => setBrake(false));
      brakeBtn.addEventListener('pointercancel', () => setBrake(false));

      const evaluateStop = () => {
        roundDone = true;
        braking = false;
        const diffPx = Math.abs(trainX - targetX);
        const diffM = diffPx / 18;
        let pts = 0;
        let label = '';
        if (diffM <= 0.45) { pts = 100; label = '🌟 ピタッとパーフェクト！ 誤差 ' + diffM.toFixed(1) + 'm (+100)'; KenAudio.playFanfare(); }
        else if (diffM <= 1.4) { pts = 75; label = '✨ ナイスていしゃ！ 誤差 ' + diffM.toFixed(1) + 'm (+75)'; KenAudio.playCorrect(); }
        else if (diffM <= 3.0) { pts = 45; label = '👌 おしい！ 誤差 ' + diffM.toFixed(1) + 'm (+45)'; KenAudio.playClick(); }
        else { pts = 10; label = '💦 オーバーラン/てまえ！ 誤差 ' + diffM.toFixed(1) + 'm (+10)'; KenAudio.playWrong(); }

        api.setScore(api.getScore() + pts);
        api.pop('+' + pts + 'てん！', pts >= 75 ? '#ffd43b' : '#74c0fc');
        statusEl.textContent = label;

        setTimeout(() => {
          if (!this.active) return;
          if (round < maxRounds) {
            round++;
            startRound();
          } else {
            api.finish();
          }
        }, 1250);
      };

      startRound();

      const tick = (now) => {
        const dt = Math.min(0.05, (now - lastTs) / 1000);
        lastTs = now;

        if (!roundDone) {
          if (braking) {
            speed = Math.max(0, speed - 135 * dt);
          } else {
            speed = Math.max(0, speed - 8 * dt);
          }
          trainX += speed * dt;
          if (speed <= 0.5 || trainX > W + 70) {
            speed = 0;
            evaluateStop();
          }
        }

        // 空・ホーム背景描画
        const sky = ctx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, '#74c0fc');
        sky.addColorStop(0.65, '#d0ebff');
        sky.addColorStop(1, '#e9ecef');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);

        // ホーム屋根＆駅名標
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(140, 26, 280, 14);
        ctx.fillStyle = '#ffd43b';
        ctx.fillRect(140, 38, 280, 6);
        ctx.fillStyle = '#4dabf7';
        [180, 280, 380].forEach((px) => ctx.fillRect(px, 44, 8, 92));

        // 駅名看板
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(230, 56, 108, 28);
        ctx.strokeStyle = '#37b24d'; ctx.lineWidth = 3;
        ctx.strokeRect(230, 56, 108, 28);
        ctx.fillStyle = '#2b2d42'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('けんちゃん駅', 284, 75);

        // ホーム＆線路
        ctx.fillStyle = '#dee2e6';
        ctx.fillRect(0, 134, W, 30);
        ctx.fillStyle = '#ffd43b';
        ctx.fillRect(0, 156, W, 5);
        ctx.fillStyle = '#495057';
        ctx.fillRect(0, 164, W, 36);

        // 赤い停止目標ライン (0.0m)
        ctx.fillStyle = '#fa5252';
        ctx.fillRect(targetX - 3, 96, 6, 72);
        ctx.fillStyle = '#fa5252';
        ctx.fillRect(targetX - 24, 82, 48, 20);
        ctx.fillStyle = '#ffffff'; ctx.font = 'bold 11px sans-serif';
        ctx.fillText('STOP', targetX, 96);

        // 黄色い総武線（先頭＋2両目）
        const drawCar = (frontX) => {
          const w = 165, h = 58, x = frontX - w, y = 104;
          ctx.fillStyle = '#e9ecef';
          ctx.fillRect(x, y, w, h);
          // 総武線カナリアイエロー帯
          ctx.fillStyle = '#ffd43b';
          ctx.fillRect(x, y + 8, w, 7);
          ctx.fillRect(x, y + 38, w, 13);
          // 窓
          ctx.fillStyle = '#4dabf7';
          for (let i = 0; i < 4; i++) ctx.fillRect(x + 12 + i * 36, y + 18, 26, 18);
          // 先頭フロントイエローマスク
          ctx.fillStyle = '#ffd43b';
          ctx.fillRect(frontX - 10, y, 10, h);
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(frontX - 8, y + 12, 8, 24);
          // 車輪
          ctx.fillStyle = '#334155';
          ctx.beginPath(); ctx.arc(x + 30, y + h + 3, 7, 0, Math.PI * 2);
          ctx.arc(frontX - 26, y + h + 3, 7, 0, Math.PI * 2); ctx.fill();
        };
        drawCar(trainX);
        drawCar(trainX - 172);

        // 残り距離メーター
        const remainM = ((targetX - trainX) / 18).toFixed(1);
        ctx.fillStyle = 'rgba(15,23,42,0.78)';
        ctx.fillRect(10, 10, 128, 34);
        ctx.fillStyle = '#ffd43b'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'left';
        ctx.fillText('あと ' + remainM + 'm', 20, 32);

        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    /* =======================================================
       7. 🫧 公園（新！）：シャボン玉トランポリンジャンパー！
       ======================================================= */
    _runParkJumpGame(api) {
      this.stageEl.innerHTML =
        '<div class="mg-canvas-wrap">' +
          '<canvas id="mgParkCanvas" width="440" height="270" class="mg-game-canvas"></canvas>' +
          '<div class="mg-canvas-tip">👆 画面をタップして大ジャンプ！🫧🎈🌟をキャッチ！</div>' +
        '</div>';

      const cv = document.getElementById('mgParkCanvas');
      const ctx = cv.getContext('2d');
      const W = cv.width, H = cv.height;

      let py = 200, vy = -260;
      let px = 110;
      let jumpBoostReady = true;
      const items = [];
      const pops = [];
      let spawnAcc = 0.3;
      let lastTs = performance.now();

      const doJump = (clientX) => {
        if (clientX !== undefined) {
          const rect = cv.getBoundingClientRect();
          const tx = ((clientX - rect.left) / rect.width) * W;
          px = THREE.MathUtils.clamp(tx, 46, W - 46);
        }
        if (jumpBoostReady || py > 160) {
          vy = -370;
          jumpBoostReady = false;
          KenAudio.playSuperJump();
        }
      };

      cv.addEventListener('pointerdown', (e) => { e.preventDefault(); doJump(e.clientX); });

      const tick = (now) => {
        const dt = Math.min(0.05, (now - lastTs) / 1000);
        lastTs = now;

        // キャラ物理（トランポリン常時バウンド＋タップで大ジャンプ！）
        vy += 680 * dt;
        py += vy * dt;
        if (py > 205) {
          py = 205;
          vy = -255;
          jumpBoostReady = true;
          KenAudio.playBoing();
        }
        if (py < 30) { py = 30; vy = Math.max(0, vy); }

        spawnAcc -= dt;
        if (spawnAcc <= 0) {
          const r = Math.random();
          const kind = r < 0.14 ? 'star' : (r < 0.3 ? 'bird' : (r < 0.6 ? 'balloon' : 'bubble'));
          const fromRight = Math.random() > 0.3;
          items.push({
            x: fromRight ? W + 24 : -24,
            y: 42 + Math.random() * 145,
            vx: (fromRight ? -1 : 1) * (85 + Math.random() * 75),
            kind,
            phase: Math.random() * 6
          });
          spawnAcc = 0.48;
        }

        // 青空＆公園背景
        const bg = ctx.createLinearGradient(0, 0, 0, H);
        bg.addColorStop(0, '#74c0fc');
        bg.addColorStop(0.75, '#d0ebff');
        bg.addColorStop(1, '#8ce99a');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);

        // 芝生とトランポリン
        ctx.fillStyle = '#51cf66';
        ctx.fillRect(0, 224, W, 46);
        ctx.fillStyle = '#ff6b9d';
        ctx.fillRect(px - 36, 222, 72, 12);
        ctx.fillStyle = '#ffd43b';
        ctx.fillRect(px - 28, 218, 56, 7);

        // けんちゃん（ポップな丸キャラ）
        ctx.fillStyle = '#339af0';
        ctx.fillRect(px - 12, py - 10, 24, 22);
        ctx.fillStyle = '#ffdec7';
        ctx.beginPath(); ctx.arc(px, py - 22, 15, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fa5252';
        ctx.beginPath(); ctx.arc(px, py - 26, 15, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#1e293b';
        ctx.beginPath(); ctx.arc(px - 5, py - 21, 2.5, 0, Math.PI * 2);
        ctx.arc(px + 5, py - 21, 2.5, 0, Math.PI * 2); ctx.fill();

        // シャボン玉＆風船＆金星＆カラス
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        for (let i = items.length - 1; i >= 0; i--) {
          const it = items[i];
          it.x += it.vx * dt;
          const yy = it.y + Math.sin(now * 0.004 + it.phase) * 10;

          ctx.font = it.kind === 'star' ? '32px sans-serif' : '28px sans-serif';
          const em = it.kind === 'star' ? '🌟' : (it.kind === 'bird' ? '🐦' : (it.kind === 'balloon' ? '🎈' : '🫧'));
          ctx.fillText(em, it.x, yy);

          if (Math.hypot(it.x - px, yy - (py - 12)) < 32) {
            items.splice(i, 1);
            if (it.kind === 'bird') {
              api.addCombo(false);
              api.setScore(api.getScore() - 2);
              KenAudio.playWrong();
              pops.push({ x: it.x, y: yy, txt: '-2', col: '#fa5252', life: 0.6 });
            } else {
              api.addCombo(true);
              const pts = it.kind === 'star' ? 4 : (it.kind === 'balloon' ? 2 : 1);
              api.setScore(api.getScore() + pts);
              KenAudio.playCoin();
              pops.push({ x: it.x, y: yy, txt: '+' + pts, col: '#ffd43b', life: 0.6 });
            }
            continue;
          }
          if (it.x < -50 || it.x > W + 50) items.splice(i, 1);
        }

        // ポップテキスト
        for (let i = pops.length - 1; i >= 0; i--) {
          const p = pops[i];
          p.y -= 45 * dt; p.life -= dt;
          if (p.life <= 0) { pops.splice(i, 1); continue; }
          ctx.globalAlpha = p.life / 0.6;
          ctx.fillStyle = p.col; ctx.font = '900 20px sans-serif';
          ctx.fillText(p.txt, p.x, p.y);
        }
        ctx.globalAlpha = 1;

        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    /* =======================================================
       8. 🛣️ 高速道路IC（新！）：防音ガラス高速 ターボドライブ！
       ======================================================= */
    _runHighwayRaceGame(api) {
      this.stageEl.innerHTML =
        '<div class="mg-hwy-game">' +
          '<canvas id="mgHwyCanvas" width="440" height="225" class="mg-game-canvas"></canvas>' +
          '<div class="mg-hwy-controls">' +
            '<button class="mg-lane-btn" id="mgLaneLeft">◀ ひだり車線</button>' +
            '<button class="mg-lane-btn" id="mgLaneRight">みぎ車線 ▶</button>' +
          '</div>' +
        '</div>';

      const cv = document.getElementById('mgHwyCanvas');
      const ctx = cv.getContext('2d');
      const btnL = document.getElementById('mgLaneLeft');
      const btnR = document.getElementById('mgLaneRight');
      const W = cv.width, H = cv.height;

      let lane = 1;       // 0: 左, 1: 中央, 2: 右
      let laneVisual = 1;
      let turboTimer = 0;
      let scrollZ = 0;
      const entities = [];
      let spawnAcc = 0.4;
      let lastTs = performance.now();

      const shiftLane = (delta) => {
        const next = THREE.MathUtils.clamp(lane + delta, 0, 2);
        if (next !== lane) {
          lane = next;
          KenAudio.playClick();
        }
      };

      btnL.addEventListener('pointerdown', (e) => { e.preventDefault(); shiftLane(-1); });
      btnR.addEventListener('pointerdown', (e) => { e.preventDefault(); shiftLane(1); });
      cv.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        const rect = cv.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width;
        shiftLane(relX < 0.5 ? -1 : 1);
      });

      const projectLaneX = (ln, depth) => {
        // depth: 0(奥の消失点) -> 1(手前)
        const roadHalf = 22 + depth * 145;
        return W / 2 + (ln - 1) * (roadHalf * 0.64);
      };

      const tick = (now) => {
        const dt = Math.min(0.05, (now - lastTs) / 1000);
        lastTs = now;

        const speedMult = turboTimer > 0 ? 1.65 : 1.0;
        if (turboTimer > 0) turboTimer = Math.max(0, turboTimer - dt);

        laneVisual = THREE.MathUtils.lerp(laneVisual, lane, Math.min(1, dt * 15));
        scrollZ = (scrollZ + dt * 2.2 * speedMult) % 1;

        spawnAcc -= dt * speedMult;
        if (spawnAcc <= 0) {
          const r = Math.random();
          const kind = r < 0.16 ? 'turbo' : (r < 0.56 ? 'coin' : 'car');
          entities.push({ lane: Math.floor(Math.random() * 3), z: 0.02, kind });
          spawnAcc = 0.52;
        }

        // 空と防音ガラス高速の3Dパース背景
        const sky = ctx.createLinearGradient(0, 0, 0, 75);
        sky.addColorStop(0, '#339af0');
        sky.addColorStop(1, '#a5d8ff');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, 75);

        // 路面台形
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.moveTo(W / 2 - 26, 70);
        ctx.lineTo(W / 2 + 26, 70);
        ctx.lineTo(W / 2 + 180, H);
        ctx.lineTo(W / 2 - 180, H);
        ctx.closePath();
        ctx.fill();

        // 防音ガラス壁（左右の透ける水色アーチ＆フレームがビュンビュン流れる！）
        ctx.fillStyle = 'rgba(116, 215, 255, 0.35)';
        ctx.beginPath();
        ctx.moveTo(W / 2 - 26, 70); ctx.lineTo(W / 2 - 36, 44); ctx.lineTo(0, 120); ctx.lineTo(W / 2 - 180, H);
        ctx.closePath(); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(W / 2 + 26, 70); ctx.lineTo(W / 2 + 36, 44); ctx.lineTo(W, 120); ctx.lineTo(W / 2 + 180, H);
        ctx.closePath(); ctx.fill();

        // 奥から手前へ流れる防音ガラスアーチフレーム＆白線
        for (let k = 0; k < 6; k++) {
          const d = ((k / 6) + scrollZ) % 1;
          const p = d * d;
          const yy = 70 + p * (H - 70);
          const half = 26 + p * 154;
          const archH = 18 + p * 82;

          ctx.strokeStyle = 'rgba(255,255,255,' + (0.28 + p * 0.55) + ')';
          ctx.lineWidth = 1.5 + p * 3;
          ctx.beginPath();
          ctx.moveTo(W / 2 - half, yy);
          ctx.lineTo(W / 2 - half, yy - archH);
          ctx.quadraticCurveTo(W / 2, yy - archH - 16 * p, W / 2 + half, yy - archH);
          ctx.lineTo(W / 2 + half, yy);
          ctx.stroke();

          // 車線破線
          ctx.fillStyle = '#ffd43b';
          [-0.33, 0.33].forEach((f) => {
            ctx.fillRect(W / 2 + half * f - 2, yy, 4, 8 * p + 2);
          });
        }

        // エンティティ（奥から手前へ描画）
        entities.sort((a, b) => a.z - b.z);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        for (let i = entities.length - 1; i >= 0; i--) {
          const e = entities[i];
          e.z += dt * (e.kind === 'car' ? 0.58 : 0.72) * speedMult;
          const p = e.z * e.z;
          const ex = projectLaneX(e.lane, p);
          const ey = 72 + p * (H - 78);
          const sz = Math.round(14 + p * 34);
          ctx.font = sz + 'px sans-serif';
          ctx.fillText(e.kind === 'turbo' ? '⚡' : (e.kind === 'coin' ? '🪙' : '🚙'), ex, ey);

          // 当たり判定（プレイヤー位置 z ≈ 0.88）
          if (e.z > 0.80 && e.z < 0.96 && Math.abs(e.lane - laneVisual) < 0.52) {
            entities.splice(i, 1);
            if (e.kind === 'car') {
              if (turboTimer > 0) {
                api.setScore(api.getScore() + 2);
                KenAudio.playBoing();
                api.pop('⚡ ぶっとばし +2!', '#4dabf7');
              } else {
                api.addCombo(false);
                api.setScore(api.getScore() - 2);
                KenAudio.playWrong();
                api.pop('💥 ゴツン -2', '#fa5252');
              }
            } else if (e.kind === 'turbo') {
              turboTimer = 4.0;
              api.addCombo(true);
              api.setScore(api.getScore() + 3);
              KenAudio.playSuperJump();
              api.pop('⚡ ターボむてき +3!', '#4dabf7');
            } else {
              api.addCombo(true);
              api.setScore(api.getScore() + 2);
              KenAudio.playCoin();
              api.pop('🪙 +2', '#ffd43b');
            }
            continue;
          }
          if (e.z > 1.1) entities.splice(i, 1);
        }

        // プレイヤーの赤いスポーツカー
        const px = projectLaneX(laneVisual, 0.88);
        const py = H - 30;
        if (turboTimer > 0) {
          ctx.fillStyle = 'rgba(77, 171, 247, 0.45)';
          ctx.beginPath(); ctx.arc(px, py, 34, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#fa5252';
        ctx.fillRect(px - 22, py - 14, 44, 24);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(px - 5, py - 14, 10, 24);
        ctx.fillStyle = '#a5d8ff';
        ctx.fillRect(px - 15, py - 22, 30, 10);
        ctx.fillStyle = '#ffd43b';
        ctx.fillRect(px - 20, py + 5, 8, 5);
        ctx.fillRect(px + 12, py + 5, 8, 5);

        // スピード表示
        ctx.fillStyle = 'rgba(15,23,42,0.75)';
        ctx.fillRect(8, 8, 118, 28);
        ctx.fillStyle = turboTimer > 0 ? '#4dabf7' : '#ffd43b';
        ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'left';
        ctx.fillText((turboTimer > 0 ? '⚡ 160' : '🚗 100') + ' km/h', 16, 26);

        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    /**
     * 10. 🏙️ けんちゃんツインタワー：イルミ・ライトアップ大作戦！
     * 青タワー（黄金窓）＆ピンクタワー（エメラルド窓）＆スカイブリッジに光るターゲットをタップ！
     */
    _runTwinTowerGame(api) {
      const W = 420;
      const H = 290;
      this.stageEl.innerHTML =
        '<canvas id="mgTwinCanvas" class="mg-game-canvas" width="' + W + '" height="' + H + '"></canvas>' +
        '<div class="mg-canvas-tip">✨ 光る窓・⭐スカイブリッジ星をタップ！（☁️カミナリ雲はタップしないでね！）</div>';

      const cv = document.getElementById('mgTwinCanvas');
      const ctx = cv.getContext('2d');

      // 11個の窓＆スカイブリッジスロット座標（左＝青タワー、右＝ピンクタワー、中央＝スカイブリッジ）
      const slots = [
        { x: 96,  y: 78,  tower: 'blue' },
        { x: 146, y: 108, tower: 'blue' },
        { x: 94,  y: 144, tower: 'blue' },
        { x: 148, y: 182, tower: 'blue' },
        { x: 96,  y: 214, tower: 'blue' },
        { x: 210, y: 112, tower: 'bridge' }, // 虹星スポット！
        { x: 274, y: 72,  tower: 'pink' },
        { x: 326, y: 104, tower: 'pink' },
        { x: 274, y: 142, tower: 'pink' },
        { x: 326, y: 178, tower: 'pink' },
        { x: 278, y: 214, tower: 'pink' }
      ];
      const activeItems = [];
      const pops = [];
      let spawnTimer = 0.25;
      let feverFlash = 0;

      const spawnOne = () => {
        const free = slots.filter((s, idx) => !activeItems.some((it) => it.idx === idx));
        if (free.length === 0) return;
        const picked = free[Math.floor(Math.random() * free.length)];
        const idx = slots.indexOf(picked);
        const r = Math.random();
        let kind = 'win';
        if (picked.tower === 'bridge' || r < 0.16) kind = 'star';
        else if (r > 0.84) kind = 'cloud';
        activeItems.push({
          idx,
          x: picked.x,
          y: picked.y,
          tower: picked.tower,
          kind,
          life: kind === 'star' ? 1.55 : (kind === 'cloud' ? 1.7 : 1.95),
          maxLife: kind === 'star' ? 1.55 : (kind === 'cloud' ? 1.7 : 1.95)
        });
      };

      const onTap = (e) => {
        e.preventDefault();
        const rect = cv.getBoundingClientRect();
        const cx = (e.clientX - rect.left) * (W / rect.width);
        const cy = (e.clientY - rect.top) * (H / rect.height);
        for (let i = activeItems.length - 1; i >= 0; i--) {
          const it = activeItems[i];
          if (Math.hypot(cx - it.x, cy - it.y) <= 32) {
            activeItems.splice(i, 1);
            if (it.kind === 'cloud') {
              api.addCombo(false);
              api.setScore(api.getScore() - 2);
              KenAudio.playWrong();
              pops.push({ x: it.x, y: it.y, txt: '⚡ -2', col: '#ff6b6b', life: 0.7 });
            } else {
              const c = api.addCombo(true);
              const mult = c >= 5 ? 2 : 1;
              const pts = (it.kind === 'star' ? 3 : 1) * mult;
              api.setScore(api.getScore() + pts);
              if (c >= 5) feverFlash = 0.8;
              if (it.kind === 'star') KenAudio.playCoin();
              else KenAudio.playCorrect();
              pops.push({
                x: it.x,
                y: it.y,
                txt: (it.kind === 'star' ? '🌟 +' : '✨ +') + pts,
                col: it.kind === 'star' ? '#ffe066' : (it.tower === 'pink' ? '#63e6be' : '#ffd43b'),
                life: 0.75
              });
            }
            return;
          }
        }
      };
      cv.addEventListener('pointerdown', onTap);
      this.cleanupFn = () => cv.removeEventListener('pointerdown', onTap);

      let lastT = performance.now();
      const tick = (now) => {
        const dt = Math.min(0.05, (now - lastT) / 1000);
        lastT = now;
        const sec = now / 1000;
        if (feverFlash > 0) feverFlash = Math.max(0, feverFlash - dt);

        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          spawnOne();
          if (activeItems.length < 3 && Math.random() < 0.55) spawnOne();
          spawnTimer = Math.max(0.38, 0.72 - Math.min(0.28, api.getCombo() * 0.03));
        }

        // 夕暮れ〜夜景グラデーション空
        const sky = ctx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, '#0f1c47');
        sky.addColorStop(0.62, '#2d3b75');
        sky.addColorStop(1, '#d97b93');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);

        // FEVERサーチライト演出
        if (api.getCombo() >= 5 || feverFlash > 0) {
          ctx.save();
          ctx.globalAlpha = 0.24;
          const sw = Math.sin(sec * 4) * 55;
          ctx.fillStyle = '#4dabf7';
          ctx.beginPath(); ctx.moveTo(120, 48); ctx.lineTo(75 + sw, 0); ctx.lineTo(155 + sw, 0); ctx.fill();
          ctx.fillStyle = '#ff66c4';
          ctx.beginPath(); ctx.moveTo(300, 42); ctx.lineTo(255 - sw, 0); ctx.lineTo(335 - sw, 0); ctx.fill();
          ctx.restore();
        }

        // ツインタワー本体シルエット＆パネル
        // スカイブリッジ
        ctx.fillStyle = '#ffd43b';
        ctx.fillRect(172, 100, 76, 24);
        ctx.fillStyle = '#ffe8a3';
        ctx.fillRect(172, 224, 76, 18);

        // 左：青タワー
        const bGrad = ctx.createLinearGradient(62, 0, 182, 0);
        bGrad.addColorStop(0, '#0b6fb3'); bGrad.addColorStop(0.5, '#1c9cf6'); bGrad.addColorStop(1, '#0b6fb3');
        ctx.fillStyle = bGrad;
        ctx.fillRect(62, 48, 120, 206);
        ctx.beginPath(); ctx.ellipse(122, 48, 60, 12, 0, 0, Math.PI * 2); ctx.fill();

        // 右：ピンクタワー
        const pGrad = ctx.createLinearGradient(238, 0, 362, 0);
        pGrad.addColorStop(0, '#b82578'); pGrad.addColorStop(0.5, '#ff4fb0'); pGrad.addColorStop(1, '#b82578');
        ctx.fillStyle = pGrad;
        ctx.fillRect(238, 38, 124, 216);
        ctx.beginPath(); ctx.ellipse(300, 38, 62, 12, 0, 0, Math.PI * 2); ctx.fill();

        // 水辺リフレクション
        ctx.fillStyle = '#142048';
        ctx.fillRect(0, 254, W, 36);
        ctx.fillStyle = 'rgba(28,156,246,0.45)';
        ctx.fillRect(72, 260, 100, 24);
        ctx.fillStyle = 'rgba(255,79,176,0.45)';
        ctx.fillRect(248, 260, 104, 24);

        // タイトルロゴ
        ctx.fillStyle = '#fff9db';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('✨ けんちゃんツインタワー ✨', W / 2, 20);

        // 光る窓＆ターゲット描画
        for (let i = activeItems.length - 1; i >= 0; i--) {
          const it = activeItems[i];
          it.life -= dt;
          if (it.life <= 0) {
            if (it.kind !== 'cloud') api.addCombo(false);
            activeItems.splice(i, 1);
            continue;
          }
          const ratio = it.life / it.maxLife;
          const pulse = 1 + Math.sin(sec * 12) * 0.08;
          ctx.save();
          ctx.translate(it.x, it.y);
          ctx.scale(pulse, pulse);
          if (it.kind === 'cloud') {
            ctx.fillStyle = 'rgba(30,41,59,0.9)';
            ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill();
            ctx.font = '24px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('⛈️', 0, 1);
          } else if (it.kind === 'star') {
            ctx.fillStyle = 'rgba(255, 224, 102, 0.92)';
            ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
            ctx.font = '26px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('🌟', 0, 1);
          } else {
            const col = it.tower === 'pink' ? '#2ecc71' : '#ffd43b';
            ctx.fillStyle = col;
            ctx.shadowColor = col;
            ctx.shadowBlur = 14;
            ctx.fillRect(-20, -18, 40, 36);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2.5;
            ctx.strokeRect(-20, -18, 40, 36);
            ctx.shadowBlur = 0;
            ctx.font = '18px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('✨', 0, 1);
          }
          // 残り時間リング
          ctx.strokeStyle = 'rgba(255,255,255,0.85)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, 26, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
          ctx.stroke();
          ctx.restore();
        }

        // 加点ポップ
        for (let i = pops.length - 1; i >= 0; i--) {
          const p = pops[i];
          p.life -= dt;
          p.y -= dt * 36;
          if (p.life <= 0) { pops.splice(i, 1); continue; }
          ctx.globalAlpha = Math.min(1, p.life * 2);
          ctx.fillStyle = p.col;
          ctx.font = 'bold 18px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(p.txt, p.x, p.y);
          ctx.globalAlpha = 1;
        }

        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
  }

  global.KenMiniGames = {
    GAME_META,
    MiniGameManager
  };
})(window);
