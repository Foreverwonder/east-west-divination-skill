#!/usr/bin/env python3
"""Render offline 1909 Rider-Waite-Smith tarot tabletops (pick & reveal modes)."""
import argparse
import json
import math
import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_DIR = os.path.dirname(SCRIPT_DIR)
ASSETS_DIR = os.path.join(REPO_DIR, "assets", "rws-1909")

BG_COLOR = (20, 17, 28)       # #14111c midnight velvet
GOLD_BRIGHT = (201, 166, 107) # #c9a66b
GOLD_MUTED = (111, 90, 56)    # #6f5a38
GOLD_SOFT = (232, 214, 179)   # #e8d6b3
TEXT_MAIN = (242, 236, 224)
TEXT_SUB = (178, 168, 152)
REV_COLOR = (217, 138, 118)   # muted rose/amber for reversed
PILL_BG = (38, 30, 50)

FONT_BOLD_CANDIDATES = [
    r"C:\Windows\Fonts\msyhbd.ttc",
    r"C:\Windows\Fonts\NotoSansSC-VF.ttf",
    r"C:\Windows\Fonts\simhei.ttf",
]
FONT_REG_CANDIDATES = [
    r"C:\Windows\Fonts\msyh.ttc",
    r"C:\Windows\Fonts\NotoSansSC-VF.ttf",
    r"C:\Windows\Fonts\simhei.ttf",
]


def load_font(candidates, size):
    for fp in candidates:
        if os.path.exists(fp):
            try:
                return ImageFont.truetype(fp, size)
            except OSError:
                continue
    return ImageFont.load_default()


def draw_frame(draw, width, height):
    draw.rectangle([18, 18, width - 18, height - 18], outline=GOLD_BRIGHT, width=2)
    draw.rectangle([28, 28, width - 28, height - 28], outline=GOLD_MUTED, width=1)
    # Corner diamonds
    for cx, cy in ((23, 23), (width - 23, 23), (23, height - 23), (width - 23, height - 23)):
        r = 6
        draw.polygon([(cx, cy - r), (cx + r, cy), (cx, cy + r), (cx - r, cy)], fill=GOLD_BRIGHT)


def draw_centered_text(draw, cx, y, text, font, fill):
    bbox = draw.textbbox((0, 0), text, font=font)
    tw = bbox[2] - bbox[0]
    draw.text((cx - tw / 2, y), text, font=font, fill=fill)
    return bbox[3] - bbox[1]


def paste_card_with_shadow(canvas, card_img, x, y, card_w, card_h, border_color=GOLD_BRIGHT):
    # Soft drop shadow
    pad = 18
    sh = Image.new("RGBA", (card_w + pad * 2, card_h + pad * 2), (0, 0, 0, 0))
    sd = ImageDraw.Draw(sh)
    sd.rounded_rectangle([pad + 4, pad + 6, pad + card_w + 4, pad + card_h + 6], radius=8, fill=(0, 0, 0, 150))
    sh = sh.filter(ImageFilter.GaussianBlur(8))
    canvas.alpha_composite(sh, (int(x - pad), int(y - pad)))

    # Card border mat
    frame = Image.new("RGBA", (card_w + 10, card_h + 10), (0, 0, 0, 0))
    fd = ImageDraw.Draw(frame)
    fd.rounded_rectangle([0, 0, card_w + 9, card_h + 9], radius=8, fill=(28, 24, 34, 255), outline=border_color, width=2)
    frame.paste(card_img.convert("RGBA"), (5, 5))
    canvas.alpha_composite(frame, (int(x - 5), int(y - 5)))


def open_card(card_id, card_w, card_h, reversed_flag=False):
    fp = os.path.join(ASSETS_DIR, f"{int(card_id):02d}.jpg")
    with Image.open(fp) as im:
        im = im.convert("RGB")
        im = im.resize((card_w, card_h), Image.Resampling.LANCZOS)
        if reversed_flag:
            im = im.rotate(180)
        return im


def render_pick(data, out_path):
    items = data["cards"]
    n = len(items)
    card_w, card_h = 220, 382
    gap = 64
    margin_x = 90
    top_h = 116
    bottom_h = 160
    width = margin_x * 2 + n * card_w + (n - 1) * gap
    height = top_h + card_h + bottom_h

    canvas = Image.new("RGBA", (width, height), BG_COLOR + (255,))
    draw = ImageDraw.Draw(canvas)
    draw_frame(draw, width, height)

    f_title = load_font(FONT_BOLD_CANDIDATES, 28)
    f_sub = load_font(FONT_REG_CANDIDATES, 16)
    f_badge = load_font(FONT_BOLD_CANDIDATES, 20)
    f_name = load_font(FONT_BOLD_CANDIDATES, 18)
    f_en = load_font(FONT_REG_CANDIDATES, 13)

    title = data.get("title") or "请静心想着你的问题 · 凭第一眼直觉四选一"
    subtitle = data.get("subtitle") or "1909 复古韦特塔罗盲选桌 · 四组暗牌已离线真随机锁定，选定后不换不重抽"
    draw_centered_text(draw, width / 2, 42, title, f_title, GOLD_SOFT)
    draw_centered_text(draw, width / 2, 80, subtitle, f_sub, TEXT_SUB)

    for i, item in enumerate(items):
        x = margin_x + i * (card_w + gap)
        y = top_h + 10
        cx = x + card_w / 2
        im = open_card(item["id"], card_w, card_h, reversed_flag=False)
        paste_card_with_shadow(canvas, im, x, y, card_w, card_h, GOLD_BRIGHT)

        # Gold pill badge 01..04
        badge_text = f"{int(item['group']):02d}"
        by = y + card_h + 18
        pw, ph = 72, 34
        draw.rounded_rectangle([cx - pw / 2, by, cx + pw / 2, by + ph], radius=17, fill=PILL_BG, outline=GOLD_BRIGHT, width=2)
        draw_centered_text(draw, cx, by + 2, badge_text, f_badge, GOLD_SOFT)

        # Card zh / en caption
        draw_centered_text(draw, cx, by + 46, item["zh"], f_name, TEXT_MAIN)
        if item.get("en"):
            draw_centered_text(draw, cx, by + 74, item["en"], f_en, TEXT_SUB)

    canvas.convert("RGB").save(out_path, "JPEG", quality=92, optimize=True)


def render_reveal(data, out_path):
    items = data["cards"]
    n = len(items)
    cols = n if n <= 5 else min(6, math.ceil(n / 2))
    rows = math.ceil(n / cols)
    card_w = 210 if cols <= 4 else (188 if cols == 5 else 164)
    card_h = int(round(card_w * 1.735))
    gap_x = 46 if cols <= 5 else 34
    gap_y = 92
    pos_h = 34
    cap_h = 62
    top_h = 114
    margin_x = 80
    bottom_pad = 58
    width = max(920, margin_x * 2 + cols * card_w + (cols - 1) * gap_x)
    height = top_h + rows * (pos_h + card_h + cap_h) + (rows - 1) * (gap_y - 30) + bottom_pad

    canvas = Image.new("RGBA", (width, height), BG_COLOR + (255,))
    draw = ImageDraw.Draw(canvas)
    draw_frame(draw, width, height)

    f_title = load_font(FONT_BOLD_CANDIDATES, 27)
    f_sub = load_font(FONT_REG_CANDIDATES, 15)
    f_pos = load_font(FONT_BOLD_CANDIDATES, 16)
    f_name = load_font(FONT_BOLD_CANDIDATES, 17)
    f_orient = load_font(FONT_REG_CANDIDATES, 14)

    title = data.get("title") or "1909 复古韦特塔罗 · 揭牌桌面"
    subtitle = data.get("subtitle") or "逆位牌已按真实牌面 180° 倒置呈现"
    draw_centered_text(draw, width / 2, 42, title, f_title, GOLD_SOFT)
    draw_centered_text(draw, width / 2, 80, subtitle, f_sub, TEXT_SUB)

    for idx, item in enumerate(items):
        r = idx // cols
        c = idx % cols
        row_count = cols if r < rows - 1 else (n - r * cols)
        row_w = row_count * card_w + (row_count - 1) * gap_x
        start_x = (width - row_w) / 2
        x = start_x + c * (card_w + gap_x)
        y_top = top_h + r * (pos_h + card_h + cap_h + gap_y - 30)
        cx = x + card_w / 2

        pos_label = item.get("position") or f"第 {idx + 1} 张"
        draw_centered_text(draw, cx, y_top, pos_label, f_pos, GOLD_SOFT)

        is_rev = bool(item.get("reversed"))
        border_col = REV_COLOR if is_rev else GOLD_BRIGHT
        im = open_card(item["id"], card_w, card_h, reversed_flag=is_rev)
        paste_card_with_shadow(canvas, im, x, y_top + pos_h, card_w, card_h, border_col)

        orient_label = "逆位 ↓" if is_rev else "正位 ↑"
        orient_col = REV_COLOR if is_rev else GOLD_BRIGHT
        cy_cap = y_top + pos_h + card_h + 14
        draw_centered_text(draw, cx, cy_cap, item["zh"], f_name, TEXT_MAIN)
        draw_centered_text(draw, cx, cy_cap + 25, orient_label, f_orient, orient_col)

    canvas.convert("RGB").save(out_path, "JPEG", quality=92, optimize=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--mode", choices=["pick", "reveal"], required=True)
    parser.add_argument("--data", required=True)
    parser.add_argument("--out", required=True)
    args = parser.parse_args()

    with open(args.data, "r", encoding="utf-8") as f:
        data = json.load(f)

    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    if args.mode == "pick":
        render_pick(data, args.out)
    else:
        render_reveal(data, args.out)
    print(f"Rendered {args.mode} tabletop -> {args.out}")


if __name__ == "__main__":
    main()
