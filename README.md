# 檐下听雨 · 汕头小公园

**Swatow, 2000**　·　A walkable WebGPU street and a two-minute film built from the same scene.

[下载离线版](https://github.com/ckdavid233/swatow-2000/releases/latest)　·　[从源码运行](#从源码运行)　·　[看街区如何搭起来](docs/homecoming.md)　·　[史料与推定](docs/references.md)　·　[架构](docs/engineering.md)　·　[Linux 多卡拍摄](docs/linux-cameras.md)

![斜阳照到第二代中山纪念亭和街角的百货大楼](docs/images/pavilion.jpg)

小时候买鞋，阿妈总说，买大一码，明年还能穿。

这一天是二〇〇〇年的中秋。你从汕头小公园的亭子出发，沿骑楼躲一阵雨。去飘香看笋粿上桌，在百货大楼的半层照一照哈哈镜。等鱼灯亮了，该回家吃饭了。

## 第一次来

从 [Releases](https://github.com/ckdavid233/swatow-2000/releases) 下载离线体验包，解压后用支持 WebGPU 的桌面浏览器打开 `swatow-2000.html`，开启硬件加速。离线文件内含几何和声音，首次加载需要解压资源。若设备不支持本地文件的 WebGPU，请在兼容设备上使用下方的本地预览服务。

- **走进老街**　用鼠标环顾，WASD 走动。按 M 选地点，去百货营业厅乘电梯、转到商平路翻一锅无米粿。按 Esc 释放鼠标。
- **看搭建**　随镜头看一封家书怎样从外马路走回街心。可暂停、选段、拖动进度条和打开声音。拖到 01:33，俯瞰八角亭与沿街骑楼依次落位。
- **自己取景**　1 至 5 切换斜阳、午后、阵雨、蓝调与月夜，T 比较白模，H 隐藏界面，P 留一张照片。性能吃紧时按 I 选择「流畅」。

| 放线 | 立面与亭檐 | 雨后亮灯 |
| --- | --- | --- |
| ![放射状街道](docs/images/survey.jpg) | ![建筑逐层就位](docs/images/joinery.jpg) | ![暮色街心](docs/images/dusk.jpg) |
| **一蒸一煎** | **南生公司** | **家里的窗台** |
| ![红桃粿和笋粿](docs/images/kueh.jpg) | ![电梯与旧柜台](docs/images/hall.jpg) | ![鱼灯与团圆桌](docs/images/lantern.jpg) |

以上均为项目三维场景实机取景。街区以千禧年前后的老城为背景，采用分段搭建。中山纪念亭取 1997 年重建的第二代形制。店铺进深、商品、人物书信及部分相邻关系经过创作。查看[复原依据、已知空白与资料出处](docs/references.md)。

## 从源码运行

构建环境使用 64 位 Node.js 22.17、Python 3.12 和 npm。以下为 Windows PowerShell 命令，项目路径可自行选择。开发版与发行版都要先在本机生成几何和光照。

```powershell
git clone https://github.com/ckdavid233/swatow-2000.git
cd swatow-2000
npm ci
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
npm run check
npm run build:preview
npm run dev
```

访问 [127.0.0.1:4173](http://127.0.0.1:4173/)。服务只监听本机。构建脚本依次查找 `PYTHON` 环境变量、项目虚拟环境及系统解释器。街上的招牌和立体字使用[随仓库提供的字体子集](assets/lettering/README.md)。

| 目标 | 做法 |
| --- | --- |
| 改界面、交互、镜头或着色器 | 运行 `npm run build:client` 后刷新开发页面 |
| 改店铺几何、灯光或碰撞 | 重跑 `npm run build:preview` 检查，发布前完整烘焙 |
| 生成正式版本 | `npm run build:all` 生成场景、光照、搭建数据、模块网站和离线 HTML |
| 预览模块网站 | `npm run preview` 在本机提供 `dist/web` |
| 在已有正式烘焙上更新前端 | `npm run build:web` 与 `npm run pack` 分别刷新两个产物 |

源码按[建模、材质、渲染、玩法、镜头和界面](docs/engineering.md)分开维护。`dist/web/index.html` 加载独立 ES 模块、样式、着色器和场景资源。`dist/swatow-2000.html` 是面向离线体验的打包产物。二者均由同一份源码生成，无需手动编辑生成文件。

## 用这条街拍片

[《鱼灯亮时》两分钟制作说明](docs/homecoming.md)记录 16 个镜头、独立的横竖构图、原声和逐帧输出。也可查看[一分钟与全景版](docs/panorama.md)或[《再转一圈》](docs/film.md)的拍摄方法。视频制作额外需要桌面浏览器、WebGPU、FFmpeg 和 ffprobe。仅漫游无需安装这些制片工具。

## 一起修这条街

如果你记得某块招牌、某扇门或楼梯转角，欢迎带着大致年份和位置[留下线索](https://github.com/ckdavid233/swatow-2000/issues)。[贡献指南](CONTRIBUTING.md)说明如何提交复原资料和代码。

项目的原创代码按 [MIT](LICENSE) 开源。字体、乐器、环境光、底图和软件的授权详见[第三方声明](THIRD_PARTY.md)。街道方向参考 [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。
