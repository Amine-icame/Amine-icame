"""Turns the rendered frames into looping, transparent WebP films: python studio/encode.py [film ...]

Every pixel is one of two inks at one of a few opacities, so lossless WebP stays small and keeps the code sharp."""
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parent
OUT = ROOT.parent / "assets"
INK, ACCENT = (0x63, 0x81, 0xC4), (0xF2, 0x54, 0x1B)  # the "clear" inks of engine.js
LEVELS = {"hero": (0, 66, 118, 182, 255)}
FINE = (0, 32, 64, 100, 140, 180, 218, 255)


def flatten(path: Path, levels: tuple) -> Image.Image:
    r, _, _, alpha = Image.open(path).convert("RGBA").split()
    near = lambda steps: [min(steps, key=lambda s: abs(s - v)) for v in range(256)]
    hot = r.point([max(0, min(255, (v - INK[0]) * 255 // (ACCENT[0] - INK[0]))) for v in range(256)]).point(near((0, 128, 255)))
    alpha = alpha.point(near(levels))
    hot = ImageChops.multiply(hot, alpha.point(lambda v: 255 if v else 0))
    out = Image.composite(Image.new("RGB", r.size, ACCENT), Image.new("RGB", r.size, INK), hot)
    out.putalpha(alpha)
    return out


def encode(name: str) -> str:
    frames = [flatten(p, LEVELS.get(name, FINE)) for p in sorted((ROOT / ".frames" / name).glob("[0-9]*.png"))]
    out = OUT / f"{name}.webp"
    frames[0].save(out, save_all=True, append_images=frames[1:], duration=75, loop=0, lossless=True, quality=50, method=4)
    return f"{name}: {len(frames)} frames, {out.stat().st_size / 1e6:.2f} MB"


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    names = sys.argv[1:] or ["hero", "ebank", "breaker", "delivery", "xray"]
    with ProcessPoolExecutor(4) as pool:
        for line in pool.map(encode, names):
            print(line, flush=True)
