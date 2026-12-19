/* =========================================================
   けんと星 - Canvasプロシージャルテクスチャ生成モジュール
   外部画像なしでポップでくっきりした看板・窓・地面を描画
   ========================================================= */

(function (global) {
  'use strict';

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  function canvasToTex(canvas, repeatX, repeatY) {
    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    if (repeatX || repeatY) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeatX || 1, repeatY || 1);
    }
    tex.needsUpdate = true;
    return tex;
  }

  /**
   * 惑星地表テクスチャ（海なし！明るいパステル芝生＋街区パッチ＋花畑・公園）
   */
  function createPlanetGroundTexture() {
    const w = 2048;
    const h = 1024;
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');

    // ベース：明るくポップなライトグリーン芝生
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0.0, '#96f2a6');
    grad.addColorStop(0.25, '#8ce99a');
    grad.addColorStop(0.5, '#a9e34b');
    grad.addColorStop(0.75, '#8ce99a');
    grad.addColorStop(1.0, '#96f2a6');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // 柔らかい芝生の濃淡パッチ（海は描かない！）
    const rand = KenSphere.createSeededRandom(20261219);
    const grassColors = ['#b2f2bb', '#94d82d', '#8ce99a', '#c0eb75', '#a3e672'];
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = grassColors[Math.floor(rand() * grassColors.length)];
      ctx.globalAlpha = 0.35 + rand() * 0.25;
      const rx = rand() * w;
      const ry = rand() * h;
      const radX = 24 + rand() * 90;
      const radY = 18 + rand() * 64;
      ctx.beginPath();
      ctx.ellipse(rx, ry, radX, radY, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 緯度・経度からキャンバス座標へ変換するヘルパー（Three.js SphereGeometry UV仕様に整合）
    // Three.js の SphereGeometry では u = 0.5 + lon/(2π) ではなく、
    // x = -r cos(phi) sin(theta), z = r sin(phi) sin(theta) となるため、
    // 地面の装飾パッチは主にテクスチャの自然な芝生感＋3Dデカールで精密位置合わせを行う。
    // ここでは全体に可愛い小花ドットと細かい芝目を描いておもちゃ箱感を出す！
    const flowerCols = ['#fff3bf', '#ffdeeb', '#d0ebff', '#ffffff', '#ffe066'];
    for (let i = 0; i < 650; i++) {
      ctx.fillStyle = flowerCols[Math.floor(rand() * flowerCols.length)];
      ctx.globalAlpha = 0.65;
      const fx = rand() * w;
      const fy = rand() * h;
      const fr = 1.5 + rand() * 2.5;
      ctx.beginPath();
      ctx.arc(fx, fy, fr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    return canvasToTex(c, 1, 1);
  }

  /**
   * 総武線（E231系/E235系イメージ）側面テクスチャ
   * シルバー車体＋鮮やかなカナリアイエローの帯＋窓＋ドア
   */
  function createSobuSideTexture() {
    const c = makeCanvas(512, 192);
    const ctx = c.getContext('2d');

    // シルバー（明るめポップ調）
    const bodyGrad = ctx.createLinearGradient(0, 0, 0, 192);
    bodyGrad.addColorStop(0, '#f1f3f5');
    bodyGrad.addColorStop(0.5, '#dee2e6');
    bodyGrad.addColorStop(1, '#ced4da');
    ctx.fillStyle = bodyGrad;
    ctx.fillRect(0, 0, 512, 192);

    // 上部カナリアイエロー細帯
    ctx.fillStyle = '#ffd43b';
    ctx.fillRect(0, 16, 512, 14);
    ctx.fillStyle = '#fcc419';
    ctx.fillRect(0, 28, 512, 4);

    // 腰部の太いカナリアイエロー帯（総武線の象徴！）
    ctx.fillStyle = '#ffd43b';
    ctx.fillRect(0, 122, 512, 34);
    ctx.fillStyle = '#fab005';
    ctx.fillRect(0, 152, 512, 6);

    // ドア3か所＋大きな客室窓
    const doorXs = [58, 224, 390];
    doorXs.forEach((dx) => {
      // ドア枠
      ctx.fillStyle = '#adb5bd';
      ctx.fillRect(dx, 32, 64, 152);
      ctx.fillStyle = '#e9ecef';
      ctx.fillRect(dx + 3, 35, 58, 146);
      // ドア中央線
      ctx.fillStyle = '#868e96';
      ctx.fillRect(dx + 31, 35, 2, 146);
      // ドアの黄色帯
      ctx.fillStyle = '#ffd43b';
      ctx.fillRect(dx + 3, 122, 58, 34);
      // ドア窓（左右2枚）
      ctx.fillStyle = '#334155';
      ctx.fillRect(dx + 8, 44, 20, 62);
      ctx.fillRect(dx + 36, 44, 20, 62);
      ctx.fillStyle = '#a5d8ff';
      ctx.fillRect(dx + 10, 46, 16, 58);
      ctx.fillRect(dx + 38, 46, 16, 58);
      // 窓ハイライト
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(dx + 12, 48, 5, 52);
      ctx.fillRect(dx + 40, 48, 5, 52);
    });

    // 客室窓（ドアの間）
    const winRanges = [
      [10, 40],
      [132, 82],
      [298, 82],
      [464, 38]
    ];
    winRanges.forEach(([wx, ww]) => {
      ctx.fillStyle = '#334155';
      ctx.fillRect(wx, 42, ww, 66);
      ctx.fillStyle = '#74c0fc';
      ctx.fillRect(wx + 3, 45, ww - 6, 60);
      // 車内の暖色アクセント
      ctx.fillStyle = '#fff9db';
      ctx.fillRect(wx + 3, 45, ww - 6, 16);
      // 斜め光沢
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath();
      ctx.moveTo(wx + 8, 45);
      ctx.lineTo(wx + 24, 45);
      ctx.lineTo(wx + 12, 105);
      ctx.lineTo(wx + 3, 105);
      ctx.closePath();
      ctx.fill();
    });

    // 行先LED（側面）
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(156, 18, 38, 12);
    ctx.fillStyle = '#ff922b';
    ctx.fillRect(160, 21, 30, 6);

    return canvasToTex(c, 1, 1);
  }

  /**
   * 総武線 先頭・後尾マスクテクスチャ
   */
  function createSobuFrontTexture() {
    const c = makeCanvas(256, 256);
    const ctx = c.getContext('2d');

    // 外枠：鮮やかなカナリアイエローのフロントマスク（E231/E235総武線風！）
    ctx.fillStyle = '#ffd43b';
    ctx.fillRect(0, 0, 256, 256);

    // 銀色サイドトリム
    ctx.fillStyle = '#e9ecef';
    ctx.fillRect(0, 0, 14, 256);
    ctx.fillRect(242, 0, 14, 256);

    // 上部フロントガラス＆黒枠
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(20, 24, 216, 124);

    // 運転席ガラス（青み反射）
    ctx.fillStyle = '#4dabf7';
    ctx.fillRect(30, 56, 196, 82);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.moveTo(42, 56);
    ctx.lineTo(96, 56);
    ctx.lineTo(62, 138);
    ctx.lineTo(30, 138);
    ctx.closePath();
    ctx.fill();

    // 方向幕 LED「総武線 けんと星」
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(46, 30, 164, 22);
    ctx.fillStyle = '#ffd43b';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('けんと星 ゆき', 128, 41);

    // 下部パネル（黄色＆白アクセント＆ヘッドライト）
    ctx.fillStyle = '#fcc419';
    ctx.fillRect(20, 162, 216, 70);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(20, 152, 216, 10);

    // ヘッドライト＆テールライト
    ctx.fillStyle = '#fff9db';
    ctx.beginPath();
    ctx.arc(54, 196, 14, 0, Math.PI * 2);
    ctx.arc(202, 196, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#495057';
    ctx.lineWidth = 3;
    ctx.stroke();

    // スカート（下部グレー）
    ctx.fillStyle = '#495057';
    ctx.fillRect(14, 234, 228, 22);

    return canvasToTex(c, 1, 1);
  }

  /**
   * 総武快速線（青×クリームのスカ色イメージ）側面テクスチャ
   */
  function createSobuRapidSideTexture() {
    const c = makeCanvas(512, 192);
    const ctx = c.getContext('2d');

    // シルバー車体
    const bodyGrad = ctx.createLinearGradient(0, 0, 0, 192);
    bodyGrad.addColorStop(0, '#f1f3f5');
    bodyGrad.addColorStop(0.5, '#dee2e6');
    bodyGrad.addColorStop(1, '#ced4da');
    ctx.fillStyle = bodyGrad;
    ctx.fillRect(0, 0, 512, 192);

    // 上部：ロイヤルブルー＆クリーム細帯
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(0, 14, 512, 11);
    ctx.fillStyle = '#fff3bf';
    ctx.fillRect(0, 25, 512, 7);

    // 腰部：総武快速の象徴「青・クリーム・青」の3層帯！
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(0, 120, 512, 12);
    ctx.fillStyle = '#fff3bf';
    ctx.fillRect(0, 132, 512, 14);
    ctx.fillStyle = '#1e40af';
    ctx.fillRect(0, 146, 512, 12);

    // ドア3か所
    const doorXs = [58, 224, 390];
    doorXs.forEach((dx) => {
      ctx.fillStyle = '#adb5bd';
      ctx.fillRect(dx, 32, 64, 152);
      ctx.fillStyle = '#e9ecef';
      ctx.fillRect(dx + 3, 35, 58, 146);
      ctx.fillStyle = '#868e96';
      ctx.fillRect(dx + 31, 35, 2, 146);
      // ドア部分の青×クリーム帯
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(dx + 3, 120, 58, 12);
      ctx.fillStyle = '#fff3bf';
      ctx.fillRect(dx + 3, 132, 58, 14);
      ctx.fillStyle = '#1e40af';
      ctx.fillRect(dx + 3, 146, 58, 12);
      // ドア窓
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(dx + 8, 44, 20, 62);
      ctx.fillRect(dx + 36, 44, 20, 62);
      ctx.fillStyle = '#93c5fd';
      ctx.fillRect(dx + 10, 46, 16, 58);
      ctx.fillRect(dx + 38, 46, 16, 58);
    });

    // 客室窓
    const winRanges = [[10, 40], [132, 82], [298, 82], [464, 38]];
    winRanges.forEach(([wx, ww]) => {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(wx, 42, ww, 66);
      ctx.fillStyle = '#60a5fa';
      ctx.fillRect(wx + 3, 45, ww - 6, 60);
      ctx.fillStyle = '#eff6ff';
      ctx.fillRect(wx + 3, 45, ww - 6, 14);
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath();
      ctx.moveTo(wx + 8, 45);
      ctx.lineTo(wx + 24, 45);
      ctx.lineTo(wx + 12, 105);
      ctx.lineTo(wx + 3, 105);
      ctx.closePath();
      ctx.fill();
    });

    // 側面LED（快速オレンジ表示）
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(154, 15, 42, 12);
    ctx.fillStyle = '#60a5fa';
    ctx.fillRect(158, 18, 34, 6);

    return canvasToTex(c, 1, 1);
  }

  /**
   * 総武快速線 先頭・後尾フロントマスクテクスチャ（青×クリーム）
   */
  function createSobuRapidFrontTexture() {
    const c = makeCanvas(256, 256);
    const ctx = c.getContext('2d');

    // 外枠：上品なクリーム＋深いロイヤルブルー
    ctx.fillStyle = '#fff3bf';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(0, 0, 256, 28);
    ctx.fillRect(0, 156, 256, 46);
    ctx.fillStyle = '#1e40af';
    ctx.fillRect(0, 212, 256, 22);

    // 銀色サイドトリム
    ctx.fillStyle = '#e9ecef';
    ctx.fillRect(0, 0, 14, 256);
    ctx.fillRect(242, 0, 14, 256);

    // 上部フロントガラス＆黒枠
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(20, 24, 216, 124);

    // 運転席ガラス
    ctx.fillStyle = '#60a5fa';
    ctx.fillRect(30, 56, 196, 82);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.moveTo(42, 56);
    ctx.lineTo(96, 56);
    ctx.lineTo(62, 138);
    ctx.lineTo(30, 138);
    ctx.closePath();
    ctx.fill();

    // 方向幕 LED「快速 けんと星」
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(42, 30, 172, 22);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('快速 けんと星', 128, 41);

    // ヘッドライト＆テールライト
    ctx.fillStyle = '#fff9db';
    ctx.beginPath();
    ctx.arc(54, 180, 14, 0, Math.PI * 2);
    ctx.arc(202, 180, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 3;
    ctx.stroke();

    // スカート
    ctx.fillStyle = '#495057';
    ctx.fillRect(14, 234, 228, 22);

    return canvasToTex(c, 1, 1);
  }

  /**
   * 防音ガラスパネルテクスチャ（透明ブルーグリーン＋アルミ格子＋斜め光沢）
   */
  function createSoundproofGlassTexture() {
    const c = makeCanvas(256, 128);
    const ctx = c.getContext('2d');

    ctx.clearRect(0, 0, 256, 128);

    // 半透明ブルーグリーンガラス
    const g = ctx.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, 'rgba(116, 215, 255, 0.56)');
    g.addColorStop(0.5, 'rgba(150, 242, 215, 0.44)');
    g.addColorStop(1, 'rgba(116, 192, 252, 0.54)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 128);

    // 斜めのキラキラ反射線（ガラスらしさを強調）
    ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
    for (let x = -40; x < 300; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 18, 0);
      ctx.lineTo(x - 16, 128);
      ctx.lineTo(x - 34, 128);
      ctx.closePath();
      ctx.fill();
    }

    // 縦の白いアルミ枠フレーム
    ctx.fillStyle = 'rgba(241, 245, 249, 0.92)';
    ctx.fillRect(0, 0, 8, 128);
    ctx.fillRect(124, 0, 8, 128);
    ctx.fillRect(248, 0, 8, 128);

    // 横のフレームライン
    ctx.fillRect(0, 0, 256, 6);
    ctx.fillRect(0, 62, 256, 4);
    ctx.fillRect(0, 122, 256, 6);

    const tex = canvasToTex(c, 48, 1);
    return tex;
  }

  /**
   * 高速道路アスファルトテクスチャ（2車線・白破線・路肩線）
   */
  function createHighwayRoadTexture() {
    const c = makeCanvas(256, 256);
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#4a5568';
    ctx.fillRect(0, 0, 256, 256);

    // 細かいアスファルト粒感
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    for (let i = 0; i < 400; i++) {
      ctx.fillRect((i * 73) % 256, (i * 137) % 256, 2, 2);
    }

    // 左右路肩の白い実線
    ctx.fillStyle = '#f8f9fa';
    ctx.fillRect(18, 0, 8, 256);
    ctx.fillRect(230, 0, 8, 256);

    // 中央のオレンジ破線（高速道路感）
    ctx.fillStyle = '#ffd43b';
    ctx.fillRect(124, 16, 8, 96);
    ctx.fillRect(124, 144, 8, 96);

    return canvasToTex(c, 1, 56);
  }

  /**
   * ビル用ウィンドウテクスチャ（ベースカラー＋規則的なポップな窓）
   * emitOnly = true の場合、夜に光る窓だけのエミッシブマップを作る
   */
  function createBuildingWindowTexture(wallColor, cols, rows, seed, emitOnly) {
    const c = makeCanvas(256, 512);
    const ctx = c.getContext('2d');
    const rand = KenSphere.createSeededRandom(seed || 12345);

    ctx.fillStyle = emitOnly ? '#000000' : wallColor;
    ctx.fillRect(0, 0, 256, 512);

    const padX = 16;
    const padY = 18;
    const cellW = (256 - padX * 2) / cols;
    const cellH = (512 - padY * 2) / rows;
    const winW = cellW * 0.64;
    const winH = cellH * 0.62;

    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const x = padX + col * cellW + (cellW - winW) * 0.5;
        const y = padY + r * cellH + (cellH - winH) * 0.5;
        const isLit = rand() > 0.28;

        if (emitOnly) {
          if (isLit) {
            ctx.fillStyle = rand() > 0.35 ? '#fff3bf' : '#d0ebff';
            ctx.fillRect(x, y, winW, winH);
          }
        } else {
          // 窓枠
          ctx.fillStyle = 'rgba(30, 41, 59, 0.25)';
          ctx.fillRect(x - 2, y - 2, winW + 4, winH + 4);
          // ガラス
          ctx.fillStyle = '#a5d8ff';
          ctx.fillRect(x, y, winW, winH);
          // ハイライト
          ctx.fillStyle = 'rgba(255,255,255,0.55)';
          ctx.fillRect(x + 2, y + 2, winW * 0.35, winH - 4);
        }
      }
    }

    return canvasToTex(c, 1, 1);
  }

  /**
   * 看板テキストテクスチャ生成汎用関数
   */
  function createSignTexture(options) {
    const w = options.width || 512;
    const h = options.height || 160;
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');

    ctx.fillStyle = options.bg || '#ffffff';
    ctx.fillRect(0, 0, w, h);

    // オプションの3色ストライプ（コンビニ用）
    if (options.stripes) {
      const sh = h / options.stripes.length;
      options.stripes.forEach((col, idx) => {
        ctx.fillStyle = col;
        ctx.fillRect(0, idx * sh, w, sh + 1);
      });
    }

    // 枠線
    if (options.border) {
      ctx.strokeStyle = options.border;
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, w - 10, h - 10);
    }

    // 中央の白帯や装飾
    if (options.centerBand) {
      ctx.fillStyle = options.centerBand;
      ctx.fillRect(14, h * 0.22, w - 28, h * 0.56);
    }

    // メイン文字
    ctx.fillStyle = options.fg || '#2b2d42';
    ctx.font = '900 ' + (options.fontSize || 48) + 'px "M PLUS Rounded 1c", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(options.text || '', w / 2, options.subText ? h * 0.42 : h * 0.52);

    if (options.subText) {
      ctx.fillStyle = options.subFg || options.fg || '#495057';
      ctx.font = '800 ' + (options.subFontSize || 24) + 'px "M PLUS Rounded 1c", sans-serif';
      ctx.fillText(options.subText, w / 2, h * 0.76);
    }

    return canvasToTex(c, 1, 1);
  }

  /**
   * 小学校の校舎正面窓テクスチャ
   */
  function createSchoolWallTexture(emitOnly) {
    const c = makeCanvas(512, 256);
    const ctx = c.getContext('2d');

    ctx.fillStyle = emitOnly ? '#000000' : '#fff9eb';
    ctx.fillRect(0, 0, 512, 256);

    if (!emitOnly) {
      // 水色の帯アクセント
      ctx.fillStyle = '#74c0fc';
      ctx.fillRect(0, 0, 512, 16);
      ctx.fillRect(0, 122, 512, 12);
    }

    // 2階・1階の横長教室窓
    const rows = [32, 146];
    rows.forEach((ry) => {
      for (let i = 0; i < 6; i++) {
        const x = 22 + i * 80;
        if (emitOnly) {
          if (i % 2 === 0 || ry === 32) {
            ctx.fillStyle = '#fff3bf';
            ctx.fillRect(x, ry, 62, 68);
          }
        } else {
          ctx.fillStyle = '#4dabf7';
          ctx.fillRect(x, ry, 62, 68);
          ctx.fillStyle = '#d0ebff';
          ctx.fillRect(x + 4, ry + 4, 54, 60);
          // 窓の十字サッシ
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(x + 29, ry, 4, 68);
          ctx.fillRect(x, ry + 32, 62, 4);
        }
      }
    });

    return canvasToTex(c, 1, 1);
  }

  /**
   * 小学校の時計文字盤テクスチャ
   */
  function createClockTexture() {
    const c = makeCanvas(128, 128);
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(64, 64, 60, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ff6b6b';
    ctx.lineWidth = 8;
    ctx.stroke();

    // 目盛り
    ctx.fillStyle = '#2b2d42';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const x = 64 + Math.cos(a) * 44;
      const y = 64 + Math.sin(a) * 44;
      ctx.beginPath();
      ctx.arc(x, y, i % 3 === 0 ? 4.5 : 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 針（10時10分）
    ctx.strokeStyle = '#2b2d42';
    ctx.lineCap = 'round';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(64, 64);
    ctx.lineTo(42, 46);
    ctx.stroke();

    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(64, 64);
    ctx.lineTo(94, 42);
    ctx.stroke();

    return canvasToTex(c, 1, 1);
  }

  /**
   * 校庭の白線トラック付きグラウンドテクスチャ
   */
  function createPlaygroundTexture() {
    const c = makeCanvas(512, 384);
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#f3d9a4';
    ctx.fillRect(0, 0, 512, 384);

    // 少し砂のテクスチャ感
    ctx.fillStyle = 'rgba(217, 160, 91, 0.25)';
    for (let i = 0; i < 300; i++) {
      ctx.fillRect((i * 89) % 512, (i * 53) % 384, 4, 4);
    }

    // 陸上トラックの白線
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(56, 52, 400, 280, 120) : ctx.strokeRect(56, 52, 400, 280);
    ctx.stroke();

    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(82, 78, 348, 228, 96) : ctx.strokeRect(82, 78, 348, 228);
    ctx.stroke();

    return canvasToTex(c, 1, 1);
  }

  /**
   * コンビニのガラス張り正面（明るい店内の棚がうっすら見える）
   */
  function createConbiniFrontTexture() {
    const c = makeCanvas(512, 256);
    const ctx = c.getContext('2d');

    // 店内明るい背景
    ctx.fillStyle = '#fff9db';
    ctx.fillRect(0, 0, 512, 256);

    // 棚とカラフルな商品
    const itemCols = ['#ff6b6b', '#51cf66', '#339af0', '#ffd43b', '#ff922b', '#cc5de8'];
    for (let row = 0; row < 3; row++) {
      const y = 78 + row * 48;
      ctx.fillStyle = '#dee2e6';
      ctx.fillRect(20, y + 26, 472, 8);
      for (let x = 28; x < 480; x += 26) {
        ctx.fillStyle = itemCols[(x + row * 3) % itemCols.length];
        ctx.fillRect(x, y, 18, 24);
      }
    }

    // 自動ドア枠
    ctx.strokeStyle = '#ced4da';
    ctx.lineWidth = 10;
    ctx.strokeRect(186, 20, 140, 232);
    ctx.fillStyle = 'rgba(116, 192, 252, 0.28)';
    ctx.fillRect(0, 0, 512, 256);

    // ガラスハイライト
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.beginPath();
    ctx.moveTo(40, 0);
    ctx.lineTo(120, 0);
    ctx.lineTo(60, 256);
    ctx.lineTo(0, 256);
    ctx.closePath();
    ctx.fill();

    return canvasToTex(c, 1, 1);
  }

  global.KenTextures = {
    createPlanetGroundTexture,
    createSobuSideTexture,
    createSobuFrontTexture,
    createSobuRapidSideTexture,
    createSobuRapidFrontTexture,
    createSoundproofGlassTexture,
    createHighwayRoadTexture,
    createBuildingWindowTexture,
    createSignTexture,
    createSchoolWallTexture,
    createClockTexture,
    createPlaygroundTexture,
    createConbiniFrontTexture
  };
})(window);
