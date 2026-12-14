# 檐下听雨

汕头小公园，约二〇〇〇年。用 HTML 与原生 WebGPU 搭建的第一人称街景。模型在本地生成，间接光照与碰撞在构建阶段计算。离线版本将模型、贴图、着色器和音频放进一个 HTML，打开后即可漫游。

## 走进街区

在具备 WebGPU 和硬件加速的桌面浏览器中打开 `dist/swatow-2000.html`。按「走进老街」开始行走，按「跟着走」随导览参观。

| 动作 | 按键 |
| --- | --- |
| 行走、加速、蹲下 | WASD、Shift、C |
| 环顾、释放鼠标、重新接管 | 移动鼠标、Esc、单击画面 |
| 触碰物件、朝落点行走 | E 或左键、G 或中键 |
| 选择地点、跟着走、回街心 | M、J、R |
| 逐层查看场景、原地比较白模 | B、T |
| 斜阳、午后、阵雨、蓝调、月夜 | 1 至 5 |
| 光与雨、声音、操作与设置 | L、V、I |
| 照片、显示界面、全屏 | P、H、F |

## 从源码构建

已在 Windows、Node.js 22 和 Python 3.12 下验证。中文牌匾部分使用系统字体，换电脑会有少量字形差别。推荐使用 64 位 Python 与独立显卡。

```powershell
npm ci
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
npm run build:preview
npm run dev
```

预览服务只监听本机。开发时只改交互、界面或着色器，可以运行 `npm run build:client`，然后刷新页面。改过模型、灯或碰撞，请重新烘焙。构建通过 `PYTHON` 环境变量、项目虚拟环境或系统 Python 依次选择解释器。

| 命令 | 产物 |
| --- | --- |
| `npm run build:scene` | 建模与程序纹理，写入 `build/authored` |
| `npm run build:light` | 根据现有几何重烘焙正式光照、遮雨和通行数据 |
| `npm run build:client` | 浏览器端逻辑、界面和着色器 |
| `npm run build:preview` | 低采样构建，供本机预览 |
| `npm run build` | 完整光照与几何重建，生成离线 HTML |
| `npm run pack` | 将已有编译数据与最新客户端再打包 |
| `npm test` | 测试坐标、材质编号、资源和打包依赖 |

## 改哪里

| 目录 | 职责 |
| --- | --- |
| `assets/` | 底图、表面细节、环境光源、字形轮廓与混音音轨 |
| `src/materials/` | 材质编码与同材质别名。编号对应着色器的表面类型 |
| `src/scene/` | 建筑、店铺、食品、室内陈设、街道与载具的独立建模模块 |
| `src/shared/` | 摄影、漫游和建模共用的本地坐标系 |
| `src/render/` | GPU 缓冲区、材质与光照计算、反射和后期 |
| `src/gameplay/` | 通行、指针、路径规划与物件互动 |
| `src/camera/`、`src/ui/`、`src/sound/` | 机位、导览、面板和环境声音 |
| `tools/bake/` | 几何编译、间接光烘焙、灯具遮挡与通行图 |
| `tools/tests/` | 独立浏览器里的画面和交互测试 |

所有场景通过模块导入，无需手动拼接源码。搭建顺序见 [场景入口](src/scene/index.js)。场景采用米为单位，Y 向上，X 向东，Z 向南。顺序敏感的散布使用种子，独立店面宜在布局前后保存并恢复随机种子。

## 取景边界

[资料与取舍](docs/references.md)记录史料、影像和重构范围。人物书信为创作。街区分段搭建，未测绘的路段通过地点切换。仓库保留可生成街景的源文件，编译缓存和导出成片留在本地。
