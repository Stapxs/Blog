---
title: '我想在 macOS 上玩……'
description: ''
category: '折腾'
tags: ['macOS']
author: '林小槐'
pubDate: '2026-12-30 14:31:16'
---

这是一篇关于我在 macOS 上玩各种游戏的文章，如果你也需要的话可以拿来参考。优先使用 Wine 方案来运行游戏，少数实在没办法解决的问题使用了 Playcover 来运行。

大部分工具都是开箱即用的，相信你应该可以自己解决使用上的问题，所以本文没有具体的安装使用教程。如果有额外需要注意的问题我会单独提出。

## 测试设备和相关提醒
本文所有测试均使用以下设备进行，测试场景为非高压场景，实际情况下的帧数下限可能更低（比如高负载场景和战斗场景）：
- 设备：MacBook Pro 2023 14'
- 核心：Apple M2 Pro
- 内存：16GB

游戏占用的内存请查看截图中的 Metal HUD 显示，内存占用仅为打开时的占用，有些游戏可能有轻微的漏内存情况会越吃越多的奇妙情况。

我还在 M4 的 MacBook Air 上测试过部分内容，由于 Air 机型存在很严重的功耗墙，基本上可以把 Pro 机型的 fps 结果除以 2 来看待。

> [!CAUTION]
> 使用非官方的游戏运行方式运行在线游戏可能会带来不限于冻结/封号等风险，本文章只提供启动工具的介绍，请自行衡量风险。

> [!WARNING]
> 同时，使用非常规的游戏运行方式可能导致游戏出现意外的不正常工作、闪退进而导致产生回档、死档等意外情况的发生，请务必提高存档的保存频率以避免发生苦恼的事情。

另外，本文章主要针对游戏提出的解决方案，所以并没有提到一些通用的 Wine 工具（像是基于 Wine 的 Whisky、CrossOver 之类的东西）。

## 兼容层方案
这部分内容主要说了一些可以解决一大部分游戏运行的通用方案，绝大部分游戏可以尝试直接使用这部分内容中提到的方案来安装运行。如果你要跑的游戏比较特殊或者在这章节中无法运行，下面还有一些针对某些游戏的方案。

### Yet Another Anime Game Launcher
这是个专门用来启动米哈游的游戏的启动器。这个启动器的作者也是 DXMT 的作者，你可以在后面看到很多容器都是基于 DXMT 的。
https://github.com/yaagl/yet-another-anime-game-launcher

![原神 / 高画质 / 40fps](../../assets/blog/macos-games/原神_2026-12-08_14-53-27.png)
![绝区零 / 高画质 / 60fps](../../assets/blog/macos-games/绝区零_2026-12-08_14-45-35.png)
![星布谷地 / 高画质 / 30fps](../../assets/blog/macos-games/星布谷地_2026-12-08_15-15-24.png)
![星布谷地 / 高画质-DLSS 平衡档 / 60fps](../../assets/blog/macos-games/星布谷地_2026-12-13_02-06-13.png)
{: .carousel}

另外，星布谷地支持 DLSS，在开启了 DLSS 平衡档的情况下可以在高画质下跑满 60fps。

#### 常见问题
<details>
  <summary>原神游戏内更新无法通过验证/反复死循环下载</summary>
  这是在 7.0 版本后出现的问题，暂时没有什么好的解决方法。你可以选择备个 Windows 虚拟机在里面装个米哈游启动器然后用它在虚拟机里启动原神完成下载后重新启动来规避问题。
</details>
<details>
  <summary>点击公告后卡住/白屏</summary>
  米哈游的游戏公告在 Wine 里有很大的概率加载不出来，如果你不是和我一样得了看见红点就会自动点上去的病就尽量不要去点它。原神、崩坏：星穹铁道等一会它会超时自动关闭、绝区零可以按 ESC 关掉它、星布谷地的公告不会超时你只能杀了游戏重新开。
</details>

### FineWine
这是个一开始用来启动明日方舟：终末地这个带有 ACE 反作弊引擎的 Wine 容器。
这个项目也可以用来启动米哈游家的游戏以及很大一部分的 steam 游戏和别的游戏，是个通用的容器解决方案。同时它对 ACE 也有特有的优化，你可以尝试使用它运行一些带有 ACE 的游戏。
https://github.com/stoicswe/Endfield_FineWine
> [!CAUTION]
> 使用非官方的游戏运行方式运行在线游戏可能会带来不限于冻结/封号等风险，本文章只提供启动工具的介绍，请自行衡量风险。

> [!TIP]
> - 因为我不爱全屏玩明日方舟所以此处使用了 1080P 的窗口，实际性能表现影响不大
> - 终末地可以以 Vulkan 图形引擎运行，在 vulkan 下 HUD 的 fps 显示貌似不太正确，我暂且放了个图；我体感来看可能得有 30fps 左右
> - 能和我玩泡姆泡姆的人出去旅游了没人可以测试游戏内性能所以这边暂时没有 🥲

![明日方舟 / 高画质 / 100fps](../../assets/blog/macos-games/明日方舟_2026-12-08_15-40-01.png)
![明日方舟：终末地 / 中画质 / 40fps - DirecX 11](../../assets/blog/macos-games/Endfield_2026-12-08_15-44-33.png)
![明日方舟：终末地 / 极高画质 / 20fps - Vulkan](../../assets/blog/macos-games/Endfield_2026-12-08_17-03-10.png)
![泡姆泡姆](../../assets/blog/macos-games/Popucom_2026-12-08_16-56-29.png)
{: .carousel}

#### 常见问题
<details>
  <summary>明日方舟：终末地修改分辨率后窗口空白</summary>
  这是已知问题，目前只能把游戏砍了重启一下。
</details>
<details>
  <summary>明日方舟、明日方舟：终末地点击公告后不显示</summary>
  鹰角游戏的公告是个独立的网页窗口，它有时候可能因为在 Wine 里的兼容性问题被盖在主窗口下面了。你可以去 Dock 栏里找一下一个叫 PlatformProcess 的应用点一下它就能正常显示了。这个问题一般在第二次触发网页窗口的时候比较常见。

  ![在 Dock 栏找到 PlatformProcess 并点击，公告窗口就能正常显示](../../assets/blog/macos-games/output.gif)

</details>

## 其他游戏
### 最终幻想 14 国服
FF14 实际上支持较旧的 DirectX 版本启动，但是由于国服启动器写死了使用 DirectX 12 启动导致它在很多 Wine 环境里无法正常打开，我们可以用一个第三方启动器来启动它。
https://github.com/ottercorp/FFXIVQuickLauncher
这个启动器本身需要 .NET 10.0 Desktop Runtime 运行环境，记得打开前先在容器里安装一下。如果你要用 dalamud 插件还要额外装一下 Microsoft Visual C++ 2015-2019 Redistributable 运行环境。

FF14 在第一次打开的时候会播放一段动画（和是不是新号没关系），这段动画在 Wine 里会有一些解码问题导致它没办法被播放出来。可以在游戏本体文件夹中的 ```game/My Games/FINAL FANTASY XIV - A Realm Reborn/FFXIV.cfg``` 配置文件中跳过它，将里面的 ```CutsceneMovieOpening``` 后的 0 改为 1 即可。

> [!CAUTION]
> FF14 支持 DLSS，但是目前在我的测试中使用 DXMT 的 DLSS 转 MetalFX 会导致游戏直接闪退，暂时没找到解决方法。如果你误打开了 DLSS 选项并导致了游戏无法再次启动，请先关掉 DXMT 的 DLSS 选项重新进游戏。

> [!TIP]
> 此处使用了 CrossOver 来运行 XIVLauncherCN，FineWine 不知道是因为什么原因会有一些内存对齐的报错没法正常启动游戏。

![最终幻想 XIV - 中画质 - 40fps](../../assets/blog/macos-games/最终幻想XIV_2026-12-10_09-23-27.png)

#### 常见问题
<details>
  <summary>装了 MSVC 运行时启动依旧会提醒未安装</summary>
  这是在 Wine 环境里的已知问题，只要 dalamud 能正常挂载使用就不用管。
</details>

### VRChat
VRChat 有 Easy Anti-Cheat 反作弊，这导致它在 Wine 容器里很难被运行。但是前阵子有人整了个带 GPU 加速的性能很不错的 SteamOS ARM 容器方案。通过 FEX 工具来运行 EAC 的兼容需要 EAC 的游戏。

当然你也能用这个方案来试着跑其他带有 EAC 的游戏。
https://github.com/StonkGuy/steamac
> [!TIP]
> 你应该知道—— VRChat 的重型地图性能很差，所以请谨慎进入重型地图。在这个方案中重型地图带来的性能压力可能会更严重。如果遇到游戏卡死的问题可以按 Shfit+Tab 打开菜单把游戏关了重开。

![VRChat](../../assets/blog/macos-games/StonkGuysteamac_2026-12-10_11-32-27.png)

你可以查看这篇文章来了解具体的使用方式：[Mac 也能玩 VRChat！：用 SteamAC 在 Apple Silicon Mac 上跑 VRChat](https://blog.tw527e.zip/mac-也能玩-vrchat！：用-steamac-在-apple-silicon-mac-上跑-vrchat/)

#### 常见问题
<details>
  <summary>运行后报错：Unexpected error. [#1]</summary>
  这说明你没有安装/正确安装 fex-eac 工具或者没有正确设置启动环境变量，请重新检查一遍教程。另外，如果 VRC 更新了，fex-eac 工具需要重新安装。
</details>

### 我的世界：地下城
地下城因为情况复杂没法正常在 Wine 里运行，我们依旧不得不用 VRChat 的方案在 SteamOS 里走 Proton 兼容层来运行。

不过由于 Minecraft Launcher 没办法正常启动，我们用一个第三方的地下城下载器来下载游戏，切到桌面模式按照仓库的源代码运行方式（预打包的包是 x86_64 的不能用）运行一下下载并添加到 Steam 即可，具体查看仓库：
https://github.com/HydrogenRocket/Minecraft-Dungeons-Launcher

另外，Steam 的 Proton 兼容层不给非 Steam 库游戏提供 H.264/AAC 视频解码能力导致开场动画以及游戏里可能涉及到播片的部分会显示为演示视频，这个问题理论上说可以通过替换为 Proton-GE 来解决，但是我没有成功用 Proton-GE 跑起来。如果你想尝试一下的话，具体可以参考下面这篇文章：
https://gist.github.com/DasFletchi/1a0da0bd8c12ddc07ba937e5ff2204a0

![我的世界：地下城 - 低画质 - 30fps](../../assets/blog/macos-games/FX_Steam_Launcher_2026-12-11_10-42-05.png)

很遗憾的是地下城不支持 DLSS，在套了一层 SteamOS 之后再走兼容层的性能非常的差，上图在最低画质下依旧只勉强达到“电竞帧率”。不过地下城 2 支持了，但是我没买，不太确定能不能用相同的方案跑起来。

### 光·遇
光遇我使用了上面提到的 FineWine 来启动网易发烧启动器，理论上说 CrossOver 也行。此处单独分开说的主要问题是网易发烧启动器在目前的 Wine 下会遇到下载无法开始的问题，这来自 Wine 上游 ZeroMQ 的一个修复 BUG 的调整导致的 BUG：
https://github.com/zeromq/libzmq/issues/4967

目前可以通过应用一下这个 issue 提到的修改来修复这个问题，因为考虑到提供修改过的没有签名的 dll 是个不安全且不负责任的行为；所以如果你想解决这个问题，可以单独开个容器让你的 AI 看一下这个 issue 并对 dll 进行修补。

另外，光遇可以正常调用到 MacBook 屏幕的 HDR 功能，提供亮瞎眼的光效。

![光·遇 - 最高画质 - 90fps](../../assets/blog/macos-games/光·遇_2026-12-30_11-01-19.png)
