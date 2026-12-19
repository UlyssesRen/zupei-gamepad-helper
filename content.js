/*
 * 组胚练习 · 手柄助手（STEM 形态学系统 / 章节练习页）
 *
 * ── 做题 ──────────────────────────────────────────────
 * RB            → 下一题（点击页面右下角原来的「下一题」/「提交本题」按钮）
 * LB            → 上一题（点击页面右下角原来的「上一题」按钮）
 * A / B / X / Y → 分别选择 A / B / C / D 选项（仅单选题，等同鼠标点选）
 * 右摇杆按下(R3) → 选择 E 选项（第 5 个选项；仅单选题，没有 E 时无效）
 * 左摇杆按下(L3) → 答案解析（等同点击页面左下角「答案解析」：已选答案时提交并显示对错/解析）
 * 左摇杆 上 / 下  → 滚动左侧题目区（题干、图片、选项），不滚动右侧答题卡
 *
 * ── 标本题的切片查看器（2D 数字切片）────────────────────
 * 右摇杆         → 移动切片（和鼠标按住拖拽方向一致：往哪推，切片往哪走）
 * RT（右扳机）    → 放大（按住连续缩放）
 * LT（左扳机）    → 缩小（按住连续缩放）
 * 十字键 ← / →   → 上一个 / 下一个标注（等同点击右侧「标注信息」里的标注）
 * Back / 视图键 → 切片视野复位
 *
 * 以上是默认按键：点击扩展图标（或「扩展程序 → 详情 → 扩展程序选项」）可在设置页自由改键，立即生效。
 * 说明：脚本只代你按页面原有按钮/调用页面自己的切片查看器，不调用业务接口、不提交、不刷新页面。
 * 选完后要立刻看对错仍然点「答案解析」（或之后正常点下一题）。
 */
(() => {
  'use strict';

  // 同一个页面只绑定一次（Console 临时注入与扩展正式注入同时存在时也不会重复触发）
  const html = document.documentElement;
  if (!html || html.dataset.gpHelper === '1') return;
  html.dataset.gpHelper = '1';

  const CFG = {
    deadzone: 0.18,        // 左/右摇杆死区
    scrollSpeed: 780,      // 左摇杆推满时每秒滚动像素
    navCooldownMs: 400,    // 切题 / 答案解析防连点
    toastMs: 2400,
  };

  // Standard Gamepad mapping：扳机 6=LT、7=RT 固定用于切片缩放；其余按钮的映射可在设置页自由修改
  const BTN_LT = 6, BTN_RT = 7;

  /* ---------------- 按键映射（shared.js 的默认值 + chrome.storage 里的用户配置） ---------------- */
  const GP = (typeof GP_HELPER !== 'undefined' && GP_HELPER) ? GP_HELPER : null;
  const STORAGE_KEY = GP ? GP.STORAGE_KEY : 'gpBindings';
  let bindings = GP ? Object.assign({}, GP.DEFAULT_BINDINGS) : {};

  function applyBindings(raw) {
    const next = {};
    if (raw && typeof raw === 'object') {
      Object.keys(raw).forEach(function (k) {
        const idx = String(Number(k));
        const action = raw[k];
        if (idx !== 'NaN' && GP && GP.ACTIONS_BY_ID[action]) next[idx] = action;
      });
    }
    bindings = next;
  }

  try {
    if (GP && typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get(STORAGE_KEY, function (res) {
        if (res && res[STORAGE_KEY]) applyBindings(res[STORAGE_KEY]);
      });
      if (chrome.storage.onChanged) {
        chrome.storage.onChanged.addListener(function (changes, area) {
          if (area === 'local' && changes[STORAGE_KEY]) {
            applyBindings(changes[STORAGE_KEY].newValue);
          }
        });
      }
    }
  } catch (_) {}

  /* ---------------- 小提示条（不挡鼠标） ---------------- */
  let toastEl = null;
  let toastTimer = 0;
  function toast(text, ms) {
    if (!document.body) return;
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.id = 'gp-helper-toast';
      toastEl.setAttribute('role', 'status');
      toastEl.style.cssText = [
        'position:fixed', 'left:18px', 'bottom:18px', 'z-index:2147483647',
        'background:rgba(20,24,32,.86)', 'color:#fff',
        'font:13px/1.5 system-ui,"Microsoft YaHei",sans-serif',
        'padding:8px 14px', 'border-radius:10px', 'pointer-events:none',
        'box-shadow:0 4px 16px rgba(0,0,0,.25)', 'transition:opacity .25s ease',
        'opacity:0', 'max-width:360px', 'white-space:normal'
      ].join(';');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = text;
    toastEl.style.opacity = '1';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { if (toastEl) toastEl.style.opacity = '0'; }, ms || CFG.toastMs);
  }

  /* ---------------- 手柄读取 ---------------- */
  function isDown(b) {
    return !!b && (b.pressed === true || (typeof b.value === 'number' && b.value > 0.5));
  }

  function triggerValue(b) {
    if (!b) return 0;
    if (typeof b.value === 'number') return b.value;
    return b.pressed ? 1 : 0;
  }

  // 焦点在“题目自身”的输入框里（比如填空题正在打字）不算；在别的输入框里就不抢按键
  function isTypingElsewhere() {
    const ae = document.activeElement;
    if (!ae) return false;
    const tag = ae.tagName || '';
    if (!ae.isContentEditable && !/^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return false;
    try {
      if (ae.closest && ae.closest('#exercise .question')) return false;
    } catch (_) {}
    return true;
  }

  /* ---------------- 单选题 / 下一题 ---------------- */
  function selectOption(idx) {
    // 只处理单选题（.danxuan）；多选题/判断题不做映射
    const options = document.querySelectorAll('#exercise .danxuan .ivu-radio-wrapper');
    const wrap = options[idx];
    if (!wrap) return;
    if (wrap.classList.contains('ivu-radio-wrapper-disabled')) return;
    const input = wrap.querySelector('input');
    if (input && input.disabled) return; // 已提交/已作答，不可再改
    wrap.click();
  }

  let lastNav = -1e9;
  function navigate(which, now) {
    if (now - lastNav < CFG.navCooldownMs) return;
    const btn = document.querySelector('#exercise .exam-footer ' + (which === 'prev' ? '.pre-btn' : '.next-btn'));
    if (!btn) return;
    if (btn.disabled || btn.classList.contains('ivu-btn-disabled')) return;
    lastNav = now;
    btn.click();
  }
  function goNext(now) { navigate('next', now); }
  function goPrev(now) { navigate('prev', now); }

  let lastAnalysis = -1e9;
  function showAnalysis(now) {
    if (now - lastAnalysis < CFG.navCooldownMs) return;
    // 等同鼠标点左下角「答案解析」：点击事件挂在 .show-answer 里的 <p> 上
    const el = document.querySelector('#exercise .exam-footer .show-answer p');
    if (!el) return;
    lastAnalysis = now;
    el.click();
  }

  /* ---------------- 左侧题目区滚动 ---------------- */
  function scrollLeftPanel(pad, dt) {
    const axes = pad.axes || [];
    const y = axes.length > 1 ? axes[1] : 0; // 左摇杆上下
    if (!(Math.abs(y) > CFG.deadzone)) return;
    const box = document.querySelector('#exercise .paper-body-left');
    if (!box) return;
    // 把死区外的部分重新映射到 0~1
    const v = (y - Math.sign(y) * CFG.deadzone) / (1 - CFG.deadzone);
    const target = box.scrollTop + v * CFG.scrollSpeed * dt;
    const max = Math.max(0, box.scrollHeight - box.clientHeight);
    box.scrollTop = Math.max(0, Math.min(max, target));
  }

  /* ---------------- 标本题：切片查看器（经页面桥接脚本操作） ---------------- */
  const VIEWER_EVENT = 'gp-helper-viewer-cmd';

  function viewerCmd(type, extra) {
    try {
      document.dispatchEvent(new CustomEvent(VIEWER_EVENT, {
        detail: JSON.stringify(Object.assign({ type: type }, extra || {}))
      }));
    } catch (_) {}
  }

  function resetView() {
    viewerCmd('reset');
    toast('🔄 切片视野已复位');
  }

  /* ---------------- 标注切换 ---------------- */
  const annoState = { list: null, first: null, count: 0, index: -1 };

  function getAnnotationBox() {
    const root = document.getElementById('exercise');
    if (!root) return null;
    const lists = Array.from(root.querySelectorAll('.question-specimen .out-anno-bar .out-list'));
    if (!lists.length) return null;
    let list = lists.find((el) => el.offsetParent !== null) || lists[0];
    const items = Array.from(list.children).filter((el) => el.classList.contains('list-one'));
    return { list: list, items: items };
  }

  function cycleAnnotation(dir) {
    const box = getAnnotationBox();
    if (!box || !box.items.length) {
      toast('本题没有可切换的标注');
      return;
    }
    const items = box.items;
    if (annoState.list !== box.list || annoState.first !== items[0] || annoState.count !== items.length) {
      // 换了题（或列表内容变了），重新从头的标注开始数
      annoState.list = box.list;
      annoState.first = items[0];
      annoState.count = items.length;
      annoState.index = -1;
    }
    const n = items.length;
    let idx;
    if (annoState.index < 0) idx = dir > 0 ? 0 : n - 1;
    else idx = (annoState.index + dir + n) % n;
    annoState.index = idx;

    const item = items[idx];
    item.click(); // 等同鼠标点击这个标注（页面自己会显示并定位到标注）
    const name = (item.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 24) || ('标注' + (idx + 1));
    toast('🏷 ' + name + (n > 1 ? '（' + (idx + 1) + '/' + n + '）' : ''));
  }

  /* ---------------- 按键派发（按当前映射执行动作，可在设置页自由修改） ---------------- */
  const OPTION_INDEX = { selectA: 0, selectB: 1, selectC: 2, selectD: 3, selectE: 4 };

  function runAction(actionId, now) {
    if (!actionId) return;
    if (actionId in OPTION_INDEX) { selectOption(OPTION_INDEX[actionId]); return; }
    switch (actionId) {
      case 'prevQuestion': goPrev(now); break;
      case 'nextQuestion': goNext(now); break;
      case 'analysis': showAnalysis(now); break;
      case 'prevAnnotation': cycleAnnotation(-1); break;
      case 'nextAnnotation': cycleAnnotation(1); break;
      case 'resetView': resetView(); break;
      default: break;
    }
  }

  function onButtonPress(i, now) {
    const actionId = bindings[String(i)];
    if (actionId) runAction(actionId, now);
  }

  /* ---------------- 轮询循环（requestAnimationFrame） ---------------- */
  let prevButtons = [];
  let prevKey = '';
  let lastTime = performance.now();
  let rafId = 0;

  function tick(now) {
    rafId = requestAnimationFrame(tick);
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    let pads = [];
    try { pads = navigator.getGamepads ? navigator.getGamepads() : []; } catch (_) { pads = []; }
    let pad = null;
    for (const p of pads) {
      if (p && p.connected && p.mapping === 'standard') { pad = p; break; }
    }
    if (!pad) {
      for (const p of pads) { if (p && p.connected) { pad = p; break; } }
    }
    if (!pad) { prevKey = ''; prevButtons = []; return; }
    if (document.visibilityState !== 'visible') { return; }

    const key = pad.index + '|' + pad.id;
    if (key !== prevKey) {
      // 新出现的手柄：记下当前按键状态（避免“唤醒手柄”的那一下被当成操作），并提示
      prevKey = key;
      prevButtons = (pad.buttons || []).map(isDown);
      const waking = prevButtons.some(Boolean);
      toast(waking ? '🎮 手柄已连接：刚才那下用于唤醒，请再按一次' : '🎮 手柄已连接，可以操作了');
      return;
    }

    const root = document.getElementById('exercise');
    if (!root) return; // 不在章节练习页时不响应

    const typing = isTypingElsewhere();
    const buttons = pad.buttons || [];
    for (let i = 0; i < buttons.length; i++) {
      const down = isDown(buttons[i]);
      const was = !!prevButtons[i];
      prevButtons[i] = down;
      if (!down || was || typing) continue;
      onButtonPress(i, now);
    }

    scrollLeftPanel(pad, dt);

    // 右摇杆：移动切片（只有页面上真的有切片查看器时桥接脚本才会响应）
    const axes = pad.axes || [];
    const rx = axes.length > 3 ? axes[2] : 0;
    const ry = axes.length > 3 ? axes[3] : 0;
    if (Math.abs(rx) > CFG.deadzone || Math.abs(ry) > CFG.deadzone) {
      const scale = (v) => (Math.abs(v) > CFG.deadzone ? (v - Math.sign(v) * CFG.deadzone) / (1 - CFG.deadzone) : 0);
      viewerCmd('pan', { x: scale(rx), y: scale(ry), dt: dt });
    }

    // LT 缩小 / RT 放大（模拟量扳机，按住连续缩放）
    const z = triggerValue(buttons[BTN_RT]) - triggerValue(buttons[BTN_LT]);
    if (Math.abs(z) > 0.06) {
      viewerCmd('zoom', { value: z, dt: dt });
    }
  }

  rafId = requestAnimationFrame(tick);
  window.addEventListener('pagehide', () => { cancelAnimationFrame(rafId); }, { once: true });
})();
