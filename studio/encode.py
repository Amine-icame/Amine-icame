"""Turns the rendered frames into looping WebP films: python studio/encode.py [film ...]"""
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent
OUT = ROOT.parent / "assets"


def encode(name: str) -> str:
    frames = [Image.open(p).convert("RGB") for p in sorted((ROOT / ".frames" / name).glob("[0-9]*.png"))]
    out = OUT / f"{name}.webp"
    frames[0].save(out, save_all=True, append_images=frames[1:], duration=75, loop=0, quality=42, method=4)
    return f"{name}: {len(frames)} frames, {out.stat().st_size / 1e6:.2f} MB"


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    names = sys.argv[1:] or sorted(p.name for p in (ROOT / ".frames").iterdir() if p.is_dir() and any(p.glob("[0-9]*.png")))
    with ProcessPoolExecutor(3) as pool:
        for line in pool.map(encode, names):
            print(line, flush=True)
