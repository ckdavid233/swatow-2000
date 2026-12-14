# 《再转一圈》取景和交付

影片用 HTML 与 WebGPU 端的场景、光照和动作拍摄。模型单位为米。程序按 30 Hz 的时间轴取景，每格在快门开启期间改变时间、镜头孔径上的采样位置和投影偏移，合成一张 2160 × 3840 图像。播放时间固定为 30 秒，实际拍摄时间取决于显卡。

## 分镜

帧号从零开始，表中包含每段的最后一帧。镜头内动作和转场均由 [时间轴](../tools/film/timeline.mjs) 决定。

| 帧号 | 场景和画面 |
| --- | --- |
| 0–43 | 俯视八角轮廓，石阶与基座升起 |
| 44–170 | 架梁、落檐、骑楼出现，白模逐渐上色 |
| 171–229 | 百货大楼街角，三轮车与积水 |
| 230–279 | 花砖、老吊扇和营业厅的收款处 |
| 280–320 | 电梯门饰与楼层灯，开门 |
| 321–355 | 二楼回廊，柜台上方的灯 |
| 356–397 | 在楼梯平台经过哈哈镜 |
| 398–439 | 国平路，爱西饺面店 |
| 440–492 | 提起面捞，水滴落锅 |
| 493–527 | 俯看一碗干面、一碗汤、长短两双筷子 |
| 528–587 | 筷子夹起拌过芝麻酱的面 |
| 588–627 | 商平路，雨中的无米粿招牌 |
| 628–673 | 锅铲将粿翻面 |
| 674–748 | 夹起无米粿，蘸辣椒酱，最后一滴落回碟里 |
| 749–822 | 发条小巴转过橱窗，焦点移向微缩亭子 |
| 823–899 | 剪回雨中的街心，镜头退到石阶外 |

## 改镜头

- 街心、百货楼和两条美食街的机位分别在 [square](../tools/film/shots/square.mjs)、[hall](../tools/film/shots/hall.mjs) 和 [kitchens](../tools/film/shots/kitchens.mjs)。每条街有各自的锚点。切镜后清除帧历史。
- [lens.mjs](../tools/film/lens.mjs) 决定快门、焦点、景深和抗锯齿采样。时间轴中的每个镜头使用 32 到 52 个样本。跨镜头的曝光时间会被裁到当前镜头以内。
- [lettering.py](../tools/film/lettering.py) 保存各行文字与淡入淡出帧号。片尾从微缩亭切到真实比例的亭子，两行字幕分开出现。
- [motif.py](../tools/film/sound/motif.py) 负责旋律和配器。[foley.py](../tools/film/sound/foley.py) 负责绘图、落梁、电梯铃、灶台、木筷和雨声。[采样来源](../assets/instruments/README.md)和成曲分开保存。

## 复拍

先按项目首页进行完整构建。以下步骤使用同一 Python 环境。Windows 下默认选择 Chrome，也可通过 `SWATOW_BROWSER` 选择已安装的兼容浏览器。请给本机开启 WebGPU。脚本使用独立的无头浏览器与本机回环端口。字卡使用系统自带或已获授权的华文行楷、华文中宋和华文楷体，`SWATOW_TYPE` 可以指定存放 STXINGKA、STZHONGS 和 STKAITI 三个 TTF 文件的目录。

```powershell
# 先用少量样本看一组机位
python tools/film/capture.py proof noodles dip rain --width 540 --samples 6

# 需要重拍全部 900 帧时
python tools/film/capture.py final-4k --master

# 仅改过提面和餐桌时，结束帧 588 不包含在内
python tools/film/capture.py final-4k 493:588 --master
```

中断续拍可以加 `--resume`。该选项检查图像格式和尺寸，会跳过已有帧。更新过机位、素材、光照或着色器后请直接重拍受影响的帧。

## 合成和校验

FFmpeg 需要 libx264、AAC、lut3d 和 ebur128。第一次合成前先运行混音，分轨会保存在 `build/mix`。从浏览器 JPEG 的全范围 601 矩阵转换至高位深 RGB，应用色彩查找表，最后以 BT.709 编码。发布版叠字，4K 版保留混音和干净画面。

```powershell
python tools/film/mix.py
python tools/film/edit.py both
python tools/film/qc.py
python tools/film/publish.py
python tools/film/album.py
```

验片程序逐帧检查时间戳、画面变化、亮度和帧数，并检测声道、采样率、整片响度和真峰值。应再查看 `build/print` 下的两张分镜表并播放检查。只有校验过的发布版会进入压缩包。包内有成片、封面及发布文案。4K 无字版单独保存。`album.py` 另出一张 3∶4 的《搭建手记》，只用成片中的镜头。

## 清理取景帧之后修改字卡或音乐

保留 `dist/film` 中的 4K 无字版和 `build/mix/open-again.wav` 即可修改字幕。音轨也可以通过 `mix.py` 重新生成。下例复用已经调色的画面，不再重复应用查找表。封面和搭建手记也能从无字版按帧号提取画面。

```powershell
$master = 'dist/film/汕头小公园·再转一圈-4K无字版.mp4'
python tools/film/edit.py check --source $master --start 489 --stop 549
python tools/film/edit.py release --source $master
python tools/film/qc.py release
python tools/film/publish.py
```

修改模型或相机仍需按上面的步骤重新取景。
