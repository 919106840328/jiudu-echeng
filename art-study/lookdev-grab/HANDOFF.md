# 抓头试映交接

仓库：`https://github.com/919106840328/jiudu-echeng`
分支：`lookdev-grab`

先读 `AGENTS.md`、`README.md`、`docs/GDD.md`、本目录的 `README.md` 和 `DESIGN.md`。

本页记录早期抓头试映。正式冒险已接入 A2.3 抓打和音效，见 [当前交接](../../docs/HANDOFF.md) 与 [A2.3 独立试映](../lookdev-combat-a23/README.md)。

## 试玩

```
node art-study/lookdev-grab/serve.cjs
```

打开 `http://127.0.0.1:8769/art-study/lookdev-grab/play.html`

- `L` 抓头
- 抓住后可走
- `J` 打，最多三下
- `K` 摔出
- `A` / `D` / `W` 分别摔向左墙、右墙、后景
- 嵌住后走近再按 `J` 补重击

## 已定规则

- 发动沿用擒首摔，按 `L`
- 抓住后可拖走，`J` 打，`K` 摔
- 左右墙和后景都能嵌
- 嵌住后走近按 `J` 补重击
- 首领抓不住
- 保持原创水墨 / 纸影，不导入需署名素材
- 不改存档编号、武学编号、正式擒首摔数值，除非用户明确要求写入正式战斗

## 当前试映边界

- 依赖 `art-study/lookdev-hitreact/patch.js` 提供木桩和受击小样
- 试映里关掉了街上的车，并把木桩摆在车道上方
- 画面记录在 `out/`

## 用户不满意的地方

由用户在对话里补充。先按用户当场指出的问题修，再扩展。
