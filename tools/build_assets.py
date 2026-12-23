import os
import sys
import time

import bpy

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from corridor import models
from corridor.light import bake_corridor
from corridor.shapes import reset_scene
from corridor.textures import OUT, build_textures

MODELS = ("door", "bicycle", "radiator", "window", "lamp", "lift", "fittings", "plant", "guard")
BAKES = {
    "light_short": lambda: bake_corridor("light-short"),
    "light_long": lambda: bake_corridor("light-long", length=36.0),
    "light_bike": lambda: bake_corridor("light-bike", bike_on_ceiling=True),
}


def build_model(name):
    getattr(models, name)()
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name + ".glb"), export_format="GLB", export_yup=True)


def build(name):
    reset_scene()
    if name == "textures":
        build_textures()
    elif name in BAKES:
        BAKES[name]()
    else:
        build_model(name)


def main():
    os.makedirs(OUT, exist_ok=True)
    requested = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    for name in requested or ("textures", *MODELS, *BAKES):
        started = time.time()
        build(name)
        print(f"BUILT {name:12} {time.time() - started:5.1f} s", flush=True)


if __name__ == "__main__":
    main()
