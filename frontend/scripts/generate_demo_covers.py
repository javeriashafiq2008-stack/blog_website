"""Generate self-contained editorial cover art for the demo fixture.

The demo build must never depend on a remote image host: recruiters may open
the Vercel URL from a restricted network. These abstract covers are generated
locally and committed under frontend/public/demo/covers.

Usage:
    python frontend/scripts/generate_demo_covers.py
"""

from __future__ import annotations

import math
import random
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "public" / "demo" / "covers"
WIDTH, HEIGHT = 1600, 900

PALETTES = {
    "web-development": ("#0b1220", "#1e3a8a", "#60a5fa", "grid"),
    "backend-development": ("#042f2e", "#115e59", "#2dd4bf", "layers"),
    "artificial-intelligence": ("#1e1b4b", "#6d28d9", "#c4b5fd", "orb"),
    "react": ("#08131f", "#0e7490", "#67e8f9", "orbit"),
    "software-engineering": ("#171412", "#44403c", "#fbbf24", "blueprint"),
    "ui-ux": ("#3b0713", "#be123c", "#fda4af", "shapes"),
    "career-learning": ("#14210a", "#4d7c0f", "#bef264", "steps"),
    "developer-productivity": ("#04200f", "#15803d", "#86efac", "arcs"),
    "technology-trends": ("#151233", "#7e22ce", "#f0abfc", "network"),
    "general": ("#141417", "#52525b", "#e4e4e7", "waves"),
}


def hex_rgb(value: str) -> tuple[int, int, int]:
    value = value.lstrip("#")
    return tuple(int(value[i : i + 2], 16) for i in (0, 2, 4))


def gradient(top: str, bottom: str) -> Image.Image:
    top_rgb = np.array(hex_rgb(top), dtype=np.float32)
    bottom_rgb = np.array(hex_rgb(bottom), dtype=np.float32)
    ramp = np.linspace(0.0, 1.0, HEIGHT, dtype=np.float32)[:, None, None]
    canvas = top_rgb[None, None, :] * (1 - ramp) + bottom_rgb[None, None, :] * ramp
    canvas = np.repeat(canvas, WIDTH, axis=1)
    return Image.fromarray(np.clip(canvas, 0, 255).astype(np.uint8), "RGB")


def add_radial_glow(image: Image.Image, color: tuple[int, int, int], center, radius, strength=120):
    yy, xx = np.mgrid[0:HEIGHT, 0:WIDTH]
    distance = np.sqrt((xx - center[0]) ** 2 + (yy - center[1]) ** 2)
    falloff = np.clip(1 - distance / radius, 0, 1) ** 2.2
    base = np.asarray(image, dtype=np.float32)
    glow = np.array(color, dtype=np.float32)
    blended = base + (glow - base) * (falloff[..., None] * (strength / 255.0))
    return Image.fromarray(np.clip(blended, 0, 255).astype(np.uint8), "RGB")


def overlay_layer():
    return Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))


def compose(base: Image.Image, layer: Image.Image, blur=0) -> Image.Image:
    if blur:
        layer = layer.filter(ImageFilter.GaussianBlur(blur))
    return Image.alpha_composite(base.convert("RGBA"), layer).convert("RGB")


def draw_grid(draw, accent):
    for x in range(0, WIDTH, 72):
        alpha = 34 if x % 216 else 62
        draw.line([(x, 0), (x, HEIGHT)], fill=accent + (alpha,), width=1)
    for y in range(0, HEIGHT, 72):
        alpha = 34 if y % 216 else 62
        draw.line([(0, y), (WIDTH, y)], fill=accent + (alpha,), width=1)


def cover_web(base, accent, rng):
    layer = overlay_layer()
    draw = ImageDraw.Draw(layer)
    draw_grid(draw, accent)
    for i, (x, y, w, h) in enumerate([(230, 170, 640, 400), (760, 260, 620, 380), (520, 520, 480, 250)]):
        alpha = 40 + i * 12
        draw.rounded_rectangle([x, y, x + w, y + h], radius=28, outline=accent + (alpha + 70,), width=2, fill=accent + (alpha // 3,))
        for line in range(4):
            draw.line([(x + 34, y + 58 + line * 42), (x + w - 34, y + 58 + line * 42)], fill=accent + (alpha + 30,), width=6 if line == 0 else 3)
    return compose(base, layer, blur=0.6)


def cover_layers(base, accent, rng):
    layer = overlay_layer()
    draw = ImageDraw.Draw(layer)
    for i in range(9):
        y = 120 + i * 78
        x0 = 140 + int(math.sin(i * 0.8) * 90) + rng.randint(-20, 20)
        x1 = 1460 - i * 26
        width = 16 - i
        draw.rounded_rectangle([x0, y, x1, y + 34], radius=17, fill=accent + (26 + i * 8,))
        draw.rounded_rectangle([x0, y, x1, y + 34], radius=17, outline=accent + (80,), width=1)
    for i in range(6):
        cx = 1180 + rng.randint(-40, 40)
        cy = 180 + i * 100
        draw.ellipse([cx - 9, cy - 9, cx + 9, cy + 9], fill=accent + (200,))
        draw.line([(cx, cy), (cx, cy + 100)], fill=accent + (70,), width=1)
    return compose(base, layer, blur=0.4)


def cover_orb(base, accent, rng):
    base = add_radial_glow(base, accent, (1120, 430), 760, 170)
    layer = overlay_layer()
    draw = ImageDraw.Draw(layer)
    cx, cy = 1120, 430
    for i, radius in enumerate([340, 280, 220, 160, 100]):
        draw.ellipse([cx - radius, cy - radius, cx + radius, cy + radius], outline=accent + (70 - i * 8,), width=2)
    draw.ellipse([cx - 74, cy - 74, cx + 74, cy + 74], fill=accent + (200,))
    for _ in range(90):
        angle = rng.random() * math.tau
        dist = rng.randint(120, 740)
        px = cx + math.cos(angle) * dist
        py = cy + math.sin(angle) * dist * 0.7
        size = rng.choice([1, 1, 2, 3])
        draw.ellipse([px - size, py - size, px + size, py + size], fill=accent + (rng.randint(60, 190),))
    return compose(base, layer, blur=0.5)


def cover_orbit(base, accent, rng):
    base = add_radial_glow(base, accent, (1120, 450), 620, 110)
    layer = overlay_layer()
    draw = ImageDraw.Draw(layer)
    cx, cy = 1120, 450
    for angle in (20, 80, 140):
        box = [cx - 420, cy - 180, cx + 420, cy + 180]
        ring = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
        ImageDraw.Draw(ring).ellipse(box, outline=accent + (120,), width=3)
        layer = Image.alpha_composite(layer, ring.rotate(angle, center=(cx, cy), resample=Image.BICUBIC))
    draw = ImageDraw.Draw(layer)
    draw.ellipse([cx - 46, cy - 46, cx + 46, cy + 46], fill=accent + (220,))
    for _ in range(24):
        angle = rng.random() * math.tau
        dist = rng.randint(120, 400)
        px = cx + math.cos(angle) * dist
        py = cy + math.sin(angle) * dist * 0.45
        draw.ellipse([px - 5, py - 5, px + 5, py + 5], fill=accent + (rng.randint(90, 200),))
    return compose(base, layer, blur=0.4)


def cover_blueprint(base, accent, rng):
    layer = overlay_layer()
    draw = ImageDraw.Draw(layer)
    for x in range(80, WIDTH, 48):
        draw.line([(x, 90), (x, HEIGHT - 90)], fill=accent + (18,), width=1)
    for y in range(90, HEIGHT, 48):
        draw.line([(80, y), (WIDTH - 80, y)], fill=accent + (18,), width=1)
    cx, cy = 1080, 450
    for radius in [110, 200, 300, 380]:
        draw.ellipse([cx - radius, cy - radius * 0.72, cx + radius, cy + radius * 0.72], outline=accent + (95,), width=2)
    draw.line([(180, 690), (900, 150)], fill=accent + (130,), width=2)
    draw.line([(360, 820), (1250, 120)], fill=accent + (60,), width=2)
    for i in range(5):
        x, y = 260 + i * 240, 700 - i * 40
        draw.rectangle([x, y, x + 130, y + 54], outline=accent + (110,), width=2)
        draw.text((x + 14, y + 14), f"0{i + 1}", fill=accent + (170,), font=font(22))
    return compose(base, layer, blur=0.3)


def cover_shapes(base, accent, rng):
    layer = overlay_layer()
    draw = ImageDraw.Draw(layer)
    blobs = [(300, 300, 360), (720, 560, 300), (1080, 280, 420), (1320, 650, 260)]
    for i, (x, y, r) in enumerate(blobs):
        draw.rounded_rectangle([x - r / 2, y - r / 2, x + r / 2, y + r / 2], radius=72, fill=accent + (40 + i * 10,), outline=accent + (120,), width=2)
    draw.arc([420, 120, 1180, 880], start=200, end=340, fill=accent + (170,), width=10)
    draw.ellipse([860, 380, 980, 500], fill=accent + (170,))
    return compose(base, layer, blur=2.4)


def cover_steps(base, accent, rng):
    layer = overlay_layer()
    draw = ImageDraw.Draw(layer)
    for i in range(7):
        x0, y0 = 180 + i * 172, 720 - i * 82
        draw.rounded_rectangle([x0, y0, x0 + 154, y0 + 70], radius=18, fill=accent + (30 + i * 6,), outline=accent + (110,), width=2)
        draw.line([(x0 + 18, y0 + 22), (x0 + 118, y0 + 22)], fill=accent + (110,), width=4)
    draw.line([(160, 810), (1340, 210)], fill=accent + (150,), width=2)
    return compose(base, layer, blur=0.5)


def cover_arcs(base, accent, rng):
    layer = overlay_layer()
    draw = ImageDraw.Draw(layer)
    cx, cy = 1080, 470
    for i in range(8):
        r = 80 + i * 62
        draw.arc([cx - r, cy - r, cx + r, cy + r], start=140, end=400, fill=accent + (100 - i * 5,), width=6)
    draw.line([(cx, cy), (cx + 250, cy - 250)], fill=accent + (200,), width=6)
    draw.ellipse([cx - 18, cy - 18, cx + 18, cy + 18], fill=accent + (230,))
    for i in range(20):
        x = 160 + i * 56
        h = 40 + (i * 37) % 250
        draw.rounded_rectangle([x, 760 - h, x + 22, 760], radius=11, fill=accent + (40 + (i % 5) * 8,))
    return compose(base, layer, blur=0.4)


def cover_network(base, accent, rng):
    layer = overlay_layer()
    draw = ImageDraw.Draw(layer)
    points = [(rng.randint(180, 1420), rng.randint(140, 760)) for _ in range(34)]
    for i, (x1, y1) in enumerate(points):
        for x2, y2 in points[i + 1 :]:
            dist = math.hypot(x2 - x1, y2 - y1)
            if dist < 260:
                draw.line([(x1, y1), (x2, y2)], fill=accent + (40,), width=1)
    for i, (x, y) in enumerate(points):
        r = 6 if i % 7 else 12
        draw.ellipse([x - r, y - r, x + r, y + r], fill=accent + (120 + (i * 17) % 100,))
    return compose(base, layer, blur=0.4)


def cover_waves(base, accent, rng):
    layer = overlay_layer()
    draw = ImageDraw.Draw(layer)
    for band in range(7):
        points = []
        for x in range(0, WIDTH + 20, 20):
            y = 420 + band * 34 + math.sin((x / 210) + band * 0.7) * (70 - band * 6)
            points.append((x, y))
        draw.line(points, fill=accent + (50,), width=2)
    return compose(base, layer, blur=0.8)


DRAWERS = {
    "grid": cover_web,
    "layers": cover_layers,
    "orb": cover_orb,
    "orbit": cover_orbit,
    "blueprint": cover_blueprint,
    "shapes": cover_shapes,
    "steps": cover_steps,
    "arcs": cover_arcs,
    "network": cover_network,
    "waves": cover_waves,
}

_font_cache: dict[int, ImageFont.FreeTypeFont] = {}


def font(size: int):
    if size not in _font_cache:
        try:
            _font_cache[size] = ImageFont.truetype("C:/Windows/Fonts/seguisb.ttf", size)
        except OSError:
            _font_cache[size] = ImageFont.load_default()
    return _font_cache[size]


def add_grain(image: Image.Image, rng) -> Image.Image:
    array = np.asarray(image, dtype=np.float32)
    noise = np.random.default_rng(rng.randint(0, 1_000_000)).normal(0, 5.5, array.shape[:2])
    array = array + noise[..., None]
    return Image.fromarray(np.clip(array, 0, 255).astype(np.uint8), "RGB")


def add_vignette(image: Image.Image) -> Image.Image:
    yy, xx = np.mgrid[0:HEIGHT, 0:WIDTH]
    nx = (xx - WIDTH / 2) / (WIDTH / 2)
    ny = (yy - HEIGHT / 2) / (HEIGHT / 2)
    radius = np.sqrt(nx**2 + ny**2) / math.sqrt(2)
    factor = np.clip(1.06 - radius**2 * 0.5, 0.55, 1.0)[..., None]
    array = np.asarray(image, dtype=np.float32) * factor
    return Image.fromarray(np.clip(array, 0, 255).astype(np.uint8), "RGB")


def add_wordmark(image: Image.Image) -> Image.Image:
    layer = overlay_layer()
    draw = ImageDraw.Draw(layer)
    label = "R E A D I U M"
    draw.text((WIDTH - 250, HEIGHT - 62), label, fill=(255, 255, 255, 130), font=font(18))
    return compose(image, layer)


def build(name: str, top: str, bottom: str, accent_hex: str, motif: str, seed: int) -> Image.Image:
    rng = random.Random(seed)
    accent = hex_rgb(accent_hex)
    image = gradient(top, bottom)
    image = add_radial_glow(image, accent, (WIDTH * 0.7, HEIGHT * 0.42), 900, 80)
    image = DRAWERS[motif](image, accent, rng)
    image = add_vignette(image)
    image = add_grain(image, rng)
    image = add_wordmark(image)
    return image.resize((1200, 675), Image.LANCZOS)


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for index, (name, (top, bottom, accent, motif)) in enumerate(PALETTES.items()):
        image = build(name, top, bottom, accent, motif, seed=1000 + index * 37)
        target = OUT_DIR / f"{name}.jpg"
        image.save(target, "JPEG", quality=87, optimize=True, progressive=True)
        print(f"wrote {target.relative_to(ROOT)} ({target.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
