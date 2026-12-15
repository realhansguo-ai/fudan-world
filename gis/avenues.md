# 邯郸校区本部街景对照

进入游戏后按 **M → 街景**。手机可点左上角地点名，再选街景。下表中的游戏截图来自离线版，实景图保留原站链接。现场报道年份不同，植物、停车和商业设施会有变化。

## 道路与建筑的比例

沿用 [OpenStreetMap](https://www.openstreetmap.org/way/52509361) 路网和建筑轮廓，场景每单位为 1 米。校方[校园导览](https://news.fudan.edu.cn/2025/0811/c5a146416/page.htm)给出的光华大道长度约 600 米。当前地图快照中这条有名道路的折线长 523.076 米，旋转投影后为 523.083 米。两者所指的具体端点可能不同，未拉伸路网。投影误差不能用来判断地图本身的测绘精度。

**未找到路宽实测值或道路纵断面图。** 根据照片里的树池、单车、标线和建筑间距估计以下尺寸。人行道为单边铺装总宽，包含树池和停车带，实际可走宽度更小。坡度是沿游戏中心线每隔约 0.5 米采样得到的局部最大绝对值，包含路口过渡。

| 路段 | 车行道（米） | 单侧人行道（米） | 模型纵坡峰值 | 游戏视角 |
|---|---:|---:|---:|---|
| 光华大道 | 7.50 | 3.35 | 0.63% | [向西看](views/fw-streets0.jpg) |
| 正门至分流处的日月路 | 9.40 | 2.32 | 1.71% | [向北看](views/fw-streets1.jpg) |
| 日月东、西路南端弧段 | 5.40 | 1.97 | 1.65%、1.67% | [正门前方的分流处](views/fw-streets1.jpg) |
| 日月东路直段 | 6.60 | 2.94 | 1.06% | [二教旁](views/fw-streets2.jpg) |
| 日月西路直段 | 6.60 | 2.94 | 0.73% | [草坪西侧](views/fw-streets3.jpg) |
| 望道路两段 | 6.55 | 2.56、2.48 | 仅重做与日月路交会一带高程 | [望道园](views/fw-streets8.jpg) |

模型在普通路段采用约 1.3% 排水横坡，直段人行道抬升约 9 厘米，在路口渐变。光华大道三条支路与二三教小径在路缘以外用一段缓坡衔接。地面三角网、移动高度和铺装共用同一套高度采样。

建筑外轮廓顶点到道路中心线的最短距离，减去半幅车道和一侧人行道宽度，即为表中最后一列。均为模型近似值，单位米，未将台阶、雨篷或路口展宽计入。

| 建筑与道路 | 到中心线 | 到路缘 | 到人行道外沿 |
|---|---:|---:|---:|
| 三教 · 光华大道 | 12.01 | 8.26 | 4.91 |
| 三教 · 日月东路 | 10.50 | 7.20 | 4.26 |
| 二教 · 日月东路 | 10.29 | 6.99 | 4.05 |
| 立人生物楼 · 日月东路 | 8.32 | 5.02 | 2.08 |
| 化学楼 · 日月西路 | 12.73 | 9.43 | 6.49 |
| 理科图书馆 · 日月西路 | 11.93 | 8.63 | 5.69 |
| 本部 6、7、8 号楼 · 光华大道 | 16.00–16.19 | 12.25–12.44 | 8.90–9.09 |

## 照片与点位

| 项目 | 资料与采纳细节 | 游戏对照 |
|---|---|---|
| 光华大道 | [复旦管院校园导览](https://m.thepaper.cn/newsDetail_forward_9042307)的[林荫道照片](https://imagepphcloud.thepaper.cn/pph/image/87/1/261.jpg)，参照树冠合拢程度、白色树干下段、黄色路缘、白色虚线和树间单车。树距、停车数量与过街线位置按场景估计。 | [光华大道](views/fw-streets0.jpg) |
| 日月路和草坪 | [正门内侧照片](https://imagepphcloud.thepaper.cn/pph/image/87/1/250.jpg)用于校核视线、草坪绿篱和红色花带。[OSM 主席像点位](https://www.openstreetmap.org/node/10873702231)和[校友会造像资料](https://alumni.fudan.edu.cn/_upload/article/files/8b/e7/b58b19bf46c1b70fe3dcd00e5292/8b34ad27-6400-4e96-8afd-d2e4e464d85c.pdf#page=13)用于定位并确定雕像 7.10 米、基座 5.16 米。人物、花坛和国旗坪细部采用简化造型。 | [正门向北](views/fw-streets1.jpg) · [基座和雕像](views/fw-streets7.jpg) |
| 望道路 | [复旦新闻网](https://news.fudan.edu.cn/2022/1029/c5a132984/page.htm)的[蓝白路牌](https://news.fudan.edu.cn/_upload/article/images/3f/db/dc3f49e546fa882036e4ef8c3539/995e9f83-2aff-4b7a-929b-d91992c1117e.jpg)、[沿路铺装](https://news.fudan.edu.cn/_upload/article/images/3f/db/dc3f49e546fa882036e4ef8c3539/468b34a3-f685-4ed3-bc9c-ad2303a57552.jpg)及[陈望道胸像](https://news.fudan.edu.cn/_upload/article/images/3f/db/dc3f49e546fa882036e4ef8c3539/7fe44607-fd5f-4468-97cc-f61591e0f113.png)。参照路牌层次、路面分界、铜像与红色基座，园内位置和尺寸为估计。 | [望道园](views/fw-streets8.jpg) |
| 校训墙 | [秋景报道](https://news.fudan.edu.cn/2024/1007/c251a142424/page.htm)的[树与墙](https://news.fudan.edu.cn/_upload/article/images/ad/90/af837d684c1e82eb388aac5e72a4/6747049a-4134-4b1d-944b-824eecab82af.jpg)和[近景](https://imagepphcloud.thepaper.cn/pph/image/87/1/265.jpg)用于重建横向石墙、金色文字与周围花木。 | [校训墙](views/fw-streets9.jpg) |
| 硕果 | [OSM 点位](https://www.openstreetmap.org/node/14079946564)、[复旦校报](https://news.fudan.edu.cn/_upload/article/files/1c/a0/2f7834ed465f97b057a31edb7420/86232550-dba4-4c8a-b2d9-e554af808b7f.pdf#page=4)与[校友会绿化史](https://alumni.fudan.edu.cn/_upload/article/files/49/81/fc6c59fa46f080c5d81738343479/d693eab3-586b-4ab9-904b-d429d1c04d03.pdf#page=53)。还原二三教间的球体与花丛，球面纹理、颜色和基座为示意。 | [硕果](views/fw-streets6.jpg) |
| 本部学生超市 | [学校信息公开网](https://xxgk.fudan.edu.cn/44/07/c5195a82951/page.htm)记载本超位于学生活动中心。沿[建筑轮廓](https://www.openstreetmap.org/way/301674311)分段建模，参考[超市内景](https://www.sohu.com/a/423915066_197613)安排橱窗后货架。层高、北侧入口和红色招牌为估计。 | [本超](views/fw-streets4.jpg) |
| 三教全家 | [新生攻略](https://www.sohu.com/a/1069298341_121106832)和[OSM 便利店点位](https://www.openstreetmap.org/node/14079946563)用于确认中庭位置。按现场反馈将店铺移至中庭西侧，入口朝东，开间及退距推定。两家商店目前均为外景。 | [三教全家](views/handan-revised.jpg) |

道路参数和点位见 `avenues.js`，高程采样见 `relief.js`，铺装见 `streetscape.js`，建筑与雕塑见 `courts.js`，绿化与设施见 `scene.js` 和 `landscape.js`。执行 `node gis/check-avenues.mjs` 检查纵坡、支路衔接、沿街退距与步行采样，执行 `node gis/check-relief.mjs` 核对投影长度。
