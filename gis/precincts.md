# 邯郸校区南北区校对记录

游戏内按 **M** 选择 **南区** 或 **北区**，再按楼号前往。手机端点左上角地名即可打开地图。放大地图后可点选单元轮廓。**V** 切到俯视，**F** 切换人称。

[逐栋索引 CSV](dorms.csv) 逐项记录楼名、OSM 编号、同排关系、资料类型、历史公共空间、屋顶水箱档案、入口候选墙段和观察点。东向、南向两列取轮廓顶点均值相对光华楼双塔原点的局部米数。观察点使用旋转后的游戏坐标。编号单元可能与邻居共墙，数量不能直接换算成独立建筑数。

## 游戏实拍

| 北区 133 号及相邻单元 | 北区入口 |
| --- | --- |
| ![北区宿舍](views/fw-ns40.jpg) | ![北区入口](views/fw-ns46.jpg) |
| 南区 30 号 | 南区学活 29 号 |
| ![南区希德书院入口](views/fw-ns30.jpg) | ![南区学活](views/fw-ns31.jpg) |

![学活广场朝 28 号楼方向](views/fw-ns35.jpg)

## 哪些细节有依据

[复旦基本建设处校图](https://jijian.fudan.edu.cn/c9/cd/c43607a641485/page.htm)用于核对分区和相对位置。[校方宿舍网络清单](https://xxb.fudan.edu.cn/ltsswl/list.htm)把政肃路 210 弄的南区一期 1 至 10 号与松花江路 2500 号的南区分开。原始快照中相邻两栋同标 38 号，游戏将西侧的 1423500449 改标 39 号。网络开通范围不代表全量楼号，快照与清单不一致处以地图定位为主。北区本次未匹配到 37、114 号，不据此断定楼号不存在。

| 范围 | 数量 | 还原程度与参考 |
| --- | ---: | --- |
| 北区 132 至 140、128 至 131 | 13 | [公寓介绍](https://iso.fudan.edu.cn/8b/c5/c16868a166853/page.htm)列出 9 个七层辅楼单元及 4 个七层亚青单元。[旧区位图](https://iso.fudan.edu.cn/_upload/article/files/48/75/4f7368324b1b94595604bde1ff1d/38c7e75a-e5fc-4808-98c4-68b67790c47a.pdf#page=4)和[建筑照片](https://iso.fudan.edu.cn/_upload/article/images/e3/16/28bc73e34f5eadb08970d8d0d19b/5bb66c58-f711-4069-a326-03111b562c54.jpg)用于判断体量、弧形檐口、阳台和设备位置。128 至 131 号与亚青的对应关系为推定。照片没有覆盖每个单元。另将留学生公寓主楼从 25 层改为 23 层。 |
| 其余北区编号 | 108 | [校方园区照片](https://xxgk.fudan.edu.cn/_upload/article/images/68/4e/2e7408cf40ad84dc3c171e2a6b8d/269a0fab-09f0-4b57-86e6-9145b442ca1f.jpg)和[北区组照](https://mt.sohu.com/20180319/n532847384.shtml)用于推断楼梯间、阳台、空调、檐口和入口景墙。每个单元按自己的折角、开间长度和端墙生成，仍共用分区立面规则。七层、朝向和门窗排布未逐单元证实。 |
| 南区 30 号 | 1 | [校方书院记录](https://news.fudan.edu.cn/2015/1030/c54a71893/page.htm)与[空间名录](https://www.thepaper.cn/newsDetail_forward_2701064)记录增寿楼，后者提到六楼活动室。[校方拍摄的书院入口](https://news.fudan.edu.cn/_upload/article/images/49/a2/a417473e4d00a0375c41426ec154/737705ed-f0b8-4eee-844a-9d02647e46d9.jpg)可见匾额、窗栏和自行车，画面无法直接确认楼号，入口归属与上层窗列仍为推定。 |
| 南区 16、17、45 和一期 7、8 号 | 5 | [公共空间名录](https://www.thepaper.cn/newsDetail_forward_2701064)和[希德健身中心介绍](https://www.renzhong.fudan.edu.cn/50/e8/c12916a151784/page.htm)给出历史房间用途、面积或分组。只据此推定底层开间和标牌，未证实外观及现状。 |
| 其余南区及一期编号 | 46 | 按各单元的 GIS 轮廓和入口分段，补入窗列、空调、雨棚和楼号。缺少可绑定楼号的正面照片，暂按同组立面和六层估高。 |

额外补建的南区 28、29 号为学生活动中心，未计入 173 个单元。[改造报道](https://newsroom.fudan.edu.cn/_s3/2025/0522/c1247a145466/page.psp)和[实景](https://newsroom.fudan.edu.cn/_upload/article/images/44/97/6c3ff90d425a8f24478bde58e392/080d35cc-2447-4052-b0b9-9ff360a2d250.jpeg)用于参考转角、入口蓝牌、外墙与前场。部分宿舍屋顶依据[南区水箱清洗通知](https://xxgk.fudan.edu.cn/c4/f5/c5195a50421/page.htm)补了水箱，具体形状与位置未知。

## 道路与校界

- 平面沿用 [OpenStreetMap](https://www.openstreetmap.org/relation/3936746) 本地快照和米制投影。© OpenStreetMap contributors，数据遵循 [ODbL 1.0](https://www.openstreetmap.org/copyright)。原始快照、校图和游戏附加几何分开保存。
- 在校图与原有道路之间补画约 5.34 公里的车道和步道中心线，另外补约 1.29 公里的楼前接入线。统计值是场景线段长度之和，有局部重叠。入口连接从候选墙段引向附近道路，院内步道、广场边缘、小园水池和道路宽度为推定。[校园图集](https://news.fudan.edu.cn/2022/0404/c239a130785/page.htm)用于对照行道树、盲道和路面标线。
- 沿校界分段生成 204 段墙体与栏杆，渲染和碰撞共用线段。墙高、基座、材质、部分出入口与跨街连接均未实测。校界不一定存在实体围墙，游戏内通行方式不能用于实地导航。
- [复旦校园服务指南](https://www.xyfw.fudan.edu.cn/_upload/article/files/ab/21/97c7b8294bda91cab67ffd7dfd9e/fc2e339c-6865-4bcb-a4e1-caa5e959cac8.pdf#page=25)列出车棚所在区域。游戏放置 9 处，含南区 31、36 号东侧、28、29、35、37、45 号附近和 1 至 10 号区段。棚架朝向和自行车数量为布景估计。
- 参考 [FudanCampus](https://github.com/bennix/FudanCampus) 的分区表达和资料校对方式。[该项目许可说明](https://github.com/bennix/FudanCampus/blob/main/LICENSING.md)区分作者代码和第三方素材。本版未复制其源码、地图数据、模型、贴图或照片。校图与实景只作对照，未打包进游戏。

## 复核

在项目根目录运行以下命令。第二项以 2 米网格从出发草坪搜索可通行区域，每半米检查一次相邻网格间的碰撞，并额外检查编号入口、视线和观察点。测试关注游戏几何，不验证真实建筑高度或现实通行权限。场景摆件另在浏览器加载完成后检查。

```sh
node gis/check-buildings.mjs
node gis/check-precincts.mjs
node gis/dorm-index.mjs
node pack.mjs
```
