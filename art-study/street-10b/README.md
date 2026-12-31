# 三街问拳 · 动作精修试映

[打开试映](play.html)　｜　[正式冒险](../../index.html)　｜　[玩法讨论稿](../../docs/PLAYABILITY.md)

下载完整仓库后用浏览器打开本目录的 play.html。它引用仓库内的图集。想单独传一份带图的文件，在仓库根目录执行 `node art-study/street-10b/build.cjs --offline`，打开 `dist/三街问拳-动作精修试映.html`。浏览器限制本地读图时，独立版能保留完整的衣料颜色。

过早街桌上的面、晒衣巷的衣物和桥下的货箱与正式版共用原画。拿稳货物后可以按方向转身。红带食笼打开放出补给，蓝布工具箱里有会滚动的零件。

## 先试三次

1. 过早街原地轻点 L，松开再按 K。可以提前按 K。木椅即将脱手时按 J，会接出一拳。想砸人，拿稳前后都能按 J，空格可放下。近身可擒的对手优先。按住 L 再按 K 是绝学。
2. 按 1 重新开场，W 和 A 一起轻推到左前方，见到「拿面桌」时轻点 L。按 D 看手掌沿着桌沿换位。按 K 朝右投出。按 M、T、E 可关闭自动接战，单独练搬放。F 切换 0.4 倍速。
3. 按 5 直达桥下第四阵，按 J 开战。等正面壮汉虚晃时观察侧面。试一次打断壮汉，再试一次换线躲过背后的肘击。按 R 重试。按 4 可单独试教头，重复两拳后侧移，等他打空再抓。

## 常用操作

- 1 过早街，2 晒衣巷，3 汉阳桥下。W 走到上沿继续按住，S 沿原路返回。WASD 移动，双按急跑。左边缘长按 A 退出本阵。
- 收势后 H 切换寸劲、飞燕、回澜。J 拳，K 腿，轻点 L 擒拿或拿物，L 加空格闪身。
- I 饮君子湖。酒壶容两口，动作看按键时已有的醉意。清醒时扶腰，第一口后稍等约四秒再饮会提膝，紧接着喝则仰天。实战靠有效命中解酒，脱战自然恢复。M 打开试映册。
- 本页独立开局，满境、两格气，六成生命。不读写正式存档，不发放正式修为、武学或道具。剧情姓名、怪物排阵与恢复规则均供比较。

## 开发验证

从仓库根目录重建后，在本目录执行以下命令。逻辑测试使用 Node。画面验证额外使用 Playwright 和本地 Chromium，BROWSER_PATH 可指定浏览器。饮酒及可选水墨图像测试使用 @napi-rs/canvas。截图放在仓库下的 qa 目录。

```sh
node crew10.test.cjs
node ink10.test.cjs --art
node drink.test.cjs
node turn.cjs --offline
node review.cjs --offline
node box.cjs --offline
node wing.cjs --offline
node check.cjs --offline
node check.cjs --offline --mobile
node walk.cjs --offline
node pressure.cjs
```

pressure.cjs 用真实的按住 J 输入比较五种开场，最多观察十秒。它记录一个故意单调的打法，方便看版本差异。walk.cjs 用方向、拳脚、饮酒和绝学打街。check.cjs 包含直接构造局面的轮换检查，两者分开看。

动作和接触判定与正式版共用 src/motion、src/stall、src/street-scenery、src/street-battle 等模块。build.cjs 与 join.cjs 仅在构建时改动内存副本，加入独立街区、纸影、围攻、饮酒和无存档入口。不得把这份街区重置逻辑接到正式进度。
