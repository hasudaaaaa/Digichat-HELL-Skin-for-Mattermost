// 共通の土台。ほかのファイルは window.JGK を通してやり取りする（content script の隔離環境内だけで有効）
(() => {
  'use strict';
  const DEFAULTS = { on: true, hush: false, scan: true, boot: true, tilt: true, amp: 1, spd: 1, fade: 0.8 };
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const root = document.documentElement;
  const listeners = new Set();
  const P={tl:'M3 4h18v16H3zM3 9h18M9 9v11',user:'M20 21a8 8 0 0 0-16 0M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10',bell:'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4',grid:'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',plus:'M12 5v14M5 12h14',bm:'M19 21l-7-5-7 5V4h14z',hash:'M4 9h16M4 15h16M10 3L8 21M16 3l-2 18',lock:'M4 11h16v10H4zM7 11V7a5 5 0 0 1 10 0v4',users:'M16 21a6 6 0 0 0-13 0M9.500 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21a6 6 0 0 0-5-6M16 3a4 4 0 0 1 0 8',gear:'M4 6h9M19 6h1M4 12h2M12 12h8M4 18h9M19 18h1M16 6m-3 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0M9 12m-3 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0M16 18m-3 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0',find:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M21 21l-5-5',msg:'M8 20a9 9 0 1 0-4-4l-2 6z',file:'M14 2H5v20h14V7zM14 2v5h5M9 13h6M9 17h6',img:'M3 4h18v16H3zM3 16l5-5 4 4 3-3 6 6M8.500 9h.01',play:'M7 4l13 8-13 8z',pau:'M8 5v14M16 5v14',vol:'M11 5L6 9H2v6h4l5 4zM15.500 8.500a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14',dwn:'M12 4v11M7 11l5 5 5-5M4 20h16',clip:'M21 11l-9 9a6 6 0 0 1-8-8l9-9a4 4 0 0 1 6 6l-9 9a2 2 0 0 1-3-3l8-8',pin:'M12 17v5M8 4h8M9 4v7l-3 3v3h12v-3l-3-3V4',quo:'M9 7H4v6h5V7zM9 13c0 3-2 4-4 4M20 7h-5v6h5V7zM20 13c0 3-2 4-4 4',bold:'M6 12h8a4 4 0 0 1 0 8H7V4h6a4 4 0 0 1 0 8',ital:'M19 4h-9M14 20H5M15 4L9 20',code:'M16 18l6-6-6-6M8 6l-6 6 6 6',list:'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',link:'M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1.500 1.500M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1.500-1.500',pen:'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',ok:'M5 13l5 5L20 7',more:'M5 12h.01M12 12h.01M19 12h.01',x:'M18 6L6 18M6 6l12 12',globe:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18',info:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 11v5M12 8h.01',smilep:'M20.500 11.500a8.600 8.600 0 1 1-8-8M8 14s1.300 2 4 2 4-2 4-2M9 9.500h.01M14.500 9.500h.01M19 2v6M16 5h6',smile:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M8 14s1.500 2 4 2 4-2 4-2M9 9h.01M15 9h.01'};
  const JGK = {
    BUILD: '0.1.1',
    cfg: { ...DEFAULTS },
    DEFAULTS, calm, root, P,
    // 動きを止めるべきとき true（OSの「視差効果を減らす」か、ひかえめモード）
    quiet: () => calm || JGK.cfg.hush,
    wait: (ms) => new Promise((r) => setTimeout(r, JGK.quiet() ? 0 : ms)),
    esc: (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt()};`),
    ic: (n, z) => `<svg class="jgk-ic" viewBox="0 0 24 24" aria-hidden="true"${z ? ` style="width:${z}px;height:${z}px"` : ''}><path d="${P[n]}"/></svg>`,
    tri: '<svg class="jgk-tri" viewBox="0 0 20 19" aria-hidden="true"><path d="M10 1.500L19 17.500H1Z"/><path class="f" d="M9 7h2l-.4 5h-1.200zM9.100 13.300h1.800v1.800H9.100z"/></svg>',
    el(tag, props = {}, html = '') {
      const e = document.createElement(tag);
      for (const [k, v] of Object.entries(props)) k in e && k !== 'style' ? (e[k] = v) : e.setAttribute(k, v);
      if (html) e.innerHTML = html;
      return e;
    },
    // クラスを付け直してアニメーションを最初から再生する
    replay(e, c) { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); },
    onCfg(fn) { listeners.add(fn); },
    // 同じサーバーのAPIを、ログイン中の本人の権限で呼ぶ
    async api(path, body) {
      const token = (document.cookie.match(/(?:^|; )MMCSRF=([^;]+)/) || [])[1];
      const r = await fetch(`/api/v4${path}`, {
        method: body ? 'POST' : 'GET',
        credentials: 'same-origin',
        headers: { 'X-Requested-With': 'XMLHttpRequest', ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { 'X-CSRF-Token': token } : {}) },
        body: body ? JSON.stringify(body) : undefined,
      });
      if (!r.ok) throw new Error(`${r.status} ${path}`);
      return r.json();
    },
    me: null,
    loadMe: () => (JGK._me ||= JGK.api('/users/me').then((u) => (JGK.me = u)).catch((e) => { JGK._me = null; throw e; })),
    avatar: (u) => `/api/v4/users/${u.id}/image?_=${u.last_picture_update || 0}`,
  };
  window.JGK = JGK;

  // 起動の一瞬に元の画面が見えないよう、設定を読む前に印を付けておく
  root.classList.add('jgk');
  root.dataset.jgkBuild = JGK.BUILD;
  // 自前の要素。bg は Mattermost の後ろ、fg は手前
  JGK.bg = JGK.el('div', { id: 'jgk-bg', ariaHidden: 'true' });
  JGK.fg = JGK.el('div', { id: 'jgk-fg' });
  // 窓より下に置く自前の部品（自分の札と投稿ボタン）
  JGK.lo = JGK.el('div', { id: 'jgk-lo' });

  const apply = () => { listeners.forEach((fn) => { try { fn(JGK.cfg); } catch (e) { console.error('[jgk]', e); } }); };
  JGK.ready = chrome.storage.local.get('cfg').then(({ cfg }) => { Object.assign(JGK.cfg, cfg); });
  chrome.storage.onChanged.addListener((c) => { if (c.cfg) { Object.assign(JGK.cfg, DEFAULTS, c.cfg.newValue); apply(); } });
  JGK.applyCfg = apply;
})();
