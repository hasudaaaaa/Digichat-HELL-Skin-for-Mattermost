// 設定は chrome.storage の cfg にまとめて保存。開いているMattermostのタブにはその場で反映される
const DEF = { on: true, hush: false, scan: true, boot: true, tilt: true, amp: 1, spd: 1, fade: 0.8 };
const q = [...document.querySelectorAll('[data-k]')], o = document.getElementById('o');
let cfg = { ...DEF };
const show = () => { for (const e of q) e.type === 'checkbox' ? (e.checked = cfg[e.dataset.k]) : (e.value = cfg[e.dataset.k]); o.disabled = !cfg.on; };
const save = () => { chrome.storage.local.set({ cfg }); show(); };
chrome.storage.local.get('cfg').then((r) => { Object.assign(cfg, r.cfg); show(); });
for (const e of q) e.oninput = () => { cfg[e.dataset.k] = e.type === 'checkbox' ? e.checked : +e.value; save(); };
document.getElementById('r').onclick = () => { cfg = { ...DEF }; save(); };
