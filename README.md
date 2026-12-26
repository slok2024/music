# 弦屿 SONORA · 虚拟钢琴与吉他音乐工作室

> 基于 **Tone.js 15 + 本地真实乐器采样** 的纯静态网页乐器。无需后端、无需构建步骤，可一键本地运行，也可直接部署到 GitHub Pages。
> *SONORA is a zero-build, zero-backend virtual piano & guitar studio powered by Tone.js and local real-instrument samples.*

![Static Site](https://img.shields.io/badge/Type-Static%20Web%20App-43d6be)
![Audio Engine](https://img.shields.io/badge/Audio-Tone.js%2015-eeb35d)
![Dependencies](https://img.shields.io/badge/Backend-None-blue)
![License](https://img.shields.io/badge/Code%20License-MIT-lightgrey)

## 界面预览

| 钢琴模式 | 吉他模式 |
| --- | --- |
| ![钢琴模式界面](screenshots/piano.png) | ![吉他模式界面](screenshots/guitar.png) |

---

## 目录

- [功能亮点](#功能亮点)
- [在线部署到 GitHub Pages](#在线部署到-github-pages)
- [本地运行方式](#本地运行方式)
- [键盘映射与演奏指南](#键盘映射与演奏指南)
- [技术架构与实现要点](#技术架构与实现要点)
- [目录结构](#目录结构)
- [常见问题](#常见问题)
- [许可证与音源署名](#许可证与音源署名)

---

## 功能亮点

### 钢琴

- **真实采样与三种音色**：音乐厅三角钢琴（Concert Grand）、柔光暖音钢琴（Warm Felt，毛毡钢琴质感）、复古电钢琴（Vintage EP，合唱 + 颤音）。
- **61 键真实琴面（C2–C7）**：红木护板、深红呢毡、珍珠白渐变琴键；支持音名、电脑键位、唱名（Do/Re/Mi）等多种键面标签切换与音域快速导航条。
- **演奏手感**：鼠标按住滑过琴键可刮奏连音；点击位置越靠下力度越大；`Space` 按住即延音踏板（也支持点击锁定）。
- **实时音符轨迹（Piano Roll）**：实时绘制正在弹奏的旋律（区分“我的弹奏”与“示范/试听”），自动跟随音高区间，可切换 5/8/12 秒时间窗口。
- **效果器调节**：混响空间、回声延迟、音色明亮度实时可调；支持音阶高亮（C 大调、C 五声、C 蓝调）。

### 吉他

- **四种音色**：钢弦民谣吉他、尼龙古典吉他、清音电吉他、过载摇滚吉他（含失真、合唱、延迟与音色滤波链路；非默认音色首次使用时从本地按需加载）。
- **真实比例指板（6 弦 × 15 品）**：按十二平均律几何计算品丝间距，玫瑰木纹理、品位镶嵌与金属品丝；点击或按住滑过品格弹奏旋律。
- **触控拨弦台**：下方 6 根不同粗细的琴弦带物理振动动画，按住鼠标（或手指）上下划过琴弦，即按划过方向依次拨响，手感接近真实扫弦。
- **两种模式**：和弦弹唱（指法圆点、手指编号、横按条、空弦与闷音标记齐全）与自由指板（音名、音程级数标注）。
- **变调夹与护弦**：Capo 0–7 品（和弦按法相对变调夹移动）、护弦闷音与一键切音。

### 和声实验室、自动伴奏与名曲

- **和弦实验室**：12 个根音 × 10 种和弦性质（大三、小三、属七、大七、小七、挂四、挂二、加九、减三、强力五），共 **120 种经程序音高校验的指法**；标准吉他和弦图、指板圆点和钢琴和弦位置同步高亮，一键试听扫弦或琶音。
- **节奏与自动伴奏**：内置卡农、4536251、清新夏日、抒情小调、摇滚强力五和弦、爵士 II-V-I 等和弦进行，支持自定义增删和弦、整体移调、每和弦时值（1/2/4 拍）与 5 种节奏型（民谣扫弦、摇滚 16 分、慢摇、分解 53231323、指弹琶音）；节拍器与点按测速（TAP）。
- **名曲音乐厅**：内置《卡农 Canon in D》《致爱丽丝 Für Elise》《小星星》《欢乐颂》《奇异恩典》5 首公版曲目，支持速度倍率（0.6×–1.25×）与“双乐器合奏伴奏”（当前乐器弹主旋律，另一乐器自动柔和伴奏）。
- **跟我弹**：逐音高亮目标琴键或指板品位（识别音高，不限八度），弹对自动前进并统计进度。

### 录音与外部设备

- **灵感录音工作台**：同时录制演奏音符事件与真实输出声音，支持回放与循环；可导出 **Format 1 多轨标准 MIDI 文件（`.mid`）**——钢琴与吉他分轨并写入对应 GM 音色（Program Change），可直接导入 Cubase / FL Studio / Logic；也可导出 **音频文件（`.webm` / `.m4a`）**。录音时间统一基于 AudioContext 精确时钟，定时音符与和弦有准确的起止时长。
- **外接 MIDI 键盘**：支持 Web MIDI API 连接 USB / 蓝牙 MIDI 键盘，支持力度感应与延音踏板（CC64）。吉他模式下建立“MIDI 音符 → 吉他弦”映射，松开哪个音只释放对应弦，并处理采样未加载完成时提前松手的竞态。

---

## 在线部署到 GitHub Pages

本项目**纯静态、无打包步骤、无后端**，资源全部使用相对路径，天然支持 GitHub Pages 的子路径（`https://用户名.github.io/仓库名/`）。

仓库根目录已附带 `.nojekyll` 空文件，GitHub Pages 会跳过 Jekyll 构建，直接发布所有静态文件。

### 方式 A：网页端直接上传（最简单）

1. 在 GitHub 新建一个仓库（例如 `sonora-studio`）。
2. 点击 **Add file → Upload files**，把本目录下的**所有内容**上传（保持目录结构不变）：
   - `index.html`
   - `css/`、`js/`、`vendor/`、`samples/`、`screenshots/`、`licenses/`
   - `server.py`、`server.js`、`启动音乐工作室.bat`、`.nojekyll`、`README.md` 等
3. 打开仓库 **Settings → Pages**：
   - **Build and deployment → Source**：选择 `Deploy from a branch`
   - **Branch**：选择 `main`，文件夹选择 `/ (root)`，点击 **Save**
4. 等待约 1–2 分钟，访问你的在线地址：
   `https://<你的GitHub用户名>.github.io/<仓库名>/`

> 整个仓库体积约 **30 MB**，单个文件最大不足 0.3 MB，完全在 GitHub 与 GitHub Pages 的文件大小限制之内（GitHub Pages 站点建议不超过 1 GB）。

### 方式 B：Git 命令行推送

```bash
# 在本目录打开终端
git init
git add .
git commit -m "feat: SONORA virtual piano & guitar studio"
git branch -M main
git remote add origin https://github.com/<你的用户名>/<仓库名>.git
git push -u origin main
```

推送完成后按方式 A 的第 3 步开启 GitHub Pages 即可。

### 部署到其他静态托管

同样适用于 **Cloudflare Pages、Vercel、Netlify、Nginx、Apache 或任意对象存储静态网站托管**：直接发布根目录即可，无需任何环境变量或构建命令。

---

## 本地运行方式

> **为什么不建议直接双击 `index.html`？**
> 浏览器安全策略（`file://` 同源限制）会阻止网页通过 `fetch` 读取本地 MP3 采样文件，直接双击打开时页面会显示黄色提示横幅。通过下面任意一种本地 HTTP 方式或线上 HTTPS 打开即可正常发声。

### 1. Windows 一键启动（推荐）

双击目录中的 **`启动音乐工作室.bat`**：

- 若某些压缩软件或安全策略拦截 `.bat` 文件，目录内同时提供了内容完全一致的备用脚本 **`启动音乐工作室.cmd`**。
- 自动调用本机 Python（优先，`python` 失败后自动尝试 `py -3`）或 Node.js 启动本地服务器，不依赖第三方库，完全离线。
- 自动打开默认浏览器访问 `http://127.0.0.1:8765/`（若端口被占用会自动递增到空闲端口）。
- 演奏期间保持命令行窗口开启；关闭窗口即停止服务。

### 2. 手动命令行启动

```bash
# Python 3（任意操作系统）
python -m http.server 8080
# 然后浏览器打开 http://127.0.0.1:8080

# 或使用项目自带的脚本
python server.py        # Python 版（自动开浏览器、自动选空闲端口）
node server.js          # Node.js 版（零依赖，自动开浏览器）
```

推荐使用最新版 **Chrome、Edge 或 Firefox** 浏览器。

---

## 键盘映射与演奏指南

### 钢琴电脑键盘映射（双排错位模拟琴键）

基准八度默认为 `C4`，可通过界面加减或 `←` `→` 在 `C1–C5` 之间整体移动：

| 区域 | 电脑按键 | 对应音高（默认基准八度 C4） |
| --- | --- | --- |
| 下排白键 | `Z X C V B N M` | C4 D4 E4 F4 G4 A4 B4 |
| 下排黑键 | `S D`（空）`G H J` | C#4 D#4 F#4 G#4 A#4 |
| 上排白键 | `Q W E R T Y U I O P` | C5 D5 E5 F5 G5 A5 B5 C6 D6 E6 |
| 上排黑键 | `2 3`（空）`5 6 7`（空）`9 0` | C#5 D#5 F#5 G#5 A#5 C#6 D#6 |
| 功能键 | 按住 `Space` | 延音踏板（松手止音） |
| 功能键 | `←` / `→` | 键盘基准八度降低 / 升高 |

### 吉他电脑键盘映射

| 按键 | 功能 |
| --- | --- |
| `1` `2` `3` `4` `5` `6` | 依次拨响 6 弦（低音 E）至 1 弦（高音 E）；和弦模式下按当前和弦品位发声，闷音弦发出护弦声 |
| `Space` / `Z` / `↓` | 下扫和弦 |
| `Shift + Space` / `X` / `↑` | 上扫和弦 |
| `A` `S` `D` `F` `G` `H` | 触发 6 个快捷和弦（默认 C、G、Am、Em、F、D）并扫弦 |
| `C` | 右手切音 / 消音止弦 |

鼠标操作：点击任意品格试听单音，按住滑过品格连续弹奏旋律；在下方触控拨弦台按住拖动即可扫弦（触屏同样支持）。

---

## 技术架构与实现要点

- **音频引擎**：`Tone.js 15` + `Tone.Sampler`。MP3 采样由前端先以并发池下载并 `decodeAudioData` 解码为原生 `AudioBuffer`，再直接注入 `Sampler`，实现**真实的采样加载百分比进度**，避免二次请求；各采样音色间共享解码后的缓冲，切音色不重复下载同一份音频。
- **混音与效果架构**：采用录音棚式 **Send / Return** 架构——干声直接进入压缩器与限制器，混响（卷积混响）与延迟走独立效果回传总线，因此增大混响不会把干声冲淡。钢琴链路与吉他链路拥有各自独立的滤波、合唱、颤音与失真效果链。
- **示范播放的调度与停止机制**：
  - 使用 **25ms 间隔的前瞻式调度器（lookahead scheduler）**，只提前约 0.18 秒将纯数据事件物化为 Web Audio 音源，保证节拍精度的同时，点击停止时未排程的后续音符永远不会被创建。
  - 示范与录音回放使用**独立的采样器实例与专属总线**，并对所有产生的底层音源（`ToneBufferSource`）做引用追踪；停止时直接对每个叶子音源执行短淡出、原生 `AudioBufferSourceNode.stop()` 与 `disconnect()`，彻底解决预排程音符在停止后“死灰复燃”的问题，且不会切断用户自己正在键盘上演奏的音。
  - 异步加载期间通过会话编号（`sessionId`）拦截过期回调，防止连点或切换曲目时出现多场示范叠加播放。
- **吉他的弦物理建模与状态一致性**：单根弦同一时刻只保留一个主音；扫弦时不再对所有弦做“一刀切延迟清状态”，而是在各弦被拨到的错峰时刻精确换音，仅对闷音弦或未参与本次扫弦的弦提前制音；制音操作带序号快照保护，不会清除其后新弹的音符。外接 MIDI 吉他维护音符到琴弦的所有权映射，NoteOff 只释放对应弦。
- **分级采样预载与并发控制**：启动时只加载当前乐器的一组采样，单组加载并发限制为 4–6（依 CPU 线程数自适应），不再两组同时 28 路并发抢占带宽与解码内存；合奏所需的另一组默认采样在浏览器 `requestIdleCallback` 空闲阶段再后台低并发预热，兼顾低内存占用与合奏流畅度。
- **精确时钟录音与多轨 MIDI**：录音事件直接保存精确的 AudioContext 起止秒数；带 `duration` 的定时音符在触发时即生成闭合事件并在停止录音时按截止时间截断。MIDI 导出采用 **Format 1（速度轨 + 各音色独立音轨与 GM Program Change，避开打击乐通道 10）**。
- **和弦指法生成**：通过音程约束搜索（根音/三度/五度/七度必须齐全、跨度限制在四指可及范围内、无内嵌断弦），再叠加常用开放把位优先权重评分与手指分配，全部 120 种指法经过程序音高校验。

---

## 目录结构

```text
.
├── index.html                  # 页面入口（内联 SVG 图标，无外部字体/样式依赖）
├── css/
│   └── style.css               # 界面样式、材质与响应式布局
├── js/
│   ├── music-data.js           # 音高工具、120 种和弦指法、进行/节奏型、名曲与采样索引
│   ├── audio-engine.js         # Tone.js 采样器管理、效果链、混音总线、录音与 MIDI 导出
│   └── app.js                  # 界面渲染、键盘/鼠标/触控/MIDI 交互、示范调度与自动伴奏
├── vendor/
│   ├── Tone.js                 # 本地内置 Tone.js 15.1.22
│   └── Tone.js.LICENSE.txt     # Tone.js MIT 许可证
├── samples/                    # 本地真实采样（MP3，共 167 个文件）
│   ├── piano/                  # C1–C8 钢琴采样（85 个）
│   ├── guitar-acoustic/        # 钢弦民谣吉他采样（37 个）
│   ├── guitar-nylon/           # 尼龙古典吉他采样（28 个）
│   └── guitar-electric/        # 电吉他采样（17 个）
├── screenshots/                # README 展示截图
├── licenses/                   # 采样包许可证与原始音源清单
├── 启动音乐工作室.bat          # Windows 一键启动脚本（纯 ASCII 内容，兼容中文路径）
├── 启动音乐工作室.cmd          # 备用启动脚本（内容相同，防止压缩工具过滤 .bat）
├── server.py                   # Python 本地服务器（HTTP/1.1、线程池、端口自动递增）
├── server.js                   # Node.js 备用本地服务器
├── THIRD_PARTY_NOTICES.txt     # 第三方组件与 CC BY 3.0 音源署名
├── LICENSE                     # 项目代码 MIT 许可证
└── 使用说明.txt                # 面向普通用户的纯文本使用说明
```

---

## 常见问题

1. **打开页面后按键盘没声音？**
   浏览器自动播放策略要求首次声音必须由用户手势触发。先在页面里点击一下琴键或按任意演奏键即可解锁 AudioContext；右上角状态胶囊会显示“音源就绪 · 正在演奏”。

2. **切换乐器或切换尼龙吉他 / 清音 / 过载时前几秒没反应？**
   为降低初始内存峰值与解码并发，启动时只加载当前使用的乐器采样（其余音色在首次使用时按需加载，带旋转加载指示）。切换吉他预设加载完成后会自动播放一次当前和弦作为提示，之后切换为即时响应。合奏伴奏所需的另一乐器默认采样会在浏览器空闲时自动后台预热。

3. **导出的音频是什么格式？**
   录音时通过 `MediaRecorder` 捕获主输出总线：Chrome / Edge / Firefox 通常生成 `.webm`（Opus 编码），Safari 生成 `.m4a`，可直接用常见播放器或剪辑软件打开。导出的 `.mid` 为通用 MIDI 格式。

4. **GitHub Pages 上加载慢吗？**
   首次访问钢琴与民谣吉他需要加载约 23 MB 的 MP3，本地/宽带下通常 2–5 秒即可完成，且进度条为真实下载与解码进度。其余吉他音色在首次切换时加载。

5. **移动端可以玩吗？**
   支持响应式布局与触屏点击琴键、品格、扫弦按钮和触控拨弦台。专业弹奏体验仍以桌面键盘 + 鼠标为佳。

---

## 许可证与音源署名

### 代码

项目代码基于 [MIT License](LICENSE) 开源。`README.md` 可自由修改用于你的项目主页。

### 第三方组件

- **Tone.js 15.1.22**：MIT License — https://github.com/Tonejs/Tone.js
- **tonejs-instruments**（采样整理与索引来源）：MIT License — Copyright (c) 2018 Nicholaus P. Brosowsky，https://github.com/nbrosowsky/tonejs-instruments

### 采样音色（CC BY 3.0）

依据 **Creative Commons Attribution 3.0（CC BY 3.0）** 使用，原始采样作者与来源如下（完整清单见 `licenses/sample-source-info.txt` 与 `THIRD_PARTY_NOTICES.txt`）：

| 音色目录（文件数） | 上游清单标注 | 原始音源作者 / 项目与原始链接 | 本包上游目录（可核对） |
| --- | --- | --- | --- |
| `piano`（85 个） | `piano - VSO2` | VSCO 2 Community Edition，Versilian Studios · http://vis.versilstudios.net/vsco-community.html | https://github.com/nbrosowsky/tonejs-instruments/tree/master/samples/piano |
| `guitar-acoustic`（37 个） | `guitar ac - Iowa` | University of Iowa Musical Instrument Samples (MIS) · http://theremin.music.uiowa.edu/ | https://github.com/nbrosowsky/tonejs-instruments/tree/master/samples/guitar-acoustic |
| `guitar-nylon`（28 个） | `guitar ny - Freesound - 11573__quartertone__classicalguitar-multisampled` | Freesound 用户 **quartertone**，作品 `11573` · https://freesound.org/people/quartertone/sounds/11573/ | https://github.com/nbrosowsky/tonejs-instruments/tree/master/samples/guitar-nylon |
| `guitar-electric`（17 个） | `guitar el - Karoryfer` | **Karoryfer Samples** · https://www.karoryfer.com/karoryfer-samples | https://github.com/nbrosowsky/tonejs-instruments/tree/master/samples/guitar-electric |

**修改情况披露（遵循 CC BY 3.0 第 3(a)(3) 条）**：
- 上游 `tonejs-instruments` 对原始录音做过一致性处理（裁切首尾静音、淡入淡出包络、音量匹配/归一化、降噪，必要时音高校正），见上游 README。
- 本项目仅选取上游 MP3 格式子集（未打包上游 WAV/OGG 重复文件），剔除了尼龙吉他上游超出标准音域的异常采样 `B1.mp3`；MP3 文件本身未做任何重编码或音频编辑，仅在 `js/music-data.js` 中建立文件名到 MIDI 音高值的索引。
- 更完整的逐项署名与许可说明见 `licenses/SAMPLE_ATTRIBUTION.txt`。

- 内嵌的 5 首示范曲目（《卡农》《致爱丽丝》《小星星》《欢乐颂》《奇异恩典》）旋律均为公版（Public Domain）作品。

---

欢迎 Star、Fork 或提交 Issue 与改进建议。
