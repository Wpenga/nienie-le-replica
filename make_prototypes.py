#!/usr/bin/env python3
"""生成捏捏乐复刻界面原型图（示意，非原游戏素材）。"""
import math, random
from PIL import Image, ImageDraw, ImageFont

W, H = 780, 1688
OUT = "prototypes"
random.seed(7)

SERIF = "/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc"
SANS = "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc"
SANSB = "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"

def font(path, size):
    return ImageFont.truetype(path, size)

WOOD = (232, 219, 195); WOOD_D = (214, 196, 163)
CREAM = (250, 246, 236); INK = (58, 52, 44); MUTED = (128, 116, 98)
GREEN = (31, 77, 58); GREEN_L = (62, 120, 92)

def base():
    img = Image.new("RGB", (W, H), WOOD)
    d = ImageDraw.Draw(img, "RGBA")
    for i in range(46):  # 木纹
        y = i * 38 + random.randint(-8, 8)
        pts = [(x, y + 6 * math.sin(x / 140 + i)) for x in range(0, W + 40, 40)]
        d.line(pts, fill=WOOD_D + (90,), width=3)
    return img, d

def text_c(d, cx, y, s, f, fill=INK):
    box = d.textbbox((0, 0), s, font=f)
    d.text((cx - (box[2] - box[0]) / 2, y), s, font=f, fill=fill)

def pill(d, box, fill, outline=None, width=2):
    d.rounded_rectangle(box, radius=(box[3] - box[1]) // 2, fill=fill,
                        outline=outline, width=width)

def top_bar(d, index, name):
    pill(d, (36, 64, 196, 140), CREAM, (220, 208, 186))
    text_c(d, 116, 84, "图鉴", font(SANSB, 34))
    pill(d, (584, 64, 744, 140), CREAM, (220, 208, 186))
    text_c(d, 664, 84, "震动", font(SANSB, 34))
    text_c(d, W // 2, 92, f"— {index} / 24 —", font(SANS, 30), MUTED)
    text_c(d, W // 2, 150, name, font(SERIF, 66))

def bag(d, box=(70, 300, 710, 1050)):
    x0, y0, x1, y1 = box
    d.rounded_rectangle((x0 + 10, y0 + 16, x1 + 10, y1 + 16), 46, fill=(120, 100, 70, 60))
    d.rounded_rectangle(box, 46, fill=(255, 255, 255, 66), outline=(255, 255, 255, 200), width=4)
    for yy in (y0 + 34, y0 + 52, y1 - 52, y1 - 34):  # 封边
        d.line((x0 + 26, yy, x1 - 26, yy), fill=(255, 255, 255, 150), width=4)
    d.polygon([(x0 + 90, y1 - 40), (x0 + 300, y0 + 40), (x0 + 420, y0 + 40),
               (x0 + 210, y1 - 40)], fill=(255, 255, 255, 42))  # 高光

def bottom(d, desc, hint):
    text_c(d, W // 2, 1106, desc, font(SANS, 36), (96, 84, 66))
    text_c(d, W // 2, 1172, hint, font(SANS, 32), MUTED)
    pill(d, (56, 1408, 372, 1536), CREAM, (216, 202, 178))
    text_c(d, 214, 1446, "重捏", font(SANSB, 44))
    pill(d, (408, 1408, 724, 1536), GREEN)
    text_c(d, 566, 1446, "下一个  →", font(SANSB, 44), (255, 255, 255))

def egg_intact(d, cx=390, cy=680):
    d.ellipse((cx - 205, cy - 265, cx + 205, cy + 265), fill=(116, 152, 148),
              outline=(88, 122, 118), width=5)
    d.ellipse((cx - 150, cy - 225, cx - 30, cy - 60), fill=(168, 198, 192, 160))
    for _ in range(90):
        a, r = random.uniform(0, 6.28), random.uniform(0, 1) ** .5
        x, y = cx + 185 * r * math.cos(a), cy + 245 * r * math.sin(a)
        d.ellipse((x - 4, y - 4, x + 4, y + 4), fill=(84, 118, 114, 140))
    pill(d, (cx - 150, cy + 96, cx + 150, cy + 160), (246, 238, 218, 235))
    text_c(d, cx, cy + 108, "咸鸭蛋 · Salted egg", font(SANS, 27), (140, 108, 62))

def main_intact():
    img, d = base(); top_bar(d, "01", "流心咸鸭蛋"); bag(d); egg_intact(d)
    bottom(d, "捏裂青壳，挤出咸蛋黄", "试试双指向中间挤")
    img.save(f"{OUT}/01-main-intact.png")

def main_squeezed():
    img, d = base(); top_bar(d, "01", "流心咸鸭蛋"); bag(d)
    # 摊开的蛋黄流心
    for (cx, cy, rx, ry, col) in [
            (390, 800, 285, 130, (238, 140, 44)), (300, 760, 190, 105, (246, 164, 60)),
            (490, 770, 175, 95, (232, 122, 34)), (390, 730, 150, 85, (250, 184, 84))]:
        d.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=col + (245,))
    # 青壳碎片
    for _ in range(26):
        cx, cy = random.randint(140, 640), random.randint(600, 930)
        s = random.randint(18, 52)
        pts = [(cx + s * math.cos(a + random.uniform(-.4, .4)),
                cy + s * .62 * math.sin(a)) for a in (0, 1.7, 3.4, 5.0)]
        d.polygon(pts, fill=(116, 152, 148, 255), outline=(82, 116, 112, 255))
    # 裂纹 + 触点
    for pts in [[(300, 600), (350, 660), (330, 715)], [(500, 590), (455, 655), (490, 710)]]:
        d.line(pts, fill=(70, 96, 92), width=6)
    for cx in (238, 542):
        d.ellipse((cx - 58, 622, cx + 58, 738), fill=(255, 255, 255, 105),
                  outline=(255, 255, 255, 230), width=5)
        d.ellipse((cx - 12, 668, cx + 12, 692), fill=(255, 255, 255, 235))
    bottom(d, "捏裂青壳，挤出咸蛋黄", "沿裂缝挤，把流心推开")
    img.save(f"{OUT}/02-main-squeezed.png")

ITEMS = [("流心咸鸭蛋", (116, 152, 148), True), ("海盐薄巧", (126, 184, 216), True),
         ("黄油菠萝包", (238, 196, 110), False), ("爆浆荷包蛋", (250, 240, 220), True),
         ("开心果甜甜圈", (168, 198, 140), False), ("蛋黄酥", (226, 168, 96), False)]

def atlas():
    img, d = base()
    text_c(d, W // 2, 72, "捏捏图鉴", font(SERIF, 60))
    text_c(d, 664, 92, "3 / 24", font(SANS, 34), MUTED)
    tabs = ["脆皮", "奶糯", "果香", "混搭"]
    for i, t in enumerate(tabs):
        x0 = 48 + i * 176
        pill(d, (x0, 196, x0 + 152, 272), GREEN if i == 0 else CREAM,
             None if i == 0 else (216, 202, 178))
        text_c(d, x0 + 76, 214, t, font(SANSB, 36),
               (255, 255, 255) if i == 0 else INK)
    for i, (name, col, done) in enumerate(ITEMS):
        x0, y0 = 48 + (i % 2) * 356, 322 + (i // 2) * 356
        d.rounded_rectangle((x0, y0, x0 + 328, y0 + 324), 36, fill=CREAM,
                            outline=(222, 210, 188), width=3)
        cx, cy = x0 + 164, y0 + 128
        d.rounded_rectangle((cx - 108, cy - 96, cx + 108, cy + 96), 30,
                            fill=(255, 255, 255, 120), outline=(205, 215, 210), width=3)
        d.ellipse((cx - 72, cy - 72, cx + 72, cy + 72), fill=col)
        d.ellipse((cx - 44, cy - 58, cx - 6, cy - 18), fill=(255, 255, 255, 110))
        text_c(d, cx, y0 + 246, name, font(SANSB, 36))
        if done:
            d.ellipse((x0 + 258, y0 + 22, x0 + 308, y0 + 72), fill=GREEN_L)
            text_c(d, x0 + 283, y0 + 30, "✓", font(SANSB, 34), (255, 255, 255))
    pill(d, (56, 1430, 372, 1546), CREAM, (216, 202, 178))
    text_c(d, 214, 1464, "‹  上一页", font(SANSB, 40))
    pill(d, (408, 1430, 724, 1546), CREAM, (216, 202, 178))
    text_c(d, 566, 1464, "下一页  ›", font(SANSB, 40))
    img.save(f"{OUT}/03-atlas.png")

if __name__ == "__main__":
    main_intact(); main_squeezed(); atlas(); print("done")
