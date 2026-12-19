/*
 * 后台 Service Worker：
 * 1) 安装/更新扩展时，把脚本立即注入到已经打开的练习页里（正在做题的页面不用刷新就能用）。
 * 2) 首次安装时自动打开「新手指引 / 按键映射」设置页。
 * 3) 点击工具栏上的扩展图标，随时打开设置页改键。
 */
const TARGET_URL = 'https://*.humanyun.com/*';

async function injectIntoOpenTabs() {
  try {
    const tabs = await chrome.tabs.query({ url: TARGET_URL });
    for (const tab of tabs) {
      if (!tab.id) continue;
      try {
        // 页面世界（MAIN）的切片查看器桥接脚本
        await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['page.js'], world: 'MAIN' });
        // 隔离世界：配置 + 手柄主脚本
        await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['shared.js'] });
        await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['content.js'] });
        console.log('[手柄助手] 已注入到标签页', tab.id);
      } catch (e) {
        console.warn('[手柄助手] 注入失败', tab.id, e);
      }
    }
  } catch (e) {
    console.warn('[手柄助手] 查询标签页失败', e);
  }
}

chrome.runtime.onInstalled.addListener((details) => {
  injectIntoOpenTabs();
  // 第一次安装：打开设置页并默认展示新手指引
  if (details.reason === 'install') {
    try { chrome.runtime.openOptionsPage(); } catch (_) {}
  }
});

chrome.action.onClicked.addListener(() => {
  try { chrome.runtime.openOptionsPage(); } catch (_) {}
});
