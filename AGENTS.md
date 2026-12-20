# 拳过九渡 · 鄂城篇

这里是可离线运行的原生网页动作 RPG。优先读取 README.md、docs/GVD.md、docs/GDD.md 和 docs/HANDOFF.md。叙事变动请读 docs/Story.md，美术变动请读 art-notes.md。

## 项目约定

- 以当前用户提出的目标为准。新角色、美术和剧情保持原创。每次交付同步试玩、源码、GVD、GDD、剧情变化、游戏数据与测试说明。标明已实装、试映和构想的边界。
- 保留方向进门、无需清场、近现代鄂城、男主沈砚、拳腿分键、必杀气和远程灵气分开、街坊支线与真伪结局的叙事选择。E 用来交谈和调查。让招牌、地面和光线说明去向。
- 主线中的欠薪和证据是真实发生的。沈砚要面对自身的心理困扰，也要尊重别人的决定。避免把疾病等同于邪恶或暴力。分支试映不应改动正常冒险存档。
- 在 src、guide、data/finale.json 与各文稿内编辑。index.html、guide.html、dist 由脚本生成。modules.cjs 决定运行顺序。避免改变已有武学、物件、标志与存档编号，若需变更请写导入兼容与测试。
- 收支使用 settle、charge，双币不足时都不扣。首次奖励要有独立标志。反复进入、分段攻击、转场、重载及试招均应测试。行脚册、漫画预览和试映不会给正式进度发奖。
- 游戏、构建和核心测试不依赖在线服务。不要把密钥、浏览器资料、个人存档、临时录制目录或依赖包加入源码归档。

## 常用命令

~~~sh
node tests/run.cjs
node tools/catalog.cjs
node tests/run.cjs --details
node build.cjs
node tools/atlas.cjs
~~~

第一条留作改动前的基线。修改了数值、动作或对白后按后四条的顺序运行。可用 node build.cjs --quick 快速更新开发页面。额外的浏览器检查在 docs/HANDOFF.md。对游戏手感、剧情反应、性能和设备兼容，只报告实际检查过的部分。
