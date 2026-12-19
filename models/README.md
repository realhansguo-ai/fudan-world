# 邯郸校区近景模型

模型及原始清单 © 2026 [ctf714 (Fudan Handan 3D Contributors)](https://github.com/ctf714/fudan-handan-3d/tree/9c1b45e597e873f6f56dda8a41702c8c09911e61)，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 授权。主席像包含 Sketchfab 用户 1821427398 按 CC BY 4.0 发布的摄影测量扫描底模。详见[原始署名说明](LICENSE-MODELS)。建筑轮廓编号取自上游 [viewer](LICENSE-viewer)，地图数据 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。

本目录从[项目 Fork](https://github.com/realhansguo-ai/fudan-handan-3d) 对应的上游版本选用 61 个独立 GLB。保留主要颜色、透明度、发光贴图和建筑细节，将纹理长边限制为 768 像素，移除额外的法线、金属粗糙度和环境遮蔽贴图，使用 Draco 重新压缩几何，并打开老校门中间的门扇。6 套跨区域场景和 14 个植物、街具组件未引入，沿用游戏现有的宿舍、道路、城市背景和绿化。

## 加载与定位

- 模型按现有地图编号、轮廓中心及校区旋转角定位。正门、主席像、双塔等单独校准了位置、方向或比例。地面碰撞仍以游戏原有轮廓为准，门廊、花坛、台阶和外墙局部可能有偏差。
- 起点预览只加载一个附近模型。进入游戏后，高画质最多保留六个，其余画质开启精模时最多四个。离开后释放资源，恢复原建筑。屋面高度按四分之一米网格取样。
- 模型放在本站，运行时不依赖 GitHub 原始文件或外部 CDN。加载器与工具取自 [Three.js r170](https://github.com/mrdoob/three.js/tree/r170/examples/jsm)，仅修改模块引用路径，采用 [MIT 许可](../vendor/three.LICENSE)。随附的 Google Draco glTF 解码器采用 [Apache 2.0 许可](../vendor/draco.LICENSE)。

## 重新生成

日常运行直接使用已提交的 GLB。仅在更新资产时需要重新生成。从项目根目录运行以下命令，另备上游模型仓库的本地副本。示例使用 macOS 或 Linux 的临时目录安装构建工具。

```sh
tools=$(mktemp -d)
cp gis/prepare-models.mjs "$tools/"
npm install --prefix "$tools" @gltf-transform/core@4.2.1 @gltf-transform/extensions@4.2.1 draco3dgltf@1.5.7 sharp@0.34.3
node "$tools/prepare-models.mjs" /path/to/fudan-handan-3d
node gis/check-models.mjs
node pack.mjs
```

更新上游版本时请同步核对授权、清单与地图编号，并检查正门通道、光华楼台阶、屋顶起点和三教中庭。
