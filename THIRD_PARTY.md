# 檐下听雨 · 来源与许可

[MIT](LICENSE) 适用于本项目的原创代码、场景生成器、文档和作者有权许可的原创素材。以下字体、外部数据与依赖沿用各自的许可。分发时请随附相应声明。地名和店名用于标识街景，项目与所涉商户没有隶属或代言关系。

## 场景的字

楷书、宋体、黑体、毛笔字及拉丁字母使用改名后的字体子集和轮廓数据。它们来自 LXGW WenKai TC、Noto Serif SC、Noto Sans SC、Ma Shan Zheng、Libre Baskerville，按 SIL Open Font License 1.1 分发。完整版权、原始来源和再生成方法在 [assets/lettering](assets/lettering/README.md)。离线版和网站均随附五份 OFL 声明。

## 天空、表面与街道

- 环境光来自 Poly Haven 的 [Kloppenheim 06](https://polyhaven.com/a/kloppenheim_06_puresky) 与 [Kloofendal 38d Partly Cloudy](https://polyhaven.com/a/kloofendal_38d_partly_cloudy_puresky)。旧灰泥、沥青、砖石、木材、树皮等部分扫描纹理也来自 [Poly Haven](https://polyhaven.com/license)，按 CC0 1.0 使用并为浏览器压缩、裁切和重排通道。
- assets/textures 中的 a0 至 a2、stock0 至 stock5 为项目制作时生成的店面与陈列背景。它们包含生成式图像，不作年代考证依据。
- 街道的方位与轮廓参考 [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，原始地图数据按 ODbL 1.0 提供。项目在局部坐标内重新设计各街段、铺面和通行范围。
- [史料索引](docs/references.md)中的报道、图片和视频供核对造型与年代，著作权归原作者。项目未打包这些网页、影片或其配乐。

## 乐器与配乐

[VS Chamber Orchestra 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) 的 29 个乐器样本按 [CC0 1.0](https://github.com/sgossner/VSCO-2-CE/blob/master/LICENSE) 提供。录音来自 Sam Gossner 和 Simon Dalzell，编辑为 Elan Hickler / Soundemote。裁剪与格式转换见 [采样说明](assets/instruments/README.md)。作曲、合成音效与混音脚本见 [tools/film/sound](tools/film/sound)。

## 软件

[three.js r170](https://github.com/mrdoob/three.js/blob/r170/LICENSE) 按 MIT 分发，完整版权和许可随构建产物附带。npm 和 Python 的构建、烘焙及测试工具依赖分别列在 package-lock.json、requirements.txt 和 requirements-panorama.txt。仓库不分发浏览器、Python 解释器、FFmpeg 或系统字体。
