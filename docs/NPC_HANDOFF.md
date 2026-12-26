# Grok Build 接手指南 · NPC 对话与街道交互试映

本页记录的是第一阶段的对照版本。继续开发二、三阶段请先看[《街头百味》交接单](CITY_HANDOFF.md)。该版沿用一次 E 交付和仅 WASD 移动，增加真实的试映内收支、学招、街斗和回访。

**第一阶段已在独立试映[《一碗带走》](../art-study/lookdev-npc/README.md)中可玩。** 从过早街找阿旗接单，进周记取面，到江汉关送面，再给阿旗回话。只用 `WASD` 走动，按 `M` 查看路线。正式冒险仍用原来的交谈、商店和任务。

## 打开项目

先看 [AGENTS.md](../AGENTS.md)、[美术圣经](ART_BIBLE.md) 和 [工程移交](HANDOFF.md)。正式行为按 [GDD](GDD.md) 核对，角色关系按 [故事稿](Story.md) 核对。暂停扩写武汉主线。武术大会、开场改词和区域治安方案仍在讨论中。

| 拿到的文件 | 能直接使用的内容 |
| --- | --- |
| GitHub 的 `lookdev-grab` | 正式冒险、A2.3、第三版 HUD、菜单与开场原画、美术圣经，以及第一阶段 NPC 试映源码和原画 |
| 新交接包 `echeng-npc-handoff.zip` | 自带上述基线、菜单、开场与第一阶段 NPC 试映源码。解压到新目录，在含 `AGENTS.md` 的根目录运行下方命令 |
| 增量包 `lookdev-npc.zip` | 只在旧基线 `9f408b2` 上使用。解压到该版干净的仓库根目录。新版分支已经包含 NPC 试映 |

从仓库根目录运行以下命令。前两项在 GitHub 分支与本地包中都可用。

```sh
node tests/run.cjs
node art-study/lookdev-hud-03/test.cjs
```

有 `art-study/lookdev-npc` 时，运行 `node art-study/lookdev-npc/test.cjs`，再打开 [NPC 试映](http://127.0.0.1:8769/art-study/lookdev-npc/play.html)（先启动下方的本机服务）。也可以直接双击生成的 `play.html`。独立离线版 `echeng-npc.html` 无需构建或服务。

若目录中有以下两个 `test.cjs`，再运行它们。测试脚本会调用各自的打包脚本，生成本地调试页依赖。

```sh
node art-study/lookdev-ui/test.cjs
node art-study/lookdev-opening/test.cjs
```

运行 `node art-study/lookdev-grab/serve.cjs` 后，按下表打开页面。复用的是抓打试映的服务器，终端默认打印旧抓打页。

| 查看内容 | 默认本地入口和操作 |
| --- | --- |
| 已实装的交互 | [正式冒险](http://127.0.0.1:8769/index.html)。靠近阿旗按 `E`。按 `N` 进入鄂城志，选 **录音回放 · 九人册** 里的 **听录音**。正式冒险会写本地存档 |
| 敌人和战斗界面 | [第三版 HUD](http://127.0.0.1:8769/art-study/lookdev-hud-03/play.html)。按 `1`、`2`、`3` 对照普通兵、精英和首领 |
| 菜单排版 | [界面试映壹](http://127.0.0.1:8769/art-study/lookdev-ui/play.html)。本地包可用。按 `J` 进入，空格跳过入街演出，按 `M` 打开画册 |
| 对白镜头 | [开场试映](http://127.0.0.1:8769/art-study/lookdev-opening/play.html)。本地包可用。按 `M` 选 **鞋带** 或 **九张凭据**。这里只能看演出、打街斗，不能自由找人聊天 |

## 做一条可往返的街

试映独立放在 `art-study/lookdev-npc/`。对白分支见 [conversations.js](../art-study/lookdev-npc/conversations.js)，场景与立绘见 [street.js](../art-study/lookdev-npc/street.js)，输入、任务状态和街斗切换见 [interaction.js](../art-study/lookdev-npc/interaction.js)。角色仍在原地点。试映画册只指路。走街和街斗走位都只认 WASD。正式送单规则不变。

| 情景 | 先做的可见反馈 | 暂时留在范围外 |
| --- | --- | --- |
| 周姨 · 店铺 | 沿招牌向上进周记。取面或领面时按一次 E 完成，继续走动。再按 E 可以聊天或看菜单，返回时保留选中项 | 新增菜谱、交易结算 |
| 阿旗 · 街头委托 | 在过早街靠近骑手。先显示简短招呼，主动交谈才打开选项。用未接、进行中、已完成三种样例核对提示和立绘 | 写入委托标志、发奖励 |
| 余小满 · 剧情 | 复用表情图集，试一句短对白、两行长对白和一次选择。切换说话人时验证视线、名签、表情与字幕 | 定稿主线、增加结局、修改凭据进度 |

日常场景保持人物头顶和店面干净。街坊招呼、最近一项 E 操作与换街方向共用底栏。只在接单、闲聊或录音建议等有选择的场合展开对话。取面、送面、回话和领面都按一次 E，当场完成，保留方向输入。普通敌人的战斗血条照旧。

## 找到已有实现

| 需要核对的行为 | 查阅位置 |
| --- | --- |
| 正式冒险门位、交互距离和自动走近 | [world.js](../src/world.js) 的 `buildDoors`、`near`、`interact` 和 `walkDoor`，以及 [signs.js](../src/signs.js) |
| 对话、立绘和按键 | [menus.js](../src/menus.js) 的 `talk` 与 `say`、[input.js](../src/input.js)、[ui.css](../src/ui.css) |
| 街坊任务与重看 | [story.js](../src/story.js) 的 `visitPoint`、[chapters.js](../src/chapters.js) 的 `newVisitor` 和 `replayList`。阿旗入口为 `riderTalk` |
| 街斗提示与按键隔离 | [hud.js](../art-study/lookdev-hud-03/hud.js)、[controls.js](../art-study/lookdev-hud-03/controls.js)。重点看 `clearH` 和 `physicalH` |
| 画册与标题 | 本地包的 `art-study/lookdev-ui/paper.css`、`journal.js`、`scene.js` |
| 演出和表情 | 本地包的 `art-study/lookdev-opening/camera.js` 中的 `portrait`、`talk`。台本在 `script.js`，输入切换在 `opening.js` |

## 检查第一版

以下是验收步骤，已测范围见[试映记录](../art-study/lookdev-npc/README.md)。当前正式冒险的 `M` 打开武学，试映的 `M` 打开画册。不要把试映键位写回正式冒险。

1. 从街道靠近目标。两名角色或一个门口重叠时，只显示一个当前对象和对应操作。走远后提示消失。
2. 点击地面、人物、招牌和底栏，或在画册查路线，人物应留在原地。用 WASD 走动，W 进周记，S 出店或在街心换街。在正确对象身旁按一次 `E` 完成当前步骤，检查餐袋和委托文字立即变化。按住 E 不应连开对话。
3. 普通交谈按 `E` 开始，`E` 补全、继续、确认，方向键选项，`K` 或 `Esc` 退一层。确认图层切换时战斗暂停，按住的方向键不带入选项。
4. 连续开关对话、画册和战斗。回街时释放旧按键，镜头回到原位。验证 `J` 不误出拳、`L` 不误抓人、`E` 不重复触发。
5. 试窄屏横向、键盘和减少动效。触屏设备需外接键盘。检查姓名、选中标记、手势、字幕、触控区和敌人预警是否互相遮挡。
6. 重进、换场、刷新及重看。试映不读写冒险存档，不发正式奖励，不改变武学编号、存档编号或数值。记录实际检查过的设备和仍待验证的项目。

## 可直接交给 Grok Build 的任务说明

> 请先读 AGENTS.md、docs/ART_BIBLE.md 和 art-study/lookdev-npc/README.md。第一阶段已能试玩。先按正常路线走一遍送面，再在江边听小满录船笛，最后试交手中按 E 聊天再继续。记录哪些提示不好懂、哪些选项容易按错，特别留意进门、换街和按 E 交付的衔接。主线改稿、正式接入与交易结算等玩家确认后再做。
