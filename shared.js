/*
 * 组胚练习 · 手柄助手 —— 按键映射配置（content script 与设置页共用）
 * 动作 id 写在这里，content.js 里的 runAction() 负责执行。
 */
(function (root) {
  'use strict';

  const ACTIONS = [
    { id: 'selectA', label: '选择 A', hint: '单选题选 A' },
    { id: 'selectB', label: '选择 B', hint: '单选题选 B' },
    { id: 'selectC', label: '选择 C', hint: '单选题选 C' },
    { id: 'selectD', label: '选择 D', hint: '单选题选 D' },
    { id: 'selectE', label: '选择 E', hint: '单选题选 E' },
    { id: 'prevQuestion', label: '上一题', hint: '点「上一题」' },
    { id: 'nextQuestion', label: '下一题', hint: '点「下一题 / 提交本题」' },
    { id: 'analysis', label: '答案解析', hint: '等同点击左下角「答案解析」' },
    { id: 'prevAnnotation', label: '上一个标注', hint: '切片查看：切换到上一个标注' },
    { id: 'nextAnnotation', label: '下一个标注', hint: '切片查看：切换到下一个标注' },
    { id: 'resetView', label: '复位切片视野', hint: '切片回到初始位置与缩放' }
  ];

  // Chrome 标准手柄布局的按钮序号（Xbox 风格）
  const BUTTONS = [
    { index: 0, key: 'A', name: 'A 键', sub: '面键 · 下', tone: 'green' },
    { index: 1, key: 'B', name: 'B 键', sub: '面键 · 右', tone: 'red' },
    { index: 2, key: 'X', name: 'X 键', sub: '面键 · 左', tone: 'blue' },
    { index: 3, key: 'Y', name: 'Y 键', sub: '面键 · 上', tone: 'yellow' },
    { index: 4, key: 'LB', name: 'LB', sub: '左肩键', tone: 'gray' },
    { index: 5, key: 'RB', name: 'RB', sub: '右肩键', tone: 'gray' },
    { index: 8, key: 'Back', name: 'Back / 视图键', sub: '中间左侧小键', tone: 'gray' },
    { index: 9, key: 'Start', name: 'Start / 菜单键', sub: '中间右侧小键', tone: 'gray' },
    { index: 10, key: 'L3', name: 'L3', sub: '按下左摇杆', tone: 'gray' },
    { index: 11, key: 'R3', name: 'R3', sub: '按下右摇杆', tone: 'gray' },
    { index: 12, key: '↑', name: '十字键 ↑', sub: '十字键上', tone: 'gray' },
    { index: 13, key: '↓', name: '十字键 ↓', sub: '十字键下', tone: 'gray' },
    { index: 14, key: '←', name: '十字键 ←', sub: '十字键左', tone: 'gray' },
    { index: 15, key: '→', name: '十字键 →', sub: '十字键右', tone: 'gray' }
  ];

  // 默认按键（“按钮序号” -> 动作 id）
  const DEFAULT_BINDINGS = {
    '0': 'selectA',
    '1': 'selectB',
    '2': 'selectC',
    '3': 'selectD',
    '11': 'selectE',
    '4': 'prevQuestion',
    '5': 'nextQuestion',
    '10': 'analysis',
    '14': 'prevAnnotation',
    '15': 'nextAnnotation',
    '8': 'resetView'
  };

  const ACTIONS_BY_ID = {};
  ACTIONS.forEach(function (a) { ACTIONS_BY_ID[a.id] = a; });

  root.GP_HELPER = {
    ACTIONS: ACTIONS,
    ACTIONS_BY_ID: ACTIONS_BY_ID,
    BUTTONS: BUTTONS,
    DEFAULT_BINDINGS: DEFAULT_BINDINGS,
    STORAGE_KEY: 'gpBindings'
  };
})(typeof window !== 'undefined' ? window : globalThis);
