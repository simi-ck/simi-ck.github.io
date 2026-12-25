# 节日工作台插画

本站使用内置 imagegen 工具生成八张节日全景图和一张圣诞露台图。它们沿用[日常工作台与露台](artwork.md)的角色和构图。原画以 PNG 生成，站内发布 WebP，页面上的雪、灯光、烟花和动画由本地代码绘制。两侧的[节日风景](landscapes.md)独立于工作台。

## 首屏

每次以 `assets/img/workbench.webp` 作为参考图。实际提示词由下面的通用前两行、对应文件的一行场景描述和统一的末行依次组成，接缝处为换行。

```text
Use case: illustration-story. Create a finished, premium pixel-art panoramic illustration as the background art only for a robotics engineer's personal site. Input image 1 is the exact reference for the robot's design, the panoramic composition and crisp pixel art style. This is another episode in the same original robot's life.
Format: ultra wide horizontal 2.75:1 aspect ratio (e.g. 2112x768), full bleed, no padding. Composition is critical. Keep the LEFT 40% a gorgeous uncluttered near-black deep midnight indigo sky with only a few tiny pixel stars and very dim silhouettes at the bottom edge, like the reference, for site text to be added later. Smooth natural transition to a luminous atmospheric distant middle ground near center. Put ALL foreground action and bright forms in the RIGHT 55%, filling the height; keep robot face near x=72%, y=50%. Keep key elements away from the top and bottom 7%. White friendly small round robot has glossy deep black visor, two vertical cyan LED eyes and a small cyan smile and one little antenna, oversized head, mechanical hands.
```

### `assets/img/festivals/christmas.webp`

```text
Setting: Merry Christmas in a snowy blue-hour high-rise robotics workshop. The robot wears a plush red Santa hat with snowy white fur brim and pompom, a red knitted scarf and is at the wooden workbench cheerfully offering a small wrapped scarlet gift with a gold ribbon in both hands. On the right edge (x=89%) a BIG, lush evergreen Christmas tree with a brilliant five-point golden star on top, striped candy canes, red glass baubles, twinkling strings of warm yellow bulbs, and colorful wrapped presents below. A little cyan-lit keyboard, hot chocolate in a red mug with white snowflake and a few mechanical parts rest on the table. In the high picture window behind them, a spectacular winter river city with snowy rooftops and warmly glowing windows, a distant Ferris wheel reflecting gold light in the blue river at x=49%. Tiny speckles of snow, vivid twilight sky. Warm pine garlands and sparse golden fairy lights along top right only. Keep the robot face large and the full star visible. No other characters; avoid extra arms, displays or clutter. Festive, magical, heartwarming and beautifully lit.
```

### `assets/img/festivals/new-year.webp`

```text
Setting: the stroke of midnight on a brand new year, viewed from the edge of a cozy rooftop observatory. Our same robot in a warm fancy midnight blue bow tie dotted with tiny golden stars is cheerfully holding a glowing sparkler in one hand and resting the other on a small brass telescope beside a steaming mug. A small round vintage alarm clock with both hands at twelve on the right. Towering above a distant violet-blue river skyline, gorgeous warm champagne-gold, turquoise, and pink fireworks exploding in the sky at x=50%, and smaller at x=88%, colorful golden water reflections. Above the workbench a few curling ribbons and a pair of gold metallic star balloons. A tiny original ginger cat next to the clock awed by the fireworks. No numerals, no printed dates, no holiday tree. Luxurious dreamy warm light. Ensure the midnight sky left of the fireworks is large and dark enough for added typography.
```

### `assets/img/festivals/spring.webp`

```text
Setting: lively Chinese Lunar New Year's Eve in the robot's workshop at night. Our adorable robot (the same white design) wearing a tiny red and gold embroidered Chinese tang jacket holds out a bright red lucky hongbao envelope decorated only with a golden plum blossom symbol (NO text or characters). In the background on the right are a pair of bold scarlet traditional Chinese lanterns hanging down near blossoming pink plum branches, and warm glowing window lattice. Small porcelain plate of jiaozi dumplings, a teapot, a tiny mechanical dragon and some tangerines on the workbench; a vista of traditional Chinese riverside tiled rooftops, a lit pagoda, small gold and red fireworks reflecting in the blue river at x=51%. Rich cinnabar vermilion, warm gold, deep night navy, festive Chinese celebration. Avoid any calligraphy, characters, symbols, typographical marks, numbers or writing on any objects. No evergreen tree or western Christmas decorations.
```

### `assets/img/festivals/lantern.webp`

```text
Setting: Chinese Lantern Festival, a glowing blue night on a stone bridge over a river in a Jiangnan water town. The same white robot with a red tasseled scarf at x=72% carries a particularly beautiful, large, glowing goldfish-shaped Chinese paper lantern on a wooden wand in the right foreground. Its ornate fish scales are made of warm golden and vermilion paper. A white porcelain bowl of round white tangyuan floating in sweet soup on the ledge, with a small spoon. Strings of colorful flower lanterns hang from traditional black tiled eaves and span the river behind, clusters of small glowing floating sky lanterns in the background and a small full moon near x=52%, y=30%. Traditional arch bridge and golden reflections in deep violet water. Vivid luminous coral, peach, magenta and amber. Very lyrical, painterly yet precise chunky pixels. No letters or symbols.
```

### `assets/img/festivals/dragon-boat.webp`

```text
Setting: China's Dragon Boat Festival on a lush riverside at blue hour. Our same white robot in a jade headband with fluttering ties is seated proudly at the bow of a traditional Chinese racing dragon boat. Intricate emerald and gold carved Chinese dragon head with curled whiskers and antler horns prominently visible beside the robot at the far right facing right. The robot holds a delicious small pyramid-shaped zongzi wrapped in dark green bamboo leaves tied with white string. A woven basket of zongzi and a short wood paddle next to it. Silvery flecks on turquoise waves, a distant golden lit stone bridge, distant small dragon boat silhouettes and warmly lit Chinese village waterfront at x=52%. Layered misty jade mountains, lush bamboo leaves framing the upper right, golden fireflies. Saturated lush greens and indigo, energetic yet soothing. Left sky stays dark quiet indigo.
```

### `assets/img/festivals/mid-autumn.webp`

```text
Setting: poetic Chinese Mid-Autumn Festival. Under a fragrant osmanthus tree on a terrace, the same adorable white robot sharing a round intricately patterned golden mooncake with a little fluffy white rabbit, both in profile and three-quarter facing each other. The robot turned slightly to the right, rabbit to its right looking up. Glowing porcelain teapot and plate of patterned mooncakes on a low wooden table, a little orange rabbit-shaped paper lantern at the right edge. Gorgeous VERY LARGE luminous golden full moon at x=53%, y=31% above wispy peach clouds, distant traditional pagoda among mountains, rippling moonlight reflected in dark turquoise lake. Fine golden osmanthus flowers hang down from a curved branch from top right. Gorgeous deep turquoise, sapphire, golden amber. Gentle, serene moonlit glow, no visible words or characters.
```

### `assets/img/festivals/national.webp`

```text
Setting: China's National Day October holiday, traveling on the Great Wall of China in the magical last light of sunset turning into night. Same little white robot with cyan eyes, wearing a red scarf and a caramel hiking backpack with a tiny thermos in the side pocket, holds an old-fashioned rangefinder camera, ready to capture this vista. On the right behind the robot, a detailed, massive characteristic Chinese Great Wall watchtower with battlements. An epic serpentine Great Wall winding along ridges beyond over towering mountains towards the setting sun on the horizon at x=51%, golden lights at dusk, deep blue-purple sky, scarlet and burnt-orange red maple leaves hanging at top-right and framing foreground. Quiet, magnificent view, patriotic red and gold colors. Keep left 40% dark deep navy night sky. Avoid flags, markings or symbols, no words.
```

### `assets/img/festivals/halloween.webp`

```text
Setting: playful cozy Halloween costume party at the friendly robot's workshop. The same cute robot wearing a pointed oversized floppy violet witch hat with an orange band, and short purple cape with little golden stars gives a friendly smile as it holds a glowing carved orange jack-o-lantern with a warm and happy face. Little black cat with big yellow eyes on the right, piles of books, jars and wrapped candies and a candle. Wisps of magical violet light. A few tiny bats against an orange crescent moon over a distant whimsical village skyline on the river around x=51%. Golden leaves, spooky and sweet twilight, amethyst purple, midnight blue, magenta and pumpkin orange. No scary gore, no horror.
```

### 首屏统一末行

```text
Style: rich lovingly detailed high-end 16-bit pixel art just like the reference, sharply stepped pixels, dark ink outlines, clusters of tile-like shadows, atmospheric depth and color contrast between luminous warm ambers and deep blue shadows, cozy narrative and quiet charm. Keep the hero readable at small size.  No lettering, text, UI, logos, watermark, frames, panels, hard vertical split, collage or photorealism. One uninterrupted panorama.
```

## 圣诞页尾

`assets/img/festivals/rooftop.webp` 使用 `assets/img/rooftop.webp` 作为编辑底图。

```text
Use case: illustration-story. The supplied panoramic rooftop pixel art is the edit target. Create a cozy magical CHRISTMAS version of the same exact rooftop scene for the same web page footer, 2.9:1 panorama. Preserve the composition, the massive dark empty space and tiny pixel stars on the LEFT HALF for copy, precise chunky pixel art style, small white robot's position facing away, coffee cup and crescent, and the original city and window glow on the right. Change the season to a snowy winter night. The little robot wears a bright RED SANTA HAT with a white fur trim and fluffy pompom and a little red scarf seen from behind. A tiny orange cat sits beside him looking at the view. Snow caps on the wall and on rooftops. Turn the plant to the robot's left into a festive mini Christmas fir with a little gold star on the top, warm twinkling fairy lights and tiny red baubles. Warm orange string lights hang just on the stone brick ledge in foreground right. Tiny speckles of snow, cozy warm lights over a dark ultramarine lake, heartwarming and joyful. Sky untouched on the left, keep left 50% dim navy near black. No letters, words, UI, typography, people, no logos, no watermark, no frame.
```

## 资源规格

- 首屏为 2079 × 756，比例为 11∶4。桌面版左侧放文字，手机版保留画面右端。调整插画时同步检查 `assets/js/seasons.js` 中灯光的百分比坐标。
- 页尾为 2134 × 737。文件名与日常露台相同，存放在节日目录。
- `assets/img/festivals/thumbs/` 下的九张 495 × 180 WebP 用于主题选择器。日常图命名为 `classic.webp`，其余与主图同名。全尺寸图片使用 FFmpeg 的 libwebp 编码器，质量值 89，缩略图使用 Lanczos 缩放，质量值 79。
- `hat.svg`、`snowbank.svg`、`snowfriends.svg` 及导航像素图标是手工编写的矢量图形。
