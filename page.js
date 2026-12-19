/*
 * 页面世界（MAIN world）里的桥接脚本：
 * 隔离世界里的 content.js 看不到页面 JS 变量 window.viewer，
 * 所以由这里接收 DOM 事件指令，直接操作页面自己的数字切片查看器（window.viewer / CreatViewer）。
 *
 * 只用查看器自带的公开方法，不调用业务接口、不提交。
 */
(() => {
  'use strict';
  if (window.__gpHelperPageBridge) return;
  window.__gpHelperPageBridge = true;

  const EVENT = 'gp-helper-viewer-cmd';
  const PAN_PX_PER_SEC = 520;   // 右摇杆推满：每秒移动的屏幕像素
  const ZOOM_RATE = 1.4;        // RT 推满：每秒缩放 e^1.4 ≈ 4 倍

  function isViewer(v) {
    return !!(v && v.viewport &&
      typeof v.viewport.panBy === 'function' &&
      typeof v.viewport.zoomBy === 'function' &&
      typeof v.viewport.getZoom === 'function');
  }

  function isShown(el) {
    if (!el || !el.isConnected) return false;
    let cs;
    try { cs = getComputedStyle(el); } catch (_) {}
    if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  function findViewer() {
    // 应用把建好的 viewer 都放在 window.viewer[题目id+时间] 里（见 5548.js 的 SpecimenSectionQuestion）。
    // 注意：切换题目时页面偶尔会把一个“孤儿”viewer 直接挂到 body 上（容器早就没了），
    // 所以这里只认容器还在当前题目 .dh-spec 里的那个 viewer，绝不按“最后一个”瞎猜。
    try {
      const store = window.viewer;
      if (store && typeof store === 'object') {
        const vals = Object.values(store).filter(isViewer);
        for (let i = vals.length - 1; i >= 0; i--) {
          const v = vals[i];
          try {
            const c = v.container;
            if (!c || !c.isConnected || !isShown(c)) continue;
            const inQuestion = c.closest && c.closest('#exercise .dh-spec');
            const fullPage = typeof v.isFullPage === 'function' && v.isFullPage();
            if (inQuestion || fullPage) return v;
          } catch (_) {}
        }
      }
    } catch (_) {}

    // 备用：从 Vue 组件实例上拿（.dh-spec 即 SpecimenSectionQuestion 的根元素）
    try {
      const els = Array.from(document.querySelectorAll('#exercise .dh-spec')).filter(isShown);
      for (const el of els) {
        const vm = el.__vue__;
        if (!vm) continue;
        if (isViewer(vm.viewer)) return vm.viewer;
        if (vm.$refs) {
          for (const k of Object.keys(vm.$refs)) {
            const r = vm.$refs[k];
            if (isViewer(r)) return r;
            if (r && isViewer(r.viewer)) return r.viewer;
          }
        }
      }
    } catch (_) {}
    return null;
  }

  function clampToRange(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function doPan(v, cmd) {
    const vp = v.viewport;
    const size = vp.getContainerSize();
    const zoom = vp.getZoom();
    const w = size && size.x;
    const dt = Number(cmd.dt);
    if (!(w > 0) || !(zoom > 0) || !isFinite(dt)) return;

    const x = clampToRange(Number(cmd.x) || 0, -1, 1);
    const y = clampToRange(Number(cmd.y) || 0, -1, 1);
    const dxPx = x * PAN_PX_PER_SEC * dt;
    const dyPx = y * PAN_PX_PER_SEC * dt;
    const k = 1 / (w * zoom); // 屏幕像素 → 切片坐标（与 viewer 自带 deltaPointsFromPixels 同一换算）

    // 与鼠标按住拖拽一致：摇杆往哪推，切片往哪走（视野中心往反方向移动）
    vp.panBy({ x: -dxPx * k, y: -dyPx * k }, true);
    if (typeof vp.applyConstraints === 'function') vp.applyConstraints(true);
  }

  function doZoom(v, cmd) {
    const vp = v.viewport;
    const dt = Number(cmd.dt);
    const val = clampToRange(Number(cmd.value) || 0, -1, 1);
    if (!isFinite(dt)) return;

    const cur = vp.getZoom();
    if (!(cur > 0)) return;
    const minZ = typeof vp.getMinZoom === 'function' ? vp.getMinZoom() : 0;
    const maxZ = typeof vp.getMaxZoom === 'function' ? vp.getMaxZoom() : Infinity;
    const wanted = cur * Math.exp(val * ZOOM_RATE * dt);
    const target = clampToRange(wanted, minZ, maxZ);
    const factor = target / cur;
    if (!isFinite(factor) || Math.abs(factor - 1) < 1e-7) return;

    vp.zoomBy(factor, null, true); // 第三个参数 = 立即生效，避免弹簧动画叠加
    if (typeof vp.applyConstraints === 'function') vp.applyConstraints(true);
  }

  function doReset(v) {
    try {
      if (typeof v.goHome === 'function') v.goHome();
      else if (v.viewport && typeof v.viewport.goHome === 'function') v.viewport.goHome();
      else if (v.viewport && typeof v.viewport.applyConstraints === 'function') v.viewport.applyConstraints();
    } catch (_) {}
  }

  document.addEventListener(EVENT, (ev) => {
    let cmd;
    try { cmd = typeof ev.detail === 'string' ? JSON.parse(ev.detail) : ev.detail; } catch (_) { return; }
    if (!cmd || !cmd.type) return;
    const v = findViewer();
    if (!v) return;
    try {
      if (cmd.type === 'pan') doPan(v, cmd);
      else if (cmd.type === 'zoom') doZoom(v, cmd);
      else if (cmd.type === 'reset') doReset(v);
    } catch (e) {
      if (window.console && console.warn) console.warn('[手柄助手] 切片操作失败:', e);
    }
  });
})();
