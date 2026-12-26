# 《一碗带走》原画记录

本轮使用内置 imagegen，参考项目已有角色原画生成三个透明 PNG。原始文件保留在本目录，运行时从图集中取帧。无外部字体、图库、模型包或需要署名的素材。颜色与排版见[美术圣经](../../docs/ART_BIBLE.md)。

| 文件 | 用途 | 母图 |
| --- | --- | --- |
| [locals.png](locals.png) | 上排周姨迎客、递面、想事情。下排阿旗招呼、递袋、竖拇指 | [开场表情](../lookdev-opening/faces.png)、[周姨](../../art/neighbors.png)、[阿旗](../../art/cast.png) |
| [quiet.png](quiet.png) | 上排沈砚笑、侧耳问、挥手。下排余小满抬头、低头听录音、掩嘴笑 | [开场表情](../lookdev-opening/faces.png) |
| [stroll.png](stroll.png) | 空手与拎面袋两组各五帧 | [原版沈砚](../../art/hero.png) |

半身图 1536 × 1024，三列两行。以每格左上为原点，向右留 1 像素再取 510 × 505。人物从下沿入画，右侧人物朝左看，沈砚朝右看。逗猫时还用原开场沈砚的笑脸。名签按人绑定，阿旗试用配送箱的深绿 `#396052`。

步行图 1672 × 941。上排依次为站定、迈步、收脚、换步、收脚。下排同序，红绳与袋子随手移动。上排从左至右的脚底横坐标为 175、518、846、1188、1520，底边 y=439。下排以相同横坐标取脚底，底边 y=914。裁切框见 [street.js](street.js) 的 `walkCells`。每前进 43 个画面单位切一次步态。站定时脚下影子不随呼吸上下跳。

## 原始生成说明

### 周姨和阿旗

```text
Create a new perfectly aligned sprite atlas for a Chinese martial arts RPG visual novel, a PNG with TRANSPARENT background. Reference 1 is the precise ART STYLE, SCALE, golden rim light and grid layout to use. Do NOT draw the people in ref 1. Only use the characters specified in refs 2 and 3. 3 columns by 2 rows, exactly SIX separate portrait busts on transparent alpha, each bust fully isolated, clear transparent gutters. Total sheet horizontal 3:2. NO scenery, NO text numbers borders shadows labels or effects. Each character has black ink contour, sophisticated colored painterly ink and gouache manhua of reference 1, dark expressive eyes, cel shadows, beautiful golden rim light. Hand-painted, textured. Very expressive individual reactions, detailed adult faces, from chest up, no chibi, all faces LARGE. Keep same sizes and camera distance. All faces looking to the LEFT of the canvas, 3/4 view.
TOP ROW left to right: all three of the SAME plump endearing middle aged Chinese auntie Zhou from TOP LEFT of reference 2, warm round cheeks, black hair in a large bun, little gold stud earrings, vermilion short-sleeve Chinese blouse with small cream flowers and a tan apron. (1) Leaning forward with a warm welcoming open-eyed smile, (2) beaming with laughter eyes closed offering a painted blue and white bowl of hot noodles with chopsticks, (3) concerned, one brow raised thoughtfully, hand on her chin, mouth slightly open talking.
BOTTOM ROW left to right: all three of the SAME adult young male delivery rider Aqi from TOP FAR RIGHT of reference 3. Short black hair under a distinctive golden yellow motorcycle helmet, clear half visor up, black chinstrap, sporty zip up navy orange and white jacket and green delivery backpack. (1) looking slightly rushed, flustered but friendly, small sweat drop on his temple, one hand raised to greet someone on left, (2) optimistic sincere smile, one hand holding the strap of his pack, offering a small white paper takeout bag tied with a red string, (3) big relieved grin eyes closed, giving a thumbs up. Both characters should be unmistakably Chinese, beautiful, readable expressive faces. NO text. Identical outfits across each row. Exactly six isolated portraits, no other people.
```

### 沈砚和小满

```text
Draw a NEW SET of SIX different, gentle conversational gestures for the two original Chinese RPG protagonists in reference image 1. Same style and clothing and faces, but completely new poses and expressions. They are talking on a street. No scenery, TRANSPARENT BACKGROUND. A perfect horizontal 3:2 sprite atlas with a grid of three columns and two rows, 6 isolated chest-up busts centered in square cells with transparent gutters on all four sides. No overlap, no shadows, no text letters or labels. Warm golden rim light, colored hand-painted gouache, traditional expressive dark ink outlines, detailed adult Chinese manhua. SAME SCALE as the reference, faces large and eyes expressive. No chibi. Natural and subtle acting.
TOP ROW: THREE of the SAME adult male Shen from top row of ref1, in red jacket with gold edging and white shirt, red headband, long black ponytail, bandage wraps. ALL three in three-quarter view facing RIGHT. (1) Gently smiling with closed mouth, relaxed shoulders, hands down. (2) Thoughtful, leaning forward, paying attention, brows slightly raised, quietly asking a question, one hand lightly touching his chin. (3) Smiling softly, lifting a bandaged open hand in a wave hello with palm facing away from him.
BOTTOM ROW: THREE of the SAME young adult woman Yu from bottom row of ref1, loose curled dark brown ponytail tied with ivory scrunchie, ochre yellow carpenter's pencil behind ear, soft indigo blue denim work jacket, white undershirt, brown toolbelt strap. ALL THREE facing LEFT in three quarter view. (1) A quiet smile with closed mouth, looking up to the left. (2) Concentrating, looking DOWN tenderly at a little black vintage cassette recorder held in both hands. (3) Suppressing a laugh, one hand half covering her mouth, eyes joyful. No earphones. Each character rests on the bottom edge of their own square cell. Keep clear air between ALL SIX separate busts, including between the two rows.
```

### 沈砚步行

```text
Create a precise SPRITE SHEET of ten isolated game sprites, equal size spaced cells of 5 columns by 2 rows. Horizontal 16:9, transparent background, NO shadows, labels, text, borders, scenery or effects. All ten sprites are the SAME original adult martial artist Shen in the reference image. Match the reference image's exact costume, head shape, height, chunky 4.6-head tall proportions, sharp detailed black contoured Chinese manhua pixel-art cel shading. Full body from tip of black ponytail to bottoms of black slippers. Thick black tousled locks, high ponytail, long scarlet headband flying left, red tunic with gold trim, ivory undershirt, bandaged forearms, green sash and brass gourd on his hip, dark billowy navy trousers, ivory shin wraps. 3/4 profile always looking RIGHT. He is walking around town, relaxed, cheerful and at ease, not fighting. Each sprite fully visible including feet and hair with clear transparent gutters all around each sprite. Identical scale and level foot baseline along each row. No overlap.
TOP ROW exactly FIVE frames from LEFT TO RIGHT: 1. Standing at ease, relaxed smile, hands open relaxed at sides, feet a little apart. 2. walking facing right, long stride, far leg forward with heel contact, near arm forward; 3. the next step of a walk, legs passing under the torso, back foot lifted. 4. opposite long stride, near leg forward with heel contact, near arm swinging backwards; 5. next passing step, other leg is behind with foot lifted, look relaxed.
BOTTOM ROW exactly the SAME five poses in SAME order, except he is now carrying a SMALL cream paper takeout bag tied with a red ribbon dangling from the fingers of his front hand, held at hip height out in front of him in ALL FIVE figures in the bottom row. Make sure BOTH FEET remain fully visible in every cell. All characters face RIGHT.
```
