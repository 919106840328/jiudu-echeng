# A2.3　抓打原画

本轮使用内置 imagegen，以《拳过九渡》项目现有角色为参考生成四张透明图集。下表的 42 张原画都用于试映。主角的手掌与小兵的头饰共用接触点，便于检查左右朝向和各兵种之间的对齐。原图完整保存，裁切、落脚点和掌心位置见源码包内的 figures.js。

| 图集 | 帧数 | 动作 |
| --- | ---: | --- |
| [hold23.png](../../art/hold23.png) | 12 | 沈砚扣首、收拳、短拳击腹、抬肘和拖步 |
| [elbow23.png](../../art/elbow23.png) | 6 | 沈砚抬肩、压肘、下沉与随势收力 |
| [hurt23.png](../../art/hurt23.png) | 12 | 纸面、棍手、青衣被扣住、弓身、被拉起和受压 |
| [drag23.png](../../art/drag23.png) | 12 | 三种小兵试图扳手、抵脚和踉跄跟步 |

膝撞、转身摔、撞墙和补拳沿用 A2.2 的 [shenyan.png](../../art/shenyan.png)、[bridge.png](../../art/bridge.png) 和 [receivers.png](../../art/receivers.png)，实际采用其中 28 张。试映共用 70 张抓打与受击姿势。点「动作慢放」，选「短拳」或「压肘」后再切换兵种，可直接对照命中姿态。

## 本轮原画生成提示词

### 扣首、短拳和拖步

```text
Paint a NEW transparent game sprite sheet of the same original adult male martial artist Shen Yan as in the two reference images, in 12 new poses for a clinch combo. EXACTLY 4 COLUMNS x 3 ROWS landscape 4:3 canvas, one isolated full-body sprite centered within each equal square cell. Equal scale and head size across all 12, ample transparent space between sprites, even blank gutters. Entire shoes, fingers and flowing hair visible. Only ONE man per cell, identical character in every cell. Match reference artwork and costume exactly: compact heroic 5-head proportions, polished Chinese arcade brawler game sprites with a fine ink outline, textured cel shadows, red hair ribbon trailing LEFT, black high ponytail, brick red short open jacket with golden borders, white crossover shirt, jade green belt and round jade buckle, small gourd, charcoal-purple baggy pants, white shin and forearm wraps, black cloth shoes. Transparent background, NO floor, no shadow, no fx, no numbers, no text, no frame lines.
IMPORTANT: Face screen RIGHT in all poses. A fixed unseen opponent is held ON HIS RIGHT. His FAR arm always reaches out towards screen RIGHT with a downward curved OPEN GRASPING HAND around chest level, gripping the top of an invisible head. The NEAR arm does the attack. Both arms are visible and distinct. No opponent is drawn. Draw forceful natural anatomical poses. 
TOP row 4 poses: short PUNCH to the BELLY under an extended gripping arm. 1. Standing knees flexed, one arm reaches out with fingers curved down, free fist near waist ready. 2. Winds up by twisting and drawing near fist way back to left hip, torso pulls back, far hand still reaches right. 3. Lunging forward with SHORT compact hard punch, near fist horizontal at waist height thrust to screen RIGHT underneath the other hand, stern face. 4. Follows through, leaning forward, fist fully extended at belly level and shoulder into it, maintain high grab with other hand.
MIDDLE row 4 poses: A fierce DOWNWARD ELBOW SMASH with the near-side arm, while the other hand reaches right. 1. pulls the bent near arm up across his chest, near fist by cheek. 2. Elbow raised VERY HIGH OVER HIS HEAD in windup, near arm tightly folded, near fist behind ear, far hand open reaching to right. 3. Elbow swings DOWN in front of face, bent arm, elbow leading to right at chest height, fist still by own neck. 4. Follow through deep squat leaning forward and DOWN with ELBOW point driving down in front of belly, wrist and fist folded back to chest, sharp downward motion. 
BOTTOM row 4 frames of WALK CYCLE dragging an invisible captive toward RIGHT. ALWAYS reach with open curved grabbing hand extended to screen RIGHT at chest height. Strong forward pulling stride. 1. long stride near foot forward heel strikes ground in front and far leg extended behind. 2. weight forward, feet crossing as rear foot lifts under hips. 3. opposite stride far foot forward near leg back, leaning and bracing. 4. opposite leg passing pose, near leg lifts and knee swings forward, one shoe on ground. 
Absolutely no other people, no effects, no decor, the 12 clean isolated sprites on actual transparent alpha. Do not copy previous poses.
```

### 压肘

```text
Paint a precise hand-drawn game sprite atlas: six NEW key poses for a committed downward elbow smash to the right. Transparent PNG, wide 3:2 canvas, exactly 3 columns by 2 rows, SIX full body drawings. Same hero as the reference sheets, ONE isolated figure per equal square cell with generous transparent gutters, frame to frame constant face and body size. All facing screen RIGHT. Render in exactly the same detailed inked 2D game sprite style, compact 5 head heroic proportions, warm highlights, dark ink contours. Adult Chinese martial artist with red hair ribbons streaming to the left, black high ponytail, short red jacket with gold trim, white crossover shirt, round jade belt buckle, jade sash, dark baggy pants, white shin and forearm wraps, black cloth shoes. DO NOT draw another person, effects, prop, text, frame lines, numbers, shadows or floor. True transparent background.
ALL SIX poses are DIFFERENT phases of a DOWNWARD ELBOW ATTACK. Think a descending Muay Thai elbow. An unseen adversary stands off canvas to screen RIGHT, all six poses face right. The arm nearest the camera forms a very acute V, elbow pointing forward out past his face toward the RIGHT edge, fist near his own ear or opposite collarbone. The elbow, NOT A FIST, is the leading striking point. Keep elbows anatomically bent, do not punch. Opposite arm holds unseen opponent to the right. Wide braced stance. All six full bodies with both feet on the ground.
Top left: anticipates, twists winding up sleeve bent, fist at face, other hand grasping out to right. Top middle: leans back, elbow pointing HIGH into the air, fist behind his head, arm coiled for huge elbow smash. Top right: leans forward, elbow swinging FORWARD level with eyes and already past his nose, elbow points to right, wrapped forearm tucked across his body and fist on his left shoulder.
Bottom left CONTACT: deep forward lunge toward RIGHT, fully rotated torso, shoulder and ELBOW THRUST FAR OUT past his head as far to the RIGHT as possible, elbow leading at shoulder height, fist against own neck, far arm extended out grabbing. Bottom middle IMPACT: drops his weight onto bent front knee, drives his elbow diagonally DOWN-RIGHT far forward and down in front of his face, back leg extended, sharply bent arm and wrapped fist drawn back to own chest. Bottom right: DEEP FOLLOW THROUGH. torso folded strongly forward looking down, very low wide lunge, elbow out front at front knee height POINTED DOWN into the ground in front of him. Keep the hero recognizable across all 6 poses. Preserve the separate silhouettes. Transparent alpha background.
```

### 小兵受击

```text
Draw a brand NEW transparent sprite sheet of the same original adult enemy fighters from the first model sheet for a 2D Chinese beat-em-up game. Use second reference for clothing detail only. Exactly 4 columns by 3 rows, landscape 4:3 canvas. All 12 sprites facing LEFT, FEET ON GROUND. One complete isolated man per equal square cell. All rows perform the same four poses in sequence. Blank transparent gutters everywhere, ample spacing, equal scale. Clean ink outlines, textured fabric, rich warm rim light, high contrast cel shading, compact 5-head adult anatomy. The only visible people are the costumed masked men. No attacker or hands from outside, no effects. 
TOP row exactly four poses of dark indigo hooded fighter with FULL WHITE OVAL MASK with red face markings, flowing navy scarf and green belt as in first reference. MIDDLE row 4 poses only of muscular maroon sleeveless man in CONICAL STRAW HAT with yellow bird mask, white arm wraps, holds a short wooden baton. BOTTOM row 4 poses only of teal-robed fighter with WHITE folded-paper ORIGAMI bird mask and dark flowing hair. All wear wrapped shins and dark shoes. All faces covered; preserve hat or mask, exact character colors and costume of reference across the entire row. Completely omit winged boss.
4 distinct FULL BODY REACTION drawings in each row, each man is being held by an invisible opponent on the left, all remain standing or kneeling ON THE GROUND, feet still visible. Head low on LEFT, rump RIGHT. 
COLUMN 1. Restrained idle: facing left, feet braced apart, stooped forward from waist towards LEFT, head tipped down at left, arms hanging down. 
COLUMN 2. Short punch into stomach reaction: extreme C-shaped fold facing LEFT, clutch stomach tightly with BOTH elbows pulled in, hips rear back RIGHT, knees buckle, feet slide apart but both shoes still touch ground. Painful compression. 
COLUMN 3. Yanked up by collar: facing LEFT still leaning forward, chest and head raised higher as if pulled up suddenly, arms recoiling to sides, weight lifted onto toes, staggered stance, trailing cape lifts in air. 
COLUMN 4. Slammed down by an invisible heavy elbow to upper back: forced onto ONE KNEE, back nearly horizontal, head hanging LOW LEFT, one hand visibly planted flat down on the ground, other knee raised, robe and hair sweep upward. Make this silhouette very low like a three-point landing. NO falling or airborne poses.
Absolutely no objects around them, no text, no writing or boxes or shadows, no FX. Real alpha background.
```

### 小兵挣扎

```text
Draw a NEW set of 12 full body game sprites of the three original masked fighters in model sheet 1, all being dragged while struggling. Use second reference for clothing detail only. A 4:3 landscape transparent atlas, EXACTLY FOUR COLUMNS x THREE ROWS, square equal cells, ONE isolated adult masked man per cell centered horizontally isolated from neighboring sprites. All heads to LEFT, feet below and trailing to RIGHT, all are walking, view in strict left profile. Preserve colors and character designs. Fine dark ink contour, beautiful detailed textured cel shading and compact 5-head proportions of the reference. Ample transparent gutters, entire bodies with shoes and flowing cloth. 
ROW 1: ONLY the dark navy hooded man with full WHITE OVAL MASK with red markings, flowing indigo hood and green belt. ROW 2: ONLY the sleeveless muscular maroon man with broad CONICAL STRAW HAT and yellow bird mask, white wrapped arms, holding the single short wooden baton LOW in rear hand. ROW 3: ONLY the flowing teal robe fighter, white angular ORIGAMI bird mask and dark flowing hair. No winged boss. Four drawings of each man per row. Their faces stay fully masked. Same head and body size in all four drawings.
EACH row is a 4-pose struggling walk cycle. The fighter is being dragged by the head toward LEFT, always facing LEFT with upper body bent forward AT LEAST 45 degrees and head LOWERED to LEFT at chest height as though under an invisible hold. Head never tilted upward. He struggles to get free by reaching up WITH HIS OWN HANDS. Do not draw the attacker or any hands coming from outside.
COLUMN 1: both feet grounded apart. head pulled low to the LEFT, braking with left heel planted, other foot bracing back, one hand reaching up beside his OWN temple trying to loosen an invisible grip. 
COLUMN 2: stumbling, one foot lifted off the ground in midpass, supporting foot grounded under hip. Head down, one forearm raised, fingers splayed next to forehead, body twists. 
COLUMN 3: Opposite wide dragging step, weight on forward foot, rear foot skids. Shoulder and scarf wrench up and backward, one hand actively prying at his own hood, other arm extended back for balance. 
COLUMN 4: staggers, one knee buckling, opposite foot sweeps up behind him. Torso bent down again, tired arms hang down, struggling to keep his footing. 
Use lively, different, readable silhouettes. Keep feet low, one foot always on ground. No airborne or horizontal poses. No other person, no motion effects, no typography, no borders, cast shadows or props, genuine transparent alpha around every character.
```
