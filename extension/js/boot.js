// 起動ターミナル。プロトタイプの boot() を移植したもの。JGK.boot(info) で呼ぶ
// info は {id, channels, unread} で解決する Promise（失敗したらすぐ消える）
(() => {
  'use strict';
  const JGK = window.JGK;

  // 部のマーク（400×400 の多角形）
  const DE = [[[362.5,175],[50,175],[87.5,100],[400,100]],[[325,300],[250,300],[200,400],[100,400],[150,300],[0,300],[37.5,225],[362.5,225]],[[375,75],[325,75],[350,0],[400,0]],[[300,75],[250,75],[275,0],[325,0]]];
  const inP = (P, x, y) => {
    let c = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const [a, b] = P[i], [d, e] = P[j];
      if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c;
    }
    return c;
  };
  const BAY = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  // 層 0:地の点 1:マークの下地 2:マークの線
  function deGrid(C, R, cw, ch, size) {
    const ox = (C * cw - size) / 2, oy = (R * ch - size) / 2, o = [];
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const x = ((c + .5) * cw - ox) / size * 400, y = ((r + .5) * ch - oy) / size * 400, d = (BAY[(r & 3) * 4 + (c & 3)] + .5) / 16;
      let l = 0, g = ' ';
      if (x >= 0 && x <= 400 && y >= 0 && y <= 400) {
        if (DE.some((P) => inP(P, x, y))) {
          l = 2;
          const v = .95 - .45 * (y / 400) + .12 * Math.sin(x / 60);
          g = v + d * .35 > 1 ? '@' : v + d * .35 > .82 ? '#' : v + d * .35 > .68 ? '8' : '%';
        } else {
          l = 1;
          const v = 1.05 - .55 * Math.hypot(x - 200, y - 200) / 280;
          g = v > d + .45 ? '+' : v > d + .2 ? '=' : v > d ? ':' : '.';
        }
      } else {
        const q = x < 0 ? -x : x > 400 ? x - 400 : 0, v = .5 - q / 620 + .1 * Math.sin(r * .5 + c * .12);
        g = v > d ? (d < .12 ? '+' : '.') : ' ';
      }
      o.push([l, g]);
    }
    return o;
  }

  const W = 720, H = 324, FONT = '"Share Tech Mono",Consolas,Menlo,monospace';
  const sleep = (t) => new Promise((r) => setTimeout(r, t));

  // 文字でマークを描く。要素が外れたら止まる
  function drawMark(cv, still) {
    const g = cv.getContext('2d'), cw = 5, ch = 8, C = W / cw | 0, R = H / ch | 0;
    const G = deGrid(C, R, cw, ch, 308), RN = '01<>/\\=+*#%&$', t0 = performance.now();
    const jit = G.map(() => Math.random()), CO = ['#0c5c8c', '#00b0f0', '#d6f6ff', '#1b86c4', '#ffffff'];
    cv.width = W * 2; cv.height = H * 2;
    g.font = `100px ${FONT}`;
    const fs = cw / (g.measureText('M').width / 100);
    const draw = (n) => {
      if (!cv.isConnected) return;
      const e = still ? 9 : (n - t0) / 1000, sw = still ? -99 : ((e - 1.5) * 26) % (R + 30);
      g.setTransform(2, 0, 0, 2, 0, 0); g.fillStyle = '#010810'; g.fillRect(0, 0, W, H);
      g.font = `700 ${fs}px ${FONT}`; g.textBaseline = 'middle';
      for (let r = 0; r < R; r++) {
        const L = ['', '', '', '', ''];
        const gl = !still && e > 1.5 && Math.sin(e * 7 + r * .9) * Math.sin(e * 2.3) > .985 ? ((r * 7) % 5 - 2) * 3 : 0;
        for (let c = 0; c < C; c++) {
          const i = r * C + c, [l, q] = G[i], on = e > .12 + r / R * .85 + jit[i] * .4;
          let k = l, o = q;
          if (!on) {
            const near = e > .02 + r / R * .85 - .12;
            o = near || jit[i] > .93 ? RN[(i * 7 + (e * 24 | 0) * (1 + (i % 5))) % RN.length] : ' ';
            k = near ? 4 : 3;
          } else if (l === 2 && e > 1.5 && Math.abs(r + c * .12 - sw) < 1.6) k = 4;
          for (let z = 0; z < 5; z++) L[z] += z === k ? o : ' ';
        }
        L.forEach((t, z) => { if (t.trim()) { g.fillStyle = CO[z]; g.fillText(t, gl, (r + .5) * ch); } });
      }
      if (!still) requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }

  async function run(info) {
    const quiet = JGK.quiet();
    let data = null, dead = false, skip = false, wake;
    const bail = new Promise((r) => { wake = r; });   // スキップ・失敗で待ちを打ち切る
    const settled = Promise.resolve(info).then((d) => { data = d; }, () => { dead = true; wake(); });
    const stop = () => skip || dead;
    const nap = async (t) => { for (let q = 0; q < t && !stop() && !quiet; q += 30) await sleep(30); };

    const root = JGK.el('div', { id: 'jgk-bt', className: quiet ? 'jgk-bt-hush' : '' },
      `<div class="jgk-bt-fit"><div class="jgk-bt-tm">
      <p class="jgk-bt-th"><span>DIGICHAT OS</span><span>SECURE TERMINAL</span><span>SECTOR 01</span></p>
      <canvas role="img" aria-label="DIGICORE"></canvas>
      <div class="jgk-bt-bar"><u></u><b>000%</b></div>
      <div class="jgk-bt-cmd" aria-live="polite"></div>
      <p class="jgk-bt-tf"><span>DIGITAL CREATION CIRCLE</span><span>CLICK TO SKIP</span></p></div></div>`);
    const fitBox = root.firstElementChild, tm = fitBox.firstElementChild;
    const fit = () => {
      const s = Math.min(1, (innerWidth - 24) / tm.offsetWidth, (innerHeight - 24) / tm.offsetHeight);
      fitBox.style.transform = `translate(-50%,-50%) scale(${s})`;
    };
    const doSkip = () => { skip = true; wake(); };
    // キー入力は Mattermost に渡さない（ブラウザの操作は邪魔しない）
    const onKey = (e) => {
      if (!e.ctrlKey && !e.metaKey && !/^F\d/.test(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); }
      doSkip();
    };
    JGK.fg.append(root);
    fit();
    addEventListener('resize', fit);
    addEventListener('keydown', onKey, true);
    root.addEventListener('click', doSkip);

    try {
      const cv = root.querySelector('canvas');
      // フォントが読めてから文字幅を測る
      Promise.race([document.fonts.load('700 20px "Share Tech Mono"').catch(() => {}), sleep(400)])
        .then(() => drawMark(cv, quiet));

      const cmd = root.querySelector('.jgk-bt-cmd'), bar = root.querySelector('.jgk-bt-bar u'), pc = root.querySelector('.jgk-bt-bar b');
      const num = (v) => (v == null ? '--' : String(v).padStart(2, '0'));
      const L = [
        ['boot digichat_os', () => 'OK'],
        ['auth --provider digicore', () => 'GRANTED'],
        ['load member ', () => (data ? 'OK' : 'PENDING')],
        ['sync channels', () => num(data?.channels)],
        ['fetch unread', () => num(data?.unread)],
        ['open timeline', () => 'READY'],
      ];
      await nap(750);
      for (let i = 0; i < L.length && !stop(); i++) {
        const p = document.createElement('p');
        p.innerHTML = '<i>&gt;</i><span></span><em></em><b></b>';
        cmd.append(p);
        const out = p.children[1];
        let [t, res] = L[i];
        const type = async (from) => {
          p.className = 'jgk-bt-ty';
          for (let q = from; q < t.length + 2 && !stop() && !quiet; q += 2) { out.textContent = t.slice(0, q); await sleep(16); }
          out.textContent = t;
        };
        await type(2);
        if (i === 2) {
          // 名前が届くまで最長6秒待つ
          if (!data) await Promise.race([settled, sleep(6000), bail]);
          if (stop()) break;
          if (data?.id) { const n = t.length; t += `@${data.id}`; await type(n); }
        }
        p.className = 'jgk-bt-ok';
        p.lastChild.textContent = res();
        const v = (i + 1) / L.length;
        bar.style.transform = `scaleX(${v})`;
        pc.textContent = `${String(Math.round(v * 100)).padStart(3, '0')}%`;
        await nap(120);
      }
      if (!stop() && data?.id) {
        cmd.insertAdjacentHTML('beforeend', `<div class="jgk-bt-wl"><small>WELCOME,</small><strong>@${JGK.esc(data.id)}</strong></div>`);
        await nap(1300);
      }
      if (quiet && !stop()) await Promise.race([sleep(600), bail]);

      if (!quiet) {
        root.classList.add(dead ? 'jgk-bt-fade' : 'jgk-bt-cl');
        await sleep(dead ? 220 : 300);
      }
    } finally {
      removeEventListener('resize', fit);
      removeEventListener('keydown', onKey, true);
      root.remove();
    }
  }

  let running = null;
  JGK.boot = (info) => (running ||= run(info).finally(() => { running = null; }));
})();
