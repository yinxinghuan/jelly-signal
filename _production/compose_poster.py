from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "_production" / "poster-source-3.webp"
OUTPUT = ROOT / "public" / "poster.png"
THUMB = ROOT / "_production" / "poster-thumb.png"

image = Image.open(SOURCE).convert("RGB").resize((1024, 1024), Image.Resampling.LANCZOS)
veil = Image.new("RGBA", image.size, (0, 0, 0, 0))
pixels = veil.load()
for y in range(285):
    alpha = round(188 * (1 - y / 285) ** 1.55)
    for x in range(1024):
        pixels[x, y] = (0, 7, 12, alpha)
image = Image.alpha_composite(image.convert("RGBA"), veil)

draw = ImageDraw.Draw(image)
title = ImageFont.truetype("/System/Library/Fonts/Supplemental/Andale Mono.ttf", 61)
small = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 14)
draw.text((52, 38), "ALTERU / ABYSS SIGNAL 03", font=small, fill=(92, 236, 255, 225))
draw.multiline_text(
    (48, 61),
    "JELLY /\nSIGNAL",
    font=title,
    fill=(239, 253, 255, 255),
    spacing=-14,
)

rgb = image.convert("RGB")
rgb.quantize(
    colors=256,
    method=Image.Quantize.MEDIANCUT,
    dither=Image.Dither.FLOYDSTEINBERG,
).save(OUTPUT, "PNG", optimize=True)
rgb.resize((160, 160), Image.Resampling.LANCZOS).save(
    THUMB, "PNG", optimize=True
)
