# 脆皮捏捏乐

双击根目录的 **index.html** 即可游玩。完整游戏打包在这个文件里，复制时只需带走它。无需安装依赖或连接外网。在手机上可通过静态网站打开同一个文件。

## 操作

- 手机按住拖动，双指合拢挤压，向外拉伸。奶糯和红薯可以拉丝。
- 鼠标左键按住拖动，按 Shift 拖动或用右键拖动模拟双指。指向食物滚动滚轮也能挤压或拉伸。
- 图鉴内有四类共 24 款，每类 6 款。捏开九成后打勾，糖炒栗子要逐颗完成。返回会保留当前状态，重捏或重新选款会还原食物。
- 进度、当前编号和震动偏好保存在浏览器本地。更换浏览器、网址或文件位置后存档可能独立。浏览器禁止本地存储时仍可在本次打开期间玩。
- 第一次触摸袋子时开启合成音效，音量随系统。设备和浏览器支持时才会震动。

## 开发与验证

项目使用原生 JavaScript、Canvas 2D、Web Audio 和 Pointer Events。修改 src 下的文件后，在项目根目录运行 `node tools/build.cjs` 重新生成根目录的 index.html。src/index.html 是模板。

assets 中的 WebP 为项目自制，运行无须 Python。若需重绘，Python 环境需要 numpy、opencv-python、Pillow，依次运行 `python tools/scene.py`、`python tools/food.py`，再重新打包。preview 中是试玩截图和素材总览。原始规格、原型图与原型生成脚本均保留供参考。

测试环境需要 Node、Playwright 和 Chromium。在根目录运行 `node tests/check.cjs` 检查多点触控、24 款完成记录、分类、重捏、循环、震动偏好、刷新存档和窗口适配。运行 `node tests/preview.cjs` 生成截图，`node tests/profile.cjs` 查看模拟绘制各阶段的帧间隔（毫秒）。浏览器模拟不能验证真机的震感和帧率。

