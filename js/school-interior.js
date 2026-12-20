/* =========================================================
   けんと星 - けんちゃん小学校 3D校内＆「3Dさんすう学校 大ぼうけん！」
   全11エリア（2ねん1くみ〜しょくいんしつ・すいそうのみち）＋長い廊下＋
   全ギミック（ふうせん・トランポリン・ルーレット・ボウリング・かみひこうき・
   たからばこ・すず・ガチャ・コピーき・すいそう・逃げるねこ・かいとうせき）
   ========================================================= */

(function (global) {
  'use strict';

  const FLOOR_Y = 0;
  const W = 4;
  const HW = 2;
  const H = 3.05;
  const WT = 0.25;
  const DW = 1.5;
  const DH = 2.08;
  const Z0 = 1.5;
  const ZEND = -160;
  const BELL_BOTTOM = 1.82;
  const ENDX = -0.9;
  const RX0 = -9.25;
  const RX1 = -HW - WT;
  const RXM = (RX0 + RX1) / 2;
  const RW = RX1 - RX0;
  const GRAY_Z = -23;
  const POD = { x: 0.55, z: -157.1 };
  const SP = { z0: -146, z1: -149, x0: -12, zc: -147.5 };
  const AQ = { x0: -7, x1: -5, zb: -148.9, zf: -148.38, y0: 0.8, y1: 1.32, top: 0.74, xc: -6, zc: -148.64 };
  const SR = { x0: -6, x1: 4, z0: ZEND - 8, z1: ZEND - 0.2 };
  const ROUL = { x: -5.75, y: 1.62, z: -23.1 - 0.075 };
  const COPIER = { x: -8.5, z: -139.5 };
  const KOCHO_SEAT = { x: -8.45, z: -120 };
  const PLAY_AREA = { x0: -7.0, x1: -2.9, z0: -47.6, z1: -25.6 };
  const BOWL = { x: -8.05, z0: -30.6, zp: -44.6 };
  const TRAMP = { x: -5.2, z: -20.4 };
  const CHEST_Z = [-77, -79, -81, -83, -85];
  const GACHA_Z = [-105.2, -108.8];
  const PANELS = [-19.5, -46, -78, -110, -141];
  const FONT = '"M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Hiragino Sans", sans-serif';
  const INV_MAX = 5;
  const PLACE = ['せん', 'ひゃく', 'じゅう', 'いち'];
  const SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹';

  const START_POS = { x: 0, z: -1.6, dirX: 0, dirZ: -1 };
  const ADVENTURE_START = { x: -3.2, z: -7.2, dirX: -0.45, dirZ: 0.89 };

  const ROOMS = [
    { id: 'ni1',   icon: '🏫', name: '2ねん1くみ',       z0: 1.5,  z1: -10,  doors: [-5] },
    { id: 'smile', icon: '😊', name: 'スマイルルーム',   z0: -10,  z1: -23,  doors: [-16.5] },
    { id: 'play',  icon: '🏀', name: 'プレイルーム',     z0: -23,  z1: -49,  doors: [-28.5, -43.5] },
    { id: 'k7',    icon: '✈️', name: '7くみ',            z0: -49,  z1: -75,  doors: [-54.5, -69.5] },
    { id: 'junbi', icon: '📦', name: '7くみ じゅんびしつ', z0: -75, z1: -87, doors: [-81] },
    { id: 'suzu',  icon: '🔔', name: 'すずのま',         z0: -87,  z1: -101, doors: [-94] },
    { id: 'souko', icon: '🎰', name: 'Aそうこ',          z0: -101, z1: -113, doors: [-107] },
    { id: 'kocho', icon: '👑', name: 'こうちょうしつ',   z0: -113, z1: -127, doors: [-120] },
    { id: 'jimu',  icon: '🖨️', name: 'じむしつ',         z0: -127, z1: -145, doors: [-134] }
  ];

  const RB = [
    { id: 'ni1',   lo: -9.8,   hi: 1.2 },
    { id: 'smile', lo: -22.9,  hi: -10.0 },
    { id: 'play',  lo: -48.9,  hi: -23.1 },
    { id: 'k7',    lo: -74.9,  hi: -49.1 },
    { id: 'junbi', lo: -86.9,  hi: -75.1 },
    { id: 'suzu',  lo: -100.9, hi: -87.1 },
    { id: 'souko', lo: -112.9, hi: -101.1 },
    { id: 'kocho', lo: -126.9, hi: -113.1 },
    { id: 'jimu',  lo: -144.9, hi: -127.1 }
  ];
  const RBI = {};
  RB.forEach((r) => { RBI[r.id] = r; });

  const AREA_META = {
    c:     { icon: '🏫', name: 'けんちゃん小学校 ろうか' },
    side:  { icon: '🐟', name: 'すいそうの みち' },
    staff: { icon: '👩‍🏫', name: 'しょくいんしつ' },
    ni1:   { icon: '🏫', name: '2ねん1くみ' },
    smile: { icon: '😊', name: 'スマイルルーム' },
    play:  { icon: '🏀', name: 'プレイルーム' },
    k7:    { icon: '✈️', name: '7くみ' },
    junbi: { icon: '📦', name: '7くみ じゅんびしつ' },
    suzu:  { icon: '🔔', name: 'すずのま' },
    souko: { icon: '🎰', name: 'Aそうこ' },
    kocho: { icon: '👑', name: 'こうちょうしつ' },
    jimu:  { icon: '🖨️', name: 'じむしつ' }
  };

  const ROOM_TIPS = {
    ni1:   'ともだちに あいさつ すると すうじカードを くれるよ！ せんせいは とき方の ヒント！',
    smile: 'ふうせんに さわると すうじゲット！ トランポリンで 天井のにじいろふうせんに とどくかも！',
    play:  'ルーレット・ボウリング・はねるボールで すうじゲット！ ストライクなら にじいろカード！',
    k7:    'ともだちが なげる かみひこうきを キャッチ！ たかいときは ジャンプ！',
    junbi: 'たからばこを あけてみよう！ なにが でるかな？',
    suzu:  'すずの したで ジャンプ！ すずの すうじが もらえるよ♪',
    souko: 'ガチャガチャを まわそう！ にじいろカードは どの すうじにも なれるよ！',
    kocho: 'こうちょうせんせいに あいさつすると こたえの すうじを 1つ くれるよ（1もんに1かい）',
    jimu:  'コピーきの すうじが どんどんかわるよ。ほしい すうじの ときに おそう！',
    side:  'すいそうの さかなに えさを あげると あわの すうじが でてくるよ！',
    staff: 'しょくいんしつの せんせいに あいさつすると すきな すうじを くれるよ！'
  };

  const NAV_SPOTS = [
    { id: 'exit',  icon: '🚪', name: 'げんかん（そとへ）', x: 0,     z: 0.8 },
    { id: 'ni1',   icon: '🏫', name: '2ねん1くみ',         x: -5.5,  z: -5.0 },
    { id: 'smile', icon: '😊', name: 'スマイルルーム',     x: -5.5,  z: -16.5 },
    { id: 'play',  icon: '🏀', name: 'プレイルーム',       x: -5.5,  z: -35.0 },
    { id: 'k7',    icon: '✈️', name: '7くみ',              x: -5.5,  z: -60.0 },
    { id: 'junbi', icon: '📦', name: '7くみ じゅんびしつ', x: -5.5,  z: -81.0 },
    { id: 'suzu',  icon: '🔔', name: 'すずのま',           x: -5.5,  z: -94.0 },
    { id: 'souko', icon: '🎰', name: 'Aそうこ（ガチャ）',  x: -5.5,  z: -107.0 },
    { id: 'kocho', icon: '👑', name: 'こうちょうしつ',     x: -5.5,  z: -120.0 },
    { id: 'jimu',  icon: '🖨️', name: 'じむしつ（コピー）', x: -5.5,  z: -134.0 },
    { id: 'side',  icon: '🐟', name: 'すいそうの みち',    x: -6.0,  z: -147.5 },
    { id: 'pod',   icon: '🎤', name: 'クイズ かいとうせき', x: POD.x, z: POD.z + 1.0 },
    { id: 'staff', icon: '👩‍🏫', name: 'しょくいんしつ',     x: -1.5,  z: ZEND - 3.5 }
  ];

  const DOORZ = [];
  ROOMS.forEach((r) => r.doors.forEach((z) => DOORZ.push(z)));

  const C = {
    wall: 0xf4ecd8, wain: 0xe0cfa8, base: 0x8a6a4a, frame: 0x8a5a2c,
    door: 0xc89a62, glass: 0xbfe3f2, pillar: 0xeadfc6, sill: 0xd8b98a,
    mull: 0xe6e6e6, cork: 0xc49a6c, ceil: 0xfbf8f0
  };

  const DCOL = ['#e2483d', '#ff7f11', '#d99a00', '#43a047', '#00897b', '#1e88e5', '#5e35b1', '#d81b60', '#8e24aa', '#6d4c41'];
  const DIG = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'W'];
  const KIDS = ['kidA', 'kidB', 'kidC', 'kidD', 'kidE', 'kidF'];
  const FISH_COL = [0xff7f2a, 0xff5a36, 0xffb703, 0xf4f4f4, 0x333333, 0xff8fab, 0x9aa5b1];

  const PTYPES = {
    kidA:    { kid: 1, hair: 0x2b1d14, style: 'short', shirt: 0x7bd389, pants: 0x3d5a80 },
    kidB:    { kid: 1, hair: 0x3a2416, style: 'bob',   shirt: 0xff8fab, skirt: 0x6a4c93 },
    kidC:    { kid: 1, hair: 0x1e1612, style: 'pony',  shirt: 0xffd166, pants: 0x2d3e6e },
    kidD:    { kid: 1, hair: 0x2a1d15, style: 'short', shirt: 0xf4a261, pants: 0x3d405b },
    kidE:    { kid: 1, hair: 0x20140e, style: 'bob',   shirt: 0x9bb7ff, skirt: 0xc0392b },
    kidF:    { kid: 1, hair: 0x332211, style: 'spiky', shirt: 0xe76f51, pants: 0x264653 },
    tA:      { hair: 0x4a3020, style: 'bun',   shirt: 0xe07a5f, skirt: 0x3d405b },
    tB:      { hair: 0x222222, style: 'short', shirt: 0x6c8ebf, pants: 0x3a3a3a, glasses: 1 },
    tC:      { hair: 0x5a3a22, style: 'bob',   shirt: 0x2a9d8f, pants: 0x264653, stripe: 1 },
    tD:      { hair: 0x6a6a6a, style: 'short', shirt: 0x8d6e63, pants: 0x4a4a4a, glasses: 1 },
    tE:      { hair: 0x3a2416, style: 'pony',  shirt: 0xffb4a2, pants: 0x5a5a7a },
    kocho:   { hair: 0xd0d0d0, style: 'gray',  shirt: 0x2c3550, pants: 0x2c3550, glasses: 1, tie: 0xc0392b },
    jimu:    { hair: 0x3b2a20, style: 'bun',   shirt: 0xd9c6a0, pants: 0x6b705c, blouse: 1 },
    shokuin: { hair: 0x5c3b28, style: 'bob',   shirt: 0xf2a7a7, pants: 0x50586b, lanyard: 1, tie: 0xffd23f }
  };

  /* ---------- ユーティリティ ---------- */
  function rand(a, b) { return a + Math.random() * (b - a); }
  function randi(a, b) { return Math.floor(rand(a, b + 1)); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function damp(a, b, k, dt) { return lerp(a, b, 1 - Math.exp(-k * dt)); }
  function wrapA(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }
  function angDamp(a, b, k, dt) { return a + wrapA(b - a) * (1 - Math.exp(-k * dt)); }
  function easeOut(k) { return 1 - Math.pow(1 - k, 3); }
  function fmtT(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m + ':' + (r < 10 ? '0' : '') + r;
  }
  function fmtT1(sec) {
    const t = Math.max(0, sec);
    const m = Math.floor(t / 60);
    const r = (t - m * 60).toFixed(1);
    return m + ':' + (Number(r) < 10 ? '0' : '') + r;
  }

  /* ---------- 音声（KenAudio 共有 AudioContext ＋ 読み上げ TTS） ---------- */
  const NOTES = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 783.99, 880];
  let noiseBuf = null;

  function getCtx() {
    if (typeof KenAudio === 'undefined' || KenAudio.muted) return null;
    if (!KenAudio.ctx) KenAudio.unlock();
    return KenAudio.ctx || null;
  }
  function sTone(f, d, type, v, w, f2) {
    const ac = getCtx();
    if (!ac) return;
    try {
      const t = ac.currentTime + (w || 0);
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(f, t);
      if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(v || 0.12, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g);
      g.connect(ac.destination);
      o.start(t);
      o.stop(t + d + 0.05);
    } catch (_) {}
  }
  function sNoise(d, v, freq, w, type) {
    const ac = getCtx();
    if (!ac) return;
    try {
      if (!noiseBuf) {
        noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
        const a = noiseBuf.getChannelData(0);
        for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
      }
      const t = ac.currentTime + (w || 0);
      const s = ac.createBufferSource();
      const f = ac.createBiquadFilter();
      const g = ac.createGain();
      s.buffer = noiseBuf;
      f.type = type || 'lowpass';
      f.frequency.value = freq || 1000;
      g.gain.setValueAtTime(v || 0.1, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      s.connect(f); f.connect(g); g.connect(ac.destination);
      s.start(t, Math.random() * 0.5);
      s.stop(t + d + 0.05);
    } catch (_) {}
  }

  const SFX = {
    tick()   { sTone(1000, 0.03, 'square', 0.03); },
    greet()  { sTone(784, 0.12, 'sine', 0.12); sTone(1046, 0.18, 'sine', 0.12, 0.1); },
    good()   { sTone(1046, 0.1, 'sine', 0.11); sTone(1318, 0.1, 'sine', 0.11, 0.08); sTone(1568, 0.18, 'sine', 0.11, 0.16); },
    digit(d) {
      if (d === 'W') { [1046, 1318, 1568, 2093, 2637].forEach((f, i) => sTone(f, 0.16, 'sine', 0.08, i * 0.06)); return; }
      const f = NOTES[Number(d) || 0];
      sTone(f * 2, 0.14, 'triangle', 0.11);
      sTone(f * 3, 0.18, 'sine', 0.05, 0.07);
    },
    pop()     { sNoise(0.12, 0.25, 2600, 0, 'highpass'); sTone(1100, 0.09, 'square', 0.05, 0, 300); },
    bell(d)   { const f = NOTES[Number(d) || 0] * 2; [1, 2.76, 5.4].forEach((m, k) => sTone(f * m, 1.2 / (k + 1), 'sine', 0.1 / (k + 1))); },
    spin()    { sTone(1800, 0.025, 'square', 0.03); },
    crank()   { for (let i = 0; i < 5; i++) sTone(260 + i * 30, 0.06, 'square', 0.05, i * 0.13); sNoise(0.15, 0.06, 900, 0.6); },
    capsule() { sTone(500, 0.18, 'triangle', 0.08, 0, 1300); sNoise(0.06, 0.2, 3200, 0.18, 'highpass'); },
    print()   { for (let i = 0; i < 7; i++) sNoise(0.05, 0.07, 1800, i * 0.06, 'bandpass'); sTone(880, 0.1, 'sine', 0.06, 0.45); },
    chest()   { sTone(200, 0.2, 'sawtooth', 0.04, 0, 330); [784, 988, 1175, 1568].forEach((f, i) => sTone(f, 0.15, 'triangle', 0.07, 0.2 + i * 0.07)); },
    bubble()  { [0, 0.1, 0.2].forEach((w, i) => sTone(500 + i * 160, 0.08, 'sine', 0.07, w, 900 + i * 200)); },
    plane()   { sTone(500, 0.25, 'sine', 0.05, 0, 1200); },
    drop()    { sTone(700, 0.25, 'triangle', 0.08, 0, 300); },
    full()    { sTone(330, 0.12, 'square', 0.06); sTone(262, 0.22, 'square', 0.06, 0.12); },
    pick()    { sTone(880, 0.08, 'triangle', 0.09); sTone(1320, 0.1, 'triangle', 0.09, 0.06); },
    housou()  { [523, 659, 784, 1046].forEach((f, i) => sTone(f, 0.34, 'triangle', 0.09, i * 0.26)); },
    chime()   { [659, 523, 587, 392, 392, 587, 659, 523].forEach((f, i) => sTone(f, 0.45, 'triangle', 0.08, i * 0.36)); },
    drum()    { for (let i = 0; i < 16; i++) sNoise(0.05, 0.04 + i * 0.005, 600, i * 0.065); sTone(196, 0.25, 'sine', 0.2, 1.05); },
    pinpon()  { [[1318, 0], [1046, 0.17], [1318, 0.45], [1046, 0.62]].forEach(([f, w]) => { sTone(f, 0.36, 'sine', 0.15, w); sTone(f * 2, 0.22, 'sine', 0.04, w); }); },
    buzz()    { sTone(140, 0.4, 'square', 0.09, 0); sTone(147, 0.4, 'sawtooth', 0.05, 0); sTone(140, 0.5, 'square', 0.09, 0.45); },
    fanfare() { [523, 659, 784, 1046].forEach((f, i) => sTone(f, 0.18, 'square', 0.06, i * 0.12)); sTone(1046, 0.7, 'triangle', 0.11, 0.5); sTone(1318, 0.7, 'triangle', 0.09, 0.5); sTone(1568, 0.7, 'triangle', 0.07, 0.5); },
    cheer()   { sNoise(1.2, 0.08, 1500, 0, 'bandpass'); [523, 659, 784, 1046, 1318].forEach((f, i) => sTone(f, 0.22, 'triangle', 0.08, i * 0.1)); },
    kira()    { [2093, 2637, 3136, 3951, 3136, 3951].forEach((f, i) => sTone(f, 0.12, 'sine', 0.06, i * 0.07)); },
    whoosh()  { sNoise(0.22, 0.09, 1200, 0, 'bandpass'); },
    roll()    { sNoise(1.4, 0.06, 260); sTone(70, 1.3, 'sine', 0.06); },
    crash(n)  { for (let i = 0; i < Math.max(2, n); i++) { sNoise(0.1, 0.12, 1800 + i * 200, i * 0.045, 'bandpass'); sTone(500 + i * 90, 0.06, 'square', 0.03, i * 0.045); } },
    boing()   { sTone(170, 0.32, 'sine', 0.13, 0, 560); sTone(340, 0.2, 'triangle', 0.04, 0, 900); },
    meow()    { sTone(720, 0.12, 'triangle', 0.08, 0, 1150); sTone(1150, 0.28, 'triangle', 0.07, 0.12, 620); },
    lucky()   { [784, 988, 1175, 1568, 1175, 1568, 2093, 2637].forEach((f, i) => sTone(f, 0.16, 'triangle', 0.08, i * 0.09)); }
  };

  /* ---------- 日本語よみあげ（任意ON/OFF） ---------- */
  const HAS_TTS = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const YOMI = [
    ['こうちょうせんせい', '校長先生'], ['しょくいんしつ', '職員室'], ['かいとうせき', '解答席'],
    ['こうちょうしつ', '校長室'], ['じゅんびしつ', '準備室'], ['かみひこうき', '紙飛行機'],
    ['たからばこ', '宝箱'], ['2ねん1くみ', 'にねんいちくみ'], ['さんすう学校', '算数学校'],
    ['さんすう', '算数'], ['しょうじょう', '賞状'], ['もんだい', '問題'], ['せいかい', '正解'],
    ['ほうそう', '放送'], ['すいそう', '水槽'], ['ふうせん', '風船'], ['コピーき', 'コピー機'],
    ['じむしつ', '事務室'], ['すずのま', 'スズノマ'], ['Aそうこ', 'エーそうこ'], ['7くみ', 'ななくみ'],
    ['きょうしつ', '教室'], ['せんせい', '先生'], ['ともだち', '友達'], ['すうじ', '数字'],
    ['ろうか', '廊下'], ['けた', '桁'], ['はかせ', '博士'], ['めいじん', '名人'],
    ['にじいろ', '虹色'], ['ひっさん', '筆算'], ['くらい', '位'], ['さいごの', '最後の']
  ];
  let voiceEnabled = true;
  let jaVoice = null;
  function pickVoice() {
    if (!HAS_TTS) return;
    try {
      const vs = window.speechSynthesis.getVoices();
      jaVoice = vs.find((v) => /^ja/i.test(v.lang) && /kyoko|o-ren|siri|nanami/i.test(v.name))
        || vs.find((v) => /^ja/i.test(v.lang)) || null;
    } catch (_) {}
  }
  if (HAS_TTS) {
    pickVoice();
    try { window.speechSynthesis.onvoiceschanged = pickVoice; } catch (_) {}
  }
  function speak(text, opts) {
    if (!voiceEnabled || !HAS_TTS || (typeof KenAudio !== 'undefined' && KenAudio.muted)) return;
    opts = opts || {};
    try {
      let s = String(text);
      for (let i = 0; i < YOMI.length; i++) {
        if (s.indexOf(YOMI[i][0]) >= 0) s = s.split(YOMI[i][0]).join(YOMI[i][1]);
      }
      s = s.replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu, '')
        .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, '')
        .replace(/〜/g, 'ー')
        .replace(/\n/g, '、')
        .replace(/[ 　]+/g, '')
        .trim();
      if (!s) return;
      if (opts.cut !== false) window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(s);
      u.lang = 'ja-JP';
      if (jaVoice) u.voice = jaVoice;
      u.rate = opts.rate || 1.05;
      u.pitch = opts.pitch || 1.1;
      window.speechSynthesis.speak(u);
    } catch (_) {}
  }
  function hush() {
    if (HAS_TTS) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
  }

  /* ---------- さんすう問題ジェネレーター（sansu準拠＋3コース対応） ---------- */
  const Nm = (v) => ({ k: 'n', v });
  const PW = (b, e) => ({ k: 'p', b, e });
  const FC = (v) => ({ k: 'f', v });
  const OP = (v) => ({ k: 'op', v });
  function fact(n) { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; }
  function termVal(t) { return t.k === 'n' ? t.v : t.k === 'p' ? Math.pow(t.b, t.e) : fact(t.v); }
  function evalQ(ex) {
    const vals = [termVal(ex[0])];
    const ops = [];
    for (let i = 1; i < ex.length; i += 2) {
      const o = ex[i].v;
      const v = termVal(ex[i + 1]);
      if (o === '×') vals[vals.length - 1] *= v;
      else { ops.push(o); vals.push(v); }
    }
    let r = vals[0];
    ops.forEach((o, i) => { r = o === '+' ? r + vals[i + 1] : r - vals[i + 1]; });
    return r;
  }
  function supStr(n) { return String(n).split('').map((c) => SUPS[+c]).join(''); }
  function exprHTML(ex) {
    return ex.map((t) => t.k === 'n' ? t.v : t.k === 'p' ? t.b + '<sup>' + t.e + '</sup>' : t.k === 'f' ? t.v + '!' : ' ' + t.v + ' ').join('');
  }
  function exprTxt(ex) {
    return ex.map((t) => t.k === 'n' ? t.v : t.k === 'p' ? t.b + supStr(t.e) : t.k === 'f' ? t.v + '!' : ' ' + t.v + ' ').join('');
  }
  function exprSay(ex) {
    return ex.map((t) => t.k === 'n' ? String(t.v) : t.k === 'p' ? t.b + 'の' + t.e + 'じょう' : t.k === 'f' ? t.v + 'の かいじょう' : t.v === '×' ? 'かける' : t.v === '+' ? 'たす' : 'ひく').join(' ');
  }

  const GEN_FULL10 = [
    () => Math.random() < 0.5 ? [Nm(randi(12, 49)), OP('×'), Nm(randi(3, 9))] : [PW(randi(11, 19), 2)],
    () => pick([[FC(5)], [FC(6)], [PW(2, randi(7, 9))], [PW(3, 5)], [FC(4), OP('×'), Nm(randi(11, 39))]]),
    () => [Nm(randi(11, 19)), OP('×'), Nm(randi(12, 29))],
    () => pick([[PW(2, 10)], [PW(2, 11)], [PW(3, 6)], [PW(3, 7)], [PW(5, 4)], [PW(5, 5)], [PW(6, 4)], [PW(11, 3)], [PW(12, 3)]]),
    () => { let a, b; do { a = randi(21, 99); b = randi(21, 99); } while (a * b < 1000 || a % 10 === 0 || b % 10 === 0); return [Nm(a), OP('×'), Nm(b)]; },
    () => pick([[FC(7)], [FC(6), OP('+'), FC(5)], [FC(6), OP('−'), FC(4)], [FC(7), OP('−'), FC(6)], [FC(6), OP('×'), Nm(randi(2, 9))]]),
    () => pick([[PW(2, 10), OP('+'), PW(3, 5)], [PW(3, 7), OP('−'), PW(2, 9)], [PW(2, 12)], [PW(5, 5), OP('+'), PW(5, 4)], [PW(2, 10), OP('−'), PW(10, 2)]]),
    () => { const f = pick([4, 5, 6]); let a, b; do { a = randi(21, 79); b = randi(21, 79); } while (a % 10 === 0 || b % 10 === 0 || a * b < fact(f) + 200); return Math.random() < 0.6 ? [Nm(a), OP('×'), Nm(b), OP('+'), FC(f)] : [Nm(a), OP('×'), Nm(b), OP('−'), FC(f)]; },
    () => Math.random() < 0.5 ? [PW(randi(32, 99), 2)] : [PW(randi(20, 60), 2), OP('+'), PW(randi(11, 40), 2)],
    () => pick([[FC(7), OP('+'), PW(2, randi(10, 12))], [PW(3, 8)], [PW(9, 4)], [Nm(99), OP('×'), Nm(99)], [PW(2, 13)], [FC(7), OP('+'), FC(6), OP('+'), FC(5)]])
  ];

  const GEN_QUICK3 = [
    () => Math.random() < 0.5 ? [Nm(randi(12, 39)), OP('×'), Nm(randi(3, 8))] : [PW(randi(11, 16), 2)],
    () => pick([[FC(5)], [FC(6)], [PW(2, randi(7, 10))], [PW(3, 5)], [Nm(randi(12, 19)), OP('×'), Nm(randi(11, 19))]]),
    () => pick([[PW(2, 10)], [PW(5, 4)], [FC(6), OP('+'), FC(5)], [Nm(randi(21, 49)), OP('×'), Nm(randi(21, 39))], [PW(12, 3)]])
  ];

  const GEN_EASY3 = [
    () => Math.random() < 0.5 ? [Nm(randi(12, 58)), OP('+'), Nm(randi(13, 39))] : [Nm(randi(6, 9)), OP('×'), Nm(randi(4, 9))],
    () => Math.random() < 0.5 ? [Nm(randi(12, 34)), OP('×'), Nm(randi(3, 6))] : [Nm(randi(45, 89)), OP('+'), Nm(randi(56, 98))],
    () => Math.random() < 0.5 ? [Nm(randi(15, 45)), OP('×'), Nm(randi(4, 9))] : [PW(randi(5, 12), 2)]
  ];

  function genProblems(courseKey) {
    const gens = courseKey === 'full10' ? GEN_FULL10 : (courseKey === 'easy3' ? GEN_EASY3 : GEN_QUICK3);
    const minAns = courseKey === 'easy3' ? 20 : 100;
    const out = [];
    const seen = new Set();
    for (let i = 0; i < gens.length; i++) {
      let ex, a, k = 0;
      do {
        ex = gens[i]();
        a = evalQ(ex);
        k++;
      } while ((a < minAns || a > 9999 || seen.has(a)) && k < 60);
      seen.add(a);
      out.push({ ex, ans: a, digits: String(a).split('').map(Number) });
    }
    return out;
  }

  function teachLines(q) {
    const L = [];
    const ex = q.ex;
    const terms = ex.filter((t) => t.k !== 'op');
    const ops = ex.filter((t) => t.k === 'op').map((t) => t.v);
    L.push({ text: 'この もんだいは「' + exprTxt(ex) + '」だね。', say: 'この問題は、' + exprSay(ex) + '、だね。' });
    terms.forEach((t) => {
      if (t.k === 'p') {
        const rep = t.e <= 8 ? Array(t.e).fill(t.b).join('×') : (t.b + '×' + t.b + '×…×' + t.b + '（' + t.e + 'こ）');
        L.push({ text: t.b + supStr(t.e) + ' は「' + t.b + 'の ' + t.e + 'じょう」って よむよ。\n' + t.b + 'を ' + t.e + 'こ かけあわせるんだ。\n' + rep, say: t.b + 'の' + t.e + 'じょうは、' + t.b + 'を' + t.e + 'こ、かけあわせるんだよ。' });
      } else if (t.k === 'f') {
        const rep = Array.from({ length: t.v }, (_, i) => t.v - i).join('×');
        L.push({ text: t.v + '! は「' + t.v + 'の かいじょう」。\n' + t.v + 'から 1まで じゅんばんに かけるよ。\n' + rep, say: t.v + 'の かいじょうは、' + t.v + 'から1まで、じゅんばんに かけるんだよ。' });
      }
    });
    for (let i = 0; i < ex.length - 2; i += 2) {
      if (ex[i].k === 'n' && ex[i + 1].v === '×' && ex[i + 2].k === 'n') {
        const a = ex[i].v, b = ex[i + 2].v, t10 = Math.floor(a / 10) * 10, o = a % 10;
        if (a >= 10 && o) {
          L.push({ text: a + '×' + b + ' は、わけて かんがえよう。\n' + t10 + '×' + b + ' と ' + o + '×' + b + ' を たすと できるよ。', say: a + 'かける' + b + 'は、' + t10 + 'かける' + b + 'と、' + o + 'かける' + b + 'を、たすと できるよ。' });
        } else {
          L.push({ text: a + '×' + b + ' は ひっさんで やってみよう。\nくらいを そろえるのが コツだよ。', say: 'ひっさんで やってみよう。' });
        }
      }
    }
    if (ops.includes('×') && (ops.includes('+') || ops.includes('−'))) {
      L.push({ text: 'かけざんを さきに けいさん してから、\nたしざんや ひきざんを するんだよ。', say: 'かけざんを さきに けいさんしてから、たしざんや ひきざんを するんだよ。' });
    } else if (terms.length > 1) {
      L.push({ text: 'それぞれ けいさん してから、さいごに ' + (ops[0] === '+' ? 'たしざん' : ops[0] === '−' ? 'ひきざん' : 'かけざん') + ' しよう。' });
    }
    L.push({ text: 'こたえは ' + q.digits.length + 'けた だよ。がんばって！' });
    return L.map((l) => Object.assign({ who: '👩‍🏫 2ねん1くみの せんせい', pitch: 1.05 }, l));
  }

  /* ---------- Geometry Builder（超軽量1ドローコール頂点カラーメッシュ） ---------- */
  class GB {
    constructor() {
      this.p = [];
      this.n = [];
      this.c = [];
      this.i = [];
      this.v = 0;
      this._c = new THREE.Color();
    }
    box(x, y, z, w, h, d, col, j) {
      const c = this._c.set(col);
      let r = c.r, g = c.g, b = c.b;
      const jj = j === undefined ? 0.035 : j;
      if (jj) {
        const f = 1 + (Math.random() * 2 - 1) * jj;
        r = Math.min(1, r * f);
        g = Math.min(1, g * f);
        b = Math.min(1, b * f);
      }
      // sRGB出力環境でも鮮やかで温かみのある発色になるよう線形補正
      c.setRGB(r, g, b).convertSRGBToLinear();
      r = c.r; g = c.g; b = c.b;
      const X = w / 2, Y = h / 2, Z = d / 2;
      const F = [
        [1, 0, 0, [X, -Y, Z], [X, -Y, -Z], [X, Y, -Z], [X, Y, Z]],
        [-1, 0, 0, [-X, -Y, -Z], [-X, -Y, Z], [-X, Y, Z], [-X, Y, -Z]],
        [0, 1, 0, [-X, Y, Z], [X, Y, Z], [X, Y, -Z], [-X, Y, -Z]],
        [0, -1, 0, [-X, -Y, -Z], [X, -Y, -Z], [X, -Y, Z], [-X, -Y, Z]],
        [0, 0, 1, [-X, -Y, Z], [X, -Y, Z], [X, Y, Z], [-X, Y, Z]],
        [0, 0, -1, [X, -Y, -Z], [-X, -Y, -Z], [-X, Y, -Z], [X, Y, -Z]]
      ];
      for (let fi = 0; fi < F.length; fi++) {
        const f = F[fi];
        for (let k = 3; k < 7; k++) {
          const q = f[k];
          this.p.push(x + q[0], y + q[1], z + q[2]);
          this.n.push(f[0], f[1], f[2]);
          this.c.push(r, g, b);
        }
        const o = this.v;
        this.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
        this.v += 4;
      }
      return this;
    }
    geo() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
      g.setIndex(this.i);
      g.computeBoundingSphere();
      return g;
    }
  }

  /* ---------- Canvas テクスチャ生成 ---------- */
  function texCanvas(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    draw(g, w, h);
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }
  function fitText(g, text, maxW, size, weight) {
    let fs = size;
    g.font = (weight || 800) + ' ' + fs + 'px ' + FONT;
    while (g.measureText(text).width > maxW && fs > 14) {
      fs -= 2;
      g.font = (weight || 800) + ' ' + fs + 'px ' + FONT;
    }
    return fs;
  }
  function rr(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }
  function textPlane(tex, w, h, tr) {
    return new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: tex, transparent: !!tr, depthWrite: !tr })
    );
  }
  function rainbowGrad(g, w, h) {
    const gr = g.createLinearGradient(0, 0, w, h);
    ['#ff7b9c', '#ffd166', '#7bd389', '#7ab8ff', '#c39bff'].forEach((col, idx) => gr.addColorStop(idx / 4, col));
    return gr;
  }
  function signTex(text, bg, fg, bd) {
    return texCanvas(512, 128, (g, w, h) => {
      g.fillStyle = bg || '#fffdf4';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = bd || '#2f5d4a';
      g.lineWidth = 12;
      g.strokeRect(6, 6, w - 12, h - 12);
      g.fillStyle = fg || '#2b2b2b';
      fitText(g, text, w - 56, 72);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(text, w / 2, h / 2 + 4);
    });
  }
  function posterTex(kind) {
    return texCanvas(256, 352, (g, w, h) => {
      const bg = { walk: '#fff7d6', aisatsu: '#ffe3ec', kuku: '#e3f4ff' }[kind];
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
      g.strokeStyle = { walk: '#e2483d', aisatsu: '#ff8fab', kuku: '#4fb0e8' }[kind];
      g.lineWidth = 12;
      g.strokeRect(6, 6, w - 12, h - 12);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = '800 40px ' + FONT;
      const L = { walk: ['ろうかは', 'あるこう'], aisatsu: ['えがおで', 'あいさつ'], kuku: ['くくを', 'おぼえよう'] }[kind];
      g.fillStyle = kind === 'walk' ? '#e2483d' : '#3b2a1a';
      g.fillText(L[0], w / 2, 62);
      g.fillText(L[1], w / 2, 112);
      g.lineCap = 'round';
      g.lineWidth = 9;
      g.strokeStyle = '#3b2a1a';
      if (kind === 'walk') {
        g.beginPath(); g.arc(128, 178, 22, 0, 7); g.stroke();
        g.beginPath();
        g.moveTo(128, 200); g.lineTo(128, 258);
        g.moveTo(128, 258); g.lineTo(108, 312);
        g.moveTo(128, 258); g.lineTo(150, 310);
        g.moveTo(128, 218); g.lineTo(102, 246);
        g.moveTo(128, 218); g.lineTo(156, 240);
        g.stroke();
      } else if (kind === 'aisatsu') {
        g.fillStyle = '#ffd166';
        g.beginPath(); g.arc(128, 232, 62, 0, 7); g.fill();
        g.fillStyle = '#3b2a1a';
        g.fillRect(104, 212, 12, 20);
        g.fillRect(140, 212, 12, 20);
        g.beginPath(); g.arc(128, 240, 30, 0.2, Math.PI - 0.2); g.stroke();
      } else {
        g.font = '800 26px ' + FONT;
        g.fillStyle = '#1e4f8a';
        ['2×3＝6', '3×4＝12', '6×7＝42', '8×9＝72', '9×9＝81'].forEach((s, idx) => g.fillText(s, w / 2, 170 + idx * 36));
      }
    });
  }
  function cardTex(d) {
    return texCanvas(128, 160, (g, w, h) => {
      const isW = d === 'W';
      rr(g, 6, 6, w - 12, h - 12, 18);
      g.fillStyle = isW ? rainbowGrad(g, w, h) : '#ffffff';
      g.fill();
      g.lineWidth = 10;
      g.strokeStyle = isW ? '#ffffff' : DCOL[d];
      g.stroke();
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = '900 108px ' + FONT;
      if (isW) {
        g.lineWidth = 8;
        g.strokeStyle = 'rgba(0,0,0,0.28)';
        g.strokeText('？', w / 2, h / 2 + 6);
      }
      g.fillStyle = isW ? '#ffffff' : DCOL[d];
      g.fillText(isW ? '？' : String(d), w / 2, h / 2 + 6);
    });
  }
  function blockTex(d) {
    return texCanvas(128, 128, (g, w, h) => {
      rr(g, 6, 6, w - 12, h - 12, 22);
      g.fillStyle = DCOL[d];
      g.fill();
      rr(g, 14, 14, w - 28, h - 28, 16);
      g.lineWidth = 5;
      g.strokeStyle = 'rgba(255,255,255,0.72)';
      g.stroke();
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = '900 90px ' + FONT;
      g.fillStyle = 'rgba(0,0,0,0.25)';
      g.fillText(String(d), w / 2 + 3, h / 2 + 9);
      g.fillStyle = '#ffffff';
      g.fillText(String(d), w / 2, h / 2 + 5);
    });
  }
  function balloonTex(d) {
    return texCanvas(128, 192, (g) => {
      g.strokeStyle = '#8a7a66';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(64, 138);
      g.bezierCurveTo(54, 160, 74, 172, 62, 192);
      g.stroke();
      g.fillStyle = d === 'W' ? rainbowGrad(g, 128, 140) : DCOL[d];
      g.beginPath(); g.ellipse(64, 70, 52, 64, 0, 0, 7); g.fill();
      g.beginPath(); g.moveTo(56, 138); g.lineTo(72, 138); g.lineTo(64, 128); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.45)';
      g.beginPath(); g.ellipse(42, 40, 12, 20, -0.5, 0, 7); g.fill();
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = '900 78px ' + FONT;
      const s = d === 'W' ? '？' : String(d);
      g.lineWidth = 8;
      g.strokeStyle = 'rgba(0,0,0,0.3)';
      g.strokeText(s, 64, 76);
      g.fillStyle = '#ffffff';
      g.fillText(s, 64, 76);
    });
  }
  function lcdTex(d) {
    return texCanvas(128, 96, (g, w, h) => {
      g.fillStyle = '#14361f';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#7dff9a';
      g.font = '900 78px "Courier New", monospace';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.shadowColor = '#7dff9a';
      g.shadowBlur = 12;
      g.fillText(String(d), w / 2, h / 2 + 4);
    });
  }
  function drawExpr(g, ex, cx, cy, size, col, eqTail) {
    const parts = [];
    ex.forEach((t) => {
      if (t.k === 'n') parts.push({ s: String(t.v) });
      else if (t.k === 'f') parts.push({ s: t.v + '!' });
      else if (t.k === 'op') parts.push({ s: ' ' + t.v + ' ' });
      else { parts.push({ s: String(t.b) }); parts.push({ s: String(t.e), sup: 1 }); }
    });
    if (eqTail) parts.push({ s: eqTail });
    const fb = '900 ' + size + 'px ' + FONT;
    const fs = '900 ' + Math.round(size * 0.56) + 'px ' + FONT;
    let wsum = 0;
    parts.forEach((p) => {
      g.font = p.sup ? fs : fb;
      p.w = g.measureText(p.s).width;
      wsum += p.w;
    });
    let x = cx - wsum / 2;
    g.fillStyle = col;
    g.textBaseline = 'middle';
    g.textAlign = 'left';
    parts.forEach((p) => {
      g.font = p.sup ? fs : fb;
      g.fillText(p.s, x, p.sup ? cy - size * 0.36 : cy);
      x += p.w;
    });
    return wsum;
  }

  /* =========================================================
     メインビルダー：けんちゃん小学校 3D空間＋ミニゲーム統合
     ========================================================= */
  function buildSchoolInterior(scene, callbacks) {
    const cb = callbacks || {};
    const group = new THREE.Group();
    group.visible = false;
    scene.add(group);

    // 校内専用ライト（☀️ひる / 🌇ゆう / 🌙よる の時間帯に応じて動的に変化！）
    const hemi = new THREE.HemisphereLight(0xffffff, 0xcab89b, 0.88);
    const sun = new THREE.DirectionalLight(0xfff4e0, 0.52);
    sun.position.set(8, 12, 5);
    const fill = new THREE.DirectionalLight(0xdbeafe, 0.25);
    fill.position.set(-8, 6, -40);
    // 夜間専用あったか室内ライト（プレイヤー周辺＆先生が残っている部屋）
    const playerNightLight = new THREE.PointLight(0xffe6b3, 0, 12.5, 1.5);
    playerNightLight.position.set(0, 2.2, -2);
    const ni1NightLight = new THREE.PointLight(0xffe2a3, 0, 15, 1.4);
    ni1NightLight.position.set(-6.0, 2.55, -3.5);
    const kochoNightLight = new THREE.PointLight(0xffd888, 0, 14, 1.4);
    kochoNightLight.position.set(-6.2, 2.55, -120);
    const jimuNightLight = new THREE.PointLight(0xdbeafe, 0, 14, 1.4);
    jimuNightLight.position.set(-6.2, 2.55, -135);
    const staffNightLight = new THREE.PointLight(0xffe099, 0, 18, 1.3);
    staffNightLight.position.set(-1.5, 2.55, ZEND - 3.5);
    group.add(hemi, sun, fill, playerNightLight, ni1NightLight, kochoNightLight, jimuNightLight, staffNightLight);

    const MAT = new THREE.MeshLambertMaterial({ vertexColors: true });
    const lgMat = new THREE.MeshBasicMaterial({ vertexColors: true, color: 0xffffff });
    let currentTimeMode = 'day';
    const SCHOOL_TIME_PRESETS = {
      day: {
        bg: 0xf1e7d0, fog: 0xf1e7d0, fogDensity: 0.008,
        hemiSky: 0xffffff, hemiGround: 0xcab89b, hemiInt: 0.88,
        sunCol: 0xfff4e0, sunInt: 0.52,
        fillCol: 0xdbeafe, fillInt: 0.25,
        lgCol: 0xffffff,
        playerLamp: 0, roomLamp: 0
      },
      evening: {
        bg: 0xd98a5f, fog: 0xd98a5f, fogDensity: 0.0095,
        hemiSky: 0xffcfa3, hemiGround: 0x7c4a42, hemiInt: 0.78,
        sunCol: 0xff8c42, sunInt: 0.64,
        fillCol: 0xffb38a, fillInt: 0.24,
        lgCol: 0xfff1cc,
        playerLamp: 0.22, roomLamp: 0.35
      },
      night: {
        bg: 0x131c36, fog: 0x131c36, fogDensity: 0.0115,
        hemiSky: 0x748ffc, hemiGround: 0x1a233d, hemiInt: 0.54,
        sunCol: 0x99c2ff, sunInt: 0.26,
        fillCol: 0x3b5bdb, fillInt: 0.2,
        lgCol: 0xb8c7f0,
        playerLamp: 1.05, roomLamp: 1.15
      }
    };

    // 共有テクスチャ＆マテリアル
    const woodTex = texCanvas(256, 256, (g, w, h) => {
      g.fillStyle = '#cfa46e'; g.fillRect(0, 0, w, h);
      const cs = ['#d4aa74', '#c99d66', '#d8b07c', '#c7996a'];
      for (let i = 0; i < 4; i++) {
        g.fillStyle = cs[i]; g.fillRect(i * 64 + 1, 0, 62, h);
        g.fillStyle = 'rgba(120,75,35,0.35)';
        g.fillRect(i * 64 + 1, (i % 2) * 128 + 40, 62, 3);
      }
      g.fillStyle = 'rgba(120,75,35,0.45)';
      for (let i = 0; i <= 4; i++) g.fillRect(i * 64 - 1, 0, 2, h);
    });
    woodTex.wrapS = woodTex.wrapT = THREE.RepeatWrapping;

    const grayTex = texCanvas(256, 256, (g, w, h) => {
      g.fillStyle = '#9fa5ad'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
        g.fillStyle = (i + j) % 2 ? '#a9aeb5' : '#b2b7bd';
        g.fillRect(i * 128 + 2, j * 128 + 2, 124, 124);
      }
      g.strokeStyle = '#8f959d'; g.lineWidth = 3;
      g.strokeRect(0, 0, w, h);
      g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.moveTo(0, 128); g.lineTo(256, 128); g.stroke();
    });
    grayTex.wrapS = grayTex.wrapT = THREE.RepeatWrapping;

    const skyCanvas = document.createElement('canvas');
    skyCanvas.width = 512;
    skyCanvas.height = 256;
    const skyTex = new THREE.CanvasTexture(skyCanvas);
    skyTex.encoding = THREE.sRGBEncoding;
    skyTex.wrapS = THREE.RepeatWrapping;
    const skyClones = [skyTex];

    function drawWindowSkyCanvas(modeKey) {
      const g = skyCanvas.getContext('2d');
      const w = 512, h = 256;
      const gr = g.createLinearGradient(0, 0, 0, h);
      if (modeKey === 'evening') {
        gr.addColorStop(0, '#4c2a70');
        gr.addColorStop(0.45, '#e8590c');
        gr.addColorStop(0.82, '#ffa94d');
        gr.addColorStop(1, '#ffe066');
      } else if (modeKey === 'night') {
        gr.addColorStop(0, '#070b1e');
        gr.addColorStop(0.6, '#142147');
        gr.addColorStop(1, '#213566');
      } else {
        gr.addColorStop(0, '#74c0fc');
        gr.addColorStop(0.68, '#d4eeff');
        gr.addColorStop(1, '#e8f6ff');
      }
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);

      if (modeKey === 'night') {
        // きらきら星空＆やさしい満月
        for (let i = 0; i < 52; i++) {
          const sx = (i * 97 + 23) % w;
          const sy = (i * 53 + 11) % (h - 95);
          const sr = (i % 4 === 0) ? 2.4 : 1.4;
          g.fillStyle = i % 5 === 0 ? '#fff3bf' : '#ffffff';
          g.fillRect(sx, sy, sr, sr);
        }
        const mGr = g.createRadialGradient(375, 62, 10, 375, 62, 46);
        mGr.addColorStop(0, 'rgba(255, 243, 191, 0.95)');
        mGr.addColorStop(0.45, 'rgba(255, 232, 153, 0.35)');
        mGr.addColorStop(1, 'rgba(255, 232, 153, 0)');
        g.fillStyle = mGr;
        g.beginPath(); g.arc(375, 62, 46, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#fff9db';
        g.beginPath(); g.arc(375, 62, 20, 0, Math.PI * 2); g.fill();
      } else if (modeKey === 'evening') {
        // 沈みゆく夕日＆茜色の雲
        const sGr = g.createRadialGradient(210, 155, 10, 210, 155, 64);
        sGr.addColorStop(0, 'rgba(255, 249, 219, 0.98)');
        sGr.addColorStop(0.45, 'rgba(255, 169, 77, 0.55)');
        sGr.addColorStop(1, 'rgba(255, 146, 43, 0)');
        g.fillStyle = sGr;
        g.beginPath(); g.arc(210, 155, 64, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#fff3bf';
        g.beginPath(); g.arc(210, 155, 22, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgba(255, 205, 162, 0.72)';
        [[46, 54], [295, 72], [410, 40]].forEach(([x, y]) => {
          for (let i = 0; i < 5; i++) g.fillRect(x + i * 14, y + (i % 2) * 5, 32, 16);
        });
      } else {
        // 昼の白い雲
        g.fillStyle = '#ffffff';
        [[50, 46], [290, 78], [420, 34]].forEach(([x, y]) => {
          for (let i = 0; i < 5; i++) g.fillRect(x + i * 14, y + (i % 2) * 6, 30, 18);
        });
      }

      // 外の校庭の木＆桜（時間帯に合わせてシルエット変化）
      for (let x = 0; x < w; x += 40) {
        const th = 58 + ((x * 37) % 34);
        const isSakura = (x % 120 === 0);
        if (modeKey === 'night') {
          g.fillStyle = isSakura ? '#4c3b6b' : '#1b3344';
          g.fillRect(x + 3, h - th, 34, th - 30);
          g.fillStyle = isSakura ? '#382a52' : '#132433';
          g.fillRect(x + 10, h - th + 12, 20, th - 44);
          g.fillStyle = '#241c1a';
          g.fillRect(x + 17, h - 34, 6, 14);
        } else if (modeKey === 'evening') {
          g.fillStyle = isSakura ? '#e5989b' : '#4a5d3f';
          g.fillRect(x + 3, h - th, 34, th - 30);
          g.fillStyle = isSakura ? '#b56576' : '#35452e';
          g.fillRect(x + 10, h - th + 12, 20, th - 44);
          g.fillStyle = '#5c3824';
          g.fillRect(x + 17, h - 34, 6, 14);
        } else {
          g.fillStyle = isSakura ? '#ffccd5' : '#5aa469';
          g.fillRect(x + 3, h - th, 34, th - 30);
          g.fillStyle = isSakura ? '#ff8fab' : '#4a8c58';
          g.fillRect(x + 10, h - th + 12, 20, th - 44);
          g.fillStyle = '#8a5a2c';
          g.fillRect(x + 17, h - 34, 6, 14);
        }
      }
      g.fillStyle = modeKey === 'night' ? '#1e293b' : (modeKey === 'evening' ? '#9c6644' : '#c9b48a');
      g.fillRect(0, h - 22, w, 22);
      for (let i = 0; i < skyClones.length; i++) {
        skyClones[i].needsUpdate = true;
      }
    }
    drawWindowSkyCanvas('day');

    function windowSky(len) {
      const t = skyTex.clone();
      t.encoding = THREE.sRGBEncoding;
      t.needsUpdate = true;
      t.wrapS = THREE.RepeatWrapping;
      t.repeat.set(Math.max(1, len / 8), 1);
      skyClones.push(t);
      return t;
    }

    const shadowTex = texCanvas(64, 64, (g) => {
      const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31);
      gr.addColorStop(0, 'rgba(0,0,0,0.32)');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    });
    const SHADOW_GEO = new THREE.PlaneGeometry(1, 1);
    SHADOW_GEO.rotateX(-Math.PI / 2);
    const SHADOW_MAT = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
    const ringTex = texCanvas(64, 64, (g) => {
      g.strokeStyle = 'rgba(255,220,75,0.95)';
      g.lineWidth = 7;
      g.beginPath(); g.arc(32, 32, 24, 0, 7); g.stroke();
    });
    const RING_MAT = new THREE.MeshBasicMaterial({ map: ringTex, transparent: true, depthWrite: false });

    const CARD_MAT = {}, BLOCK_MAT = {}, BAL_MAT = {}, LCD_TEX = {};
    DIG.forEach((d) => { CARD_MAT[d] = new THREE.SpriteMaterial({ map: cardTex(d), transparent: true }); });
    BAL_MAT.W = new THREE.SpriteMaterial({ map: balloonTex('W'), transparent: true });
    for (let d = 0; d < 10; d++) {
      BLOCK_MAT[d] = new THREE.SpriteMaterial({ map: blockTex(d), transparent: true });
      BAL_MAT[d] = new THREE.SpriteMaterial({ map: balloonTex(d), transparent: true });
      LCD_TEX[d] = lcdTex(d);
    }
    function cardSprite(d, s) {
      const sp = new THREE.Sprite(CARD_MAT[d]);
      const sc = s || 1;
      sp.scale.set(0.32 * sc, 0.4 * sc, 1);
      return sp;
    }

    const wheelTex = texCanvas(512, 512, (g) => {
      const cx = 256, cy = 256, rad = 246, st = Math.PI * 2 / 10;
      for (let i = 0; i < 10; i++) {
        const a0 = -Math.PI / 2 + i * st, a1 = a0 + st;
        g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, rad, a0, a1); g.closePath();
        g.fillStyle = DCOL[i]; g.fill();
        g.lineWidth = 4; g.strokeStyle = '#ffffff'; g.stroke();
        const am = a0 + st / 2;
        g.save();
        g.translate(cx + Math.cos(am) * rad * 0.7, cy + Math.sin(am) * rad * 0.7);
        g.rotate(am + Math.PI / 2);
        g.font = '900 84px ' + FONT;
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.lineWidth = 8; g.strokeStyle = 'rgba(0,0,0,0.3)';
        g.strokeText(String(i), 0, 4);
        g.fillStyle = '#ffffff'; g.fillText(String(i), 0, 4);
        if (i === 6 || i === 9) g.fillRect(-20, 40, 40, 8);
        g.restore();
      }
      g.beginPath(); g.arc(cx, cy, rad, 0, 7); g.lineWidth = 10; g.strokeStyle = '#ffd23f'; g.stroke();
      g.beginPath(); g.arc(cx, cy, 46, 0, 7); g.fillStyle = '#ffd23f'; g.fill();
      g.lineWidth = 6; g.strokeStyle = '#8a5a2c'; g.stroke();
      g.fillStyle = '#8a5a2c'; g.font = '900 30px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('★', cx, cy + 2);
    });

    const glowMat = new THREE.SpriteMaterial({
      map: texCanvas(128, 128, (g) => {
        const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
        gr.addColorStop(0, 'rgba(255,255,255,1)');
        gr.addColorStop(0.35, 'rgba(255,255,255,0.55)');
        gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
      }),
      transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending
    });
    const raysMat = new THREE.SpriteMaterial({
      map: texCanvas(256, 256, (g) => {
        g.translate(128, 128);
        for (let i = 0; i < 14; i++) {
          g.rotate(Math.PI * 2 / 14);
          const gr = g.createLinearGradient(0, 0, 0, -128);
          gr.addColorStop(0, 'rgba(255,255,255,0.95)');
          gr.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = gr;
          g.beginPath(); g.moveTo(0, 0); g.lineTo(-14, -128); g.lineTo(14, -128); g.closePath(); g.fill();
        }
      }),
      transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending
    });
    const SPARK_MAT = new THREE.SpriteMaterial({
      map: texCanvas(64, 64, (g) => {
        g.fillStyle = '#fff6b0';
        g.beginPath();
        for (let i = 0; i < 8; i++) {
          const rad = i % 2 ? 7 : 30, a = i / 8 * Math.PI * 2 - Math.PI / 2;
          g.lineTo(32 + Math.cos(a) * rad, 32 + Math.sin(a) * rad);
        }
        g.fill();
      }),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    });
    const QMARK_MAT = new THREE.SpriteMaterial({
      map: texCanvas(64, 64, (g) => {
        g.fillStyle = '#ffe066'; g.beginPath(); g.arc(32, 32, 28, 0, 7); g.fill();
        g.lineWidth = 5; g.strokeStyle = '#c0392b'; g.stroke();
        g.fillStyle = '#c0392b'; g.font = '900 40px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText('？', 32, 35);
      }),
      transparent: true, depthWrite: false
    });

    // 黒板＆モニター 動的テクスチャ
    const bbCanvas = document.createElement('canvas');
    bbCanvas.width = 1024; bbCanvas.height = 300;
    const bbTex = new THREE.CanvasTexture(bbCanvas);
    bbTex.encoding = THREE.sRGBEncoding;

    function drawBlackboard(q, no) {
      const g = bbCanvas.getContext('2d'), w = 1024, h = 300;
      g.clearRect(0, 0, w, h);
      g.globalAlpha = 0.96;
      if (!q) {
        g.fillStyle = '#fdfcf5';
        fitText(g, 'けんちゃんの さんすう学校', w - 120, 86, 900);
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText('けんちゃんの さんすう学校', w / 2, 108);
        g.fillStyle = '#ffe066';
        fitText(g, '黒板で スピードさんすう ／ 校内で 3D大ぼうけん！', w - 120, 44, 800);
        g.fillText('黒板で スピードさんすう ／ 校内で 3D大ぼうけん！', w / 2, 214);
      } else {
        g.fillStyle = '#ffe066';
        g.font = '800 46px ' + FONT;
        g.textAlign = 'left'; g.textBaseline = 'middle';
        g.fillText('だい' + no + 'もん', 58, 50);
        let sz = 122;
        const tmpCtx = document.createElement('canvas').getContext('2d');
        let ww = drawExpr(tmpCtx, q.ex, 0, 0, sz, '#fff', ' = ？');
        while (ww > w - 140 && sz > 54) { sz -= 8; ww = drawExpr(tmpCtx, q.ex, 0, 0, sz, '#fff', ' = ？'); }
        drawExpr(g, q.ex, w / 2, 182, sz, '#fdfcf5', ' = ？');
      }
      g.globalAlpha = 1;
      bbTex.needsUpdate = true;
    }

    const monCanvas = document.createElement('canvas');
    monCanvas.width = 768; monCanvas.height = 420;
    const monTex = new THREE.CanvasTexture(monCanvas);
    monTex.encoding = THREE.sRGBEncoding;

    function drawMonitor(q, no, total, stateStr) {
      const g = monCanvas.getContext('2d'), w = 768, h = 420;
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#1b2a6b'); gr.addColorStop(1, '#0e1640');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#ffd23f'; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20);
      g.textAlign = 'center'; g.textBaseline = 'middle';
      if (!q) {
        g.fillStyle = '#ffd23f';
        fitText(g, 'さんすう クイズ', w - 80, 78, 900);
        g.fillText('さんすう クイズ', w / 2, 145);
        g.fillStyle = '#ffffff';
        g.font = '800 44px ' + FONT;
        g.fillText('かいとうせき', w / 2, 255);
        g.fillStyle = '#74c0fc';
        g.font = '800 28px ' + FONT;
        g.fillText('ここから 3Dさんすう大ぼうけん も スタート！', w / 2, 338);
        monTex.needsUpdate = true;
        return;
      }
      g.fillStyle = '#ffd23f';
      g.font = '900 50px ' + FONT;
      g.fillText(no === total ? 'さいごの もんだい！' : 'だい' + no + 'もん', w / 2, 64);
      let sz = 108;
      let ww = drawExpr(g, q.ex, -9999, -9999, sz, '#fff', '');
      while (ww > w - 80 && sz > 48) { sz -= 6; ww = drawExpr(g, q.ex, -9999, -9999, sz, '#fff', ''); }
      drawExpr(g, q.ex, w / 2, 188, sz, '#ffffff', '');
      if (stateStr === 'ok') {
        g.fillStyle = '#ff5a4e'; g.font = '900 94px ' + FONT;
        g.fillText('= ' + q.ans, w / 2, 315);
        g.fillStyle = '#ffd23f'; g.font = '900 40px ' + FONT;
        g.fillText('せいかい！', w / 2, 388);
      } else {
        const n = q.digits.length, bw = 70, gap = 16, x0 = w / 2 - (n * bw + (n - 1) * gap) / 2;
        g.fillStyle = '#ffffff'; g.font = '900 78px ' + FONT;
        g.fillText('=', x0 - 48, 316);
        g.strokeStyle = '#9fb3ff'; g.lineWidth = 5; g.setLineDash([12, 9]);
        for (let i = 0; i < n; i++) g.strokeRect(x0 + i * (bw + gap), 268, bw, 94);
        g.setLineDash([]);
      }
      monTex.needsUpdate = true;
    }

    /* ---------- 歩行可能領域＆家具コライダー ---------- */
    const BOXES = [];
    const STAFF_SEATS = [];
    const NI1_DESKS = [];
    const SMILE_SPOTS = [];
    const SUZU_SPOTS = [];
    const WALK = [
      [-HW + 0.3, HW - 0.3, ZEND + 0.35, Z0 - 0.35],
      [SP.x0 + 0.3, -1.5, SP.z1 + 0.3, SP.z0 - 0.3],
      [SR.x0 + 0.3, SR.x1 - 0.3, SR.z0 + 0.3, SR.z1 - 0.3],
      [ENDX - DW / 2 + 0.3, ENDX + DW / 2 - 0.3, ZEND - 0.6, ZEND + 0.5]
    ];
    RB.forEach((r) => WALK.push([RX0 + 0.3, RX1 - 0.3, r.lo + 0.3, r.hi - 0.3]));
    DOORZ.forEach((z) => WALK.push([-HW - WT - 0.5, -HW + 0.5, z - DW / 2 + 0.3, z + DW / 2 - 0.3]));

    function inWalk(x, z) {
      for (let i = 0; i < WALK.length; i++) {
        const r = WALK[i];
        if (x >= r[0] && x <= r[1] && z >= r[2] && z <= r[3]) return true;
      }
      return false;
    }
    function areaOf(x, z) {
      if (z < ZEND - 0.05) return 'staff';
      if (x < -HW - 0.12) {
        if (z < SP.z0 + 0.1 && z > SP.z1 - 0.1) return 'side';
        for (let i = 0; i < RB.length; i++) {
          if (z >= RB[i].lo - 0.2 && z <= RB[i].hi + 0.2) return RB[i].id;
        }
        return 'side';
      }
      return 'c';
    }
    function resolvePos(ox, oz, nx, nz, altitude) {
      let x = ox, z = oz;
      if (inWalk(nx, nz)) { x = nx; z = nz; }
      else if (inWalk(nx, oz)) { x = nx; }
      else if (inWalk(ox, nz)) { z = nz; }

      const alt = altitude || 0;
      for (let i = 0; i < BOXES.length; i++) {
        const b = BOXES[i];
        if (alt >= b[4]) continue;
        const x0 = b[0] - 0.3, x1 = b[1] + 0.3, z0 = b[2] - 0.3, z1 = b[3] + 0.3;
        if (x > x0 && x < x1 && z > z0 && z < z1) {
          const d0 = x - x0, d1 = x1 - x, d2 = z - z0, d3 = z1 - z;
          const m = Math.min(d0, d1, d2, d3);
          if (m === d0) x = x0;
          else if (m === d1) x = x1;
          else if (m === d2) z = z0;
          else z = z1;
        }
      }
      if (!inWalk(x, z)) { x = ox; z = oz; }
      return { x, z };
    }

    // カメラ専用の内側セーフ領域（壁から0.52m余白を確保してカメラフラスタムの壁抜けを完全防止）
    const CAM_WALK = [
      [-HW + 0.52, HW - 0.52, ZEND + 0.55, Z0 - 0.55],
      [SP.x0 + 0.52, -1.45, SP.z1 + 0.52, SP.z0 - 0.52],
      [SR.x0 + 0.52, SR.x1 - 0.52, SR.z0 + 0.52, SR.z1 - 0.52],
      [ENDX - DW / 2 + 0.4, ENDX + DW / 2 - 0.4, ZEND - 0.65, ZEND + 0.55]
    ];
    RB.forEach((r) => CAM_WALK.push([RX0 + 0.52, RX1 - 0.52, r.lo + 0.52, r.hi - 0.52]));
    DOORZ.forEach((z) => CAM_WALK.push([-HW - WT - 0.58, -HW + 0.58, z - DW / 2 + 0.36, z + DW / 2 - 0.36]));

    function inCamWalk(x, z) {
      for (let i = 0; i < CAM_WALK.length; i++) {
        const r = CAM_WALK[i];
        if (x >= r[0] && x <= r[1] && z >= r[2] && z <= r[3]) return true;
      }
      return false;
    }

    /** 3人称カメラが壁・天井を貫通しないように安全クランプ */
    function clampCameraPos(ax, ay, az, dx, dy, dz) {
      let bestX = ax, bestZ = az;
      // プレイヤー自身が壁際（0.3〜0.52m）にいる場合はまず安全側へわずかに寄せる
      if (!inCamWalk(bestX, bestZ)) {
        const ar = areaOf(ax, az);
        if (ar === 'c') bestX = clamp(ax, -HW + 0.54, HW - 0.54);
        else if (RBI[ar]) {
          bestX = clamp(ax, RX0 + 0.54, RX1 - 0.54);
          bestZ = clamp(az, RBI[ar].lo + 0.54, RBI[ar].hi - 0.54);
        }
      }
      const steps = 24;
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const cx = lerp(bestX, dx, t);
        const cz = lerp(bestZ, dz, t);
        if (inCamWalk(cx, cz)) {
          // 通過可能
        } else {
          const prevT = Math.max(0, (i - 1) / steps);
          return new THREE.Vector3(
            lerp(bestX, dx, prevT),
            clamp(dy, 0.55, H - 0.32),
            lerp(bestZ, dz, prevT)
          );
        }
      }
      return new THREE.Vector3(dx, clamp(dy, 0.55, H - 0.32), dz);
    }

    /* ---------- 校舎3Dジオメトリ構築（全11エリア＋長い廊下＋玄関） ---------- */
    let podBtn = null;
    const podLampMat = new THREE.MeshBasicMaterial({ color: 0x7a3030 });
    const glow = new THREE.Sprite(glowMat);
    const rays = new THREE.Sprite(raysMat);
    const exitMatRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.92, 0.07, 8, 28),
      new THREE.MeshBasicMaterial({ color: 0xffd43b, transparent: true, opacity: 0.85 })
    );

    function board(S, side, z, w, h) {
      const s = side === 'L' ? 1 : -1;
      const x = side === 'L' ? -HW + 0.03 : HW - 0.11;
      S.box(x, 1.6, z, 0.04, h + 0.08, w + 0.08, C.frame);
      S.box(x + 0.02 * s, 1.6, z, 0.02, h, w, C.cork);
      const cols = [0xffffff, 0xffd6e0, 0xfff1a8, 0xd0f0c0, 0xcfe3ff, 0xffe0b8];
      const ink = [0xff7b6b, 0x7bd389, 0x7ab8ff, 0xffb347, 0xc39bff];
      const n = Math.max(2, Math.floor(w / 0.42));
      for (let i = 0; i < n; i++) {
        const pz = z - w / 2 + 0.24 + i * (w - 0.48) / (n - 1);
        const py = 1.6 + (i % 2 ? 0.2 : -0.16);
        S.box(x + 0.035 * s, py, pz, 0.012, 0.38, 0.3, pick(cols));
        S.box(x + 0.042 * s, py + 0.04, pz, 0.008, 0.14, 0.17, pick(ink));
        S.box(x + 0.042 * s, py - 0.1, pz, 0.008, 0.03, 0.2, 0x8a8a8a, 0);
      }
    }
    function segL(S, z1, z2) {
      const len = z1 - z2;
      if (len < 0.01) return;
      const zm = (z1 + z2) / 2;
      S.box(-HW - WT / 2, H / 2, zm, WT, H, len, C.wall);
      S.box(-HW + 0.01, 0.5, zm, 0.02, 1, len, C.wain);
      S.box(-HW + 0.02, 1.01, zm, 0.04, 0.03, len, C.sill);
      S.box(-HW + 0.015, 0.06, zm, 0.03, 0.12, len, C.base);
      S.box(RX1 - 0.01, 0.5, zm, 0.02, 1, len, C.wain);
      S.box(RX1 - 0.015, 0.06, zm, 0.03, 0.12, len, C.base);
      if (len > 4.5) board(S, 'L', zm, Math.min(2.4, len - 2.2), 1);
    }
    function doorWay(S, dz) {
      const a = dz + DW / 2, b = dz - DW / 2;
      S.box(-HW - WT / 2, (DH + H) / 2, dz, WT, H - DH, DW, C.wall);
      S.box(-HW + 0.04, DH + 0.06, dz, 0.07, 0.12, DW + 0.14, C.frame);
      S.box(-HW + 0.04, DH / 2, a + 0.045, 0.07, DH, 0.08, C.frame);
      S.box(-HW + 0.04, DH / 2, b - 0.045, 0.07, DH, 0.08, C.frame);
      S.box(RX1 - 0.04, DH + 0.06, dz, 0.07, 0.12, DW + 0.14, C.frame);
      S.box(RX1 - 0.04, DH / 2, a + 0.045, 0.07, DH, 0.08, C.frame);
      S.box(RX1 - 0.04, DH / 2, b - 0.045, 0.07, DH, 0.08, C.frame);
      S.box(-HW - WT / 2, 0.006, dz, WT + 0.02, 0.012, DW, 0x9a7a55);
    }
    function plate(S, name, z) {
      S.box(-HW + 0.52, 2.62, z, 1.06, 0.3, 0.05, 0x8a5a2c, 0);
      S.box(-HW + 0.02, 2.62, z, 0.04, 0.12, 0.06, 0x666666, 0);
      const t = signTex(name);
      const a = textPlane(t, 1.0, 0.25);
      const b = textPlane(t, 1.0, 0.25);
      a.position.set(-HW + 0.52, 2.62, z + 0.028);
      b.position.set(-HW + 0.52, 2.62, z - 0.028);
      b.rotation.y = Math.PI;
      group.add(a, b);
    }
    function roomShell(S, LG, r, floorCol) {
      const lo = r.lo, hi = r.hi, zm = (lo + hi) / 2, d = hi - lo, x0 = RX0;
      if (floorCol !== null) S.box(RXM, -0.01, zm, RW, 0.02, d, floorCol);
      S.box(RXM, H + 0.05, zm, RW + 0.4, 0.1, d + 0.4, C.ceil);
      S.box(x0 - 0.1, 0.425, zm, 0.2, 0.85, d, C.wain);
      S.box(x0 - 0.1, H - 0.25, zm, 0.2, 0.5, d, C.wall);
      S.box(x0 + 0.03, 0.87, zm, 0.12, 0.04, d, C.sill);
      S.box(x0 - 0.05, 1.72, zm, 0.04, 0.04, d, C.mull);
      for (let z = hi - 0.75; z > lo; z -= 1.5) S.box(x0 - 0.05, 1.7, z, 0.05, 1.7, 0.05, C.mull);
      const sk = new THREE.Mesh(new THREE.PlaneGeometry(d, 1.75), new THREE.MeshBasicMaterial({ map: windowSky(d) }));
      sk.rotation.y = Math.PI / 2;
      sk.position.set(x0 - 0.12, 1.72, zm);
      group.add(sk);
      for (let z = hi - 1.6; z > lo; z -= 3) {
        [-4.2, -7.3].forEach((lx) => LG.box(lx, H - 0.03, z, 1.4, 0.05, 0.4, 0xffffff, 0));
      }
    }
    function partWall(S, zb) {
      S.box(RXM, H / 2, zb, RW + 0.2, H, 0.2, C.wall);
      [0.11, -0.11].forEach((o) => {
        S.box(RXM, 0.5, zb + o, RW, 1, 0.02, C.wain);
        S.box(RXM, 0.06, zb + o * 1.1, RW, 0.12, 0.02, C.base);
      });
    }
    function deskAt(S, x, z, f) {
      S.box(x, 0.68, z, 0.62, 0.04, 0.46, 0xd8b07a);
      S.box(x, 0.4, z, 0.56, 0.12, 0.4, 0x9a7a55);
      [[-0.27, -0.19], [0.27, -0.19], [-0.27, 0.19], [0.27, 0.19]].forEach(([a, b]) => S.box(x + a, 0.33, z + b, 0.03, 0.66, 0.03, 0x777777, 0));
      const cz = z - 0.45 * f;
      S.box(x, 0.36, cz, 0.4, 0.04, 0.38, 0xc89a62);
      S.box(x, 0.62, cz - 0.2 * f, 0.4, 0.42, 0.04, 0xc89a62);
      [[-0.17, 0.15], [0.17, 0.15], [-0.17, -0.15], [0.17, -0.15]].forEach(([a, b]) => S.box(x + a, 0.18, cz + b, 0.03, 0.36, 0.03, 0x777777, 0));
      BOXES.push([x - 0.33, x + 0.33, Math.min(z - 0.25, cz - 0.25), Math.max(z + 0.25, cz + 0.25), 1]);
    }
    function chalkBoard(S, zw, f, x, w) {
      S.box(x, 1.55, zw + 0.02 * f, w + 0.2, 1.25, 0.04, 0x8a5a2c, 0);
      S.box(x, 1.55, zw + 0.045 * f, w, 1.1, 0.02, 0x2f5d4a, 0);
      S.box(x, 0.96, zw + 0.09 * f, w, 0.04, 0.12, 0x8a5a2c, 0);
      S.box(x + w / 2 - 0.4, 0.99, zw + 0.1 * f, 0.12, 0.03, 0.05, 0xffffff, 0);
      S.box(x + w / 2 - 0.7, 0.99, zw + 0.1 * f, 0.12, 0.03, 0.05, 0xffe066, 0);
    }

    function buildSchoolGeometry() {
      const S = new GB();
      const LG = new GB();
      const L = Z0 - ZEND;
      const zm = (Z0 + ZEND) / 2;
      const LA = Z0 - GRAY_Z;
      const LB = GRAY_Z - ZEND;
      woodTex.repeat.set(W / 1, LA / 2);
      grayTex.repeat.set(W, LB);

      const fa = new THREE.Mesh(new THREE.PlaneGeometry(W, LA), new THREE.MeshLambertMaterial({ map: woodTex }));
      fa.rotation.x = -Math.PI / 2; fa.position.set(0, 0, (Z0 + GRAY_Z) / 2); group.add(fa);
      const fb = new THREE.Mesh(new THREE.PlaneGeometry(W, LB), new THREE.MeshLambertMaterial({ map: grayTex }));
      fb.rotation.x = -Math.PI / 2; fb.position.set(0, 0, (GRAY_Z + ZEND) / 2); group.add(fb);
      S.box(0, 0.004, GRAY_Z, W, 0.008, 0.06, 0x8f8f8f, 0);

      const ce = new THREE.Mesh(new THREE.PlaneGeometry(W, L), new THREE.MeshLambertMaterial({ color: C.ceil }));
      ce.rotation.x = Math.PI / 2; ce.position.set(0, H, zm); group.add(ce);
      for (let z = Z0 - 3; z > ZEND + 1; z -= 5) LG.box(0, H - 0.03, z, 0.42, 0.05, 1.5, 0xffffff, 0);

      // 左側：教室の壁と入口（全室入れる）
      const ops = DOORZ.slice().sort((a, b) => b - a);
      let zc = Z0;
      ops.forEach((dz) => { segL(S, zc, dz + DW / 2); doorWay(S, dz); zc = dz - DW / 2; });
      segL(S, zc, SP.z0);

      // すいそうのみち（せんせいの しょうこうぐち）
      {
        const { z0, z1, x0 } = SP, sc = SP.zc, x1 = -HW, len = x1 - x0, xm = (x0 + x1) / 2, sw = z0 - z1;
        S.box(xm, -0.01, sc, len, 0.02, sw, 0xb2b7bd);
        for (let x = x0 + 0.5; x < x1; x += 0.5) S.box(x, 0.001, sc, 0.012, 0.004, sw, 0x9aa0a8, 0);
        S.box(x0 + 1.2, -0.004, sc, 2.4, 0.02, sw, 0x8f8a80);
        S.box(xm, H + 0.05, sc, len + 0.2, 0.1, sw + 0.4, C.ceil);
        for (let x = x0 + 1.5; x < x1; x += 3) LG.box(x, H - 0.03, sc, 1.4, 0.05, 0.4, 0xffffff, 0);
        S.box(-HW - WT / 2, H - 0.2, sc, WT, 0.4, sw, C.wall);
        [[z0 + 0.1, z0 - 0.01, z0 - 0.015, z0 - 0.02], [z1 - 0.1, z1 + 0.01, z1 + 0.015, z1 + 0.02]].forEach(([wz, az, bz, rz]) => {
          S.box(xm, H / 2, wz, len, H, 0.2, C.wall);
          S.box(xm, 0.5, az, len, 1, 0.02, C.wain);
          S.box(xm, 0.06, bz, len, 0.12, 0.03, C.base);
          S.box(xm, 1.01, rz, len, 0.03, 0.04, C.sill);
        });
        const dw = 1.8;
        S.box(x0 - 0.1, H / 2, z0 - (sw - dw) / 4, 0.2, H, (sw - dw) / 2, C.wall);
        S.box(x0 - 0.1, H / 2, z1 + (sw - dw) / 4, 0.2, H, (sw - dw) / 2, C.wall);
        S.box(x0 - 0.1, (2.2 + H) / 2, sc, 0.2, H - 2.2, dw, C.wall);
        [[sc, 2.2, 0.06], [sc + dw / 2, 2.2, 0.06], [sc - dw / 2, 2.2, 0.06]].forEach(([z, hh, t]) => S.box(x0 - 0.05, hh / 2, z, 0.07, hh, t, 0x9a9a9a, 0));
        S.box(x0 - 0.05, 2.17, sc, 0.07, 0.06, dw, 0x9a9a9a, 0);
        S.box(x0 - 0.05, 0.04, sc, 0.07, 0.08, dw, 0x9a9a9a, 0);
        const ok = new THREE.Mesh(new THREE.PlaneGeometry(dw, 2.2), new THREE.MeshBasicMaterial({ map: windowSky(dw) }));
        ok.rotation.y = Math.PI / 2; ok.position.set(x0 - 0.3, 1.1, sc); group.add(ok);
        S.box(x0 + 0.02, 2.55, sc, 0.04, 0.34, 1.9, 0x8a5a2c, 0);
        const pl = textPlane(signTex('せんせいの しょうこうぐち'), 1.84, 0.3);
        pl.rotation.y = Math.PI / 2; pl.position.set(x0 + 0.045, 2.55, sc); group.add(pl);
        [[z0 - 0.22, -1], [z1 + 0.22, 1]].forEach(([wz, s]) => {
          const bx = x0 + 1.7;
          S.box(bx, 0.8, wz, 2.2, 1.6, 0.42, 0xc8a070);
          for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
            const cx = bx - 1.1 + 0.2 + c * 0.36, cy = 0.2 + r * 0.38;
            S.box(cx, cy, wz + s * 0.2, 0.3, 0.3, 0.02, 0x5a4630, 0);
            if (Math.random() < 0.6) S.box(cx, cy - 0.08, wz + s * 0.19, 0.22, 0.08, 0.03, pick([0xffffff, 0x333333, 0x8a5a2c, 0x4f8fe8, 0xe2483d]), 0);
          }
          BOXES.push([bx - 1.1, bx + 1.1, Math.min(wz - 0.21, wz + 0.21), Math.max(wz - 0.21, wz + 0.21), 2]);
        });
        // すいそうデスク
        const aw = AQ.x1 - AQ.x0, ad = AQ.zf - AQ.zb, ah = AQ.y1 - AQ.y0, dz0 = SP.z1, dz1 = SP.z1 + 0.68, dzm = (dz0 + dz1) / 2, dl = aw + 0.4;
        S.box(AQ.xc, AQ.top - 0.02, dzm, dl, 0.04, 0.68, 0xb08860);
        S.box(AQ.xc, AQ.top - 0.1, dzm, dl - 0.04, 0.12, 0.64, 0x9a7a55);
        [[AQ.x0 - 0.16, dz0 + 0.04], [AQ.x1 + 0.16, dz0 + 0.04], [AQ.x0 - 0.16, dz1 - 0.04], [AQ.x1 + 0.16, dz1 - 0.04]].forEach(([x, z]) => S.box(x, (AQ.top - 0.04) / 2, z, 0.05, AQ.top - 0.04, 0.05, 0x8a6a4a));
        BOXES.push([AQ.x0 - 0.2, AQ.x1 + 0.2, dz0, dz1, 2]);
        S.box(AQ.xc, AQ.top + 0.03, AQ.zc, aw + 0.05, 0.06, ad + 0.05, 0x2a2a2a, 0);
        S.box(AQ.xc, AQ.y0 - 0.01, AQ.zc, aw, 0.04, ad, 0x1e3a4a, 0);
        S.box(AQ.xc, AQ.y0 + 0.03, AQ.zc, aw - 0.01, 0.06, ad - 0.01, 0xd8c08a);
        for (let i = 0; i < 16; i++) S.box(rand(AQ.x0 + 0.05, AQ.x1 - 0.05), AQ.y0 + 0.065, AQ.zc + rand(-ad / 2 + 0.04, ad / 2 - 0.04), 0.035, 0.015, 0.035, pick([0xffffff, 0xff9aa2, 0x9bd3ff, 0xc9b07a]), 0);
        [[0.35, 0.1], [-0.15, 0.18], [-0.6, 0.08], [0.75, 0.15], [0.05, 0.1]].forEach(([o, dz]) => {
          const hh = rand(0.14, 0.3);
          S.box(AQ.xc + o, AQ.y0 + 0.06 + hh / 2, AQ.zb + dz, 0.05, hh, 0.035, 0x3fa34d);
        });
        S.box(AQ.xc, (AQ.y0 + AQ.y1) / 2, AQ.zb + 0.012, aw, ah, 0.01, 0x2f7fa8, 0);
        S.box(AQ.xc, AQ.y1 + 0.025, AQ.zc, aw + 0.05, 0.05, ad + 0.05, 0x2a2a2a, 0);
        LG.box(AQ.xc, AQ.y1 - 0.005, AQ.zc, aw * 0.7, 0.01, ad * 0.6, 0xe8f7ff, 0);
        [[AQ.x0, AQ.zb], [AQ.x1, AQ.zb], [AQ.x0, AQ.zf], [AQ.x1, AQ.zf]].forEach(([x, z]) => S.box(x, (AQ.y0 + AQ.y1) / 2, z, 0.025, ah, 0.025, 0x2a2a2a, 0));
        const wm = new THREE.Mesh(new THREE.BoxGeometry(aw - 0.02, ah - 0.07, ad - 0.02), new THREE.MeshBasicMaterial({ color: 0x6fc3ef, transparent: true, opacity: 0.22, depthWrite: false }));
        wm.position.set(AQ.xc, AQ.y0 + (ah - 0.07) / 2 + 0.005, AQ.zc); group.add(wm);
        const g1 = new THREE.Mesh(new THREE.PlaneGeometry(aw, ah), new THREE.MeshBasicMaterial({ color: 0xd6f2ff, transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide }));
        g1.position.set(AQ.xc, (AQ.y0 + AQ.y1) / 2, AQ.zf); group.add(g1);
        const lb = textPlane(signTex('すいそう'), 0.46, 0.11);
        lb.position.set(AQ.xc, AQ.top - 0.11, dz1 + 0.012); group.add(lb);
      }

      segL(S, SP.z1, ZEND);
      ROOMS.forEach((r, i) => { if (i > 0) S.box(-HW + 0.06, H / 2, r.z0, 0.12, H, 0.3, C.pillar); });
      S.box(-HW + 0.06, H / 2, -145, 0.12, H, 0.3, C.pillar);
      ROOMS.forEach((r) => plate(S, r.name, r.doors[0]));

      // 仕切り壁＆全9部屋
      [1.3, -9.9, -23, -49, -75, -87, -101, -113, -127, -145].forEach((z) => partWall(S, z));

      // 1. 2ねん1くみ
      {
        const r = RBI.ni1;
        roomShell(S, LG, r, 0xc49a62);
        chalkBoard(S, r.hi, -1, -5.75, 3.7);
        const bb = textPlane(bbTex, 3.6, 1.05, true);
        bb.rotation.y = Math.PI; bb.position.set(-5.75, 1.56, r.hi - 0.06); group.add(bb);
        S.box(-5.75, 0.75, -0.4, 1.3, 0.05, 0.6, 0xb08860);
        S.box(-5.75, 0.37, -0.4, 1.2, 0.74, 0.5, 0x9a7a55);
        S.box(-5.5, 0.82, -0.4, 0.25, 0.08, 0.18, 0x7ab8ff);
        BOXES.push([-6.4, -5.1, -0.7, -0.1, 1]);
        S.box(-5.75, 0.5, r.lo + 0.25, 5, 1, 0.4, 0xb08860);
        for (let i = 0; i < 9; i++) S.box(-7.75 + i * 0.5, 0.82, r.lo + 0.25, 0.36, 0.3, 0.3, pick([0xff7b6b, 0x7ab8ff, 0x7bd389, 0xffd166, 0xc39bff, 0xff8fab]));
        BOXES.push([-8.25, -3.25, r.lo, r.lo + 0.5, 1.2]);
        [-4, -5.75, -7.5].forEach((x) => {
          [-1.9, -3.9, -5.9, -7.9].forEach((z) => { deskAt(S, x, z, 1); NI1_DESKS.push({ x, z }); });
        });
        S.box(RX1 - 0.02, 1.6, -1.6, 0.03, 0.9, 2, 0xc49a6c);
        S.box(RX1 - 0.035, 1.65, -2, 0.01, 0.35, 0.3, 0xffffff, 0);
        S.box(RX1 - 0.035, 1.5, -1.3, 0.01, 0.35, 0.3, 0xfff1a8, 0);
      }

      // 2. スマイルルーム
      {
        const r = RBI.smile;
        roomShell(S, LG, r, 0xfff4e0);
        const cols = [0xffb3c7, 0xffe27a, 0xb2e69e, 0xa9cdff];
        for (let i = 0; i < 6; i++) for (let j = 0; j < 11; j++) S.box(-8.7 + i * 1.1, 0.006, r.lo + 0.75 + j * 1.15, 1.04, 0.012, 1.08, cols[(i + j) % 4], 0);
        const sm = textPlane(texCanvas(256, 256, (g, w, h) => {
          g.fillStyle = '#fff7d6'; g.fillRect(0, 0, w, h);
          g.fillStyle = '#ffd166'; g.beginPath(); g.arc(128, 118, 86, 0, 7); g.fill();
          g.fillStyle = '#3b2a1a';
          g.beginPath(); g.ellipse(96, 98, 10, 16, 0, 0, 7); g.ellipse(160, 98, 10, 16, 0, 0, 7); g.fill();
          g.lineWidth = 10; g.strokeStyle = '#3b2a1a'; g.lineCap = 'round';
          g.beginPath(); g.arc(128, 124, 48, 0.25, Math.PI - 0.25); g.stroke();
          g.fillStyle = '#e2483d'; g.font = '900 36px ' + FONT; g.textAlign = 'center'; g.fillText('スマイル！', 128, 236);
        }), 1, 1);
        sm.rotation.y = Math.PI; sm.position.set(-5.75, 1.7, r.hi - 0.12); group.add(sm);
        [[-8.3, -12.2, 0xff8fab], [-8.3, -21.4, 0x7ab8ff], [-3.1, -21.6, 0x7bd389]].forEach(([x, z, col]) => {
          S.box(x, 0.2, z, 0.8, 0.4, 0.8, col);
          S.box(x, 0.42, z, 0.6, 0.1, 0.6, col, 0.08);
          BOXES.push([x - 0.4, x + 0.4, z - 0.4, z + 0.4, 0.45]);
        });
        S.box(-5.75, 0.45, r.lo + 0.25, 3.6, 0.9, 0.4, 0xb08860);
        for (let i = 0; i < 7; i++) S.box(-7.25 + i * 0.5, 0.98, r.lo + 0.25, 0.34, 0.16 + 0.1 * (i % 3), 0.3, pick([0xff7b6b, 0x7ab8ff, 0x7bd389, 0xffd166]));
        BOXES.push([-7.6, -3.9, r.lo, r.lo + 0.5, 1]);
        [[-3.6, -12.0, 0], [-5.3, -11.4, 1], [-7.0, -12.9, 0], [-4.4, -14.3, 1], [-6.4, -15.2, 0],
         [-8.0, -16.2, 1], [-3.6, -18.4, 0], [-5.4, -18.0, 1], [-7.2, -19.6, 0], [-3.3, -15.6, 1]
        ].forEach(([x, z, hi]) => SMILE_SPOTS.push({ x, z, y: hi ? 2.12 : 1.28 }));
        // トランポリンのあし
        for (let i = 0; i < 4; i++) {
          const a = i / 4 * Math.PI * 2 + 0.4;
          S.box(TRAMP.x + Math.cos(a) * 0.66, 0.08, TRAMP.z + Math.sin(a) * 0.66, 0.06, 0.16, 0.06, 0x777777, 0);
        }
      }

      // 3. プレイルーム
      {
        const r = RBI.play, rzm = (r.lo + r.hi) / 2;
        roomShell(S, LG, r, 0xd9b382);
        const ln = (x, z, w, d) => S.box(x, 0.004, z, w, 0.008, d, 0xffffff, 0);
        ln(-5.75, rzm, 5.6, 0.06); ln(-2.95, rzm, 0.06, 22); ln(-8.55, rzm, 0.06, 22);
        ln(-5.75, r.hi - 2.2, 5.6, 0.06); ln(-5.75, r.lo + 1.4, 5.6, 0.06);
        for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; S.box(-5.75 + Math.cos(a) * 1.4, 0.005, rzm + Math.sin(a) * 1.4, 0.2, 0.008, 0.2, 0xffffff, 0); }
        // ルーレット枠
        S.box(ROUL.x, ROUL.y, r.hi - 0.03, 2.4, 2.4, 0.06, 0x8a5a2c, 0);
        S.box(ROUL.x, ROUL.y + 1.12, r.hi - 0.12, 0.26, 0.12, 0.05, 0xc0392b, 0);
        S.box(ROUL.x, ROUL.y + 1.02, r.hi - 0.12, 0.14, 0.1, 0.05, 0xc0392b, 0);
        S.box(ROUL.x, ROUL.y + 0.94, r.hi - 0.12, 0.06, 0.08, 0.05, 0xc0392b, 0);
        S.box(ROUL.x, 0.06, r.hi - 0.9, 3, 0.12, 1.5, 0xc0392b);
        const sg = textPlane(signTex('すうじ ルーレット', '#ffd23f', '#c0392b', '#c0392b'), 1.9, 0.45);
        sg.rotation.y = Math.PI; sg.position.set(ROUL.x + 2.05, 2.55, r.hi - 0.07); group.add(sg);
        // バスケットゴール
        const bz = r.lo + 0.08;
        S.box(-5.75, 1.6, bz, 0.14, 3.0, 0.14, 0x777777);
        S.box(-5.75, 2.45, bz + 0.1, 1.2, 0.8, 0.05, 0xffffff);
        S.box(-5.75, 2.3, bz + 0.13, 0.5, 0.36, 0.02, 0xe2483d, 0);
        [[0, 0.4], [-0.22, 0.25], [0.22, 0.25], [0, 0.1]].forEach(([dx, dz]) => S.box(-5.75 + dx, 2.15, bz + 0.15 + dz, dx ? 0.04 : 0.44, 0.03, dx ? 0.3 : 0.04, 0xff7f11, 0));
        // ボウリングレーン
        const bx = BOWL.x, bzm = (BOWL.z0 + BOWL.zp - 1.6) / 2, bL = BOWL.z0 - (BOWL.zp - 1.6);
        S.box(bx, 0.008, bzm, 1.0, 0.016, bL, 0xe9c992, 0);
        for (let i = 0; i < 5; i++) S.box(bx - 0.4 + i * 0.2, 0.012, bzm, 0.012, 0.006, bL, 0xd8b47a, 0);
        [-0.62, 0.62].forEach((o) => S.box(bx + o, 0.004, bzm, 0.22, 0.01, bL, 0x6b6b6b, 0));
        S.box(bx, 0.014, BOWL.z0, 1.2, 0.008, 0.05, 0xe2483d, 0);
        for (let i = 0; i < 5; i++) S.box(bx - 0.32 + i * 0.16, 0.016, BOWL.z0 - 2.2, 0.05, 0.006, 0.14, 0x8a5a2c, 0);
        S.box(bx, 0.35, BOWL.zp - 1.9, 1.5, 0.7, 0.3, 0x3b2a1a);
        S.box(bx, 1.6, BOWL.zp - 1.9, 1.5, 0.5, 0.08, 0x2f5d4a);
        const bs = textPlane(signTex('🎳 ボウリング', '#ffffff', '#2f5d4a', '#2f5d4a'), 1.4, 0.35);
        bs.position.set(bx, 1.6, BOWL.zp - 1.85); group.add(bs);
        S.box(bx + 0.75, 0.25, BOWL.z0 + 0.6, 0.4, 0.5, 0.4, 0x8a8a8a);
        S.box(bx + 0.75, 0.55, BOWL.z0 + 0.6, 0.26, 0.2, 0.26, 0x2a3a8a, 0);
        BOXES.push([bx + 0.5, bx + 1.0, BOWL.z0 + 0.35, BOWL.z0 + 0.85, 0.7]);
        // ボールかご
        S.box(-8.4, 0.3, r.lo + 0.6, 0.8, 0.6, 0.8, 0x8a8a8a);
        for (let i = 0; i < 5; i++) S.box(-8.6 + (i % 3) * 0.2, 0.65, r.lo + 0.5 + Math.floor(i / 3) * 0.2, 0.16, 0.16, 0.16, pick([0xe2483d, 0x4f8fe8, 0xffc93c]), 0);
        BOXES.push([-8.8, -8, r.lo + 0.2, r.lo + 1, 0.7]);
      }

      // 4. 7くみ
      {
        const r = RBI.k7;
        roomShell(S, LG, r, 0xc49a62);
        S.box(RXM, 0.006, -58, RW - 0.4, 0.012, 16, 0x9fd3a8, 0);
        chalkBoard(S, r.hi, -1, -5.75, 3.7);
        const ct = texCanvas(512, 150, (g, w, h) => {
          g.fillStyle = '#fdfcf5'; fitText(g, 'かみひこうき キャッチ！', w - 30, 56);
          g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('かみひこうき キャッチ！', w / 2, 52);
          g.fillStyle = '#ffe066'; g.font = '800 38px ' + FONT; g.fillText('✈ たかい ときは ジャンプ', w / 2, 114);
        });
        const cbM = textPlane(ct, 3.4, 1, true);
        cbM.rotation.y = Math.PI; cbM.position.set(-5.75, 1.56, r.hi - 0.06); group.add(cbM);
        [-4, -5.75, -7.5].forEach((x) => [-70.6, -72.8].forEach((z) => deskAt(S, x, z, 1)));
        S.box(-5.75, 0.5, r.lo + 0.25, 5, 1, 0.4, 0xb08860);
        for (let i = 0; i < 9; i++) S.box(-7.75 + i * 0.5, 0.82, r.lo + 0.25, 0.36, 0.3, 0.3, pick([0xff7b6b, 0x7ab8ff, 0x7bd389, 0xffd166, 0xc39bff]));
        BOXES.push([-8.25, -3.25, r.lo, r.lo + 0.5, 1.2]);
        for (let z = -53; z > -68; z -= 4) S.box(RX0 + 0.2, 0.95, z, 0.25, 0.2, 0.25, 0x5aa469);
      }

      // 5. 7くみ じゅんびしつ
      {
        const r = RBI.junbi;
        roomShell(S, LG, r, 0xb2b7bd);
        [r.hi - 0.25, r.lo + 0.25].forEach((zw) => {
          S.box(-5.4, 1, zw, 5, 2, 0.45, 0xa07850);
          for (let i = 0; i < 14; i++) S.box(-7.6 + (i % 7) * 0.66, 0.45 + Math.floor(i / 7) * 0.8, zw, 0.42, 0.36, 0.36, pick([0xe2483d, 0x4f8fe8, 0x2f9e44, 0xffc93c, 0x9d4edd, 0xffffff]));
          BOXES.push([-7.95, -2.85, zw - 0.25, zw + 0.25, 2]);
        });
        [[-3, -76.4], [-3, -85.6]].forEach(([x, z]) => {
          S.box(x, 0.25, z, 0.5, 0.5, 0.5, 0xc8955a);
          S.box(x + 0.05, 0.7, z, 0.42, 0.4, 0.42, 0xd8a868);
          BOXES.push([x - 0.28, x + 0.28, z - 0.28, z + 0.28, 0.9]);
        });
        CHEST_Z.forEach((z) => BOXES.push([-8.85, -8.05, z - 0.33, z + 0.33, 0.7]));
        const sg = textPlane(signTex('📦 たからばこ', '#fff3b0', '#8a5a2c', '#c8a040'), 1.5, 0.38);
        sg.rotation.y = Math.PI / 2; sg.position.set(RX0 + 0.13, 2.7, -81); group.add(sg);
      }

      // 6. すずのま
      {
        const r = RBI.suzu;
        roomShell(S, LG, r, 0xcfc88e);
        for (let x = RX0 + 0.9; x < RX1; x += 0.9) S.box(x, 0.005, (r.lo + r.hi) / 2, 0.04, 0.01, r.hi - r.lo, 0x3f5a3a, 0);
        for (let z = r.lo + 1.8; z < r.hi; z += 1.8) S.box(RXM, 0.005, z, RW, 0.01, 0.04, 0x3f5a3a, 0);
        const rows = [[-4.0, [1, 2, 3, 4, 5]], [-7.3, [6, 7, 8, 9, 0]]];
        const zs = [-89.2, -91.6, -94, -96.4, -98.8];
        rows.forEach(([x, ds]) => {
          S.box(x, H - 0.07, -94, 0.14, 0.14, 11.2, 0x8a5a2c);
          ds.forEach((d, i) => SUZU_SPOTS.push({ x, z: zs[i], d }));
        });
        S.box(-5.65, 0.3, -94, 1.1, 0.06, 1.1, 0x8a5a2c);
        S.box(-5.65, 0.15, -94, 0.9, 0.3, 0.9, 0x6b3e1f);
        BOXES.push([-6.2, -5.1, -94.55, -93.45, 0.35]);
        S.box(-5.5, 0.36, -94, 0.12, 0.08, 0.12, 0xffffff);
        S.box(-5.75, 1.6, r.lo + 0.06, 0.9, 1.6, 0.04, 0xfffdf0);
        S.box(-5.75, 2.42, r.lo + 0.07, 1, 0.06, 0.06, 0x6b3e1f);
        S.box(-5.75, 0.78, r.lo + 0.07, 1, 0.06, 0.06, 0x6b3e1f);
        S.box(-5.75, 1.7, r.lo + 0.085, 0.4, 0.5, 0.01, 0xf2c14e, 0);
        const sg = textPlane(signTex('🔔 すずを ならそう♪', '#fffdf0', '#8a5a2c', '#8a5a2c'), 1.8, 0.42);
        sg.position.set(-5.75, 2.62, r.lo + 0.09); group.add(sg);
      }

      // 7. Aそうこ（ガチャガチャ）
      {
        const r = RBI.souko;
        roomShell(S, LG, r, 0x9a9a9a);
        [r.hi - 0.3, r.lo + 0.3].forEach((zw) => {
          S.box(-4.5, 1.1, zw, 4, 2.2, 0.5, 0x8f959d);
          for (let i = 0; i < 3; i++) S.box(-4.5, 0.3 + i * 0.7, zw, 4, 0.04, 0.52, 0x6b7178, 0);
          for (let i = 0; i < 9; i++) S.box(-6.1 + (i % 5) * 0.8, 0.5 + Math.floor(i / 5) * 0.7, zw, 0.6, 0.38, 0.4, 0xc8955a);
          BOXES.push([-6.55, -2.45, zw - 0.3, zw + 0.3, 2.2]);
        });
        [[-3, -104], [-3.5, -110.3]].forEach(([x, z]) => {
          for (let k = 0; k < 3; k++) S.box(x + (k % 2) * 0.1, 0.25 + k * 0.5, z, 0.6, 0.5, 0.6, k % 2 ? 0xd8a868 : 0xc8955a);
          BOXES.push([x - 0.35, x + 0.4, z - 0.35, z + 0.35, 1.5]);
        });
        GACHA_Z.forEach((z) => BOXES.push([-8.85, -8.1, z - 0.38, z + 0.38, 1.6]));
        const sg = textPlane(signTex('🎰 ガチャガチャ', '#ff8fab', '#ffffff', '#ffffff'), 1.6, 0.4);
        sg.rotation.y = Math.PI / 2; sg.position.set(RX0 + 0.13, 2.7, -107); group.add(sg);
      }

      // 8. こうちょうしつ
      {
        const r = RBI.kocho;
        roomShell(S, LG, r, 0xc9a040);
        S.box(RXM, 0.004, (r.lo + r.hi) / 2, RW - 0.5, 0.012, r.hi - r.lo - 0.5, 0x9c2f2f, 0);
        S.box(-7.55, 0.74, -120, 0.9, 0.06, 1.8, 0x6b3e1f);
        S.box(-7.55, 0.38, -120, 0.84, 0.7, 1.7, 0x5a3418);
        S.box(-7.4, 0.79, -119.6, 0.3, 0.04, 0.22, 0xffffff, 0);
        S.box(-7.5, 0.84, -120.5, 0.12, 0.16, 0.12, 0xffd23f);
        BOXES.push([-8, -7.1, -120.9, -119.1, 1]);
        S.box(-8.55, 0.5, -120, 0.55, 0.1, 0.6, 0x3b2a1a);
        S.box(-8.85, 0.95, -120, 0.1, 0.9, 0.6, 0x3b2a1a);
        S.box(-5.75, 0.9, r.hi - 0.25, 3.6, 1.8, 0.4, 0x6b3e1f);
        S.box(-5.75, 0.9, r.hi - 0.44, 3.4, 1.6, 0.02, 0xbfe3f2, 0);
        for (let i = 0; i < 6; i++) {
          const x = -7.2 + i * 0.58;
          S.box(x, 1.2, r.hi - 0.25, 0.12, 0.1, 0.12, 0xffd23f);
          S.box(x, 1.32, r.hi - 0.25, 0.18, 0.14, 0.18, 0xf2c14e);
          S.box(x, 0.55, r.hi - 0.25, 0.14, 0.24, 0.14, i % 2 ? 0xc0c0c0 : 0xcd7f32);
        }
        BOXES.push([-7.6, -3.9, r.hi - 0.5, r.hi, 1.8]);
        for (let i = 0; i < 4; i++) {
          const x = -8 + i * 1.5;
          S.box(x, 2.2, r.lo + 0.04, 0.7, 0.85, 0.04, 0x8a5a2c, 0);
          S.box(x, 2.2, r.lo + 0.065, 0.58, 0.72, 0.01, 0xe8e0d0, 0);
          S.box(x, 2.25, r.lo + 0.075, 0.24, 0.28, 0.01, 0xf6d2b0, 0);
          S.box(x, 2.36, r.lo + 0.08, 0.26, 0.08, 0.01, [0xd0d0d0, 0x333333, 0x6a6a6a, 0x222222][i], 0);
          S.box(x, 2.0, r.lo + 0.075, 0.4, 0.22, 0.01, 0x2c3550, 0);
        }
        S.box(-3.4, 0.22, -124.2, 1.8, 0.44, 0.7, 0x3b5a8a);
        S.box(-3.4, 0.55, -124.5, 1.8, 0.4, 0.15, 0x3b5a8a);
        S.box(-3.4, 0.22, -122.9, 0.9, 0.4, 0.6, 0x6b3e1f);
        BOXES.push([-4.3, -2.5, -124.6, -122.6, 0.5]);
        const sg = textPlane(signTex('👑 ヒントを くれるよ', '#fffdf4', '#9c2f2f', '#9c2f2f'), 1.6, 0.36);
        sg.rotation.y = Math.PI / 2; sg.position.set(RX0 + 0.13, 2.7, -120); group.add(sg);
      }

      // 9. じむしつ（コピーき）
      {
        const r = RBI.jimu;
        roomShell(S, LG, r, 0xb4ab98);
        [-129.4, -130.6].forEach((z) => [-5, -6.3].forEach((x) => {
          S.box(x, 0.72, z, 1.2, 0.04, 0.62, 0xd0d0d0);
          S.box(x, 0.36, z, 1.14, 0.7, 0.56, 0x9aa0a8);
          S.box(x + 0.3, 0.95, z, 0.4, 0.28, 0.04, 0x333333, 0);
        }));
        BOXES.push([-6.95, -4.35, -130.95, -129.05, 1]);
        S.box(-5.75, 1, r.lo + 0.25, 5, 2, 0.45, 0xa07850);
        for (let i = 0; i < 10; i++) S.box(-7.8 + i * 0.45, 0.6 + Math.floor(i / 5) * 0.7, r.lo + 0.25, 0.34, 0.46, 0.34, pick([0xe2483d, 0x4f8fe8, 0x2f9e44, 0xffc93c]));
        BOXES.push([-8.3, -3.2, r.lo, r.lo + 0.5, 2]);
        const { x, z } = COPIER;
        S.box(x, 0.5, z, 0.8, 1, 0.9, 0xe8e8e8);
        S.box(x, 1.02, z, 0.82, 0.04, 0.92, 0xbdbdbd);
        S.box(x + 0.42, 0.75, z, 0.04, 0.08, 0.6, 0x9a9a9a, 0);
        S.box(x + 0.3, 1.05, z + 0.3, 0.18, 0.04, 0.18, 0x2f9e44, 0);
        S.box(x + 0.44, 0.55, z, 0.08, 0.02, 0.5, 0xdddddd, 0);
        BOXES.push([x - 0.42, x + 0.45, z - 0.47, z + 0.47, 1.2]);
        const sg = textPlane(signTex('🖨️ すうじ コピーき', '#e8f4ff', '#1e4f8a', '#1e88e5'), 1.6, 0.36);
        sg.rotation.y = Math.PI / 2; sg.position.set(RX0 + 0.13, 2.7, z); group.add(sg);
      }

      // 右側：長い窓＋掲示板＋ポスター
      S.box(HW + WT / 2, 0.425, zm, WT, 0.85, L, C.wain);
      S.box(HW - 0.03, 0.87, zm, 0.14, 0.04, L, C.sill);
      S.box(HW + WT / 2, H - 0.25, zm, WT, 0.5, L, C.wall);
      S.box(HW + 0.1, 1.72, zm, 0.04, 0.04, L, C.mull);
      S.box(HW - 0.015, 0.06, zm, 0.03, 0.12, L, C.base);
      for (let z = Z0 - 0.75; z > ZEND; z -= 1.5) S.box(HW + 0.1, 1.7, z, 0.05, 1.72, 0.05, C.mull);
      skyTex.repeat.set(L / 8, 1);
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(L, 1.75), new THREE.MeshBasicMaterial({ map: skyTex }));
      gl.rotation.y = -Math.PI / 2; gl.position.set(HW + 0.14, 1.72, zm); group.add(gl);
      PANELS.forEach((z) => {
        S.box(HW + 0.06, H / 2, z, 0.3, H, 2.4, C.wall);
        S.box(HW - 0.1, 0.5, z, 0.02, 1, 2.4, C.wain);
        board(S, 'R', z, 2, 1);
      });
      const PK = ['walk', 'kuku', 'aisatsu', 'kuku'], PT = {};
      let pi = 0;
      for (let z = Z0 - 6; z > ZEND + 3; z -= 9) {
        if (PANELS.some((p) => Math.abs(p - z) < 2.6)) continue;
        S.box(HW + 0.05, H / 2, z, 0.3, H, 0.9, C.pillar);
        const k = PK[pi++ % PK.length];
        PT[k] = PT[k] || posterTex(k);
        const m = textPlane(PT[k], 0.62, 0.85);
        m.rotation.y = -Math.PI / 2; m.position.set(HW - 0.106, 1.62, z); group.add(m);
      }

      // 手前（Z0 = 1.5）：けんちゃん小学校 げんかん（そとへ でる ガラス引き戸！）
      {
        const edw = 2.0;
        S.box(-1.5, H / 2, Z0 + 0.1, 1.2, H, 0.2, C.wall);
        S.box(1.5, H / 2, Z0 + 0.1, 1.2, H, 0.2, C.wall);
        S.box(0, (2.25 + H) / 2, Z0 + 0.1, edw, H - 2.25, 0.2, C.wall);
        S.box(-1.5, 0.5, Z0 - 0.01, 1.0, 1, 0.02, C.wain);
        S.box(1.5, 0.5, Z0 - 0.01, 1.0, 1, 0.02, C.wain);
        // 玄関ガラスドア枠
        S.box(0, 2.22, Z0 + 0.02, edw + 0.12, 0.08, 0.08, 0x339af0, 0);
        S.box(-edw / 2, 1.1, Z0 + 0.02, 0.08, 2.2, 0.08, 0x339af0, 0);
        S.box(edw / 2, 1.1, Z0 + 0.02, 0.08, 2.2, 0.08, 0x339af0, 0);
        S.box(0, 1.1, Z0 + 0.02, 0.06, 2.2, 0.06, 0x339af0, 0);
        const exitSky = new THREE.Mesh(new THREE.PlaneGeometry(edw, 2.2), new THREE.MeshBasicMaterial({ map: windowSky(3.5) }));
        exitSky.rotation.y = Math.PI; exitSky.position.set(0, 1.1, Z0 + 0.18); group.add(exitSky);
        const exitSign = textPlane(signTex('🚪 げんかん（けんと星へ でる）', '#e7f5ff', '#1864ab', '#339af0'), 2.35, 0.42);
        exitSign.rotation.y = Math.PI; exitSign.position.set(0, 2.58, Z0 - 0.04); group.add(exitSign);
        // 玄関マット＆光る出口リング
        S.box(0, 0.012, Z0 - 0.72, 1.7, 0.024, 0.9, 0x339af0, 0);
        exitMatRing.rotation.x = Math.PI / 2;
        exitMatRing.position.set(0, 0.05, Z0 - 0.72);
        group.add(exitMatRing);
      }

      // つきあたり：しょくいんしつ＆クイズかいとうせき
      {
        const lx0 = -HW, lx1 = ENDX - DW / 2, rx0 = ENDX + DW / 2, rx1 = HW;
        S.box((lx0 + lx1) / 2, H / 2, ZEND - 0.1, lx1 - lx0, H, 0.2, C.wall);
        S.box((rx0 + rx1) / 2, H / 2, ZEND - 0.1, rx1 - rx0, H, 0.2, C.wall);
        S.box(ENDX, (DH + H) / 2, ZEND - 0.1, DW, H - DH, 0.2, C.wall);
        S.box((lx0 + lx1) / 2, 0.5, ZEND + 0.01, lx1 - lx0, 1, 0.02, C.wain);
        S.box((rx0 + rx1) / 2, 0.5, ZEND + 0.01, rx1 - rx0, 1, 0.02, C.wain);
        S.box(ENDX, DH + 0.06, ZEND + 0.03, DW + 0.14, 0.12, 0.06, C.frame);
        S.box(ENDX - DW / 2 - 0.04, DH / 2, ZEND + 0.03, 0.08, DH, 0.06, C.frame);
        S.box(ENDX + DW / 2 + 0.04, DH / 2, ZEND + 0.03, 0.08, DH, 0.06, C.frame);
        S.box(ENDX, 2.48, ZEND + 0.02, 1.3, 0.34, 0.04, 0x8a5a2c, 0);
        const et = textPlane(signTex('しょくいんしつ'), 1.24, 0.3);
        et.position.set(ENDX, 2.48, ZEND + 0.045); group.add(et);

        // しょくいんしつ内部
        const xm = (SR.x0 + SR.x1) / 2, szm = (SR.z0 + SR.z1) / 2, sw = SR.x1 - SR.x0, sd = SR.z1 - SR.z0;
        S.box(xm, -0.01, szm, sw, 0.02, sd, 0xb4ab98);
        S.box(xm, H + 0.05, szm, sw + 0.4, 0.1, sd + 0.4, C.ceil);
        S.box(SR.x0 - 0.1, H / 2, szm, 0.2, H, sd + 0.4, C.wall);
        S.box(SR.x1 + 0.1, H / 2, szm, 0.2, H, sd + 0.4, C.wall);
        S.box((SR.x0 - HW) / 2, H / 2, ZEND - 0.1, -HW - SR.x0, H, 0.2, C.wall);
        S.box((HW + SR.x1) / 2, H / 2, ZEND - 0.1, SR.x1 - HW, H, 0.2, C.wall);
        S.box(xm, 0.425, SR.z0 - 0.1, sw, 0.85, 0.2, C.wain);
        S.box(xm, H - 0.25, SR.z0 - 0.1, sw, 0.5, 0.2, C.wall);
        S.box(xm, 0.87, SR.z0 + 0.03, sw, 0.04, 0.12, C.sill);
        S.box(xm, 1.72, SR.z0 - 0.05, sw, 0.04, 0.04, C.mull);
        for (let x = SR.x0 + 0.75; x < SR.x1; x += 1.5) S.box(x, 1.7, SR.z0 - 0.05, 0.05, 1.7, 0.05, C.mull);
        const sk = new THREE.Mesh(new THREE.PlaneGeometry(sw, 1.75), new THREE.MeshBasicMaterial({ map: windowSky(sw) }));
        sk.position.set(xm, 1.72, SR.z0 - 0.12); group.add(sk);
        for (let z = SR.z1 - 1.8; z > SR.z0; z -= 3) [-3.5, 0, 2.8].forEach((x) => LG.box(x, H - 0.03, z, 1.4, 0.05, 0.4, 0xffffff, 0));
        [-3, -1.8, -0.6].forEach((x) => {
          [[-163.3, -162.6, Math.PI], [-163.95, -164.65, 0]].forEach(([z, cz, yaw]) => {
            S.box(x, 0.72, z, 1, 0.04, 0.62, 0xd0d0d0);
            S.box(x, 0.36, z, 0.94, 0.7, 0.56, 0x9aa0a8);
            S.box(x + 0.25, 0.95, z + (yaw ? -0.18 : 0.18), 0.4, 0.28, 0.04, 0x333333, 0);
            S.box(x - 0.2, 0.75, z, 0.3, 0.02, 0.22, 0xffffff, 0);
            S.box(x, 0.46, cz, 0.44, 0.05, 0.42, 0x4a5a7a);
            S.box(x, 0.75, cz + (yaw ? 0.2 : -0.2), 0.44, 0.5, 0.05, 0x4a5a7a);
            S.box(x, 0.22, cz, 0.06, 0.44, 0.06, 0x555555, 0);
            STAFF_SEATS.push({ x, z, cz, yaw });
          });
        });
        BOXES.push([-3.55, -0.05, -164.95, -162.3, 1]);
        S.box(SR.x0 + 0.03, 1.6, ZEND - 4, 0.04, 1.1, 2.4, 0xffffff, 0);
        S.box(SR.x0 + 0.06, 1.85, ZEND - 4.6, 0.01, 0.05, 0.9, 0x4f8fe8, 0);
        S.box(SR.x0 + 0.06, 1.6, ZEND - 3.6, 0.01, 0.05, 1, 0xe2483d, 0);
        S.box(SR.x0 + 0.06, 1.4, ZEND - 4.3, 0.01, 0.05, 0.7, 0x2f9e44, 0);
        S.box(3.75, 1, ZEND - 2.6, 0.4, 2, 2.4, 0xa07850);
        for (let i = 0; i < 10; i++) S.box(3.52, 0.5 + Math.floor(i / 5) * 0.7, ZEND - 3.6 + (i % 5) * 0.45, 0.04, 0.42, 0.3, pick([0xe2483d, 0x4f8fe8, 0x2f9e44, 0xffc93c, 0x9d4edd]));
        BOXES.push([3.5, 4, ZEND - 3.85, ZEND - 1.35, 2]);
        S.box(3, 0.5, ZEND - 7.3, 0.9, 1, 0.7, 0xe8e8e8);
        S.box(3, 1.02, ZEND - 7.3, 0.9, 0.04, 0.7, 0xbdbdbd);
        BOXES.push([2.55, 3.45, ZEND - 7.65, ZEND - 6.95, 1.2]);
        S.box(-5.3, 0.4, ZEND - 7.2, 0.9, 0.8, 0.6, 0xb08860);
        S.box(-5.5, 0.92, ZEND - 7.2, 0.18, 0.24, 0.18, 0xd0d0d0);
        S.box(-5.1, 0.86, ZEND - 7.2, 0.12, 0.12, 0.12, 0xffffff);
        BOXES.push([-5.75, -4.85, ZEND - 7.5, ZEND - 6.9, 1]);

        // かいとうせき
        const px = POD.x, pz = POD.z;
        S.box(px, 0.5, pz, 1.1, 1, 0.6, 0x2f6fd0);
        S.box(px, 1.03, pz, 1.22, 0.06, 0.72, 0xffd23f);
        S.box(px, 0.08, pz, 1.2, 0.16, 0.7, 0x1d4f9e);
        S.box(px, 0.55, pz + 0.305, 0.9, 0.3, 0.02, 0xffffff, 0);
        S.box(px, 0.25, pz - 0.31, 1, 0.06, 0.02, 0xffd23f, 0);
        S.box(px, 0.85, pz - 0.31, 1, 0.06, 0.02, 0xffd23f, 0);
        const np = textPlane(signTex('けんちゃん', '#ffffff', '#1d4f9e', '#ffd23f'), 0.86, 0.24);
        np.position.set(px, 0.56, pz + 0.32); group.add(np);
        BOXES.push([px - 0.62, px + 0.62, pz - 0.36, pz + 0.36, 1.1]);
        podBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.08, 18), new THREE.MeshLambertMaterial({ color: 0xff3b30, emissive: 0x550000 }));
        podBtn.position.set(px, 1.1, pz); group.add(podBtn);
        S.box(px - 0.5, 1.2, pz - 0.25, 0.04, 0.3, 0.04, 0x9a9a9a, 0);
        const podLamp = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), podLampMat);
        podLamp.position.set(px - 0.5, 1.38, pz - 0.25); group.add(podLamp);
        S.box(1.08, 1.92, ZEND + 0.05, 1.86, 1.08, 0.06, 0x222222, 0);
        const mn = textPlane(monTex, 1.72, 0.94); mn.position.set(1.08, 1.92, ZEND + 0.085); group.add(mn);
        const bzz = -153.8;
        S.box(0, 2.6, bzz, 2.6, 0.44, 0.05, 0xc8322b, 0);
        [-1.1, 1.1].forEach((dx) => S.box(dx, 2.88, bzz, 0.02, 0.18, 0.02, 0x777777, 0));
        const bt = signTex('さんすう クイズ かいとうせき', '#c8322b', '#ffffff', '#ffd23f');
        const b1 = textPlane(bt, 2.5, 0.38); b1.position.set(0, 2.6, bzz + 0.03);
        const b2 = textPlane(bt, 2.5, 0.38); b2.position.set(0, 2.6, bzz - 0.03); b2.rotation.y = Math.PI;
        group.add(b1, b2);
        const stageGeo = new THREE.CircleGeometry(1.25, 32);
        stageGeo.rotateX(-Math.PI / 2);
        const st = new THREE.Mesh(stageGeo, new THREE.MeshBasicMaterial({
          map: texCanvas(256, 256, (g) => {
            g.fillStyle = '#c8322b'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill();
            g.fillStyle = '#ffd23f'; g.beginPath();
            for (let i = 0; i < 10; i++) {
              const rad = i % 2 ? 44 : 110, a = i / 10 * Math.PI * 2 - Math.PI / 2;
              g.lineTo(128 + Math.cos(a) * rad, 128 + Math.sin(a) * rad);
            }
            g.fill();
          }),
          transparent: true
        }));
        st.position.set(px, 0.008, pz + 0.9); group.add(st);
        glow.position.set(px, 1.4, pz + 0.2); glow.scale.setScalar(1); group.add(glow);
        rays.position.set(px, 1.6, pz - 0.2); rays.scale.setScalar(3.4); group.add(rays);
      }

      group.add(new THREE.Mesh(S.geo(), MAT));
      group.add(new THREE.Mesh(LG.geo(), lgMat));
    }

    buildSchoolGeometry();

    /* ---------- ボクセルNPC（ともだち・先生・校長先生・司会の先生） ---------- */
    const SKIN = 0xf6d2b0;
    const PGEO = {};
    const PEOPLE = [];

    function personGeos(o) {
      const k = o.kid;
      const legH = k ? 0.4 : 0.8, legW = k ? 0.12 : 0.15, legD = k ? 0.13 : 0.16;
      const tH = k ? 0.38 : 0.62, tW = k ? 0.32 : 0.44, tD = k ? 0.2 : 0.25;
      const hS = k ? 0.34 : 0.31, aL = k ? 0.36 : 0.6, aW = k ? 0.1 : 0.12;
      const B = new GB(), ty = legH + tH / 2, hy = legH + tH + hS / 2, fz = hS / 2;
      B.box(0, ty, 0, tW, tH, tD, o.shirt);
      if (o.skirt) B.box(0, legH - 0.03, 0, tW + 0.06, k ? 0.2 : 0.32, tD + 0.06, o.skirt);
      if (o.tie) { B.box(0, ty + tH * 0.32, tD / 2 + 0.004, 0.16, 0.1, 0.01, 0xffffff, 0); B.box(0, ty + 0.04, tD / 2 + 0.008, 0.06, tH * 0.55, 0.01, o.tie, 0); }
      if (o.blouse) B.box(0, ty + 0.05, tD / 2 + 0.004, 0.1, tH * 0.8, 0.01, 0xffffff, 0);
      if (o.lanyard) { B.box(0, ty - 0.02, tD / 2 + 0.008, 0.1, 0.13, 0.012, 0xffffff, 0); B.box(-0.06, ty + 0.14, tD / 2 + 0.006, 0.02, 0.2, 0.01, 0x4fb0e8, 0); B.box(0.06, ty + 0.14, tD / 2 + 0.006, 0.02, 0.2, 0.01, 0x4fb0e8, 0); }
      if (o.stripe) { B.box(tW / 2 + 0.004, ty, 0, 0.01, tH, 0.05, 0xffffff, 0); B.box(-tW / 2 - 0.004, ty, 0, 0.01, tH, 0.05, 0xffffff, 0); }
      if (k) B.box(-0.07, ty + 0.08, tD / 2 + 0.005, 0.09, 0.06, 0.01, 0xffffff, 0);
      B.box(0, hy, 0, hS, hS, hS, SKIN);
      if (o.glasses) [-1, 1].forEach((s) => { B.box(s * hS * 0.2, hy + 0.02, fz + 0.003, 0.1, 0.085, 0.006, 0x333333, 0); B.box(s * hS * 0.2, hy + 0.02, fz + 0.006, 0.08, 0.065, 0.006, 0xdfefff, 0); });
      [-1, 1].forEach((s) => { B.box(s * hS * 0.2, hy + 0.02, fz + 0.01, 0.04, 0.055, 0.01, 0x222222, 0); B.box(s * hS * 0.31, hy - 0.055, fz + 0.005, 0.05, 0.03, 0.008, 0xff9aa2, 0); });
      B.box(0, hy - 0.085, fz + 0.006, 0.07, 0.02, 0.01, 0x9b3b3b, 0);
      const hr = o.hair, top = hy + hS / 2;
      if (o.style === 'gray') {
        B.box(0, top + 0.015, 0, hS * 0.7, 0.03, hS * 0.7, SKIN);
        B.box(0, hy + 0.03, -fz - 0.02, hS + 0.04, hS * 0.6, 0.05, hr);
        [-1, 1].forEach((s) => B.box(s * (fz + 0.02), hy + 0.04, -0.02, 0.04, hS * 0.45, hS * 0.8, hr));
      } else {
        B.box(0, top + 0.03, 0, hS + 0.04, 0.07, hS + 0.04, hr);
        B.box(0, hy + 0.02, -fz - 0.02, hS + 0.04, hS * 0.78, 0.05, hr);
        B.box(0, top - 0.03, fz + 0.012, hS + 0.02, 0.07, 0.03, hr);
        const sh = o.style === 'bob' ? hS * 0.85 : hS * 0.5;
        [-1, 1].forEach((s) => B.box(s * (fz + 0.02), top - sh / 2, -0.02, 0.04, sh, hS * 0.82, hr));
        if (o.style === 'pony') B.box(0, hy + 0.02, -fz - 0.1, 0.1, 0.22, 0.1, hr);
        if (o.style === 'bun') B.box(0, top + 0.08, -fz + 0.05, 0.14, 0.12, 0.14, hr);
        if (o.style === 'spiky') { B.box(-0.08, top + 0.09, 0, 0.08, 0.06, 0.08, hr); B.box(0.06, top + 0.1, -0.04, 0.08, 0.07, 0.08, hr); }
      }
      const A = new GB(); A.box(0, -aL * 0.35, 0, aW, aL * 0.7, aW, o.shirt); A.box(0, -aL * 0.85, 0, aW * 0.95, aL * 0.3, aW * 0.95, SKIN);
      const Lg = new GB(); const lc = o.skirt ? SKIN : o.pants;
      Lg.box(0, -legH * 0.45, 0, legW, legH * 0.9, legD, lc);
      Lg.box(0, -legH + 0.05, 0.02, legW + 0.02, 0.1, legD + 0.06, 0xffffff, 0);
      Lg.box(0, -legH + 0.09, -0.03, legW + 0.025, 0.03, legD, 0x7ab8ff, 0);
      return { body: B.geo(), arm: A.geo(), leg: Lg.geo(), d: { legH, legW, tH, tW, aW }, h: legH + tH + hS, kid: !!k };
    }

    function spawnPerson(type) {
      const c = PGEO[type] || (PGEO[type] = personGeos(PTYPES[type]));
      const g = new THREE.Group();
      g.add(new THREE.Mesh(c.body, MAT));
      const aL = new THREE.Mesh(c.arm, MAT), aR = new THREE.Mesh(c.arm, MAT);
      const lL = new THREE.Mesh(c.leg, MAT), lR = new THREE.Mesh(c.leg, MAT);
      const sy = c.d.legH + c.d.tH - 0.03, sx = c.d.tW / 2 + c.d.aW / 2;
      aL.position.set(sx, sy, 0); aR.position.set(-sx, sy, 0);
      lL.position.set(c.d.legW * 0.6, c.d.legH, 0); lR.position.set(-c.d.legW * 0.6, c.d.legH, 0);
      const sh = new THREE.Mesh(SHADOW_GEO, SHADOW_MAT);
      const ss = c.kid ? 0.6 : 0.75; sh.scale.set(ss, 1, ss); sh.position.y = 0.013;
      g.add(aL, aR, lL, lR, sh);
      group.add(g);
      const p = {
        g, type, aL, aR, lL, lR, h: c.h, legH: c.d.legH, seat: c.kid ? 0.34 : 0.47,
        anim: 'idle', base: 'idle', at: 0, dur: 0, ph: Math.random() * 6, walk: 0, yaw: 0, seed: Math.random() * 6,
        last: new THREE.Vector3(),
        faceTo(x, z, k, dt) { this.faceYaw(Math.atan2(x - g.position.x, z - g.position.z), k, dt); },
        faceYaw(a, k, dt) { this.yaw = angDamp(this.yaw, a, k, dt); g.rotation.y = this.yaw; },
        setYaw(a) { this.yaw = a; g.rotation.y = a; },
        play(a) { this.anim = a; this.at = 0; },
        update(dt) {
          const pos = g.position;
          const sp = Math.hypot(pos.x - this.last.x, pos.z - this.last.z) / Math.max(dt, 1e-4);
          this.last.copy(pos);
          this.walk = damp(this.walk, Math.min(1, sp / 1.1), 10, dt);
          this.ph += dt * (3 + sp * 3.2);
          this.at += dt;
          const sw = Math.sin(this.ph) * 0.7 * this.walk;
          lL.rotation.x = sw; lR.rotation.x = -sw; aL.rotation.set(-sw * 0.8, 0, 0); aR.rotation.set(sw * 0.8, 0, 0);
          let lift = 0, tilt = 0;
          const B = this.base;
          switch (this.anim) {
            case 'wave': aR.rotation.set(0, 0, -2.6 + Math.sin(this.at * 12) * 0.35); if (this.at > 1.6) this.anim = B; break;
            case 'bow': tilt = Math.sin(Math.min(1, this.at / 0.9) * Math.PI) * 0.35; if (this.at > 0.9) this.anim = B; break;
            case 'cheer':
              lift = Math.abs(Math.sin(this.at * 7 + this.seed)) * 0.25;
              aL.rotation.set(0, 0, 2.5 + Math.sin(this.at * 14) * 0.3);
              aR.rotation.set(0, 0, -2.5 - Math.sin(this.at * 14) * 0.3);
              if (this.dur && this.at > this.dur) { this.dur = 0; this.anim = B; }
              break;
            case 'throw': aR.rotation.set(-2.6 + Math.min(1, this.at / 0.35) * 2.2, 0, 0); if (this.at > 0.6) this.anim = B; break;
            case 'sit': case 'sitwave':
              lL.rotation.x = lR.rotation.x = -1.45; aL.rotation.set(-0.8, 0, 0); aR.rotation.set(-0.8, 0, 0);
              lift = -(this.legH - this.seat);
              if (this.anim === 'sitwave') { aR.rotation.set(0, 0, -2.6 + Math.sin(this.at * 12) * 0.35); if (this.at > 1.6) this.anim = 'sit'; }
              break;
          }
          pos.y = lift;
          g.rotation.x = tilt;
        },
        remove() {
          group.remove(g);
          const idx = PEOPLE.indexOf(this);
          if (idx >= 0) PEOPLE.splice(idx, 1);
        }
      };
      p.last.copy(g.position);
      PEOPLE.push(p);
      return p;
    }
    function placePerson(p, x, z, yaw, anim) {
      p.g.position.set(x, 0, z);
      p.last.copy(p.g.position);
      p.setYaw(yaw);
      p.base = anim || 'idle';
      p.play(p.base);
      return p;
    }

    /* ---------- 紙吹雪＆トゥイーン＆一時メッシュ ---------- */
    const CONF_N = 180;
    const CF = [];
    const ZERO_M = new THREE.Matrix4().makeScale(0, 0, 0);
    const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), ONE = new THREE.Vector3(1, 1, 1);
    const confM = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.075, 0.048), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), CONF_N);
    confM.frustumCulled = false;
    {
      const cols = [0xff7b9c, 0xffd166, 0x7bd389, 0x7ab8ff, 0xc39bff, 0xffffff, 0xff8a70];
      const cc = new THREE.Color();
      for (let i = 0; i < CONF_N; i++) {
        CF.push({ a: false, p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Vector3(), rv: new THREE.Vector3(), t: 0 });
        confM.setColorAt(i, cc.set(pick(cols)));
        confM.setMatrixAt(i, ZERO_M);
      }
      if (confM.instanceColor) confM.instanceColor.needsUpdate = true;
    }
    group.add(confM);
    let confDirty = false;
    function confetti(pos, n) {
      let c = 0;
      for (let i = 0; i < CF.length; i++) {
        if (c >= n) break;
        const f = CF[i];
        if (f.a) continue;
        f.a = true; f.t = 0;
        f.p.set(pos.x + rand(-0.3, 0.3), pos.y, pos.z + rand(-0.3, 0.3));
        f.v.set(rand(-2.2, 2.2), rand(2, 4.4), rand(-2.2, 2.2));
        f.r.set(rand(0, 6), rand(0, 6), rand(0, 6));
        f.rv.set(rand(-9, 9), rand(-9, 9), rand(-9, 9));
        c++;
      }
      confDirty = true;
    }
    function updConfetti(dt) {
      let any = false;
      for (let i = 0; i < CONF_N; i++) {
        const f = CF[i];
        if (!f.a) continue;
        any = true; f.t += dt;
        f.v.y -= 4.2 * dt;
        if (f.v.y < -1.1) f.v.y = -1.1;
        f.v.x *= 1 - 1.4 * dt; f.v.z *= 1 - 1.4 * dt;
        f.p.addScaledVector(f.v, dt);
        f.r.addScaledVector(f.rv, dt);
        if (f.p.y < 0.02) { f.p.y = 0.02; f.v.set(0, 0, 0); f.rv.set(0, 0, 0); }
        if (f.t > 3.0) { f.a = false; confM.setMatrixAt(i, ZERO_M); continue; }
        _q.setFromEuler(_e.set(f.r.x, f.r.y, f.r.z));
        _m.compose(f.p, _q, ONE);
        confM.setMatrixAt(i, _m);
      }
      if (any || confDirty) { confM.instanceMatrix.needsUpdate = true; confDirty = any; }
    }
    function clearConfetti() {
      for (let i = 0; i < CONF_N; i++) { CF[i].a = false; confM.setMatrixAt(i, ZERO_M); }
      confM.instanceMatrix.needsUpdate = true;
    }

    const TW = [];
    const TEMP = [];
    function tween(d, f, cbFn) { const o = { t: 0, d, f, cb: cbFn }; TW.push(o); return o; }
    function after(d, cbFn) { return tween(d, null, cbFn); }
    function updTween(dt) {
      for (let i = TW.length - 1; i >= 0; i--) {
        const o = TW[i];
        if (!o) continue;
        o.t += dt;
        const k = Math.min(1, o.t / o.d);
        if (o.f) o.f(easeOut(k), k);
        if (k >= 1) {
          const j = TW.indexOf(o);
          if (j >= 0) TW.splice(j, 1);
          if (o.cb) o.cb();
        }
      }
    }
    function temp(o) { group.add(o); TEMP.push(o); return o; }
    function untemp(o) { group.remove(o); const i = TEMP.indexOf(o); if (i >= 0) TEMP.splice(i, 1); }
    function sparkAt(pos) {
      const s = temp(new THREE.Sprite(SPARK_MAT));
      s.position.copy(pos);
      s.scale.setScalar(0.2);
      tween(0.45, (k) => { s.scale.setScalar(0.2 + k * 0.7); s.material.rotation = k * 2; }, () => untemp(s));
    }

    /* ---------- 校内DOMオーバーレイ要素 ---------- */
    const $ = (id) => document.getElementById(id);
    const schoolLayer = $('schoolLayer');
    const schoolTopBar = $('schoolTopBar');
    const schoolAdventureHud = $('schoolAdventureHud');
    const schoolHandDock = $('schoolHandDock');
    const schoolBigText = $('schoolBigText');
    const schoolFlash = $('schoolFlash');
    const schoolToast = $('schoolToast');
    const schoolBroadcast = $('schoolBroadcast');
    const schoolCourseModal = $('schoolCourseModal');
    const schoolAnswerModal = $('schoolAnswerModal');
    const schoolFullModal = $('schoolFullModal');
    const schoolDialog = $('schoolDialog');
    const schoolCertModal = $('schoolCertModal');

    let toastTimer = 0, bigTimer = 0, broadcastTimer = 0;
    const BUBBLES = [];
    const _proj = new THREE.Vector3();

    function bubble(person, text, dur) {
      if (!schoolLayer) return;
      const el = document.createElement('div');
      el.className = 'sch-bubble';
      el.textContent = text;
      schoolLayer.appendChild(el);
      BUBBLES.push({ el, p: person, t: dur || 2.0, y: person.h + 0.34 });
      if (BUBBLES.length > 4) { const o = BUBBLES.shift(); o.el.remove(); }
    }
    function updBubbles(dt, camera) {
      const w = window.innerWidth, h = window.innerHeight;
      for (let i = BUBBLES.length - 1; i >= 0; i--) {
        const b = BUBBLES[i];
        b.t -= dt;
        if (b.t <= 0 || !b.p.g.parent) { b.el.remove(); BUBBLES.splice(i, 1); continue; }
        _proj.copy(b.p.g.position);
        _proj.y += b.y;
        _proj.project(camera);
        if (_proj.z > 1 || _proj.z < -1) { b.el.style.display = 'none'; continue; }
        b.el.style.display = '';
        b.el.style.transform = 'translate(' + ((_proj.x * 0.5 + 0.5) * w).toFixed(1) + 'px,' + ((-_proj.y * 0.5 + 0.5) * h).toFixed(1) + 'px) translate(-50%,-100%)';
      }
    }
    function clearBubbles() { BUBBLES.forEach((b) => b.el.remove()); BUBBLES.length = 0; }

    function showSchoolToast(text, dur) {
      if (!schoolToast) return;
      schoolToast.textContent = text;
      schoolToast.classList.remove('hidden');
      toastTimer = dur || 3.4;
    }
    function showBig(text, cls, dur) {
      if (!schoolBigText) return;
      schoolBigText.className = 'sch-big on' + (cls ? ' ' + cls : '');
      schoolBigText.textContent = text;
      bigTimer = dur || 1.6;
    }
    function showBroadcast(html, dur) {
      if (!schoolBroadcast) return;
      schoolBroadcast.innerHTML = html;
      schoolBroadcast.classList.remove('hidden');
      broadcastTimer = dur || 5.2;
    }
    function flashScreen(color) {
      if (!schoolFlash) return;
      schoolFlash.style.background = color === 'rainbow'
        ? 'linear-gradient(135deg,#ff7b9c,#ffd166,#7bd389,#7ab8ff,#c39bff)'
        : color;
      schoolFlash.classList.add('on');
      setTimeout(() => schoolFlash.classList.remove('on'), 110);
    }

    /* ---------- 先生ヒントダイアログ ---------- */
    const DLG = { q: [], on: false, cb: null, lockUntil: 0 };
    function openDialog(lines, onDone) {
      DLG.q = lines.slice();
      DLG.cb = onDone || null;
      DLG.on = true;
      if (schoolDialog) schoolDialog.classList.remove('hidden');
      nextDialogLine();
    }
    function nextDialogLine() {
      const l = DLG.q.shift();
      if (!l) {
        const done = DLG.cb;
        closeDialog();
        if (done) done();
        return;
      }
      if ($('schDlgName')) $('schDlgName').textContent = l.who || '';
      if ($('schDlgText')) $('schDlgText').textContent = l.text || '';
      speak(l.say || l.text, { pitch: l.pitch || 1.12 });
      DLG.lockUntil = performance.now() + 300;
    }
    function closeDialog() {
      DLG.on = false; DLG.q = []; DLG.cb = null;
      if (schoolDialog) schoolDialog.classList.add('hidden');
    }
    if (schoolDialog) {
      schoolDialog.addEventListener('pointerdown', (e) => {
        e.preventDefault(); e.stopPropagation();
        if (!DLG.on || performance.now() < DLG.lockUntil) return;
        SFX.tick();
        nextDialogLine();
      });
    }

    /* ---------- 3Dさんすう大ぼうけん 状態管理 ---------- */
    let R = null; // null = フリー探検モード, object = 3Dさんすう大ぼうけん中
    let activePlayerRef = null;
    let navRoomIdx = 1; // コンパス初期ターゲット: 2ねん1くみ
    const freeCoinCd = {}; // フリー探検時の各ギミックからのコインクールダウン
    const FLOOR_CARDS = [];
    const LUCKY = [];
    let luckyTimer = 0, luckySpawnCd = 0, warnFullCd = 0;

    function awardFreeCoin(key, amount, label) {
      const now = performance.now();
      if (freeCoinCd[key] && now - freeCoinCd[key] < 12000) return;
      freeCoinCd[key] = now;
      if (cb.onEarnCoins) cb.onEarnCoins(amount || 1);
      if (typeof KenAudio !== 'undefined') KenAudio.playCoin();
      showSchoolToast('🪙 ' + (label || 'コイン') + ' +' + (amount || 1) + ' ほしコイン！', 2.4);
    }

    const cardHTML = (d) => d === 'W'
      ? '<div class="sch-card w">？</div>'
      : '<div class="sch-card cd' + d + '">' + d + '</div>';

    const handSlots = schoolHandDock ? Array.from(schoolHandDock.querySelectorAll('.sch-slot')) : [];
    const btnDropCard = $('schBtnDrop');

    function renderHand(popIdx) {
      if (!schoolHandDock) return;
      handSlots.forEach((el, idx) => {
        const d = R ? R.inv[idx] : undefined;
        const has = d !== undefined;
        el.classList.toggle('filled', has);
        el.classList.toggle('sel', !!R && R.sel === idx && has);
        el.innerHTML = has ? cardHTML(d) : '';
        if (has && idx === popIdx) {
          el.classList.remove('pop');
          void el.offsetWidth;
          el.classList.add('pop');
        }
      });
      if (btnDropCard) {
        if (R && R.sel !== null && R.inv[R.sel] !== undefined) {
          const sl = handSlots[R.sel];
          btnDropCard.style.left = (sl.offsetLeft + sl.offsetWidth / 2) + 'px';
          btnDropCard.classList.remove('hidden');
        } else {
          btnDropCard.classList.add('hidden');
        }
      }
    }

    function dropFloorCard(d) {
      const px = activePlayerRef ? activePlayerRef.basePos.x : 0;
      const pz = activePlayerRef ? activePlayerRef.basePos.z : -5;
      const fx = activePlayerRef ? activePlayerRef.facing.x : 0;
      const fz = activePlayerRef ? activePlayerRef.facing.z : -1;
      let x = px + fx * 1.35, z = pz + fz * 1.35;
      if (!inWalk(x, z)) { x = px + fx * 0.65; z = pz + fz * 0.65; }
      if (!inWalk(x, z)) { x = px; z = pz; }
      const g = new THREE.Group();
      const sp = cardSprite(d, 1.05); sp.position.y = 0.42; g.add(sp);
      const ring = new THREE.Mesh(SHADOW_GEO, RING_MAT); ring.scale.setScalar(0.75); ring.position.y = 0.015; g.add(ring);
      g.position.set(x, 0, z);
      group.add(g);
      FLOOR_CARDS.push({ d, x, z, g, sp, t: 0, armed: false });
      if (FLOOR_CARDS.length > 14) { const old = FLOOR_CARDS.shift(); group.remove(old.g); }
      SFX.drop();
    }
    function clearFloorCards() {
      FLOOR_CARDS.forEach((o) => group.remove(o.g));
      FLOOR_CARDS.length = 0;
    }

    function warnFull() {
      if (warnFullCd > 0) return;
      warnFullCd = 3.0;
      SFX.full();
      showSchoolToast('てが いっぱい！ 下のカードを タップして「すてる」できるよ！', 3.4);
    }

    function openFullSwap(d, pos) {
      if (!R || !schoolFullModal) return;
      R.pending = { d, pos };
      SFX.full();
      const box = $('schFullHand');
      if (box) {
        box.innerHTML = R.inv.map((x, i) => '<button class="sch-hc" data-i="' + i + '">' + cardHTML(x) + '</button>').join('')
          + '<button class="sch-hc" data-i="' + INV_MAX + '">' + cardHTML(d) + '<span class="sch-nw">あたらしい</span></button>';
      }
      schoolFullModal.classList.remove('hidden');
      speak('てが いっぱい！ どの カードを すてる？', { pitch: 1.25 });
    }

    function giveDigit(d, pos, freeLabel) {
      if (pos) sparkAt(pos);
      // フリー探検中はカード手持ちではなくコイン＆ポップ演出！
      if (!R || R.phase === 'end') {
        SFX.digit(d);
        if (d === 'W') {
          showBig('🌈 にじいろ！ +3コイン！', 'kr', 1.6);
          flashScreen('rainbow');
          awardFreeCoin('wild-' + (freeLabel || 'g'), 3, 'にじいろボーナス');
        } else {
          showSchoolToast('✨ 「' + d + '」を みつけた！（3Dさんすう大ぼうけんで 使えるよ！）', 2.4);
          awardFreeCoin(freeLabel || ('d' + d), 1, freeLabel || '校内ギミック');
        }
        return;
      }

      if (R.inv.length >= INV_MAX) {
        openFullSwap(d, pos);
        return;
      }
      R.inv.push(d);
      R.sel = null;
      const idx = R.inv.length - 1;
      SFX.digit(d);
      renderHand(idx);
      if (d === 'W') {
        showBig('🌈 にじいろカード！', 'kr', 1.7);
        speak('にじいろカード！ どの すうじにも なれるよ！', { pitch: 1.3 });
        flashScreen('rainbow');
      } else {
        showSchoolToast('🃏 「' + d + '」ゲット！' + (R.q && R.inv.length >= R.q.digits.length ? ' そろったら「かいとうせき」へ！' : ''), 2.6);
      }
      if (R.phase === 'answer') renderAnswerModal();
    }

    function discardCard(i) {
      if (!R || R.inv[i] === undefined) return;
      const d = R.inv.splice(i, 1)[0];
      R.sel = null;
      dropFloorCard(d);
      SFX.whoosh();
      renderHand();
      showSchoolToast(d === 'W' ? 'にじいろカードを ゆかに おいたよ' : '「' + d + '」を ゆかに おいたよ（また ひろえる！）', 2.4);
    }

    function missingDigits() {
      if (!R || !R.q) return [];
      const have = {}, need = [];
      let wild = 0;
      R.inv.forEach((d) => { if (d === 'W') wild++; else have[d] = (have[d] || 0) + 1; });
      R.q.digits.forEach((d) => { if (have[d]) have[d]--; else need.push(d); });
      return need.slice(wild);
    }

    // 手持ちカードタップ＆すてるイベント
    handSlots.forEach((el, idx) => {
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault(); e.stopPropagation();
        if (!R || R.phase !== 'play' || isModalOpen()) return;
        if (R.inv[idx] === undefined) return;
        SFX.tick();
        R.sel = R.sel === idx ? null : idx;
        renderHand();
      });
    });
    if (btnDropCard) {
      btnDropCard.addEventListener('pointerdown', (e) => {
        e.preventDefault(); e.stopPropagation();
        if (!R || R.sel === null) return;
        discardCard(R.sel);
      });
    }
    if ($('schFullHand')) {
      $('schFullHand').addEventListener('click', (e) => {
        const c = e.target.closest('.sch-hc');
        if (!c || !R || !R.pending) return;
        const i = Number(c.dataset.i);
        const { d, pos } = R.pending;
        R.pending = null;
        if (schoolFullModal) schoolFullModal.classList.add('hidden');
        if (i === INV_MAX) {
          dropFloorCard(d);
          showSchoolToast('あたらしいカードを ゆかに おいたよ', 2.0);
        } else {
          const old = R.inv[i];
          R.inv[i] = d;
          dropFloorCard(old);
          SFX.digit(d);
          if (pos) sparkAt(pos);
          showSchoolToast('「' + (old === 'W' ? 'にじいろ' : old) + '」と こうかんしたよ！', 2.2);
          renderHand(i);
        }
      });
    }

    /* ---------- かいとうせき モーダル＆判定演出 ---------- */
    const ANS = { sl: [] };
    function openAnswerModal() {
      if (!R || R.phase !== 'play' || !R.q) return;
      R.phase = 'answer';
      R.sel = null;
      renderHand();
      ANS.sl = Array(R.q.digits.length).fill(null);
      SFX.good();
      if (HOST) { HOST.play('wave'); bubble(HOST, 'さあ、こたえを どうぞ！', 2.0); }
      renderAnswerModal();
      if (schoolAnswerModal) schoolAnswerModal.classList.remove('hidden');
      speak('カードを ならべて、こたえよう！', { pitch: 1.2 });
    }
    function renderAnswerModal() {
      if (!R || !R.q) return;
      const q = R.q, n = q.digits.length, nx = ANS.sl.indexOf(null);
      if ($('schAnsNo')) $('schAnsNo').textContent = R.qi === R.qs.length - 1 ? 'さいごの もんだい！' : 'だい' + (R.qi + 1) + 'もん';
      if ($('schAnsExp')) $('schAnsExp').innerHTML = exprHTML(q.ex) + ' = ？';
      if ($('schAnsSlots')) {
        $('schAnsSlots').innerHTML = ANS.sl.map((v, i) =>
          '<div class="sch-as"><button class="sch-sl' + (i === nx ? ' nx' : '') + '" data-s="' + i + '">' + (v === null ? '' : cardHTML(R.inv[v])) + '</button><small>' + PLACE[4 - n + i] + 'の くらい</small></div>'
        ).join('');
      }
      if ($('schAnsHand')) {
        $('schAnsHand').innerHTML = R.inv.length
          ? R.inv.map((d, i) => '<button class="sch-hc' + (ANS.sl.includes(i) ? ' used' : '') + '" data-i="' + i + '">' + cardHTML(d) + '</button>').join('')
          : '<p class="sch-empty">まだ カードを もって いないよ</p>';
      }
      const filled = nx < 0;
      const short = R.inv.length < n;
      if ($('schBtnSubmit')) $('schBtnSubmit').disabled = !filled;
      if ($('schAnsMsg')) {
        $('schAnsMsg').textContent = short
          ? 'カードが ' + n + 'まい いるよ（いま ' + R.inv.length + 'まい）'
          : filled ? 'これで いい？「こたえる！」を おそう！' : 'カードを タップして ひだりから ならべよう';
      }
    }
    function closeAnswerModal() {
      if (!R || R.phase !== 'answer') return;
      if (schoolAnswerModal) schoolAnswerModal.classList.add('hidden');
      R.phase = 'play';
    }
    function submitAnswer() {
      if (!R || R.phase !== 'answer' || ANS.sl.includes(null)) return;
      const q = R.q;
      const used = ANS.sl.slice();
      const cards = used.map((i) => R.inv[i]);
      const ok = cards.every((c, k) => c === 'W' || c === q.digits[k]);
      R.phase = 'judge';
      if (schoolAnswerModal) schoolAnswerModal.classList.add('hidden');
      if (podBtn) tween(0.3, (k, raw) => { podBtn.position.y = 1.1 - Math.sin(raw * Math.PI) * 0.045; });
      SFX.drum();
      const shown = cards.map((c) => c === 'W' ? '？' : c).join('');
      showBig('「' + shown + '」！', 'gold', 1.2);
      if (!cards.includes('W')) speak(String(Number(shown)) + '！', { pitch: 1.25 });
      tween(1.15, (k, raw) => { podLampMat.color.set(Math.floor(raw * 14) % 2 ? 0xffd23f : 0x7a3030); });
      after(1.25, () => {
        if (!R) return;
        if (ok) onCorrect(used);
        else onWrong();
      });
    }
    function onCorrect(used) {
      const q = R.q, i = R.qi, total = R.qs.length;
      used.slice().sort((a, b) => b - a).forEach((k) => R.inv.splice(k, 1));
      R.sel = null;
      renderHand();
      if (R.qMiss === 0) { R.streak++; R.firstTry++; R.maxStreak = Math.max(R.maxStreak, R.streak); }
      else R.streak = 0;
      SFX.pinpon();
      flashScreen('#fff3b0');
      podLampMat.color.set(0xff3b30);
      glowMat.color.set(0xfff2c0); glowMat.opacity = 1;
      tween(1.4, (k) => { glowMat.opacity = 1 - k; glow.scale.setScalar(1 + k * 2.4); });
      raysMat.color.set(0xfff2c0); R.raysOn = 2.2; R.rainbow = false;
      confetti(new THREE.Vector3(POD.x, 1.7, POD.z + 0.4), 110);
      if (HOST) { HOST.dur = 2; HOST.play('cheer'); }
      STAFF_PEOPLE().forEach((p, k) => after(k * 0.12, () => p.play('sitwave')));
      drawMonitor(q, i + 1, total, 'ok');
      if (cb.onEarnCoins) cb.onEarnCoins(2 + (R.streak >= 2 ? 1 : 0));
      after(0.8, () => {
        if (!R) return;
        SFX.good();
        showBig('⭕ せいかい！\n' + exprTxt(q.ex) + ' = ' + q.ans, 'red', 2.3);
        speak('せいかい！ ' + exprSay(q.ex) + 'は、' + q.ans + '！', { pitch: 1.3 });
      });
      if (i < total - 1) {
        after(3.1, () => {
          if (!R) return;
          podLampMat.color.set(0x7a3030);
          if (HOST) bubble(HOST, pick(['すごい！ その ちょうし！', 'おみごと！', 'さすが けんちゃん！']), 2.2);
          announceQuestion(i + 1);
        });
      } else {
        after(2.8, onAdventureClear);
      }
    }
    function onWrong() {
      R.misses++; R.qMiss++; R.streak = 0;
      SFX.buzz();
      if (HOST) HOST.play('bow');
      podLampMat.color.set(0x3a7bd5);
      showBig('❌ おしい… もういちど！', 'blue', 1.6);
      speak('ざんねん！ もういちど かんがえてみよう', { pitch: 1.15 });
      after(1.8, () => {
        if (!R) return;
        podLampMat.color.set(0x7a3030);
        const tip = R.qMiss >= 2
          ? (R.hintQ !== R.qi ? '💡 こまったら こうちょうしつで こたえの すうじを 1つ もらえるよ！' : '💡 2ねん1くみの せんせいに とき方を きいてみよう！')
          : 'けいさんと カードの ならべかたを たしかめてね！';
        if (HOST) bubble(HOST, 'おしい！ もういちど！', 2.0);
        showSchoolToast(tip, 4.4);
        R.phase = 'play';
      });
    }
    function onAdventureClear() {
      if (!R) return;
      R.phase = 'end';
      const total = R.qs.length;
      const elapsedSec = R.t;
      const bonusCoins = R.course === 'full10' ? 30 : 15;
      const score = total * 100 + Math.max(0, Math.round(200 - elapsedSec * 0.4)) + R.firstTry * 25 - R.misses * 15;
      const finalScore = Math.max(total * 50, score);
      SFX.fanfare();
      flashScreen('rainbow');
      R.raysOn = 6.5; R.rainbow = true;
      showBig('🎉 ' + total + 'もん ぜんぶ せいかい！！', 'kr', 3.4);
      speak('すごい！ ' + total + 'もん ぜんぶ せいかい！ けんちゃん、おめでとう！', { pitch: 1.35 });
      for (let k = 0; k < 4; k++) {
        after(k * 0.55, () => {
          if (R) confetti(new THREE.Vector3(POD.x + rand(-1.2, 1.2), 2.3, POD.z + rand(0.3, 2.2)), 110);
        });
      }
      if (HOST) { HOST.dur = 5.5; HOST.play('cheer'); }
      STAFF_PEOPLE().forEach((p) => { p.dur = 5; p.play('cheer'); });
      // 昼・夕方はともだちが駆けつけてお祝い！夜は先生たちがお祝い！
      if (currentTimeMode === 'night') {
        if (HOST) bubble(HOST, '🌙 よるの がっこうで ぜんもんせいかい！ すごーい！', 3.4);
        STAFF_PEOPLE().forEach((p, idx) => {
          if (idx < 3) after(0.4 + idx * 0.35, () => bubble(p, ['よるのおべんきょう おみごと！', 'さんすう はかせだ！', 'おめでとう！'][idx], 2.6));
        });
      } else {
        const spots = [[-1.4, -157.9], [-1.5, -156.5], [-1, -155.2], [1.6, -157.9], [1.65, -155.7], [0.2, -154.6]];
        const kids = shuffle(KIDS);
        after(0.35, () => {
          spots.forEach((s, k) => {
            if (!R) return;
            const p = placePerson(spawnPerson(kids[k]), ENDX, ZEND - 0.8, 0);
            R.extra.push(p);
            after(k * 0.14, () => tween(0.45, (kk) => { p.g.position.set(ENDX, 0, lerp(ZEND - 0.8, ZEND + 0.7, kk)); }, () =>
              tween(0.55, (kk) => { p.g.position.set(lerp(ENDX, s[0], kk), 0, lerp(ZEND + 0.7, s[1], kk)); }, () => {
                p.dur = 5.5; p.play('cheer');
                if (k < 4) bubble(p, ['けんちゃん すごーい！', 'さんすう はかせだ！', 'おめでとう！', 'やったー！'][k], 2.4);
              })
            ));
          });
        });
      }
      after(0.9, () => SFX.cheer());

      if (cb.onAdventureFinish) {
        cb.onAdventureFinish({ score: finalScore, cleared: true, bonusCoins, course: R.course });
      }
      after(3.6, () => {
        if (!R) return;
        const title = R.misses === 0 ? '👑 さんすう はかせ' : (R.misses <= 2 ? '🌟 さんすう めいじん' : '✨ がんばりやさん');
        if ($('schCertTitle')) $('schCertTitle').textContent = title;
        if ($('schCertCourse')) $('schCertCourse').textContent = (R.course === 'full10' ? '🔥 ほんばん 10もんコース' : (R.course === 'easy3' ? '🌟 かんたん 3もんコース' : '⚡ サクッと 3もんコース')) + ' クリア！';
        if ($('schCertStats')) {
          $('schCertStats').innerHTML =
            '<span>⏱ ' + fmtT1(elapsedSec) + '</span>' +
            '<span>❌ まちがい ' + R.misses + 'かい</span>' +
            '<span>🎯 いっぱつ ' + R.firstTry + 'もん</span>' +
            '<span>🏆 ' + finalScore + 'てん</span>';
        }
        if ($('schCertReward')) $('schCertReward').textContent = '⭐ スター ＆ 🪙 +' + bonusCoins + ' ほしコイン ゲット！';
        if (schoolCertModal) schoolCertModal.classList.remove('hidden');
      });
    }

    if ($('schAnsHand')) {
      $('schAnsHand').addEventListener('click', (e) => {
        const c = e.target.closest('.sch-hc');
        if (!c || !R || R.phase !== 'answer') return;
        const i = Number(c.dataset.i);
        const nx = ANS.sl.indexOf(null);
        if (ANS.sl.includes(i) || nx < 0) return;
        ANS.sl[nx] = i;
        SFX.digit(R.inv[i]);
        renderAnswerModal();
      });
    }
    if ($('schAnsSlots')) {
      $('schAnsSlots').addEventListener('click', (e) => {
        const s = e.target.closest('.sch-sl');
        if (!s || !R || R.phase !== 'answer') return;
        const k = Number(s.dataset.s);
        if (ANS.sl[k] === null) return;
        ANS.sl[k] = null;
        SFX.tick();
        renderAnswerModal();
      });
    }
    if ($('schBtnSubmit')) $('schBtnSubmit').addEventListener('click', submitAnswer);
    if ($('schBtnAnsBack')) $('schBtnAnsBack').addEventListener('click', () => { SFX.tick(); closeAnswerModal(); });

    /* ---------- 校内全ギミック構築（WORLD + GIMS） ---------- */
    const GIMS = [];
    const WORLD = [];
    let HOST = null;
    const STAFF_PEOPLE = () => PEOPLE.filter((p) => ['tA', 'tB', 'tC', 'tD'].includes(p.type));

    const BALL_GEO = new THREE.IcosahedronGeometry(0.22, 1);
    const BALL_MATS = [0xe2483d, 0x4f8fe8, 0xffc93c, 0x43a047].map((col) => new THREE.MeshLambertMaterial({ color: col }));
    const PLANE_GEO = (() => {
      const g = new GB();
      g.box(0, 0, 0, 0.05, 0.04, 0.36, 0xffffff, 0);
      g.box(-0.1, 0.01, -0.03, 0.16, 0.012, 0.24, 0xf4f4f4, 0);
      g.box(0.1, 0.01, -0.03, 0.16, 0.012, 0.24, 0xf4f4f4, 0);
      g.box(-0.17, 0.015, -0.08, 0.04, 0.012, 0.12, 0xffffff, 0);
      g.box(0.17, 0.015, -0.08, 0.04, 0.012, 0.12, 0xffffff, 0);
      return g.geo();
    })();
    const BELL_GEO = (() => {
      const g = new GB(), rl = H - BELL_BOTTOM - 0.4;
      g.box(0, -rl / 2, 0, 0.03, rl, 0.03, 0xc0392b, 0);
      const y0 = -rl;
      g.box(0, y0 - 0.03, 0, 0.08, 0.06, 0.08, 0xd9a520);
      g.box(0, y0 - 0.11, 0, 0.16, 0.1, 0.16, 0xf2c14e);
      g.box(0, y0 - 0.21, 0, 0.22, 0.1, 0.22, 0xf2c14e);
      g.box(0, y0 - 0.29, 0, 0.28, 0.07, 0.28, 0xe0ae30);
      g.box(0, y0 - 0.24, 0.112, 0.03, 0.06, 0.01, 0x6a4a10, 0);
      return g.geo();
    })();
    const PIN_GEO = (() => {
      const g = new GB();
      g.box(0, 0.15, 0, 0.11, 0.24, 0.11, 0xffffff);
      g.box(0, 0.29, 0, 0.075, 0.06, 0.075, 0xffffff);
      g.box(0, 0.35, 0, 0.1, 0.08, 0.1, 0xffffff);
      g.box(0, 0.265, 0, 0.082, 0.03, 0.082, 0xe2483d, 0);
      return g.geo();
    })();
    const CAT_GEO = (() => {
      const g = new GB(), c = 0xf2a541, w = 0xfff3e0, s = 0xd9822b;
      g.box(0, 0.2, 0, 0.2, 0.17, 0.42, c); g.box(0, 0.13, 0.02, 0.16, 0.05, 0.3, w, 0);
      [[-0.07, 0.15], [0.07, 0.15], [-0.07, -0.13], [0.07, -0.13]].forEach(([x, z]) => g.box(x, 0.06, z, 0.06, 0.12, 0.06, c));
      g.box(0, 0.32, 0.24, 0.2, 0.17, 0.17, c);
      g.box(-0.06, 0.44, 0.25, 0.05, 0.07, 0.05, c); g.box(0.06, 0.44, 0.25, 0.05, 0.07, 0.05, c);
      g.box(-0.06, 0.44, 0.27, 0.03, 0.04, 0.01, 0xff8fab, 0); g.box(0.06, 0.44, 0.27, 0.03, 0.04, 0.01, 0xff8fab, 0);
      g.box(-0.05, 0.34, 0.33, 0.03, 0.04, 0.01, 0x222222, 0); g.box(0.05, 0.34, 0.33, 0.03, 0.04, 0.01, 0x222222, 0);
      g.box(0, 0.3, 0.335, 0.03, 0.02, 0.01, 0xff8fab, 0); g.box(0, 0.27, 0.335, 0.08, 0.03, 0.01, w, 0);
      g.box(0, 0.29, -0.05, 0.21, 0.02, 0.05, s, 0); g.box(0, 0.29, -0.16, 0.21, 0.02, 0.05, s, 0);
      return g.geo();
    })();
    const TAIL_GEO = (() => {
      const g = new GB();
      g.box(0, 0.12, 0, 0.05, 0.24, 0.05, 0xf2a541);
      g.box(0, 0.2, 0, 0.055, 0.05, 0.055, 0xd9822b, 0);
      return g.geo();
    })();

    function touchable(px, py, pz, x, y, z, r) {
      const dx = px - x, dz = pz - z;
      if (dx * dx + dz * dz > r * r) return false;
      return y >= py - 0.25 && y <= py + 1.55;
    }

    // 玄関＆せんせいのしょうこうぐち 出口スポット
    GIMS.push({
      id: 'school-exit-main', type: 'exit-school', area: 'c', x: 0, z: 0.75, r: 2.0,
      buttonText: '🚪 けんと星（そと）へ でる', theme: 'school', ok: () => true, act() {}
    });
    GIMS.push({
      id: 'school-exit-side', type: 'exit-school', area: 'side', x: -11.0, z: SP.zc, r: 2.1,
      buttonText: '🚪 しょうこうぐちから そとへ でる', theme: 'school', ok: () => true, act() {}
    });

    // 1. ろうかの すうじブロック
    (function setupCubes() {
      const PERM = [3, 7, 1, 9, 0, 5, 2, 8, 4, 6];
      const L = [];
      let idx = 0;
      for (let z = -12.5; z > -151; z -= 7.3) {
        const d = PERM[idx % 10], hi = idx % 3 === 2;
        const x = [-1.1, 0.25, 1.1, -0.45, 0.7][idx % 5];
        const y = hi ? 2.1 : 1.25;
        const sp = new THREE.Sprite(BLOCK_MAT[d]);
        sp.scale.set(0.42, 0.42, 1); sp.position.set(x, y, z); group.add(sp);
        const sh = new THREE.Mesh(SHADOW_GEO, SHADOW_MAT);
        sh.scale.setScalar(0.45); sh.position.set(x, 0.012, z); group.add(sh);
        L.push({ d, x, z, y, sp, sh, a: true, t: 0, g: 1, ph: idx });
        idx++;
      }
      WORLD.push({
        reset() { L.forEach((c) => { c.a = true; c.t = 0; c.g = 1; c.sp.visible = c.sh.visible = true; c.sp.scale.set(0.42, 0.42, 1); }); },
        update(dt, T, px, py, pz) {
          for (let i = 0; i < L.length; i++) {
            const c = L[i];
            if (!c.a) { c.t -= dt; if (c.t <= 0) { c.a = true; c.sp.visible = c.sh.visible = true; c.g = 0; } continue; }
            if (c.g < 1) { c.g = Math.min(1, c.g + dt * 3); c.sp.scale.set(0.42 * c.g, 0.42 * c.g, 1); }
            c.sp.position.y = c.y + Math.sin(T * 2 + c.ph) * 0.06;
            if (Math.abs(pz - c.z) < 1.2 && touchable(px, py, pz, c.x, c.sp.position.y, c.z, 0.58)) {
              if (R && R.inv.length >= INV_MAX) { warnFull(); continue; }
              c.a = false; c.t = 9; c.sp.visible = c.sh.visible = false;
              SFX.pop(); confetti(c.sp.position, 10);
              giveDigit(c.d, c.sp.position.clone(), 'ろうかブロック');
            }
          }
        }
      });
    })();

    // 児童（ともだち）NPCの管理リスト（🌙よる は下校して先生だけ残る！）
    const NIGHT_HIDDEN_KIDS = [];
    let ni1TeacherRef = null;
    let k7NightBlock = null;
    let k7NightBlockState = { d: 7, a: true, t: 0 };

    function syncNightPopulation() {
      const isNight = currentTimeMode === 'night';
      for (let i = 0; i < NIGHT_HIDDEN_KIDS.length; i++) {
        const entry = NIGHT_HIDDEN_KIDS[i];
        entry.p.g.visible = !isNight;
        if (entry.card) {
          entry.card.visible = !isNight && (!entry.o || entry.o.cd <= 0);
        }
      }
      if (k7NightBlock) {
        k7NightBlock.visible = isNight && k7NightBlockState.a;
      }
    }

    function setTimeMode(modeKey) {
      const key = SCHOOL_TIME_PRESETS[modeKey] ? modeKey : 'day';
      const prev = currentTimeMode;
      currentTimeMode = key;
      const pr = SCHOOL_TIME_PRESETS[key];
      drawWindowSkyCanvas(key);
      hemi.color.setHex(pr.hemiSky);
      hemi.groundColor.setHex(pr.hemiGround);
      hemi.intensity = pr.hemiInt;
      sun.color.setHex(pr.sunCol);
      sun.intensity = pr.sunInt;
      fill.color.setHex(pr.fillCol);
      fill.intensity = pr.fillInt;
      lgMat.color.setHex(pr.lgCol);
      playerNightLight.intensity = pr.playerLamp;
      ni1NightLight.intensity = pr.roomLamp;
      kochoNightLight.intensity = pr.roomLamp;
      jimuNightLight.intensity = pr.roomLamp * 0.9;
      staffNightLight.intensity = pr.roomLamp * 1.15;
      syncNightPopulation();
      if (group.visible && prev !== key && key === 'night') {
        showSchoolToast('🌙 よるの がっこう！ ともだちは かえって せんせいたちだけ のこっているよ！', 4.2);
      } else if (group.visible && prev !== key && key === 'evening') {
        showSchoolToast('🌇 ゆうがたの がっこう！ ゆうやけが まどから さしこんでいるよ！', 3.4);
      }
      return pr;
    }

    // 2. 2ねん1くみ（黒板：既存スピードさんすう / 先生：ヒント＆3D大ぼうけん / ともだち6人）
    (function setupNi1() {
      const ds = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
      const kids = [];
      [1, 3, 4, 6, 9, 11].forEach((di, k) => {
        const d = NI1_DESKS[di];
        const p = placePerson(spawnPerson(KIDS[k]), d.x, d.z - 0.42, 0, 'sit');
        const card = cardSprite(ds[k], 1.15);
        card.position.set(d.x, 1.45, d.z - 0.42); group.add(card);
        const o = { p, card, d: ds[k], cd: 0, ph: k };
        kids.push(o);
        NIGHT_HIDDEN_KIDS.push({ p, card, o });
        GIMS.push({
          id: 'ni1-kid-' + k, type: 'school-action', area: 'ni1', x: d.x, z: d.z - 0.42, r: 1.85,
          buttonText: '👋 ともだちに あいさつ！', theme: 'school', ok: () => currentTimeMode !== 'night' && o.cd <= 0,
          act() {
            const dd = o.d;
            o.cd = 3.2; card.visible = false; p.play('sitwave'); SFX.greet();
            const l = currentTimeMode === 'evening'
              ? pick(['もうすぐ げこうだね！ ', 'ゆうがただ〜！ '])
              : (R ? pick(['はい、', 'どうぞ！ ', 'あげる！ ']) : pick(['けんちゃん、あそぼう！ ', 'はい「', 'みてみて！ ']));
            bubble(p, l + (l.endsWith('「') ? dd + '」！' : '「' + dd + '」！'), 1.8);
            speak((R ? 'どうぞ、' : 'けんちゃん、') + dd, { pitch: 1.4 });
            giveDigit(dd, card.position.clone(), '2-1のともだち');
          }
        });
      });

      // 2ねん1くみ黒板：既存の「スピードさんすうチャレンジ」をいつでも起動！
      GIMS.push({
        id: 'ni1-blackboard', type: 'minigame', gameId: 'school', area: 'ni1', x: -5.75, z: -0.95, r: 2.35,
        buttonText: '🧮 スピードさんすうチャレンジ（黒板）', theme: 'school', ok: () => !R, act() {}
      });

      // 2ねん1くみ先生：昼・夕・夜でずっと教室にいる！夜は専用セリフ＋数字プレゼントも！
      const tc = placePerson(spawnPerson('tE'), -8.3, 0.25, Math.atan2(-5.75 + 8.3, -4.5 - 0.25));
      ni1TeacherRef = tc;
      GIMS.push({
        id: 'ni1-teacher', type: 'school-action', area: 'ni1', x: -8.3, z: 0.25, r: 2.5,
        getButtonText: () => R ? '❓ 2-1のせんせいに とき方をきく' : '👩‍🏫 2-1のせんせい（3Dさんすう大ぼうけん！）',
        buttonText: '👩‍🏫 2-1のせんせいに はなしかける', theme: 'school', ok: () => true,
        act() {
          tc.play('wave'); SFX.greet();
          if (R && R.q) {
            openDialog(teachLines(R.q));
          } else {
            const msg = currentTimeMode === 'night'
              ? 'みんな もう おうちに かえったよ！\nせんせいたちだけ のこって じゅんび中♪'
              : (currentTimeMode === 'evening'
                ? 'ゆうやけが きれいだね！\n3Dさんすう大ぼうけん、やってみる？'
                : '3Dさんすう大ぼうけん、やってみよう！');
            bubble(tc, msg, 2.8);
            if (currentTimeMode === 'night') awardFreeCoin('ni1-night-t', 2, 'よるの2-1せんせい');
            openCourseModal();
          }
        }
      });

      WORLD.push({
        reset() {
          kids.forEach((o, i) => {
            o.d = ds[i]; o.card.material = CARD_MAT[o.d]; o.card.visible = currentTimeMode !== 'night'; o.cd = 0; o.p.play('sit');
          });
          syncNightPopulation();
        },
        update(dt, T) {
          if (currentTimeMode === 'night') return;
          for (let i = 0; i < kids.length; i++) {
            const o = kids[i];
            if (o.cd > 0) {
              o.cd -= dt;
              if (o.cd <= 0) {
                o.d = randi(0, 9);
                o.card.material = CARD_MAT[o.d];
                o.card.visible = true;
              }
            }
            o.card.position.y = 1.45 + Math.sin(T * 2.2 + o.ph) * 0.04;
          }
        }
      });
    })();

    // 3. スマイルルーム（ふうせん10個＋トランポリン＆天井にじいろふうせん）
    (function setupSmile() {
      const ds = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
      const L = SMILE_SPOTS.map((s, i) => {
        const sp = new THREE.Sprite(BAL_MAT[ds[i]]);
        sp.scale.set(0.5, 0.75, 1); sp.position.set(s.x, s.y, s.z); group.add(sp);
        return Object.assign({}, s, { d: ds[i], sp, a: true, t: 0, rise: 1, ph: i * 1.3 });
      });
      // トランポリン
      const tMat = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.03, 20), new THREE.MeshLambertMaterial({ color: 0x2a3a6a }));
      tMat.position.set(TRAMP.x, 0.17, TRAMP.z); group.add(tMat);
      const tFr = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.07, 6, 20), new THREE.MeshLambertMaterial({ color: 0xffd23f }));
      tFr.rotation.x = Math.PI / 2; tFr.position.set(TRAMP.x, 0.19, TRAMP.z); group.add(tFr);
      const goldBal = new THREE.Sprite(BAL_MAT.W);
      goldBal.scale.set(0.52, 0.78, 1); goldBal.position.set(TRAMP.x, 2.66, TRAMP.z); group.add(goldBal);
      let ga = true, gt = 0, dip = 0;

      WORLD.push({
        reset() { L.forEach((b) => { b.a = true; b.rise = 1; b.sp.visible = true; }); ga = true; gt = 0; goldBal.visible = true; },
        update(dt, T, px, py, pz, playerObj) {
          const inR = areaOf(px, pz) === 'smile';
          for (let i = 0; i < L.length; i++) {
            const b = L[i];
            if (!b.a) { b.t -= dt; if (b.t <= 0) { b.a = true; b.sp.visible = true; b.rise = 0; } continue; }
            let y = b.y;
            if (b.rise < 1) { b.rise = Math.min(1, b.rise + dt * 0.8); y = lerp(0.4, b.y, easeOut(b.rise)); }
            b.sp.position.set(b.x + Math.sin(T * 0.9 + b.ph) * 0.06, y + Math.sin(T * 1.3 + b.ph) * 0.07, b.z);
            if (inR && touchable(px, py, pz, b.x, b.sp.position.y + 0.1, b.z, 0.58)) {
              if (R && R.inv.length >= INV_MAX) { warnFull(); continue; }
              b.a = false; b.t = 6; b.sp.visible = false;
              SFX.pop(); confetti(b.sp.position, 18);
              giveDigit(b.d, b.sp.position.clone(), 'ふうせん');
            }
          }
          // トランポリン判定
          if (inR && Math.hypot(px - TRAMP.x, pz - TRAMP.z) < 0.78 && playerObj && playerObj.grounded) {
            playerObj.velY = 9.3;
            playerObj.grounded = false;
            playerObj.squash = 1.3;
            SFX.boing();
            dip = 1;
          }
          dip = Math.max(0, dip - dt * 4);
          tMat.position.y = 0.17 - Math.sin(dip * Math.PI) * 0.09;
          if (!ga) { gt -= dt; if (gt <= 0) { ga = true; goldBal.visible = true; } return; }
          goldBal.position.set(TRAMP.x + Math.sin(T * 0.8) * 0.05, 2.66 + Math.sin(T * 1.6) * 0.06, TRAMP.z);
          if (inR && touchable(px, py, pz, TRAMP.x, goldBal.position.y + 0.05, TRAMP.z, 0.85)) {
            if (R && R.inv.length >= INV_MAX) { warnFull(); return; }
            ga = false; gt = 26; goldBal.visible = false;
            SFX.pop(); confetti(goldBal.position, 60);
            giveDigit('W', goldBal.position.clone(), 'トランポリンにじいろ');
          }
        }
      });
    })();

    // 4. プレイルーム（すうじルーレット＋はねるボール＋3Dボウリング！）
    (function setupPlay() {
      const m = new THREE.Mesh(new THREE.CircleGeometry(1.02, 48), new THREE.MeshBasicMaterial({ map: wheelTex }));
      m.position.set(ROUL.x, ROUL.y, ROUL.z); m.rotation.y = Math.PI; group.add(m);
      const seg = Math.PI * 2 / 10;
      let spin = null;
      GIMS.push({
        id: 'play-roulette', type: 'school-action', area: 'play', x: ROUL.x, z: ROUL.z - 1.7, r: 2.7,
        buttonText: '🎡 すうじルーレットを まわす！', theme: 'park', ok: () => !spin,
        act() {
          const d = randi(0, 9), th0 = m.rotation.z;
          const cur = ((th0 % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
          let delta = (d + 0.5 + rand(-0.3, 0.3)) * seg - cur;
          while (delta < 0) delta += Math.PI * 2;
          spin = { t: 0, dur: 3.0, th0, th1: th0 + delta + Math.PI * 2 * 4, d, last: -1 };
          SFX.whoosh(); showSchoolToast('🎡 ルーレット まわれ〜！', 2.0);
        }
      });

      // はねるボール4個
      const balls = [];
      const showB = (b, v) => { b.m.visible = b.sp.visible = b.sh.visible = v; };
      const spawnB = (b) => {
        b.d = randi(0, 9); b.sp.material = CARD_MAT[b.d];
        b.x = rand(PLAY_AREA.x0, PLAY_AREA.x1); b.z = rand(PLAY_AREA.z0, PLAY_AREA.z1); b.y = rand(0.6, 1.3);
        const a = rand(0, 6.28), s = rand(0.9, 1.6);
        b.vx = Math.cos(a) * s; b.vz = Math.sin(a) * s; b.vy = 0; b.a = true; showB(b, true);
      };
      for (let i = 0; i < 4; i++) {
        const b = { m: new THREE.Mesh(BALL_GEO, BALL_MATS[i]), sp: cardSprite(0, 0.85), sh: new THREE.Mesh(SHADOW_GEO, SHADOW_MAT), a: true, t: 0, d: 0, x: 0, y: 1, z: 0, vx: 0, vy: 0, vz: 0 };
        b.sh.scale.setScalar(0.5); group.add(b.m, b.sp, b.sh); spawnB(b); balls.push(b);
      }

      // 3D ボウリング
      const pins = [];
      for (let k = 0; k < 4; k++) for (let j = 0; j <= k; j++) {
        const pm = new THREE.Mesh(PIN_GEO, MAT);
        const x = BOWL.x + (j - k / 2) * 0.26, z = BOWL.zp - k * 0.26;
        pm.position.set(x, 0, z); group.add(pm); pins.push({ m: pm, x, z });
      }
      const bowlBall = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), new THREE.MeshLambertMaterial({ color: 0x2a3a8a }));
      bowlBall.visible = false; group.add(bowlBall);
      let bowlBusy = false;
      const standPins = () => pins.forEach((p) => { p.m.position.set(p.x, 0, p.z); p.m.rotation.set(0, 0, 0); });
      const bowlWeights = [3, 4, 5, 7, 9, 11, 12, 13, 13, 11, 12];
      GIMS.push({
        id: 'play-bowling', type: 'school-action', area: 'play', x: BOWL.x, z: BOWL.z0 + 0.5, r: 2.0,
        buttonText: '🎳 ボウリングを なげる！', theme: 'house', ok: () => !bowlBusy,
        act() {
          bowlBusy = true; SFX.roll(); showSchoolToast('🎳 いけ〜っ！', 1.5);
          let rw = Math.random() * 100, n = 10;
          for (let i = 0; i < bowlWeights.length; i++) { rw -= bowlWeights[i]; if (rw < 0) { n = i; break; } }
          const curve = rand(-0.22, 0.22);
          bowlBall.visible = true;
          tween(1.4, (k, raw) => {
            bowlBall.position.set(BOWL.x + Math.sin(raw * Math.PI) * curve, 0.13, lerp(BOWL.z0 - 0.3, BOWL.zp + 0.25, raw));
            bowlBall.rotation.x -= 0.3;
          }, () => {
            const fall = shuffle(pins).slice(0, n);
            SFX.crash(n);
            fall.forEach((p) => {
              const ax = rand(-1, 1), az = rand(-1, -0.4);
              tween(0.45, (k) => { p.m.rotation.set(az * 1.5 * k, 0, ax * 1.5 * k); p.m.position.set(p.x + ax * 0.25 * k, 0, p.z + az * 0.3 * k); });
            });
            tween(0.55, (k, raw) => { bowlBall.position.z = lerp(BOWL.zp + 0.25, BOWL.zp - 1.5, raw); }, () => { bowlBall.visible = false; });
            const d = n === 10 ? 'W' : n, pos = new THREE.Vector3(BOWL.x, 0.9, BOWL.zp);
            after(0.65, () => {
              if (n === 10) { showBig('🎳 ストライク！！', 'kr', 1.8); SFX.kira(); confetti(pos, 85); speak('ストライク！ にじいろカード！', { pitch: 1.35 }); }
              else if (n === 0) { showBig('ガター…「0」', 'blue', 1.4); speak('ガター！ ぜろ', { pitch: 1.2 }); }
              else { showBig('🎳 ' + n + 'ぼん！', 'gold', 1.3); speak(n + 'ぼん！', { pitch: 1.3 }); confetti(pos, 22); }
              after(0.45, () => giveDigit(d, pos, 'ボウリング'));
              after(2.4, () => { standPins(); bowlBusy = false; sparkAt(pos); });
            });
          });
        }
      });

      WORLD.push({
        reset() { balls.forEach(spawnB); if (spin) { m.rotation.z = spin.th1; spin = null; } standPins(); bowlBusy = false; bowlBall.visible = false; },
        update(dt, T, px, py, pz) {
          const inR = areaOf(px, pz) === 'play';
          if (spin) {
            spin.t += dt;
            const k = Math.min(1, spin.t / spin.dur), e = 1 - Math.pow(1 - k, 3);
            m.rotation.z = lerp(spin.th0, spin.th1, e);
            const idx = Math.floor(m.rotation.z / seg);
            if (idx !== spin.last) { spin.last = idx; SFX.spin(); }
            if (k >= 1) {
              const d = spin.d; spin = null; SFX.good();
              const wp = new THREE.Vector3(ROUL.x, ROUL.y + 0.6, ROUL.z - 0.3);
              confetti(wp, 40); showBig('🎡 「' + d + '」！', 'gold', 1.2);
              giveDigit(d, wp, 'ルーレット');
            }
          }
          for (let i = 0; i < balls.length; i++) {
            const b = balls[i];
            if (!b.a) { b.t -= dt; if (b.t <= 0) spawnB(b); continue; }
            b.vy -= 9 * dt; b.x += b.vx * dt; b.z += b.vz * dt; b.y += b.vy * dt;
            if (b.y < 0.22) { b.y = 0.22; b.vy = 4.4; if (inR && Math.hypot(px - b.x, pz - b.z) < 6) sTone(220, 0.06, 'sine', 0.05); }
            if (b.x < PLAY_AREA.x0) { b.x = PLAY_AREA.x0; b.vx = Math.abs(b.vx); }
            if (b.x > PLAY_AREA.x1) { b.x = PLAY_AREA.x1; b.vx = -Math.abs(b.vx); }
            if (b.z < PLAY_AREA.z0) { b.z = PLAY_AREA.z0; b.vz = Math.abs(b.vz); }
            if (b.z > PLAY_AREA.z1) { b.z = PLAY_AREA.z1; b.vz = -Math.abs(b.vz); }
            b.m.position.set(b.x, b.y, b.z); b.m.rotation.x += dt * 3; b.m.rotation.z += dt * 2;
            b.sp.position.set(b.x, b.y + 0.45, b.z); b.sh.position.set(b.x, 0.012, b.z);
            if (inR && touchable(px, py, pz, b.x, b.y, b.z, 0.65)) {
              if (R && R.inv.length >= INV_MAX) { warnFull(); continue; }
              b.a = false; b.t = 3; showB(b, false); SFX.pop(); confetti(b.m.position, 16);
              giveDigit(b.d, b.sp.position.clone(), 'はねるボール');
            }
          }
        }
      });
    })();

    // 5. 7くみ（かみひこうきキャッチ：🌙よるは児童が帰って光る自習ブロックが出現！）
    (function setupK7() {
      const kids = [-3.7, -5.75, -7.8].map((x, i) => {
        const p = placePerson(spawnPerson(['kidC', 'kidF', 'kidB'][i]), x, -50.4, Math.PI);
        NIGHT_HIDDEN_KIDS.push({ p });
        return p;
      });
      // 夜限定の7くみ光る自習ブロック（児童不在でも数字を集められる！）
      k7NightBlock = new THREE.Sprite(BLOCK_MAT[k7NightBlockState.d]);
      k7NightBlock.scale.set(0.55, 0.55, 1);
      k7NightBlock.position.set(-5.75, 1.35, -58);
      k7NightBlock.visible = false;
      group.add(k7NightBlock);

      const PL = [], r = RBI.k7;
      let t = 1;
      kids.forEach((k, idx) => GIMS.push({
        id: 'k7-kid-' + idx, type: 'school-action', area: 'k7', x: k.g.position.x, z: k.g.position.z, r: 1.7,
        buttonText: '👋 7くみの ともだちに あいさつ', theme: 'school', ok: () => currentTimeMode !== 'night',
        act() { k.play('wave'); SFX.greet(); const l = pick(['かみひこうき、とれるかな？', 'たかいのは ジャンプだよ！', 'いくよ〜！']); bubble(k, l, 1.8); speak(l, { pitch: 1.4 }); }
      }));
      const killP = (p) => { group.remove(p.g); const idx = PL.indexOf(p); if (idx >= 0) PL.splice(idx, 1); };
      WORLD.push({
        reset() { PL.slice().forEach(killP); t = 1; k7NightBlockState.a = true; k7NightBlockState.t = 0; syncNightPopulation(); },
        update(dt, T, px, py, pz) {
          const inR = areaOf(px, pz) === 'k7';
          if (currentTimeMode === 'night') {
            if (PL.length) PL.slice().forEach(killP);
            if (!k7NightBlockState.a) {
              k7NightBlockState.t -= dt;
              if (k7NightBlockState.t <= 0) {
                k7NightBlockState.d = randi(0, 9);
                k7NightBlock.material = BLOCK_MAT[k7NightBlockState.d];
                k7NightBlockState.a = true;
                k7NightBlock.visible = true;
              }
            } else if (k7NightBlock) {
              k7NightBlock.visible = true;
              k7NightBlock.position.y = 1.35 + Math.sin(T * 2.6) * 0.1;
              if (inR && touchable(px, py, pz, -5.75, k7NightBlock.position.y, -58, 0.7)) {
                if (R && R.inv.length >= INV_MAX) { warnFull(); return; }
                k7NightBlockState.a = false; k7NightBlockState.t = 5; k7NightBlock.visible = false;
                SFX.pop(); confetti(k7NightBlock.position, 18);
                giveDigit(k7NightBlockState.d, k7NightBlock.position.clone(), 'よるの7くみ');
              }
            }
            return;
          }
          if (inR && pz < -51.5) {
            t -= dt;
            if (t <= 0 && PL.length < 5) {
              t = rand(1.2, 1.85);
              const k = pick(kids); k.play('throw');
              const g = new THREE.Group(), m = new THREE.Mesh(PLANE_GEO, MAT); m.scale.setScalar(1.7); g.add(m);
              const d = randi(0, 9), sp = cardSprite(d, 0.9); sp.position.y = 0.3; g.add(sp);
              const p0 = k.g.position; g.position.set(p0.x, 1.35, p0.z - 0.5); group.add(g);
              const vz = -rand(2.0, 2.5), tt = Math.max(1.2, (g.position.z - pz) / -vz);
              const tx = clamp(px + rand(-1, 1), RX0 + 0.6, RX1 - 0.6);
              const vx = (tx - g.position.x) / Math.max(1.8, tt);
              PL.push({ g, d, vx, vz, y0: Math.random() < 0.3 ? 2.15 : rand(1.2, 1.45), t: 0, fall: 0 });
              SFX.plane();
            }
          }
          for (let i = PL.length - 1; i >= 0; i--) {
            const p = PL[i], g = p.g; p.t += dt;
            g.position.x += p.vx * dt; g.position.z += p.vz * dt;
            if (p.fall > 0) {
              p.fall += dt; g.position.y -= dt * 1.4; g.rotation.z += dt * 3;
              if (g.position.y < 0.1 || p.fall > 1.5) killP(p);
              continue;
            }
            g.position.y = damp(g.position.y, p.y0, 2, dt) + Math.sin(p.t * 3) * 0.004;
            g.rotation.y = Math.atan2(p.vx, p.vz); g.rotation.z = Math.sin(p.t * 2.5) * 0.15;
            if (g.position.z < r.lo + 0.6 || g.position.x < RX0 + 0.3 || g.position.x > RX1 - 0.2 || p.t > 13) { p.fall = 0.01; continue; }
            if (inR && touchable(px, py, pz, g.position.x, g.position.y, g.position.z, 0.68)) {
              if (R && R.inv.length >= INV_MAX) { warnFull(); continue; }
              const pos = g.position.clone(); killP(p); SFX.pick(); confetti(pos, 14);
              giveDigit(p.d, pos, 'かみひこうき');
            }
          }
        }
      });
    })();

    // 6. 7くみじゅんびしつ（たからばこ5個）
    (function setupChests() {
      const L = CHEST_Z.map((z, idx) => {
        const x = -8.45, g = new THREE.Group(); g.position.set(x, 0, z);
        const b = new GB(); b.box(0, 0.25, 0, 0.7, 0.5, 0.62, 0x8a5a2c); b.box(0, 0.25, 0, 0.72, 0.06, 0.64, 0xd9a520); b.box(0.36, 0.32, 0, 0.02, 0.14, 0.12, 0xd9a520, 0);
        g.add(new THREE.Mesh(b.geo(), MAT));
        const lid = new THREE.Group(); lid.position.set(-0.35, 0.5, 0);
        const lb = new GB(); lb.box(0.35, 0.09, 0, 0.72, 0.18, 0.64, 0x9a6a3a); lb.box(0.35, 0.1, 0, 0.74, 0.05, 0.66, 0xd9a520); lb.box(0.71, 0.04, 0, 0.03, 0.1, 0.12, 0xd9a520, 0);
        lid.add(new THREE.Mesh(lb.geo(), MAT)); g.add(lid); group.add(g);
        const q = new THREE.Sprite(QMARK_MAT); q.scale.set(0.32, 0.32, 1); q.position.set(x, 1.05, z); group.add(q);
        const o = { x, z, lid, q, open: false, t: 0 };
        GIMS.push({
          id: 'chest-' + idx, type: 'school-action', area: 'junbi', x: x + 0.9, z, r: 1.7,
          buttonText: '📦 たからばこを あける！', theme: 'house', ok: () => !o.open,
          act() {
            o.open = true; o.t = 7; q.visible = false; SFX.chest();
            tween(0.35, (k) => { lid.rotation.z = k * 1.9; });
            const d = randi(0, 9), sp = temp(cardSprite(d, 1));
            sp.position.set(x, 0.5, z); confetti(new THREE.Vector3(x, 0.8, z), 22);
            tween(0.75, (k) => { sp.position.y = 0.5 + k * 0.85; }, () => { untemp(sp); giveDigit(d, new THREE.Vector3(x, 1.35, z), 'たからばこ'); });
          }
        });
        return o;
      });
      WORLD.push({
        reset() { L.forEach((o) => { o.open = false; o.lid.rotation.z = 0; o.q.visible = true; }); },
        update(dt, T) {
          for (let i = 0; i < L.length; i++) {
            const o = L[i];
            o.q.position.y = 1.05 + Math.sin(T * 3 + o.z) * 0.05;
            if (o.open) { o.t -= dt; if (o.t <= 0) { o.open = false; tween(0.3, (k) => { o.lid.rotation.z = 1.9 * (1 - k); }); o.q.visible = true; } }
          }
        }
      });
    })();

    // 7. すずのま（吊るされた10個のすず）
    (function setupBells() {
      const L = SUZU_SPOTS.map((s) => {
        const g = new THREE.Group(); g.position.set(s.x, H - 0.14, s.z);
        g.add(new THREE.Mesh(BELL_GEO, MAT)); group.add(g);
        const sp = cardSprite(s.d, 0.85); sp.position.set(s.x, 1.5, s.z); group.add(sp);
        const ring = new THREE.Mesh(SHADOW_GEO, RING_MAT); ring.scale.setScalar(0.8); ring.position.set(s.x, 0.012, s.z); group.add(ring);
        return Object.assign({}, s, { g, sp, cd: 0, sw: 0 });
      });
      WORLD.push({
        reset() { L.forEach((b) => { b.cd = 0; b.sw = 0; b.g.rotation.z = 0; b.sp.visible = true; }); },
        update(dt, T, px, py, pz) {
          const inR = areaOf(px, pz) === 'suzu';
          for (let i = 0; i < L.length; i++) {
            const b = L[i];
            if (b.sw > 0) { b.sw -= dt; b.g.rotation.z = Math.sin(b.sw * 16) * 0.3 * b.sw; } else b.g.rotation.z = 0;
            if (b.cd > 0) { b.cd -= dt; if (b.cd <= 0) b.sp.visible = true; continue; }
            b.sp.position.y = 1.5 + Math.sin(T * 2 + b.z) * 0.03;
            if (inR && py > 0.18 && Math.hypot(px - b.x, pz - b.z) < 0.62) {
              b.sw = 1; SFX.bell(b.d);
              if (R && R.inv.length >= INV_MAX) { warnFull(); b.cd = 0.8; continue; }
              b.cd = 1.6; b.sp.visible = false;
              giveDigit(b.d, b.sp.position.clone(), 'すずのま');
            }
          }
        }
      });
    })();

    // 8. Aそうこ（ガチャガチャ2台）
    (function setupGacha() {
      const lab = signTex('ガチャ', '#ffffff', '#e2483d', '#ffd23f');
      const L = GACHA_Z.map((z, idx) => {
        const x = -8.45, g = new THREE.Group(); g.position.set(x, 0, z);
        const b = new GB();
        b.box(0, 0.45, 0, 0.7, 0.9, 0.66, 0xe2483d); b.box(0, 0.92, 0, 0.74, 0.06, 0.7, 0xffffff);
        b.box(0, 1.5, 0, 0.74, 0.06, 0.7, 0xe2483d); b.box(0, 1.58, 0, 0.5, 0.1, 0.5, 0xffd23f);
        b.box(0.36, 0.22, 0, 0.04, 0.2, 0.28, 0x333333, 0);
        for (let i = 0; i < 20; i++) b.box(rand(-0.25, 0.25), rand(1, 1.38), rand(-0.24, 0.24), 0.11, 0.11, 0.11, pick([0xff7b9c, 0xffd166, 0x7bd389, 0x7ab8ff, 0xc39bff, 0xffffff]), 0);
        g.add(new THREE.Mesh(b.geo(), MAT));
        const dome = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.56, 0.66), new THREE.MeshBasicMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.28, depthWrite: false }));
        dome.position.y = 1.2; g.add(dome);
        const lp = textPlane(lab, 0.34, 0.09); lp.rotation.y = Math.PI / 2; lp.position.set(0.356, 0.78, 0); g.add(lp);
        const hd = new THREE.Group(); hd.position.set(0.37, 0.52, 0);
        const hb = new GB(); hb.box(0.03, 0, 0, 0.06, 0.16, 0.16, 0xffd23f); hb.box(0.07, 0, 0, 0.04, 0.34, 0.06, 0xffffff);
        hd.add(new THREE.Mesh(hb.geo(), MAT)); g.add(hd); group.add(g);
        const o = { x, z, hd, busy: false };
        GIMS.push({
          id: 'gacha-' + idx, type: 'school-action', area: 'souko', x: x + 1, z, r: 1.85,
          buttonText: '🎰 ガチャガチャを まわす！', theme: 'park', ok: () => !o.busy,
          act() {
            o.busy = true; SFX.crank(); showSchoolToast('🎰 ガチャガチャ… なにが でるかな？', 1.5);
            const r0 = hd.rotation.x;
            tween(0.8, (k) => { hd.rotation.x = r0 + k * Math.PI * 2; }, () => {
              const wild = Math.random() < 0.12, d = wild ? 'W' : randi(0, 9);
              const cg = new THREE.Group(), c1 = new GB(), c2 = new GB(), col = wild ? 0xffd23f : pick([0xff7b9c, 0x7ab8ff, 0x7bd389, 0xc39bff]);
              c1.box(0, 0.06, 0, 0.2, 0.12, 0.2, col, 0); c2.box(0, -0.06, 0, 0.2, 0.12, 0.2, 0xffffff, 0);
              const top = new THREE.Mesh(c1.geo(), MAT), bot = new THREE.Mesh(c2.geo(), MAT);
              cg.add(top, bot); cg.position.set(x + 0.42, 0.22, z); temp(cg); SFX.capsule();
              tween(0.48, (k) => { cg.position.x = x + 0.42 + k * 0.7; cg.position.y = 0.22 + Math.sin(k * Math.PI) * 0.08; cg.rotation.z = -k * 6; }, () => {
                cg.rotation.z = 0;
                tween(0.32, (k) => { top.position.y = k * 0.25; top.rotation.x = k; bot.position.y = -k * 0.05; }, () => {
                  const sp = temp(cardSprite(d, 1.1)); sp.position.set(cg.position.x, 0.4, z);
                  if (wild) { SFX.kira(); confetti(cg.position, 60); } else confetti(cg.position, 18);
                  tween(0.55, (k) => { sp.position.y = 0.4 + k * 0.9; }, () => { untemp(sp); untemp(cg); o.busy = false; giveDigit(d, new THREE.Vector3(x + 1.1, 1.3, z), 'ガチャガチャ'); });
                });
              });
            });
          }
        });
        return o;
      });
      WORLD.push({ reset() { L.forEach((o) => { o.busy = false; }); }, update() {} });
    })();

    // 9. こうちょうしつ（校長先生）
    (function setupKocho() {
      const p = placePerson(spawnPerson('kocho'), KOCHO_SEAT.x, KOCHO_SEAT.z, Math.PI / 2, 'sit');
      GIMS.push({
        id: 'kocho-hint', type: 'school-action', area: 'kocho', x: -6.9, z: -120, r: 2.7,
        getButtonText: () => R ? '👑 こうちょうせんせいに ヒントをもらう' : '👑 こうちょうせんせいに あいさつ！',
        buttonText: '👑 こうちょうせんせいに あいさつ！', theme: 'house', ok: () => true,
        act() {
          p.play('sitwave'); SFX.greet();
          if (!R || !R.q) {
            const l = currentTimeMode === 'night'
              ? 'ほっほっほ！ よるの がっこうは せんせいたちだけじゃよ。\nゆっくり たんけんして いきなさい！'
              : (currentTimeMode === 'evening'
                ? 'ほっほっほ！ ゆうやけが きれいじゃのう！\n3Dさんすう大ぼうけんにも ちょうせんしてね！'
                : 'ほっほっほ！ けんちゃん、よくきたね！\n3Dさんすう大ぼうけんにも ちょうせんしてね！');
            bubble(p, l, 3.2); speak(l, { pitch: 0.85 });
            awardFreeCoin('kocho', 2, 'こうちょうせんせい');
            return;
          }
          if (R.hintQ === R.qi) {
            const l = 'この もんだいの ヒントは もう あげたよ。\nがんばれ！';
            bubble(p, l, 2.4); speak(l, { pitch: 0.85 });
            return;
          }
          const need = missingDigits();
          if (!need.length) {
            const l = 'すうじは そろって いるみたいだね。\nかいとうせきへ どうぞ！';
            bubble(p, l, 2.6); speak(l, { pitch: 0.85 });
            return;
          }
          R.hintQ = R.qi;
          const d = need[0];
          const l = 'ほっほっほ。ヒントだよ。\nこたえには「' + d + '」が つかわれて いるよ！';
          bubble(p, l, 3.0); speak('ほっほっほ。ヒントだよ。こたえには、' + d + 'が、つかわれて いるよ', { pitch: 0.85 });
          after(1.1, () => giveDigit(d, new THREE.Vector3(p.g.position.x + 0.6, 1.4, p.g.position.z)));
        }
      });
    })();

    // 10. じむしつ（すうじコピーき）
    (function setupCopier() {
      const { x, z } = COPIER;
      const mat = new THREE.MeshBasicMaterial({ map: LCD_TEX[0] });
      const scrM = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.42), mat);
      scrM.rotation.y = Math.PI / 2; scrM.position.set(x + 0.12, 1.36, z); group.add(scrM);
      const fr = new GB(); fr.box(0, 0, 0, 0.06, 0.5, 0.64, 0x333333); fr.box(0, -0.3, 0, 0.04, 0.12, 0.06, 0x777777);
      const frm = new THREE.Mesh(fr.geo(), MAT); frm.position.set(x + 0.08, 1.36, z); group.add(frm);
      const js = placePerson(spawnPerson('jimu'), -5, -128.8, Math.PI, 'sit');
      let cur = 0, ct = 0, cd = 0;
      GIMS.push({
        id: 'jimu-copier', type: 'school-action', area: 'jimu', x: x + 1, z, r: 1.95,
        buttonText: '🖨️ コピーきを おす！', theme: 'conbini', ok: () => cd <= 0,
        act() {
          cd = 1.4; const d = cur; SFX.print();
          showSchoolToast('🖨️ 「' + d + '」で ストップ＆プリント！', 2.0);
          const pg = new GB(); pg.box(0, 0, 0, 0.3, 0.01, 0.22, 0xffffff, 0);
          const pm = temp(new THREE.Mesh(pg.geo(), MAT)); pm.position.set(x + 0.45, 0.56, z);
          const sp = temp(cardSprite(d, 0.9)); sp.position.set(x + 0.45, 0.75, z);
          tween(0.55, (k) => { pm.position.x = x + 0.45 + k * 0.35; sp.position.x = pm.position.x; }, () => {
            tween(0.45, (k) => { sp.position.y = 0.75 + k * 0.6; }, () => { untemp(sp); untemp(pm); giveDigit(d, new THREE.Vector3(x + 0.9, 1.35, z), 'コピーき'); });
          });
          if (Math.random() < 0.7) {
            const jMsg = currentTimeMode === 'night'
              ? 'よるの コピーき、しずかで よく ひびくね〜'
              : pick(['コピーき、つかって いいよ〜', 'じょうずに とめたね！']);
            bubble(js, jMsg, 2.0);
          }
        }
      });
      WORLD.push({
        reset() { cd = 0; },
        update(dt, T, px, py, pz) {
          cd -= dt; ct -= dt;
          if (ct <= 0) {
            ct = 0.62; cur = (cur + 1) % 10; mat.map = LCD_TEX[cur];
            if (areaOf(px, pz) === 'jimu') sTone(1400, 0.03, 'square', 0.02);
          }
        }
      });
    })();

    // 11. すいそうのみち（8匹の泳ぐさかな＋えさやり）
    (function setupTank() {
      function fishGeo(col) {
        const g = new GB(), belly = 0xffe8cc;
        g.box(0, 0, 0, 0.05, 0.09, 0.17, col, 0); g.box(0, -0.03, 0.01, 0.052, 0.03, 0.12, belly, 0);
        g.box(0, 0, -0.12, 0.02, 0.1, 0.07, col, 0); g.box(0, 0.055, -0.01, 0.015, 0.03, 0.07, col, 0);
        [-1, 1].forEach((sd) => g.box(sd * 0.027, 0.015, 0.055, 0.008, 0.025, 0.025, 0x111111, 0));
        return g.geo();
      }
      const fish = [], food = [], grp = new THREE.Group(); group.add(grp);
      const xmin = AQ.x0 + 0.1, xmax = AQ.x1 - 0.1, zmin = AQ.zb + 0.08, zmax = AQ.zf - 0.07, ymin = AQ.y0 + 0.12, ymax = AQ.y1 - 0.12;
      const nt = () => new THREE.Vector3(rand(xmin, xmax), rand(ymin, ymax), rand(zmin, zmax));
      for (let i = 0; i < 8; i++) {
        const m = new THREE.Mesh(fishGeo(pick(FISH_COL)), MAT);
        m.scale.setScalar(0.85); m.position.copy(nt()); grp.add(m);
        fish.push({ m, t: nt(), sp: rand(0.15, 0.26), ph: rand(0, 6) });
      }
      const FG = new GB(); FG.box(0, 0, 0, 0.018, 0.012, 0.018, 0x9a6a3a, 0);
      const fg = FG.geo();
      let feed = 0, cd = 0, tt = 0;
      const tmpV = new THREE.Vector3();
      GIMS.push({
        id: 'tank-feed', type: 'school-action', area: 'side', x: AQ.xc, z: AQ.zf + 0.7, r: 1.9,
        buttonText: '🐟 さかなに えさを あげる！', theme: 'highway', ok: () => cd <= 0,
        act() {
          cd = 4; feed = 3; SFX.bubble(); showSchoolToast('🐟 さかなに えさを あげたよ！', 2.0);
          const px = activePlayerRef ? activePlayerRef.basePos.x : AQ.xc;
          for (let i = 0; i < 12; i++) {
            const m = new THREE.Mesh(fg, MAT);
            m.position.set(clamp(px, xmin + 0.1, xmax - 0.1) + rand(-0.25, 0.25), AQ.y1 - 0.06, rand(zmin, zmax));
            grp.add(m); food.push({ m, vy: rand(0.04, 0.09), t: 0 });
          }
          after(1.3, () => {
            const d = randi(0, 9), sp = temp(cardSprite(d, 0.9));
            sp.position.set(clamp(px, xmin, xmax), AQ.y1, AQ.zc); SFX.bubble();
            tween(0.75, (k) => { sp.position.y = AQ.y1 + k * 0.5; sp.position.z = AQ.zc + k * 0.4; }, () => { untemp(sp); giveDigit(d, sp.position.clone(), 'すいそう'); });
          });
        }
      });
      WORLD.push({
        reset() { cd = 0; },
        update(dt) {
          tt += dt; cd -= dt;
          for (let i = 0; i < fish.length; i++) {
            const f = fish[i];
            let tg = f.t;
            if (feed > 0 && food.length) { const fd = food[i % food.length].m.position; tg = tmpV.set(fd.x, Math.min(ymax, fd.y), fd.z); }
            const dx = tg.x - f.m.position.x, dy = tg.y - f.m.position.y, dz = tg.z - f.m.position.z, dd = Math.hypot(dx, dy, dz);
            if (dd < 0.04) { if (feed <= 0) f.t = nt(); }
            else { const s = f.sp * (feed > 0 ? 2 : 1) * dt; f.m.position.x += dx / dd * Math.min(s, dd); f.m.position.y += dy / dd * Math.min(s, dd); f.m.position.z += dz / dd * Math.min(s, dd); }
            f.m.rotation.y = angDamp(f.m.rotation.y, Math.atan2(dx, dz) + Math.sin(tt * 9 + f.ph) * 0.18, 6, dt);
          }
          if (feed > 0) { feed -= dt; if (feed <= 0) fish.forEach((f) => { f.t = nt(); }); }
          for (let i = food.length - 1; i >= 0; i--) {
            const fo = food[i]; fo.t += dt; fo.m.position.y = Math.max(AQ.y0 + 0.07, fo.m.position.y - fo.vy * dt);
            if (fo.t > 4) { grp.remove(fo.m); food.splice(i, 1); }
          }
        }
      });
    })();

    // 12. しょくいんしつ（先生4人＋司会の先生＆かいとうせき）
    (function setupStaff() {
      const types = ['tA', 'tB', 'tC', 'tD'];
      const seats = [0, 3, 4, 5].map((i) => STAFF_SEATS[i]);
      const T_ = [];
      seats.forEach((st, k) => {
        if (!st) return;
        const p = placePerson(spawnPerson(types[k]), st.x, st.cz, st.yaw, 'sit');
        const o = { p, cd: 0 };
        T_.push(o);
        GIMS.push({
          id: 'staff-t-' + k, type: 'school-action', area: 'staff', x: st.x, z: st.cz, r: 2.1,
          buttonText: '👋 せんせいに あいさつ！', theme: 'school', ok: () => o.cd <= 0,
          act() {
            o.cd = 4.5; const d = randi(0, 9); p.play('sitwave'); SFX.greet();
            const l = currentTimeMode === 'night'
              ? 'おや、よるの がっこうに きたんだね！\nせんせいの すきな すうじ「' + d + '」を あげるよ！'
              : (currentTimeMode === 'evening'
                ? 'ゆうがたの がっこうも すてきだね！\n「' + d + '」を あげるよ！'
                : 'せんせいの すきな すうじ\n「' + d + '」を あげるよ！');
            bubble(p, l, 2.2); speak('せんせいの すきな すうじ、' + d + 'を あげるよ！', { pitch: 1 });
            after(0.65, () => giveDigit(d, new THREE.Vector3(st.x, 1.3, st.cz), 'しょくいんしつ'));
          }
        });
      });

      HOST = placePerson(spawnPerson('shokuin'), POD.x + 1.3, POD.z - 0.1, -0.5);
      GIMS.push({
        id: 'quiz-podium', type: 'school-action', area: 'c', x: POD.x, z: POD.z + 0.95, r: 2.6, ans: true,
        getButtonText: () => R ? '🙋 かいとうせきで こたえる！' : '🎤 3Dさんすう大ぼうけんを はじめる！',
        buttonText: '🎤 3Dさんすう大ぼうけんを はじめる！', theme: 'famires',
        ok: () => !R || (R.phase === 'play' && !!R.q),
        act() {
          if (R && R.phase === 'play' && R.q) openAnswerModal();
          else openCourseModal();
        }
      });

      WORLD.push({
        reset() { T_.forEach((o) => { o.cd = 0; o.p.base = 'sit'; o.p.play('sit'); }); HOST.base = 'idle'; HOST.play('idle'); },
        update(dt, T, px, py, pz) {
          T_.forEach((o) => { o.cd -= dt; });
          if (Math.hypot(px - HOST.g.position.x, pz - HOST.g.position.z) < 9) HOST.faceTo(px, pz, 4, dt);
        }
      });
    })();

    // 13. ろうかの にげる ねこ
    (function setupCat() {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(CAT_GEO, MAT));
      const tail = new THREE.Mesh(TAIL_GEO, MAT); tail.position.set(0, 0.24, -0.2); g.add(tail);
      const sp = cardSprite(0, 0.85); sp.position.set(0, 0.72, 0.12); g.add(sp);
      const sh = new THREE.Mesh(SHADOW_GEO, SHADOW_MAT); sh.scale.set(0.4, 1, 0.6); sh.position.y = 0.012; g.add(sh);
      group.add(g);
      const c = { d: 0, x: 0, z: -26, vx: 0, vz: 0, t: 0, a: true, flee: false, wz: -26 };
      const respawn = (pz) => {
        c.d = randi(0, 9); sp.material = CARD_MAT[c.d];
        let z, k = 0;
        do { z = rand(-148, -14); k++; } while (Math.abs(z - (pz || -5)) < 18 && k < 30);
        c.x = rand(-1.2, 1.2); c.z = z; c.wz = z; c.vx = c.vz = 0; c.a = true; c.flee = false; g.visible = true; g.position.set(c.x, 0, c.z);
      };
      respawn(-5);
      WORLD.push({
        reset() { respawn(-5); },
        update(dt, T, px, py, pz) {
          if (!c.a) { c.t -= dt; if (c.t <= 0) respawn(pz); return; }
          const dx = c.x - px, dz = c.z - pz, dist = Math.hypot(dx, dz), inC = areaOf(px, pz) === 'c';
          let tx = 0, tz = 0, spd = 0, cower = false;
          if (inC && dist < 3.8) {
            if (!c.flee) { c.flee = true; SFX.meow(); showSchoolToast('🐱 ねこが すうじを くわえて にげた！ 💨ダッシュで おいかけよう！', 3.0); }
            const dir = dz >= 0 ? 1 : -1;
            if ((c.z > -12.6 && dir > 0) || (c.z < -150.2 && dir < 0)) cower = true;
            else { spd = 3.5; tz = dir; tx = clamp(dx, -1, 1) * 0.35; }
          } else {
            c.flee = false;
            if (Math.abs(c.z - c.wz) < 0.3) c.wz = clamp(c.z + rand(-6, 6), -150, -13);
            tz = Math.sign(c.wz - c.z); spd = 0.7;
          }
          const l = Math.hypot(tx, tz) || 1;
          c.vx = damp(c.vx, tx / l * spd, 6, dt); c.vz = damp(c.vz, tz / l * spd, 6, dt);
          c.x = clamp(c.x + c.vx * dt, -1.55, 1.55); c.z = clamp(c.z + c.vz * dt, -150.5, -12.4);
          const sp_ = Math.hypot(c.vx, c.vz);
          g.position.set(c.x, cower ? 0 : Math.abs(Math.sin(T * 14)) * 0.03 * Math.min(1, sp_), c.z);
          if (sp_ > 0.1) g.rotation.y = angDamp(g.rotation.y, Math.atan2(c.vx, c.vz), 8, dt);
          else if (cower) g.rotation.y = angDamp(g.rotation.y, Math.atan2(-dx, -dz), 6, dt);
          tail.rotation.x = -0.5 + Math.sin(T * (c.flee ? 14 : 4)) * 0.3;
          sp.position.y = 0.72 + Math.sin(T * 3) * 0.04;
          if (inC && touchable(px, py, pz, c.x, 0.3, c.z, 0.72)) {
            if (R && R.inv.length >= INV_MAX) { warnFull(); return; }
            c.a = false; c.t = 14; g.visible = false; SFX.meow();
            confetti(new THREE.Vector3(c.x, 0.5, c.z), 24);
            showBig('🐱 ねこ キャッチ！', 'gold', 1.3);
            giveDigit(c.d, new THREE.Vector3(c.x, 0.7, c.z), 'ろうかのねこ');
          }
        }
      });
    })();

    /* ---------- ラッキータイム（空から数字が降る！） ---------- */
    function startLucky() {
      if (!R || R.phase === 'end') return;
      luckyTimer = 11; luckySpawnCd = 0;
      SFX.lucky();
      showBroadcast('<small>こうない ほうそう</small>🍀 ラッキータイム！ まわりに すうじが ふってくるよ！', 4.6);
      showBig('🍀 ラッキータイム！', 'kr', 1.8);
      speak('ラッキータイム！ すうじが ふってくるよ！ ひろいあつめよう！', { pitch: 1.3 });
    }
    function clearLucky() {
      LUCKY.forEach((o) => { untemp(o.sp); untemp(o.ring); });
      LUCKY.length = 0; luckyTimer = 0;
    }

    /* ---------- 冒険モードの開始・問題放送・終了 ---------- */
    function updateAdventureHUD() {
      if (!R || !R.q) return;
      const q = R.q, i = R.qi, total = R.qs.length, n = q.digits.length;
      if ($('schQNo')) $('schQNo').textContent = i === total - 1 ? 'さいごの もんだい！' : 'だい' + (i + 1) + 'もん / ' + total;
      if ($('schQExp')) $('schQExp').innerHTML = exprHTML(q.ex) + ' = ？';
      if ($('schQSlots')) $('schQSlots').innerHTML = 'こたえは ' + n + 'けた ' + '<i></i>'.repeat(n);
      if ($('schQDots')) $('schQDots').innerHTML = '<b>' + '★'.repeat(i) + '</b>' + '☆'.repeat(total - i);
    }

    function announceQuestion(i) {
      if (!R) return;
      const total = R.qs.length;
      R.qi = i; R.q = R.qs[i]; R.qMiss = 0; R.phase = 'play';
      const q = R.q, no = i + 1, last = i === total - 1;
      updateAdventureHUD();
      drawBlackboard(q, no);
      drawMonitor(q, no, total);
      SFX.housou();
      const head = i === 0 ? 'さんすう大ぼうけん スタート！ だい1もん' : (last ? 'いよいよ さいごの もんだい！' : 'だい' + no + 'もん');
      showBroadcast('<small>こうない ほうそう</small>' + head + '<br>「' + exprHTML(q.ex) + '」は いくつ？', 6.5);
      showBig(last ? 'さいごの もんだい！' : 'だい' + no + 'もん', last ? 'kr' : 'gold', 1.6);
      const s1 = i === 0 ? 'ほうそうです。さんすう大ぼうけん、はじまるよ！ だい1もん。' : (last ? 'ほうそうです。いよいよ、さいごの もんだいです。' : 'ほうそうです。だい' + no + 'もん。');
      const s3 = i === 0 ? 'がっこうじゅうの しかけから すうじを あつめて、ろうかの つきあたりの かいとうせきで こたえてね。' : '';
      after(1.1, () => {
        if (R && R.qi === i) speak(s1 + exprSay(q.ex) + 'は、いくつでしょう？' + s3, { pitch: 0.98, rate: 1.02 });
      });
      // ラッキータイム（3もんは第2問、10もんは第4・第8問）
      if ((total === 3 && i === 1) || (total === 10 && (i === 3 || i === 7))) {
        after(9.5, () => { if (R && R.qi === i && R.phase === 'play') startLucky(); });
      }
    }

    function cleanupAdventureState() {
      TW.length = 0;
      TEMP.forEach((o) => group.remove(o)); TEMP.length = 0;
      clearLucky(); clearFloorCards(); clearConfetti(); clearBubbles(); closeDialog();
      if (R && R.extra) R.extra.forEach((p) => p.remove());
      glowMat.opacity = 0; raysMat.opacity = 0; podLampMat.color.set(0x7a3030);
      [schoolCourseModal, schoolAnswerModal, schoolFullModal, schoolCertModal].forEach((el) => { if (el) el.classList.add('hidden'); });
      if (schoolBroadcast) schoolBroadcast.classList.add('hidden');
      if (schoolBigText) schoolBigText.className = 'sch-big';
      hush();
    }

    function startAdventure(courseKey) {
      cleanupAdventureState();
      const key = courseKey || 'quick3';
      R = {
        course: key,
        phase: 'intro',
        t: 0,
        qs: genProblems(key),
        qi: -1,
        q: null,
        inv: [],
        sel: null,
        misses: 0,
        qMiss: 0,
        streak: 0,
        maxStreak: 0,
        firstTry: 0,
        hintQ: -1,
        seen: {},
        pending: null,
        raysOn: 0,
        rainbow: false,
        extra: []
      };
      WORLD.forEach((w) => w.reset());
      // 2ねん1くみに移動してスタート！
      if (activePlayerRef) {
        activePlayerRef.basePos.set(ADVENTURE_START.x, FLOOR_Y, ADVENTURE_START.z);
        activePlayerRef.facing.set(ADVENTURE_START.dirX, 0, ADVENTURE_START.dirZ).normalize();
        activePlayerRef.camForward.copy(activePlayerRef.facing);
        activePlayerRef.altitude = 0;
        activePlayerRef.velY = 0;
        activePlayerRef.grounded = true;
      }
      if (cb.onResetCamera) cb.onResetCamera();
      if (schoolTopBar) schoolTopBar.classList.add('hidden');
      if (schoolAdventureHud) schoolAdventureHud.classList.remove('hidden');
      if (schoolHandDock) schoolHandDock.classList.remove('hidden');
      renderHand();
      drawBlackboard(null);
      drawMonitor(null, 0, R.qs.length);
      if ($('schQNo')) $('schQNo').textContent = 'まもなく ほうそう…';
      if ($('schQExp')) $('schQExp').innerHTML = '📢';
      if ($('schQSlots')) $('schQSlots').textContent = 'ほうそうを きいてね';
      if ($('schQDots')) $('schQDots').innerHTML = '☆'.repeat(R.qs.length);
      SFX.chime();
      showBig(currentTimeMode === 'night' ? '🌙 よるの さんすう学校\n大ぼうけん！' : '🏫 3Dさんすう学校\n大ぼうけん！', 'gold', 2.2);
      if (currentTimeMode === 'night') {
        if (ni1TeacherRef) {
          after(0.6, () => {
            if (!R) return;
            ni1TeacherRef.play('wave');
            bubble(ni1TeacherRef, '🌙 よるの さんすう大ぼうけん！\nせんせいが おうえんしてるよ！', 2.4);
          });
        }
      } else {
        PEOPLE.filter((p) => KIDS.includes(p.type) && areaOf(p.g.position.x, p.g.position.z) === 'ni1').forEach((p, idx) => {
          after(0.6 + idx * 0.22, () => {
            if (!R) return;
            p.play('sitwave');
            if (idx < 3) bubble(p, ['けんちゃん、がんばれ〜！', 'すうじを あつめよう！', 'どきどき するね！'][idx], 2.0);
          });
        });
      }
      after(2.8, () => { if (R && R.qi < 0) announceQuestion(0); });
    }

    function stopAdventure() {
      cleanupAdventureState();
      R = null;
      WORLD.forEach((w) => w.reset());
      drawBlackboard(null);
      drawMonitor(null, 0, 0);
      if (schoolAdventureHud) schoolAdventureHud.classList.add('hidden');
      if (schoolHandDock) schoolHandDock.classList.add('hidden');
      if (group.visible && schoolTopBar) schoolTopBar.classList.remove('hidden');
      renderHand();
    }

    function openCourseModal() {
      if (schoolCourseModal) schoolCourseModal.classList.remove('hidden');
      syncVoiceLabel();
    }
    function syncVoiceLabel() {
      const lbl = '🗣️ こえ：' + (voiceEnabled ? 'オン' : 'オフ');
      if ($('schBtnVoice')) $('schBtnVoice').textContent = lbl;
      if ($('schBtnVoiceHud')) $('schBtnVoiceHud').textContent = voiceEnabled ? '🗣️' : '🔇';
    }

    /* ---------- 11エリア発見スタンプラリー ＆ 🗺️ 校内フロアマップ ---------- */
    const STAMP_KEY = 'kento-hoshi-school-stamps-v1';
    const STAMP_AREAS = ['ni1', 'smile', 'play', 'k7', 'junbi', 'suzu', 'souko', 'kocho', 'jimu', 'side', 'staff'];
    const MAP_ROOMS = [
      { id: 'exit',  icon: '🚪', name: 'げんかん（そとへ）',   tip: 'けんと星へ もどる出口',           wx: 0,     wz: -1.4,   fx: 0,  fz: 1 },
      { id: 'ni1',   icon: '🏫', name: '2ねん1くみ',           tip: '黒板スピードさんすう・2-1の先生', wx: -3.2,  wz: -5.0,   fx: -1, fz: 0 },
      { id: 'smile', icon: '😊', name: 'スマイルルーム',       tip: 'ふうせん・トランポリン＆虹風船',  wx: -3.2,  wz: -16.5,  fx: -1, fz: 0 },
      { id: 'play',  icon: '🏀', name: 'プレイルーム',         tip: 'ルーレット・ボウリング・ボール',  wx: -3.2,  wz: -28.5,  fx: -1, fz: 0 },
      { id: 'k7',    icon: '✈️', name: '7くみ',                tip: 'かみひこうき（夜は光る自習ブロック）', wx: -3.2, wz: -54.5, fx: -1, fz: 0 },
      { id: 'junbi', icon: '📦', name: '7くみ じゅんびしつ',   tip: 'たからばこ5個！',                 wx: -3.2,  wz: -81.0,  fx: -1, fz: 0 },
      { id: 'suzu',  icon: '🔔', name: 'すずのま',             tip: '畳の和室！10個のすずでジャンプ',  wx: -3.2,  wz: -94.0,  fx: -1, fz: 0 },
      { id: 'souko', icon: '🎰', name: 'Aそうこ',              tip: 'ガチャガチャ2台（虹カード chance!）', wx: -3.2, wz: -107.0, fx: -1, fz: 0 },
      { id: 'kocho', icon: '👑', name: 'こうちょうしつ',       tip: '校長先生（1問に1回 答えヒント！）', wx: -3.2, wz: -120.0, fx: -1, fz: 0 },
      { id: 'jimu',  icon: '🖨️', name: 'じむしつ',             tip: '狙った数字をだせるコピーき',      wx: -3.2,  wz: -134.0, fx: -1, fz: 0 },
      { id: 'side',  icon: '🐟', name: 'すいそうの みち',      tip: '泳ぐさかなに えさやり・昇降口',   wx: -4.2,  wz: -147.5, fx: -1, fz: 0 },
      { id: 'pod',   icon: '🎤', name: 'クイズ かいとうせき',  tip: '3Dさんすう大ぼうけん 回答ステージ', wx: 0.4,  wz: -155.2, fx: 0,  fz: -1 },
      { id: 'staff', icon: '👩‍🏫', name: 'しょくいんしつ',       tip: '4人の先生（夜もずっといるよ！）', wx: -0.9,  wz: -161.2, fx: 0,  fz: -1 }
    ];
    let stampState = { visited: [], completed: false };
    try {
      const rawS = localStorage.getItem(STAMP_KEY);
      if (rawS) {
        const parsedS = JSON.parse(rawS);
        if (parsedS && Array.isArray(parsedS.visited)) {
          stampState.visited = parsedS.visited;
          stampState.completed = !!parsedS.completed;
        }
      }
    } catch (_) {}
    function saveStamps() {
      try { localStorage.setItem(STAMP_KEY, JSON.stringify(stampState)); } catch (_) {}
    }
    function checkAreaStamp(ar) {
      if (!STAMP_AREAS.includes(ar)) return;
      if (stampState.visited.includes(ar)) return;
      stampState.visited.push(ar);
      const count = stampState.visited.length;
      const allDone = count >= STAMP_AREAS.length;
      if (allDone && !stampState.completed) {
        stampState.completed = true;
        saveStamps();
        SFX.fanfare();
        if (cb.onEarnCoins) cb.onEarnCoins(22);
        if (activePlayerRef) confetti(new THREE.Vector3(activePlayerRef.basePos.x, 1.8, activePlayerRef.basePos.z), 90);
        showBig('🏆 全11エリア せいは！\n🪙+22 ほしコイン！', 'kr', 2.8);
      } else {
        saveStamps();
        SFX.good();
        if (cb.onEarnCoins) cb.onEarnCoins(2);
        const nm = AREA_META[ar] ? AREA_META[ar].icon + ' ' + AREA_META[ar].name : ar;
        showSchoolToast('🎯 はじめて はいった！「' + nm + '」（' + count + '/11） 🪙+2まい！', 3.4);
      }
    }

    const schoolMapModal = $('schoolMapModal');
    function openFloorMap() {
      if (!schoolMapModal) return;
      const listEl = $('schMapList');
      const sumEl = $('schMapSummary');
      const timeEl = $('schMapTimeBadge');
      const px = activePlayerRef ? activePlayerRef.basePos.x : 0;
      const pz = activePlayerRef ? activePlayerRef.basePos.z : -2;
      const canWarp = !R;
      const visitedCount = stampState.visited.length;
      if (sumEl) {
        sumEl.textContent = '🎯 校内スタンプラリー：' + visitedCount + ' / ' + STAMP_AREAS.length + ' エリア' +
          (visitedCount >= STAMP_AREAS.length ? ' 👑コンプリート！' : '（新エリア発見で 🪙+2 / 全制覇で 🪙+20！）');
      }
      if (timeEl) {
        timeEl.textContent = currentTimeMode === 'night'
          ? '🌙 いまは よる（児童は下校・せんせいたちだけ在校中！）'
          : (currentTimeMode === 'evening' ? '🌇 いまは ゆうがた（まどから夕焼け！）' : '☀️ いまは ひる（みんな元気！）');
      }
      if (listEl) {
        listEl.innerHTML = '';
        MAP_ROOMS.forEach((rm) => {
          const isStampTarget = STAMP_AREAS.includes(rm.id);
          const stamped = stampState.visited.includes(rm.id);
          const dist = Math.round(Math.hypot(rm.wx - px, rm.wz - pz));
          const btn = document.createElement('button');
          btn.className = 'sch-map-row' + (stamped ? ' stamped' : '');
          btn.innerHTML =
            '<span class="smr-ic">' + rm.icon + '</span>' +
            '<span class="smr-info">' +
              '<strong>' + rm.name + (isStampTarget ? (stamped ? ' ✅' : ' ⬜') : '') + '</strong>' +
              '<small>' + rm.tip + '</small>' +
            '</span>' +
            '<span class="smr-act">' + dist + 'm<br><b>' + (canWarp ? '⚡移動' : '🧭案内') + '</b></span>';
          btn.addEventListener('click', () => {
            SFX.tick();
            schoolMapModal.classList.add('hidden');
            const navIdx = NAV_SPOTS.findIndex((n) => n.id === rm.id);
            if (navIdx >= 0) navRoomIdx = navIdx;
            if (canWarp && activePlayerRef) {
              activePlayerRef.basePos.set(rm.wx, FLOOR_Y, rm.wz);
              activePlayerRef.facing.set(rm.fx, 0, rm.fz).normalize();
              activePlayerRef.camForward.copy(activePlayerRef.facing);
              activePlayerRef.altitude = 0;
              activePlayerRef.velY = 0;
              activePlayerRef.grounded = true;
              if (cb.onResetCamera) cb.onResetCamera();
              SFX.pick();
              showSchoolToast('⚡ 「' + rm.icon + ' ' + rm.name + '」へ いどうしたよ！', 2.4);
            } else {
              showSchoolToast('🧭 ガイドを「' + rm.icon + ' ' + rm.name + '」に セットしたよ！', 2.4);
            }
          });
          listEl.appendChild(btn);
        });
      }
      schoolMapModal.classList.remove('hidden');
    }

    // コース選択・フロアマップ・トップバー・賞状モーダルのイベント登録
    if ($('schBtnOpenCourse')) $('schBtnOpenCourse').addEventListener('click', () => { SFX.tick(); openCourseModal(); });
    if ($('schBtnFloorMap')) $('schBtnFloorMap').addEventListener('click', () => { SFX.tick(); openFloorMap(); });
    if ($('schBtnFloorMapAdv')) $('schBtnFloorMapAdv').addEventListener('click', () => { SFX.tick(); openFloorMap(); });
    if ($('schBtnCloseMap')) $('schBtnCloseMap').addEventListener('click', () => { SFX.tick(); schoolMapModal.classList.add('hidden'); });
    if (schoolMapModal) {
      schoolMapModal.addEventListener('click', (e) => { if (e.target === schoolMapModal) schoolMapModal.classList.add('hidden'); });
    }
    if ($('schBtnQuickExit')) $('schBtnQuickExit').addEventListener('click', () => { SFX.tick(); if (cb.onExitSchool) cb.onExitSchool(); });
    if ($('schBtnStopAdv')) $('schBtnStopAdv').addEventListener('click', () => { SFX.tick(); stopAdventure(); showSchoolToast('🏫 じゆう たんけん モードに もどったよ！', 2.4); });
    if ($('schBtnVoice')) $('schBtnVoice').addEventListener('click', () => { voiceEnabled = !voiceEnabled; syncVoiceLabel(); if (voiceEnabled) speak('こえ、オン！', { pitch: 1.2 }); else hush(); });
    if ($('schBtnVoiceHud')) $('schBtnVoiceHud').addEventListener('click', () => { voiceEnabled = !voiceEnabled; syncVoiceLabel(); showSchoolToast(voiceEnabled ? '🗣️ こえを オンにしたよ' : '🔇 こえを オフにしたよ', 1.8); if (!voiceEnabled) hush(); });
    if ($('schBtnCloseCourse')) $('schBtnCloseCourse').addEventListener('click', () => { SFX.tick(); schoolCourseModal.classList.add('hidden'); });
    if (schoolCourseModal) {
      schoolCourseModal.addEventListener('click', (e) => { if (e.target === schoolCourseModal) schoolCourseModal.classList.add('hidden'); });
      schoolCourseModal.querySelectorAll('[data-course]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const c = btn.dataset.course;
          schoolCourseModal.classList.add('hidden');
          if (c === 'speed') {
            if (cb.onOpenSpeedMath) cb.onOpenSpeedMath();
          } else {
            startAdventure(c);
          }
        });
      });
    }
    if ($('schBtnCertAgain')) $('schBtnCertAgain').addEventListener('click', () => { const c = R ? R.course : 'quick3'; startAdventure(c); });
    if ($('schBtnCertRoam')) $('schBtnCertRoam').addEventListener('click', () => { stopAdventure(); showSchoolToast('🏫 校内を じゆうに たんけんできるよ！', 2.4); });

    /* ---------- 外部API（main.js / player.js 連携） ---------- */
    function setActive(active) {
      group.visible = !!active;
      if (active) {
        WORLD.forEach((w) => w.reset());
        syncNightPopulation();
        drawBlackboard(null);
        drawMonitor(null, 0, 0);
        if (schoolLayer) schoolLayer.classList.remove('hidden');
        if (schoolTopBar) schoolTopBar.classList.toggle('hidden', !!R);
        syncVoiceLabel();
      } else {
        stopAdventure();
        if (schoolMapModal) schoolMapModal.classList.add('hidden');
        if (schoolLayer) schoolLayer.classList.add('hidden');
        if (schoolTopBar) schoolTopBar.classList.add('hidden');
        if (schoolToast) schoolToast.classList.add('hidden');
      }
    }

    function isModalOpen() {
      return !!(
        DLG.on ||
        (schoolMapModal && !schoolMapModal.classList.contains('hidden')) ||
        (schoolCourseModal && !schoolCourseModal.classList.contains('hidden')) ||
        (schoolAnswerModal && !schoolAnswerModal.classList.contains('hidden')) ||
        (schoolFullModal && !schoolFullModal.classList.contains('hidden')) ||
        (schoolCertModal && !schoolCertModal.classList.contains('hidden'))
      );
    }

    function findNearestSpot(px, pz, fx, fz) {
      const ar = areaOf(px, pz);
      let best = null, bestScore = Infinity;
      for (let i = 0; i < GIMS.length; i++) {
        const g = GIMS[i];
        if (g.area !== ar || !g.ok()) continue;
        const dx = g.x - px, dz = g.z - pz, d = Math.hypot(dx, dz);
        if (d > g.r) continue;
        if (d > 1.35 && fx !== undefined && fz !== undefined) {
          const dot = (dx * fx + dz * fz) / d;
          if (dot < -0.35) continue;
        }
        const sc = d - (g.ans ? 0.9 : 0);
        if (sc < bestScore) { bestScore = sc; best = g; }
      }
      if (!best) return null;
      return {
        id: best.id,
        type: best.type,
        gameId: best.gameId,
        theme: best.theme || 'school',
        buttonText: best.getButtonText ? best.getButtonText() : best.buttonText,
        _gim: best
      };
    }

    function triggerSpotAction(spot) {
      if (!spot || !spot._gim) return false;
      spot._gim.act();
      return true;
    }

    function getAreaInfo(px, pz) {
      const a = areaOf(px, pz);
      if (a === 'c' && pz < POD.z + 4.2) return { id: 'podium', icon: '🎤', name: 'クイズ かいとうせき' };
      const meta = AREA_META[a] || AREA_META.c;
      return { id: a, icon: meta.icon, name: meta.name };
    }

    function cycleNavRoom() {
      navRoomIdx = (navRoomIdx + 1) % NAV_SPOTS.length;
      return NAV_SPOTS[navRoomIdx];
    }

    function getCompassInfo(px, pz) {
      if (R && R.q) {
        const ready = R.inv.length >= R.q.digits.length;
        const tgt = ready
          ? { icon: '🎤', name: 'かいとうせき（こたえよう！）', x: POD.x, z: POD.z + 1.0 }
          : NAV_SPOTS[navRoomIdx];
        return tgt;
      }
      return NAV_SPOTS[navRoomIdx];
    }

    function handleKeyDown(code, key) {
      if (!group.visible) return false;
      if (code === 'Escape') {
        if (schoolMapModal && !schoolMapModal.classList.contains('hidden')) { schoolMapModal.classList.add('hidden'); return true; }
        if (schoolCourseModal && !schoolCourseModal.classList.contains('hidden')) { schoolCourseModal.classList.add('hidden'); return true; }
        if (schoolAnswerModal && !schoolAnswerModal.classList.contains('hidden')) { closeAnswerModal(); return true; }
        if (DLG.on) { closeDialog(); return true; }
        if (schoolCertModal && !schoolCertModal.classList.contains('hidden')) { stopAdventure(); return true; }
        return false;
      }
      if (DLG.on && (code === 'Space' || code === 'Enter' || code === 'KeyE')) {
        if (performance.now() >= DLG.lockUntil) { SFX.tick(); nextDialogLine(); }
        return true;
      }
      if (R && R.phase === 'answer' && code === 'Enter') {
        submitAnswer();
        return true;
      }
      if (R && R.phase === 'play' && !isModalOpen()) {
        if (/^[1-5]$/.test(key)) {
          const idx = Number(key) - 1;
          if (R.inv[idx] !== undefined) {
            SFX.tick();
            R.sel = R.sel === idx ? null : idx;
            renderHand();
            return true;
          }
        }
        if ((code === 'Backspace' || code === 'Delete') && R.sel !== null) {
          discardCard(R.sel);
          return true;
        }
      }
      return false;
    }

    function update(dt, elapsed, playerObj, camera) {
      if (!group.visible) return;
      activePlayerRef = playerObj;
      const px = playerObj ? playerObj.basePos.x : 0;
      const py = playerObj ? playerObj.altitude : 0;
      const pz = playerObj ? playerObj.basePos.z : -2;

      exitMatRing.rotation.z = elapsed * 1.4;
      playerNightLight.position.set(px, 2.25, pz);
      checkAreaStamp(areaOf(px, pz));
      if (warnFullCd > 0) warnFullCd -= dt;

      if (toastTimer > 0) {
        toastTimer -= dt;
        if (toastTimer <= 0 && schoolToast) schoolToast.classList.add('hidden');
      }
      if (bigTimer > 0) {
        bigTimer -= dt;
        if (bigTimer <= 0 && schoolBigText) schoolBigText.className = 'sch-big';
      }
      if (broadcastTimer > 0) {
        broadcastTimer -= dt;
        if (broadcastTimer <= 0 && schoolBroadcast) schoolBroadcast.classList.add('hidden');
      }

      // 冒険モードタイマー＆部屋ヒント＆進行バー
      if (R) {
        if (R.phase === 'play' || R.phase === 'answer') {
          R.t += dt;
          if ($('schTime')) $('schTime').textContent = '⏱ ' + fmtT(R.t);
        }
        if ($('schProgDot')) {
          $('schProgDot').style.left = (clamp((1 - pz) / (1 - POD.z), 0, 1) * 100).toFixed(1) + '%';
        }
        const ar = areaOf(px, pz);
        if (ROOM_TIPS[ar] && !R.seen[ar] && R.qi >= 0 && broadcastTimer <= 0 && toastTimer <= 0 && !isModalOpen()) {
          R.seen[ar] = 1;
          showSchoolToast('📍 ' + AREA_META[ar].name + '：' + ROOM_TIPS[ar], 4.8);
        }
        if (R.raysOn > 0) {
          R.raysOn -= dt;
          raysMat.rotation += dt * 0.9;
          raysMat.opacity = Math.min(0.75, R.raysOn * 0.6);
          if (R.rainbow) raysMat.color.setHSL((elapsed * 0.65) % 1, 1, 0.62);
        } else {
          raysMat.opacity = 0;
        }
      } else {
        raysMat.opacity = 0;
      }

      // ゆかに置いたカードの更新＆回収
      for (let i = FLOOR_CARDS.length - 1; i >= 0; i--) {
        const o = FLOOR_CARDS[i];
        o.t += dt;
        o.sp.position.y = 0.42 + Math.sin(o.t * 3 + i) * 0.05;
        const dist = Math.hypot(px - o.x, pz - o.z);
        if (!o.armed) { if (o.t > 1.3 && dist > 0.85) o.armed = true; continue; }
        if (dist < 0.65 && py < 0.5 && !isModalOpen()) {
          if (R && R.inv.length >= INV_MAX) { warnFull(); continue; }
          group.remove(o.g); FLOOR_CARDS.splice(i, 1); SFX.pick();
          giveDigit(o.d, new THREE.Vector3(o.x, 0.45, o.z));
        }
      }

      // ラッキータイムの降るカード更新
      if (luckyTimer > 0 && R && R.phase === 'play') {
        luckyTimer -= dt; luckySpawnCd -= dt;
        if (luckySpawnCd <= 0) {
          luckySpawnCd = 0.45;
          const ar = areaOf(px, pz);
          for (let k = 0; k < 8; k++) {
            const a = rand(0, 6.28), rad = rand(0.9, 3.2), x = px + Math.cos(a) * rad, z = pz + Math.sin(a) * rad;
            if (!inWalk(x, z) || areaOf(x, z) !== ar || BOXES.some((b) => x > b[0] - 0.2 && x < b[1] + 0.2 && z > b[2] - 0.2 && z < b[3] + 0.2)) continue;
            const d = randi(0, 9), sp = temp(cardSprite(d, 1.05)), ring = temp(new THREE.Mesh(SHADOW_GEO, RING_MAT));
            sp.position.set(x, 2.85, z); ring.scale.setScalar(0.6); ring.position.set(x, 0.015, z);
            LUCKY.push({ d, x, z, sp, ring, t: 0, life: 9 });
            break;
          }
        }
      }
      for (let i = LUCKY.length - 1; i >= 0; i--) {
        const o = LUCKY[i]; o.t += dt;
        const f = Math.min(1, o.t / 0.8);
        o.sp.position.y = lerp(2.85, 0.45, f * f) + (f >= 1 ? Math.sin(o.t * 4) * 0.04 : 0);
        o.sp.visible = o.life - o.t > 2 || Math.floor(o.t * 8) % 2 === 0;
        if (o.t > o.life) { untemp(o.sp); untemp(o.ring); LUCKY.splice(i, 1); continue; }
        if (f >= 1 && !isModalOpen() && Math.hypot(px - o.x, pz - o.z) < 0.7) {
          if (R && R.inv.length >= INV_MAX) { warnFull(); continue; }
          untemp(o.sp); untemp(o.ring); LUCKY.splice(i, 1); SFX.pick();
          giveDigit(o.d, new THREE.Vector3(o.x, 0.5, o.z));
        }
      }

      for (let i = 0; i < WORLD.length; i++) WORLD[i].update(dt, elapsed, px, py, pz, playerObj);
      for (let i = PEOPLE.length - 1; i >= 0; i--) if (PEOPLE[i]) PEOPLE[i].update(dt);
      updTween(dt);
      updConfetti(dt);
      if (camera) updBubbles(dt, camera);
    }

    drawBlackboard(null);
    drawMonitor(null, 0, 0);

    function triggerPartyConfetti() {
      const px = activePlayerRef ? activePlayerRef.basePos.x : 0;
      const pz = activePlayerRef ? activePlayerRef.basePos.z : -3;
      SFX.kira();
      confetti(new THREE.Vector3(px, 2.2, pz), 90);
      showBig('🎉 こうない クラッカー！！', 'kr', 1.5);
    }

    /** メダルショップから「🌈 にじいろカード」を1枚届ける（3Dさんすう大ぼうけん中専用） */
    function giveShopRainbowCard() {
      if (!R || R.phase === 'end') return false;
      const px = activePlayerRef ? activePlayerRef.basePos.x : 0;
      const pz = activePlayerRef ? activePlayerRef.basePos.z : -3;
      const pos = new THREE.Vector3(px, 1.5, pz);
      SFX.kira();
      confetti(pos, 75);
      giveDigit('W', pos, 'ショップ虹カード');
      return true;
    }

    return {
      group,
      FLOOR_Y,
      START_POS,
      setActive,
      resolvePos,
      isWalkable: inWalk,
      clampCameraPos,
      getAreaInfo,
      findNearestSpot,
      triggerSpotAction,
      openCourseModal,
      startAdventure,
      stopAdventure,
      isAdventureActive: () => !!R,
      isModalOpen,
      cycleNavRoom,
      getCompassInfo,
      handleKeyDown,
      triggerPartyConfetti,
      giveShopRainbowCard,
      setTimeMode,
      getTimeMode: () => currentTimeMode,
      getTimePreset: () => SCHOOL_TIME_PRESETS[currentTimeMode] || SCHOOL_TIME_PRESETS.day,
      openFloorMap,
      update
    };
  }

  global.KenSchoolInterior = {
    FLOOR_Y,
    START_POS,
    buildSchoolInterior
  };
})(window);
