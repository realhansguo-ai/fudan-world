# 复旦世界 · 邯郸校区

从项目根目录打开 [Fudan World.html](../Fudan%20World.html)，或运行 `node server.mjs` 后访问 [本地全校版](http://127.0.0.1:5190/)。全校版仓库的 `main-campus/` 目录仅保留用于测试的原本部轮廓和校对表。按 **M** 选分区和建筑，**G** 起飞和降落，**Shift** 加速，**空格** 上升，**C** 下降，按住 **E** 摆荡，**L** 切换光照。

[本次更新的 16 处游戏视角](views/handan-revised.jpg) · [照片和修订记录](site-corrections.md) · [夕照下飞越正大体育馆](views/handan-flight.jpg) · [逐栋校对表](world-buildings.csv)

## 地图与精度

全校版沿用[本地地图](README.md)中 [OSM 校界](https://www.openstreetmap.org/relation/3936746)的 13 块地，另用[复旦大学基本建设处的校图](https://jijian.fudan.edu.cn/c9/cd/c43607a641485/page.htm)校对。© OpenStreetMap contributors，[ODbL](https://www.openstreetmap.org/copyright)。校界外的城市建筑简化显示，地图数据未收录的地块不在本次覆盖范围内。

| 游戏分区 | 目的地数 | 可查看的地点 |
| --- | ---: | --- |
| 本部 | 73 | 三教、本超、相辉堂、光华楼 |
| 邯郸路南侧 | 24 | 五教、六教、文科图书馆、经世书局 |
| 东区 | 26 | 新闻学院、演播厅、屠海鸣图书馆 |
| 北区 | 137 | 住宿单元、留学生公寓、食堂 |
| 南区 | 94 | 宿舍、露天游泳池、正大体育馆 |
| 南区一期 | 10 | 编号宿舍 |

368 个公开地图轮廓加上手绘的经世书局，共 369 个游戏轮廓，对应 364 个建筑目的地，光华楼的六个分体共用一个目的地。分区用于游戏检索。部分轮廓是相连的宿舍单元，不能把轮廓数当成独栋建筑数。

- 本部保留独立版的 78 个轮廓和[逐项说明](../main-campus/gis/buildings.csv)。[教学楼记录](buildings.md)包括五教、六教和东区宿舍的参考照片。
- [南北区 173 个编号单元](precincts.md)按单元轮廓、朝向、共墙及入口位置排布。照片未覆盖的门窗、阳台、空调和雨棚沿用同组特征。可参照[校方校园照片](https://gsao.fudan.edu.cn/1792/list.htm)和[北区食堂资料](https://fuedf.fudan.edu.cn/79/20/c31621a424224/page.htm)。
- 另有 111 个轮廓在 `outer.js` 逐项指定入口墙段、楼层、檐高、立面类型和开间等参数，35 个有名称。缺少依据时保留地图编号。文科楼、连廊、美国研究中心、两处食堂、杨咏曼楼、经世书局及东区部分宿舍的细节见 `campus-details.js`。立面构件会复用，层数、开间、材质等仍有推定。袁天凡慧敏校园可对照[复旦校方介绍](https://news.fudan.edu.cn/2025/0618/c3346a145963/page.htm)。
- [正大体育馆](https://www.fudan.edu.cn/2019/0426/c525a96268/page.htm)参考[屋面工程介绍](https://www.taiyokogyo.com.cn/index.php/2024/08/23/fudan-university-zhengda-gymnasium/)，按外墙轮廓生成膜面、拱架、吊索和飞行碰撞。曲面高度及索距为近似值。[南区露天泳池](https://wmzx.fudan.edu.cn/20582/list.htm)按[场馆资料](https://www.xyfw.fudan.edu.cn/_upload/article/files/ab/21/97c7b8294bda91cab67ffd7dfd9e/fe7da0a7-00dc-4445-b8e8-b47e40fe27f1.pdf#page=9)绘制 25 × 50 米池面，池岸和看台为推定。游戏主要表现室外环境，未模拟游泳和建筑室内。
- 广场和楼前按位置区分红砖、灰色铺装、树池和草坪。道路及坡度见[本部道路记录](avenues.md)和[地形说明](main-campus.md)。新增楼间步道、围墙缺口、跨区通道、运动场线和绿化边缘按游戏通行需求补绘，不能用于现实导航。

## 检查和离线打包

在项目根目录运行 `node gis/check-world.mjs --write` 复查覆盖范围、入口、飞行、碰撞和摆荡，并更新逐栋表。观察点记录的是初始化坐标，加载布景后游戏会避开障碍物。

`node gis/check-precincts.mjs` 从起点按 2 米网格检查步行连通性，并逐段检查到达观察点的最后一段路。另有 `node gis/check-avenues.mjs`、`node gis/check-buildings.mjs` 和 `node gis/check-relief.mjs` 核对道路、选定的 15 处立面视线和地形。运行 `node pack.mjs` 更新离线版。
