import math

import bpy
import numpy as np
from mathutils import Matrix

from .models import bicycle, door, fittings, lift, plant, radiator, window
from .shapes import box, cylinder, material, mesh_object, reset_scene, select
from .textures import save

HALF_WIDTH, HEIGHT, PAINT_HEIGHT, LINTEL_HEIGHT = 1.5, 2.7, 1.35, 2.1
DOOR_HALF = 0.6
LAMP_GAP = 3.0
LAMP_POWER = 5.5
CAB_LAMP_POWER = 5.0
LIGHT_RANGE = 6.0
ATLAS_HEIGHT = 14.6
ATLAS_ROWS = {"floor": 0.0, "ceiling": 3.1, "left": 6.2, "right": 9.0, "ends": 11.8}
SURFACE_KINDS = ("floor", "ceiling", "paint", "plaster")
DEFAULT_ALBEDO = (0.4, 0.38, 0.34)
ALBEDO = {
    "floor": (0.19, 0.125, 0.09), "ceiling": (0.62, 0.59, 0.53), "paint": (0.085, 0.12, 0.07), "plaster": (0.56, 0.49, 0.37),
    "leaf": (0.2, 0.09, 0.045), "frame": (0.05, 0.03, 0.018), "mat": (0.3, 0.2, 0.1),
    "bikepaint": (0.2, 0.01, 0.01), "rubber": (0.01, 0.01, 0.01), "cab": (0.22, 0.1, 0.05),
}
DOORS = ((-1, 3), (1, 5.5), (-1, 8), (1, 10.5), (-1, 13), (1, 15.5))
DOOR_PARTS = (("doorFrame", 0, 0), ("doorLeaf", 0, 0), ("lever", 0, 0), ("handle", 0.4, 1.08), ("doorbell", 0.7, 1.2))
FLAT_PROPS = (
    ((1.5, 2.6, 1.52), (0.06, 0.78, 0.94)),
    ((-1.5, 1.35, 1.5), (0.05, 0.36, 0.52)),
    ((1.5, 8, 1.66), (0.07, 0.7, 0.55)),
)


def on_wall(side, along, up=0.0, out=0.0, x=0.0):
    turn = Matrix.Rotation(-side * math.pi / 2, 4, "Z")
    return Matrix.Translation((side * HALF_WIDTH, along, 0)) @ turn @ Matrix.Translation((x, -out, up))


def bicycle_matrix(on_ceiling):
    if on_ceiling:
        return on_wall(-1, 5.45, HEIGHT, 0.34) @ Matrix.Rotation(-0.09, 4, "X") @ Matrix.Rotation(math.pi, 4, "Y")
    return on_wall(-1, 5.45, 0, 0.34) @ Matrix.Rotation(0.09, 4, "X")


def place_props(length, bike_on_ceiling):
    for build in (door, bicycle, radiator, window, lift, fittings, plant):
        build()
    models = {o.name: o for o in bpy.data.objects}

    def place(model, matrix):
        copy = models[model].copy()
        copy.matrix_world = matrix @ copy.matrix_world
        bpy.context.collection.objects.link(copy)

    for side, along in DOORS:
        for model, x, up in DOOR_PARTS:
            place(model, on_wall(side, along, up, x=x))
    bike = bicycle_matrix(bike_on_ceiling)
    place("bikeFrame", bike)
    for x in (-0.52, 0.52):
        place("wheel", bike @ Matrix.Translation((x, 0, 0.342)))
    place("window", on_wall(-1, 15.6))
    place("radiator", on_wall(-1, 15.6))
    place("cabinet", on_wall(-1, 14.2, 1.55))
    place("plant", on_wall(1, 9.1, 0, 0.24))
    place("liftTrim", Matrix.Rotation(math.pi, 4, "Z"))
    place("liftTrim", Matrix.Translation((0, length, 0)))
    for model in models.values():
        bpy.data.objects.remove(model)

    for position, size in FLAT_PROPS:
        box(size, position, "frame", 0.004)
    for side, z in ((-1, 2.61), (1, 2.56)):
        cylinder(0.026, length, (side * (HALF_WIDTH - 0.07), length / 2, z), "enamel", "y")


class Shell:
    def __init__(self, length):
        self.length = length
        self.vertices, self.faces, self.uvs, self.kinds = [], [], [], []

    def add_quad(self, corners, atlas_corners, kind):
        first = len(self.vertices)
        self.faces.append(tuple(range(first, first + 4)))
        self.vertices.extend(corners)
        self.uvs.extend((u / self.length, v / ATLAS_HEIGHT) for u, v in atlas_corners)
        self.kinds.append(kind)

    def add_floor_and_ceiling(self):
        half, length = HALF_WIDTH, self.length
        floor, ceiling = ATLAS_ROWS["floor"], ATLAS_ROWS["ceiling"]
        self.add_quad(
            [(-half, 0, 0), (half, 0, 0), (half, length, 0), (-half, length, 0)],
            [(0, floor), (0, floor + 3), (length, floor + 3), (length, floor)],
            "floor",
        )
        self.add_quad(
            [(-half, 0, HEIGHT), (-half, length, HEIGHT), (half, length, HEIGHT), (half, 0, HEIGHT)],
            [(0, ceiling), (length, ceiling), (length, ceiling + 3), (0, ceiling + 3)],
            "ceiling",
        )

    def add_side_walls(self, low, high, kind):
        half, length = HALF_WIDTH, self.length
        left, right = ATLAS_ROWS["left"], ATLAS_ROWS["right"]
        self.add_quad(
            [(-half, 0, low), (-half, length, low), (-half, length, high), (-half, 0, high)],
            [(0, left + low), (length, left + low), (length, left + high), (0, left + high)],
            kind,
        )
        self.add_quad(
            [(half, length, low), (half, 0, low), (half, 0, high), (half, length, high)],
            [(length, right + low), (0, right + low), (0, right + high), (length, right + high)],
            kind,
        )

    def add_end_walls(self, low, high, kind):
        row = ATLAS_ROWS["ends"]
        above_door = max(low, LINTEL_HEIGHT)
        for y, shift, flip in ((0, 1.5, False), (self.length, 4.6, True)):
            for x0, x1, bottom in ((-HALF_WIDTH, -DOOR_HALF, low), (DOOR_HALF, HALF_WIDTH, low), (-DOOR_HALF, DOOR_HALF, above_door)):
                if bottom >= high:
                    continue
                outline = [(x0, bottom), (x0, high), (x1, high), (x1, bottom)]
                if flip:
                    outline.reverse()
                self.add_quad([(x, y, z) for x, z in outline], [(x + shift, row + z) for x, z in outline], kind)

    def build(self):
        self.add_floor_and_ceiling()
        for low, high, kind in ((0, PAINT_HEIGHT, "paint"), (PAINT_HEIGHT, HEIGHT, "plaster")):
            self.add_side_walls(low, high, kind)
            self.add_end_walls(low, high, kind)
        shell = mesh_object("shell", self.vertices, self.faces, SURFACE_KINDS[0])
        for kind in SURFACE_KINDS[1:]:
            shell.data.materials.append(material(kind))
        layer = shell.data.uv_layers.new(name="atlas")
        for i, uv in enumerate(self.uvs):
            layer.data[i].uv = uv
        for polygon, kind in zip(shell.data.polygons, self.kinds):
            polygon.material_index = SURFACE_KINDS.index(kind)
        return shell


def add_cab(y, side):
    for x in (-0.92, 0.92):
        box((0.04, 2.2, HEIGHT), (x, y + side * 1.12, HEIGHT / 2), "cab", 0)
    box((1.9, 0.04, HEIGHT), (0, y + side * 2.24, HEIGHT / 2), "cab", 0)
    for z in (-0.02, HEIGHT - 0.08):
        box((1.9, 2.2, 0.04), (0, y + side * 1.13, z), "cab", 0)


def add_lamp(position, power, radius):
    data = bpy.data.lights.new("lamp", "POINT")
    data.energy = power * 4 * math.pi
    data.shadow_soft_size = radius
    lamp = bpy.data.objects.new("lamp", data)
    lamp.location = position
    bpy.context.collection.objects.link(lamp)


def add_lamps_and_cabs(length):
    for i in range(int(length / LAMP_GAP)):
        add_lamp((0, LAMP_GAP * (i + 0.5), HEIGHT - 0.24), LAMP_POWER, 0.12)
    for y, side in ((0, -1), (length, 1)):
        add_cab(y, side)
        add_lamp((0, y + side * 1.2, HEIGHT - 0.45), CAB_LAMP_POWER, 0.2)


def prepare_materials(image):
    for surface in bpy.data.materials:
        surface.use_nodes = True
        nodes = surface.node_tree.nodes
        shader = next((n for n in nodes if n.type == "BSDF_PRINCIPLED"), None)
        if shader is None:
            shader = nodes.new("ShaderNodeBsdfPrincipled")
            output = next((n for n in nodes if n.type == "OUTPUT_MATERIAL"), None) or nodes.new("ShaderNodeOutputMaterial")
            surface.node_tree.links.new(shader.outputs[0], output.inputs[0])
        shader.inputs["Base Color"].default_value = (*ALBEDO.get(surface.name, DEFAULT_ALBEDO), 1)
        shader.inputs["Roughness"].default_value = 0.9
        target = nodes.new("ShaderNodeTexImage")
        target.image = image
        nodes.active = target


def use_cycles_on_gpu():
    preferences = bpy.context.preferences.addons["cycles"].preferences
    preferences.compute_device_type = "METAL"
    preferences.get_devices()
    for device in preferences.devices:
        device.use = True
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "GPU"
    scene.cycles.samples = 64
    scene.cycles.diffuse_bounces = 4


def read_irradiance(image):
    width, height = image.size
    pixels = np.empty(width * height * 4, dtype=np.float32)
    image.pixels.foreach_get(pixels)
    white_surface_radiance = pixels.reshape(height, width, 4)[..., :3]
    return white_surface_radiance * math.pi


def soften(light):
    for axis in (0, 1):
        light = 0.25 * np.roll(light, 1, axis) + 0.5 * light + 0.25 * np.roll(light, -1, axis)
    return light


def to_srgb(value):
    return np.where(value <= 0.0031308, value * 12.92, 1.055 * value ** (1 / 2.4) - 0.055)


def bake_corridor(name, length=18.0, bike_on_ceiling=False):
    reset_scene()
    place_props(length, bike_on_ceiling)
    shell = Shell(length).build()
    add_lamps_and_cabs(length)
    image = bpy.data.images.new("light", 2048, 1664, float_buffer=True)
    prepare_materials(image)
    use_cycles_on_gpu()
    select([shell])
    bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"}, margin=6, use_clear=True)
    light = soften(read_irradiance(image))
    save(name, to_srgb(np.clip(light / LIGHT_RANGE, 0, 1)), 95)
