#!/usr/bin/env python3
"""Builds the Meta ad videos made only from MacWall's own footage.

    python3 scripts/ads/build-reels.py

Writes reports/meta-ads/reels/new/*.mp4. Needs ffmpeg and Pillow.

Rules these videos follow (see reports/meta-ads/REVIEW-2026-12-19.md):
- The offer is on screen from the first frame: free for 24 hours, $12.99 once.
- No "comment ..." prompt: the ad is paid per click, so it asks for the visit.
- No car, film, game or team brands, and no real people.
- Text and the Mac stay inside the Reels safe area (clear of the top 14% and
  the bottom 35%, where Instagram draws its own buttons and caption).
"""
import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
MEDIA = ROOT / "public/media/home"
ICON = ROOT / "public/MacWall.png"
OUT = ROOT / "reports/meta-ads/reels/new"
FPS = 30
END_CARD = 3.0
SS = 3  # supersampling for smooth rounded corners

WHITE = (255, 255, 255, 255)
SOFT = (255, 255, 255, 205)
BLUE = (0, 113, 227, 255)


def font(size, weight):
    f = ImageFont.truetype("/System/Library/Fonts/SFNS.ttf", size)
    f.set_variation_by_name(weight)
    return f


def centered(draw, width, y, text, f, fill):
    draw.text((width / 2, y), text, font=f, fill=fill, anchor="ma")


def frame_overlay(w, h, screen, headline, sub, text_top, head_size):
    """Headline, offer line and an empty Mac; the film shows through the screen."""
    x, y, sw, sh = screen
    big = Image.new("RGBA", (w * SS, h * SS), (0, 0, 0, 0))
    d = ImageDraw.Draw(big)
    bezel, radius = 16, 30

    def box(x0, y0, x1, y1):
        return [v * SS for v in (x0, y0, x1, y1)]

    d.rounded_rectangle(
        box(x - bezel - 3, y - bezel - 3, x + sw + bezel + 3, y + sh + bezel + 3),
        (radius + 5) * SS, fill=(120, 122, 128, 255))
    d.rounded_rectangle(
        box(x - bezel, y - bezel, x + sw + bezel, y + sh + bezel),
        (radius + 2) * SS, fill=(8, 8, 10, 255))
    # The base, wider than the lid.
    base_top = y + sh + bezel + 3
    d.rounded_rectangle(
        box(x - bezel - 48, base_top, x + sw + bezel + 48, base_top + 24),
        12 * SS, fill=(150, 152, 158, 255))
    d.rounded_rectangle(
        box(w / 2 - 80, base_top, w / 2 + 80, base_top + 9),
        5 * SS, fill=(96, 98, 104, 255))
    # Cut the screen out, then hang the notch back in it.
    hole = Image.new("L", big.size, 0)
    ImageDraw.Draw(hole).rounded_rectangle(
        box(x, y, x + sw, y + sh), (radius - 12) * SS, fill=255)
    big.paste((0, 0, 0, 0), mask=hole)
    ImageDraw.Draw(big).rounded_rectangle(
        box(w / 2 - 58, y - 12, w / 2 + 58, y + 18), 9 * SS, fill=(8, 8, 10, 255))
    img = big.resize((w, h), Image.LANCZOS)

    d = ImageDraw.Draw(img)
    cy = text_top
    for line in headline:
        centered(d, w, cy, line, font(head_size, "Bold"), WHITE)
        cy += round(head_size * 1.12)
    centered(d, w, cy + 18, sub, font(40, "Semibold"), SOFT)
    return img


def end_card(w, h, top):
    img = Image.new("RGBA", (w, h), (6, 6, 8, 255))
    icon = Image.open(ICON).convert("RGBA").resize((190, 190), Image.LANCZOS)
    img.alpha_composite(icon, ((w - 190) // 2, top))
    d = ImageDraw.Draw(img)
    centered(d, w, top + 235, "Try it free", font(96, "Bold"), WHITE)
    centered(d, w, top + 340, "for 24 hours.", font(96, "Bold"), WHITE)
    centered(d, w, top + 480, "Then $12.99 once. No subscription.",
             font(44, "Semibold"), SOFT)
    label, f = "macwall.app", font(48, "Semibold")
    half = d.textlength(label, font=f) / 2 + 56
    y = top + 585
    d.rounded_rectangle([w / 2 - half, y, w / 2 + half, y + 104], 52, fill=BLUE)
    d.text((w / 2, y + 52), label, font=f, fill=WHITE, anchor="mm")
    return img


def build(name, size, clips, headline, sub, screen, text_top, head_size, card_top):
    w, h = size
    x, y, sw, sh = screen
    film = sum(duration for _, _, duration in clips)
    with tempfile.TemporaryDirectory() as tmp:
        overlay, card = Path(tmp) / "overlay.png", Path(tmp) / "card.png"
        frame_overlay(w, h, screen, headline, sub, text_top, head_size).save(overlay)
        end_card(w, h, card_top).save(card)

        cmd = ["ffmpeg", "-v", "error", "-y"]
        for file, start, duration in clips:
            cmd += ["-ss", str(start), "-t", str(duration), "-i", str(MEDIA / file)]
        for still in (overlay, card):
            cmd += ["-loop", "1", "-framerate", str(FPS), "-t", str(film), "-i", str(still)]

        n = len(clips)
        graph = [
            f"[{i}:v]fps={FPS},scale={sw}:{sh}:force_original_aspect_ratio=increase:"
            f"flags=lanczos,crop={sw}:{sh},setsar=1,format=yuv420p[c{i}]"
            for i in range(n)
        ]
        graph += [
            "".join(f"[c{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=0,split[fg][b0]",
            # The lower part of the film only: no notch or clock in the backdrop.
            f"[b0]crop=iw:ih*0.58:0:ih*0.42,scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h},"
            "gblur=sigma=46,eq=brightness=-0.30:saturation=1.15[bg]",
            f"[bg][fg]overlay={x}:{y}[m0]",
            f"[m0][{n}:v]overlay=0:0[m1]",
            f"[{n + 1}:v]format=rgba,fade=in:st={film - END_CARD}:d=0.35:alpha=1[card]",
            f"[m1][card]overlay=0:0:enable='gte(t,{film - END_CARD})',format=yuv420p[v]",
        ]
        OUT.mkdir(parents=True, exist_ok=True)
        cmd += ["-filter_complex", ";".join(graph), "-map", "[v]", "-t", str(film),
                "-c:v", "libx264", "-preset", "slow", "-crf", "18",
                "-movflags", "+faststart", str(OUT / f"{name}.mp4")]
        subprocess.run(cmd, check=True)
    print(f"{name}.mp4  {w}x{h}  {film:g}s")


REEL = dict(size=(1080, 1920), screen=(90, 650, 900, 562), text_top=290,
            head_size=86, card_top=360)
FEED = dict(size=(1080, 1350), screen=(90, 480, 900, 562), text_top=110,
            head_size=86, card_top=250)
OFFER = "Free for 24 hours. Then $12.99 once."

MONTAGE = [
    ("hero-train-screen.mp4", 2, 2.0),
    ("catalog-film-space.mp4", 1, 1.6),
    ("catalog-film-cafe.mp4", 1, 1.6),
    ("catalog-film-nature.mp4", 1, 1.6),
    ("displays-city.mp4", 1, 1.6),
    ("displays-forest.mp4", 1, 4.1),
]
LOCK = [("lock-screen-live.mp4", 0, 10.5)]

if __name__ == "__main__":
    montage = dict(clips=MONTAGE, headline=["1,100+ live", "wallpapers for Mac"], sub=OFFER)
    build("12-catalog-montage-9x16", **REEL, **montage)
    build("12-catalog-montage-4x5", **FEED, **montage)
    build("13-lock-screen-9x16", **REEL, clips=LOCK,
          headline=["Your Mac Lock Screen", "can move"],
          sub="On macOS 26. Free for 24 hours, then $12.99 once.")
