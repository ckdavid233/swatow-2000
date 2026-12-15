# 从店铺到像素

[返回首页](../README.md) · [拍片](homecoming.md) · [历史依据](references.md)

改一间店，先找它的街段和局部坐标，最后才动相机。建模程序运行在 Node.js，烘焙使用 Python，网页只读取编译后的场景。三部分共用米制坐标，Y 向上、X 向东、Z 向南。

## 从哪里开始

| 我要改 | 入口 | 要一起检查的部分 |
| --- | --- | --- |
| 街角和骑楼 | [场景入口](../src/scene/index.js) 与 [街道](../src/scene/streets) | 转角铺位的内外墙、柱子、屋面、通行净宽 |
| 建筑、邮局、百货大楼 | [建筑](../src/scene/architecture) · [邮局](../src/scene/post) · [百货](../src/scene/department) | 室内开间、楼梯半层、候梯点和电梯门槛 |
| 蒸粿、煎粿与柜台 | [食物](../src/scene/food) · [小吃铺](../src/scene/eateries) · [店铺](../src/scene/shops) | 食物接触面、蒸汽、提捞、翻面和坐下的落点 |
| 材质或刻字 | [表面编号](../src/materials) · [字形](../assets/lettering) · [三维轮廓](../src/scene/core/outlines.js) | 材质号唯一，复合轮廓内孔方向正确 |
| 天光与反射 | [光照烘焙](../tools/bake) · [WebGPU 管线](../src/render) | 晴、雨、夜三个时段，搭建和阴影轮廓同步 |
| 行走与交互 | [玩法](../src/gameplay) · [坐标换算](../src/shared/geography.js) · [相机](../src/camera) | 站立、下蹲、自动寻路与切换街段 |
| 放映与声音 | [剪辑](../src/cinema/edit.js) · [声音](../src/sound) · [界面](../src/ui) | 跳转、暂停、恢复、进度条及纵横安全区 |

### 改一处骑楼转角

直铺到了折角，临街面与后墙的有效宽度会不同。摆柜台和架子时分别量前后净宽，在两侧的收口之间留出一条能走的通道。头顶的招牌、梁柱阴影和门槛也要同角度复查。用 [铺位接缝测试](../tests/shop-joints.test.mjs) 与 [障碍测试](../tests/obstacles.test.mjs) 检查，再到街南实地站立和蹲下看一次。

### 改一个镜头

[剪辑表](../src/cinema/edit.js)分开存时间、机位、停稳时长、采样数、视角、竖屏取景与搭建阶段。运行时放映和[离线取景](../tools/film/shower/manifest.mjs)使用同一套参数。镜头标识应是稳定字符串，压缩后函数名可能变化。

## 三种运行方式

| 位置 | 作用 |
| --- | --- |
| `build/index.html` | `npm run dev` 提供的调试入口，面向开发与拍摄 |
| `dist/web` | 可静态部署的 ES 模块站点。模块由 [modules.mjs](../tools/site/modules.mjs)生成，资源清单记录名称、字节数与 SHA-256 |
| `dist/swatow-2000.html` | [离线打包](../tools/pack.mjs)把已编译场景放进一个可携带文件。发布时同时带上许可证 |

部署网站请把整个 `dist/web` 作为独立目录发布，使用 HTTPS 或本机回环地址。保留模块相对路径，JavaScript 应用正确的 MIME 类型。应用自行解压场景的 `.gz` 数据，这些文件必须按原始字节传输，不应被服务器附加 `Content-Encoding: gzip`。如替换已有站点，请按 `manifest.json` 发布到空目录，避免留下旧模块。不要将项目根目录、调试页面或缓存一起上传。

## 验证

```powershell
npm run check
.\.venv\Scripts\python.exe tools/type/relief.py --check
```

上面两项不需要 GPU，也不用生成场景。安装 Chrome 并完成正式构建后，可独立验证模块版及压缩版，测试会自行启动浏览器进程。

```powershell
.\.venv\Scripts\python.exe tools/tests/screen.py web
.\.venv\Scripts\python.exe tools/tests/screen.py offline --portrait
```

[构建入口](../tools/build.mjs)列出各阶段。`build/authored` 为原始几何与材料，`build/compiled` 为运行数据，`build/tests` 为相机试拍及逐帧底片。缓存、构建产物和导出视频均不入库。
