# 邯郸校区公开地图

[全校版范围、截图和校对依据](handan-world.md) · [369 个游戏轮廓逐项记录](world-buildings.csv)

[本部街景对照](avenues.md)列出光华大道、日月路的路宽、坡度、沿街建筑退距，以及商店、雕塑和绿化的参考资料。游戏内按 M 选择「街景」。

2026 年 12 月 13 日（上海时间）提取。双击 [handan.html](handan.html) 即可离线搜索、缩放和点选地图。游戏与游戏内地图使用同一份本地米制坐标数据。独立预览显示校内 OSM 要素，不显示游戏额外补充的通道和布景。

[本部地形与比例](main-campus.md)记录室外标高、地形估算、游戏视角和尺度测试。游戏内按 M 选择本部。

[教学楼与宿舍逐栋校对表](buildings.md)记录前一轮 15 栋建筑的实景出处、地图编号和未核实部分。

[南北区校对记录](precincts.md)和[楼号索引](dorms.csv)列出 173 个编号单元、分区依据、照片、街道和围墙的估算范围。游戏内按 M 选择南区或北区。

## 数据来源与使用范围

- [handan.geojson](handan.geojson) 使用 [OpenStreetMap 的复旦大学多面关系 3936746](https://www.openstreetmap.org/relation/3936746) 作筛选边界。WGS 84 经纬度，坐标顺序为经度、纬度。各对象保留 OSM 标识和部分原始属性，分类字段为 layer_id。
- © OpenStreetMap contributors，数据依 [ODbL 1.0](https://www.openstreetmap.org/copyright) 提供。公开展示请保留署名及链接，分发衍生数据库须依同一许可。
- [校区原图由复旦大学基本建设处发布](https://jijian.fudan.edu.cn/c9/cd/c43607a641485/page.htm)，日期为 2026 年 6 月 5 日。仅作独立对照，没有合入 OSM 数据。未确认校图的再分发许可，发布游戏时请勿将此 PDF 一并打包。
- [学校的建筑介绍](https://fisf.fudan.edu.cn/gov/read-48.html) 将光华楼高度记为 142 米，可供建模核对。未回填进 OSM 文件。

## 如何读这份数据

建筑按面内代表点落在校界内筛选，保留完整外形。道路、草地、园林、运动场、水域与校界求交。校门点取校内和距边界约一米以内的 gate 节点。外围街区与跨校界的道路连接未完整保留。地下通道、楼梯、内部道路需结合通行属性核对。

| 分类 | 要素数 |
| --- | ---: |
| 校界（多面） | 1 |
| 建筑轮廓 | 368 |
| 道路与步道 | 93 |
| 绿地与园林 | 24 |
| 运动场地 | 20 |
| 水域 | 2 |
| 门节点 | 6 |

272 个建筑要素有 name，20 个有 building:levels，均无 height。复合建筑可能由多块相互重叠的轮廓表示。光华楼主轮廓 way/301674304 为 5 层，另有 way/498705155、498705156 各 31 层，498705157 为 16 层，498705158 和 498705159 各 8 层。预览中东塔、西塔等分区名按空间位置推断。不能直接把主轮廓的楼层数套用到整栋楼。

每个道路要素是一条 OSM way 经裁切的结果，可能包含多段。路宽和步行小径不完整，园林范围也不代表树木位置。燕园需要再核对水面、小径和亭子。只有少量对象有楼层数据，缺值不代表一层。

## 重新生成

使用 Python 3.10+ 和 Shapely 2.1。运行 `python3 gis/extract.py` 会从 OSM 官方接口取最新数据并更新 GeoJSON，也可追加本地 OSM map.json 的路径。随后运行 `node gis/preview.mjs` 更新预览。最新数据可能与本次快照不同。

## 3D 游戏重建

运行 `node gis/build.mjs` 从 handan.geojson 和 context.geojson 生成 campus-data.js。以双塔中心附近为原点，按校园纬度将经纬度投影至局部米制平面，再将场景对齐双塔轴线。游戏内大小地图逆旋转至上北下南。运行 `node pack.mjs` 更新单文件离线版，或用 `node server.mjs` 在本地开发。

context.geojson 来自同一次 OSM 下载，仅保留校区周围约 140 米内的部分街道和楼宇用于环境展示，沿用上述 ODbL 许可。可用 `python3 gis/surroundings.py 原始地图.json` 重新提取。校界由 13 个面组成，游戏使用 15 条示意连接线保证跨区移动，未模拟真实的过街方式。小路、树木、座椅、燕园水面、建筑立面与绝大多数楼高均为近似。地图只供游戏探索。

地标造型参考[复旦大学国土与文化资源研究中心](https://clcrr.fudan.edu.cn/Data/View/359)和[上海市政府英文网的光华楼照片](https://english.shanghai.gov.cn/en-Editor%27sPick-StudyinShanghai/20260213/db25cfd927074192af3f7ca5efb3ba1f.html)，建筑均用代码绘制，未将校方地图、照片或第三方校园模型嵌入游戏。

## 地面视角与造型参考

本次地面视角参考 [Harvard Simulator](https://dev1niscool.github.io/harvard-simulator/) 的漫游体验，建筑细节参考 [FudanCampus](https://github.com/bennix/FudanCampus) 展示的校园画面。程序自行生成砖、窗、路面、树皮、枝叶和天空等材质。没有嵌入这两个项目的代码、原图或模型。

- 复旦正门以 [OSM 节点 3067824433](https://www.openstreetmap.org/node/3067824433) 为中心，门柱、门楣、花格、牌匾、广场的尺寸和造型是目测近似。门楣「復旦大學」取自[复旦大学标识下载](https://www.fudan.edu.cn/fdbsxz/list.htm)中《校徽及中文校名全称横向组合规范》的中文校名矢量轮廓，按下表的正门照片估计四字大小、位置、漆色与凸起厚度。题字沿革见[复旦新闻网](https://news.fudan.edu.cn/2023/1227/c47a138808/page.htm)。仅用于场景中的校门还原。
- 第四教学楼使用 [OSM 轮廓 244262924](https://www.openstreetmap.org/way/244262924)。快照与[复旦公布的修缮后外观](https://news.fudan.edu.cn/2025/0906/c31a146567/page.htm)均支持五层，本版修正了此前六层及整面外廊的误判。
- 游览起点、光照、草坪围栏、灯具、停车位置、标牌与可行走区域按游戏体验布置。正门与老校门是不同的地标。建筑主要制作了外观，未还原室内。
- 默认第一人称，F 切换人称，V 切换俯瞰，M 打开校园地图，B 上下自行车。骑车及保存角色装扮后会显示第三人称。

## 建筑实景校对

本次采用实景图对照开间、墙面分区和屋顶轮廓。原始 OSM 轮廓及坐标未改写。地面尺度来自平面投影，立面高度、进深、踏步数量和门窗尺寸由照片比例推算。可在游戏内按 M 选择下表中的位置。

| 位置 | 对照实景 | 模型处理 |
| --- | --- | --- |
| 复旦正门 | [复旦新闻网正门照片](https://news.fudan.edu.cn/_upload/article/images/57/7c/d76b89704a46b4d4558cf78cfa21/50af4003-f223-49c2-9b61-ad134104e240_d.jpg) | 校正中孔和两侧通道的宽度比例，门柱、白色花格、翼墙铭牌分开绘制。铭牌小字为示意。 |
| 老校门 | [复旦新闻网正面照片](https://news.fudan.edu.cn/_upload/article/images/51/dc/c6a952fc4601bf7617a02631feaf/587c1f05-b04a-4a73-8eb8-b21fe489f597_d.jpg) | 木格栅、侧墙、挑檐与台阶。中央两扇门为方便游戏通行保持开启。 |
| 相辉堂 | [复旦计算系统生物学中心](https://iics.fudan.edu.cn/_upload/tpl/12/26/4646/template4646/static/img/fdjj.png)和[修缮报道侧视照片](https://www.whb.cn/u/cms/www/201804/04123855knme.jpg) | 校正坡屋顶、红色窗棂、中心二层门和双梯方向。楼梯仅作建筑外观，未开放上楼。 |
| 子彬院 | [正面](https://images.shobserver.com/news/690_390/2023/5/16/188183430c0d418cae599f0f021dfc7e.jpg)与[草坪视角](https://img.peapix.com/11972191612609486735_UHD.jpg?attachment=&modal=) | 三角山墙、柱廊、栏杆、内侧两扇坡顶窗及外侧两扇弧形老虎窗。 |
| 光华楼 | [上海市政府英文网](https://english.shanghai.gov.cn/cmsres/23/2300a9cef85446409f6de41c70446a9b/5326c349e6007aa49063399063f9a28b.jpeg) | 双塔顶部、成对立柱、中央玻璃幕墙、翼楼采光顶和门廊大台阶。 |
| 立人生物楼 | [生命科学学院实景](https://life.fudan.edu.cn/_upload/article/images/22/29/aa3779464ecbac4f8a3dd8f4e394/8f39c29b-0f22-4f01-a99e-79dab1b5b6ce.jpg) | 按南侧内院定位入口，调整红砖、窗间墙、雨棚与墙面设备。 |

外观代码见 `landmarks.js` 和 `architecture.js`。前者的 `detailedEdges` 标记本地快照中需要单独建模的墙段，按原始轮廓的相邻节点从 1 开始计数。重新导入地图后若 OSM 改变了节点顺序，需要复核这些墙段。入口台阶的网格与行走高度共用 `registerSteps` 的参数。
