# 万物清洁大师 · Clean Master

美术制作与验收见 [美术生成规范](ART_STYLE.md)。

首个 H5 试玩版。单指或按住鼠标来回刷鞋，等工具自动切换后松手再按，缓慢冲水，最后长划擦干。进度按实际覆盖率计算。洗净后按住鞋子查看原样。

## 本地运行

建议 Node.js 24。克隆仓库后在根目录执行 `npm ci` 安装依赖，再执行 `npm run dev` 启动。

- npm run dev 在 5182 端口启动局域网服务。手机与电脑连同一 Wi-Fi，使用终端显示的 Network 地址。仅在可信网络运行。
- npm run playtest 需要已启动的开发服务器和本机 Chrome。可通过 URL 环境变量改用其他本地地址。截图写入 artifacts。
- npm run build 类型检查并构建 dist。通过静态 HTTP 服务访问，支持子路径部署。

## 游戏目录

- src/main.ts 负责启动。src/index.ts 实现交互和流程，src/layers.ts 生成材质，src/assets 存放美术，src/style.css 负责界面。
- 游戏通过 npm 本地依赖引用 `vendor/mini-game-framework`，其中只有框架 0.1.0 的 JavaScript 和类型声明。单独克隆游戏即可构建。
- 如需联调独立框架源码，将框架放在游戏目录的 `../../GameFramework`，执行 `npm run dev -- --mode framework`。更新发布依赖时，在框架目录运行 `npm run build`，用其 dist 内容更新 vendor 中的 JS 和类型声明，保留包清单。
- 发布时只需上传游戏 dist 的内容，目标服务器无需安装框架和 Node.js。

开发时可在控制台使用 window.__gameDemoDebug.state() 查看关卡和进度，restart() 重开。发布版移除此入口。存档含静音偏好、完成次数和收藏记录，不保存进行中的笔迹。当前没有原生应用包或商业 SDK。

## 真机待验

Android Chrome 和 iPhone Safari 上检查单手握持、耳机下刷洗音量、来电中断恢复、长时间流畅性及支持设备上的短震。浏览器模拟触摸不能替代上述测试。

## 双语发布

同一份 H5 包支持 ?lang=en 和 ?lang=zh。URL 指定的语言优先，否则读取玩家上次手选的语言，首次进入按浏览器语言选择，非中文默认英文。切换不重置关卡。语言匹配由框架提供，文案和标题资源在 src/locale.ts。

## GitHub Pages

当前采用 main 分支根目录发布。修改源码后运行 `npm run pages`，将根目录 index.html、web 目录的变化与源码一起提交，再推送 main。无需上传压缩包或 dist。开发入口为 src/index.html，请勿手改根目录的构建产物。

## 第二关 · 机械键盘

点清洗盘上方的关卡名称自由切换，或通关后按「下一关」。切换会重置当前关的清洁过程。第二关直达参数为 `?level=2&lang=zh` 或 `?level=2&lang=en`。沿键缝刷松碎屑、按住吸尘器拖动、再用软布擦净键帽。键盘绘制与按键、碎屑物理逻辑位于 src/keyboard.ts。

开发服务启动后用 `node tests/keyboard.cjs` 检查中英文界面、移动端尺寸、关卡切换与第二关通关重玩。

第三关 `?level=3` 刷掉硬币铜绿，冲水后打圈抛光。第四关 `?level=4` 洗净毛绒水獭，最后从头到尾梳毛。打圈和顺毛能加快进度，普通滑动也能完成。第四关通关后进入第五关。所有工具保持原朝向。开发服务运行时用 `node tests/collectibles.cjs` 验证两关。

## 第五至九关与收藏

用 `?level=5` 到 `?level=9` 直接试玩玩具汽车、海蓝宝石、海景窗、调色盘和发条机器人。点击托盘上方的关名可在原文字菜单中切换，最后一关完成后可回到第一关。

完成时自动展示清洁前后对比，按住可以再看原样。系统开启减少动态效果时跳过自动播放。点击物品上的小金鱼可收集彩蛋，顶部宝箱可查看收藏。每关物件和小鱼各计一次，不影响重玩和选关。沿用本地存档 `mini:clean-master:v1`，增加 `collected` 和 `fish` 两组关卡 ID，旧的总通关数不用于推测收藏。记录只在当前浏览器和站点下可用。

开发服务开启时运行 `npm run playtest`、`node tests/keyboard.cjs`、`node tests/collectibles.cjs`。最后一个脚本默认验证第 3–9 关，指定 `LEVELS=6,8 node tests/collectibles.cjs` 可单独测试敲石和剥颜料。
