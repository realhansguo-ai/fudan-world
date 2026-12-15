# 邯郸校区实景校对

[游戏截图](views/handan-revised.jpg) · [文体地图](views/handan-map.jpg) · [逐项记录](world-buildings.csv)

本次修改在全校版生效。地图用 **M** 打开。教学楼页可去五教、六教，街景页可去三教全家，东区页可去杨咏曼楼，文体页可去经世书局、文科楼、美国研究中心、南区泳池和菜地。连廊等地点可直接从建筑下拉菜单选择。

## 建筑、入口和外廊

| 地点 | 对照资料 | 模型处理及待核事项 |
| --- | --- | --- |
| 文科楼 | [校园介绍第 17 页](https://www.slideserve.com/cain-villarreal/5931167)记载十三层。[复旦研招网](https://gsao.fudan.edu.cn/2d/50/c1792a11600/page.htm)有入口照片。 | 由原先的五层改为三层裙房加十层上部，入口用方柱、玻璃门和浅色浮雕带。十三层来自二手资料，屋面机房、上层退距及总高待复核。 |
| 第五、第六教学楼 | [校方教室一览表第 274 页](https://fao.fudan.edu.cn/_upload/article/files/e1/06/a1dea84c42df91e10fbbe62265d5/303bc623-c1b6-4562-a8d8-3965842964b0.pdf#page=274)可见 5417、6510。[五教外廊](https://jijian.fudan.edu.cn/d3/9c/c6527a643996/page.htm)和[两楼院落俯拍](https://news.fudan.edu.cn/_upload/article/images/fd/17/5c753536421aabbb812df0f0ab13/7cf7f99d-dbda-4b9a-91b0-8bea40ae018f.jpeg)用于校对外廊和高度差。 | 五教四层、六教五层。同步修改窗列、外梯、栏板和屋顶设备。院内加入绿地和步道。 |
| 文科楼与五教连廊 | 现场反馈及 OSM 轮廓 14884525 的两处共墙 | 设连续的高架廊板、楼梯间和支柱，底部可穿行。层间对应、净宽、楼梯间布局为估算，未模拟上楼通行。 |
| 美国研究中心 | [中心正面照片](https://cas.fudan.edu.cn/English/Introduction/Facilities.htm)和[复旦基建处一期资料](https://jijian.fudan.edu.cn/d6/37/c6552a54839/page.htm) | 将原六层大体块改成四层红砖翼楼、低门厅与弧形玻璃厅。线性缩至原轮廓的 78% 是为修正体量所作的估计。两个网站给出的建筑面积范围不同，不能据此反推精确边界。 |
| 三教全家 | [中庭位置](https://www.sohu.com/a/1069298341_121106832)及现场补充 | 店移至中庭西侧，门朝东。门廊宽度、侧窗、货架和具体退距为推定。 |
| 经世书局 | [沿街照片与咖啡窗](https://news.fudan.edu.cn/2020/0618/c64a105557/page.htm)和[木结构、挑高、露台介绍](https://newsroom.fudan.edu.cn/_s3/2020/0618/c239a105559/page.psp) | 文科图书馆南面，临国年路。补两层木饰面、落地窗、咖啡窗、书架、外摆和小片绿地。游戏编号 −286 源于门牌，手绘轮廓不写回 OSM。 |
| 南区露天泳池 | [场馆服务指南](https://www.xyfw.fudan.edu.cn/_upload/article/files/ab/21/97c7b8294bda91cab67ffd7dfd9e/fe7da0a7-00dc-4445-b8e8-b47e40fe27f1.pdf#page=9)与现场楼层反馈 | 顶层保留 25 × 50 米池面、看台和泳道，二层设置浴室高窗，底层设置乒乓球房和学生超市沿街面。店铺朝向及楼层高度仍为估算。 |
| 南区食堂及学活 | [《复旦经济人》南区舞厅旧址照片第 137 页](https://econ.fudan.edu.cn/wj/20170608142305138.pdf#page=72)与[南区学活现场](https://newsroom.fudan.edu.cn/_s3/2025/0522/c1247a145466/page.psp) | 食堂用砖墙、白框门廊、退后的蓝灰玻璃上部。旧照无法确认当前背立面。学活细化门牌、雨棚支架和入口台阶。 |
| 北区食堂及宿舍 | [北区食堂项目航拍](https://fuedf.fudan.edu.cn/5d/22/c29770a351522/page.htm)、[学生公寓照片](https://iso.fudan.edu.cn/_upload/article/images/e3/16/28bc73e34f5eadb08970d8d0d19b/5bb66c58-f711-4069-a326-03111b562c54.jpg)、[北区组照](https://xxgk.fudan.edu.cn/_upload/article/images/68/4e/2e7408cf40ad84dc3c171e2a6b8d/269a0fab-09f0-4b57-86e6-9145b442ca1f.jpg) | 食堂按长边做分级灰色屋盖、竖肋和玻璃。宿舍保留原组团规则，照片无法逐户绑定，详见[宿舍记录](precincts.md)。 |
| 东区 | [杨咏曼楼揭幕照片](https://fuedf.fudan.edu.cn/79/01/c31621a424193/page.htm)、[18 号楼修缮](https://jijian.fudan.edu.cn/d3/a3/c6527a644003/page.htm)、[18、19 号改造记录](https://news.fudan.edu.cn/2022/1101/c2454a133018/page.htm) | 艺术教育馆改为两层，按照片做金属板、错落方窗、竖排楼名和折线雨棚。13 至 16、19 号按各楼墙段设置门位、梯间和窗列，缺少每栋正面照片，仍有同组推定。 |

## 地面与校界

东区宿舍内的车行宽路改成窄步道，边界设置砖墙和出入口，外围市政路保留。菜地按邯郸路足球场的场地轮廓围合，取消误加的跑道，西侧及南侧保留通路。按底图入口和游戏跨区通路布置 24 处岗亭。围墙开口、岗亭、绿地和路宽按场景估算，未核实实际数量与位置。

本次校对着重室外视角。商店内部、浴室、泳池和连廊上层未做室内漫游。公开照片用于辨认形态，未打包进游戏。
