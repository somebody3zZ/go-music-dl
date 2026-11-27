# Go Music DL

> ⭐ 如果这个项目对你有帮助，欢迎点一个 Star。

<p align="center">
  <img src="./internal/web/templates/static/images/icon.png" alt="Music Downloader Icon" width="220" />
</p>

Go Music DL 是一个多平台音乐**搜索与下载**工具，支持 **Web**、**TUI** 和**桌面端**。它负责「搜索拉取片源 → 解析 → 下载」这条链路：聚合网易云音乐和 QQ 音乐，浏览歌单、专辑、排行榜与分类，解析分享链接，把音频、封面和歌词保存到本地或同步到 WebDAV。它也提供一套 AI 可调用的接口，方便 Agent 直接搜索和下载，详见 [AI / Agent 调用](#ai--agent-调用)。

## 本仓库说明（个人精简 fork）

本仓库是 [guohuiyuan/go-music-dl](https://github.com/guohuiyuan/go-music-dl) 的精简分支（分支名 `only-qq-netease`），只保留「搜索 → 解析 → 下载」这条链路：

- **音乐源**：仅**网易云音乐**和 **QQ 音乐**（含 QQ 微信登录变体）。酷狗、酷我、咪咕、千千、汽水、5sing、Jamendo、JOOX、Bilibili、Apple Music、Spotify 等源已连同 `music-lib` 中的实现一并删除。
- **已移除**：Web / TUI 播放器与试听、本地音乐库、AI 遥控播放器接口、视频生成与视频导出。
- **无账号体系**：没有管理员账号、登录页、setup token，打开即用。服务只监听 `127.0.0.1`，仅建议本机使用；远程访问请走 SSH 隧道或在反向代理上做鉴权。
- **元数据嵌入**：mp3 由纯 Go 写入 ID3 标签（不需要外部工具）；flac / m4a / wma 需要 ffmpeg（通过 `MUSIC_DL_FFMPEG` 或 PATH 提供）。

下面「下载安装」「桌面端 / 移动端」「Docker」「Android / iOS 构建」等章节属于**上游内容，本 fork 未使用也未验证**，仅作参考。

## 单文件便携版（本 fork 新增）

```bat
build-portable.cmd
```

产物为 `dist\music-dl.exe`（约 165 MB），把 ffmpeg 与许可文本内嵌进二进制：

- 双击即启动 Web 界面并自动打开浏览器（无参数时等价于 `web`）
- 首次运行把 ffmpeg 释放到 `data\tmp\`、许可文本释放到 `data\licenses\`
- 所有数据保存在 exe 同目录的 `data\` 下，不写注册表，可整体拷贝到别的机器

内部的 `-tags portable` 只影响这个产物；普通 `go build` 的体积与行为不变（无参数仍进 TUI）。

## 下载安装

推荐优先下载与操作系统和 CPU 架构匹配的桌面版。Rust 桌面版与 Go 桌面版均可使用，不确定时优先选择 Rust 桌面版。所有下载项也可在
[GitHub Releases](https://github.com/guohuiyuan/go-music-dl/releases/latest) 查看和选择。

| 平台 | 推荐下载 | 其它版本 |
| --- | --- | --- |
| Windows x64 | [Rust 桌面版](https://github.com/guohuiyuan/go-music-dl/releases/latest/download/music-dl-desktop-rust-windows-amd64.zip) | [Go 桌面版](https://github.com/guohuiyuan/go-music-dl/releases/latest/download/music-dl-desktop-go_windows_amd64.zip) · [Rust ARM64](https://github.com/guohuiyuan/go-music-dl/releases/latest/download/music-dl-desktop-rust-windows-arm64.zip) · [Rust 32 位](https://github.com/guohuiyuan/go-music-dl/releases/latest/download/music-dl-desktop-rust-windows-386.zip) · [CLI x64](https://github.com/guohuiyuan/go-music-dl/releases/latest/download/go-music-dl_windows_amd64.zip) |
| macOS Apple Silicon | [DMG 安装包](https://github.com/guohuiyuan/go-music-dl/releases/latest/download/music-dl-desktop-rust-macos-arm64.dmg) | [PKG 安装包](https://github.com/guohuiyuan/go-music-dl/releases/latest/download/music-dl-desktop-rust-macos-arm64.pkg) · [Go 桌面版](https://github.com/guohuiyuan/go-music-dl/releases/latest/download/music-dl-desktop-go_darwin_arm64.tar.gz) · [CLI](https://github.com/guohuiyuan/go-music-dl/releases/latest/download/go-music-dl_darwin_arm64.tar.gz) |
| macOS Intel | [DMG 安装包](https://github.com/guohuiyuan/go-music-dl/releases/latest/download/music-dl-desktop-rust-macos-amd64.dmg) | [PKG 安装包](https://github.com/guohuiyuan/go-music-dl/releases/latest/download/music-dl-desktop-rust-macos-amd64.pkg) · [Go 桌面版](https://github.com/guohuiyuan/go-music-dl/releases/latest/download/music-dl-desktop-go_darwin_amd64.tar.gz) · [CLI](https://github.com/guohuiyuan/go-music-dl/releases/latest/download/go-music-dl_darwin_amd64.tar.gz) |
| Linux x64 | [AppImage](https://github.com/guohuiyuan/go-music-dl/releases/latest/download/music-dl-desktop-rust-linux-amd64.AppImage) | [DEB](https://github.com/guohuiyuan/go-music-dl/releases/latest/download/music-dl-desktop-rust-linux-amd64.deb) · [RPM](https://github.com/guohuiyuan/go-music-dl/releases/latest/download/music-dl-desktop-rust-linux-amd64.rpm) · [Go 桌面版](https://github.com/guohuiyuan/go-music-dl/releases/latest/download/music-dl-desktop-go_linux_amd64.tar.gz) · [CLI](https://github.com/guohuiyuan/go-music-dl/releases/latest/download/go-music-dl_linux_amd64.tar.gz) |
| Android ARM64 | [推荐 APK](https://github.com/guohuiyuan/go-music-dl/releases/latest/download/music-dl_arm64-v8a.apk) | [全 ABI 兼容 APK](https://github.com/guohuiyuan/go-music-dl/releases/latest/download/music-dl.apk) · [x86_64 模拟器 APK](https://github.com/guohuiyuan/go-music-dl/releases/latest/download/music-dl_x86_64.apk) |
| iOS | [未签名 IPA](https://github.com/guohuiyuan/go-music-dl/releases/latest/download/music-dl-ios-unsigned.ipa) | [SHA-256 校验文件](https://github.com/guohuiyuan/go-music-dl/releases/latest/download/music-dl-ios-unsigned.ipa.sha256) |

Android 用户优先选择 `arm64-v8a` APK，只有分片 APK 无法安装时再使用全 ABI 兼容包。
iOS 的 `unsigned IPA` 不能直接安装，需要使用 SideStore、AltStore 或自己的开发者证书重签。

## 🚀 快速开始

### 桌面端 / 移动端

- Windows / Linux / macOS：从 Releases 下载 `music-dl-desktop-rust` 或 `music-dl-desktop-go` 对应平台包，解压后直接运行。
- Android：优先下载 `music-dl_arm64-v8a.apk`。
- iOS：使用 `music-dl-ios-unsigned.ipa` 自行签名。

### Web / TUI

```bash
# Web，默认访问 http://localhost:8080/music
./music-dl web

# 挂载到反向代理二级目录
./music-dl web --base-path /dl

# 终端搜索
./music-dl -k "周杰伦"
```

Web 端无需登录，启动后直接打开 `http://localhost:8080/music` 即可搜索、下载，并在设置页管理 Cookie 与系统配置。程序没有内置账号或权限体系，请仅在本机使用；如需远程访问，请走 SSH 隧道或放在反向代理的鉴权后面。TUI 常用键：`↑/↓` 移动、`空格` 选择、`a` 全选、`r` 换源、`Enter` 下载、`w` 每日推荐、`q` 退出。

### Docker

```bash
docker compose up -d --pull always --remove-orphans
```

访问 `http://localhost:8080`。首次启动会自动创建 `./data` 并配置好容器写权限；Compose 不依赖仓库里的 Dockerfile 或其他文件，只需 `docker-compose.yml` 和镜像即可启动。修改源码后可使用 `docker compose -f docker-compose.dev.yml up -d --build` 本地构建。

### AI / Agent 调用

Web 服务提供 AI 能力索引。搜索、歌单、专辑、排行榜、歌单分类、换源、歌词和下载等能力全部复用现有的 `/music/*` 接口，不维护第二套 AI 包装路由。

```bash
# 搜索歌曲，只请求 QQ 和网易云
curl "http://localhost:8080/music/search?q=周杰伦&type=song&sources=qq&sources=netease"

# 解析并校验单曲音源
curl "http://localhost:8080/music/inspect?id=1958384591&source=netease"

# 下载单曲到下载目录
curl -OJ "http://localhost:8080/music/download?id=1958384591&source=netease&name=ALIVE&artist=ClariS"
```

API 索引：`http://localhost:8080/music/api/ai/index`，精简说明：`http://localhost:8080/music/llms.txt`。索引会列出可直接复用的现有搜索、详情、排行榜、歌单分类、换源、解析和下载接口。

**使用前提：** 写操作需要携带 `X-Requested-With: XMLHttpRequest`（同源）。这套接口默认无鉴权，仅靠该请求头做 CSRF 防护，**请勿把服务直接暴露到公网**；远程使用请走 SSH 隧道或放在反向代理的鉴权后面。

---

![Web UI 1](./screenshots/web1.png)
![Web UI 2](./screenshots/web2.png)

![TUI 1](./screenshots/tui1.png)
![TUI 2](./screenshots/tui2.png)

## 主要功能

* **多端使用**：Web、TUI 终端和原生桌面应用，桌面端自动启动内置服务。
* **搜索与下载**：多平台聚合搜索单曲、歌单和专辑，支持批量下载、换源、断点续传和无损音频。
* **歌单管理**：浏览官方分类、个人歌单和排行榜，也可创建本地歌单并跨平台收藏歌曲。
* **登录能力**：支持 Cookie 与扫码登录，用于个人歌单、更高音质和部分受限资源。
* **AI 通道**：提供 AI 能力索引，Agent 可直接复用搜索、解析和下载接口，详见 [AI / Agent 调用](#ai--agent-调用)。

## 歌单 / 专辑支持

Web 与 TUI 都支持单曲、歌单、专辑三种搜索类型；粘贴歌单或专辑链接会自动识别来源并进入详情。曲目列表支持下载、批量操作和导入本地歌单。

渠道覆盖网易云音乐和 QQ 音乐（含微信登录变体 `qq_wx`）；实际可用来源以界面列表为准。

## 歌单分类与我的歌单

* **歌单分类**：支持网易云和 QQ 音乐。
* **我的歌单**：登录或配置 Cookie 后，可读取网易云和 QQ 音乐的个人歌单、收藏及喜欢的歌曲。
* **站内处理**：分类歌单和个人歌单均可查看详情、下载、批量操作或导入本地歌单。

## 排行榜

首页“排行榜”聚合网易云和 QQ 音乐的官方榜单。各平台的“热门单曲”对应当地热歌榜，榜单歌曲可直接下载和批量处理。

QQ 下载需要有效 Cookie。

## Cookie 与扫码登录

设置页可管理各平台 Cookie，并提供手动抓取步骤和请求域名。网易云和 QQ 音乐支持扫码登录（QQ 音乐另有微信扫码变体），成功后自动保存 Cookie。Cookie 仅保存在本地数据目录，请勿公开分享配置文件。

## 下载与同步

歌曲下载走流式保存，支持 `Range` 断点续传。设置页可按需开启：

* 下载时内嵌封面和歌词，依赖 `ffmpeg`；缺失时自动跳过，不影响原始音频下载。
* 可选择在音频文件同目录生成同名标准 LRC，不改动已有歌词文件；也可单独点击歌词按钮保存。
* 下载时同步到 WebDAV，可填写地址、账号、密码和远端目录。若同步失败，下载管理中的任务会显示“下载完成，有警告”，并展示 WebDAV 错误原因；本地音频仍可通过“打开文件目录”访问。

FFmpeg 与 `ffprobe` 用于下载时写入元数据（内嵌封面和歌词）。Docker 镜像已内置；CLI、桌面、Android 和 iOS 包如需这些能力，请自行安装。可用 `ffmpeg -version` 检查。

## 新增改动（简要）

* **排行榜与歌单**：聚合各平台榜单和热门单曲，补齐分类歌单、我的歌单、链接解析及批量操作。
* **搜索过滤**：支持屏蔽 Live / Remix / Demo 等版本和 60 秒以下预览片段，并统一简繁体及零宽字符。
* **登录**：支持 Cookie 与扫码登录（网易云、QQ 音乐）。
* **下载与同步**：支持封面 / 歌词下载、内嵌元数据、WebDAV、下载队列和自动换源。
* **AI 通道**：提供 AI 能力索引，Agent 可直接复用搜索、解析和下载接口。
* **桌面与移动端**：增加应用设置、圆角图标。

## CLI/TUI 常用命令

```bash
# 搜索
./music-dl -k "周杰伦"
```

TUI 常用按键：

* `↑/↓` 移动
* `空格` 选择
* `a` 全选/清空
* `r` 对勾选项换源
* `Enter` 下载
* `b` 返回
* `w` 每日推荐歌单
* `q` 退出

更多用法：

```bash
# 查看帮助
./music-dl -h

# 指定搜索源
./music-dl -k "周杰伦 晴天" -s qq,netease

# 指定下载目录
./music-dl -k "周杰伦" -o ./my_music

# 下载时包含封面和歌词
./music-dl -k "周杰伦" --cover --lyrics
```

## GitHub Actions 自动构建

本项目已配置 GitHub Actions 工作流。当推送代码并打上版本标签（如 `v1.0.0`）时，会自动触发 `.github/workflows/docker.yml`，构建跨平台镜像（支持 amd64 和 arm64）并推送到 DockerHub。

### Android APK 构建

项目支持通过 Gio 打包 Android APK，输出文件为仓库根目录下的三个 APK：

* `music-dl_arm64-v8a.apk`（推荐，大多数 Android 设备）
* `music-dl_x86_64.apk`（x86_64 设备/模拟器）
* `music-dl.apk`（无分片兼容包，极个别设备无法使用分片包时再下载）

安装 Android APK 后，建议在 Web 右上角“设置”中把“本地下载目录”改为 `/sdcard/Music`，这样下载文件会直接进入系统音乐目录。

#### 1. 本地构建 APK（Windows）

前置条件：

* Go 已安装并可用（建议 1.25+）
* JDK（推荐 17）
* Android SDK 已安装，默认路径 `C:\Android`
* 可用的 NDK（脚本会自动尝试安装 `27.0.12077973`）

执行命令：

```bat
cd go-music-dl
package_app.bat
```

脚本会自动：

* 读取当前 Java 环境（`JAVA_HOME` / `java`）
* 检测/安装 Android NDK
* 安装 `gogio`
* 构建 `music-dl_arm64-v8a.apk`、`music-dl_x86_64.apk`、`music-dl.apk`

若检测到 adb，会打印安装命令，例如：

```bat
adb install -r music-dl.apk
```

#### 2. Release 流程自动构建 APK

`.github/workflows/release.yml` 中新增了 `build-android-apk` 任务。发布时会在 `windows-latest` 环境中：

* 安装 Go、JDK 17、Android SDK
* 安装 `platform-tools`、`platforms;android-33`、`build-tools;34.0.0`、`ndk;27.0.12077973`
* 执行 `package_app.bat`
* 校验 `music-dl_arm64-v8a.apk`、`music-dl_x86_64.apk`、`music-dl.apk` 均已生成
* 上传 `music-dl_arm64-v8a.apk`、`music-dl_x86_64.apk`、`music-dl.apk` 到 Actions Artifacts 和 GitHub Release

发布后可在 [Releases](https://github.com/guohuiyuan/go-music-dl/releases) 下载三个 APK，推荐优先使用 `music-dl_arm64-v8a.apk`；极个别设备若无法安装/运行，再下载 `music-dl.apk`（无分片兼容包）。

#### 3. Java 17 与 Build-Tools 版本说明（重点）

高版本（`34.0.0` 及以上）的 Android Build-Tools 已修复旧版 `d8.bat` 脚本兼容性问题，可正常配合 Java 17 使用。

如果本地仍有 `33.0.0`，建议升级并清理旧版本：

```cmd
"C:\Android\cmdline-tools\latest\bin\sdkmanager.bat" "build-tools;34.0.0"
```

如果你使用 Android Studio，也可以在 SDK Manager -> SDK Tools 中勾选 Show Package Details，然后安装 `34.0.0` 及以上版本。

非常关键：请到 `C:\Android\build-tools\` 目录下，删除或重命名 `33.0.0` 旧目录，避免 `gogio` 优先命中旧版 `d8`。

完成后再次执行：

```bat
cd go-music-dl
package_app.bat
```

### iOS App 构建

项目已提供 iOS 打包脚本：`package_ios.sh`。

#### 1. 构建环境

* macOS（需安装 Xcode Command Line Tools）
* Go 已安装并可用
* 可用的 iOS provisioning profile 与对应签名证书

#### 2. 执行构建

```bash
cd go-music-dl
chmod +x package_ios.sh
export IOS_APP_ID=com.guohuiyuan.musicdl
export IOS_PROVISION_PROFILE=/path/to/profile.mobileprovision
./package_ios.sh

# 只生成给用户自行签名的包
IOS_UNSIGNED_ONLY=1 ./package_ios.sh
```

脚本会自动：

* 安装 `gogio`
* 使用 provisioning profile 打包为真机 IPA（输出 `music-dl-ios.ipa`）
* 或使用 `IOS_UNSIGNED_ONLY=1` 生成真机架构的待签名包（输出 `music-dl-ios-unsigned.ipa`）

#### 3. 产物说明

* `music-dl-ios.ipa`：已签名真机安装包，需要 `IOS_PROVISION_PROFILE` 指向匹配 `IOS_APP_ID` 的 `.mobileprovision`
* `music-dl-ios-unsigned.ipa`：真机架构待签名包，仅用于用户自行重签，不能直接安装

发布后可在 [Releases](https://github.com/guohuiyuan/go-music-dl/releases) 下载 `music-dl-ios-unsigned.ipa`；配置签名 secrets 后也会上传 `music-dl-ios.ipa`。

> 注意：`music-dl-ios-unsigned.ipa` 不是可直接安装包，需要用户用自己的证书和 provisioning profile 重签。如果需要 GitHub Actions 自动发布已签名 iOS 包，需要配置 `IOS_PROVISION_PROFILE_BASE64`、`IOS_CERTIFICATE_P12_BASE64` 和 `IOS_CERTIFICATE_PASSWORD`。

#### 4. iOS 白屏或启动后终止排查

发布页同时提供对应 IPA 的 `.sha256` 文件，先确认下载和重签的不是损坏包。图标和 Sakana 组件均已内置到 IPA，不再依赖 jsDelivr；iOS 包还启用了本地网络和 WebView HTTP 兼容配置。如果启动页连续 5 次仍未收到 WebView 桥接确认，会显示包含目标地址、运行环境和最后状态的诊断页，不再无限重载。

LiveContainer 提示 “App returned from its main function with code 0” 时，请按以下顺序排除：

1. 用 SideStore、AltStore 或其他签名工具把**同一个已重签 IPA**直接安装并启动。
2. 如果直接侧载提示 “This app is in an invalid format”，优先检查 IPA 是否完整、重签证书和 provisioning profile 是否匹配，而不是排查页面代码。
3. 如果直接侧载正常、只有 LiveContainer 终止，请附上 LiveContainer 版本、iOS 版本，以及“设置 → 隐私与安全 → 分析与改进 → 分析数据”中对应应用的崩溃报告。

LiveContainer 的官方排查说明见 [App crashes](https://livecontainer.github.io/docs/faq/app-crashes)。仅凭“启动即终止”且没有崩溃报告，无法判断是重签包还是容器兼容问题。

**如果你 Fork 了本仓库并希望使用自己的构建流：**

1. 在你的仓库 **Settings** -> **Secrets and variables** -> **Actions** 中添加：

* `DOCKERHUB_USERNAME`: 你的 DockerHub 用户名
* `DOCKERHUB_TOKEN`: 你的 DockerHub 访问令牌

2. 将 `docker-compose.yml` 中的镜像地址修改为你自己的：`image: 你的用户名/go-music-dl:latest`

## Web 换源说明

单曲卡片里的“换源”会在其它平台里找更像的版本：

* 先看歌名/歌手相似度
* 再看时长差异（太大就跳过）
* 最后验证音频地址可下载

## 每日歌单推荐

Web 页面有“每日推荐”入口，会聚合网易云和 QQ 音乐。
TUI 在输入界面按 `w` 直接拉取推荐歌单，然后回车进详情。

## 支持平台

| 平台        | 包名      | 搜索 | 下载 | 歌词 | 歌曲解析 | 歌单搜索 | 歌单推荐 | 歌单分类 | 我的歌单 | 扫码登录 | 歌单歌曲 | 歌单链接解析 | 专辑搜索 | 专辑歌曲 | 专辑链接解析 | 备注            |
| ----------- | --------- | ---- | ---- | ---- | -------- | -------- | -------- | -------- | -------- | -------- | -------- | ------------ | -------- | -------- | ------------ | --------------- |
| 网易云音乐  | `netease` | ✅   | ✅   | ✅   | ✅       | ✅       | ✅       | ✅       | ✅       | ✅       | ✅       | ✅           | ✅       | ✅       | ✅           | 支持 FLAC 无损  |
| QQ 音乐     | `qq`      | ✅   | ✅   | ✅   | ✅       | ✅       | ✅       | ✅       | ✅       | ✅       | ✅       | ✅           | ✅       | ✅       | ✅           | 支持 FLAC 无损  |

## 歌曲链接解析

支持直接解析音乐分享链接：

```bash
./music-dl -k "[https://music.163.com/#/song?id=123456](https://music.163.com/#/song?id=123456)"
```

支持解析的平台：网易云音乐、QQ 音乐。

## 歌单链接解析

支持直接解析歌单/合集分享链接：

```bash
./music-dl -k "[https://music.163.com/#/playlist?id=123456](https://music.163.com/#/playlist?id=123456)"
```

支持解析的平台：网易云音乐、QQ 音乐。

## 专辑链接解析

支持直接解析专辑分享链接：

```bash
./music-dl -k "[https://music.163.com/#/album?id=123456](https://music.163.com/#/album?id=123456)"
```

支持解析的平台：网易云音乐、QQ 音乐。

## 常见问题

### 桌面应用相关

**Q: 桌面应用打不开或显示空白？**
检查是否已安装 WebView2 运行时。从 [Microsoft官网](https://developer.microsoft.com/microsoft-edge/webview2/) 下载安装最新版本。

**Q: 桌面应用启动慢或卡顿？**
首次运行需要下载 WebView2 运行时。也可提前安装 Evergreen Bootstrapper 版本。

**Q: 桌面应用启动时提示"另一个程序正在使用此文件"？**
这是因为上一次运行的后台进程没有正常退出。解决方案：

```powershell
# 强制结束残留进程
taskkill /F /IM music-dl.exe
```

**Q: 如何构建桌面应用？**

构建 Rust 桌面应用

```bash
# 1. 构建 Go 二进制
go build -o desktop/music-dl.exe cmd/music-dl/main.go

# 2. 构建 Rust 桌面应用
cd desktop
cargo build --release
```

构建纯 Go 的桌面应用

```
cd desktop

# Windows 
go build -ldflags="-H windowsgui"

# Linux 
go build
```

**Q: 桌面应用支持哪些平台？**
目前支持 Windows (x64/x86/arm64)、macOS (x64/arm64)、Linux (x64)。

### 通用问题

**Q: 有些歌搜不到或下载失败？**
可能是付费限制、平台接口变更或网络问题。

**Q: Web 模式打不开？**
检查端口是否占用，或浏览器插件是否拦截。

**Q: AI 调用搜索或下载接口失败？**
先确认请求带了正确的 `sources` 参数，写操作还需携带 `X-Requested-With: XMLHttpRequest`。若返回 `preview_only=true`，说明该来源只提供预览片段；换个来源或配好对应平台 Cookie 再试。

**Q: 如何设置 Cookie 获取更高音质？**
Web 右上角“设置”里可添加平台 Cookie。网易云音乐和 QQ 音乐支持点击输入框右侧的“扫码”按钮登录，扫码成功后会自动保存 Cookie。Cookie 仅保存在本地数据目录，请勿公开分享配置文件。

**Q: 如何查看歌单分类和我的歌单？**
Web 首页歌单入口旁提供“歌单分类”和“我的歌单”。歌单分类可直接浏览网易云和 QQ 音乐的官方分类；我的歌单需要先配置对应平台 Cookie，目前支持网易云音乐和 QQ 音乐。

**Q: 开启“内嵌元数据”后没生效？**
先确认系统已安装 FFmpeg 且 `ffmpeg -version` 可执行；若不可用，程序会降级为原始音频下载（不内嵌封面/歌词）。

**Q: 桌面版的数据保存在哪里？**
`desktop_go` 会忽略启动时的工作目录，统一使用系统用户配置目录下的 `music-dl`：设置数据库为 `music-dl/data/settings.db`，Cookie 和默认下载目录也在该数据目录中。macOS 从 Finder 双击启动、Windows 从安装目录启动时都不会再尝试写入只读的当前目录。

## 项目结构

```text
go-music-dl/
├── cmd/
│   └── music-dl/          # CLI/TUI 主程序（portable 构建时无参数进 Web）
├── core/                  # 核心业务逻辑
├── internal/
│   ├── cli/               # TUI 界面 (如: ui.go)
│   ├── portable/          # 单文件便携构建：内嵌 ffmpeg 与许可文本
│   └── web/               # Web 后端服务
│       ├── templates/     # 前端模板与静态资源分离
│       ├── server.go      # Web 服务主入口
│       ├── music.go       # 音乐搜索与解析路由
│       └── collection.go  # 本地自制歌单接口 (GORM)
├── data/                  # 运行时数据目录（自动创建）
│   ├── downloads/         # 下载的音乐文件
│   ├── licenses/          # 便携版释放的许可与源码说明
│   ├── tmp/               # 临时文件（便携版释放的 ffmpeg 也在这里）
│   ├── cookies.json       # Cookie 配置文件
│   └── settings.db        # 统一 SQLite 数据库（设置 / Cookie / 自制歌单）
├── dist/                  # 构建产物（gitignore）
├── build-portable.cmd     # 单文件便携版构建脚本
├── rebuild.cmd            # 本机重新编译（Windows）
├── start-web.cmd          # 本机启动 Web（Windows）
├── go.mod                 # Go 模块配置
├── README.md              # 主项目说明
├── run.bat                # 上游脚本：构建并运行（Windows）
├── run.sh                 # 上游脚本：构建并运行（Linux/macOS）
│
│  ── 以下为上游遗留，本 fork 未构建/未验证 ──
├── desktop/               # 桌面应用 (Rust + Tao/Wry)
├── desktop_go/            # 桌面应用 (Go + webview2)
├── desktop_app/           # 移动应用 (Go + Gio)
├── .github/workflows/     # GitHub Actions 工作流（含上游 Android/iOS 打包）
├── screenshots/           # 截图资源
├── docker-compose.yml     # Docker 生产环境配置
├── docker-compose.dev.yml # Docker 开发环境配置
├── Dockerfile             # Docker 构建配置
└── package*.bat           # 上游桌面/移动端打包脚本
```

## 技术栈

* **核心库**: [music-lib](https://github.com/guohuiyuan/music-lib) - 音乐平台搜索下载
* **CLI 框架**: [Cobra](https://github.com/spf13/cobra) - 命令行工具
* **Web 框架**: [Gin](https://github.com/gin-gonic/gin) - Web 框架
* **TUI 框架**: [Bubble Tea](https://github.com/charmbracelet/bubbletea) - 终端界面
* **桌面框架**: [Tao](https://github.com/tauri-apps/tao) + [Wry](https://github.com/tauri-apps/wry) - 跨平台桌面应用
* **图像处理**: [image](https://github.com/image-rs/image) - 图标处理

### 桌面应用架构

桌面应用采用前后端分离架构：

* **前端**: Rust + Tao/Wry - 负责窗口管理、WebView 渲染和进程管理
* **后端**: Go 二进制 - 嵌入到桌面应用中，提供 Web 服务和音乐功能
* **通信**: HTTP 本地服务 - 前后端通过 `http://127.0.0.1:37777` 通信

详细说明请参考 [desktop/README.md](desktop/README.md)

## 贡献

欢迎提交 Issue 或 Pull Request。

## 许可证

本项目遵循 GNU Affero General Public License v3.0（AGPL-3.0）。详情见 [LICENSE](LICENSE)。

## 致敬

感谢以下优秀的开源项目：

* **下载库**: [0xHJK/music-dl](https://github.com/0xHJK/music-dl) - 音乐下载库
* **下载库**: [CharlesPikachu/musicdl](https://github.com/CharlesPikachu/musicdl) - 音乐下载库
* **接口设计参考**: [metowolf/Meting](https://github.com/metowolf/Meting) - 多平台音乐聚合与接口封装
* **无损音乐**: [Suxiaoqinx/Netease_url](https://github.com/Suxiaoqinx/Netease_url) - 网易云音乐 FLAC 无损音乐解析
* **QQ 音乐**: [Suxiaoqinx/qqmusic_flac](https://github.com/Suxiaoqinx/qqmusic_flac) - QQ 音乐 FLAC 解析
* **逐字歌词展示参考**: [chenmozhijin/LDDC](https://github.com/chenmozhijin/LDDC) - 原文 / 译文 / 罗马音逐字歌词的组织与展示思路参考

## 免责声明

仅供学习和技术交流使用。下载的音乐资源请在 24 小时内删除。

## Star History

[![Star History Chart](https://star-history.dera.page/svg?repos=guohuiyuan/go-music-dl&type=date&legend=top-left)](https://star-history.dera.page/#guohuiyuan/go-music-dl&type=date&legend=top-left)
