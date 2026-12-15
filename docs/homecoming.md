# 《鱼灯亮时》 · 小公园筑埠篇

[首页](../README.md)　·　[剪辑表](../src/cinema/edit.js)　·　[史料索引](references.md)

一张盖上邮戳的明信片，写着中秋要回家吃饭。镜头带着这句话，走过放学时买鞋的骑楼、飘香的屏风和百货大楼的半层楼梯。等站到自家窗边，才看见整条街。

## 两分钟怎样安排

| 时间 | 镜头 | 声音、动作和留白 |
| --- | --- | --- |
| 00:00–00:04.5 | 斜阳下的中山纪念亭 | 用已建成的街景开场，交代尺度 |
| 00:04.5–00:18.5 | 外马路邮局、收寄台 | 柱廊和屋顶合拢，邮戳落在明信片上 |
| 00:18.5–00:32.5 | 鞋铺和童装、檐下 | 从店招移到孩子的鞋，等第一阵雨 |
| 00:32.5–00:55.5 | 飘香小食店、红桃粿、商平无米粿 | 门面和陈设先后出现，蒸粿与煎粿同框，翻面时听见油响 |
| 00:55.5–01:14 | 百货大楼外立面、营业厅 | 雨声收小，电梯开门后给观众时间看清柜台 |
| 01:14–01:33 | 金鱼灯、哈哈镜、家里的饭桌 | 镜面保留反射，鱼灯把视线带上楼 |
| 01:33–01:47.5 | 整街俯拍 | 由放射状平面起建，亭檐逐层落位，街灯亮起。这一段不叠字幕 |
| 01:47.5–02:00 | 雨后的街心、亭下匾额 | 回到人的视高，停在“阿妈，换我陪你去买鞋” |

16 个镜头中有 11 个展示搭建，另一些用来定场、转天气或看动作。浏览器的「看搭建」共用镜头表，实时帧率由设备决定。离线拍摄按每秒 60 帧处理，每个方向 7,200 帧。竖屏单独设置视角与偏移。镜头的多个采样点属于同一帧，不使用相邻帧混合或光流补帧。

## 先试几帧

在仓库根目录按[构建步骤](../README.md#从源码运行)完成 `npm run build:all`，安装带 WebGPU 硬件加速的 Chrome，并使 `ffmpeg` 与 `ffprobe` 在 PATH 中可用。建议将工程放在有充裕空间的 SSD。两个方向的逐帧底片与中间文件会占用数十 GB，先用小尺寸试拍确认驱动、构图和磁盘。

```powershell
$py = ".\.venv\Scripts\python.exe"
& $py -m pip install -r requirements-panorama.txt
$edit = "tools/film/shower/manifest.mjs"
& $py tools/film/capture.py scout 239 721 2796 4341 5822 6151 6423 7171 --width 1280 --height 720 --samples 6 --sequence $edit
```

检查 `build/tests/scout`。指定区间时用左闭右开语法。`--samples 0` 按镜头表选采样数。`--resume` 只在中断续拍时使用，改过构图或场景后应换目录或重新拍摄受影响的帧。

## 逐帧拍摄和合成

多张显卡可使用 [Linux 多机位说明](linux-cameras.md)。单卡取景和成片合成可直接用下列命令。

```powershell
& $py tools/film/sound/returning.py --stems
& $py tools/film/capture.py feature-wide 0:7200 --width 3840 --height 2160 --samples 0 --sequence $edit
& $py tools/film/shower/release.py hd --proof final
& $py tools/film/shower/release.py hd
& $py tools/film/shower/release.py uhd
& $py tools/film/shower/release.py clean
& $py tools/film/capture.py feature-phone 0:7200 --width 1440 --height 2560 --samples 0 --sequence $edit
& $py tools/film/shower/release.py phone --proof final
& $py tools/film/shower/release.py phone
```

声轨在 `build/mix`，字幕试排在 `build/print/proofs`，成片在 `dist/film`。`uhd` 和 `clean` 是 4K 横版和它的无字版，`hd` 与 `phone` 是 1080p 横竖版。用 `--check` 重新校验并完整解码已有成片。`--draft --range 0 1110` 可单独合成开头 18.5 秒，输出在 `build/print`。

## 如何更换内容

- [外景](../src/cinema/exteriors.js)与[室内](../src/cinema/inside.js)提供机位和动作，[镜头运动](../src/cinema/motion.js)处理收速和竖屏校正。
- [配乐](../tools/film/sound/homecoming.py)、[环境及动作声](../tools/film/sound/returning.py)使用同一时间轴。修改邮戳、电梯、锅铲等动作时一起校准声画。运行时配乐为 `assets/audio/return.mp3`，重新混音后需要另行更新它。
- [印字](../tools/film/shower/letterpress.py)存放字幕和排版。添加新字前先检查[项目字库](../assets/lettering/README.md)的覆盖范围。
- [编码](../tools/film/shower/release.py)将镜头、字体和声音合成 Rec.709 影片。检查原始帧、排字和最终压缩文件，特别看细线、雨脚、玻璃和电梯门的反射。
