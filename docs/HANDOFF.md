# 拳过九渡 · 工程移交与继续开发

## v0.8 动作精修

src/motion 下的 forms 管出手、命中、收势，figure 管拳脚分段绘制，costumes 管衣料与面具。src/stall/furniture.js 管松手、转身和接触点，src/street-scenery/cargo-art.js 管货箱，src/street-battle.js 管原生教头。src/grapple/adventure.js 区分提前按下的投掷与脱手后接拳。

周记热干面统一走 src/stall/art.js 的 laneArt.bowl，src/folio.js 和 src/receipts.js 分别画菜单与食用三帧。小灶用 art/sesame.png。src/world.js 的落脚物第三列是外观，桥埠用货物类型决定取图。测试 `node tests/live.cjs dist/echeng-v08.html` 覆盖点单、挑面、吃完和拌面。另用 `node tests/street-play.cjs dist/echeng-v08.html` 查看晾绳、教头、货箱和桌椅。

按仓库约定运行数据导出、逻辑测试、构建和图鉴。若使用仓库内的图集，可运行 `node build.cjs --packed --web`。键盘实机测试用 `node tests/motion-play.cjs dist/echeng-v08.html`，包括三种投掷与三种心法的连续输入。独立试映的复现步骤见[试映说明](../art-study/street-10b/README.md)。构建后在本地用 tests/wards-browser.cjs 测网页资源。没有线上发布步骤。

## 10C 独立试映

执行 `node art-study/street-10c/build.cjs --offline`，同时生成仓库页和单文件版。用[六组复测](../art-study/street-10c/README.md#怎么复测)核对两套打法、抓投、换线、抢凳、三阵循环及触屏。10B 构建器通过可选入口装载 10C，默认仍构建原来的三街。

[玩法讨论与历史对照](PLAYABILITY.md)保留选题依据。[后续设计初稿](STREET_NEXT.md)从第二阵的三门心法与镜像站位开始，附武评规则与分工。保持存档修订号 8、武学编号和原剧情不动。

## v0.8 · 9.4C 交接

当前工作从 4fcd76f 建立 v0.8。入口是 index.html，独立小游用 index.html#jiudu-study 并重新载入。运行顺序在 modules.cjs，src/jiudu/native.js 唯一负责正式冒险的切入、暂停与恢复。正式档修订号 8，新增 alleyWins 和三项 alleyStudy，各为 0 至 3。旧档按 0 初始化。实战与试招共享 flow94、strings94、三门 94 及 C 模块。scrollsC 只向六个表尾追加，禁止重排旧表。周记与师傅的挑战只解锁相应附卷。

从根目录依次运行 node tools/catalog.cjs、node tests/run.cjs --details、node build.cjs、node tools/atlas.cjs。已安装 Playwright 时，用 node tests/jiudu-play.cjs dist/echeng-v08.html 验键盘与截图，另跑 arts-play.cjs 和 street-play.cjs。后续分工见 [开发计划](ROADMAP.md)。

## 0.8 · 三门绝学

本轮基线为 ink-unified-v0.8 的 e8c3aa8，动作取自三门试手 a6c110。正式程序只读 src/school-arts 内的模块。runtime.js 按角色隔离状态并分发输入与绘制，hall.js 负责 H → V 招谱、装配、试练和演武，iron.js、swallow.js、tide.js 各管一门。ink.js 与 sound.js 复用原战斗资源。独立试映后续微调仍须单独合入。

保留修订号 8 与全部武学编号。originalArts 是六个布尔值，依次为寸劲、飞燕、回澜的派生与绝学，true 代表保留原式。随存档保存，切配装不重置。沿用按阵结算，按人物对象隔离试练与街斗，换街丢弃临时特效。逻辑验收用 node tests/school-arts.cjs，浏览器验收用 node tests/arts-play.cjs dist/echeng-v08.html。

## 0.8 正式冒险 · 街巷互动

分支 `ink-unified-v0.8` 源自 `ink-unified-v0.7` 的 `d7f85bc`。正式冒险只从 `modules.cjs` 装配。试映、临时工作树与临时构建目录均不参与运行。

| 位置 | 职责 |
| --- | --- |
| `src/loop.js`、`world.js`、`render.js` | 转场清理、每个敌人每步只更新一次、地面和人物分层、底部操作提示 |
| `src/stall/` | 过早街桌凳、抢夺、反弹追拳、司机撤离、火圈与残骸 |
| `src/traffic.js`、`src/traffic-*.js` | 车辆调度与撞击、公交、警灯和普通骑手。服务骑手只负责表现，deliver 独占订单结算 |
| `src/street-scenery.js`、同名目录 | 晾衣架、货箱、前后转身。三只箱子与踏云屐共用物件状态 |
| `src/grapple/`、`src/school-combat.js` | 有效目标优先、轻点与长按判别、投掷曲线、命中、心法与追击时机 |
| `src/folio.js` | M → 鄂城志 → 借景出招。阅读暂停，K 保留父页选中行，M 合册 |

在仓库根执行 `node tools/catalog.cjs`、`node tests/run.cjs --details`、`node build.cjs`、`node tools/atlas.cjs`。另有 Playwright 时执行 `npm run qa:browser`。用 `node tests/resume-v07.cjs 旧版路径 dist/echeng-v08.html` 可在独立临时路径验证原址升级与在途订单。保留存储键 `jiudu.echeng.07` 和修订号 8。发布时要把单页拷回玩家原来使用的文件名与路径。

上一轮独立试映只作历史对照。需要复现旧打包器时请使用其对应的历史提交。本版未将单场脚本或固定站位、满境试招的环境带入冒险。

## 正式冒险 · 从入城到上街

- 以根目录 `index.html` 对应的 `src/` 和 `modules.cjs` 为准。下文保留星点经络、街头百味、NPC、战斗 HUD 和抓打各轮交接记录。独立试映仍可复现，不用复制它们的存档。
- `src/street-cinema.js` 与同名 CSS 管标题、开场镜头和对话。`src/story.js` 的 `openingShots` 同时定义台词、无字过场和声音时机。对白快照只含说话的镜头。转场时保留同一组过早街敌人，检查正常播放、自动、重看、跳过都只交还一次控制权。
- `src/folio.js` 和 `src/folio.css` 负责 M 画册。A / D 翻人物、武学、行囊、鄂城志、设置五页，W / S 选项，E 确认，K 返回。人物页可预调六维，武学页读取当前六槽，另列常驻擒首摔。查看演示与提交配装分开测试。
- `src/world.js` 的 `streetGrid`、`streetPaths` 与 `streetRoute` 决定街口与最短路线。只用 WASD 走路，W / S 在街心换街，A / D 在边界换街，进店对准招牌按 W，室内按 S 出门。过街松键后反向原路回。G 只查路，任务里的专用交通另行处理。修改通路时同步核对 `signs.js`、`streets.js`、`menus.js` 的 `mapPage` 和离线行脚册。
- `src/hud.js` 绘制敌我状态，`src/street-battle.js` 接入晒衣巷铁杆教头、破绽擒拿、黄鹤楼鹤影登场与半血变招。街坊原地站立，交手重叠时淡出。对话停住原场景，E 继续。

## 正式冒险 · 三门心诀

从根目录 `index.html` 进入。新行程先选心法，继续游历直接回到原地点。按 M → 人物 → 心法经络，或 H 直达。Tab、Shift + Tab 或 A / D 切换寸劲、飞燕、回澜，W / S 选一个境界，空格暂停，F 慢放，U 重演。R 试招，E 收招。心法页按 E 运起当前门派，J 切到三位师傅。师承页已学的武学按 E 才装入对应槽。

- `src/school-growth.js` 按有效伤害归属结算一阵，修为记在 `master`，三门是否入门另存 `schools`，各地初战记在 `schoolCleared`。跨街、落败和读档清空未完阵次。大成只发一次对应属性。存档键与修订号 8 不变。
- `src/progress.js` 识别没有 `schools` 的旧档。6、18、42 次对应入门、小成、大成，将阶段内进度折算为 0 至 24 点修为。若一门都没开，选择原来命中最多的一门，同分按拳、腿、气顺序。旧武学、配装及永久属性保留。未装备气功波的旧档可在武学页自行换上。
- `src/school-combat.js` 实现急跑、擒摔、追空、追掌及招式联动。普通兵和精英仍走正式受击与结算逻辑。寸劲小成冲肩延长非首领硬直。师傅、借带及实战练习条件在 `src/school-teachers.js`。
- `src/school-chart.js` 绘制三张经络图。交互、演武和免费试招由 `src/school-hall.js` 负责。演武临时替换对战状态，按帧运行正式战斗并恢复。手动试招离开时恢复原战场。阿南免费入门要在录像厅亲手打中指定招式，再按 E 确认。
- 运行 `node tests/run.cjs --details` 覆盖三门战斗、按阵结算、师承、试招与旧档。浏览器另查 `tests/advanced.cjs` 的经络页切换和 `tests/upgrade.cjs` 的旧档导入、导出、重载。独立试映的临时行程不作正式存档导入。

## 独立试映 · 街头百味

在有 `AGENTS.md` 的根目录执行 `node art-study/lookdev-city/serve.cjs`，然后打开[二、三阶段试映](http://127.0.0.1:8789/art-study/lookdev-city/play.html)。完整路线、任务表见[试玩说明](../art-study/lookdev-city/README.md)，源码、数值、文件依赖与重建见[交接单](CITY_HANDOFF.md)。街口和地图共用同一张方位表，按相反方向返回。走街或打斗时，同一 WASD 键连按两次、第二下按住可急跑。新试映带可选手动行程，改主线或正式存档之前先确认接入范围。

## 第一阶段 · NPC 对话与街道交互

先看[美术圣经](ART_BIBLE.md)，再按 [NPC 交接单](NPC_HANDOFF.md) 打开独立试映。第一阶段已能找阿旗接单、向周姨取面、去江汉关找小满。这条送面流程是试映用例。正式冒险采用街坊原地交谈和 E 交互，沿用正式的任务条件与奖励。

分支上的菜单和开场目录提供美术参考。两套样片的完整脚本另附在本地交接包。第三版战斗 HUD 可直接从分支重建。

## 战斗 HUD 第三版（独立试映）

[《铁杆与鹤羽》](../art-study/lookdev-hud-03/README.md)包含三场街斗及两场单练。运行 `node art-study/lookdev-hud-03/test.cjs` 验证招式与通关，再运行 `node art-study/lookdev-hud-03/pack.cjs --offline` 生成 `dist/echeng-hud-03.html`。构建会读取 `art-study/lookdev-ui/portrait.png` 和 `art-study/lookdev-hud-02/guardian.png`，请保留相对路径。生成的 `battle.js` 和离线页无需提交。

保留原试映的三场编排和单练，供追查原画与时序。正式版复用状态栏、教头和鹤影演出，使用正式冒险的敌人列表、场景、存档和奖励。

## lookdev-grab 已接入正式冒险

抓打、嵌墙与音效在 src/grapple/，冒险输入和旧档适配在 adventure.js。擒首摔 5-2 使用初始武学规则，角色开局就会，旧档也直接可用。七张新增透明图集放在 art/，与 A2.3 试映共用。运行 node tests/sim.cjs grapple.js 检查初始常驻、旧档、快速输入、三向墙体、受击打断与进出店铺。另运行 node art-study/lookdev-combat-a23/test.cjs 检查原画与音效时序。无需迁移存档。剧情和武学编号未变。

街巷互动版 v0.8.0　｜　Grok Build、Cursor、普通本地编辑器均可从这个目录接手

## 最短接手路径

1. 解压 echeng-v08-source.zip，进入同时含有 README.md、package.json、modules.cjs、build.cjs、src、art、pack、data、tests 的目录。保留完整目录结构。直接打开 index.html 就能试玩原图版。
2. 如果想直接发给朋友本机试玩，使用独立的 echeng-v08.html。此文件已内嵌游戏和素材。单独拷走源码中的 index.html 会缺少图片。
3. 以所选开发工具打开项目根目录。先阅读 AGENTS.md、README.md、docs/GVD.md 和 docs/GDD.md。需要处理剧情时再读 docs/Story.md 及 data/finale.json。当前接手包不假定已有远程仓库、API 密钥、模型订阅或云端构建。
4. 使用 Node.js 18 或更新版本运行下列命令，初次打开也可直接运行测试。测试不向外发送数据。编辑脚本后重新构建并刷新网页。

~~~sh
node tests/run.cjs
node build.cjs
node tools/atlas.cjs
~~~

默认生成 index.html、guide.html、dist/echeng-v08.html 和 dist/echeng-v08-atlas.html。开发时只重做原图入口可用 node build.cjs --quick。只用 PNG 的独立版本用 node build.cjs --png，得到 dist/echeng-v08-original.html。需要修改数值、增加地点或改对白时，先改对应源文件，再执行下列顺序。

~~~sh
node tools/catalog.cjs
node tests/run.cjs --details
node build.cjs
node tools/atlas.cjs
~~~

## 两种编辑环境怎样接手

**Grok Build。** 选择一个能读取完整目录的项目工作区。若你使用的入口要求仓库，可将目录导入自己的仓库。项目指令在根层 AGENTS.md，不同入口支持的工作区规则可以对照 [Grok Build 项目规则](https://docs.grok.com/build/features/project-rules) 和 [Agents 工作区规则](https://docs.grok.com/build/agents-window/rules)。给助手的第一条任务可直接复制本页最后一节。

**Cursor。** 打开包含 package.json 的整个文件夹，在项目对话显式附上 AGENTS.md 与 GDD，再让它先运行测试。规则机制可参阅 [Cursor 项目规则](https://cursor.com/docs/context/rules)。如果工作区未自动加入根层指令，直接选中这几个文本文件加入会话即可。无需重写游戏工程或迁移存档格式。

两种入口只需要能查看、修改项目文件并在需要时运行 Node。发布、插件及第三方账户登录由实际使用环境决定。本包在本地核验，未上传至任何外部账户。

## 目录定位

| 文件 | 接手的人大概会改什么 |
|---|---|
| modules.cjs、build.cjs | 浏览器脚本拼装次序、数据注入、原图与轻量版打包 |
| src/page.html、ui.css | Canvas 舞台、行脚图、通用控件及布局 |
| src/street-cinema.js、street-cinema.css | 江面动态标题、开场、街坊对话和表情 |
| src/folio.js、folio.css | M 画册、根基预调、武学演示、行囊和各页入口 |
| src/hud.js、street-battle.js | 战斗信息、精英攻防、首领前摇、登场与跳过 |
| src/base.js | 初始进度、原始武学和物品、属性、存储读写、音频 |
| src/combat.js、powers.js | 动作时序、取消、受击、抛射物、敌人、武学扩展 |
| src/wind.js、lake.js | 借风和练习课、月湖回声、照影回身 |
| src/world.js、traffic.js、streets.js | 出入口、刷怪、车道、送餐与试招 |
| src/economy.js、craft.js、planner.js | 经验、元宝、精修、委托、配装和预算 |
| src/press.js | 侠报制版、街头画架与本机 PNG 下载。依赖同一套演武姿态，持久化 issue、coverArt 与 edition0 至 edition3 |
| src/strip.js、readshop.js | 漫画预览和对照。data/motions.json 由 tests/flipframes.js 通过正式战斗逻辑录制。武学与物理改动后重建 |
| guide、tools/atlas.cjs | 离线行脚册、动画、试算与 Markdown 排版。guide.html 指向 index.html，dist 中的两份 HTML 并排放置 |
| src/inventory.js、menus.js | 学招、消费、行囊、地图、电话、暂停菜单 |
| src/story.js、chapters.js、stage.js | 鄂城两回、角色分支、戏班复演和归鹤三段攻击 |
| src/mini.js、workshop.js | 琴台、踏墨、掌勺和底片 |
| src/sprites.js、effects.js、signs.js、hud.js、render.js | 贴图索引、脚点、打击表现、标牌、生命条和景深 |
| src/progress.js、theatre.js | 存档导入、终章试映及后续车票 |
| src/input.js、loop.js、boot.js | 键盘触控、60 Hz 固定步、图集加载后启动 |
| data/finale.json | 试映与城市车票的运行源。可改台词，保留分支键 |
| data/catalog.json、dialogue.json、budget.json、七张 CSV | 导出快照，供策划查询。修改运行值要回到对应 JS。budget-before.json 是迭代对照样例 |
| tests、tools | 独立断言、玩法数据导出、GDD 表格刷新、离线图鉴打包 |
| guide | 图鉴前端。与游戏分开运行，可以查阅、试算、阅读剧情 |
| art、pack | 29 份 PNG 原图和发行用缓存。art-notes.md 记录图集规格及制作提示 |
| art-study/lookdev-yuanbao3 | 可扔掉的元宝尺寸对照。正式掉落已按中间档写入 |

## 五个容易踩坑的地方

1. 游戏脚本共享一个作用域，测试也走 modules.cjs 的同一顺序。运行时的函数可引用后面才声明的常量，顶层初始化不能提前读尚未创建的绑定。新功能出现跨文件依赖时，先查初始化顺序。
2. 装备索引是存档协议。给既有槽位追加，不重排已有书本、饰品与录像编号。若要改顺序，先写迁移映射和回归测试。U 的技能增加时同步冷却、可否空中、是否消耗绿气、碰撞、动画、默认试招和指南。
3. 走路、伤害和技能时序均在 tick 更新。渲染层按 x、y、z 排姿势和前后。不要在 draw 里发金币、推进任务或靠刷新率重复判伤。单招奖励用同一动作对象，跨段清 hit，保留 falls 与 given。
4. 收款用 settle，付款用 charge，永久奖励用 boost 或 grant。给不同来源的奖加一次性标记，操作后持久化。开局的盘缠不计入赚取金额。旧档的历史流水不会凭空补写。
5. 修改 art 下原图时打包器会验证缓存是否仍匹配，过期则自动改用那张 PNG。重新生成全部轻量缓存可在另有 sharp 的 Node 环境运行 node tools/compress.cjs。本次缓存用 sharp 0.35.6。核心构建与测试无需安装它。

## 存档复用

新文件键名为 jiudu.echeng.07。尝试顺序为本版、jiudu.echeng.06、jiudu.jiangcheng.05、jiudu.hankou.03。读取旧存储会经过 normalizeSave 检查，旧文件是否能共享本地存储由浏览器决定。最可靠的办法是在旧版存档菜单导出 JSON，进入新网页标题上的“存档”或暂停菜单的“存档迁移”，先预览，再选确认。替换本机进度前可先导出当前版本。

- 导出格式为 game、revision、state 三层，游戏 ID 为 jiudu.echeng。接收有效修订号 5、6、7、8 的包装数据，兼容结构符合要求的旧原始进度。八槽旧档会迁到现在的六槽。未提供的字段从新版初始状态补齐。没有 JSON 导出功能的早期版本可保留原网页和浏览器资料，待有可读旧存档时再交接。
- 保留等级、余额、技能编号、属性、支线、精修、心法、配装方案、菜单、订单、街坊回礼、上次地点和三次镜影记录。临时动画、街斗现场、练习课堂、夜擂或月湖进行中的拍数不转存。
- 输入文件限制 128 KiB，先解析、检查、预览，再应用。拒绝错误修订号、超范围数量、无效的地点或技能编号。未知字段忽略。已配装的技能需已学，饰品需已取得，心法需解锁。
- 离线同一存储区的多个标签页互不协调。只开一个正在游玩的版本，避免后保存的标签页盖过另一个标签页的进度。无痕浏览器退出时可能清理数据，重要进度请留本地 JSON 备份。

## 验收清单

| 验收环节 | 可复现操作 |
|---|---|
| 核心逻辑 | node tests/run.cjs。逐项检查动作、街道、存档与数据快照，单独复测可用 node tests/sim.cjs street-battle.cjs |
| 漫画 | node tests/books.cjs。逐招播放 2,000 格，试读不扣钱不写成长。检查购买、装备、余额不足、返回位置和对照 |
| 平衡 | node tests/sim.cjs balance.js。比较九行预算，检查末段余额和关卡进度，注意它是固定行为样例 |
| 地图 | node tests/sim.cjs walk.js。以 WASD 步进走过 30 个单向口并原路返回，核对三条送餐、按住防连穿、169 组起终点可达和查图不位移 |
| 画册 | M 连续翻五页。分配根基先 K 放弃再 E 确认，比较属性和生命。武学页逐栏 F 慢放、E 换招，检查返回位置和擒首摔常驻 |
| 开场和对话 | 先看完整序章，再测 A 自动、R 重看、Esc 跳过。首战后找街坊，检查对话时镜头、站位和任务回调 |
| 抽查战斗 | 木人桩六连，再 T 练借风。回街上看同招三倒、进店安全、原敌人仍在 |
| 读档 | 重载后金钱与装备仍在。旧档导入、畸形文件、改主意取消均要复测 |
| 画面 | 核对 16:9 游戏比例、长屏手机、竖屏字幕、中文字体。门口没有发亮图钉，车辆预警可读 |
| 叙事 | 保留三份首稿路径，测补录、重读、未做支线和全部回声，试映结束前后比较存档字节 |

额外浏览器测试需要能被 Node 找到的 Playwright 和可用的 Chromium 系浏览器。可把 BROWSER_PATH 设置到选择的浏览器可执行文件。Windows 默认尝试 Edge。没有这些依赖时，仍能构建并执行全部核心测试。网页运行本身没有 Playwright 或 Node 依赖。

~~~sh
node tests/live.cjs dist/echeng-v08.html
node tests/touch.cjs dist/echeng-v08.html
node tests/advanced.cjs dist/echeng-v08.html
node tests/screens.cjs dist/echeng-v08.html
node tests/atlas.cjs
node tests/books.cjs dist/echeng-v08.html
node tests/posters.cjs dist/echeng-v08.html
~~~

浏览器测试使用独立页面和脚本预设，不读玩家现有浏览器资料。生成截图及示例存档留在本地 qa。tests/web.cjs 另需先同时构建轻量版和 --png 版本。网页版优先验收近期 Edge 和 Chrome。真机 iOS、低功耗安卓及长期账户间同步未验证。

## 给下一位开发助手的首条任务

> 请先阅读根目录 AGENTS.md、README.md、docs/GVD.md、docs/GDD.md 和 docs/Story.md。运行 node tests/run.cjs 并记下失败项。先保留鄂城旧档、方向进门和一条气。对照 GVD 的 P0 测试，复现一个真实卡点，写能捕捉它的回归场景，再改最少的模块。修改后运行 node tools/catalog.cjs、node tests/run.cjs、node build.cjs、node tools/atlas.cjs。把改动、可玩范围、数值变化、尚未验证的设备、存档兼容性、GVD、GDD、剧情稿、试玩页和源码一起交付。
