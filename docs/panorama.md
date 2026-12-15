# 《鱼灯亮时》取景与出片

《鱼灯亮时》是一段三维记忆短片。主片 60 秒，短剪版 30 秒。街心、国平路、商平路和外马路分段建模。鱼灯、餐桌和一家人的故事属于创作，建筑年代与楼梯资料见[取景说明](references.md)。

## 一分钟全景篇

主片用 30 帧时间线呈现 15 个镜头。开头从街心落下后，再从屋顶看一次整组街道。第 33 秒到第 39 秒，机位不动，太阳角度、天空和店灯在场景内变化。竖版在这两段把不同状态排在三条横幅里，保留整条街道。其余镜头使用单独计算的竖幅机位。全景篇是按镜头剪辑的普通宽银幕短片，下面的 360° 环视输出是另一种可选格式。

## 30 秒短剪的镜头和版本

| 时间 | 画面 | 制作细节 |
| --- | --- | --- |
| 00.00–06.50 | 从亭基落到街心 | 同一台虚拟相机围绕街心下降。屋顶、亭基、斗拱和码头方向的光从同一套几何中显现 |
| 06.50–10.58 | 骑楼、邮局、飘香 | 在街段之间切镜，保留原有街牌。飘香内的屏风作为镜头落点 |
| 10.58–15.37 | 蒸粿、煎粿、翻锅、挑面 | 先见一个寿字，再压低视线看切口。锅铲与筷子复用漫游场景的动作时间 |
| 15.37–19.27 | 南生公司、百货营业厅 | 从斜阳中的弧面街角进入营业厅。先看花砖，再看门框和电梯开门 |
| 19.27–23.65 | 半层的哈哈镜 | 先交代灯与墙的距离，再降到小孩的身高。曲面不变，反射视锥跟随观察点 |
| 23.65–30.00 | 窗前中秋、街心入夜 | 由鱼灯匹配剪辑回家，露出茶具、柚子、切开的朥饼。最后从雨里的亭前升回街区 |

横竖版均为 60 帧。横版的 4K 纪念版与 1080p 发布版分别从同一套原始序列出片，字幕按不同分辨率排印。竖幅机位单独计算视角、目标和对焦平面。可选的环视视频有独立的七个机位和音轨，保留上下两个极点。

## 环境和工作目录

在仓库根目录使用 PowerShell，安装 Node.js、Python 3.12、Chrome 与带 libx264、lut3d 的 FFmpeg。先确认浏览器可使用 WebGPU。中文排印使用 Windows 的华文中宋、华文楷体、华文行楷，字体目录可由 `SWATOW_TYPE` 指定。把仓库、临时目录和虚拟环境放在空间充足的本地磁盘。

```powershell
npm ci
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements-panorama.txt
npm run build
npm test
python tools/tests/check.py release full 0:0 411:3 414:3 444:1 454:3
python tools/film/sound/lanterns.py
```

浏览器只用独立的无头配置访问自己的本机工程。出图时关闭其他高负荷的三维程序可避免显存争用。每个分镜的曝光按子帧积分。镜头切换、曝光角、快门和采样数见 `tools/film/panorama/edit.mjs`。食物与玻璃的特写分配更多采样。

## 横版、竖版与封面

```powershell
python tools/film/capture.py wide-4k --wide --master --resume
python tools/film/panorama/cinema.py release
python tools/film/panorama/cinema.py uhd
python tools/film/panorama/cinema.py clean
python tools/film/panorama/contact.py
python tools/film/panorama/album.py
python tools/film/capture.py posters 0 --sequence tools/film/panorama/posters.mjs --width 2376 --height 3168 --samples 64
python tools/film/capture.py posters 1 --sequence tools/film/panorama/posters.mjs --width 3840 --height 2160 --samples 64
python tools/film/panorama/posters.py
python tools/film/capture.py phone 0:1800 --sequence tools/film/panorama/portrait.mjs --width 1080 --height 1920 --samples 18 --resume
python tools/film/panorama/cinema.py phone
```

出片默认读取 `build/tests/wide-4k` 或 `build/tests/phone`。补拍可换一套单独的目录，用 `--source build/tests/picture-lock` 指定替代的横版输入。区间为左闭右开。单独重拍第 1419 到 1584 帧时，给取景脚本传入 `1419:1585`，移除 `--resume` 以覆盖相应编号。重用帧前应检查模型版本、曝光和镜头轨迹均未变化。

## 剪成一分钟与打包

先拍好上述横竖素材。两次拍摄的开头、片尾保留同一时钟，新增的 270 帧在建模场景内独立拍摄。各段只在镜头内部做时间重采样。各个来源统一为 4:4:4，避免媒体解码器在切镜时重置时间戳。

```powershell
python tools/film/capture.py evening 0:270 --sequence tools/film/panorama/evening.mjs --width 1920 --height 1080 --samples 14
python tools/film/sound/evening.py
python tools/film/panorama/minute.py
python tools/film/panorama/minute.py --phone
python tools/film/panorama/cinema.py minute
python tools/film/panorama/cinema.py portrait
python tools/film/panorama/publish.py --minute --with-phone
```

## 可选的 360° 输出

```powershell
python tools/film/capture.py cube-master 0:5400 --sequence tools/film/panorama/faces.mjs --width 3072 --height 3072 --samples 16 --resume
python tools/film/panorama/stitch.py cube-master sphere-8k --width 7680 --resume
python tools/film/panorama/cinema.py sphere
python tools/film/panorama/cinema.py archive --hardware
python tools/film/panorama/player.py
python tools/tests/verify_sphere.py
```

每个球面时刻从同一光心拍摄六张，边长留 18% 的余量，在重叠区按权重融合。如需在另一终端同步拼接，可加 `--follow 300`。每组最多等 300 秒，超时后可断点续做。先抽检时可以传帧号和 `--check`。普通全景使用 4096 × 2048 AVC，存档用 7680 × 3840 HEVC Main10。主机没有兼容的 NVENC 时，省略 `--hardware` 走 libx265。网页播放器内嵌普通全景，首次播放需点击，空格暂停，方向键或 WASD 环顾，滚轮变焦，R 复位。按 M 可切换随鼠标观察。

## 交付检查

编码器检查画幅、时长、恒定帧率、双声道、Rec.709 信号和全景投影标记。完整解码可执行 `ffmpeg -v error -xerror -i "dist/film/汕头小公园·鱼灯亮时.mp4" -f null -`。建议复看分镜切点、灯线、字幕边缘、哈哈镜中的灯及片尾茶桌。发布文件在 `dist/film`，场景离线版在 `dist/swatow-2000.html`。原始帧属于本机缓存。验收并核对成片副本后可以按镜头目录回收编号图像。
