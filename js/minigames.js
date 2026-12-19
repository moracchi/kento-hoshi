/* =========================================================
   けんと星 - ご当地ミニゲーム5種＆スター収集システム
   （小学校・ファミレス・けんちゃん家・コンビニ・ひみつきち）
   ========================================================= */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'kento-hoshi-progress-v1';

  const GAME_META = {
    school: {
      id: 'school',
      title: '🏫 スピードさんすうチャレンジ',
      subtitle: '黒板のもんだいに サクサクこたえよう！',
      goal: 5,
      unit: 'もん',
      duration: 30,
      accent: '#339af0'
    },
    famires: {
      id: 'famires',
      title: '🍔 ファミレス おとどけ大作戦！',
      subtitle: 'ちゅうもん通りに メニューをそろえてね！',
      goal: 4,
      unit: 'くみ',
      duration: 35,
      accent: '#fa5252'
    },
    house: {
      id: 'house',
      title: '🏠 おもちゃ おかたづけタイム！',
      subtitle: 'とびだす おもちゃをタップ！ 💤には注意！',
      goal: 15,
      unit: 'てん',
      duration: 25,
      accent: '#ff922b'
    },
    conbini: {
      id: 'conbini',
      title: '🏪 ぴぴっと レジうち名人！',
      subtitle: '赤いスキャン枠に 商品がきたら「ピッ！」',
      goal: 12,
      unit: 'てん',
      duration: 28,
      accent: '#20c997'
    },
    core: {
      id: 'core',
      title: '✨ けんと星 スター防衛ミッション！',
      subtitle: 'ながれ星と 隕石をタップして ほしを守ろう！',
      goal: 14,
      unit: 'こ',
      duration: 25,
      accent: '#9775fa'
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
      const def = {
        games: {
          school: { best: 0, cleared: false },
          famires: { best: 0, cleared: false },
          house: { best: 0, cleared: false },
          conbini: { best: 0, cleared: false },
          core: { best: 0, cleared: false }
        }
      };
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed.games) {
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
      } catch (_) {}
      return def;
    }

    _saveProgress() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.progress));
      } catch (_) {}
    }

    getStats() {
      let clearedCount = 0;
      Object.keys(this.progress.games).forEach((k) => {
        if (this.progress.games[k].cleared) clearedCount++;
      });
      return {
        clearedCount: clearedCount,
        total: 5,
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

    _startCurrentGame() {
      this._stopLoop();
      const id = this.currentGameId;
      const meta = GAME_META[id];
      let timeLeft = meta.duration;
      let score = 0;
      let finished = false;

      const setScore = (v) => {
        score = Math.max(0, v);
        this.scoreEl.textContent = score + meta.unit;
      };
      setScore(0);
      this.timerEl.textContent = '⏱️ ' + timeLeft + 'びょう';

      const finishGame = () => {
        if (finished) return;
        finished = true;
        this._stopLoop();
        this._showResult(id, score);
      };

      this.timerId = setInterval(() => {
        timeLeft -= 1;
        this.timerEl.textContent = '⏱️ ' + Math.max(0, timeLeft) + 'びょう';
        if (timeLeft <= 0) {
          finishGame();
        }
      }, 1000);

      if (id === 'school') {
        this._runSchoolGame(setScore, () => score);
      } else if (id === 'famires') {
        this._runFamiresGame(setScore, () => score);
      } else if (id === 'house') {
        this._runHouseGame(setScore, () => score);
      } else if (id === 'conbini') {
        this._runConbiniGame(setScore, () => score);
      } else if (id === 'core') {
        this._runCoreGame(setScore, () => score);
      }
    }

    _showResult(gameId, score) {
      const meta = GAME_META[gameId];
      const rec = this.progress.games[gameId];
      const cleared = score >= meta.goal;
      const isNewBest = score > rec.best;
      const isNewStar = cleared && !rec.cleared;

      if (isNewBest) rec.best = score;
      if (cleared) rec.cleared = true;
      this._saveProgress();

      if (cleared) {
        KenAudio.playFanfare();
      } else {
        KenAudio.playClick();
      }

      if (this.onProgressChange) {
        this.onProgressChange(this.getStats());
      }

      this.stageEl.innerHTML =
        '<div class="mg-result">' +
          '<div class="mg-res-icon">' + (cleared ? '🎉⭐🎉' : '👏✨') + '</div>' +
          '<div class="mg-res-title">' + (isNewStar ? 'スターを ゲットしたよ！' : (cleared ? 'クリア おめでとう！' : 'おつかれさま！もうひと息！')) + '</div>' +
          '<div class="mg-res-score">' + score + ' <span>' + meta.unit + '</span></div>' +
          '<div class="mg-res-meta">' +
            (isNewBest ? '<span class="mg-badge-new">🏆 ベストこうしん！</span>' : '') +
            '<span>ベストきろく：' + rec.best + meta.unit + '</span>' +
          '</div>' +
          '<div class="mg-res-btns">' +
            '<button class="mg-btn-retry" id="mgBtnRetry">🔁 もう1回あそぶ</button>' +
            '<button class="mg-btn-done" id="mgBtnDone">🌍 まちへもどる</button>' +
          '</div>' +
        '</div>';

      const retryBtn = document.getElementById('mgBtnRetry');
      const doneBtn = document.getElementById('mgBtnDone');
      if (retryBtn) {
        retryBtn.addEventListener('click', () => {
          KenAudio.playClick();
          this._startCurrentGame();
        });
      }
      if (doneBtn) {
        doneBtn.addEventListener('click', () => {
          KenAudio.playClick();
          this.close();
        });
      }
    }

    /* =======================================================
       1. 🏫 けんちゃん小学校：スピードさんすうチャレンジ
       ======================================================= */
    _runSchoolGame(setScore, getScore) {
      let combo = 0;

      this.stageEl.innerHTML =
        '<div class="mg-school">' +
          '<div class="mg-blackboard">' +
            '<div class="mg-combo" id="mgSchoolCombo">じゅんび OK！</div>' +
            '<div class="mg-question" id="mgSchoolQ">3 + 4 = ?</div>' +
          '</div>' +
          '<div class="mg-choices" id="mgSchoolChoices"></div>' +
        '</div>';

      const qEl = document.getElementById('mgSchoolQ');
      const comboEl = document.getElementById('mgSchoolCombo');
      const choicesEl = document.getElementById('mgSchoolChoices');

      const nextQuestion = () => {
        const solved = getScore();
        let a, b, op, ans;
        const r = Math.random();
        if (solved < 3 || r < 0.45) {
          a = 2 + Math.floor(Math.random() * (solved > 6 ? 18 : 11));
          b = 1 + Math.floor(Math.random() * (solved > 6 ? 15 : 9));
          op = '+';
          ans = a + b;
        } else if (r < 0.78) {
          a = 6 + Math.floor(Math.random() * 16);
          b = 1 + Math.floor(Math.random() * (a - 1));
          op = '−';
          ans = a - b;
        } else {
          a = 2 + Math.floor(Math.random() * 8);
          b = 2 + Math.floor(Math.random() * 8);
          op = '×';
          ans = a * b;
        }

        qEl.textContent = a + ' ' + op + ' ' + b + ' = ?';

        const opts = new Set([ans]);
        while (opts.size < 4) {
          const delta = (Math.floor(Math.random() * 7) - 3) || 4;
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
              combo++;
              setScore(getScore() + 1);
              KenAudio.playCorrect();
              comboEl.textContent = combo >= 3 ? '🔥 ' + combo + 'れんぞく せいかい！' : '⭕ せいかい！すごい！';
              nextQuestion();
            } else {
              combo = 0;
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
       2. 🍔 ファミレス けんちゃんズ：おとどけ大作戦！
       ======================================================= */
    _runFamiresGame(setScore, getScore) {
      const MENU = [
        { key: 'burger', icon: '🍔', name: 'バーガー' },
        { key: 'fries', icon: '🍟', name: 'ポテト' },
        { key: 'pasta', icon: '🍝', name: 'パスタ' },
        { key: 'parfait', icon: '🍨', name: 'パフェ' },
        { key: 'juice', icon: '🧃', name: 'ジュース' }
      ];
      let order = [];
      let tray = [];

      this.stageEl.innerHTML =
        '<div class="mg-famires">' +
          '<div class="mg-customer-box">' +
            '<div class="mg-cust-face" id="mgCustFace">😊 おきゃくさま</div>' +
            '<div class="mg-order-bubble" id="mgOrderBubble"></div>' +
          '</div>' +
          '<div class="mg-tray-box">' +
            '<div class="mg-tray-label">🍽️ トレイ（タップでそろえよう）</div>' +
            '<div class="mg-tray-items" id="mgTrayItems"></div>' +
          '</div>' +
          '<div class="mg-kitchen-row" id="mgKitchenRow"></div>' +
        '</div>';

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
        const count = getScore() >= 3 ? 3 : 2;
        order = [];
        for (let i = 0; i < count; i++) {
          order.push(MENU[Math.floor(Math.random() * MENU.length)]);
        }
        faceEl.textContent = faces[Math.floor(Math.random() * faces.length)];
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
              setScore(getScore() + 1);
              KenAudio.playCorrect();
              faceEl.textContent = '😋 おいしそう！ありがとう！';
              setTimeout(nextOrder, 260);
            }
          } else {
            KenAudio.playWrong();
            tray = [];
            renderTray();
            faceEl.textContent = '💦 あれ？じゅんばんに のせてね！';
          }
        });
        kitchenEl.appendChild(btn);
      });

      nextOrder();
    }

    /* =======================================================
       3. 🏠 けんちゃん家：おもちゃ おかたづけタイム！
       ======================================================= */
    _runHouseGame(setScore, getScore) {
      const ITEMS = [
        { icon: '🚗', pts: 1, kind: 'good' },
        { icon: '🤖', pts: 1, kind: 'good' },
        { icon: '📚', pts: 1, kind: 'good' },
        { icon: '🍪', pts: 2, kind: 'good' },
        { icon: '🌟', pts: 3, kind: 'gold' },
        { icon: '💤', pts: -1, kind: 'bad' }
      ];

      this.stageEl.innerHTML =
        '<div class="mg-house">' +
          '<div class="mg-house-msg" id="mgHouseMsg">おもちゃを ぽんぽんタップして おかたづけ！</div>' +
          '<div class="mg-room-grid" id="mgRoomGrid"></div>' +
        '</div>';

      const msgEl = document.getElementById('mgHouseMsg');
      const gridEl = document.getElementById('mgRoomGrid');
      const cells = [];

      for (let i = 0; i < 9; i++) {
        const cell = document.createElement('button');
        cell.className = 'mg-room-cell';
        cell.dataset.state = 'empty';
        cell.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          const cur = cell._item;
          if (!cur) return;
          cell._item = null;
          cell.textContent = '';
          cell.className = 'mg-room-cell';

          setScore(getScore() + cur.pts);
          if (cur.pts > 0) {
            KenAudio.playCorrect();
            msgEl.textContent = cur.pts >= 3 ? '🌟 ゴールデンおもちゃ +3てん！' : '✨ かたづけた！ +' + cur.pts;
          } else {
            KenAudio.playWrong();
            msgEl.textContent = '💤 ねむねむ時計だ〜！ -1てん';
          }
        });
        gridEl.appendChild(cell);
        cells.push(cell);
      }

      const spawnTimer = setInterval(() => {
        // ランダムに1〜2マスへアイテムを出現させる
        const emptyCells = cells.filter((c) => !c._item);
        if (emptyCells.length === 0) return;
        const target = emptyCells[Math.floor(Math.random() * emptyCells.length)];
        const r = Math.random();
        let item;
        if (r < 0.14) item = ITEMS[4];      // ゴールデン星
        else if (r < 0.30) item = ITEMS[5]; // ねむねむ時計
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
        }, 1450);
      }, 520);

      this.cleanupFn = () => clearInterval(spawnTimer);
    }

    /* =======================================================
       4. 🏪 コンビニ けんマート：ぴぴっと レジうち名人！
       ======================================================= */
    _runConbiniGame(setScore, getScore) {
      const GOODS = ['🍙', '🥤', '🥪', '🍦', '🍱', '🍩', '🍗'];

      this.stageEl.innerHTML =
        '<div class="mg-conbini">' +
          '<div class="mg-belt-msg" id="mgBeltMsg">赤いスキャンわくに 来たらタップ！</div>' +
          '<div class="mg-belt" id="mgBelt">' +
            '<div class="mg-scan-zone"></div>' +
            '<div class="mg-belt-items" id="mgBeltItems"></div>' +
          '</div>' +
          '<button class="mg-scan-btn" id="mgScanBtn">🔊 ピッ！スキャンする</button>' +
        '</div>';

      const msgEl = document.getElementById('mgBeltMsg');
      const itemsWrap = document.getElementById('mgBeltItems');
      const scanBtn = document.getElementById('mgScanBtn');

      const items = [];
      let spawnAcc = 0.6;
      let lastTs = performance.now();

      const spawnItem = () => {
        const el = document.createElement('div');
        el.className = 'mg-belt-item';
        el.textContent = GOODS[Math.floor(Math.random() * GOODS.length)];
        itemsWrap.appendChild(el);
        items.push({ el: el, x: 108, speed: 34 + Math.random() * 14, scanned: false });
      };

      const doScan = () => {
        // 中央（x: 38〜62%）内にある未スキャン商品を探す
        let best = null;
        let bestDist = Infinity;
        for (let i = 0; i < items.length; i++) {
          const it = items[i];
          if (it.scanned) continue;
          const d = Math.abs(it.x - 50);
          if (d < 16 && d < bestDist) {
            bestDist = d;
            best = it;
          }
        }
        if (best) {
          best.scanned = true;
          best.el.classList.add('scanned');
          const pts = bestDist < 7 ? 2 : 1;
          setScore(getScore() + pts);
          KenAudio.playBeep();
          msgEl.textContent = pts === 2 ? '✨ どまんなか！パーフェクト +2！' : '👌 ピッ！おかいあげ +1';
        } else {
          KenAudio.playWrong();
          msgEl.textContent = '💦 からぶり！わくの中をねらってね';
        }
      };

      scanBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        doScan();
      });

      const tick = (now) => {
        const dt = Math.min(0.05, (now - lastTs) / 1000);
        lastTs = now;

        spawnAcc -= dt;
        if (spawnAcc <= 0) {
          spawnItem();
          spawnAcc = 0.85 + Math.random() * 0.45;
        }

        for (let i = items.length - 1; i >= 0; i--) {
          const it = items[i];
          it.x -= it.speed * dt;
          it.el.style.left = it.x.toFixed(1) + '%';
          if (it.x < -12) {
            it.el.remove();
            items.splice(i, 1);
          }
        }

        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    /* =======================================================
       5. ✨ ひみつきち：けんと星 スター防衛ミッション！
       ======================================================= */
    _runCoreGame(setScore, getScore) {
      this.stageEl.innerHTML =
        '<div class="mg-core">' +
          '<div class="mg-core-msg" id="mgCoreMsg">ながれ星⭐と隕石☄️をタップでキャッチ！</div>' +
          '<div class="mg-space-field" id="mgSpaceField">' +
            '<div class="mg-mini-planet">🪐</div>' +
          '</div>' +
        '</div>';

      const msgEl = document.getElementById('mgCoreMsg');
      const fieldEl = document.getElementById('mgSpaceField');
      const objs = [];
      let spawnAcc = 0.3;
      let lastTs = performance.now();

      const spawnObj = () => {
        const a = Math.random() * Math.PI * 2;
        const startX = 50 + Math.cos(a) * 56;
        const startY = 50 + Math.sin(a) * 56;
        const r = Math.random();
        const type = r < 0.2 ? 'gold' : (r < 0.48 ? 'meteor' : 'star');
        const el = document.createElement('button');
        el.className = 'mg-space-obj ' + type;
        el.textContent = type === 'gold' ? '🌟' : (type === 'meteor' ? '☄️' : '⭐');
        const obj = {
          el: el,
          x: startX,
          y: startY,
          vx: (50 - startX) * (0.34 + Math.random() * 0.16),
          vy: (50 - startY) * (0.34 + Math.random() * 0.16),
          type: type,
          alive: true
        };

        el.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          if (!obj.alive) return;
          obj.alive = false;
          el.remove();
          const pts = type === 'gold' ? 3 : (type === 'meteor' ? 2 : 1);
          setScore(getScore() + pts);
          KenAudio.playCorrect();
          msgEl.textContent = type === 'meteor' ? '🛡️ いんせきブロック！ +' + pts : '✨ パワーチャージ！ +' + pts;
        });

        fieldEl.appendChild(el);
        objs.push(obj);
      };

      const tick = (now) => {
        const dt = Math.min(0.05, (now - lastTs) / 1000);
        lastTs = now;

        spawnAcc -= dt;
        if (spawnAcc <= 0) {
          spawnObj();
          spawnAcc = 0.58;
        }

        for (let i = objs.length - 1; i >= 0; i--) {
          const o = objs[i];
          if (!o.alive) {
            objs.splice(i, 1);
            continue;
          }
          o.x += o.vx * dt;
          o.y += o.vy * dt;
          o.el.style.left = o.x.toFixed(1) + '%';
          o.el.style.top = o.y.toFixed(1) + '%';

          if (Math.hypot(o.x - 50, o.y - 50) < 11) {
            o.alive = false;
            o.el.remove();
            objs.splice(i, 1);
            if (o.type === 'meteor') {
              setScore(getScore() - 1);
              KenAudio.playWrong();
              msgEl.textContent = '💥 あっ！いんせきが星にあたった！';
            }
          }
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
