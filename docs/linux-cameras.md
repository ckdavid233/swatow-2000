# 在 Linux 上分配多张 WebGPU 显卡

[回到项目](../README.md) · [两分钟影片](homecoming.md) · [相机调度](../tools/film/shower/farm.py)

一张卡渲染一个完整画面，多张卡分担不同的帧。每台相机在独立的无界面浏览器里运行。分配依据是镜头采样数和帧数。成片的时间轴、光照与动作由源帧编号确定。

## 先确认设备

这条路径用于 Linux、NVIDIA 独显、硬件 Vulkan 和桌面 Chromium。测试环境为 Ubuntu 24.04、两张 RTX 5090、Python 3.12。宿主机或容器需要暴露显卡的图形驱动。`nvidia-smi` 能列出设备后，还需用 `vulkaninfo` 检查 Vulkan。相同型号的两张卡用 PCI 地址区分。

- 准备 Node.js 22.17 或兼容版本、Python、FFmpeg、ffprobe、Chrome 及所需的系统运行库。Ubuntu 上的 Vulkan 工具来自 `vulkan-tools`，Mesa 的设备选择层来自 `mesa-vulkan-drivers`。
- 在仓库根目录执行下面的命令。所有构建和拍摄都在当前工作目录中进行。若已有同版本的预构建场景，保留 `build/compiled`、`build/index.html` 和 `build/client.js`，再使用 `--prepared`。镜头脚本及模块依赖仍需准备。
- 浏览器可通过 `SWATOW_CHROME` 指定完整的可执行文件路径。启动器在使用实验性 Vulkan 参数时只访问为本次任务开的本机环回地址。请勿用这套拍摄参数访问外部网站。

```sh
npm ci
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements-panorama.txt
npm run build:all
python tools/film/shower/test_farm.py
python tools/film/shower/farm.py plan --cards 0 1
```

## 用小样测时间

```sh
python tools/film/shower/farm.py bench --cards 0 1 --lens wide
python tools/film/shower/farm.py bench --cards 0 1 --lens phone
```

短测覆盖阳光、雨丝、室内、食品、镜面和全街搭建。每台相机拍同样的 20 个代表帧，按最慢的一台估算整体吞吐量。该值只估算底片拍摄，实际排期还需计入初始化、传输、合成和验片。用 `--cameras 2` 比较同一张卡开两台相机是否划算，显存占用也会增加。

如果驱动清单不在 `/etc/vulkan/icd.d/nvidia_icd.json`，请用 `--icd` 传入实际路径。无显示器环境中，若默认的 NVIDIA GLX 驱动无法创建 Vulkan 实例，可以增加 `--egl`。程序只在 `build/cameras` 生成单次作业使用的 EGL 驱动清单。它会检查每台相机的物理地址和适配器类型，遇到软件渲染、多张可见卡或卡号不匹配时中止。请先检查驱动和容器映射。

## 正式拍摄与补拍

```sh
python tools/film/shower/farm.py render --cards 0 1 --lens both
python tools/film/sound/returning.py --stems
python tools/film/shower/pipeline.py hd
python tools/film/shower/pipeline.py phone
```

默认先横后竖。每个工作进程的日志保存在 `build/cameras`，逐帧底片保存在 `build/tests/feature-wide` 或 `build/tests/feature-phone`。对同一版本中断的作业，再运行即可跳过已有的有效帧。`--range 1950 2460` 只拍飘香门厅的 510 帧，右端帧号不包含在内。场景修改后，建议在独立目录补拍，核对新的正面、侧面和片中视角后再替换对应区间。请勿把新旧几何混在同一个长镜头内。

`pipeline.py` 支持 `--wait 5400`，可在渲染时从另一终端启动。完整的镜头先进行调色和编码，最后无损拼接视频流，整段配乐由同一份 WAV 一次编码。合成后检查全部显示时间戳、镜头边界关键帧、音视频起点、声道和色彩标识，并完整解码。`--verify` 可以再次检查成片的时间轴。请把剪辑点与 `src/cinema/edit.js` 同步维护。

技术参考包括 [Mesa 设备选择](https://docs.mesa3d.org/envvars.html#envvar-DRI_PRIME)、[Chrome 无界面 WebGPU](https://developer.chrome.com/blog/supercharge-web-ai-testing) 和 [NVIDIA 容器设备枚举](https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/latest/docker-specialized.html)。
