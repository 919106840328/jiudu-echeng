# 拳过九渡 · 鄂城篇

**街坊版 0.7.0**　｜　离线单人　｜　原生网页横向动作 RPG

**二、三阶段独立试映 [《街头百味》](art-study/lookdev-city/README.md)**　从过早街出发，送面、吃饭、买书、练招、走九街和打夜擂都在同一趟行程里。在仓库根目录运行 `node art-study/lookdev-city/serve.cjs` 后打开[本机试玩](http://127.0.0.1:8789/art-study/lookdev-city/play.html)。WASD 走动，同一方向连按两次并按住第二下急跑。街心 W 往上，S 往下，街边 A 向左，D 向右。按反向键原路返回。E 交互，M 查看画册。按 M → 设置可手动记下行程。正式冒险仍从 `index.html` 进入。详见[开发交接](docs/CITY_HANDOFF.md)。

美术与界面开发请先看[美术圣经](docs/ART_BIBLE.md)。第一阶段的 [NPC 对话与街道交互《一碗带走》](art-study/lookdev-npc/README.md)在独立试映中可玩。只用 `WASD` 移动，`E` 交互，`M` 查路线。用 `node art-study/lookdev-npc/test.cjs` 生成试玩页，再打开 `art-study/lookdev-npc/play.html`。详见[交接单](docs/NPC_HANDOFF.md)。

下山第一天，沈砚拦错了人。沿着过早街往深处走，找一张被风吹走的单子。吃一碗面会长体魄，学会拌面后，往后的每碗都能多添一点。

An offline, single-player side-scrolling action RPG in the browser. Street brawls, shops, and neighborhood stories in a stylized river city.

![户部巷夜景中，沈砚使出九渡归鹤](docs/images/preview.png)

## 这是什么游戏

《拳过九渡》把清版过关的拳脚，放进一座可以走进去的街。玩法接近《热血物语》的逛街、进店、学招和养成，再叠上连续打击、追空和必杀。舞台借用武汉的日常与地标，地图按动作游戏重新排布。

主角沈砚是二十四岁的招贴画工。开场他踩住余小满的鞋带，九张工钱凭据被风吹散。你可以清街，也可以先去面馆、漫画屋和照相馆。街口随时可走，进店、换街和办事都可以先做。

当前公开版本是 **鄂城篇 0.7.0**。重庆、巴黎、纽约仍是后续提案，正式跨城剧情尚未接入。

## 直接玩

克隆或下载本仓库后，保持目录完整，双击 `index.html`。请让这个入口和同目录的 `art/` 待在一起，页面会从那里读取 PNG。

- 推荐近期桌面版 Edge 或 Chrome
- 无需安装、账号、联网、在线字体或游戏引擎
- 手机可玩，横屏更合适

`guide.html` 是离线行脚册，可查路线、四十招、演示、等级、首尝和两种钱的余额。行脚册只供查阅，与当前存档分开。

若之后发布 GitHub Release，单文件试玩页会作为附件提供。源码仓库本身以完整目录为准。

### 战斗 HUD 第三版《铁杆与鹤羽》（独立试映）

在仓库根目录运行 `node art-study/lookdev-hud-03/pack.cjs --offline`，双击生成的 `dist/echeng-hud-03.html`。按 `1`、`2`、`3` 切换三场街斗，按 `M` 可选择单练教头或鹤影。试映不读写冒险存档。详见[招式、操作与测试](art-study/lookdev-hud-03/README.md)。

### 第一趟过早街

1. `Enter` 进城，`J` 翻对白。想直接试手，`Esc` 跳过当前段。往右找同一排的纸面人，按住 `L` 再按 `J` 使出回环拳。炉火升龙开局就会，先到武学里换上。
2. 按 `B`，吃背包里的热干面、面窝、冰豆浆。把三个自由点给拳力或轻功。自由点可随时免费洗掉。
3. 看招牌，走到左边周记面铺门前并持续向上。靠近周姨按 `E` 看菜单，接竹筷试拌面。
4. 回街右边翻页漫画屋。点书脊「翻看」先看动作，确认学习才花钱。
5. 进中间晒衣巷，右端木人桩练六连：`J`、`J`、`K`，命中挑空后空格跟跳，空中再 `J`、`J`、`K`。
6. 不喜欢街斗也可以继续走。`G` 查行脚图，`N` 看凭据和委托。去江汉关见小满，有空再去黄鹤楼。

### 常用操作

| 键 | 用途 |
|---|---|
| `WASD` 或方向键 | 横移、走向背景招牌进门、沿路口换街、在有地面字的地方向下走 |
| `E` | 近身交谈、查看物件和接单 |
| `J`、`K`、空格 | 拳、腿、跳。按住拳或腿可以重复出招 |
| `L` | 按住气。再按 `J` 或 `K` 出气招。空中只按 `L`。按住不出拳腿则用当前按住气招 |
| 按住气 | 开局听劲防反。闪身、气功弹等学会后换上 |
| 擒首摔 | 开局常驻《解围手》，无需购买或装备。地面轻按 L 抓头，移动拖行，按 J 最多三下，K 摔出，空格松手。 |
| 嵌墙 | 靠近左右墙按住 A 或 D 加 K，靠后景按住 W 加 K。走近仍嵌住的对手按 J 补击，也能用气功波破墙。 |
| 地面气键 | 按住 200 毫秒进入装备的气招。L 加 J 或 K 用装备的必杀。学过闪身后，L 加空格可闪避。 |
| `B`、`M`、`N` | 行囊与属性、武学、鄂城志 |
| `P`、`G`、`Esc` | 电话、行脚图、暂停与存档 |
| 菜单或对话 | 方向键移动，`J` 确定，`K` 返回。也可点击 |
| 手机 | 左手摇杆，右手四键。先按住气再点拳或腿。点招牌和人物可自动走近 |

存档写在当前浏览器的本地存储里。换文件、换浏览器或换电脑前，从暂停菜单导出 JSON。标题页或暂停菜单可以先预览再导入。避免同时开两个游戏窗口。

## 当前可玩范围

| 类别 | 内容 |
|---|---|
| 地图 | 9 处外景、4 处内景、7 条会补敌的街道 |
| 战斗 | 拳腿分键、一条气、6 个可换栏位共 40 招、追空、借风反击、木人桩 |
| 养成 | 等级上限 12、六维、首尝、漫画、录像、三路修行、14 件饰品 |
| 城市 | 拌面、拼底片、琴台、踏墨、三条送面、街上车流 |
| 叙事 | 鄂城两回主线、街坊支线、夜擂、戏台复演、月湖回声 |
| 终章 | 独立试映，可重选，不改冒险存档 |

![《鄂城侠报》户部巷刊，封面武学为九渡归鹤](docs/images/poster.png)

## 从源码继续

需要 [Node.js](https://nodejs.org/) 18 或更高版本。在本目录运行：

```sh
node tests/run.cjs
node build.cjs
node tools/atlas.cjs
```

构建和逻辑测试不需要安装第三方包。改动数值、对白、动画、场景或初始状态后，先重导数据，再测试：

```sh
node tools/catalog.cjs
node tests/run.cjs --details
node build.cjs
node tools/atlas.cjs
```

也可以用 npm 脚本：

```sh
npm test
npm run build
npm run guide
npm run dev
```

- `node build.cjs --quick` 只更新开发用的 `index.html`
- `node build.cjs` 生成 `dist/echeng-v07.html` 单文件
- `node build.cjs --png` 生成原图单文件 `dist/echeng-v07-original.html`
- `node tools/atlas.cjs` 生成 `guide.html` 与 `dist/echeng-v07-atlas.html`

请改 `src/`、`guide/`、`data/finale.json` 和文稿。`index.html`、`guide.html`、`dist/` 由脚本生成。模块加载顺序在 `modules.cjs`。玩法数值以源码为准，`data/` 里的 CSV、catalog 和对白快照是导出件。

浏览器检查是可选的，需要 Playwright 和 Chromium 系浏览器，见 [docs/HANDOFF.md](docs/HANDOFF.md)。

## 目录

```text
.
├── index.html          开发试玩入口，依赖 art/
├── guide.html          离线行脚册
├── src/                游戏源码
├── art/                36 张 PNG 原图
├── pack/               同尺寸 WebP 缓存
├── data/               终章台词、动作演示与导出表
├── guide/              行脚册前端
├── tests/              逻辑与可选浏览器测试
├── tools/              数据导出、构建辅助
├── docs/               设计、剧情、交接与验收
├── build.cjs           打包
└── modules.cjs         脚本拼装顺序
```

## 文档

| 文件 | 给谁看 |
|---|---|
| [docs/GVD.md](docs/GVD.md) | 愿景、交付边界、下一轮计划 |
| [docs/GDD.md](docs/GDD.md) | 系统、数值、地图与验收契约 |
| [docs/Story.md](docs/Story.md) | 主线、支线与结局草案，含剧透 |
| [docs/HANDOFF.md](docs/HANDOFF.md) | 工程接手、存档与测试命令 |
| [docs/QA.md](docs/QA.md) | 本版实际测过的范围 |
| [docs/TESTPLAN.md](docs/TESTPLAN.md) | 下一轮盲玩与设备检查 |
| [CHANGELOG.md](CHANGELOG.md) | 0.7 街坊版更新 |
| [docs/ART_BIBLE.md](docs/ART_BIBLE.md) | 角色母图、街巷、色样、字体、画册、对白与战斗 HUD |
| [docs/CITY_HANDOFF.md](docs/CITY_HANDOFF.md) | 走街、商店、学招与战后回访的独立试映，含重建与验收 |
| [docs/NPC_HANDOFF.md](docs/NPC_HANDOFF.md) | Grok Build 接手入口与 NPC 试映范围 |
| [art-notes.md](art-notes.md) | 素材来源、图集规格、动作锚点与缓存 |
| [AGENTS.md](AGENTS.md) | 给开发助手的项目约定 |

## 使用提醒

本作为创作中的单机原型。交通、面具和城市距离服务于战斗与叙事。游戏含主观幻象、心理困扰与两种结局，过程可以随时暂停，也可在暂停菜单调低声音和震屏。

角色、街景、招式和剧情均为原创。设计上参考了清版动作与街头养成的常见结构。

## 许可

本仓库暂未附加开源许可证。在作者另行声明之前，代码、美术、文本与音频均保留所有权利。
