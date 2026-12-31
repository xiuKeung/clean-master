# 万物清洁大师 · 美术生成规范 v1.0

适用于中英文版、后续关卡和程序绘制的素材。**把新物件放到第一关的清洗盘里，看起来应当像同一张工作台、同一盏灯下的东西。** 优先保持轮廓、光向、材质和比例一致，再增加装饰。

## 1. 每次生成先看这几张图

| 参考图 | 要延续的特征 |
|---|---|
| <img src="src/assets/shoe.webp" width="260" alt="小鱼鞋"> | 主体基准。圆润厚实的造型，奶白织物、薄荷绿内衬、橘色刺绣。细节集中在可触摸区域 |
| <img src="src/assets/tools.webp" width="300" alt="刷子、喷头、毛巾"> | 工具基准。木纹、软刷毛、亮面塑料和毛圈布能在小图上区分 |
| <img src="src/assets/desk-tools.webp" width="300" alt="扫灰刷、吸尘器、软布"> | 跨关变化。保留暖木色和青绿，加入薰衣草紫。三种工具靠外形就能分辨 |
| <img src="src/assets/tiles.webp" width="145" alt="薄荷瓷砖背景"> | 环境基准。左上自然窗光、浅色瓷砖、边缘生活小物，中间给玩家操作 |

生成主体时附上鞋子作为风格参考。生成工具时附上同类工具图，明确只参考材质、光照和造型语言。不要把参考图里的鞋、工具或背景复制到新物件上。键盘的样式以 [keyboard.ts](src/keyboard.ts) 为准，试玩用 `?level=2`。

## 2. 固定项和可变项

| 固定项 | 制作要求 |
|---|---|
| 风格 | 柔光 2.5D 休闲手游，圆角厚边、简洁大形、少量真实纹理。避免黑描边、硬阴影、强霓虹和照片级脏污 |
| 构图 | 正交感俯视，主体完整居中。鞋类略露侧面，键盘等精确操作物件接近正俯视。清洁状态变化时保持镜头、比例、轮廓一致 |
| 光影 | 主光从左上，右下为柔和接触阴影。物件内部保留遮蔽，外部投影由游戏绘制，移动工具不能带着地面阴影贴图 |
| 材质 | 布料哑光、短绒可见。木柄有细纹。塑料用宽高光。金属用窄亮边与环境色反射。不要给所有物体套相同亮面 |
| 交互 | 接触点匹配刷毛、吸口或布面。保持手柄朝向自然。所有关卡的工具及水流全程保持原朝向，禁止左右翻转或倒置，允许手柄伸出托盘。所有工具图标与拖动图共用取图范围 |
| 语言 | 主体和工具不带说明文案、水印或品牌。键帽等功能字符由程序绘制。标题、提示和按钮独立本地化 |

配色取自现有代码，作为目标色值。材质受光后允许自然变化。

| 用途 | 颜色 |
|---|---|
| 工作台与主色 | 薄荷绿 `#9EE8DC`、深青 `#075C62` |
| 奶油色主体 | 高光 `#FFFEFA`、中间色 `#FFF0D7`、暗部 `#E5C7AE` |
| 橘色焦点 | `#FFAC86`、`#F28060` |
| 第二关辅助色 | `#D8C3FF`、`#B7A0E2` |
| 当前工具与进度 | `#FFD345`、`#FFAD13` |

新关可以改变物件、垫面、点缀色和清洁方式。优先复用瓷砖、托盘、图标框、进度条和按钮。每关可以藏一个洗净后才看清的小细节，例如小鱼刺绣或浮雕。

## 3. 可复用的生成提示词

先复制固定段，再接一段任务描述。替换方括号内容，生成时开启透明背景。一次只改动一个视觉变量。

**固定段**

```text
Match the attached Clean Master reference for lighting, silhouette softness,
material detail and palette only. Original cozy 2.5D mobile game art.
Chunky rounded shapes, tactile materials, small readable details, soft
daylight from upper left, gentle occlusion in creases, relaxed contrast.
Cream, mint and teal with a small warm orange accent. A clear silhouette
at phone size. Keep the entire object in frame. True transparent alpha
outside the silhouette. No floor, cast shadow, baked checkerboard, scenery,
UI, lettering, brand marks, watermark, harsh outlines or dramatic lighting.
```

**干净主体**

```text
One clean [object], [view and orientation], [material and finish].
Include [one reveal detail]. Center it with clear margins on all sides.
No grime, foam, splashes, tools or hands. Keep the playable surface visible.
```

**工具**

```text
One isolated [tool] with [material] and [accent color], centered in a
square with about 10% clear padding. The working end points [direction],
the handle points [direction]. No active spray, debris or motion effects.
```

若生成整排工具，改为 3:1 横图，三件物品各占一格，格间保留透明空隙。优先单件生成再排版。若发现气氛光、白底或缺角，先退回素材修正。

## 4. 接入与成本控制

1. **一件物品只做一张干净底图。** 脏污、泡沫、湿痕和闪光由程序叠加。规则排列且会独立运动的结构可以用 Canvas 绘制，例如键帽。避免为每个清洁阶段重复出图。
2. 透明原图保留母版。运行资源放入 `src/assets/`，优先使用带透明通道的 WebP。建议新工具图集从 1200 × 400 起试，单关新增位图尽量控制在 1 MB 内。以手机实际清晰度决定是否加大。
3. 对照 [取图配置](src/index.ts) 检查透明间隙。每帧记录源图起点 x 和宽度，禁止只凭图集总宽度等分。第一关原图宽 2172，毛巾从约 x=1433 开始，等分线 x=1448 会切掉左边并污染喷头。现用三帧为 `[0,724]`、`[694,724]`、`[1412,760]`。换图或缩放后重新测量。
4. 在 [清洁图层](src/layers.ts) 的 1100 × 720 逻辑画布上校正阴影和接触点。保留工具划过后的材质差异，灰尘和泡沫不能长时间盖住已完成区域。

## 5. 每关交付前检查

- [ ] 将新素材和鞋、两套工具并排看。光向、色温与造型一致，缩小后仍能辨认功能。
- [ ] 在浅色、深色背景检查透明边缘。按钮图标和拖动工具在左右两侧均无邻图残片、白边、缺口或倒置。
- [ ] 对照脏、半净、全净三态和按住对比画面。主体不跳位，效果贴合工具落点。
- [ ] 查看 320 × 568、390 × 844、430 × 772 竖屏和 844 × 390 横屏。检查中英文标题、安全区、进度条、工具和手指遮挡。模拟器不能替代 iPhone Safari 真机验收。
- [ ] 启动开发服务后运行 `npm run playtest` 和 `node tests/keyboard.cjs`，查看 `artifacts/`。发布前执行 `npm run pages`，核对新增资源体积。

新增关卡时记录参考图、使用的提示词变量、视角、材质、工具接触点和例外。风格基准发生变化时同步更新本文件。

## 第三、四关参考

- 小鱼硬币以鞋面刺绣为图案参考，正俯视，Canvas 绘制金色浮雕、珠边和虚构年份 1986。抛光时光带沿进度扫过，接触点在黄毛巾中央。
- 毛绒水獭以鞋子为光照与材质参考，主体变量为仰卧的蜜糖色短绒水獭，左头右尾，抱橘色小鱼，薄荷蝴蝶结与心形缝线。干净底图见 `src/assets/otter.webp`。梳毛复用第二关软刷，接触点为刷毛下端。前两步沿用第一关刷子和喷头。

## 第五至九关参考

新物件沿用小鱼鞋的左上柔光和材质，工具参考第一关图集。透明图集仅保存干净主体，关卡污渍与工具接触区在 `src/workshop.ts`、`src/layers.ts` 和 `src/index.ts` 中定义。

| 关卡 | 构图与材质 | 洗净后的细节 |
|---|---|---|
| 05 玩具汽车 | 左前方侧视，橘红烤漆、奶油撞色条、薄荷玻璃 | 星形贴纸 |
| 06 海蓝宝石 | 斜俯视，蓝绿刻面、灰蓝矿壳 | 晶面折光 |
| 07 海景窗 | 正视、圆角象牙白窗框、薄荷内圈，无窗格 | 灯塔和帆船 |
| 08 调色盘 | 俯视，浅枫木、拇指孔与橘色嵌花 | 木纹和花瓣 |
| 09 发条机器人 | 左上头、右下脚，青绿搪瓷与橘色零件 | 胸口爱心、黄铜发条 |

`treasures.webp` 按左上、右上、左下、右下放汽车、晶石、调色盘、机器人，使用 frames 实测边界；海景窗单独使用 `coast.webp`。工具图集 `workshop.webp` 为 1280 × 1280，四格各 640 × 640。按相同顺序放锤、刮水器、铲刀、漆刷。接触点依次为锤面、横刃中心、铲口和刷毛，坐标按每格归一化记录在 extraTools。小金鱼放在物件细节旁，避开画面中央的按住对比区。

## 第 10–50 关

延用本页固定段和小鱼鞋参考。新物件使用柔和左上窗光、完整轮廓和透明底。每组按行排列，前三列等距，格间留透明空隙。运行时根据 alpha 实测边缘取图，四边各保留 5 像素余量。素材边界、相对细节区域和顺序在 [catalog.ts](src/catalog.ts)，不按格子简单切分。清洁层和工具落点在 [restore.ts](src/restore.ts)。

| 关卡 | 图集与构图 | 材质与露出细节 |
|---|---|---|
| 10–18 | `kitchen.webp`，陶瓷正侧、餐盘和砧板俯视 | 釉面花纹、铜锅反光、横木纹、秤盘刻度 |
| 19–27 | `garden.webp`，运动用品与庭院小物略俯视 | 皮纹、镜片、绗缝、缝线、叶片 |
| 28–36 | `studio.webp`，设备正面朝向玩家 | 镜头、唱盘、按键、木琴身、黄铜网格 |
| 37–45 | `heirlooms.webp`，收藏物件以正面为主 | 短绒、彩玻、珍珠、金属刻线、皮箱搭扣 |
| 46–50 | `finale.webp`，手表平放并展开表带 | 天鹅绒刺绣、透明糖罐、彩漆、帆布、表盘太阳纹 |

前四张图各 3 × 3 格。最后一张为 3 × 2 格，右下角是新增的横向白色粘毛滚筒，短薄荷柄朝下。操作点在滚筒中心，距离格子左边 50%、上边 23%。其他工具全部复用前九关的素材，手柄超出托盘时依然保持原朝向。

每次更换图集后检查 `artifacts/campaign/` 的 start、pass 和 done 截图。特别留意空心手柄、发条空隙、天线、尾翼等细小透明边界，污渍和进度不应覆盖透明区。长工具栏在竖屏单行显示，窄横屏换行放在托盘右侧。
