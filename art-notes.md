# 拳过九渡 · 街坊版美术记录

## 动作精修 · 武汉街巷

正式冒险和三街试映共用三张本次绘制的原画。图像以 OpenAI ImageGen 生成。热干面近景在项目原图基础上重绘，其余两张为原创透明图集，未引入外部游戏素材。PNG 保留在 art/，发行使用 pack/ 同名 WebP，转换时校验尺寸、色差和逐像素透明度。

- [laneProps.png](art/laneProps.png) 取旧木桌、木椅、长凳、手写黑板、汗衫、蓝布褂和补丁裤。第二行的花碗和斜撑箱是未采用的草图，运行时不取。
- [neighborhood.png](art/neighborhood.png) 第一排是纸碗上桌、挑面、空碗。第二排供面摊、书铺和晾衣架旁落脚。第三排是码头捆绳木箱、红带食笼、蓝布工具箱。取图边界和投影在 src/stall/art.js。
- [sesame.png](art/sesame.png) 是周记拌面近景。纸碗、薄红印和拌匀的芝麻酱与菜单一致。右半面桌留给拌面操作。

拳脚绘制以脚底和腰为基准，手臂与桌沿共用抓点。投掷脱手后，飞行物沿用上一帧的位置和角度。近身拳手用铜面青衣，棍手保留斗笠，腿法手用鹤面。击中时的墨痕和短促声响跟随碰撞。君子湖、纸影化墨与新兵种配色保留在独立试映。

9.4C 的八招沿用原图集。贴地铲的前移与攻击低位使用同一时间轴。抱腰、推撞同时驱动双方姿态。飞踢每脚接触各自触发音效，隔岸听雷等第二拍才扩散。拟音沿用 cue23 和本机合成。配装演武直接运行当前选择的招式，静音循环，在手动上场后恢复正常打击声。

三门绝学沿用原动作图集与人物立绘。劲力传导、鹤翼和浪头由 src/school-arts 依照实际落点绘制。音效在本地合成，沿用抓打混音与静音设置。

0.8「街巷互动」沿用原 57 张正式图集。桌凳、出租车受损与司机逃离见 `src/stall/`，晾绳、搬箱和方向身法见 `src/street-scenery/`，警灯、乘客、外卖店印与车门见 `src/traffic-*.js`。统一规范见[美术圣经](docs/ART_BIBLE.md)。所有绘制与短音效在本地运行。

正式冒险「三门心诀」用 `src/school-chart.js` 的原画矢量绘制沈砚盘坐背影、红发带、金环和三条星点经络。三枚大穴位对应入门、小成、大成，细亮点只示意行气方向。右侧古琴台直接播放战斗动作。急跑复用本项目街头百味的两排六帧原画，正式文件为 `art/sprint.png`。

[《一碗带走》原画记录](art-study/lookdev-npc/ART.md)包含四人的日常对话表情、沈砚空手和拎袋行走的脚底锚点。三张透明图集由 NPC 和街头百味独立试映共用。

[《街头百味》原画记录](art-study/lookdev-city/ART.md)保留十二张新增母图、生成描述、动画格与取图边界。沈砚急跑时用两排六帧原画区分空手和送面。街坊说话时原地停留，交手遮挡时才淡化。升级在等级数字旁亮金色小箭头。食单、装订、印章、竹棍、待用面、纸灯、合照和路线均由试映绘制。缩小发行体积时可单独生成经过尺寸、透明度和画质校验的 WebP 缓存。正式冒险复用其中的街坊表情与食物图，导入清单见下表。

统一的视觉参考见[美术圣经](docs/ART_BIBLE.md)。[菜单原画](art-study/lookdev-ui/ART.md)和[开场原画](art-study/lookdev-opening/ART.md)保留试映取景和生成记录。正式标题、开场与街坊交谈由 [street-cinema.js](src/street-cinema.js) 绘制。M 画册用 [folio.js](src/folio.js) 读取当前进度。人物页展示沈砚立绘，武学页用实装动作图集演示六栏和常驻擒首摔。

独立试映《铁杆与鹤羽》新增四张原画，详见[第三版 HUD 原画记录](art-study/lookdev-hud-03/ART.md)。沈砚和鹤影的立绘分别沿用 `art-study/lookdev-ui/portrait.png` 与 `art-study/lookdev-hud-02/guardian.png`。冒险图集以 iron 和 crane 开头区分教头与鹤影。普通兵只画头顶细条，精英和首领头像走 [hud.js](src/hud.js)。

A2.3 新增七张抓打透明图集，冒险与独立试映共用，详见[原画说明](art-study/lookdev-combat-a23/ART.md)。

原作美术方向为近现代市井、国风武侠、像素角色与可走入的绘景。素材来自本系列历版制作及本轮生成的图集。没有从参考游戏提取精灵或复刻角色。art 目录保留 PNG 原图，供下一位美术直接打开、校对或替换。打包时优先用 pack 下同尺寸的 WebP。原始画布和缓存的校验值、质量设置与误差记录在 pack/assets.json。

| 图集名 | 原图大小 | 用途 | 来源 |
|---|---|---|---|
| cineRiver.png | 1672 × 941 | 标题江景，叠加江雾与船影 | 菜单试映 |
| cineLogo.png | 2172 × 724 | 标题题字 | 菜单试映 |
| cineCover.png | 1672 × 941 | 序章扉页 | 开场试映 |
| cineShots.png | 1672 × 941 | 周姨招呼、拦人、鞋带、风起四幅分镜 | 开场试映 |
| cineSteps.png | 1536 × 1024 | 进街、小满跑动与系鞋带 | 开场试映 |
| cineFaces.png | 1536 × 1024 | 沈砚与小满开场表情 | 开场试映 |
| cineLocals.png | 1536 × 1024 | 周姨、阿旗对话立绘 | 街坊试映 |
| quiet.png | 1536 × 1024 | 沈砚与小满日常表情 | 街坊试映 |
| keepers.png | 1536 × 1024 | 阿梨、桂嫂、师傅、阿南 | 街头百味 |
| friends.png | 1536 × 1024 | 陶二响、曲小灯、邱喜鹊、老许 | 街头百味 |
| dishes.png | 2172 × 724 | 三样早点 | 街头百味 |
| dinner.png | 2172 × 724 | 其余三味吃食 | 街头百味 |
| covers.png | 1086 × 1448 | 漫画封面 | 街头百味 |
| portrait.png | 1086 × 1448 | 沈砚人物页与状态栏头像 | 菜单试映 |
| sprint.png | 2172 × 724 | 两排六帧急跑 | 街头百味 |
| ironFace.png | 1254 × 1254 | 铁杆教头头像 | 战斗 HUD 第三版 |
| ironTrainer.png | 1448 × 1086 | 教头持棍与出招 | 战斗 HUD 第三版 |
| ironReact.png | 1774 × 887 | 教头受击和被擒 | 战斗 HUD 第三版 |
| craneArt.png | 1672 × 941 | 守楼鹤影登场与头像 | 战斗 HUD 试映 |
| craneBoss.png | 1774 × 887 | 守楼鹤影出招 | 战斗 HUD 第三版 |
| alley.png | 1672 × 941 | 晒衣巷、木人桩与翻看漫画时的街底 | 本系列先前版本 |
| boxing.png | 1254 × 1254 | 十六个拳腿出手、转体与落地姿态 | 街坊版新增 |
| cast.png | 1774 × 887 | 人物对白与头像原图 | 本系列先前版本 |
| charms.png | 1254 × 1254 | 饰品图集。16 格中的 14 个用于当前物品 | 街坊版新增 |
| cover.png | 1672 × 941 | 早期标题与行脚册的远山、江城和红带沈砚 | 本系列先前版本 |
| dawn.png | 1672 × 941 | 终章真结局的清晨画面 | 街坊版新增 |
| duel.png | 1254 × 1254 | 棍手、纸影、鹤影等应战和浮空姿态 | 本系列先前版本 |
| embers.png | 1774 × 887 | 火焰、电弧、指力、冲击等逐格光效 | 本系列先前版本 |
| foodlane.png | 1672 × 941 | 户部巷、戏台与第四期侠报的街底 | 本系列先前版本 |
| hero.png | 1254 × 1254 | 主角基础行动和跳跃精灵 | 本系列先前版本 |
| items.png | 1448 × 1086 | 食品、书、餐盒等随身物品 | 本系列先前版本 |
| loopend.png | 1672 × 941 | 终章假结局的回环画面 | 街坊版新增 |
| market.png | 1672 × 941 | 司门口、汤铺、山路与摊位 | 本系列先前版本 |
| masks.png | 1230 × 1278 | 面具对手与首领头像、战姿 | 本系列先前版本 |
| motion.png | 1254 × 1254 | 升龙、指法、空中技与施放姿态 | 本系列先前版本 |
| negative.png | 1254 × 1254 | 南光照相馆第一卷原画《散场前七分钟》 | 街坊版新增 |
| neighbors.png | 1774 × 887 | 街坊角色立姿与对话 | 本系列先前版本 |
| next.png | 1774 × 887 | 后续城市车票示意图，未实装为地图 | 本系列先前版本 |
| pier.png | 1672 × 941 | 江汉关与钟楼前的日落 | 本系列先前版本 |
| qin.png | 1672 × 941 | 古琴台、月湖、柳树、亭子 | 本系列先前版本 |
| red.png | 1672 × 941 | 黎黄陂路照相馆、穿门和唱片摊 | 本系列先前版本 |
| rooms.png | 1672 × 941 | 四个内景分区。周记、漫画屋、录像厅与桂嫂藕汤 | 本系列先前版本 |
| sesame.png | 1672 × 941 | 拌面小游戏的热干面、葱花与芝麻酱 | 街坊版新增 |
| street.png | 1671 × 941 | 第一街过早街，招牌与纵深路口 | 本系列先前版本 |
| tech.png | 1536 × 1024 | 棍法、擒拿、地趟、跑动等动作 | 本系列先前版本 |
| tower.png | 1672 × 941 | 月下黄鹤楼与擂前石阶 | 本系列先前版本 |
| traffic.png | 1254 × 1254 | 出租、公交、警车和骑手 | 本系列先前版本 |
| wharf.png | 1672 × 941 | 汉阳桥埠、货仓和雨中渡船 | 本系列先前版本 |
| wing.png | 1254 × 1254 | 纸鹤振翼。游街、归鹤和第四期侠报 | 街坊版新增 |

## 画街和画人

- 人物基本画布按逻辑空间 960 × 540 来看，Canvas 实际画布 1536 × 864。角色地面占点为 x、y，离地以 z 另计。碰撞看脚下位置与出手轨迹，宽袖和头发不扩大受击区。不能把一个横截面缩放当成跳跃。
- 沈砚的黑发、发带、短褂、青绿布腰带、拳缠和深色绑腿需要跨动作保持统一。普通拳要能读出腰转、先后手和收拳。飞腿先验脚下锚点，再验肩胯和落点。出招同方向移动时避免长发忽长忽短。
- 路面的最深处分配给招牌、门楣、摊位和驻足点。招牌能读出目的地即可，入口无需悬浮箭头。对齐背景门时用台阶、明暗或摊位空隙引导。看地面“往某地”字样可找到 S 方向的通道。
- 新增原画放 art。图集的裁切矩形和锚点优先查 src/sprites.js 的 rects 及其扩展。外景实际宽度和门位查 src/world.js、src/signs.js 与 data/doors.csv。新增场景时检查画布两端和面向背景、面向前景两种走法。
- 关键动作可先在漫画试读看帧，再在木人桩、贴墙、同招群倒验证。试读时的姿态和命中来自 data/motions.json。改变动作、初始装备或计算时序后运行 node tools/catalog.cjs。同步检查照相馆版心以及街头画架。
- 贴图更新不必手动删除缓存。PNG 或 WebP 校验值变化时，构建器对该项回退至 PNG。可选用 node tools/compress.cjs 重新生成缓存。实装使用的定位和图集切分以程序为准，创作提示中的建议尺寸可能与最终稿不同。
- 街上掉落的元宝由 `src/economy.js` 按像素图画。不刻字，亮金色，宽约 31.5。左上角余额仍用饰品图集里的叠铜钱。

## 本轮七份原始创作提示

由图像生成工具制作。下文保留英文以便继续迭代。可直接复用包中的成品，重建项目不需要再次生成。

### boxing.png

Use the provided sprite sheet of OUR ORIGINAL fighter as a precise character reference. Make a NEW 4x4 animation sprite sheet of him. Authentic bespoke Chinese arcade pixel art. Transparent alpha channel background, no visible dividers no text no shadows no scenery no effects. Exactly 16 full body sprites, four across and four down, EVENLY SPACED INDIVIDUAL CELLS, square sheet, each sprite fully inside its cell with comfortable transparent margins on all sides, no contact between any head hair or shoes. Character must be identical to reference: a young man with long black ponytail, red headband and long tails, dark red open jacket trimmed gold, white front, green sash, baggy charcoal pants, white leg wraps, black shoes, white wrapped forearms. Stays CONSISTENT SIZE in every cell. All face RIGHT. Side-on arcade brawler sprites, 2D pixel art, crisp clusters, thick black outline, bright highlights. High-quality expressive full body combat poses. No weapons. No magical elements. Each pose includes two clearly distinct legs, two arms and anatomically correct standing feet.
Top row 4 frames of a fast punching combo LEFT to RIGHT: 1 upright kung fu boxing guard, fists beside cheeks. 2 step in left jab fully extending one clenched fist toward the right. 3 coiled low weight on the back leg winds up a cross punch. 4 right cross punch hard and long with open shouting mouth, front knee bent, back leg stretched.
Second row: 1 low close stance with braced forearms in front. 2 a strong forward elbow strike toward right, arm bent, showing elbow in front. 3 dip into a forward shoulder press attack toward the right, head tucked both fists pulled back. 4 powerful follow-through of a shoulder charge, still standing, fists together.
Third row: 1 standing and cocking a knee high. 2 full extension horizontal side kick at waist height RIGHT, supporting leg on the floor. 3 back view of turning while balancing in a crouch on one foot. 4 leaping spinning heel kick with the extended heel turned rightward, back partly to camera.
Fourth row: 1 in air, body tilted forward punching downward RIGHT, with legs still tucked. 2 leaping knee strike forward. 3 falling back after taking a hard strike, feet up, knocked off balance, strong flinch. 4 landing on the ground on one knee and one hand facing RIGHT. Match the reference drawing style and the size of the heads on every row. Transparent background.

### charms.png

A square 4 by 4 grid sprite sheet with 16 distinct beautiful Chinese wuxia item icons. Premium handmade 90s RPG pixel art designed to read at tiny resolution. Each icon is centered in its own invisible square cell of exactly the same size. Aim for cell center points x=12.5%, 37.5%, 62.5%, 87.5% with y=12.5%, 37.5%, 62.5%, 87.5%. Large padding on EVERY side of each item. Transparent PNG with absolutely no backgrounds, no outlines of cells, no shadows, no text, no letters, no labels. Show the objects alone, rendered by an expert pixel artist using purposeful square pixel clusters and a narrow palette, crisp dark ink edge, oversized golden highlights, luminous saturated hues of Chinese red, jade greens, warm gold and rich blues. Intricate but readable clean silhouettes. All objects are inanimate, no characters. Each row 4 distinct objects, LEFT TO RIGHT in THIS EXACT ORDER.
Row 1: (1) a teal jade swallow pendant in the silhouette of a tiny flying swallow bird with a short red tassel, (2) a pair of dark indigo embroidered kung fu cloth shoes with white soles, (3) a perfectly circular flat pale milky jade ring with a red cord, (4) one square-holed antique gold coin tied to a tiny red Chinese lucky knot.
Row 2: (5) single luminous white crane feather with a gold tip, (6) a faceted cobalt blue water orb held in a tiny ornate brass mount, (7) a cubical green carved qilin lion seal with a red tassel, (8) a compact roll of weathered cream cloth hand-wraps with a red stripe.
Row 3: (9) tiny gold shrine bell with red braided cord, (10) a worn rectangular faded turquoise tram ticket with a punched hole and no letters, (11) a black vintage camera lens with cyan reflection, (12) a little radiant brass lotus oil lamp with real flame.
Row 4: (13) luminous circular turquoise jade bracelet with silver wave motif, (14) a blue-grey cuboid stone seal stamp with a carved tortoise handle, (15) two or three shiny round ancient Chinese gold coins with square holes in a tiny stack, (16) a special extra rare round brass medal embossed with a white crane with red crown and a turquoise rim.
Compose EXACTLY 4 horizontal rows each with EXACTLY 4 distinct objects, isolated cleanly spaced. Stay within each cell with 15 percent padding, no cropped objects. Square canvas.

### wing.png

Original hand-pixelled arcade special attack sprite sheet. Square sheet, FULLY TRANSPARENT ALPHA, no background, no text, no grid lines or shadows, no surrounding particles. Four large majestic Chinese red-crowned white cranes in flight, 2 columns by 2 rows of equal square cells. Chinese ink painting influence translated to confident bold pixel art. Four frames of the SAME beautiful luminous guardian bird animation, flying toward the RIGHT in fighting game side view. Body is proportionally small, long pointed black beak and red crown and black neck, long white wings with dramatic black inky tips and bright antique gold and jade outlines around white glowing feathers, strong silhouette, two dark long legs trailing behind and to the left. These are cranes, not swans. Hand-rendered feather detail in purposeful clusters like a late 90s arcade RPG, high contrast cream, black, amber, cyan edge. Each of the four sprites has to stay wholly inside its own equal 50% square quadrant, all tips, beaks, feet and wing edges visible and surrounded by transparent padding on every side; generous gap left between figures, important that they don't touch or overlap. 1 top-left crane facing right, coiled neck S-curve, gathering wings close to body before takeoff. 2 top-right crane lifting up towards the right with proud neck outstretched and wings powerfully raised above in a grand V. 3 bottom-left crane flying horizontally right at speed with wings fully extended in diagonal (one above and one below, wide striking silhouette). 4 bottom-right crane soaring up to the upper right with wings swept down and back, outstretched neck. Different hand-drawn animation poses, same crane. Keep every pixel of each bird comfortably within its own cell. No people. 2 x 2 layout on transparent alpha.

### sesame.png

New original in-game wide horizontal 16:9 background pixel art for the Chinese RPG "九渡", no text or UI whatsoever. Make a gorgeous meticulously crafted 32-bit Chinese pixel art composition in honey, tobacco, red, teal verdigris and warm darks. A hand-scattered dappled sunbeam from the top left, a cosy early-2000s Wuhan noodle stand by the window. Focal point ENTIRELY on left third centre: big charming steaming vintage white porcelain blue-rim bowl of hot dry noodles with sesame paste, diced red pickles, finely chopped green onions and dark brown chopsticks leaning to the upper left, still-life at a slight high angle on an old warm wood workbench; dish of chopped scallions, reusable glass of soymilk, a couple of spoons in a metal canister, vinegar and chilli oil jars grouped at far left; painterly soft-focus tiny pixelated shopfronts beyond the window at back left, golden slanting sunrise. Composition rule: the right 53% is quiet uninterrupted shadowed dark chestnut brown wooden counter, subtle dark wood grain, providing calm space for overlay buttons to be added later. No writing, signage, letters, graphic frames, menu, people, hands, or typography anywhere. Distinct deliberate crisp blocks of pixels at virtual resolution 520 x 292 upscaled cleanly with high-detail cluster shading. This is authentic pixel illustration for a high-end contemporary wuxia adventure game, looks tactile and lovingly art directed, no vector or photographic textures.

### negative.png

Original crisp pixel-art illustration, perfectly SQUARE 1:1, a complete believable 2003 keepsake snapshot from a Chinese martial arts RPG, an outdoor stage on the bank of a great river in Wuhan after a storm under striking tangerine sunset, melancholy but hopeful. Handmade rich 32-bit pixel illustration, expressive warm lantern glow vs deep teal shadows, bold pixel clusters, cinematic. A puzzling quiet still life, No text/letters. This will be used as a 3x3 jigsaw puzzle in the game and every one of the nine areas must have a distinct memorable detail with leading lines joining adjacent areas; seamless undivided single image without grid lines, margins, frames or paper borders. The top area has a folding red canopy at left, turning to glowing sky at centre with a small white flying egret, and distant multi-tiered yellow Wuhan pavilion on a wooded hill at right. Middle layer a riverside promenade with a group of a few tiny theatrical stagehands in ordinary blue shirts carrying a huge fabric white crane head prop in the centre of the picture over a rough wooden stage: clearly a prop held up by poles. The far river and sunset reflections gleam behind the performers, left to right, a sunlit ferry boat at right. The foreground occupies all of the bottom third: at left an old boxy black VHS camcorder on a three-leg tripod pointed at the workers, in the bottom center one vivid red long martial artist scarf blowing loose from a chair and trailing towards camera across the stage, and at the bottom right corner a small bright orange cat with a blue collar sitting on a big wooden speaker crate, looking at the performers. Distinct flat color pixel clusters, hand-authored, no photo, thick 1-2 pixel outlines. No typography, no interface, no logo, no panels. Square composition please.

### dawn.png

Make ONE new cinematic 16:9 widescreen pixel-art story still for our original game. Not a sprite sheet. Use the first reference only as the model sheet for our original young adult martial artist Shen Yan (a young man, long black high ponytail, slim red headband with red tails, vermilion jacket with gold trim, green sash, white hand wraps). Use the second image as the reference for the lighting, setting and authentic pixel-art style of our Wuhan noodle shop. Gorgeous detailed meticulously painted late-1990s 32-bit Chinese pixel artwork, crisp small square pixel clusters, visual-novel cinematic shot.
A gentle warm true ending at sunrise, a close over-the-shoulder two-shot from behind the diners sitting NEXT TO each other at a noodle-shop window, looking out toward the morning street and the river and distant arched bridge towers. The martial artist wearing his red jacket sits left of center, his red scarf droops softly down his back; he looks a little to the right, with a small relieved smile in profile, tired and human. On the right side his stage technician friend, an original young adult Chinese woman with a chin-length dark bob in a blue work jacket, quietly sits next to him and offers him an extra pair of wooden chopsticks. A steaming porcelain bowl of Wuhan hot dry noodles in front of each. The window is fogged with condensation except for a single small wiped clear circle of light which reveals a glimpse of a cheerful little ordinary market street outside, green leaves and a distant bridge. Honey light comes through the wet glass. A tiny orange cat perched on the outer windowsill. Mood tender, calm and hopeful. Balanced composition, focus faces upper middle. It is a single cohesive full-bleed illustration, full width. No numbers or readable signs, no UI, text, speech bubbles or borders. Carefully drawn hands.

### loopend.png

Make ONE original, beautifully composed atmospheric 16:9 widescreen hand-crafted Chinese 32-bit pixel-art cinematic still for the melancholy alternate ending of our original martial arts action RPG. See the first reference for the exact hero, the second reference for the rich detailed pixel illustration style. Not a sprite sheet or collage. An early Wuhan breakfast market after rain, just before blue dawn, viewed through an old noodle shop window with rain, surreal psychological urban folktale, melancholy wonder, rich deep teal blues pierced by glowing vermilion lanterns. Center-left a lonely young adult Chinese man, viewed from the back in a 3/4 view, in his red martial artist jacket with golden trim, green sash, long black high ponytail and red headband tails blowing to the left, bandaged white forearms, looking down the repeating arcaded old street that folds back into itself like a subtle infinity symbol. His hands are empty and relaxed. Orange paper lanterns, trolleybus cables, a glimpse of a distant dawn pagoda. The only bright yellow source is the fully open door of a little noodle shop right of center: through the steam, a kind older woman vendor in pale apron is offering two warm crossed bamboo chopsticks which cast a giant golden scissor-shaped shadow in the wet road. The faceless paper festival masks she is selling hang on a string on the right stall, too many, and repeat into the distance. Glossy reflections. The red hero is visibly by himself, quiet, unsure which way to go. No gore, no aggression, no text, signs or letters, no UI, no frames, no overlays. Evocative authentic Chinese wuxia slice-of-life with a strangely beautiful dream-loop quality, VERY detailed pixel clusters like reference 2 but starkly different scene, crisp on an imaginary 520 x 292 pixel grid. Cinematic composition, keep his face, shop vendor and interesting details in the middle upper two thirds of the overall frame so that future subtitles can fit.
