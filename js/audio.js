/* =========================================================
   けんと星 - Web Audio API ポップ効果音シンセ
   ========================================================= */

(function (global) {
  'use strict';

  class SoundManager {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.lastStepTime = 0;
      this.lastCrossingTime = 0;
    }

    /** ユーザー操作後に AudioContext を起動する（iOS Safari 完全対応） */
    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      // iOS Safari で確実にオーディオ出力を解放するための無音1サンプル再生
      if (!this._iosUnlocked) {
        try {
          const buf = this.ctx.createBuffer(1, 1, 22050);
          const src = this.ctx.createBufferSource();
          src.buffer = buf;
          src.connect(this.ctx.destination);
          src.start(0);
          this._iosUnlocked = true;
        } catch (e) {
          // 失敗時は次のタッチで再試行
        }
      }
    }

    setMuted(m) {
      this.muted = !!m;
    }

    toggleMute() {
      this.muted = !this.muted;
      if (!this.muted) {
        this.unlock();
        this.playClick();
      }
      return this.muted;
    }

    _playTone(freq, endFreq, duration, type, volume, delay) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime + (delay || 0);
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq && endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume || 0.1, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playClick() {
      this._playTone(540, 760, 0.08, 'triangle', 0.11);
    }

    playJump() {
      this._playTone(300, 680, 0.16, 'sine', 0.13);
    }

    playLand() {
      this._playTone(180, 95, 0.09, 'triangle', 0.09);
    }

    /** 歩行時のトコトコ足音 */
    playStep(isDash) {
      if (this.muted || !this.ctx) return;
      const nowMs = performance.now();
      const interval = isDash ? 210 : 320;
      if (nowMs - this.lastStepTime < interval) return;
      this.lastStepTime = nowMs;
      const pitch = 210 + Math.random() * 55;
      this._playTone(pitch, pitch * 0.72, 0.055, 'triangle', 0.05);
    }

    /** 総武線 乗車／発車メロディ風の爽やかなチャイム */
    playTrainChime() {
      const notes = [523.25, 659.25, 783.99, 1046.5]; // ド・ミ・ソ・高いド
      notes.forEach((f, idx) => {
        this._playTone(f, f, 0.24, 'triangle', 0.11, idx * 0.095);
      });
    }

    /** 降車時のやさしい2音チャイム */
    playTrainExit() {
      this._playTone(659.25, 659.25, 0.16, 'sine', 0.1, 0);
      this._playTone(523.25, 523.25, 0.22, 'sine', 0.1, 0.1);
    }

    /** 時間切替時のきらーん音 */
    playTimeShift() {
      this._playTone(587.33, 880, 0.18, 'sine', 0.09, 0);
      this._playTone(880, 1174.66, 0.22, 'triangle', 0.08, 0.08);
    }

    /** 踏切カンカン音（電車が近いときだけ控えめに） */
    playCrossingBell(volumeScale) {
      if (this.muted || !this.ctx) return;
      const nowMs = performance.now();
      if (nowMs - this.lastCrossingTime < 560) return;
      this.lastCrossingTime = nowMs;
      const v = Math.min(0.08, 0.08 * (volumeScale || 0.5));
      this._playTone(760, 755, 0.18, 'sine', v, 0);
      this._playTone(1520, 1510, 0.14, 'triangle', v * 0.45, 0);
    }

    /** ミニゲーム：正解ピンポン音 */
    playCorrect() {
      this._playTone(659.25, 659.25, 0.09, 'sine', 0.13, 0);
      this._playTone(880, 1046.5, 0.18, 'triangle', 0.13, 0.08);
    }

    /** ミニゲーム：ミスブザー音 */
    playWrong() {
      this._playTone(220, 165, 0.18, 'sawtooth', 0.08, 0);
    }

    /** コンビニレジの「ピッ！」スキャン音 */
    playBeep() {
      this._playTone(1760, 1760, 0.075, 'square', 0.06, 0);
    }

    /** スター獲得ファンファーレ */
    playFanfare() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((f, i) => {
        this._playTone(f, f, 0.25, 'triangle', 0.12, i * 0.085);
      });
    }

    /** エレベーターのウィーン＆到着チーン音 */
    playElevatorMove() {
      this._playTone(220, 440, 0.65, 'sine', 0.08, 0);
      this._playTone(440, 260, 0.55, 'sine', 0.07, 0.65);
    }

    playElevatorDing() {
      this._playTone(1046.5, 1046.5, 0.42, 'sine', 0.14, 0);
      this._playTone(1567.98, 1567.98, 0.35, 'triangle', 0.08, 0.06);
    }

    /** ジャンプ台のびよーん大ジャンプ音 */
    playSuperJump() {
      this._playTone(260, 1180, 0.34, 'sine', 0.15, 0);
      this._playTone(390, 1480, 0.28, 'triangle', 0.09, 0.05);
    }

    /** ポヨンバウンス音 */
    playBoing() {
      this._playTone(240, 520, 0.14, 'sine', 0.12, 0);
      this._playTone(520, 310, 0.12, 'triangle', 0.09, 0.1);
    }

    /** ほしコイン取得チャリーン音 */
    playCoin() {
      this._playTone(987.77, 987.77, 0.07, 'sine', 0.12, 0);
      this._playTone(1318.51, 1318.51, 0.22, 'triangle', 0.13, 0.065);
    }

    /** マイカーエンジン始動音 */
    playCarStart() {
      this._playTone(110, 260, 0.22, 'sawtooth', 0.07, 0);
      this._playTone(260, 420, 0.25, 'triangle', 0.09, 0.18);
    }

    /** 花火の打ち上げ＆ドーン音 */
    playFireworkLaunch() {
      this._playTone(320, 1150, 0.48, 'sine', 0.08, 0);
    }

    playFireworkBoom() {
      this._playTone(150, 45, 0.36, 'sawtooth', 0.11, 0);
      this._playTone(880, 420, 0.28, 'triangle', 0.07, 0.04);
      this._playTone(1320, 660, 0.24, 'sine', 0.06, 0.09);
    }

    /** 自販機ガコンッ＆パワーアップ音 */
    playVending() {
      this._playTone(160, 90, 0.1, 'square', 0.07, 0);
      this._playTone(523.25, 783.99, 0.14, 'triangle', 0.11, 0.14);
      this._playTone(783.99, 1046.5, 0.18, 'sine', 0.11, 0.24);
    }

    /** 電車のクラクション（警笛：黄色各停＝爽やか2和音 / 青快速＝重厚3和音） */
    playTrainHorn(isRapid) {
      if (isRapid) {
        this._playTone(349.23, 346, 0.48, 'sawtooth', 0.075, 0);
        this._playTone(440.0, 437, 0.48, 'triangle', 0.09, 0);
        this._playTone(523.25, 520, 0.48, 'sawtooth', 0.06, 0);
      } else {
        this._playTone(440.0, 436, 0.42, 'sawtooth', 0.07, 0);
        this._playTone(554.37, 550, 0.42, 'triangle', 0.095, 0);
      }
    }

    /** 駅の発車ベル（JR総武線風メロディ：駅ごとに2種類） */
    playDepartureMelody(melodyId) {
      if (melodyId === 1) {
        // しょうがっこうまえ駅：チャイム風のやさしいメロディ
        const seq = [
          [698.46, 0.00], [880.00, 0.16], [783.99, 0.32], [523.25, 0.48],
          [523.25, 0.72], [783.99, 0.88], [880.00, 1.04], [698.46, 1.22]
        ];
        seq.forEach(([f, d]) => this._playTone(f, f, 0.26, 'triangle', 0.11, d));
      } else {
        // けんちゃん駅：さわやかな発車メロディ
        const seq = [
          [523.25, 0.00], [659.25, 0.12], [783.99, 0.24], [987.77, 0.36],
          [1046.5, 0.50], [783.99, 0.66], [1046.5, 0.82]
        ];
        seq.forEach(([f, d]) => this._playTone(f, f, 0.24, 'triangle', 0.11, d));
      }
    }

    /** 車内アナウンスチャイム（ピンポンパンポ〜ン） */
    playAnnounceChime() {
      const seq = [[659.25, 0], [523.25, 0.13], [587.33, 0.26], [392.0, 0.4]];
      seq.forEach(([f, d]) => this._playTone(f, f, 0.22, 'sine', 0.11, d));
    }

    /** ペット：ワンちゃんの元気な鳴き声 */
    playDogBark() {
      this._playTone(460, 740, 0.09, 'triangle', 0.12, 0);
      this._playTone(720, 420, 0.09, 'triangle', 0.1, 0.08);
      this._playTone(500, 790, 0.09, 'triangle', 0.11, 0.2);
    }

    /** ペット：ミニロボのかわいい電子音 */
    playRoboBeep() {
      this._playTone(880, 1320, 0.08, 'sine', 0.1, 0);
      this._playTone(1174.66, 1567.98, 0.1, 'triangle', 0.1, 0.09);
      this._playTone(1567.98, 1046.5, 0.12, 'sine', 0.09, 0.19);
    }

    /** ペット：ちゃトラねこ「たま」の鳴き声 */
    playCatMeow() {
      this._playTone(680, 1080, 0.12, 'triangle', 0.11, 0);
      this._playTone(1080, 620, 0.24, 'triangle', 0.1, 0.12);
    }

    /** ペット：プチドラゴンの元気な鳴き声 */
    playDragonChirp() {
      this._playTone(420, 860, 0.11, 'sawtooth', 0.07, 0);
      this._playTone(660, 1320, 0.16, 'triangle', 0.11, 0.1);
      this._playTone(1046.5, 1567.98, 0.2, 'sine', 0.1, 0.22);
    }

    /** メダルショップ購入チャリーン＆キラキラ音 */
    playPurchase() {
      this._playTone(783.99, 783.99, 0.09, 'triangle', 0.12, 0);
      this._playTone(1046.5, 1046.5, 0.11, 'triangle', 0.12, 0.08);
      this._playTone(1567.98, 1567.98, 0.26, 'sine', 0.13, 0.17);
    }

    /** メダルガチャ回転＆開封音 */
    playGachaRoll() {
      for (let i = 0; i < 5; i++) {
        this._playTone(280 + i * 45, 340 + i * 45, 0.06, 'square', 0.06, i * 0.09);
      }
      this._playTone(587.33, 1318.51, 0.22, 'triangle', 0.12, 0.5);
    }

    /** ⛲ ツインタワー音楽ふんすいショーのキラキラメロディ */
    playFountainShow() {
      const seq = [
        [523.25, 0.00], [659.25, 0.11], [783.99, 0.22], [1046.5, 0.33],
        [987.77, 0.48], [1046.5, 0.60], [1318.51, 0.74], [1567.98, 0.90]
      ];
      seq.forEach(([f, d]) => this._playTone(f, f * 1.01, 0.24, 'sine', 0.11, d));
    }

    /** 📸 記念フォト・カメラシャッター音 */
    playCameraShutter() {
      this._playTone(1400, 420, 0.06, 'square', 0.09, 0);
      this._playTone(900, 260, 0.07, 'triangle', 0.08, 0.055);
      this._playTone(1046.5, 1318.51, 0.16, 'sine', 0.1, 0.14);
    }

    /** 🚁 ヘリコプター離陸音 */
    playHeliTakeoff() {
      this._playTone(90, 240, 0.35, 'sawtooth', 0.06, 0);
      this._playTone(180, 420, 0.4, 'triangle', 0.08, 0.15);
      this._playTone(523.25, 783.99, 0.25, 'sine', 0.09, 0.35);
    }

    /** 🚁 ヘリコプターのやさしいローター回転音 */
    playHeliChop(turbo) {
      this._playTone(turbo ? 125 : 95, turbo ? 72 : 55, 0.065, 'triangle', 0.042, 0);
    }

    /** ✏️ えんぴつ削りのガリガリ回転音（削れるほど音程UP！） */
    playSharpenCrank(progressRatio) {
      const f = 220 + (progressRatio || 0) * 420;
      this._playTone(f, f * 1.18, 0.055, 'sawtooth', 0.045, 0);
    }
  }

  global.KenAudio = new SoundManager();
})(window);
