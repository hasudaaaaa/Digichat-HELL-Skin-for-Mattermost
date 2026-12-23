// 枠: 背景の格子部屋、左右の傾いたパネル、見出しの台、メインの枠。どれも操作は受けない飾り
(() => {
  'use strict';
  const J = window.JGK, { root, calm, el, ic } = J;
  const LP = 'M185.900 40.100H266.200L284.100 53.500V822L260 866.900H0V40.100L60.600 0H133Z';
  const RP = 'M360 0V829.800L288.700 900H70.700L0 829.300V673.800L30 660.300V414L0 400.600V70.700L70.700 0Z';
  const plate = (d, vb, z, o) => `<svg viewBox="${vb}" preserveAspectRatio="none" style="transform:translateZ(${z}px);filter:drop-shadow(0 0 8px var(--g))"><path d="${d}" fill="var(--f)" fill-opacity="${z < -50 ? .95 : 0}" stroke="var(--n)" stroke-width="${z < -50 ? 3 : 1.5}" opacity="${o}"/></svg>`;
  const front = (d, vb, x) => `<svg viewBox="${vb}" preserveAspectRatio="none" style="filter:drop-shadow(0 0 5px var(--n)) drop-shadow(0 0 20px var(--g))"><path d="${d}" fill="var(--f)" fill-opacity=".93" stroke="var(--n)" stroke-width="4"/>${x}</svg>`;
  const stripes = [0, 52, 104, 156].map((x) => `<path fill="var(--n)" d="M${147 + x} 827H${187 + x}L${123 + x} 889H${83 + x}Z"/>`).join('');
  const ORN = '<g fill="none" stroke="#33adff" stroke-opacity=".34"><rect x="12" y="12" width="190" height="104" rx="12"/><rect x="214" y="12" width="92" height="48" rx="12"/><rect x="214" y="72" width="92" height="60" rx="12"/></g><g class="r"><g fill="none" stroke="#33adff" stroke-opacity=".34"><circle cx="1262" cy="64" r="92"/><circle cx="1262" cy="64" r="76"/><circle cx="1262" cy="64" r="58"/><circle cx="1262" cy="64" r="36"/><path class="jgk-t3" d="M1324.0 64.0L1334.0 64.0M1327.6 70.9L1333.6 71.5M1326.6 77.7L1332.4 79.0M1324.8 84.4L1330.5 86.2M1322.3 90.8L1327.8 93.3M1315.7 95.0L1324.4 100.0M1315.4 102.8L1320.2 106.3M1311.0 108.2L1315.5 112.2M1306.2 113.0L1310.2 117.5M1300.8 117.4L1304.3 122.2M1293.0 117.7L1298.0 126.4M1288.8 124.3L1291.3 129.8M1282.4 126.8L1284.2 132.5M1275.7 128.6L1277.0 134.4M1268.9 129.6L1269.5 135.6M1262.0 126.0L1262.0 136.0M1255.1 129.6L1254.5 135.6M1248.3 128.6L1247.0 134.4M1241.6 126.8L1239.8 132.5M1235.2 124.3L1232.7 129.8M1231.0 117.7L1226.0 126.4M1223.2 117.4L1219.7 122.2M1217.8 113.0L1213.8 117.5M1213.0 108.2L1208.5 112.2M1208.6 102.8L1203.8 106.3M1208.3 95.0L1199.6 100.0M1201.7 90.8L1196.2 93.3M1199.2 84.4L1193.5 86.2M1197.4 77.7L1191.6 79.0M1196.4 70.9L1190.4 71.5M1200.0 64.0L1190.0 64.0M1196.4 57.1L1190.4 56.5M1197.4 50.3L1191.6 49.0M1199.2 43.6L1193.5 41.8M1201.7 37.2L1196.2 34.7M1208.3 33.0L1199.6 28.0M1208.6 25.2L1203.8 21.7M1213.0 19.8L1208.5 15.8M1217.8 15.0L1213.8 10.5M1223.2 10.6L1219.7 5.8M1231.0 10.3L1226.0 1.6M1235.2 3.7L1232.7 -1.8M1241.6 1.2L1239.8 -4.5M1248.3 -0.6L1247.0 -6.4M1255.1 -1.6L1254.5 -7.6M1262.0 2.0L1262.0 -8.0M1268.9 -1.6L1269.5 -7.6M1275.7 -0.6L1277.0 -6.4M1282.4 1.2L1284.2 -4.5M1288.8 3.7L1291.3 -1.8M1293.0 10.3L1298.0 1.6M1300.8 10.6L1304.3 5.8M1306.2 15.0L1310.2 10.5M1311.0 19.8L1315.5 15.8M1315.4 25.2L1320.2 21.7M1315.7 33.0L1324.4 28.0M1322.3 37.2L1327.8 34.7M1324.8 43.6L1330.5 41.8M1326.6 50.3L1332.4 49.0M1327.6 57.1L1333.6 56.5"/></g></g>';
  const CIRCUIT = '<svg id="jgk-cir" preserveAspectRatio="none" viewBox="0 -100 1440 100" aria-hidden="true"><path fill="none" stroke="#ff33cc" stroke-opacity=".42" d="M20 -94V-68L44 -44H250L272 -22V0M1420 -94V-68L1396 -44H1190L1168 -22V0M30 -94V-63L54 -39H259L281 -17V0M1410 -94V-63L1386 -39H1181L1159 -17V0M40 -94V-58L64 -34H268L290 -12V0M1400 -94V-58L1376 -34H1172L1150 -12V0M50 -94V-53L74 -29H277L299 -7V0M1390 -94V-53L1366 -29H1163L1141 -7V0M60 -94V-48L84 -24H286L308 -2V0M1380 -94V-48L1356 -24H1154L1132 -2V0M70 -94V-43L94 -19H295L317 3V0M1370 -94V-43L1346 -19H1145L1123 3V0M80 -94V-38L104 -14H304L326 8V0M1360 -94V-38L1336 -14H1136L1114 8V0"/><g class="jgk-li" fill="none" stroke="#fff" stroke-width="2"><path pathLength="100" style="--d:0s;--t:3.4s" d="M40 -94V-58L64 -34H268L290 -12V0"/><path pathLength="100" style="--d:-1.6s;--t:4.2s" d="M1390 -94V-53L1366 -29H1163L1141 -7V0"/></g></svg>';
  const WAVE = '<svg viewBox="0 0 346 86" preserveAspectRatio="none"><path class="a" fill="#2f9bff" fill-opacity=".75" d="M0 44L0 43.0L6 41.9L12 39.9L18 36.9L24 32.7L30 27.6L36 22.2L42 17.5L48 14.6L54 14.1L60 16.2L66 20.2L72 25.1L78 29.6L84 33.0L90 34.5L96 34.1L102 32.0L108 28.8L114 25.3L120 22.3L126 20.4L132 20.1L138 21.5L144 24.4L150 28.1L156 31.9L162 35.2L168 37.4L174 38.3L180 37.7L186 35.7L192 32.6L198 29.4L204 26.9L210 26.0L216 27.0L222 29.6L228 33.1L234 36.5L240 39.4L246 41.2L252 42.0L258 41.9L264 41.0L270 39.4L276 37.2L282 34.7L288 32.3L294 30.6L300 30.0L306 30.6L312 32.3L318 34.7L324 37.2L330 39.5L336 41.2L342 42.5L346 44Z"/><path class="b" fill="#ff2bbf" fill-opacity=".55" d="M0 44L0 43.5L6 43.1L12 42.5L18 41.6L24 40.2L30 38.5L36 36.3L42 33.9L48 31.4L54 29.1L60 27.3L66 26.2L72 26.1L78 26.8L84 28.4L90 30.5L96 32.8L102 34.8L108 36.0L114 35.9L120 34.2L126 30.7L132 26.0L138 21.0L144 17.1L150 15.7L156 17.2L162 21.2L168 26.3L174 31.3L180 35.1L186 37.3L192 38.0L198 37.6L204 36.4L210 35.0L216 33.6L222 32.5L228 32.0L234 32.1L240 32.7L246 33.6L252 34.4L258 34.6L264 33.6L270 31.2L276 27.9L282 24.7L288 23.2L294 24.0L300 27.2L306 31.7L312 36.1L318 39.6L324 41.9L330 43.1L336 43.7L342 43.9L346 44Z"/><path class="c" fill="#6cc0ff" fill-opacity=".25" d="M0 44L0 45.4L6 46.0L12 46.8L18 47.8L24 48.9L30 50.1L36 51.3L42 52.4L48 53.2L54 53.8L60 54.0L66 53.8L72 53.2L78 52.4L84 51.3L90 50.1L96 48.9L102 47.8L108 46.8L114 46.0L120 45.5L126 45.2L132 45.2L138 45.7L144 46.7L150 48.3L156 50.7L162 53.8L168 57.4L174 60.9L180 63.8L186 65.6L192 65.9L198 64.6L204 62.1L210 58.8L216 55.6L222 53.0L228 51.6L234 51.7L240 53.5L246 56.5L252 60.4L258 64.2L264 67.0L270 68.0L276 67.0L282 64.0L288 60.0L294 55.7L300 51.8L306 48.7L312 46.6L318 45.3L324 44.6L330 44.3L336 44.1L342 44.0L346 44Z"/><path d="M0 44H346" stroke="#fff"/><path d="M8 8H338M8 80H338" stroke="#6cc0ff" stroke-width="4" stroke-dasharray="1 5" stroke-opacity=".6"/></svg>';

  J.bg.innerHTML = `<canvas id="jgk-cv" width="1440" height="1024"></canvas><svg id="jgk-orn">${ORN}</svg>${CIRCUIT}<svg id="jgk-edge"></svg>
<div id="jgk-c2" class="jgk-pk jgk-cor"><i></i></div>
<div id="jgk-H"><svg></svg></div>
<div id="jgk-M"></div>
<div class="jgk-w" id="jgk-wl"><div id="jgk-L" class="jgk-side jgk-pd">${[-55, -37, -18].map((z, i) => plate(LP, '0 0 284 867', z, [.95, .5, .5][i])).join('')}${front(LP, '0 0 284 867', '<path fill="var(--n)" d="M0 867V40L60 0H133L146 16H69L18 50V867ZM141 0H169L215 35H187ZM178 0H206L252 35H224Z"/><path fill="#ff2bbf" d="M279 380l5 5v85l-5 5z"/>')}<div id="jgk-curg"><div id="jgk-cur"></div></div></div></div>
<div class="jgk-w" id="jgk-wr"><div id="jgk-R" class="jgk-side jgk-gd">${[-54, -36, -18].map((z, i) => plate(RP, '0 0 360 900', z, [.95, .5, .5][i])).join('')}${front(RP, '0 0 360 900', '<path fill="var(--n)" d="M70 0H360V16H57ZM55 845V900H0Z"/><path fill="#ff2bbf" d="M354 300l6-5v95l-6-5z"/>' + stripes)}
<div id="jgk-sd"><h3>このパネルに出るもの</h3>
<div class="jgk-tip">${ic('msg')}<span><b>スレッド</b>投稿への返信</span></div>
<div class="jgk-tip">${ic('find')}<span><b>検索の結果</b>上の欄で探した投稿とファイル</span></div>
<div class="jgk-tip">${ic('pin')}<span><b>ピン止め・ファイル・メンバー</b>見出しの下のタブから</span></div>
<div class="jgk-wv">${WAVE}<b id="jgk-n1">0</b><small>未読チャンネル</small><b id="jgk-n2" class="e">0</b><small class="e">自分あて</small></div>
<div class="jgk-empty"><div class="jgk-ret">${ic('msg')}</div>返信ボタンを押すと、<br>ここにスレッドが出ます</div></div></div></div>`;

  const $ = (s) => J.bg.querySelector(s);
  const G = (J.geo = {});
  // ---- 配置。CSS と同じ数字を使うため、結果を <html> の変数に書き出す
  function layout() {
    const vw = innerWidth, vh = innerHeight, clamp = (a, v, b) => Math.max(a, Math.min(v, b));
    const sp = vw < 768, mid = !sp && vw < 1180, short = !sp && vh < 760;
    root.classList.toggle('jgk-sp', sp); root.classList.toggle('jgk-wide', !sp); root.classList.toggle('jgk-mid', mid); root.classList.toggle('jgk-short', short);
    const lx = mid ? 18 : 44, lw = clamp(mid ? 236 : 261, vw * .18, 320), rw = mid ? Math.min(400, vw * .42) : clamp(324, vw * .25, 480), rx = mid ? vw - rw - 12 : vw - 52 - rw;
    const mx = lx + lw + 18, mw = (mid ? vw - 60 : rx - 24) - mx, lt = short ? 112 : 146, rt = short ? 104 : 140;
    Object.assign(G, { vw, vh, sp, mid, short, lx, lw, lt, lh: vh - lt - (short ? 26 : 80), rx, rw, rt, rh: vh - rt - (short ? 26 : 74), mx, mw });
    for (const k of ['lx', 'lw', 'lt', 'lh', 'rx', 'rw', 'rt', 'rh', 'mx', 'mw']) root.style.setProperty(`--jgk-${k}`, `${Math.round(G[k])}px`);
    const a = mx + 3, b = mx + mw - 2, c = (a + b) / 2, h = $('#jgk-H svg');
    h.setAttribute('viewBox', `0 0 ${vw} 190`);
    h.innerHTML = `<path d="M${a}-10V114L${a + 69} 171H${b - 68}L${b} 114V-10Z" fill="#030c1af2" stroke="var(--n)" stroke-width="4"/><path d="M${a - 47}-10V82L${a - 9} 112V-10ZM${b + 47}-10V82L${b + 9} 112V-10ZM${c - 37} 164H${c + 23}L${c + 36} 176H${c - 25}Z" fill="var(--n)"/>`;
    $('#jgk-orn .r').setAttribute('transform', `translate(${vw - 1440} 0)`);
    edge(vw, vh, short || mid);
    J.onLayout && J.onLayout();
  }
  function edge(w, h, bare) {
    let g = '', p = '';
    for (let i = 0; i < 14; i++) { const y = h * .36 + i * 17, q = `M10 ${y}h4v14h-4zM${w - 14} ${y}h4v14h-4z`; i < 10 ? (g += q) : (p += q); }
    const rt = (x, y) => `<circle cx="${x}" cy="${y}" r="8"/><path d="M${x - 13} ${y}h7M${x + 6} ${y}h7M${x} ${y - 13}v7M${x} ${y + 6}v7"/>`, b = h - 24, f = $('#jgk-edge');
    f.setAttribute('viewBox', `0 0 ${w} ${h}`);
    f.innerHTML = `<path fill="var(--n)" d="${g}"/><path class="jgk-bk" fill="#ff2bbf" d="${p}"/>` + (bare ? '' : `<g fill="none" stroke="var(--n)" stroke-width="1.4">${rt(24, b)}${rt(w - 24, b)}<path stroke-opacity=".7" d="M44 ${b}H200L212 ${b + 12}H300M${w - 44} ${b}H${w - 200}L${w - 212} ${b + 12}H${w - 300}"/></g><circle class="jgk-bk" fill="#ff2bbf" cx="24" cy="${b}" r="3"/><circle class="jgk-bk" fill="#ff2bbf" cx="${w - 24}" cy="${b}" r="3"/>`);
  }

  // ---- 背景の格子部屋
  const cv = $('#jgk-cv'), cx2 = cv.getContext('2d'), W = 1440, HH = 1024;
  const rnd = (n) => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5; return x - Math.floor(x); };
  const tri3 = (c, a) => { const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, `rgba(255,43,191,${a})`); g.addColorStop(.3, `rgba(74,120,255,${a})`); g.addColorStop(.7, `rgba(47,155,255,${a})`); g.addColorStop(1, `rgba(28,251,214,${a})`); return g; };
  const dust = document.createElement('canvas'); dust.width = W; dust.height = HH;
  { const c = dust.getContext('2d'); for (let i = 0; i < 900; i++) { const z = rnd(i + .25), w = z > .9 ? 2 : 1.1; c.fillStyle = `rgba(190,220,255,${.1 + .35 * z})`; c.fillRect(rnd(i) * W, rnd(i + .5) * HH, w, w); } }
  function room(c, t, k) {
    const vx = 720, vy = 500, X = 1500, Y = 1080, N = 12, q = (t * .16) % 1, far = 1 / 7;
    c.lineWidth = 1.2; c.strokeStyle = tri3(c, .34 * k); c.beginPath();
    for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1; for (const [x, y] of [[u * X, -Y], [u * X, Y], [-X, u * Y], [X, u * Y]]) { c.moveTo(vx + x * far, vy + y * far); c.lineTo(vx + x * 1.4, vy + y * 1.4); } }
    c.stroke();
    for (let i = 0; i < 14; i++) { const z = far * Math.pow(1.2, i + q), a = Math.min(1, (i + q) / 3); c.strokeStyle = tri3(c, .5 * k * a); c.lineWidth = .7 + z * 1.1; c.strokeRect(vx - X * z, vy - Y * z, X * z * 2, Y * z * 2); }
    c.strokeStyle = tri3(c, .3 * k); c.lineWidth = 1; c.beginPath();
    for (let i = 1; i < 8; i++) { const x = vx + (i / 4 - 1) * X * far, y = vy + (i / 4 - 1) * Y * far; c.moveTo(x, vy - Y * far); c.lineTo(x, vy + Y * far); c.moveTo(vx - X * far, y); c.lineTo(vx + X * far, y); }
    c.stroke();
  }
  function glitch(c, t) { const g = Math.floor(t * 7); if (rnd(g) < .86) return; for (let i = 0; i < 3; i++) { const y = Math.floor(rnd(g + i * 3) * HH), h = 4 + Math.floor(rnd(g + i) * 26), d = (rnd(g * 2 + i) - .5) * 70; c.drawImage(cv, 0, y, W, h, d, y, W, h); c.fillStyle = `rgba(${i % 2 ? '255,43,191' : '28,251,214'},.10)`; c.fillRect(0, y, W, h); } }
  function draw(t) {
    const c = cx2; c.clearRect(0, 0, W, HH); c.drawImage(dust, 0, 0); room(c, t, 2.1); if (!J.quiet()) glitch(c, t);
    c.save(); c.translate(720, 512); c.scale(720, 512); const v = c.createRadialGradient(0, 0, .5, 0, 0, 1.42);
    for (const [p, q] of [[0, 0], [.3, .42], [.55, .8], [1, 1.2]]) v.addColorStop(p, `rgba(4,5,12,${Math.min(1, q * J.cfg.fade)})`);
    c.fillStyle = v; c.fillRect(-1, -1, 2, 2); c.restore();
  }

  // ---- 左右パネルのふよふよ。飾り板と Mattermost 側の中身に同じ変形をかける
  // tilt: [要素, 'l'|'r', 手前に浮かせる量]。main.js が中身の要素を登録する
  const tilt = (J.tilt = new Map([[$('#jgk-L'), ['l', 0]], [$('#jgk-R'), ['r', 0]]]));
  let t = 0, pv = performance.now(), mx = 0, my = 0, cx = 0, cy = 0, n3 = 0, still = false;
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  function pose() {
    const flat = !J.cfg.tilt || G.sp || root.classList.contains('jgk-drag'), a = J.quiet() ? 0 : J.cfg.amp, q = Math.min(a, 1), s = (p, o) => Math.sin(t * 6.283 / p + o);
    const ox = Math.min(415, G.vw / 2 - G.lx - G.lw), ry = G.mid ? 6 : 10;
    const L = `translateX(${ox}px) perspective(900px) translateX(${-ox}px) translate3d(${s(7.3, 1) * 3 * a}px,${s(5.2, 0) * 8 * a}px,${s(6.1, 2) * 8 * a}px) rotateY(${ry + s(6.7, .5) * 2.2 * a + cx * 5 * q}deg) rotateX(${s(8.3, 1.5) * 1.1 * a - cy * 3 * q}deg) rotateZ(${s(9.1, 0) * .35 * a}deg)`;
    const R = `translateX(${-ox}px) perspective(900px) translateX(${ox}px) translate3d(${s(6.9, 2.5) * 3 * a}px,${s(5.7, 2.2) * 8 * a}px,${s(6.5, .4) * 8 * a}px) rotateY(${-ry + s(7.1, 2) * 2.2 * a + cx * 5 * q}deg) rotateX(${s(7.7, .3) * 1.1 * a - cy * 3 * q}deg) rotateZ(${s(8.7, 1) * .35 * a}deg)`;
    for (const [e, [side, z]] of tilt) {
      if (!e.isConnected) { tilt.delete(e); continue; }
      // 横幅が狭いときの右パネルは引き出しなので傾けない
      // スマホ幅では Mattermost 自身がサイドバーを出し入れするので手を出さない
      if (G.sp) { e.style.transform = ''; continue; }
      e.style.transform = flat || (side === 'r' && G.mid) ? 'none' : (side === 'l' ? L : R) + (z ? ` translateZ(${z}px)` : '');
    }
  }
  function tick(n) {
    requestAnimationFrame(tick);
    const d = Math.min(n - pv, 60) / 1000; pv = n;
    if (!root.classList.contains('jgk') || document.hidden) return;
    const quiet = J.quiet(); if (!quiet) t += d * J.cfg.spd;
    cx += (mx - cx) * .06; cy += (my - cy) * .06; pose();
    if (quiet) { if (!still) { still = true; draw(2); } return; }
    still = false; if (++n3 % 3 === 0) draw(t);
  }
  J.pose = pose; J.layout = layout;
  J.startFrame = () => { layout(); addEventListener('resize', layout); requestAnimationFrame(tick); };
  J.onCfg(() => { still = false; layout(); });
})();
