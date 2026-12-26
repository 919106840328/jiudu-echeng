# 街头百味 · 原画和取帧

本轮在项目已定的沈砚、街坊和街景上扩画。以下十二张 PNG 使用内置 imagegen 生成并保留原始尺寸。没有导入别的游戏的角色、贴图、字体、音乐或需署名的素材。完整构图和沿用资源见[美术圣经](../../docs/ART_BIBLE.md)、[人物原画](../lookdev-npc/ART.md)、[第三版 HUD](../lookdev-hud-03/ART.md)。

## 食单和动作

| 原画 | 尺寸 | 运行时用法 |
| --- | --- | --- |
| [dishes.png](dishes.png) | 2172 × 724 | 热干面、面窝、冰豆浆。横向三格 |
| [dinner.png](dinner.png) | 2172 × 724 | 三鲜豆皮、糯米鸡、排骨藕汤。原物件轮廓决定左右留白 |
| [breakfast.png](breakfast.png) | 1254 × 1254 | 三行早食，各有起手、入口和吃完三幅。每格 418 × 418 |
| [noodles.png](noodles.png) | 2172 × 724 | 热干面挑面、低头吃面、收筷的补画。早段使用这组三幅，末尾接早餐图集第一行收势 |
| [sprint.png](sprint.png) | 2172 × 724 | 第一排空手，第二排拎面。每排六帧，按移动距离换脚。左右共用镜像 |
| [supper.png](supper.png) | 1254 × 1254 | 三行夜宵，同一视距画食物、手、碗和表情 |

取图、食物分切边界、字和印章见 [illustrations.js](illustrations.js)。演出使用 1440 × 810 逻辑画幅。左侧人物允许发梢超出纸面，右侧先读菜名，再读实际回复和首尝收益。里程奖励和升级各占一行。打包只出现餐食，实际吃下才出现动作。跳过演出不会多扣钱。减少动效时画面停在收势，结果相同。

## 画册和街景

| 原画 | 尺寸 | 顺序与使用 |
| --- | --- | --- |
| [covers.png](covers.png) | 1086 × 1448 | 四行四列，按 `ledger.shelves` 排序。书名和装订由程序画，首学提示在书页下方 |
| [keepers.png](keepers.png) | 1536 × 1024 | 三列两行。上排阿梨三种神态，下排桂嫂、贺师傅、阿南 |
| [friends.png](friends.png) | 1536 × 1024 | 上排陶二响、曲小灯、邱师傅，下排老许、曲小灯笑、邱师傅举相机。表情索引可跨行 |
| [walkers.png](walkers.png) | 1448 × 1086 | 四列三行，每人四步，行距和脚底中心单独校准。行人只经过，不能接任务 |
| [shutters.png](shutters.png) | 1671 × 941 | 依据原画 [alley.png](../../art/alley.png) 补绘印铺闭门版本。恢复营业直接回到原景，再挂上红布与会武帖 |
| [landmarks.png](landmarks.png) | 1536 × 1024 | 九幅小景。依次为过早街、晒衣巷、江汉关、黎黄陂路、汉阳桥埠、古琴台、司门口、户部巷、黄鹤楼。房间附在所在街区上 |

- 人物半身像按 512 × 512 格管理。见 [districts.js](districts.js) 的角色表和 [street.js](../lookdev-npc/street.js) 的近景。说话人靠画面一侧，场景里只留对方的小人。
- 急跑取帧见 [landscape.js](landscape.js) 的 `rects.sprint`。六格分界为 0、380、735、1078、1490、1830、2172，髋部横坐标为 169、531、894、1271、1634、1999。上排从 0、下排从 362 开始，各高 351 像素，脚底跟随街面深度。减少动效时隐藏脚边的飞尘，保留原画换步。
- 街上人物和箱子按脚底排序。行人按步距换帧，战斗开始时让路。竹棍、借面账簿与碗、补好或破损的纸灯、散落的合照均在 [landscape.js](landscape.js) 绘制。战斗判定和交互坐标取独立数据。可交谈街坊的脚底和朝向固定。攻击动作靠近时淡化并轻微虚化，走远恢复。选「减少动效」时只改透明度。按 E 交谈时，底图取自当前街景，半身像固定在对白框旁。
- 画册中的九街小景按照 [districts.js](districts.js) 的方格排布。头像旁的小金箭头由 [landscape.js](landscape.js) 绘制，升级时短暂上浮后淡出。
- 画册内的擒首摔演示使用单独的 A2.3 播放实例，暂停和拖到下一帧均不接管街上的人物。其他招式沿用项目导出的动作帧。
- [screens](screens/) 是 1440 × 810 实机浏览器画面，由 [album.cjs](album.cjs) 以全尺寸 WebP 编码，仅用于说明与交接。战斗、演出和商店图含直达场景的测试样例。画面来自游戏本身。
- 可选发行压缩见 [compact.cjs](compact.cjs)。保留 PNG 母图，检查透明通道逐像素相等、尺寸不变、加权平均色差不超过每通道 5 级。构建器核对母图和缓存摘要，缺少或失效时改用原件。运行游戏不需要图像处理库。

## 原始生成描述

以下为各图集生成时的制作记录。游戏里的文字、按键、价格和招式编号以源码与 [catalog.json](catalog.json) 为准。

### sprint.png

参考项目自有的 [stroll.png](../lookdev-npc/stroll.png)。空手和拎面均使用整身独立原画。

```text
Draw a new TRANSPARENT sprite atlas for our original Chinese martial-arts RPG. Reference is our exact walking and noodle-carrying sprites of Shen Yan. This is its matching DASH RUN cycle. Produce the same hand-painted dark outline, ink-wash and finely shaded RPG sprite style as the reference, the exact same young man's face and proportions and height. Draw 12 fully separated FULL BODY sprites all sprinting towards the RIGHT, including entire flying headband and shoes. Wide 3:1 aspect ratio, EXACTLY TWO HORIZONTAL ROWS, SIX COLUMNS, six separate full figures per row. Clear fully transparent gutters and margin around every figure. Perfect regular rectangular layout. Transparent alpha background with nothing on the floor. No shadows, contact lines, trails, boxes, symbols, text or UI. Unique and unmistakable outfit of this reference: black tied ponytail, red headband with two ribbons streaming to the left, brick red short tunic gold trim, white cross collar, bandages on forearms, dark olive green belt tails with round jade buckle and brown pouch, charcoal baggy kung fu trousers, cream wrapped calves and black cloth shoes. Every cell a fast running pose, chest leaning forward 28 degrees, elbows bent, expressive knees and flight phases. Identical scale, head size and stable hip centers within every cell. His legs must alternate which one is in front. Athletic natural side profile exactly as in the reference. TOP ROW: Empty-handed six successive steps of a seamless side-view running animation. 1 NEAR leg forward at full stride stretching wide, far arm pumps ahead; 2 impact near foot under body and far heel kicked up high behind; 3 far knee up driven forward while near leg pushes off; 4 FAR leg reaches forward in flight at full stride, near arm pumps forward; 5 far foot grounded under hips and near heel up high behind; 6 near knee drives high forward while far foot toes off ground. BOTTOM ROW: exact same six running poses, same torso, but the runner carefully carries the same small cream paper lunch parcel tied with a red ribbon loop in his far hand in front of him as in the reference. In every one of the lower six cells keep the single parcel visible and its handle held, with the free arm moving on the near side. Keep the parcel small. No extra arms or fingers. This is a production atlas, clean edges and all 12 cells separated with air, including both ends of each row.
```

### breakfast.png

```text
Create an original sprite atlas for our Chinese wuxia RPG. A SQUARE, THREE BY THREE transparent PNG sprite sheet of NINE individual portrait illustrations, 3 columns 3 rows perfectly equal square cells, small clear gutters. Every frame features only the SAME adult hero Shen Yan in red from the top row of reference 1, shown in nine different eating poses. Same detailed painterly Chinese manhua look as reference 1, thick and fine ink lines, gouache brush, warm golden rim light. Slim athletic Chinese man aged 24, handsome black eyes, high tied black ponytail, red forehead ribbon and long ends, vermilion short sleeved jacket with gold key pattern trim, crossed ivory undershirt, white wrist wraps on BOTH hands. Big chest-up 3/4 view facing right, same camera same scale throughout, each chest cut straight at bottom of cell. Show hands and food very clearly, natural hands. No scene, no table, transparent around each isolated bust. Don't draw any other person. Use foods at top left of reference 2.
TOP ROW is a 3-frame eating animation for Wuhan sesame noodles. (1) holding full porcelain bowl and lifting long noodles with pair of wooden chopsticks high, looking down, (2) leaning forward to slurp a few of these noodles connecting his mouth, chopsticks and bowl with twinkling eyes, (3) leaning back smiling after eating, eyes closed, noodle bowl and chopsticks lowered.
MIDDLE ROW: Wuhan savory fried dough ring, a flat golden scallion fritter in a paper sleeve. (1) raising the golden crispy ring with scallion flecks, (2) taking a bite out of its edge, (3) chewing happily, ring lowered with one bite missing. No bowls in this row.
BOTTOM ROW: glass bottle of milky ivory soy drink with blue paper cap and red striped straw. (1) notices small glass bottle in hand (2) takes sip through straw from small bottle, (3) holds bottle low, happy relaxed sighing satisfied.
Nine distinct and isolated illustrations. Same clothing, hairstyle, anatomy and food scale within each row. Exactly 3x3. Equal dimensions. No writing, no typography, no grid lines, no decorations or backgrounds of any kind.
```

### supper.png

```text
Create a second original sheet in the same exact format as the first image. A SQUARE 3x3 transparent sprite atlas of NINE unique chest up portraits of our SAME black-haired Chinese martial artist in vermilion and gold jacket in new poses, at a night market eating dinner. Exactly 3 columns by 3 rows equal square cells. Dark expressive eyes, red headband and ribbon, high black ponytail, very handsome young adult man, ivory shirt, hands wrapped with white tape, warm gold rim lighting. Perfect same face and stunning gouache and ink coloring and adult proportions as ref1, side view facing right. Clothes and hands completely inside each cell, transparent margins, no other people. Do not draw any of the foods in the first image. Refer to top right and left half of second row of reference 2 for the new dishes.
TOP ROW THREE FRAMES of eating one yellow square Wuhan doupi snack: small fried rice cake with thin golden egg crust and scallions on top, held by hand in folded white paper. 1 man raises a little handheld square of golden doupi in RIGHT hand (screen LEFT) eyes widening at it, 2 bites one corner of it, 3 retains same hand with visible bite missing from square, cheeks full with a grin.
MIDDLE ROW: savory brown sticky rice in green lotus leaf. 1 holds wrapped rice in LEFT hand (screen RIGHT), right hand (screen LEFT) peels green leaf from top. 2 bites from top of the sticky rice, the leaf is pulled down. 3 smiles and wipes his mouth with the back of right hand as he savors the bite.
BOTTOM ROW: A small dark brown earthenware bowl of delicious lotus root pork soup held in both hands, no spoon, no chopsticks. 1 raises bowl and blows steam off the top, 2 tilts back the bowl with edge of bowl at lips, takes a drink with both hands on bowl, 3 lowers bowl and sighs happily, eyes closed.
Natural hands. Each row internally consistent, anatomy and number and position of arms must be consistent. No scenery, no writing, cut-out portraits with transparent clear background. Precisely three rows of three.
```

### noodles.png

```text
Draw a new original game sprite sequence based only on the NOODLE EATING hero in the TOP row of the reference image. A wide horizontal 3:1 transparent PNG with exactly THREE horizontally aligned, individually isolated chest-up illustrations, the same Chinese young adult male hero facing RIGHT. Three identical sized square cells, left, middle and right. NO other rows. No writing, table, scenery or background. Preserve cel-ink outlines, dark sculpted ponytail, golden highlights, high tied red headband, gold-trimmed red jacket, both hands wrapped with white tape, handsome adult face and expressive eyes exactly as reference. Equal size frames. The priority is movement continuity. Always in ALL THREE PANELS the hand holding chopsticks must be to the LEFT OF THE BOWL on the viewer's left, attached to the arm coming from the left sleeve. The other hand supporting bowl from UNDERNEATH always on viewer's right. Never change hands. Chopsticks point right from fist at left to noodles at right. Show the SAME white-and-blue porcelain bowl in every frame, stay close to pose and precise orientation of top middle cell of reference.
First portrait: chopstick hand on viewer's left holds up long sesame noodles at mouth height while looking eagerly at the noodles, mouth not yet touching. Second portrait: leaning forward and slurping noodles from the bowl, same grip and same hand, eyes slightly closed in contentment. Third portrait: one short noodle remains, lips pursed, looking up with a satisfied grin and eyes twinkling above the bowl. Make sure chopsticks held on left in all three. Only these 3 different moments of eating noodles. Isolated on transparent background, hair top fully visible, small margins between frames. Chest cut off at common baseline.
```

### dishes.png

```text
Make an original hand-painted inventory illustration sheet for the three Wuhan breakfast dishes in the first three cells at top left of reference 1. Reference 2 suggests our deluxe hand-inked, textural Chinese colored gouache style. No people, no figures, no words. Extremely wide horizontal 3:1 canvas with TRANSPARENT background. Show three separate, fully isolated groups, each entirely inside its own square with ample clear alpha margins. Exactly THREE drawings in ONE ROW. Each dish at a flattering slightly overhead three-quarter view, painted like a gorgeous illustrated vintage cookbook with exquisite attention to the glistening food, fluid sepia colored ink accents, loose watercolor and gouache highlights, on transparent alpha with VERY subtle drybrush contact shadows. Warm angled morning sunlight. No grid or scenery, absolutely no text.
On the LEFT a striking large blue-and-white porcelain bowl overflowing with tangled silky Chinese sesame noodles 热干面, very glossy caramel paste, a little heap of finely chopped scallions, diced pickled red radish and crushed peanuts in the center, pair of dark wood chopsticks balanced on rim, no broth or eggs.
In the MIDDLE a small low shallow woven bamboo draining tray with one whole golden deep fried flat Wuhan rice fritter with a small hole in the thin center and one broken into two thick crisp halves displaying fluffy white interior, sesame seeds and green scallion flecks, a folded unprinted greaseproof paper, a few crumbs. Not donuts.
On the RIGHT a wide clear glass bottle of pale ivory ice cold soymilk with condensation and a tattered light blue paper cap tied on with twine and one red-and-white striped straw at slight angle, a couple glistening ice cubes and scattered soybeans at the foot. No glass tumbler.
It's CRUCIAL that the images are isolated, centered at x=16.67%,50%,83.33% with equal sized individual cells, a common baseline. Each image should have at least 5% transparent clearance on all sides of its cell. No common surface.
```

### dinner.png

```text
Paint a second ORIGINAL food atlas matching the extremely wide 3:1 aspect ratio, lush hand-painted watercolor and gouache illustration style, materials, dry ink lines and layout of reference 1. EXACTLY THREE detailed dishes side by side in ONE HORIZONTAL ROW centered independently in square cells of an extra wide landscape image with empty transparent background (PNG). Leave a clear empty gutter on both sides of each dish. No people, no text, no extra dishes. The food to draw is only the three recipes at top right, bottom left of row two and second of row two in ref 2. Render those as painterly and evocative as ref 1.
LEFT: Three plump square pieces of golden pan-fried Wuhan doupi, glistening thin golden egg crepe on top of translucent sticky rice studded with bits of minced pork and mushrooms, vibrant chopped scallions sparkling on the top, arranged on one lovely blue-and-white rectangular porcelain plate.
MIDDLE: One serving of 糯米鸡 steamed glutinous rice with braised chicken chunks and mushrooms, opened from a broad green lotus-leaf wrapper unfolding like a flower, from slightly above, warm light.
RIGHT: Hubei slow cooked pork ribs and sliced lotus root soup in a deep red-brown earthenware clay pot with side handles, slices of pale lotus root with round holes, cracked pepper and scallions in a translucent amber broth with glinting highlights.
Equal item scale, on invisible surface, each totally visible. Wide 3:1 no crop no people.
```

### covers.png

```text
A master sheet of illustrated covers for a series of 16 distinct vintage Chinese martial arts comics, for an original Wuxia role-playing game. TOP PRIORITY exact 4 columns by 4 rows, sixteen equal vertical panels locked precisely edge to edge, no gaps, filling the whole vertical portrait canvas at aspect ratio 3:4. Not a picture of books. Each panel is FULL BLEED IMAGERY. No text, letters, labels, logos, lettering, no margins, no icons between panels. Book names will be typeset later. Bold art direction of hand-painted Chinese lianhuanhua, gestural dry-brush black ink and colorful silkscreen on tinted paper, cinematic near-to-far scale, vibrant bold colors, strong ink silhouettes, atmospheric layered landscapes of the Yangtze river city, dramatic perspectives. Outfit and coloring of our original adult Chinese hero in first reference, other original fighters in green or indigo silk, second reference bottom row comic hints at mood. Each panel has a different color palette, one iconic figure set against a striking season or atmospheric setting. Make the pose beautiful, powerful, anatomically convincing. Keep important details in the center of the cell.
ROW ONE left to right: 1) Red martial artist lunging with a big wrapped fist, orange sun. 2) Green fighter delivering spinning heel kick on rooftop, jade spirals. 3) Young man charging through foaming river waves with fist, cobalt splash. 4) A long flat beam of blue energy fired from a palm along golden river at dusk.
ROW TWO: 1) red martial artist leading with shoulder to break a mountain, jagged red and black cliff rock chips, large back shoulder seen close. 2) a brilliant golden extended index finger touches a point of light in dark navy night, sparks, yellow moon behind. 3) airborne martial artist twirling in a white whirlwind, bottle green bamboo leaves. 4) silhouette of two consecutive flying kicks, violet sky and golden lightning over bridge.
ROW THREE: 1) Fist crashing down from sky, comet trails, scarlet clouds. 2) Young hero leaping feet-forward to skim across water, water splashing on foot, turquoise. 3) acrobatic black-haired figure in cinnabar suspended in the air with two swallows against pale moon. 4) diving kick in white lightning and indigo storm at night.
ROW FOUR: 1) fast green-clad figure dashing through white-walled Chinese alley. 2) blue luminous energy sphere between palms, dark ink background with face. 3) wide blue tidal wave unleashed by a warrior on cliff. 4) red and gold sunbeam piercing from one extended finger in deep orange sunset.
Ensure each of the 16 cover paintings is a separate world in the precise 4 x 4 grid, without writing.
```

### keepers.png

```text
Generate a NEW atlas of SIX independent transparent PNG waist-up portraits for our Chinese martial arts game. Reference 1 IS THE EXACT ART STYLE AND GRID. Do not draw the characters from reference 1, only these people from reference 2. 3 columns by 2 rows. Overall aspect horizontal 3:2, each cell square, with transparent gutters around each bust, chest cut straight across the bottom as in ref 1. Natural adult proportions of Chinese faces, dark real ink contours, dusty gouache colors, paper texture on clothing, glorious warm rim light, same detail as the first picture. Each one looks LEFT, turns a little toward camera. Large expressive eyes and hands, readable acting. No scenery, absolutely no text or numbers, no empty cells, each character one and only one bust. No overlap across cells.
TOP ROW ALL THREE show the SAME comics shop owner A-Li from top row second from left in ref2. A Chinese woman aged 24 with cute round wire glasses, straight black chin length bob haircut with bangs, lavender short sleeve tee and cream canvas shoulder bag, holding a small open yellow wuxia comic. First bust looks up cheerfully from her comic and smiles, second bust demonstrates a kung fu fist on her free hand with a teasing smile, third bust thoughtfully pushing her glasses up and raising an eyebrow. Full hair silhouette framed inside every cell.
BOTTOM LEFT ONLY: a motherly older Chinese cook with a graying bun, blue blouse with peach flowers, pink apron, towel on shoulder, ladle in hand, eyes smiling (ref 2 lower row second).
BOTTOM CENTER ONLY: the wise elderly merchant in a dark green brocade mandarin jacket and round spectacles, white hair and mustache and beard, holding up a small jade pendant with red tassel, kindly smile (ref2 lower third).
BOTTOM RIGHT ONLY: Chinese young adult video store clerk wearing orange tee shirt, gray-green vest, yellow headphones and playful grin, holding up a VHS video in one hand (ref2 bottom left).
No cutoffs at the top or sides of any cell. Make it look hand inked and painted, not pixel art. Transparent alpha PNG.
```

### friends.png

```text
A new atlas of precisely SIX illustrated character busts for a Chinese RPG, 3 columns and 2 rows equal square cells. Use reference 1 for precise ART DIRECTION, warm hand-painted graphic look, close scale of faces, transparency, and EXACT GRID. Do NOT draw the figures from ref1. Instead draw the first THREE people from reference 2, and the old man in blue from top right of reference 3. Draw the same adult faces and costumes as ref2 and 3 but in the majestic and expressive hand-inked Chinese manhua illustration look of ref1. Rich gouache, dark ink contours, amber rim highlights, intricate detail, warm complexions. Transparent background, no scene, no text or watermark. Each individual looks towards LEFT and fills their own square down to chest. All heads and hands within their cell and a small margin to spare.
TOP LEFT: laughing Chinese young male watchmaker with pompadour dark haircut, bronze goggles on his forehead, dark teal mechanic vest, raises a little brass alarm clock in his hand. TOP CENTER: lovely elegant young adult Chinese lantern maker in dark red floral head scarf gold jewelry dark red Chinese brocade dress with gold embroidery, holding up a little glowing red festival lantern by its handle. TOP RIGHT: elegant Chinese older woman photographer with wavy silver gray bob hair, golden earrings, beige trenchcoat over rusty orange turtleneck holding black and silver vintage manual camera in her two hands. These three from ref2.
BOTTOM LEFT: elderly Chinese ferryman with a kind grin, salt and pepper beard, blue cloth cap, blue workman's shirt, white towel draped around his neck and coil of rope, wooden flute (top right of reference 3). BOTTOM CENTER: Same woman lantern maker from top center, one eyebrow up, happy mischievous smile, holding up one finger, other hand behind her back. BOTTOM RIGHT: same silver haired lady photographer from top right squinting through her camera's viewfinder, left hand adjusting lens.
Exactly 6 individual portraits, three above, three below, separate transparent gutters, side by side, rectangular 3:2 sheet.
```

### walkers.png

```text
An original 2D side-scrolling Chinese RPG game sprite sheet. Same small painted ink and paper pixel game style, line weight, colors, head to body scale, clean edges as the reference image, but invent new adult passerby characters. Wide landscape aspect 16:9. This is a walk cycle atlas with EXACTLY 3 ROWS BY 4 COLUMNS (12 separate isolated FULL BODY sprites, 4 human poses on each of three rows). Each cell upright, equal width, same scale and foot baseline throughout each row. Leave clear horizontal and vertical gutters and space around every figure. EMPTY TRANSPARENT BACKGROUND. NO TEXT, NO SHADOWS OR FLOOR. No scene. Draw natural sequential frames from side as each person walks towards RIGHT, never facing the viewer. No cropping the heads, shoes, or bags.
TOP ROW, four full body drawings of the same adult young female journalist with short black hair, straw sun hat with brown ribbon and teal-green calf-length linen skirt, simple cream half-sleeve blouse and black flats, dark brown satchel, walking. Frame 1 left leg in front and right arm forward, feet apart. 2 passing, feet close together, trailing heel lifted. 3 right leg leading, left arm forward, feet apart. 4 passing other foot.
MIDDLE ROW, same four phases of the walk cycle but a middle aged bald Chinese man in blue short sleeve mandarin collar shirt, dark loose trousers and cloth shoes, carrying a bamboo pole over his shoulder with two dangling small baskets of oranges, pole completely WITHIN the cell.
BOTTOM ROW, four frames of a young Chinese adult worker in navy cap, white shirt with rolled sleeves, dark teal work overalls tucked in, brown boots, holding a closed red umbrella at his side and walking briskly to the right. Same four phases.
Very readable black outlines and beautiful lush painted detail and texture, individual poses separated. Exactly four figures per row equal spacing, three rows total. Every sprite isolated on transparent background.
```

### shutters.png

```text
Edit this exact landscape background for an alternate game state: before the print shop opens. Same 16:9 exact camera, framing and composition. Keep the image exactly as it is except for the green print shop at left and a tiny cat. The green print shop is now CLOSED. Close both weathered jade-green hinged doors fully together and fasten them with a worn brass padlock, faded green wood panels below frosted divided glass, darkened interior with no lit lamp. Remove the crates, boxes, merchandise, stand and books outside that shop, it is all packed away inside. Uninterrupted pavement leading to the locked doors. Keep the identical arched fanlight of the original image, the brickwork, shadows and street lighting. No writing, no people, no sign, no vehicle, no added props. Remove only the small orange cat on top of the wall (will be animated separately in this game). Everything else remains strictly unchanged including all clothes, sky, wall posters, arch, plum tree, power pole, flags and martial arts wooden post at the right. Empty pavement along bottom. Preserve the beautiful 2D traditional hand inked gouache and fine pixel painting style, light and color.
```

### landmarks.png

```text
Create a completely new ORIGINAL atlas of 9 small LANDMARK SPOT ILLUSTRATIONS for the illustrated journal map in my Chinese martial arts adventure game, based on our own attached street scenery. Do not show a screenshot of a map or a grid. An atlas of separate location icons with completely transparent ALPHA BACKGROUND, arranged in EXACTLY THREE ROWS OF THREE separate vignettes in a landscape 3:2 image. Each little drawing occupies the center of one 3:2 cell with generous transparent margins of 10% along every edge. Must not touch. No typography, letters, Chinese characters, numbers, frames, cards, signs with words, map markers, UI, people or background. No captions. Ground hatches only, no solid base platforms. Mostly front views, subtly from above, like pen-and-ink spots in a beautiful 1930s Chinese travel diary. Ink outline in deep black-brown with bold confident brush silhouettes readable at very small size, a handful of elegant muted watercolor washes of vermilion, muted jade and ochre. Lively, intimate, collectible. Design every silhouette to be very different. Isolated on transparent.
Top row LEFT, a single steaming breakfast noodle stand with ruby red awning, gray tiled roof, large boiling pot emitting steam, bench with two stools and two large bowls, NO writing at all. Top row MIDDLE, simple old brick alley gateway with a humble round arch, deep BLUE laundry and white undershirt flutter on a clothesline across the top, a little orange cat. Top row RIGHT, a distinctive yellow stone European old river port customs building in Wuhan with the famous clock face and tall square clock tower at its center, by a small railing.
Middle row LEFT, a rich red brick French colonial photographer shop facade with striped awning, a single antique large format camera on a tripod and an arch on the RIGHT. Middle row CENTER, steel green Yangtze truss bridge on a concrete pier, moored small river ferry under the bridge on a few lines of ink water. Middle row RIGHT, dainty traditional open Chinese lakeside music pavilion with slender vermilion columns and green curved roof, instrument table, two lotus leaves, fernlike willow branch.
Bottom row LEFT, night market stairway going into the distance, glowing small golden and pink lanterns between a red canopied soup stall and a jade parasol of an ornament stall. Bottom row MIDDLE, street opera stage, red theatre curtains, a single red and white Chinese opera mask suspended centrally under the tiled eave, two giant golden bamboo steamers at the side. Bottom row RIGHT, five-tiered Yellow Crane Tower of Wuhan alone in all its golden glory, very graceful flared eaves, flight of two white cranes. No text. Keep every landmark uncropped with generous clean transparent gutters and margins all around.
```
