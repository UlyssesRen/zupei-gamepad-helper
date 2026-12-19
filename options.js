/* 组胚练习 · 手柄助手 —— 设置页（新手指引 + 按键映射） */
(function () {
  'use strict';

  const GP = window.GP_HELPER;
  if (!GP) return;

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const STORAGE_KEY = GP.STORAGE_KEY;
  const storage = (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) ? chrome.storage.local : null;

  let bindings = Object.assign({}, GP.DEFAULT_BINDINGS);
  let toastTimer = 0;

  /* ---------------- 工具 ---------------- */
  function normalize(raw) {
    const out = {};
    if (raw && typeof raw === 'object') {
      Object.keys(raw).forEach(function (k) {
        const idx = String(Number(k));
        const action = raw[k];
        if (idx !== 'NaN' && GP.ACTIONS_BY_ID[action]) out[idx] = action;
      });
    }
    return out;
  }

  function toast(text) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }

  /* ---------------- 标签页切换 ---------------- */
  function switchTab(name) {
    $$('.tab').forEach(function (t) {
      const on = t.dataset.tab === name;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    const guide = $('#panel-guide');
    const binds = $('#panel-bindings');
    if (guide) guide.hidden = name !== 'guide';
    if (binds) binds.hidden = name !== 'bindings';
    try { history.replaceState(null, '', name === 'bindings' ? '#bindings' : '#guide'); } catch (_) {}
  }

  /* ---------------- 渲染：按键映射下拉框 ---------------- */
  function renderBindings() {
    const list = $('#bindingList');
    if (!list) return;
    list.textContent = '';
    GP.BUTTONS.forEach(function (b) {
      const row = document.createElement('div');
      row.className = 'bind-row';

      const info = document.createElement('div');
      info.className = 'bind-info';
      const cap = document.createElement('span');
      cap.className = 'keycap tone-' + b.tone;
      cap.textContent = b.key;
      info.appendChild(cap);
      const txt = document.createElement('div');
      const nm = document.createElement('div');
      nm.className = 'bind-name';
      nm.textContent = b.name;
      const sb = document.createElement('div');
      sb.className = 'bind-sub';
      sb.textContent = b.sub;
      txt.appendChild(nm);
      txt.appendChild(sb);
      info.appendChild(txt);
      row.appendChild(info);

      const sel = document.createElement('select');
      sel.className = 'action-select';
      sel.dataset.index = String(b.index);
      sel.setAttribute('aria-label', b.name + ' 对应的动作');
      sel.title = b.name + ' → 选择动作';

      const none = document.createElement('option');
      none.value = '';
      none.textContent = '不设置';
      sel.appendChild(none);
      GP.ACTIONS.forEach(function (a) {
        const opt = document.createElement('option');
        opt.value = a.id;
        opt.textContent = a.label;
        sel.appendChild(opt);
      });

      const cur = bindings[String(b.index)] || '';
      sel.value = cur;
      sel.classList.toggle('is-empty', !cur);
      sel.addEventListener('change', function () {
        updateBinding(b.index, sel.value);
        sel.classList.toggle('is-empty', !sel.value);
      });
      row.appendChild(sel);
      list.appendChild(row);
    });
  }

  /* ---------------- 渲染：当前生效按键（指引页） ---------------- */
  function renderSummary() {
    const box = $('#currentBindings');
    if (!box) return;
    box.textContent = '';
    let count = 0;
    GP.BUTTONS.forEach(function (b) {
      const id = bindings[String(b.index)];
      if (!id) return;
      const a = GP.ACTIONS_BY_ID[id];
      if (!a) return;
      count++;
      const row = document.createElement('div');
      row.className = 'key-row';
      const cap = document.createElement('span');
      cap.className = 'keycap tone-' + b.tone;
      cap.textContent = b.key;
      row.appendChild(cap);
      const arrow = document.createElement('span');
      arrow.className = 'arrow';
      arrow.textContent = '→';
      row.appendChild(arrow);
      const nm = document.createElement('span');
      nm.className = 'action-name';
      nm.textContent = a.label;
      row.appendChild(nm);
      box.appendChild(row);
    });
    const label = $('#mapCountLabel');
    if (label) label.textContent = count + ' 个按键已映射';
    if (!count) {
      const empty = document.createElement('div');
      empty.className = 'empty';
      empty.textContent = '还没有绑定任何按键，去「按键映射」里设置吧。';
      box.appendChild(empty);
    }
  }

  /* ---------------- 保存 ---------------- */
  async function persist() {
    if (!storage) { toast('无法保存：缺少 storage 权限'); return; }
    try {
      await storage.set({ [STORAGE_KEY]: Object.assign({}, bindings) });
      toast('已保存，练习页立即生效');
    } catch (e) {
      toast('保存失败：' + (e && e.message ? e.message : e));
    }
  }

  function updateBinding(index, action) {
    const key = String(index);
    if (action) bindings[key] = action; else delete bindings[key];
    renderSummary();
    persist();
  }

  async function resetDefaults() {
    if (!confirm('恢复所有按键为默认映射？')) return;
    bindings = Object.assign({}, GP.DEFAULT_BINDINGS);
    renderBindings();
    renderSummary();
    await persist();
  }

  /* ---------------- 手柄连接状态 ---------------- */
  function updatePadStatus() {
    const el = $('#padStatus');
    const txt = $('#padStatusText');
    if (!el || !txt) return;
    let pad = null;
    try {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      for (const p of pads) { if (p && p.connected) { pad = p; break; } }
    } catch (_) {}
    if (pad) {
      el.classList.add('online');
      const name = String(pad.id || '手柄').replace(/\s*\(.*$/, '').slice(0, 26);
      txt.textContent = '手柄已连接 · ' + (name || '手柄');
      el.title = String(pad.id || '');
    } else {
      el.classList.remove('online');
      txt.textContent = '未检测到手柄 · 在练习页按任意键唤醒';
      el.title = '手柄状态';
    }
  }

  /* ---------------- 初始化 ---------------- */
  async function load() {
    if (storage) {
      try {
        const res = await storage.get(STORAGE_KEY);
        bindings = (res && res[STORAGE_KEY]) ? normalize(res[STORAGE_KEY]) : Object.assign({}, GP.DEFAULT_BINDINGS);
      } catch (_) {
        bindings = Object.assign({}, GP.DEFAULT_BINDINGS);
      }
    }
    renderBindings();
    renderSummary();
    if (storage && chrome.storage.onChanged) {
      chrome.storage.onChanged.addListener(function (changes, area) {
        if (area === 'local' && changes[STORAGE_KEY]) {
          bindings = changes[STORAGE_KEY].newValue ? normalize(changes[STORAGE_KEY].newValue) : Object.assign({}, GP.DEFAULT_BINDINGS);
          renderBindings();
          renderSummary();
        }
      });
    }
  }

  function init() {
    $$('.tab').forEach(function (t) {
      t.addEventListener('click', function () { switchTab(t.dataset.tab); });
    });
    const go = $('#goBindings');
    if (go) go.addEventListener('click', function () { switchTab('bindings'); });
    const reset = $('#resetBtn');
    if (reset) reset.addEventListener('click', resetDefaults);
    const ver = $('#verText');
    if (ver && typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.getManifest) {
      ver.textContent = 'v' + chrome.runtime.getManifest().version;
    }

    window.addEventListener('gamepadconnected', updatePadStatus);
    window.addEventListener('gamepaddisconnected', updatePadStatus);
    updatePadStatus();
    setInterval(updatePadStatus, 1200);

    if (location.hash === '#bindings') switchTab('bindings');
    load();
  }

  init();
})();
