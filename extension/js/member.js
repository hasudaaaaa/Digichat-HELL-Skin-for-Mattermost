// メンバーファイル（プロトタイプの「member deck」）。JGK.openMember({id} | {username}) で開く
// 表示する値はすべて Mattermost の API から取った実データ
(() => {
  'use strict';
  const JGK = window.JGK;
  const E = (s) => JGK.esc(s ?? '');
  const DAY = 864e5, SPAN = 30, MAXP = 5, PER = 100;
  const DW = '月火水木金土日';
  const FAIL = '<p class="jgk-mf-msg">取得できませんでした</p>';
  const LOAD = '<p class="jgk-mf-msg jgk-mf-ld">LOADING</p>';

  // 積んでいる装備の6軸。steps は「この値以上でレベル1..5」（0件はレベル0）
  // 30日ぶんなので、おおよそ対数の刻み。夜型は 22:00〜5:00 の投稿の割合
  const AXES = [
    { code: 'PST', name: '投稿', steps: [1, 10, 30, 100, 300], val: (s) => s.n, text: (v) => `${v}件` },
    { code: 'REP', name: '返信', steps: [1, 5, 20, 60, 150], val: (s) => s.replies, text: (v) => `${v}件` },
    { code: 'RCT', name: '反応', steps: [1, 5, 20, 60, 200], val: (s) => s.reacts, text: (v) => `${v}個` },
    { code: 'FIL', name: '添付', steps: [1, 3, 10, 30, 80], val: (s) => s.files, text: (v) => `${v}個` },
    { code: 'CHN', name: '範囲', steps: [1, 3, 6, 10, 15], val: (s) => s.channels, text: (v) => `${v}チャンネル` },
    { code: 'NGT', name: '夜型', steps: [1e-9, .1, .2, .35, .5], val: (s) => s.night, text: (v) => `${Math.round(v * 100)}%` },
  ];

  // よく使われる標準絵文字だけ Unicode にする。ほかはカスタム絵文字の画像か :name:
  const EMOJI = new Map(Object.entries({
    '+1': '👍', thumbsup: '👍', '-1': '👎', thumbsdown: '👎', heart: '❤️', smile: '😄', smiley: '😃', grinning: '😀', joy: '😂', rofl: '🤣', laughing: '😆', sweat_smile: '😅', sob: '😭', cry: '😢', fire: '🔥', tada: '🎉', eyes: '👀', pray: '🙏', raised_hands: '🙌', clap: '👏', ok_hand: '👌', ok: '🆗', white_check_mark: '✅', heavy_check_mark: '✔️', x: '❌', o: '⭕', 100: '💯', sparkles: '✨', star: '⭐', thinking: '🤔', thinking_face: '🤔', wave: '👋', muscle: '💪', rocket: '🚀', bow: '🙇', person_bowing: '🙇', sweat_drops: '💦', sweat: '😓', skull: '💀', coffee: '☕', heart_eyes: '😍', blush: '😊', wink: '😉', relaxed: '☺️', slightly_smiling_face: '🙂', upside_down_face: '🙃', sunglasses: '😎', scream: '😱', angry: '😠', rage: '😡', sleeping: '😴', zzz: '💤', innocent: '😇', partying_face: '🥳', pleading_face: '🥺', face_holding_back_tears: '🥹', melting_face: '🫠', saluting_face: '🫡', point_up: '☝️', point_right: '👉', point_left: '👈', v: '✌️', crossed_fingers: '🤞', handshake: '🤝', bulb: '💡', warning: '⚠️', question: '❓', exclamation: '❗', heavy_plus_sign: '➕', memo: '📝', pencil: '📝', art: '🎨', musical_note: '🎵', video_game: '🎮', computer: '💻', bug: '🐛', fish: '🐟', ramen: '🍜', sushi: '🍣', beer: '🍺', beers: '🍻', cake: '🍰', birthday: '🎂', sunny: '☀️', snowman: '⛄', christmas_tree: '🎄', confetti_ball: '🎊', crown: '👑', trophy: '🏆', gift: '🎁', purple_heart: '💜', blue_heart: '💙', green_heart: '💚', yellow_heart: '💛', broken_heart: '💔', two_hearts: '💕', sparkling_heart: '💖', smiling_face_with_tear: '🥲', neutral_face: '😐', expressionless: '😑', flushed: '😳', confused: '😕', disappointed: '😞', relieved: '😌', yum: '😋', stuck_out_tongue: '😛', grin: '😁', hugging_face: '🤗', face_with_rolling_eyes: '🙄', see_no_evil: '🙈', man_bowing: '🙇‍♂️', woman_bowing: '🙇‍♀️', raising_hand: '🙋', arrow_up: '⬆️', arrow_down: '⬇️', arrow_right: '➡️',
  }));

  // ---- 取得と集計
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const dayStart = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const sum = (a) => a.reduce((x, y) => x + y, 0);

  async function findTeam() {
    const teams = await JGK.api('/users/me/teams');
    const seg = location.pathname.split('/')[1];
    return teams.find((t) => t.name === seg) || teams[0];
  }

  async function fetchPosts(team, user) {
    const all = new Map();
    const body = {
      terms: `from:${user.username} after:${ymd(new Date(Date.now() - 31 * DAY))}`,
      is_or_search: false, time_zone_offset: -new Date().getTimezoneOffset() * 60,
      include_deleted_channels: false, per_page: PER,
    };
    let truncated = false, full = false;
    for (let page = 0; page < MAXP; page++) {
      const r = await JGK.api(`/teams/${team.id}/posts/search`, { ...body, page });
      const ids = r.order || [];
      let added = 0;
      for (const id of ids) if (!all.has(id) && r.posts[id]) { all.set(id, r.posts[id]); added++; }
      // 満杯のページの次が空なら、サーバー側で打ち切られた可能性がある
      if (!added) { truncated = full; break; }
      if (ids.length < PER) break;
      full = true;
      if (page === MAXP - 1) truncated = true;
    }
    return { posts: [...all.values()], truncated };
  }

  function stats(posts, user, truncated) {
    const today = dayStart(Date.now());
    const s = {
      n: 0, replies: 0, reacts: 0, files: 0, channels: 0, night: 0, truncated,
      p: Array(SPAN).fill(0), q: Array(SPAN).fill(0), dates: [],
      grid: [...Array(7)].map(() => Array(6).fill(0)), emoji: new Map(),
    };
    for (let i = 0; i < SPAN; i++) { const d = new Date(today); d.setDate(d.getDate() - (SPAN - 1 - i)); s.dates.push(d); }
    const chans = new Set();
    let night = 0;
    for (const p of posts) {
      if (p.user_id && p.user_id !== user.id) continue;
      if (String(p.type || '').startsWith('system_') || p.delete_at) continue;
      const i = SPAN - 1 - Math.round((today - dayStart(p.create_at)) / DAY);
      if (i < 0 || i >= SPAN) continue;
      const d = new Date(p.create_at), h = d.getHours();
      s.n++; s.p[i]++;
      if (p.root_id) s.replies++;
      s.files += (p.file_ids || p.metadata?.files || []).length;
      chans.add(p.channel_id);
      if (h >= 22 || h < 5) night++;
      s.grid[(d.getDay() + 6) % 7][h >> 2]++;
      for (const r of p.metadata?.reactions || []) {
        if (r.user_id === user.id) continue;   // 自分で付けたぶんは「もらった反応」にしない
        s.reacts++; s.q[i]++;
        s.emoji.set(r.emoji_name, (s.emoji.get(r.emoji_name) || 0) + 1);
      }
    }
    s.channels = chans.size;
    s.night = s.n ? night / s.n : 0;
    return s;
  }

  // ---- 各ウィンドウの中身
  // レーダーの頂点。中心(80,80)、i番目の軸、半径r
  const pt = (i, r) => `${(80 + r * Math.sin(i * Math.PI / 3)).toFixed(1)} ${(80 - r * Math.cos(i * Math.PI / 3)).toFixed(1)}`;
  const ring = (r) => [0, 1, 2, 3, 4, 5].map((i) => pt(i, r)).join('L');

  function loadout(s) {
    const lv = AXES.map((a) => { const v = a.val(s); return { ...a, v, l: a.steps.filter((t) => v >= t).length }; });
    return `<svg class="jgk-mf-hx" viewBox="-14 -14 188 188" aria-hidden="true"><g fill="none" stroke="var(--n)">${[1, 2, 3, 4, 5].map((i) => `<path stroke-opacity="${i === 5 ? .9 : .35}" d="M${ring(i * 14.4)}Z"/>`).join('')}${[0, 1, 2].map((i) => `<path stroke-opacity=".35" d="M${pt(i, 72)}L${pt(i + 3, 72)}"/>`).join('')}</g><path class="jgk-mf-v2" d="M${lv.map((a, i) => pt(i, a.l * 14.4)).join('L')}Z"/>${lv.map((a, i) => { const [x, y] = pt(i, 86).split(' '); return `<text x="${x}" y="${+y + 4}">${a.code}</text>`; }).join('')}</svg>
    <ul>${lv.map((a) => `<li title="${a.name} ${a.text(a.v)}" aria-label="${a.name} 5段階の${a.l}、${a.text(a.v)}"><small class="jgk-mf-num">${a.code}</small><span>${a.name}</span><em>${[1, 2, 3, 4, 5].map((j) => `<u class="${j <= a.l ? (a.l === 5 ? 'jgk-mf-f jgk-mf-mx' : 'jgk-mf-f') : ''}"></u>`).join('')}</em></li>`).join('')}</ul>`;
  }

  function signal(s) {
    const now = new Date(), nd = (now.getDay() + 6) % 7, nb = now.getHours() >> 2;
    const max = Math.max(1, ...s.grid.flat());
    const level = (v) => (v ? Math.ceil(v / max * 4) : 0);
    const l = level(s.grid[nd][nb]);
    return `<div class="jgk-mf-sg"><i></i>${[0, 4, 8, 12, 16, 20].map((h) => `<small class="jgk-mf-num">${pad(h)}</small>`).join('')}${s.grid.map((row, d) => `<b>${DW[d]}</b>` + row.map((v, b) => `<u data-l="${level(v)}"${d === nd && b === nb ? ' class="jgk-mf-now"' : ''} title="${DW[d]}曜 ${b * 4}〜${b * 4 + 4}時 ${v}件"></u>`).join('')).join('')}</div>
    <p class="jgk-mf-nw"><span class="jgk-mf-num">NOW</span>${['圏外', 'かすか', '弱い', 'つながる', '強い'][l]}<em>${[1, 2, 3, 4].map((i) => `<u class="${i <= l ? 'jgk-mf-f' : ''}"></u>`).join('')}</em></p>`;
  }

  function echo(s) {
    const top = [...s.emoji].sort((a, b) => b[1] - a[1]).slice(0, 3);
    if (!top.length) return '<p class="jgk-mf-msg">まだ反響はありません</p>';
    return top.map(([name, c], i) => {
      const pc = Math.round(c / s.reacts * 100), u = EMOJI.get(name);
      return `<div class="jgk-mf-eo" title=":${E(name)}: ${c}個"><span data-emoji="${E(name)}"${u ? '' : ' class="jgk-mf-en"'}>${u || `:${E(name)}:`}</span><em style="--v:${pc}%;--i:${i}"></em><b class="jgk-mf-num">${pc}<small>%</small></b></div>`;
    }).join('');
  }

  // 一覧にない絵文字はカスタム絵文字の画像を探す
  function customEmoji(box) {
    box.querySelectorAll('.jgk-mf-en').forEach(async (el) => {
      try {
        const e = await JGK.api(`/emoji/name/${encodeURIComponent(el.dataset.emoji)}`);
        const img = JGK.el('img', { alt: `:${el.dataset.emoji}:`, src: `/api/v4/emoji/${encodeURIComponent(e.id)}/image` });
        img.onload = () => { el.textContent = ''; el.classList.remove('jgk-mf-en'); el.append(img); };
      } catch { /* 標準絵文字など。:name: のまま */ }
    });
  }

  function pulse(s) {
    const mp = Math.max(1, ...s.p), mq = Math.max(1, ...s.q);
    const def = s.truncated ? `直近${s.n}件から集計` : '30日前 → きょう';
    return `<p class="jgk-mf-rd2"><span>投稿<b class="jgk-mf-num">${sum(s.p)}</b></span><span class="jgk-mf-k2">もらったリアクション<b class="jgk-mf-num">${sum(s.q)}</b></span><small data-d="${def}">${def}</small></p>
    <div class="jgk-mf-pb">${s.p.map((v, i) => `<i data-t="${s.dates[i].getMonth() + 1}/${s.dates[i].getDate()}　投稿 ${v}　リアクション ${s.q[i]}" style="--i:${i}"><u style="height:${v / mp * 100}%"></u><s style="height:${s.q[i] / mq * 100}%"></s></i>`).join('')}</div>`;
  }

  const fullName = (u) => `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.nickname || u.username;

  function customStatus(u) {
    try {
      const c = JSON.parse(u.props?.customStatus || 'null');
      if (!c) return '';
      const t = c.expires_at ? Date.parse(c.expires_at) : 0;
      if (t > 0 && t < Date.now()) return '';
      return [EMOJI.get(c.emoji) || '', c.text || ''].join(' ').trim();
    } catch { return ''; }
  }

  function dossier(u, status) {
    const d = u.create_at ? new Date(u.create_at) : null;
    const st = { online: 'オンライン', away: '離席中', dnd: '取り込み中', offline: 'オフライン' }[status?.status];
    const rows = [
      ['役職', u.position],
      ['ニックネーム', u.nickname],
      ['参加日', d && `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())}`],
      ['状態', [st, customStatus(u)].filter(Boolean).join(' ・ ')],
    ].filter((r) => r[1]);
    return rows.map(([k, v]) => `<div class="jgk-mf-dr2"><b>${k}</b><span title="${E(v)}">${E(v)}</span></div>`).join('');
  }

  // 縦書き名の横幅の見積もり（文字ごとの太さ）
  const vlen = (t) => [...t.toUpperCase()].reduce((a, c) => a + ('MW@'.includes(c) ? 1.5 : 'I1.'.includes(c) ? .6 : 1), 0);

  function optic(u) {
    return `<div class="jgk-mf-por" role="img" aria-label="アイコン"><img alt="" src="${E(JGK.avatar(u))}">${JGK.quiet() ? '' : '<canvas aria-hidden="true"></canvas>'}<i></i></div>
    <div class="jgk-mf-vid" aria-hidden="true" style="--len:${Math.max(vlen(u.username), 3)}">${E(u.username.toUpperCase())}</div>
    <button type="button" class="jgk-mf-hid" data-a="cp" data-id="${E(u.username)}" aria-label="ユーザー名をコピー"><span>@${E(u.username)}</span><small>コピー</small></button>`;
  }

  // アイコン画像そのものから網点を作る（開いた直後だけ見えて、写真に切り替わる）
  async function halftone(box) {
    const img = box.querySelector('img'), cv = box.querySelector('canvas');
    if (!img || !cv) return;
    try {
      await img.decode();
      const w = cv.clientWidth, h = cv.clientHeight, g = 4.4;
      if (!w || !h) return;
      const cols = Math.ceil(w / g), rows = Math.ceil(h / g);
      const off = document.createElement('canvas');
      off.width = cols; off.height = rows;
      const o = off.getContext('2d', { willReadFrequently: true });
      const k = Math.max(cols / img.naturalWidth, rows / img.naturalHeight);
      o.drawImage(img, (cols - img.naturalWidth * k) / 2, (rows - img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k);
      const px = o.getImageData(0, 0, cols, rows).data;
      cv.width = w * 2; cv.height = h * 2;
      const x = cv.getContext('2d');
      x.scale(2, 2); x.fillStyle = '#bfe0ff'; x.shadowColor = '#2f9bff'; x.shadowBlur = 6;
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const n = (j * cols + i) * 4;
        const b = (px[n] * .299 + px[n + 1] * .587 + px[n + 2] * .114) / 255 * (px[n + 3] / 255);
        if (b <= .1) continue;
        const r = g * .47 * Math.sqrt(b);
        x.fillRect(i * g + g / 2 - r, j * g + g / 2 - r, r * 2, r * 2);
      }
      cv.classList.add('jgk-mf-dot');
      img.classList.add('jgk-mf-pfi');
    } catch { cv.remove(); }
  }

  // ---- 背景の回転するネットワーク
  const NET = (() => {
    const N = 96;
    const P = [...Array(N)].map((_, i) => { const y = 1 - 2 * (i + .5) / N, a = i * 2.39996, q = Math.sqrt(1 - y * y), R = i % 4 ? 1 : .55; return [q * Math.cos(a) * R, y * R, q * Math.sin(a) * R]; });
    const edges = [];
    P.forEach((p, i) => { P.map((q, j) => [j, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])]).filter((z) => z[0] > i && z[1] < .42).slice(0, 3).forEach((z) => edges.push([i, z[0]])); });
    return { P, edges };
  })();

  function network(cv, still) {
    const g = cv.getContext('2d'), W = 820, H = 742, R = 330, { P, edges } = NET;
    let t0 = 0, last = 0;
    const frame = (n) => {
      if (!cv.isConnected) return;
      if (!still) requestAnimationFrame(frame);
      t0 ||= n;
      if (n - last < 30) return;
      last = n;
      const e = still ? 9 : (n - t0) / 1000, d = Math.min(1, e / 1.9), z0 = (1 - d) ** 3;
      const a = e * .11 * (JGK.cfg.spd ?? 1), b = .35 + Math.sin(e * .17) * .12, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
      g.clearRect(0, 0, W, H);
      const Q = P.map((p) => { const x = p[0] * ca + p[2] * sa, z = p[2] * ca - p[0] * sa, y = p[1] * cb - z * sb, z2 = p[1] * sb + z * cb, k = 2.6 / (2.6 + z2 - z0 * 2.2); return [W / 2 + x * R * k, H / 2 + y * R * k, z2, k > 0 ? k : 0]; });
      g.lineWidth = 1;
      edges.forEach(([i, j]) => { const p = Q[i], q = Q[j]; if (!p[3] || !q[3]) return; g.strokeStyle = `rgba(95,220,235,${(.5 - .3 * (p[2] + q[2]) / 2).toFixed(3)})`; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); });
      if (!still) for (let m = 0; m < 9; m++) {
        const [i, j] = edges[(m * 17 + ((e * .6 + m * .37) | 0) * 5) % edges.length], f = (e * .6 + m * .37) % 1, p = Q[i], q = Q[j];
        if (!p[3] || !q[3]) continue;
        g.fillStyle = '#eaffff'; g.fillRect(p[0] + (q[0] - p[0]) * f - 1.5, p[1] + (q[1] - p[1]) * f - 1.5, 3, 3);
      }
      Q.forEach((p) => { if (!p[3]) return; g.fillStyle = `rgba(170,245,255,${(.62 - .4 * p[2]).toFixed(3)})`; const w = 2.4 * p[3]; g.fillRect(p[0] - w / 2, p[1] - w / 2, w, w); });
      [[.62, .7, 1], [1.02, .42, -1], [1.12, .4, 1]].forEach(([u, al, dr], i) => {
        g.strokeStyle = `rgba(95,220,235,${al})`; g.lineWidth = i === 1 ? 6 : 1; g.setLineDash(i === 1 ? [2, 11] : [120, 34, 14, 34]); g.lineDashOffset = e * dr * 16;
        g.beginPath(); g.ellipse(W / 2, H / 2, R * u * (1 + z0 * 2), R * u * .36 * (1 + z0 * 2), -.2 + i * .13, 0, 7); g.stroke();
      });
      g.setLineDash([]);
      if (d < 1) for (let m = 0; m < 70; m++) {
        const an = m * 2.39996, u = (m * .618 + e * 1.5) % 1, r1 = 30 + u * u * 560, r2 = r1 + 18 + u * 120;
        g.strokeStyle = `rgba(200,250,255,${((1 - d) * .8 * u).toFixed(3)})`; g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(W / 2 + Math.cos(an) * r1, H / 2 + Math.sin(an) * r1); g.lineTo(W / 2 + Math.cos(an) * r2, H / 2 + Math.sin(an) * r2); g.stroke();
      }
    };
    requestAnimationFrame(frame);
  }

  // 見出しの文字化け→復号
  const GL = 'アイウエオカキクケコサシスセソ0123456789ABCDEF/_<>';
  function decode(deck) {
    deck.querySelectorAll('.jgk-mf-wn').forEach((w, n) => w.querySelectorAll('header b,header span').forEach((el) => {
      const f = el.textContent;
      el.setAttribute('aria-label', f);
      let c = 0;
      const T = setInterval(() => {
        if (!el.isConnected) return clearInterval(T);
        c++;
        const k = Math.max(0, c - 6 - n * 3);
        el.textContent = k >= f.length ? f : f.slice(0, k) + [...f.slice(k)].map(() => GL[Math.random() * GL.length | 0]).join('');
        if (k >= f.length) clearInterval(T);
      }, 42);
    }));
  }

  // ---- 組み立て
  const WIN = [
    ['op', '01', 'OPTIC', '視認データ'],
    ['lo', '02', 'LOADOUT', '直近30日の活動'],
    ['do', '03', 'DOSSIER', '身元'],
    ['si', '04', 'SIGNAL', '電波の強い時刻'],
    ['ec', '05', 'ECHO', '返ってきた反響'],
    ['pu', '06', 'PULSE', '30日の脈'],
  ];
  const win = ([k, no, t, sub]) => `<section class="jgk-mf-wn jgk-mf-w-${k}" aria-label="${t} ${sub}"><div class="jgk-mf-fl"><i class="jgk-mf-gh"></i><i class="jgk-mf-pl"><b></b></i><header><b>${t}</b><span>${sub}</span><small class="jgk-mf-num">${no}</small></header><div class="jgk-mf-bd2" data-k="${k}">${LOAD}</div></div></section>`;
  const WIRE = `<svg class="jgk-mf-wr2" viewBox="0 0 683 730" preserveAspectRatio="none" aria-hidden="true"><g fill="none"><path d="M120 150H200L236 116H470M140 290V330L160 352V420M250 200H300L330 232V330H480M480 330V480L440 520V640M160 440V560L190 590V640M600 130V250"/><path class="jgk-mf-ru" pathLength="100" d="M120 150H200L236 116H470"/><path class="jgk-mf-ru" pathLength="100" d="M140 290V330L160 352V420V560L190 590V640"/><path class="jgk-mf-ru" pathLength="100" d="M250 200H300L330 232V330H480V480L440 520V640"/></g></svg>`;

  let cur = null;   // いま開いている1枚

  function open(arg) {
    cur?.close(true);
    const quiet = JGK.quiet();
    const back = document.activeElement;
    const root = JGK.el('div', { id: 'jgk-mf', className: quiet ? 'jgk-mf-hush' : '' },
      `<div class="jgk-mf-fit"><div class="jgk-mf-md" role="dialog" aria-modal="true" aria-label="MEMBER FILE">
        <i class="jgk-mf-frame"></i>
        <h2><span class="jgk-mf-ttl">MEMBER FILE</span><span class="jgk-mf-name"></span><button type="button" class="jgk-mf-x" data-a="shut" aria-label="閉じる">${JGK.ic('x')}</button></h2>
        <div class="jgk-mf-dk${quiet ? '' : ' jgk-mf-in'}"><canvas class="jgk-mf-ntw" width="820" height="742" aria-hidden="true"></canvas>${WIRE}${WIN.map(win).join('')}</div>
        <div class="jgk-mf-ft"><button type="button" class="jgk-mf-dm" data-a="dm" hidden>DMを送る</button></div>
        <i class="jgk-mf-hz"></i>
      </div></div>`);
    const fitBox = root.firstElementChild, md = fitBox.firstElementChild, deck = root.querySelector('.jgk-mf-dk');
    const body = (k) => root.querySelector(`.jgk-mf-bd2[data-k="${k}"]`);
    const put = (k, html) => { body(k).innerHTML = html; };
    let scale = 1, alive = true, user = null, team = null, drag = null, down = null, blurOff = null;
    const offs = [];
    const on = (t, ev, fn, opt) => { t.addEventListener(ev, fn, opt); offs.push(() => t.removeEventListener(ev, fn, opt)); };

    const fit = () => {
      scale = Math.min(1, (innerWidth - 16) / md.offsetWidth, (innerHeight - 16) / md.offsetHeight);
      fitBox.style.transform = `translate(-50%,-50%) scale(${scale})`;
    };
    const unfocus = () => {
      deck.classList.remove('jgk-mf-foc');
      deck.querySelectorAll('.jgk-mf-wn.jgk-mf-on').forEach((w) => w.classList.remove('jgk-mf-on'));
    };

    const self = {
      close(now) {
        if (!alive) return;
        alive = false;
        offs.forEach((f) => f());
        if (cur === self) cur = null;
        if (now || JGK.quiet()) root.remove();
        else { root.classList.add('jgk-mf-cl'); setTimeout(() => root.remove(), 230); }
        if (!now && back?.isConnected) back.focus?.({ preventScroll: true });
      },
    };
    cur = self;

    deck.style.setProperty('--amp', JGK.cfg.amp ?? 1);
    JGK.fg.append(root);
    fit();
    root.querySelector('.jgk-mf-x').focus({ preventScroll: true });
    if (quiet) network(deck.querySelector('.jgk-mf-ntw'), true);
    else { network(deck.querySelector('.jgk-mf-ntw'), false); decode(deck); }

    on(window, 'resize', fit);
    on(window, 'popstate', () => self.close());
    // 開いている間のキー入力は Mattermost に渡さない（Tab・Enter などの標準動作は残る）
    on(window, 'keydown', (e) => {
      if (e.ctrlKey || e.metaKey) return;
      e.stopImmediatePropagation();
      if (e.key === 'Escape') {
        e.preventDefault();
        if (deck.classList.contains('jgk-mf-foc')) unfocus(); else self.close();
      } else if (e.key === 'Tab') {
        const f = [...root.querySelectorAll('button:not([hidden])')], i = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length]?.focus();
      }
    }, true);

    on(root, 'pointerdown', (e) => {
      down = { x: e.clientX, y: e.clientY, t: e.target };
      const w = e.target.closest('.jgk-mf-wn');
      if (!w) return;
      deck.querySelectorAll('.jgk-mf-wn.jgk-mf-top').forEach((x) => x !== w && x.classList.remove('jgk-mf-top'));
      w.classList.add('jgk-mf-top');
      const bar = e.target.closest('.jgk-mf-pb i');
      if (bar) w.querySelector('.jgk-mf-rd2 small').textContent = bar.dataset.t;
      if (e.pointerType === 'mouse' && e.button === 0 && e.target.closest('header')) {
        drag = { w, x: e.clientX, y: e.clientY };
        w.classList.add('jgk-mf-dg');
        root.setPointerCapture(e.pointerId);
        e.preventDefault();
      }
    });
    on(root, 'pointermove', (e) => {
      if (drag) {
        drag.w.style.setProperty('--dx', `${(e.clientX - drag.x) / scale}px`);
        drag.w.style.setProperty('--dy', `${(e.clientY - drag.y) / scale}px`);
        return;
      }
      if (!e.target.closest('.jgk-mf-dk')) return;
      if (e.pointerType === 'mouse' && !JGK.quiet() && JGK.cfg.tilt !== false) {
        const b = deck.getBoundingClientRect();
        deck.style.setProperty('--mx', ((e.clientX - b.left) / b.width - .5).toFixed(3));
        deck.style.setProperty('--my', ((e.clientY - b.top) / b.height - .5).toFixed(3));
      }
      const note = deck.querySelector('.jgk-mf-rd2 small');
      if (note) note.textContent = e.target.closest('.jgk-mf-pb i')?.dataset.t ?? note.dataset.d;
    });
    // つまんだウィンドウは放すと元の位置へ戻る
    const up = () => {
      if (!drag) return;
      drag.w.classList.remove('jgk-mf-dg');
      drag.w.style.removeProperty('--dx');
      drag.w.style.removeProperty('--dy');
      drag = null;
    };
    on(root, 'pointerup', up);
    on(root, 'pointercancel', up);
    on(root, 'lostpointercapture', up);

    on(root, 'click', async (e) => {
      const moved = down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6;
      const act = e.target.closest('button')?.dataset.a;
      if (act === 'shut') return self.close();
      if (act === 'dm') {
        if (!user || !team) return;
        self.close(true);
        location.assign(`/${team.name}/messages/@${encodeURIComponent(user.username)}`);
        return;
      }
      if (act === 'cp') {
        const small = e.target.closest('button').querySelector('small');
        try { await navigator.clipboard.writeText(`@${user.username}`); small.textContent = 'コピーしました'; } catch { small.textContent = 'コピーできません'; }
        setTimeout(() => { small.textContent = 'コピー'; }, 1600);
        return;
      }
      // 背景を押して閉じる（ドラッグの放しは除く）
      if ((e.target === root) && !moved && down?.t === root) return self.close();
      // ウィンドウを押すと手前に大きく。もう一度押すか、余白を押すと戻る
      if (moved || !e.target.closest('.jgk-mf-dk')) return;
      const w = down?.t.closest('.jgk-mf-wn'), was = w?.classList.contains('jgk-mf-on');
      unfocus();
      if (!w || was) return;
      w.classList.add('jgk-mf-on');
      deck.classList.add('jgk-mf-foc');
      w.style.setProperty('--ox', `${(deck.offsetWidth / 2 - w.offsetLeft - w.offsetWidth / 2) * .45}px`);
      w.style.setProperty('--oy', `${(deck.offsetHeight / 2 - w.offsetTop - w.offsetHeight / 2) * .25}px`);
    });

    load();

    async function load() {
      try {
        user = arg.id
          ? await JGK.api(`/users/${encodeURIComponent(arg.id)}`)
          : await JGK.api(`/users/username/${encodeURIComponent(String(arg.username).replace(/^@/, ''))}`);
      } catch (e) {
        console.error('[jgk]', e);
        if (alive) WIN.forEach(([k]) => put(k, FAIL));
        return;
      }
      if (!alive) return;
      const name = fullName(user);
      root.querySelector('.jgk-mf-name').textContent = name;
      md.setAttribute('aria-label', `MEMBER FILE ${name}`);
      put('op', optic(user));
      halftone(body('op'));

      const teamP = findTeam().then((t) => { if (!t) throw new Error('no team'); return (team = t); });
      Promise.all([JGK.loadMe(), teamP]).then(([me]) => {
        if (alive) root.querySelector('.jgk-mf-dm').hidden = me.id === user.id;
      }).catch((e) => console.error('[jgk]', e));

      JGK.api(`/users/${user.id}/status`).catch(() => null).then((st) => { if (alive) put('do', dossier(user, st)); });

      try {
        const { posts, truncated } = await fetchPosts(await teamP, user);
        if (!alive) return;
        const s = stats(posts, user, truncated);
        put('lo', loadout(s));
        put('si', signal(s));
        put('ec', echo(s));
        put('pu', pulse(s));
        customEmoji(body('ec'));
      } catch (e) {
        console.error('[jgk]', e);
        if (alive) ['lo', 'si', 'ec', 'pu'].forEach((k) => put(k, FAIL));
      }
    }
  }

  JGK.openMember = (arg) => { if (arg && (arg.id || arg.username)) open(arg); };
})();
