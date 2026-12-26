# 街头百味 · 二、三阶段开发交接

试映目录为 [art-study/lookdev-city](../art-study/lookdev-city/README.md)，以 `lookdev-grab` 的 `e657328` 第一阶段为基线。这一轮把第二阶段落实为商店与角色养成，第三阶段落实为街区探索、敌人刷新和打完后的变化。两项都在独立试映内可玩。入口直接到过早街，不经过开场剧情。

## 重建

在解压出的项目根目录执行。Node.js 即可，常规步骤无需装包或访问外网。

```sh
node art-study/lookdev-city/test.cjs
node art-study/lookdev-city/pack.cjs --offline
node art-study/lookdev-city/serve.cjs
```

- 网页入口为 [http://127.0.0.1:8789/art-study/lookdev-city/play.html](http://127.0.0.1:8789/art-study/lookdev-city/play.html)。本机服务只提供这次构建需要的 72 个文件。切换端口用 `PORT`，停服务用 Ctrl+C。
- 单文件为 `dist/echeng-city.html`。也可以直接打开生成的 `art-study/lookdev-city/play.html`，但它要和整个源码树放在一起。

执行 `node art-study/lookdev-city/guide.cjs` 可另生成图文小引 `dist/echeng-city-guide.html`。将它与 `echeng-city.html` 放在同一目录，图文页上的「进过早街」就能直接打开游戏。打开小引无需运行服务器。
- 完整包 `echeng-city-handoff.zip` 解压到新目录即可。增量包 `lookdev-city.zip` 仅覆盖到上面的干净基线。分支的 HUD、人物、开场、菜单母图和行脚册动作数据都要保留。无须旧的菜单和开场试映脚本。
- 离线发行版使用同尺寸 WebP。干净目录默认读 PNG 母图，生成的文件会更大。可选安装本机可用的 `sharp` 后运行 `node art-study/lookdev-city/compact.cjs`，再执行打包命令。加 `--original` 强制使用母图。两种方式都不依赖在线资源。

## 开发入口

| 工作 | 文件与边界 |
| --- | --- |
| 原画和交互节奏 | [美术圣经](ART_BIBLE.md)、[试映原画](../art-study/lookdev-city/ART.md)、[试映任务表与操作](../art-study/lookdev-city/README.md) |
| 构建 | [pack.cjs](../art-study/lookdev-city/pack.cjs) 从 HUD 03 和 A2.3 构建独立引擎，引入第一阶段的对话和近景。校验引擎接点、素材、存储调用和动作数。生成的 reel.js、play.html、dist 与 out 不入库 |
| 对话与输入 | [play.js](../art-study/lookdev-city/play.js) 在走街、对话、画册、确认和特写之间切换。每次按下只进入一层。只用 WASD 走位。近身提示和 E 使用相同目标。失焦清除按键，战斗中自动暂停 |
| 急跑 | play.js 过滤按键自动重复，combat.js 中的 streetRun 处理第二次按下与收步。调手感看 streetRules.sprint。pack.cjs 只在街区的移动结算处乘速度倍率，画册演示及正式战斗保持原来的速度。空手和拎面各六帧，取帧见 landscape.js |
| 第一阶段复用 | [conversations.js](../art-study/lookdev-npc/conversations.js) 保留送面、猫和录音短谈。[street.js](../art-study/lookdev-npc/street.js) 增加对其他房间、可选表情索引和行走图集的兼容。原版入口、任务和试映规则保留 |
| 交易和保存 | [ledger.js](../art-study/lookdev-city/ledger.js) 从原有招式、食单、饰品和等级表取值。试映内走 settle、charge。单独校验行程。商店费用、装备和初始资源见 [catalog.json](../art-study/lookdev-city/catalog.json) |
| 画册和镜头 | [paper.js](../art-study/lookdev-city/paper.js) 负责画册、报价、确认、预览和播放头。[illustrations.js](../art-study/lookdev-city/illustrations.js) 绘制图集、收据、学习特写和路线。[grip-clip.js](../art-study/lookdev-city/grip-clip.js) 在独立画布重演双人动作 |
| 地图和表演 | [districts.js](../art-study/lookdev-city/districts.js) 用 grid 生成往返街口，依据房间入口配对进出。地图和底栏使用相同的方向。任务线索在 localNote。日常走动、场景物件和印铺开闭见 [landscape.js](../art-study/lookdev-city/landscape.js) |
| 实战 | [combat.js](../art-study/lookdev-city/combat.js) 接回实战奖励和所选招式，管理切街、敌阵、掉落、试招还原。streetRules 只给本试映使用 |
| 样式与交互区域 | [stage.html](../art-study/lookdev-city/stage.html)、[silk.css](../art-study/lookdev-city/silk.css) 配合原 HUD 与 NPC 样式。画面保留 16∶9，界面使用容器宽度单位 |

## 街斗和回访规则

| 地点 | 开打方式 | 结束或离开 |
| --- | --- | --- |
| 过早街、司门口 | J 邀人搭手 | 清场后等 40 秒可再约，期间可正常打拳 |
| 晒衣巷 | 初到约 1.45 秒后铁杆教头带两人上场 | 初胜印铺复业，左边绿门领旧拳缠。已有时换 12 元宝。右边战帖可单练，不能重复领奖 |
| 江汉关 | 右侧船边，递送途中不自动开新战斗 | 清场后换街回来，距胜利至少 44 秒才可能再触发 |
| 黎黄陂路、户部巷 | 入街约 1.45 秒后 | 清场后重进并间隔至少 27 秒。停在原地不会无休止补人。戏台打完再找曲小灯 |
| 汉阳桥埠 | 两人开场，15 秒后至多三人，30 秒后至多四人 | 连续补人。单次在场亲手击倒三人，永久获得去左边货仓领悟棍法的资格。随时可以离开，船边和货仓允许收招后按 E |
| 黄鹤楼 | 到右侧落羽处按 E 约战，J 可跳过入场 | 首胜得鹤羽，合照可悟六路剑气。可再战。首领不可擒，随从可抓 |
| 古琴台、四处室内 | 安静区域 | 老许可以回复生命和气。琴声与汉阳桥埠的船笛共同解锁照影回身 |

街口由相邻格成对生成。每条街的上下口共用一个横坐标，A / D 从街边通过，四间室内保留各自的柜台和门。到达时，反向键指向刚走过的路。重排地图时一并核对各地说明、问路对白和 [图文小引](../art-study/lookdev-city/guide.cjs)。

街坊的绘制坐标直接取交互点。对话保留原街景和站位，交手重叠时用透明度和轻微虚化避让。奖励仍通过 settle 结算，右上角只保留常驻控件和战斗信息。升级箭头的时间仅存在本次试映画面中。

冷却按试映中的走街时间计，画册、对话和试招时不走。所有街口均可在交战时离开。收招站稳，按住通行方向短暂确认。投掷时已有的方向保持走动，松开再按才能从该方向过门。

掉落只有落稳并碰到才入袋。同一趟游历内回街还能看到未捡物。落稳的物件超过 24 堆时就近合并同类，弹跳中的物件仍单独落地。败北可立即再战或在街口歇脚。

## 进度边界

- 仅 `M → 设置 → 记下行程` 写一份浏览器本地记录，键为 `jiudu.study.town.v1`。已有记录时确认覆盖。刷新或重开先回清晨，主动选「续上行程」才读回。浏览器禁止本地存储时仍可继续本次游历。
- 行程保留当前街区、生命与气、委托、录音选择、已胜街区、街坊标记、武学、配装、吃食、根基和收支。当前打斗、精确位置、未捡掉落、冷却时间和临时画面设置均不记录。交手、试招和未站稳时不写行程。
- 未接入 `src/`、正式冒险或正式存档。试映没有正式结局和剧情推进。街上过往车辆只做景深，四间室内不开放街斗。旧的标题和开场演出仍可单独对照。

## 复验

```sh
node art-study/lookdev-city/catalog.cjs --check
node art-study/lookdev-city/test.cjs
node art-study/lookdev-city/test.cjs --campaign
node art-study/lookdev-city/test.cjs --endurance
node art-study/lookdev-city/serve-test.cjs
node art-study/lookdev-npc/test.cjs
node art-study/lookdev-hud-03/test.cjs
node tests/run.cjs
```

调整试映内容后运行 `node art-study/lookdev-city/catalog.cjs` 更新本目录的数据快照。普通测试检查 15 对出入口的 30 种走法及落地反向返回、156 对有向路径、基础交互点、交易、存储、40 招、三盘录像和八处战斗。长行程测试把人物放到目的地，再靠操作、交谈和实际收支取得全部招式，不直接给角色塞经验、钱或解锁标志。长战测试用固定随机种子模拟游戏时间，检查补人、合堆与等级上限。

可选浏览器检查需要本机能解析 `playwright`，无内置浏览器时将 `BROWSER_PATH` 指向本地 Chromium 或 Edge 可执行文件。先构建，再运行下列命令。各命令用全新的临时上下文。截图在 `out/browser`。

```sh
node art-study/lookdev-city/pack.cjs --offline
node art-study/lookdev-city/browser.cjs
node art-study/lookdev-city/browser.cjs --offline --walk --capture
node art-study/lookdev-city/browser.cjs --offline --sprint --capture
node art-study/lookdev-city/browser.cjs --offline --crossroads --capture
node art-study/lookdev-city/browser.cjs --layout --capture
node art-study/lookdev-city/browser.cjs --scenes --props --combat --map
node art-study/lookdev-city/browser.cjs --comfort --meals
```

`--crossroads` 走两条南北路，再验站位、交谈、交手虚化及升级箭头。第二条路从桥下开始，升级使用隔离的测试收益。`--sprint` 检查长按不误触、空手与拎面跑姿、斜跑、开合画册和接闪身，拎面用预置任务状态。`--walk` 经键盘走完送面、点餐、试招、买书、存取、抓打和破墙。其他截图模式含场景直达、演示帧和界面测试数据。更新交接图时，完成以上截图后可用 `node art-study/lookdev-city/album.cjs` 重新编码。检查结果见 [QA](QA.md)。真人第一次能否认路、消费和战斗节奏仍需试玩，观察表见 [TESTPLAN](TESTPLAN.md)。
