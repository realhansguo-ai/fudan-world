# 复旦访客服务

生产游戏限于 GitHub Pages 的 /fudan-world/ 目录。前端在 guestbook.js，后端为独立 Worker，D1 表结构见 schema.sql 和 board.sql。访客服务不可用时，校园漫游和本地地标不受影响。

- GET /api/total 返回累计实测游玩人数。首页与后台通过 visitor-count.js 计算估算值。2026 年 12 月 16 日的初始估算为 226 人，已含当时实测的 1 人，此后仅累加新增的去重访客。估算不写入数据库，不影响每日统计和签到编号。
- POST /api/play 和 /api/stamp 接收 JSON 格式的随机 UUID 字符串。数据库保存 SHA-256 摘要和北京时间日期，不保存原始编号、IP、坐标或轨迹。限流使用请求 IP。客户端活跃时长和位置判断不能防止伪造请求，数据仅用于估计。
- players 表保留首次游玩日期，触发器更新 totals。daily 按日期和浏览器去重。stamps 使用独立的整数主键生成纪念卡编号。请勿清表或复用编号。
- 管理员访问 Worker 的 /admin，凭 ADMIN_KEY 查看汇总。密钥仅通过 Wrangler secret 设置，不得提交到仓库或放入前端。轮换时从 visitors 目录运行 wrangler secret put ADMIN_KEY 并更新本地保存的密钥。
- 在项目根目录用 Node 24 运行 node --test visitors/test.mjs。测试使用内存 SQLite，不访问线上服务。运行 node pack.mjs 重新生成单文件版。
- 部署更新可在 visitors 目录运行 wrangler deploy。新建环境时先修改 wrangler.toml 中的数据库绑定和来源，使用 wrangler d1 execute <数据库名> --remote --file schema.sql 初始化空库，并配置独立密钥。


## 校门告示板

部署前在 visitors 目录运行 `wrangler d1 execute fudan-world-visitors --remote --file board.sql` 创建独立的公告和便签表。该操作可重复执行。

- 游戏打开告示板时读取 GET /api/board，每页 12 张。POST /api/notes 提交纯文本和纸张颜色。便签使用独立的随机浏览器编号，库内仅存带前缀的摘要用于限频，不公开编号。留言不增加签到或游玩人数。
- 留言立即公开。单个浏览器每分钟一张、北京时间每天三张，当天同文重复提交只保留一张。更换浏览器或清理网站数据可绕过浏览器限额。服务端另有限流和常见联系方式检查。
- 通过原有 /admin 登录，在「正门告示板」发布或更新一条置顶公告（最多 2000 字，支持加粗、列表、分隔线及邮箱链接）。撤下公告或移除便签会清除正文，已移除的便签保留当日限额记录。
- 「版本更新」和作者公告单独保存。管理员可选择日期，发布、编辑和撤下开发记录或上线记录。告示板按日期倒序展示，同日后发布的排在前面，默认展示最近三条。首次部署此功能时重新执行 board.sql 创建 release_log 表。
