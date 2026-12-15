# 街上的字

这里的字形和轮廓均按 SIL Open Font License 1.1 分发。五个子集均改了家族名，避免覆盖系统字体。源文件的项目名、字重和 SHA-256 见 [sources.json](../../tools/type/sources.json)。

| 文件 | 字形来源 | 授权 | 使用位置 |
| --- | --- | --- | --- |
| Kai.ttf | [LXGW WenKai TC](https://github.com/google/fonts/tree/main/ofl/lxgwwenkaitc) Bold | [OFL](OFL-lxgwwenkaitc.txt) | 楷书店招、纪念亭、百货大楼 |
| Song.ttf | [Noto Serif SC](https://github.com/google/fonts/tree/main/ofl/notoserifsc) | [OFL](OFL-notoserifsc.txt) | 邮局外墙、报纸、题字 |
| Hei.ttf | [Noto Sans SC](https://github.com/google/fonts/tree/main/ofl/notosanssc) | [OFL](OFL-notosanssc.txt) | 印刷体标价签、车身 |
| Brush.ttf | [Ma Shan Zheng](https://github.com/google/fonts/tree/main/ofl/mashanzheng) | [OFL](OFL-mashanzheng.txt) | 海报、片名 |
| Roman.ttf | [Libre Baskerville](https://github.com/google/fonts/tree/main/ofl/librebaskerville) | [OFL](OFL-librebaskerville.txt) | 邮局英文、日期 |

`foundry.json` 收录 74 个立体字形。serif 轮廓来自 Roman，kai 与 xing 来自 Kai，song 来自 Song。它们遵循相应字体的许可。构建工具不访问系统字库，也不联网下载字体。

在项目根目录运行 `python tools/type/relief.py --check` 校验所有轮廓。要扩充字符，把 sources.json 指定的原字体放进本地目录，保留 Google Fonts 的 ofl 子目录结构。安装 requirements.txt 内的 fonttools 后运行以下命令。

```sh
python tools/type/subset.py path/to/google-fonts/ofl
python tools/type/relief.py
```

如要给建筑增加立体字，请在生成前把新字加入 relief.py 里的 CHARACTERS。若替换上游字体，请同步更新哈希、对应版权声明和完整许可证。
