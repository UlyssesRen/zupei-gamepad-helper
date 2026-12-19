# 安装说明（给同学 / 给同学的 AI Agent）

仓库：<https://github.com/UlyssesRen/zupei-gamepad-helper>

这是一个**未上架 Chrome 应用商店的本地扩展（未打包扩展）**，所以必须通过 Chrome 的「加载已解压的扩展程序」来安装。Windows / macOS / Linux 的 Chrome、Edge 等 Chromium 浏览器都适用（需要 Chrome 111+）。

> 不需要构建、不需要 Node.js、没有第三方依赖。下载解压后，包含 `manifest.json` 的那个文件夹就是扩展目录。

---

## 一、给同学看的：三步安装

1. 打开 <https://github.com/UlyssesRen/zupei-gamepad-helper>，点绿色的 **Code → Download ZIP**，把 ZIP 解压到任意方便找的位置（例如桌面）。
   - 也可以用 git：`git clone https://github.com/UlyssesRen/zupei-gamepad-helper.git`
2. 在 Chrome 地址栏打开 `chrome://extensions`，打开右上角「**开发者模式**」。
3. 点左上角「**加载已解压的扩展程序**」，选中解压出来的文件夹（里面直接能看到 `manifest.json`）。
4. 装好会自动打开「新手指引」。回到组胚练习页，**按一下手柄任意键唤醒**，左下角弹出 `🎮 手柄已连接` 就可以用了。

> Chrome 启动时如果提示“停用开发者模式扩展程序”，请选择保留／取消，不要停用。

**基本操作（默认按键）：**

| 按键 | 作用 |
| --- | --- |
| A / B / X / Y | 选 A / B / C / D |
| 右摇杆下压（R3） | 选 E |
| 左摇杆下压（L3） | 答案解析（和点左下角「答案解析」一样） |
| RB / LB | 下一题 / 上一题 |
| 左摇杆 ↑↓ | 上下滚动题目 |
| 右摇杆 | 移动切片 |
| RT / LT | 放大 / 缩小切片 |
| 十字键 ← → | 上一个 / 下一个标注 |
| Back / 视图键 | 复位切片视野 |

想改键：点 Chrome 工具栏上的本扩展图标（或 `chrome://extensions` → 本扩展「详情」→「扩展程序选项」）→「按键映射」，选下拉框即可，立即生效。

---

## 二、给同学的 AI Agent 的：可复制的安装指令

把下面整段发给你的 Agent（它会读取仓库说明并按步骤安装）：

```text
请帮我在这台电脑的 Chrome 上安装一个未上架的浏览器扩展：
仓库：https://github.com/UlyssesRen/zupei-gamepad-helper
说明文件：仓库里的 README.md 和 INSTALL.md

要求：
1. 先阅读仓库里的 README.md / INSTALL.md，确认安装方式与兼容性（Chrome 111+，Chromium 内核）。
2. 不需要构建、没有依赖。把仓库下载并解压（或 git clone）到一个固定目录，找到直接包含 manifest.json 的那个文件夹。
3. 用你能用的桌面控制方式打开 Chrome 的 chrome://extensions，开启右上角「开发者模式」，
   点「加载已解压的扩展程序」，在文件夹选择框里选中该目录。
   （注意：Chrome 不允许从命令行静默安装未打包扩展；必须经过 chrome://extensions 的界面操作。
    如果需要用户亲手点，请把这一步清楚地告诉我，并说明要选哪个文件夹。）
4. 如果 Chrome 提示“停用开发者模式扩展程序”，选择保留，不要停用。
5. 装好后确认 chrome://extensions 里出现“组胚练习 · 手柄助手”并已启用，
   并打开它的「扩展程序选项」看一下新手指引；可选：告诉我默认按键怎么用、怎么在「按键映射」里改键。
6. 如果组胚练习页（https://<学校>.humanyun.com/frontend/exercise/exercise）已经开着，刷新一次该页面再试；
   在手柄已连接时按一下任意键唤醒，页面左下角会出现“🎮 手柄已连接”。
7. 不要把任何账号、密码、Cookie 或 Token 写进仓库或发到聊天里；本扩展不需要这些。
```

### 给 Agent 的技术备忘

- 仓库根目录即扩展目录：包含 `manifest.json`、`content.js`、`page.js`、`background.js`、`options.html` 等。
- 压缩包解压后目录通常叫 `zupei-gamepad-helper-main`；只要其中直接有 `manifest.json` 即可选它。
- `manifest.json` 的 `content_scripts.matches` 与 `host_permissions` 是 `https://*.humanyun.com/*`，脚本只在页面存在 `#exercise`（章节练习）时响应。
- 首次安装会自动 `chrome.runtime.openOptionsPage()` 打开新手指引；之后点工具栏扩展图标也能打开设置页。
- 以后更新：`git pull`（或重新下载覆盖文件）→ `chrome://extensions` 里点该扩展的「重新加载」→ **刷新练习页**。
- 卸载：`chrome://extensions` → 本扩展 →「移除」。

### 如果遇到问题

- **没反应/没看到左下角提示**：确认焦点在练习页窗口，然后按一下手柄任意键（第一次需要“唤醒”）；检查手柄是否被电脑识别；只有 Chrome 的「标准手柄」映射才支持这些固定按钮序号。
- **提示“无法加载扩展程序/清单文件缺失”**：选错文件夹了，要选**直接包含 `manifest.json`** 的那层，而不是它的上一级或里面的 `docs`。
- **装了之后按键还是旧的**：刷新练习页；或到 `chrome://extensions` 确认版本是 1.6.0 且已启用。
- **改键没生效**：改键在本地存储中即时生效；若练习页是旧版本脚本，刷新练习页一次。
