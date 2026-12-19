# 🎮 组胚练习 · 手柄助手

让「STEM 形态学系统」的章节练习支持手柄操作，并且**每一个按键都可以自己改**。

纯原生 Chrome 扩展（Manifest V3），无任何构建步骤、无外部依赖，不收集任何数据。

仓库：<https://github.com/UlyssesRen/zupei-gamepad-helper>

<p align="center">
  <img src="docs/guide.webp" alt="新手指引界面" width="820">
</p>

> 非官方学习辅助扩展，与平台及任何学校无关。它只是替你点击页面原有的按钮、调用页面自身切片查看器的公开方法，不调用业务接口、不自动交卷、不刷新页面。请遵守所在平台的使用规定。

## ✨ 功能

- **做题**：手柄选答案（A–E）、上一题 / 下一题、答案解析，全部映射到页面原有的选项和按钮，和用鼠标点一样。
- **数字切片**：右摇杆移动切片、RT/LT 连续缩放、十字键切换标注、Back/视图键复位视野。
- **滚动题目**：左摇杆上下滚动左侧题干、图片和选项，不滚右侧答题卡。
- **自由改键**：设置页里每个按键都有下拉框，可以换成 11 种动作中的任意一个；改完立即保存、立即生效，练习页不用刷新。
- **新手指引**：设置页自带中文图文指引（三步上手、当前生效按键速览、小贴士）；首次安装会自动打开。
- **实时联动**：配置保存在 `chrome.storage.local`，练习页里的手柄脚本会监听存储变化，改键后马上生效。

| 新手指引 | 按键映射 |
| --- | --- |
| ![新手指引](docs/guide.webp) | ![按键映射](docs/bindings.webp) |

## ⌨️ 默认按键

| 手柄按键 | 默认动作 | 说明 |
| --- | --- | --- |
| A / B / X / Y | 选择 A / B / C / D | 仅单选题，等同鼠标点选 |
| 右摇杆下压（R3） | 选择 E | 单选题没有 E 时按了没反应 |
| 左摇杆下压（L3） | 答案解析 | 等同点击页面左下角「答案解析」 |
| RB | 下一题 | 最后一题时对应「提交本题」 |
| LB | 上一题 | 第一题时按钮禁用 |
| 十字键 ← / → | 上一个 / 下一个标注 | 等同点击右侧「标注信息」里的标注 |
| Back / 视图键 | 复位切片视野 | 回到本题初始视野 |

**固定功能（不在改键列表中）：**

| 输入 | 作用 |
| --- | --- |
| 左摇杆 ↑ / ↓ | 上下滚动左侧题目内容 |
| 右摇杆 | 移动切片（和鼠标按住拖拽方向一致） |
| RT / LT | 按住放大 / 缩小切片（模拟量，轻按慢、按到底快） |

## 🎛️ 自定义按键

1. 点击 Chrome 工具栏上的扩展图标（或 `chrome://extensions` → 本扩展「详情」→「扩展程序选项」）。
2. 切到「按键映射」标签。
3. 每一行是一个手柄按键：在右侧下拉框里选它要执行的动作，**选完立即保存并生效**。
4. 可选动作：选择 A / B / C / D / E、上一题、下一题、答案解析、上一个标注、下一个标注、复位切片视野、不设置。
5. 右上角「恢复默认」可以一键还原。

- 一个动作可以绑到多个按键；一个按键只能绑一个动作；不想要的按键选「不设置」。
- LT / RT 固定用于缩放，不参与改键。
- 设置只保存在本机浏览器，不上传任何服务器。

## 🚀 安装

要求：Chrome / Edge 等 Chromium 内核浏览器（Manifest V3 `world: MAIN` 需要 Chrome 111+，开发时使用 Chrome 158）。

```bash
git clone https://github.com/UlyssesRen/zupei-gamepad-helper.git
```

或下载本仓库 ZIP 并解压。然后：

1. 地址栏打开 `chrome://extensions`，打开右上角「开发者模式」。
2. 点击「加载已解压的扩展程序」，选择包含 `manifest.json` 的本目录。
3. 首次安装会自动打开新手指引；以后点扩展图标即可再打开。
4. 打开练习页（`https://<学校>.humanyun.com/frontend/exercise/exercise`），**按一下手柄任意键唤醒**，左下角出现 `🎮 手柄已连接` 即可使用。
5. 如果安装前练习页已经开着：扩展会自动把脚本注入已打开的页面；若已更新过旧版本，建议刷新一次练习页确保只用新脚本。

## 📤 分享给同学 / 给同学的 AI Agent

详细图文与可复制指令见 [INSTALL.md](INSTALL.md)（把仓库链接发给同学即可，他们能直接看到这份说明）。

### 给同学的一句话

> 打开 <https://github.com/UlyssesRen/zupei-gamepad-helper> → 点绿色 **Code → Download ZIP** 并解压 → Chrome 打开 `chrome://extensions` → 打开「开发者模式」→ 点「加载已解压的扩展程序」→ 选解压后里面有 `manifest.json` 的那个文件夹。装好会弹出新手指引，回到练习页按一下手柄任意键就能用。

### 发给同学的 Agent（复制即用）

```text
请帮我在这台电脑的 Chrome 上安装一个未上架的浏览器扩展：
仓库：https://github.com/UlyssesRen/zupei-gamepad-helper
先读仓库里的 README.md 和 INSTALL.md，确认安装方式与兼容性（Chrome 111+，Chromium 内核）。
不需要构建、没有依赖：下载并解压仓库，找到直接包含 manifest.json 的文件夹。
然后打开 Chrome 的 chrome://extensions，开启右上角「开发者模式」，点「加载已解压的扩展程序」，
在文件夹选择框里选中该目录（未打包扩展不能用命令行静默安装，需要界面操作；需要我亲手点时请告诉我该选哪个文件夹）。
若提示“停用开发者模式扩展程序”请选择保留，不要停用。
装好后确认扩展“组胚练习 · 手柄助手”已启用，并打开它的「扩展程序选项」看看新手指引；
如果练习页已经开着，刷新一次练习页。在我连好手柄并按任意键后，页面左下角应出现“🎮 手柄已连接”。
不需要也无法通过账号密码/Cookie/Token 操作，请不要索取或保存任何凭据。
```

## 🧭 使用小贴士

- **第一次连接手柄**要先按一下任意键“唤醒”，那一下只弹出提示、不会答题；再按才生效。
- 「答案解析」和鼠标点击的效果一致：还没选答案时只切换解析显示；已经选了答案时会提交本题并显示对错、正确答案和解析；已作答后再按可以收起／展开解析。
- 在填空题输入框里打字时，面键和肩键不会去点选项；LB / RB 仍可翻题。
- 多选题、填空题没有单选题选项时，选择 A–E 的按键不会做任何事。
- 标本题的缩放/平移/标注只支持页面里的 **2D 数字切片查看器**；3D 标本（fileType 4–6）暂未适配。
- 页面自带的全屏按钮可用，全屏状态下仍会找到正确的切片查看器。

## 🧱 项目结构

```
gamepad-helper/
├── manifest.json      # Chrome 扩展清单（MV3）
├── shared.js          # 按钮表 / 动作表 / 默认映射（设置页与内容脚本共用）
├── content.js         # 隔离世界：读取手柄、执行改键映射、滚动/点击 DOM
├── page.js            # 页面世界：操作页面自身的数字切片查看器
├── background.js      # Service Worker：安装时注入、首次打开指引、点击图标打开设置
├── options.html       # 设置页：新手指引 + 按键映射
├── options.css        # 设置页样式
├── options.js         # 设置页逻辑：读写 chrome.storage、下拉改键、手柄连接状态
├── docs/              # README 截图
└── LICENSE            # MIT
```

### 实现要点

- `content.js` 用 `requestAnimationFrame` 轮询 `navigator.getGamepads()`；边沿检测（按下那一刻触发一次）后查表 `bindings[buttonIndex]` → 执行动作。`chrome.storage.onChanged` 让改键无需刷新页面即可生效。
- 切片查看器由页面脚本 `window.CreatViewer` 创建、存在 `window.viewer`。隔离世界读不到页面 JS 变量，所以由 `page.js`（`world: "MAIN"`）监听 `document` 上的 `gp-helper-viewer-cmd` 自定义事件，调用查看器公开方法：
  - 平移：`viewport.panBy(delta, true)`（屏幕像素→切片坐标按查看器自带 `deltaPointsFromPixels` 的同一公式换算）
  - 缩放：`viewport.zoomBy(factor, null, true)` + `applyConstraints(true)`，夹在 `getMinZoom()/getMaxZoom()` 之间
  - 复位：`viewer.goHome()`
- 页面切换题目时会遗留挂到 `body` 上的“孤儿 viewer”。`page.js` 只认位于当前题目 `.dh-spec` 内（或 `viewer.isFullPage()` 为真）的查看器；在当前已注入旧脚本的页面上还做过 `window.viewer` 孤儿清理。

## 🔐 权限说明

| 权限 | 用途 |
| --- | --- |
| `storage` | 在本机保存按键映射配置 |
| `scripting` | 扩展安装/更新时把脚本注入已经打开的练习页 |
| `host_permissions: https://*.humanyun.com/*` | 只在 `*.humanyun.com` 的练习页面运行；匹配同一平台的其他学校子域名。脚本只在 `#exercise` 章节练习页面存在时响应 |

**不收集、不上传任何数据；没有网络请求代码。**

## 🛠️ 开发

没有构建步骤：直接修改文件 → `chrome://extensions` 里点本扩展的「重新加载」→ 刷新练习页即可。

> 注意：重新加载扩展后，已打开页面里的旧 content script 可能仍在运行。开发调试时请刷新练习页，避免新旧两份脚本同时响应。

更多历史版本变更见 [Releases](https://github.com/UlyssesRen/zupei-gamepad-helper/releases)。

## 📄 License

[MIT](LICENSE)
