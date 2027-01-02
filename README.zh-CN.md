# DeAmbient Mode

**一款开源应用，用来替代三星已停止提供的氛围模式（Ambient Mode），适用于 The Frame 及其他 Tizen 电视。**

[English](README.md#english) · [Español](README.md#español) · [Italiano](README.it.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md)

*本翻译由 Claude 完成，欢迎社区校对（提交 Pull Request 或 Issue）。*

![Version](https://img.shields.io/badge/version-1.12.1-blue) ![Tizen](https://img.shields.io/badge/Tizen-5.5%20%7C%206.5-1428a0) ![License: MIT](https://img.shields.io/badge/license-MIT-green)

![DeAmbient Mode 在三星 The Frame 上的效果](docs/screenshots/home.jpg)

| | |
|---|---|
| ![画廊墙：你自己的照片，配白色卡纸装框](docs/screenshots/frames-gallery.jpg) | ![单幅装框作品，配米白色卡纸](docs/screenshots/frames-single.jpg) |
| ![石膏墙面上的单幅装框模式：一侧是时钟和天气，另一侧是我的球队](docs/screenshots/frames-wall.jpg) | ![◀ 面板：选择墙面并实时预览](docs/screenshots/panel-wall.jpg) |
| ![你自己的视频，配黑色卡纸装框](docs/screenshots/frames-video.jpg) | ![艺术画廊：美国国家美术馆（National Gallery of Art）](docs/screenshots/gallery-art.jpg) |
| ![太空画廊：NASA](docs/screenshots/gallery-space.jpg) | ![白瓷时钟](docs/screenshots/clock-porcelain.jpg) |
| ![预报时钟](docs/screenshots/clock-forecast.jpg) | ![圆环时钟](docs/screenshots/clock-ring.jpg) |
| ![深色浮雕时钟](docs/screenshots/clock-soft-dark.jpg) | ![计时码表时钟](docs/screenshots/clock-chronograph.jpg) |
| ![侧边菜单](docs/screenshots/menu.jpg) | ![氛围分组：风景、动态背景、艺术、太空和我的氛围](docs/screenshots/menu-ambiences.jpg) |
| ![带 3 天预报的天气卡片](docs/screenshots/weather-card.jpg) | ![带 5 天预报的天气横条](docs/screenshots/weather-bar.jpg) |
| ![带 5 天预报的天气竖列](docs/screenshots/weather-column.jpg) | ![带实时预览的天气布局菜单](docs/screenshots/menu-weather-layout.jpg) |
| ![艺术分组](docs/screenshots/menu-art.jpg) | ![创建氛围：从U盘中选择照片和视频](docs/screenshots/menu-create.jpg) |
| ![创建氛围：全屏、单幅装框或画廊墙](docs/screenshots/menu-frame-style.jpg) | ![带实时预览的时钟样式菜单](docs/screenshots/menu-clock-styles.jpg) |
| ![音乐菜单：电台搜索与电台列表](docs/screenshots/menu-music.jpg) | ![调暗菜单：夜间时段与亮度级别，以及闲置时调暗](docs/screenshots/menu-dimming.jpg) |
| ![语言菜单：八种语言，每种都以其自身的语言显示](docs/screenshots/menu-language.jpg) | ![每个氛围都有缩略图；移动选择时背景实时预览](docs/screenshots/menu-ambience-thumbs.jpg) |
| ![艺术画廊的 ◀ 面板：装框、卡纸、墙面、画框、切换间隔和作品信息](docs/screenshots/panel-art.jpg) | ![◀ 面板：选择画框并实时预览](docs/screenshots/panel-frame.jpg) |
| ![自己照片的 ◀ 面板：卡纸、墙面、画框、顺序和切换间隔](docs/screenshots/panel-photos.jpg) | ![关于：版本、致谢和新版本提示](docs/screenshots/menu-about.jpg) |
| ![“我的球队”菜单：最多三支球队](docs/screenshots/menu-teams.jpg) | ![下载内容：索引中的合集列表](docs/screenshots/menu-download.jpg) |

---

DeAmbient Mode 是一款普通的电视应用（不使用 Art Mode），能把屏幕变成宁静的氛围显示屏：循环播放的自然风光视频、时钟、日期、天气，还可以按需播放背景音乐。一切都用电视遥控器操作。

**当前版本：1.12.1** · 1.12.1 版本已在三星 The Frame 43 英寸（QN43LS03TA，2020 款，Tizen 5.5）上测试。

### 1.12.1 新功能

- **相册可以编辑**：在*我的氛围*中，按 OK 显示相册，按 ▶ 打开*编辑相册*：*相册中的照片*（按 OK 移除或恢复，照片在菜单后面大图显示）、*添加照片*、用电视键盘*重命名*，以及*删除相册*（再按一次 OK）。用U盘文件夹创建的氛围也可以这样编辑。
- **每个相册都有缩略图**：取第一张照片。已有的相册会自动逐个生成；未插入U盘时缩略图变暗，并说明原因。
- **看到照片时直接移除**：屏幕上播放相册时，◀ 面板提供*移除这张照片*（再按一次 OK）和*编辑相册*。任何文件都不会被删除。
- **轮换合集更新更平顺**：照片分步缩小，在后台更新时每张之间稍作停顿；可选的诊断功能也不再重复记录相同的警告。
- **打不开的作品**：如果氛围因为合集重新下载而丢失了作品，应用会在启动时重新找回。删除已下载内容时，收藏和氛围中使用的作品会保留，并显示数量。删除某个相册里的单件作品时，会先提示，并同时将它移出相册。
- **收音机连续播放数小时**：以前收听几小时后，电视的内存可能逐渐耗尽直至卡死。现在，如果某段音频无法解码，就会跳过它，收音机继续播放。电视卡顿后，收音机也不再无故重新连接。
- **装框模式在内存中保留的图层更少**。

### 1.12.0 新功能

- **类似 The Frame 的装框模式**：作品现在就是背景，位置固定不动。时钟、天气、我的球队和作品署名显示在前面，根据作品形状排在两侧或底部横带，文字颜色随卡纸调整。隐藏它们或打开菜单都不会移动画面。已有的装框氛围也会采用这种样式。
- **墙面**：在 ◀ 面板的*墙面*中，可以把画框挂在平整石膏、混凝土、刷漆砖墙、木纹、亚麻、壁纸或深色纯色墙上（选*无*时卡纸铺满屏幕）。画廊墙也可以使用。
- **按 OK 隐藏全部**：在任何模式下隐藏小组件和署名。10 分钟不使用遥控器也会自动隐藏（*时钟与天气 → 无操作时隐藏*：5 到 60 分钟，或关闭）；按任意键即可恢复。
- **在照片和视频上更易读**：小组件显示在半透明的深色卡片上。
- **全新侧边菜单**：悬浮卡片、浅色高亮的选中行，◀ 面板顶部显示作品名称和作者。

### 1.11.0 新功能

- **合集索引**：拥有许多合集的网站可以发布一个*索引*（格式见 [docs/coleccion.md](docs/coleccion.md)）。在**场景 → 下载内容**中输入索引网址，电视会显示合集列表（名称、作品数量、横向或竖向），选择其中一个即可导入。目前已可使用 Wallside 的索引（28 个公有领域博物馆艺术合集）。
- **在线合集的轮换缓存**：不再保存整个合集（约 24 MB），而是只保留 12 件作品（可选 6、12 或 24 件），每天更新：新作品替换最旧的作品。收藏的作品、相册中的作品和正在显示的作品永远不会被删除。12 件作品约占 8 MB，不会动用电视保留的 50 MB 空闲空间；没有网络时也不会有任何可见变化（已保存的内容保持不变）。在网址的选项中：*立即更新*、*保存的作品数*、*停止轮换*。在 ◀ 面板中，作品会提示即将被更新，并可选择保留（★）。如果已保存整个合集，选择轮换缓存时会要求确认，并说明将删除多少件作品。
- **长标题**：标题最多 120 个字符（以前在 80 个字符处被截断），屏幕上以“…”缩略。*我的照片*在全屏幻灯片模式下更新时不会重新开始（相框和画廊模式会在更新结束后重新布置一次）。

### 1.10.0 新功能

- **下载内容**：在 **氛围 → 下载内容** 中输入网址（用屏幕键盘，或 USB/蓝牙键盘），电视就会下载照片（JPG、PNG、WebP）、动画（动态 WebP 或 [Lottie](https://lottiefiles.com)）、MP4 视频（H.264），或整个**合集**（一个小型 JSON 文件，参见 [docs/coleccion.md](docs/coleccion.md)）。推荐的来源有 GitHub/jsDelivr、Internet Archive 和 Cloudflare R2，但任何可直接访问的 `https` 链接都可以；Google Drive 和 Dropbox 的分享链接由应用自动转换（Drive 在文件较大时会失败）。
- **安全且可取消**：每个文件和总进度都有进度条，并提供*取消下载*；文件在保存前会按其真实内容进行检查：绝不会是 HTML 或代码，还会检查大小、电视的可用空间（放不下就不会开始）以及电视能否播放该视频。你输入的网址会被记住，所有下载的内容都可以在菜单中删除。
- **各归其位**：照片进入 *艺术 → 我的照片*，动画进入*动态背景*，视频进入 *氛围 → 我的视频*，并在屏幕上标注作者和许可协议。
- **收藏的照片和相册**：在 *我的氛围 → 管理照片* 中标记收藏，并创建把U盘中的照片与已下载的照片混合在一起的**相册**（U盘中的照片只在插着U盘时显示）。相册和其他氛围一样：全屏、单幅装框或画廊墙、随机顺序、切换间隔和 ◀ 面板。
- **我的球队**：在 *菜单 → 我的球队* 中最多选择 3 支球队（足球、NBA、NFL、MLB、NHL），屏幕上会显示一张卡片，包含下一场比赛（队徽、对手、赛事、按你电视所在时区显示的日期和时间）、比赛进行时的实时比分以及结束后的最终结果。数据来自 ESPN（非官方公开 API，无需密钥：可能随时变动，出错时卡片会自动隐藏）。
- **下载的照片更小了**：下载的照片会按屏幕尺寸缩小后保存（一幅几 MB 的博物馆作品只剩几百 KB，肉眼看不出损失），来自合集的作品会在署名中显示博物馆（*艺术家 · 博物馆 · 来源：Wallside*，例如 *Rembrandt · Rijksmuseum · 来源：Wallside*）。
- **◀ 面板不再缩小画面**（部分电视，感谢 @raby，[#11](https://github.com/dropdream/DeAmbient-Mode/pull/11)），并可用 `tools/check-width.js` 检查（[#12](https://github.com/dropdream/DeAmbient-Mode/pull/12)）。

### 1.9.0 新功能

- **按 ◀ 在右侧打开面板**，可调整当前画面的相关设置：卡纸颜色和宽度、画框、展示方式、你的照片的顺序和切换间隔，以及作品信息，并带有实时预览（按返回键撤销，按 OK 保存）。艺术画廊现在可以配卡纸**装框**显示，并且可以逐个画廊单独设置。
- **8 种语言**（在 es 和 en 之外新增 it、fr、de、ja、ko、zh），应用启动时使用电视的语言。
- **更清爽的菜单**：氛围带有缩略图和背景预览，内容不会被截断，设有安全边距，新增带致谢的*关于*页面。
- **你自己的照片**：随机顺序，以及切换间隔（15 秒到 30 分钟）。**收藏电台。** 夜间的亮度提示更加清晰。
- **新版本提示**（每天一次，不会下载任何内容）。此外，自 1.8.2 起：播放音乐不再导致视频背景卡住，三星的屏幕保护程序也会保持关闭。

### 功能

- **8 种语言**：Español、English、Italiano、Français、Deutsch、日本語、한국어 和 简体中文。应用启动时使用电视的语言（若不在这些语言之列，则使用英语），也可以在菜单中更改。日语、韩语和中文使用电视自带的字体；如果电视没有对应字体，这些语言就不会出现在列表中。
  意大利语翻译由 [konqueror81](https://github.com/konqueror81) 完成；法语、德语、日语、韩语和中文由 Claude 翻译，**需要母语者校对**：如果你会其中某种语言，发现表达不自然，欢迎针对 `ambiente/js/i18n.js` 提交 Issue 或 Pull Request。
- **氛围**：16 段循环播放的视频（自然风光：丛林瀑布、雾中瀑布、冰岛、云雾森林、薄雾中的树林、平静的大海、多云的天空、禅意日落、银河、星尘；动态背景：六边形光斑、光斑灯影、金色光斑、粒子波浪、流动的色彩；以及圣诞节），每段视频都在屏幕上标注来源；另有动态的*极光*背景和黑色的*极简*屏幕。
  视频并不包含在应用内：电视首次联网时会自行下载（下载完成前以在线方式播放），因此安装包只有约 1 MB，连较旧的电视也装得下。氛围列表会从本仓库更新，所以新的氛围无需重新安装就会出现。电视存储空间不足时，可在菜单中关闭 **氛围 → 将视频保存到电视**：视频将始终在线播放，已保存的副本会被删除（约 170 MB）。
- **艺术与太空画廊**（无需 API 密钥，均属公有领域），在虚化背景上完整显示作品，并在屏幕上标出标题、作者、年代和来源：
  - [National Gallery of Art](https://www.nga.gov/open-access-images.html)（华盛顿）：风景画、印象派、海与河、静物与花卉、城市与建筑。
  - [Cleveland Museum of Art](https://www.clevelandart.org/open-access)：北斋版画、精选绘画。
  - [NASA Image Library](https://images.nasa.gov)：星云、星系、从太空看地球。
  - 按 ◀ 可以**完整**查看每件作品（在虚化背景上），也可以配卡纸**装框**查看（卡纸的颜色、宽度和画框随你选择），并以大号字体显示其标题、作者、年代、来源和许可。
- **你自己的照片和视频**：用U盘中的任意文件夹创建氛围，自行选择要显示哪些照片和视频以及显示方式：
  - *全屏*：幻灯片放映（照片缓慢缩放，每分钟一张；视频播放到结束）。
  - *单幅装框*：一次一件作品，固定在中央作为背景，卡纸有六种颜色，还可以选择墙面和画框；小组件显示在前面。
  - *画廊墙*：最多三件装框作品，一次更换一件（同时最多播放一个视频，这样性能较弱的电视也能保持流畅）。
  在*画廊墙*中，画框位于屏幕的空闲区域，避开时钟。展示方式、卡纸、**顺序**（按顺序或随机：每次应用启动时以及每轮播放结束后重新洗牌）和**切换间隔**（15 秒、30 秒、1、2、5、10 或 30 分钟；视频会播放到结束）之后都可以在 *氛围 → 我的氛围*（在你的氛围上按 ▶）中修改。
- **下载内容**（**氛围 → 下载内容**）：可从任意可直接访问的 `https` 链接下载照片（JPG、PNG、WebP）、动态 WebP、[Lottie](https://lottiefiles.com) 动画（canvas 渲染，不含外部图片）、MP4 视频（H.264，最高 1920×1080）和合集（`docs/coleccion.md`），带进度条和*取消下载*。它会转换 Google Drive 和 Dropbox 的分享链接，记住你输入的网址，检查真实类型、大小、可用空间以及电视能否播放该视频，并且绝不保存代码。照片进入 *艺术 → 我的照片*，动画进入 *动态背景*，视频进入 *我的视频*，并在屏幕上标注作者和许可协议；可在 *下载内容 → 已下载内容* 中删除。
- **收藏的照片和相册**：*我的氛围 → 管理照片* 会列出已下载的照片和U盘中的照片；按 OK 标记收藏，按 ▶ 打开选项。*创建相册* 可以混合这两类照片（收藏的照片默认已选中），并像你的其他氛围一样显示；按 ▶ 可编辑。
- **我的球队**（*菜单 → 我的球队*）：一张显示最多 3 支球队（足球、NBA、NFL、MLB、NHL）下一场比赛的卡片：队徽、对手、赛事、按你电视所在时区显示的日期和时间；比赛进行时显示实时比分，结束后显示最终结果。它位于时钟的对角位置，会避开天气、画框和作品署名，随调暗功能变暗，并像时钟一样缓慢漂移。数据来自 ESPN（非官方公开 API，无需密钥；出错时卡片会隐藏）。
- **12 种时钟样式**：电子 24h、电子 12h，以及 10 种指针式设计：白瓷、预报（12 小时天气圆环）、圆环、计时码表、扇形、轨道、数字刻度、轮廓、浅色浮雕和深色浮雕。
- **时钟自定义**：7 种字体、3 种大小、5 个屏幕位置、3 种日期格式（完整、简短、含周数），可以显示或隐藏日期、天气和正在播放的歌曲。在菜单中移动选择时，样式会实时预览。
- **天气**数据来自 [Open-Meteo](https://open-meteo.com)（无需 API 密钥），共有 4 种布局：
  - *时钟下方*：单行显示当前天气。
  - *卡片 · 3 天*：时钟旁边的半透明卡片。
  - *横条 · 5 天* 和 *竖列 · 5 天*：显示今天（含日出和日落）以及未来 5 天的图标、最高/最低气温和降雨概率。它们始终位于时钟的对侧。
  可以用屏幕键盘搜索任意城市。预报会被保存下来，所以电视一开机就能立即显示。
- **音乐**：
  - 网络电台：内置 12 个电台（SomaFM、Radio Paradise、Radio Swiss Jazz/Classic、lo-fi 等），并通过 [Radio Browser](https://www.radio-browser.info) 提供全球电台搜索。
  - **收藏电台**：可以收藏正在播放的电台，也可以收藏列表或搜索结果中的任意电台（在电台上按 ▶ 打开选项），收藏的电台会排在*收藏*列表最前面，顺序由你决定。收藏保存在电视上，无需账号。
  - 你的 MP3：可播放U盘上的任意文件夹（MP3、M4A、AAC、OGG、WAV、FLAC）。
  - 打开应用时会恢复上次的选择。
  - 播放音乐不再导致视频背景卡住：电台和 USB 音乐通过 Web Audio 播放；需要使用常规播放器的电台，在播放期间会显示视频的静止画面（并缓慢缩放）。应用还会阻止三星的屏幕保护程序出现。
- **亮度与调暗**：用 ▲/▼ 调节，夜间自动调暗（默认 23:00–07:00），遥控器 30 分钟无操作后也会调暗。两者都可以在菜单中设置（**调暗**：时段、级别、等待时间和闲置时的级别；0% = 黑屏）。如果亮度为 100% 时屏幕仍然偏暗，那是夜间调暗在起作用：提示会说明这一点（“亮度 100% · 夜间 35%”），在 100% 时再按一次 ▲，即可在今晚剩余时间内取消调暗。
- **更清爽的菜单**：氛围带有缩略图，停留在某个氛围上时背景会实时预览（按返回键撤销）；所有标签在任何语言下都能完整显示；较长的列表会提示上方或下方还有更多内容。
- **新版本提示**：应用每天一次读取本仓库中发布的版本号，如果有更新的版本，会在*关于*页面中说明，并以不打扰的消息提示（每个版本仅提示一次）。它不会下载或运行任何内容：你可以通过 Apps2Samsung 或在电脑上更新。
- **防烧屏保护**：时钟每分钟会偏移几个像素。

### 遥控器

| 按键 | 功能 |
|---|---|
| ▶（右） | 打开侧边菜单 |
| ◀（左） | 打开右侧面板：当前画面的设置和信息 |
| ▲ / ▼ | 调节亮度（夜间在 100% 时再按一次 ▲：取消今晚的夜间调暗） |
| OK | 显示 / 隐藏小组件和作品署名 |
| 播放/暂停 | 暂停或继续播放音乐 |
| CH+ / CH-（或 ⏭ / ⏮） | 下一个 / 上一个电台或歌曲 |
| 停止 | 关闭音乐 |
| 返回（Return） | 退出应用 |

在菜单中：▲/▼ 移动，OK 或 ▶ 进入或选择，◀ 或返回键退回上一级（在电台上按 ▶ 会打开其选项）。菜单会在 30 秒后自动关闭。

### 安装到电视

你需要一台与电脑处于同一网络的三星 Tizen 电视、[Node.js](https://nodejs.org) 18+，以及 [Tizen Studio](https://developer.tizen.org/development/tizen-studio/download) 命令行工具（CLI）。普通的 Tizen 作者证书即可，不需要三星证书。[ffmpeg](https://ffmpeg.org) 为可选项。

1. **获取代码**
   ```bash
   git clone https://github.com/dropdream/DeAmbient-Mode.git
   cd DeAmbient-Mode
   ```
   电视会自行下载视频。只有在电脑上预览时才需要运行 `node tools/download-videos.js`。
2. **在电视上开启开发者模式**：打开*应用*，用遥控器输入 `1 2 3 4 5`（部分型号需要通过“应用”中的 ⚙ 设置图标），把*开发者模式*切换为**开**，输入电脑的 IP 地址，然后重启电视。
3. **创建证书和安全配置文件**（只需一次）：
   ```bash
   tizen certificate -a ambiente -p <password> -n DeAmbient -f ambiente -- <folder>
   tizen security-profiles add -n ambiente -a <folder>/ambiente.p12 -p <password>
   ```
   请妥善保存 `.p12` 文件及其密码：以后更新应用时需要使用同一个证书。
4. **安装**（Windows）：
   ```powershell
   powershell -ExecutionPolicy Bypass -File tools\deploy.ps1 -TvIp 192.168.1.50
   ```
   也可以把 IP 地址保存到 `tools/.tv-ip` 中。在 macOS/Linux 上请手动执行相同的步骤：`sdb connect <ip>`、`tizen package -t wgt -s ambiente -- <copy of ambiente/>`、`tizen install -n DeAmbient.wgt -s <ip>:26101`、`tizen run -p AmbFrame01.Ambiente -s <ip>:26101`。

安装完成后，应用会以 **Ambiente** 的名称出现在电视的应用列表中。

### 自定义

- `ambiente/data/catalogo.js`：视频氛围（Pixabay 链接、署名、名称）。电视会从 GitHub 获取最新版本。
- `ambiente/js/settings.js`：默认城市、默认夜间时段和无操作超时时间（可在菜单中更改）、画廊（可以添加你自己的 NASA 或 Cleveland 搜索）、快捷城市和电台。
- 在菜单中所做的所有选择都会保存在电视上。
- 在电脑上预览：`node tools/serve.js` → http://localhost:5180（方向键、Enter 和 Esc 对应遥控器按键）。

### 项目结构

| 路径 | 说明 |
|---|---|
| `ambiente/` | 电视应用（纯 HTML、CSS 和 JavaScript，无需构建） |
| `ambiente/js/relojes.js` | 指针式时钟设计（SVG） |
| `ambiente/js/musica.js` | 电台和 USB 音乐播放器 |
| `ambiente/js/audio-web.js` | 通过 Web Audio 播放电台和 USB 中的 MP3/AAC，使背景视频在播放 `<audio>` 时会卡住的电视上仍能继续播放 |
| `ambiente/js/fondo-quieto.js` | 当电台需要使用常规 `<audio>` 时的备用方案：播放期间，视频会替换为静止画面（缓慢缩放） |
| `ambiente/js/pantalla.js` | 应用在前台显示期间关闭三星的屏幕保护程序（`webapis.appcommon.setScreenSaver`） |
| `ambiente/js/cuadros.js` | 配卡纸的装框作品（单幅装框和画廊墙模式） |
| `ambiente/js/capa.js` | 装框作品前面的小组件层（两侧或底部横带） |
| `ambiente/js/clima.js` | 天气卡片、横条和竖列 |
| `ambiente/js/videos.js` · `ambiente/data/catalogo.js` | 在电视上下载视频 · 视频氛围列表 |
| `ambiente/js/descargas.js` · `ambiente/lib/` | 下载内容：网址转换、真实类型检查、下载以及已下载列表 · [lottie-web](https://github.com/airbnb/lottie-web) *light canvas* 版本（MIT） |
| `ambiente/js/menu.js` | 侧边菜单 |
| `ambiente/js/i18n.js` | 8 种语言的文本 |
| `ambiente/js/novedades.js` | 新版本提示（读取已发布的版本号） |
| `ambiente/thumbs/` | 菜单缩略图（`tools/make-thumbs.js`） |
| `tools/deploy.ps1` | 打包、安装并在电视上启动 |
| `tools/download-videos.js` | 下载背景视频，用于电脑预览 |
| `ambiente/js/galerias.js` · `ambiente/data/nga.js` | 艺术与太空画廊 · 精选的 National Gallery of Art 列表 |
| `tools/build-galleries.js` | 根据 National Gallery of Art 的开放数据重新生成 `nga.js` |
| `tools/serve.js` | 本地预览服务器 |
| `tools/screenshots.js` | 重新生成 README 截图 |
| `tools/make-thumbs.js` | 重新生成菜单缩略图 |
| `tools/check-menu.js` | 检查菜单在每种语言下是否都能完整显示 |
| `tools/probar-descargas/` | 在电脑浏览器（Chromium 69）中测试*下载内容*：真实文件、模拟电视和菜单 |
| `docs/coleccion.md` · `docs/ejemplos/` | 合集文件格式 · 一个小型示例合集 |
| `tools/check-width.js` | 检查打开和关闭 ◀ 面板及菜单时，页面宽度是否始终保持 1920 像素 |

### 已知限制

- 保存在 Art Mode 中的照片（“My Photos”）无法被应用访问；请使用U盘。
- Spotify、YouTube Music 等流媒体服务无法在应用内播放。
- 电视浏览器是 Chromium 85（Tizen 6.5）、69（Tizen 5.5）或 56（Tizen 4.0）：较新的 CSS/JS 特性可能无法使用（参见 [CONTRIBUTING](CONTRIBUTING.md)）。
- 下载的视频必须是 H.264 编码的 MP4（最高 1920×1080）；Google Drive 链接在文件较大时经常失败。Lottie 动画是绘制在 canvas 上的，所以非常复杂的动画帧率可能低于 30 fps。
- 日语、韩语和中文使用电视上已安装的字体。如果电视没有这些字体，这些语言就不会出现在语言列表中。

### 参与贡献

欢迎 Fork 和提交 Pull Request：新的时钟样式、氛围、翻译（以及对翻译的修正），还有在其他电视型号上的测试反馈。详见 [CONTRIBUTING.md](CONTRIBUTING.md)。

### 致谢

- [PatrickSt1991](https://github.com/PatrickSt1991)：将 DeAmbient Mode 添加到 Apps2Samsung 社区目录。
- [konqueror81](https://github.com/konqueror81)：意大利语翻译。
- [raby](https://github.com/raby)：代码贡献。

---

## 署名与来源

- 作者：**ECEDO** · 2026
- 背景视频：[Pixabay](https://pixabay.com/videos/)（Pixabay 内容许可，需另行下载），作者：[favorisxp](https://pixabay.com/users/favorisxp-7789641/)、[tommyvideo](https://pixabay.com/users/tommyvideo-3092371/)、[mario_krimer](https://pixabay.com/users/mario_krimer-34815979/)、[amit_artios](https://pixabay.com/users/amit_artios-34265881/)、[olenchic](https://pixabay.com/users/olenchic-16658974/) 和 [motionvision](https://pixabay.com/users/motionvision-8194567/)。每段视频的页面链接见 `ambiente/data/catalogo.js`。
- 艺术：[National Gallery of Art](https://www.nga.gov/open-access-images.html) 和 [Cleveland Museum of Art](https://www.clevelandart.org/open-access) 的开放访问内容（CC0） · 太空：[NASA Image and Video Library](https://images.nasa.gov)（NASA 并不为本项目背书）
- 艺术收藏：[Wallside](https://github.com/wallsideapp)（收藏索引与公有领域博物馆艺术作品）
- 天气：[Open-Meteo](https://open-meteo.com) · 电台目录：[Radio Browser](https://www.radio-browser.info) · 体育：[ESPN](https://www.espn.com)（非官方 API）
- 字体：Josefin Sans、Cormorant Garamond、Playfair Display、Quicksand、Bebas Neue、Space Mono —— SIL Open Font License（[OFL.txt](ambiente/fonts/OFL.txt)）

DeAmbient Mode 是一个独立项目，与三星没有任何关联，也未获得三星的认可或背书。“Samsung”“The Frame”和“Tizen”是其各自所有者的商标。

代码许可：[MIT](LICENSE)。
