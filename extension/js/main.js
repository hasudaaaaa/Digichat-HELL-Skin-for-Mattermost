// 進行役: 画面の種類を見分け、Mattermost の変化に合わせて飾りと動きを出し入れする
(() => {
  'use strict';
  const J = window.JGK, { root, el, ic, esc } = J;
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const viewOf = (p) => (/^\/(login|signup|reset_password|should_verify|do_verify|access_problem|landing)/.test(p) ? 'login' : /^\/(admin_console|playbooks|boards|plug|oauth|error|mfa|select_team|create_team|terms)/.test(p) ? 'other' : 'main');

  J.lo.innerHTML = `<div id="jgk-lf" class="jgk-pd"><div id="jgk-me"></div></div><div id="jgk-new" class="jgk-pk"><button type="button" class="jgk-b">${ic('plus', 16)}投稿する</button></div>`;
  J.fg.innerHTML = `<div id="jgk-sw"></div><div id="jgk-bn" class="jgk-rd" role="alert"></div><div id="jgk-tw" role="status" aria-live="polite"></div><div id="jgk-scan"></div>`;
  J.sw = J.fg.querySelector('#jgk-sw'); J.bn = J.fg.querySelector('#jgk-bn'); J.tw = J.fg.querySelector('#jgk-tw');
  const lf = J.lo.querySelector('#jgk-lf'); J.tilt.set(lf, ['l', 12]);
  J.lo.querySelector('#jgk-new button').onclick = () => { const t = $('#post_textbox') || $('#reply_textbox'); if (t) { t.focus(); const f = t.closest('.AdvancedTextEditor'); if (f && !J.quiet()) f.animate([{ filter: 'brightness(2.2)' }, { filter: 'none' }], { duration: 500 }); } };

  // ---- 左下の自分の札
  function drawMe(u) {
    const name = u.nickname || [u.last_name, u.first_name].filter(Boolean).join(' ') || u.username;
    const m = J.lo.querySelector('#jgk-me');
    m.innerHTML = `<button type="button" title="自分のMEMBER FILEを開く"><span class="jgk-av"><img alt="" src="${esc(J.avatar(u))}"></span><span class="t"><b>${esc(name)}</b><small>@${esc(u.username)}</small></span></button><button type="button" class="g" aria-label="設定" title="設定">${ic('gear', 20)}</button>`;
    m.children[0].onclick = () => J.openMember?.({ id: u.id });
    m.children[1].onclick = () => $('#CustomizeYourExperienceTour button')?.click();
  }

  // ---- 選択中のチャンネルに吸い付く桃色の札
  const cur = J.bg.querySelector('#jgk-cur');
  function navCur(anim = true) {
    const side = $('#SidebarContainer'), a = side?.querySelector('.SidebarChannel.active .SidebarLink'), box = $('#sidebar-left');
    if (!a || !side || J.geo.sp) { cur.style.opacity = 0; return; }
    let y = 0, e = a; while (e && e !== side) { y += e.offsetTop; const p = e.offsetParent; for (let q = e.parentElement; q && q !== p; q = q.parentElement) y -= q.scrollTop; if (p && p !== side) y -= p.scrollTop; e = p; }
    if (!anim) cur.style.transition = 'none';
    cur.style.height = `${a.offsetHeight}px`; cur.style.transform = `translateY(${y}px)`;
    const inList = box?.contains(a), top = box ? box.offsetTop : 0;
    cur.style.opacity = inList && (y < top - 9 || y + a.offsetHeight > top + box.offsetHeight + 9) ? 0 : 1;
    if (!anim) { void cur.offsetWidth; cur.style.transition = ''; }
  }

  // ---- 上にさかのぼって読むとき、見出しを縮めて投稿を広く見せる
  const setMini = (v) => root.classList.toggle('jgk-mini', !J.geo.sp && (v || J.geo.short));
  // 画像の読み込みなどで勝手に縮まないよう、本人の操作の直後だけ縮める
  let touched = -9999; for (const n of ['wheel', 'pointerdown', 'pointermove', 'keydown', 'touchmove']) addEventListener(n, (e) => { if (n !== 'pointermove' || e.buttons) touched = performance.now(); }, { capture: true, passive: true });
  addEventListener('scroll', (e) => {
    const t = e.target; if (t.nodeType !== 1) return;
    if (t.matches('.post-list__dynamic')) { const d = t.scrollHeight - t.scrollTop - t.clientHeight; if (d > 240 && performance.now() - touched < 1500) setMini(true); else if (d < 4) setMini(false); }
    else if (t.closest('#sidebar-left')) navCur(false);
  }, true);
  J.onLayout = () => { if (J.geo.short) setMini(true); navCur(false); };

  // ---- 並べ替えのドラッグ中は傾きを外す（位置の計算が狂うため）
  let dn = null;
  addEventListener('mousedown', (e) => { dn = e.button === 0 && e.target.closest?.('#SidebarContainer,.team-sidebar') ? [e.clientX, e.clientY] : null; }, true);
  addEventListener('mousemove', (e) => { if (dn && !root.classList.contains('jgk-drag') && Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 3) { root.classList.add('jgk-drag'); J.pose(); } }, true);
  addEventListener('mouseup', () => { dn = null; setTimeout(() => root.classList.remove('jgk-drag'), 350); }, true);

  // ---- 窓: 赤い警告にするか、桃色にするか
  function modals() {
    for (const d of $$('.modal-dialog')) {
      const c = d.querySelector('.modal-content'); if (!c) continue;
      const bad = d.querySelector('.btn-danger,#deletePostModalButton');
      const small = !d.querySelector('.settings-table,.tabs,table,textarea');
      if (bad && small && !c.querySelector(':scope>.jgk-al')) {
        const del = /削除|アーカイブ|delete|archive/i.test(bad.textContent + (d.querySelector('.modal-title,h1')?.textContent || ''));
        d.dataset.jgkZone = 'red'; d.dataset.jgkAlert = '1'; c.append(J.alertDeco(del ? 'DANGER' : 'WARNING')); J.shake();
      } else if (!d.dataset.jgkZone) d.dataset.jgkZone = /UserSettings|category|Category|customStatus|CustomStatus|more-direct/i.test(d.className + (d.parentElement?.id || '')) ? 'pink' : 'blue';
    }
    const pop = $('.user-profile-popover'), row = pop?.querySelector('.user-popover__bottom-row-container');
    if (row && !row.querySelector('.jgk-mfb')) {
      const n = pop.querySelector('#userPopoverUsername')?.textContent.trim().replace(/^@/, '');
      if (n && J.openMember) { const b = el('button', { type: 'button', className: 'jgk-mfb btn btn-sm btn-tertiary' }, 'MEMBER FILE'); b.onclick = () => { J.openMember({ username: n }); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); }; row.append(b); }
    }
  }

  // ---- Mattermost の変化を見張る
  let path = '', title = '', view = '', seen = new Set(), queued = 0, settle = 0;
  const postIds = () => $$('#postListScrollContainer .post').map((p) => p.id);
  async function entered() { // チャンネルが切り替わった
    settle = performance.now() + 2500; setMini(false); J.sweep();
    for (let i = 0; i < 30; i++) { await new Promise((r) => setTimeout(r, 50)); if (!$('.post-list__dynamic .loading-screen') || i > 8) if (postIds().length) break; }
    seen = new Set(postIds()); J.rise(); settle = performance.now() + 900;
  }
  function sync() {
    queued = 0;
    const v = viewOf(location.pathname);
    if (v !== view) { const was = view; view = v; setView(v, was); }
    if (v !== 'main') return;
    const side = $('#SidebarContainer'), rhs = $('#sidebar-right'), find = $('#searchFormContainer');
    if (side) J.tilt.set(side, ['l', 12]);
    if (find && !J.geo.mid) J.tilt.set(find, ['r', 12]);
    if (rhs) { if (rhs.classList.contains('sidebar--right--expanded')) { J.tilt.delete(rhs); rhs.style.transform = ''; } else J.tilt.set(rhs, ['r', 12]); }
    const open = !!rhs && (rhs.classList.contains('is-open') || rhs.classList.contains('move--left'));
    if (open !== root.classList.contains('jgk-rhs')) { root.classList.toggle('jgk-rhs', open); if (open && !J.quiet()) rhs.animate([{ opacity: 0 }, { opacity: .8, offset: .4 }, { opacity: .35, offset: .55 }, { opacity: 1 }], 420); }
    navCur(); modals();
    const n1 = $$('#sidebar-left .SidebarChannel.unread').length, n2 = $$('#sidebar-left .badge').reduce((s, b) => s + (+b.textContent || 0), 0);
    J.bg.querySelector('#jgk-n1').textContent = n1; J.bg.querySelector('#jgk-n2').textContent = n2;
    const t = $('#channelHeaderTitle')?.textContent || '';
    if (t && t !== title) { title = t; J.scramble(t); }
    root.classList.toggle('jgk-nohead', !$('#channel-header'));
    if (location.pathname !== path) { path = location.pathname; entered(); }
    else if (performance.now() > settle) {
      const ids = postIds(), last = ids[ids.length - 1];
      if (last && !seen.has(last)) { const box = $('.post-list__dynamic'); if (box && box.scrollHeight - box.scrollTop - box.clientHeight < 300 && seen.size) J.drop(document.getElementById(last)); }
      ids.forEach((i) => seen.add(i));
    }
  }
  const poke = () => { if (!queued) queued = setTimeout(sync, 60); };

  const info = async () => {
    const u = await J.loadMe(); drawMe(u);
    const o = { id: u.username };
    try {
      const [teams, un] = await Promise.all([J.api('/users/me/teams'), J.api('/users/me/teams/unread')]);
      const seg = location.pathname.split('/')[1], tm = teams.find((x) => x.name === seg) || teams[0];
      o.unread = un.reduce((s, x) => s + (x.msg_count || 0), 0);
      if (tm) o.channels = (await J.api(`/users/me/teams/${tm.id}/channels`)).length;
    } catch (e) { console.warn('[jgk]', e); }
    return o;
  };
  async function setView(v, was) {
    const on = J.cfg.on && v !== 'other';
    root.classList.toggle('jgk', on); root.dataset.jgkView = v;
    if (!on) { root.classList.remove('jgk-out'); return; }
    if (v === 'login') { root.classList.add('jgk-out'); return; }
    // 起動画面はタブごとに最初の1回（ログイン直後も）
    let first = was === 'login'; try { first ||= !sessionStorage.jgkBooted; sessionStorage.jgkBooted = '1'; } catch { /* 保存できなければ毎回出さない */ }
    const p = info(); p.catch(() => {});
    if (first && J.cfg.boot && J.boot && !J.quiet()) { root.classList.add('jgk-out'); try { await J.boot(p); } catch (e) { console.error('[jgk]', e); } }
    if (view !== 'main') return;
    root.classList.remove('jgk-out'); J.replay(root, 'jgk-in'); setTimeout(() => root.classList.remove('jgk-in'), 1500);
    J.sweep(); J.rise(); J.scramble(title);
  }

  J.onCfg((c) => { root.classList.toggle('jgk-hush', c.hush); J.fg.querySelector('#jgk-scan').hidden = !c.scan; if (view) { root.classList.toggle('jgk', c.on && view !== 'other'); if (!c.on) root.classList.remove('jgk-out'); } if (!c.on) for (const e of J.tilt.keys()) e.style.transform = ''; });
  J.ready.then(() => {
    // 日本語と見出しの字体は Google Fonts から（プロトタイプと同じ読み方）
    root.append(el('link', { rel: 'stylesheet', referrerPolicy: 'no-referrer', href: 'https://fonts.googleapis.com/css2?family=Quantico:wght@700&family=Zen+Dots&family=Zen+Kaku+Gothic+New:wght@400;500;700&display=swap' }));
    root.append(J.bg, J.lo, J.fg); J.applyCfg(); J.startFrame();
    const start = () => { new MutationObserver(poke).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); sync(); setInterval(poke, 1000); };
    document.body ? start() : new MutationObserver((_, o) => { if (document.body) { o.disconnect(); start(); } }).observe(root, { childList: true });
  });
})();
