// 動き: 画面の切り替え、投稿の登場、警告、帯、トースト、リアクション
(() => {
  'use strict';
  const J = window.JGK, { root, el, ic, tri, esc } = J;
  const OUT = 'cubic-bezier(.16,1,.3,1)';
  const posts = () => [...document.querySelectorAll('#postListScrollContainer .post')];
  const inView = (e) => { const r = e.getBoundingClientRect(); return r.bottom > 90 && r.top < innerHeight; };

  // ---- 見出しの文字化け → 復元。React の文字は触らず、上に重ねて見せる
  let st;
  J.scramble = (text) => {
    clearInterval(st);
    if (J.quiet() || !text) { root.classList.remove('jgk-scr'); return; }
    const g = 'ABCDEFGHKMNPRSTUVWXYZ0123456789/#', L = [...text]; let n = 0;
    const put = (s) => root.style.setProperty('--jgk-t', JSON.stringify(s));
    const step = () => { n += L.length / 9; put(L.map((c, i) => (i < n || c === ' ' ? c : g[Math.random() * g.length | 0])).join('')); if (n >= L.length) { clearInterval(st); root.classList.remove('jgk-scr'); } };
    step(); root.classList.add('jgk-scr'); st = setInterval(step, 35);
  };
  // ---- 切り替え: 光の帯が走り、投稿が下から順に立ち上がる
  J.sweep = () => { if (!J.quiet()) J.replay(J.sw, 'go'); };
  J.rise = () => {
    if (J.quiet()) return;
    posts().filter(inView).reverse().slice(0, 14).forEach((p, i) => p.animate(
      [{ opacity: 0, transform: 'translateY(46px) scale(.97)', clipPath: 'inset(0 50%)' }, { clipPath: 'inset(-30px)', offset: .6 }, { opacity: 1, transform: 'none', clipPath: 'inset(-30px)' }],
      { duration: 500, delay: Math.min(i, 8) * 55, easing: OUT, fill: 'backwards' }));
  };
  // 新しく届いた投稿は、光りながら上から落ちてくる
  J.drop = (p) => {
    if (J.quiet() || !inView(p)) return;
    p.animate([{ opacity: 0, transform: 'translateY(-70px) scaleY(.05)' }, { opacity: 1, filter: 'brightness(2.4) drop-shadow(0 0 18px #2f9bff)', offset: .35 }, { transform: 'none', filter: 'none' }], { duration: 750, easing: OUT });
  };
  J.die = (p) => {
    if (J.quiet() || !p) return;
    // 削除を押すと本物はすぐ差し替わるので、写しを同じ位置に重ねて崩す
    const b = p.getBoundingClientRect(), g = el('div', { className: 'jgk-ghost' }), c = p.cloneNode(true);
    for (const e of [c, ...c.querySelectorAll('[id]')]) e.removeAttribute('id');
    g.style.cssText = `position:absolute;left:${b.left}px;top:${b.top}px;width:${b.width}px;height:${b.height}px`; g.append(c); J.fg.append(g);
    const bad = 'hue-rotate(150deg) saturate(3)';
    g.animate([{ filter: 'none' }, { transform: 'translateX(-12px)', filter: bad, offset: .2 }, { transform: 'translateX(14px)', clipPath: 'inset(0 0 40% 0)', filter: bad, offset: .4 }, { transform: 'scaleY(.04)', opacity: 1, offset: .65 }, { transform: 'scale(0,.04)', opacity: 0 }], { duration: 600 }).finished.finally(() => g.remove());
  };
  J.shake = () => {
    if (J.quiet()) return;
    const k = [[0, 0], [-7, 3], [6, -4], [-4, -2], [3, 2], [0, 0]].map(([x, y]) => ({ translate: `${x}px ${y}px` }));
    for (const s of ['#jgk-M', '#jgk-H', '#channel_view']) document.querySelector(s)?.animate(k, { duration: 280, easing: 'steps(5)' });
  };

  // ---- 警告: 大きな三角と柵
  const rail = (s, x, y, d, w, h) => `<svg class="jgk-rl" width="${w}" height="${h}" style="${s};--x:${x}px;--y:${y}px"><path d="${d}"/></svg>`;
  J.alertDeco = (word) => el('div', { className: 'jgk-al', ariaHidden: 'true' }, `<div class="gw"></div><i class="arm"></i>
${rail('left:-5px;top:-5px', -26, -26, 'M0 96V27L27 0H170L158 11H32L11 32V84Z', 170, 96)}${rail('right:-5px;top:-5px', 26, -26, 'M170 96V27L143 0H0L12 11H138L159 32V84Z', 170, 96)}${rail('left:-5px;bottom:-5px', -26, 26, 'M0 0V69L27 96H170L158 85H32L11 64V12Z', 170, 96)}${rail('right:-5px;bottom:-5px', 26, 26, 'M170 0V69L143 96H0L12 85H138L159 64V12Z', 170, 96)}${rail('left:calc(50% - 100px);top:-5px', 0, -26, 'M0 0H200L184 9H16Z', 200, 9)}${rail('left:calc(50% - 100px);bottom:-5px', 0, 26, 'M16 0H184L200 9H0Z', 200, 9)}${rail('left:-20px;top:calc(50% - 45px)', -26, 0, 'M9 0V90L0 78V12Z', 9, 90)}${rail('right:-20px;top:calc(50% - 45px)', 26, 0, 'M0 0L9 12V78L0 90Z', 9, 90)}
<div class="top"><i class="hz"></i>${tri}<i class="hz"></i></div><div class="wd">${esc(word)}</div><div class="at">ATTENTION</div><i class="ch"></i>`);

  // ---- 上の帯（通信エラーなど）
  let bt;
  J.banner = (text, word = 'CONNECTION ERROR', keep = false) => {
    clearTimeout(bt);
    const b = J.bn; b.innerHTML = `<div class="ban"><i class="jgk-hz"></i>${tri}<div><small>${esc(word)}</small>${esc(text)}</div><button type="button" aria-label="閉じる">${ic('x')}</button>${keep ? '' : '<u></u>'}</div>`;
    b.classList.remove('cl'); J.replay(b, 'on'); b.querySelector('button').onclick = J.bannerOff;
    if (!keep) bt = setTimeout(J.bannerOff, 5000);
  };
  J.bannerOff = async () => { clearTimeout(bt); const b = J.bn; if (!b.classList.contains('on')) return; b.classList.add('cl'); await J.wait(240); b.className = 'jgk-rd'; b.innerHTML = ''; };

  // ---- トースト
  const TT = { Info: ['jgk-bl', 'info', 'INFO'], Success: ['jgk-gr', 'ok', 'DONE'], Warning: ['jgk-rd ol', '', 'CAUTION'], Error: ['jgk-rd', 'x', 'ERROR'] };
  const flip = (L, ms) => { if (!J.quiet()) L.forEach(([x, y]) => x.animate([{ transform: `translateY(${y - x.offsetTop}px)` }, { transform: 'none' }], { duration: ms, easing: OUT })); };
  J.toast = (type, text) => {
    const w = J.tw, [c, i, h] = TT[type] || TT.Info; while (w.children.length > 2) w.firstChild.remove();
    const e = el('div', { className: `jgk-to ${c}` }, `<i class="tix">${i ? ic(i, 20) : tri}</i><div><small>${h}</small><b>${esc(text)}</b></div><button type="button" aria-label="閉じる">${ic('x', 16)}</button><u></u>`);
    const old = [...w.children].map((x) => [x, x.offsetTop]); w.append(e); flip(old, 300);
    let left = 5000, t0 = 0, T = 0, gone = 0;
    const go = async () => {
      if (gone) return; gone = 1; clearTimeout(T);
      if (!J.quiet()) await e.animate([{ opacity: 1 }, { transform: 'translateX(-40px)', opacity: 0 }], { duration: 230, easing: 'ease-in', fill: 'forwards' }).finished;
      const o = [...w.children].filter((x) => x !== e).map((x) => [x, x.offsetTop]); e.remove(); flip(o, 260);
    };
    const run = () => { t0 = performance.now(); T = setTimeout(go, left); e.classList.remove('hold'); };
    e.onmouseenter = () => { clearTimeout(T); left -= performance.now() - t0; e.classList.add('hold'); };
    e.onmouseleave = () => { if (!gone) run(); };
    e.querySelector('button').onclick = go; run();
  };

  // ---- リアクション: 選んだ絵文字が投稿まで飛んでいく
  const pop = (r) => { if (!J.quiet()) r.animate([{ transform: 'scale(.5)', filter: 'brightness(3)' }, { transform: 'scale(1.15)', offset: .6 }, { transform: 'none', filter: 'none' }], { duration: 450, easing: 'cubic-bezier(.2,1.6,.4,1)' }); };
  let target = null, delPost = null;
  const reacts = (id) => [...document.querySelectorAll(`[id="post_${id}"] .Reaction:not(.Reaction__add)`)];
  async function fly(item, id) {
    const a = item.getBoundingClientRect(), n0 = reacts(id).length, img = (item.querySelector('img') || item).cloneNode(true);
    let to = null; for (let i = 0; i < 25 && !to; i++) { await new Promise((r) => setTimeout(r, 60)); const L = reacts(id); if (L.length > n0) to = L[L.length - 1]; }
    if (!to) return; const b = to.getBoundingClientRect();
    if (J.quiet()) return;
    const f = el('div', { className: 'jgk-fly' }); f.append(img); J.fg.append(f);
    const p = (x, y, s) => ({ transform: `translate(${x}px,${y}px) scale(${s})` }), x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, x1 = b.left + 18, y1 = b.top + b.height / 2;
    await f.animate([p(x0, y0, 1.5), p((x0 + x1) / 2, Math.min(y0, y1) - 60, 1.9), p(x1, y1, 1)], { duration: 420, easing: 'cubic-bezier(.4,0,.3,1)' }).finished; f.remove(); pop(to);
  }
  addEventListener('click', (e) => {
    const q = (s) => e.target.closest?.(s); let m;
    if (!root.classList.contains('jgk')) return;
    if ((m = q('.Reaction:not(.Reaction__add)'))) return pop(m);
    if ((m = q('[id*="_reaction_"],[id^="addReaction-"]'))) { target = (m.id.match(/[a-z0-9]{26}/) || [])[0]; return; }
    if (q('#emojiPickerButton,[id^="customStatus"]')) { target = null; return; }
    if ((m = q('.emoji-picker__item')) && target) { fly(m, target); target = null; return; }
    if (q('li[id^="permalink_"]')) return J.toast('Success', 'リンクをコピーしました');
    if (q('li[id^="copy_"]')) return J.toast('Success', '本文をコピーしました');
    if ((m = q('li[id^="delete_post_"]'))) { delPost = (m.id.match(/[a-z0-9]{26}/) || [])[0]; return; }
    if (q('#deletePostModalButton') && delPost) { J.die(document.getElementById(`post_${delPost}`)); delPost = null; return; }
    if ((m = q('[id*="_flagIcon_"]'))) { const id = m.id; setTimeout(() => { const b = document.getElementById(id); b && J.toast('Success', /selected|active/.test(b.className) ? '保存しました' : '保存を外しました'); }, 500); }
  }, true);
  addEventListener('offline', () => root.classList.contains('jgk') && J.banner('ネットにつながっていません。書きかけの投稿は残っています。', 'NO SIGNAL', true));
  addEventListener('online', () => { if (!root.classList.contains('jgk')) return; J.bannerOff(); J.toast('Success', 'つながりました'); });
})();
