# Fudan World · 复旦世界

[**Play in your browser · 在线漫游**](https://realhansguo-ai.github.io/fudan-world/) · [Download the offline game · 离线版](https://github.com/realhansguo-ai/fudan-world/raw/refs/heads/main/Fudan%20World.html) · [Campus gallery · 校园截图](gis/views/handan-revised.jpg)

Explore Fudan University’s Handan campus in Shanghai, China. Start on the lawn below Guanghua Tower, ride a bike past the lecture halls, or fly south to find the open-air pool on a rooftop. Look for the coffee window at Jingshi Bookstore on Guonian Road.

在光华楼前的草坪出发，沿光华大道骑行，去三教中庭找全家，或在夕阳下飞越正大体育馆。打开地图可以前往本部、东区、南区、北区及邯郸路南侧的 364 个地点。

[![Flying above Zhengda Gymnasium at sunset · 夕照中的正大体育馆](gis/views/handan-flight.jpg)](https://realhansguo-ai.github.io/fudan-world/)

## Quick start · 玩法

Open the game in a WebGL 2 browser and select **开始漫游 Play**. The menus and place names are in Chinese. Press **M** to pick a destination from the map or click the location in the upper left. On touchscreens, use the left stick to move and drag to look around.

| Action · 操作 | Controls · 键鼠 |
| --- | --- |
| Move and look · 移动和转向 | WASD / arrow keys. Click the view to lock the mouse, then move it to look (Esc unlocks) |
| Run and jump · 奔跑和跳跃 | Shift, Space |
| Ride a bike or an e-bike · 骑单车、电动车 | B, N (Shift for full speed on the e-bike) |
| Fly or land · 飞行或降落 | G |
| Climb, descend, boost · 上升、下降、加速 | Space, C, Shift. Hold W and look down to dive or up to climb; descending onto a roof or open ground lands |
| Swing from a building or tree · 摆荡 | Hold the left mouse button (or Q) for a left-hand web, the right button (or E) for a right-hand web, both for two webs. Releasing one drops that web; releasing both flings you into a glide |
| Change camera or see the campus from above · 切换视角、俯瞰 | F, V |
| Map, lighting and weather · 地图、光照和天气 | M, L (morning, day, sunset, burning clouds, night), Y (rain, snow) |
| Settings: resolution, quality, view distance, NPCs, controls, sound · 设置 | O or the gear button |

按 L 可依次切换晨光、日光、夕照、火烧云和夜晚。傍晚的火烧云把整片云层染成金红色。夜晚教学楼亮起灯窗，路灯照亮路面。按 Y 下雨，路面变湿并积起水洼，开启声音后能听到雨声。再按 Y 下雪，屋顶、草坪和树冠上的积雪会随时间慢慢变厚，雪停后逐渐融化。从默认正门起点点一次左箭头可直接前往三教屋顶，点两次可从光华楼屋顶出发。漫游中飞到楼顶上方按 G 或按住 C 降落，按空格跃过矮墙，按 F 查看第三人称。离开屋面后会按重力下落。屋面设备和校园内的行人、骑车学生、接驳车路线均为模拟。

## Run locally · 本地运行

Download `Fudan World.html` and open it directly, or run the source with Node.js 22+.

```sh
node server.mjs
```

Visit [localhost:5190](http://127.0.0.1:5190/). Three.js is included. No package installation or API key is needed. Run `node pack.mjs` after editing the source to refresh the single-file build.

## 近景建筑 · Detailed buildings

网页版和本地服务器版会就近加载 61 个建筑与地标精模，包含光华楼、两座校门、相辉堂、子彬院和三教。在设置（O）→ 世界 → 近景建筑中可切换「精模」与「原版」。中、高画质默认开启，低画质关闭。单文件离线版保留原版建筑，不联网下载模型。

The [model notes](models/README.md) cover attribution, placement, compression and regeneration. Ground movement still uses the game’s approximate footprint polygons. Loaded buildings supply their own roof heights for landing and swinging.

## Map and accuracy · 地图与精度

The world uses a local coordinate system in metres. Its 369 building outlines include 368 from the campus dataset and one hand-drawn bookstore. Six parts of Guanghua Tower share one destination. This independent recreation focuses on outdoor exploration. Building heights, façades, landscaping and some paths are approximate. It is not an official campus map or a navigation service.

[建模与校对记录](gis/site-corrections.md) · [建筑索引](gis/world-buildings.csv) · [南北区宿舍](gis/precincts.md) · [数据来源](gis/README.md)

```sh
node gis/check-models.mjs
node gis/check-world.mjs
node gis/check-roofs.mjs
node gis/check-precincts.mjs
node gis/check-buildings.mjs
node gis/check-avenues.mjs
node gis/check-relief.mjs
```

## Credits · 鸣谢

- Adapted 3D models © 2026 [ctf714 and Fudan Handan 3D Contributors](https://github.com/ctf714/fudan-handan-3d), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The statue includes a scan by 1821427398 on Sketchfab. Changes include geometry compression, texture resizing, placement, scale and opening the old gate. [Asset credits](models/LICENSE-MODELS) · [Draco decoder license](vendor/draco.LICENSE).
- Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The [campus data](gis/handan.geojson), [surroundings](gis/context.geojson) and derived map database are distributed under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
- Rendering uses [Three.js](https://threejs.org/) and RoundedBoxGeometry under the [MIT license](vendor/three.LICENSE).
- Inspired by [Stanford Simulator](https://stanfordsimulator.com/world/), [Harvard Simulator](https://dev1niscool.github.io/harvard-simulator/) and [FudanCampus](https://github.com/bennix/FudanCampus). The [reference notes](gis/handan-world.md) link to photos and project records.

An independent project by [realhansguo-ai](https://github.com/realhansguo-ai). Not affiliated with Fudan University or Stanford University.

## 复旦访客簿

在线版首页显示估算的累计游玩人数，包含早期估算的 226 人和此后新增的去重访客。点击人数可前往正门，靠近后点击「正门签到」或按 R，确认签到即可保存带编号的纪念卡。正门金色地标仍按原规则在本地收集，两种进度相互独立。

面向复旦正门，左边的红板可以签到（R），右边的绿板可以查看作者公告和贴匿名便签（T）。在正门也可直接点牌子。便签公开显示正文和日期，最多 80 字，每个浏览器每分钟一张、每天三张。请勿留下姓名、电话或其他联系方式。

活跃操作累计满 15 秒后按浏览器去重，后台标签页、弹窗和长时间静止不计时。可在访客簿中关闭自动统计。主动签到单独计算，沿用同一个随机浏览器编号。更换浏览器或清除站点数据可能重复计数。离线版不向访客服务发请求。

[统计服务与测试](visitors/README.md)
