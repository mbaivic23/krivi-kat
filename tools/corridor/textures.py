import os

import bpy
import numpy as np

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "public", "assets")
TILE_PIXELS = 1024


def noise(low, high, slope=1.0, seed=0, stretch=(1, 1), n=TILE_PIXELS):
    rng = np.random.default_rng(seed)
    fy = np.fft.fftfreq(n)[:, None] * n * stretch[1]
    fx = np.fft.rfftfreq(n)[None, :] * n * stretch[0]
    f = np.hypot(fx, fy)
    keep = np.exp(-((f / high) ** 4)) * (1 - np.exp(-((f / low) ** 4)))
    amp = keep / np.maximum(f, 1) ** slope
    spectrum = amp * np.exp(2j * np.pi * rng.random(f.shape))
    result = np.fft.irfft2(spectrum, s=(n, n))
    return (result - result.mean()) / result.std()


def step(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def tint(color, shade):
    return np.clip(np.array(color)[None, None, :] / 255 * shade[..., None], 0, 1)


def save(name, pixels, quality=90):
    if pixels.ndim == 2:
        pixels = np.repeat(pixels[..., None], 3, axis=2)
    h, w, _ = pixels.shape
    image = bpy.data.images.new(name, w, h, alpha=False)
    data = np.ones((h, w, 4), dtype=np.float32)
    data[..., :3] = np.clip(pixels, 0, 1)
    image.pixels.foreach_set(data.ravel())
    image.file_format = "JPEG"
    image.filepath_raw = os.path.join(OUT, name + ".jpg")
    image.save(quality=quality)
    bpy.data.images.remove(image)


def save_normal(name, height, strength):
    dx = (np.roll(height, -1, 1) - np.roll(height, 1, 1)) * strength
    dy = (np.roll(height, -1, 0) - np.roll(height, 1, 0)) * strength
    length = np.sqrt(dx * dx + dy * dy + 1)
    save(name + "-normal", np.stack([-dx / length, -dy / length, 1 / length], 2) * 0.5 + 0.5, 92)


def build_textures():
    save("painted-wood", tint((222, 222, 218), 1 + 0.03 * noise(3, 80, 0.9, 34, (1, 9))))

    fine_lines = noise(40, 500, 0.4, 41, (1, 40))
    save_normal("metal", fine_lines * 0.12 + noise(2, 12, 1.4, 44) * 0.5, 0.35)

    fibre = noise(50, 420, 0.4, 51, (1, 3)) + noise(50, 420, 0.4, 52, (3, 1))
    save("coir", tint((138, 101, 60), 1 + 0.17 * fibre))
    save_normal("coir", fibre, 1.1)

    bands = noise(3, 40, 0.9, 61, (7, 1)) + 0.35 * noise(20, 200, 0.8, 62)
    save("plant", tint((92, 116, 74), 1 + 0.24 * bands))

    save_normal("skin", noise(40, 220, 0.6, 74) * 0.5 + noise(6, 40, 1, 75), 0.5)
    save_normal("paper", noise(1, 26, 1.5, 81) * 5, 0.35)

    build_wall_grime()
    build_floor_grime()


def build_wall_grime():
    h, w = 512, 2048
    wide = noise(3, 60, 1.1, 91, n=2048)[:h * 4:4, :]
    spots = noise(8, 120, 1.0, 92, n=2048)[:h * 4:4, :]
    drips = noise(20, 300, 0.7, 93, (1, 40), n=2048)[:h * 4:4, :]
    v = np.linspace(0, 1, h)[:, None]
    low = np.exp(-v / 0.07)
    hand = np.exp(-(((v - 0.42) / 0.12) ** 2))
    top = np.exp(-(1 - v) / 0.09)
    dirt = low * (0.42 + 0.16 * wide) + hand * 0.13 * step(spots, 0.2, 2.2) + top * (0.18 + 0.07 * wide)
    dirt += 0.12 * step(drips, 1.3, 2.6) * step(wide, 0.0, 1.5) + 0.035 * wide
    save("grime-wall", 1 - np.clip(dirt, 0, 0.75))


def build_floor_grime():
    wide = noise(3, 60, 1.1, 95, n=2048)[:, ::4]
    u = np.linspace(-1, 1, 512)[None, :]
    dirt = 0.4 * np.abs(u) ** 6 + 0.07 * wide + 0.10 * step(noise(5, 100, 1, 96, n=2048)[:, ::4], 1.2, 2.4)
    save("grime-floor", 1 - np.clip(dirt + 0.05, 0, 0.7))
