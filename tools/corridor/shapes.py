import math

import bpy
import numpy as np
from mathutils import Matrix, Vector

MATERIALS = {}


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MATERIALS.clear()


def material(name):
    if name not in MATERIALS:
        MATERIALS[name] = bpy.data.materials.new(name)
    return MATERIALS[name]


def mesh_object(name, vertices, faces, mat):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([tuple(v) for v in vertices], [], faces)
    mesh.materials.append(material(mat))
    result = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(result)
    return result


def select(objects):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objects:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]


def apply(o):
    select([o])
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.object.convert(target="MESH")
    return o


def box(size, at, mat, bevel=0.004, segments=3):
    bpy.ops.mesh.primitive_cube_add(size=1, location=at)
    o = bpy.context.object
    o.scale = size
    bpy.ops.object.transform_apply(location=False, scale=True)
    o.data.materials.append(material(mat))
    if bevel:
        m = o.modifiers.new("bevel", "BEVEL")
        m.width = min(bevel, min(size) * 0.45)
        m.segments = segments
        m.limit_method = "NONE"
    return apply(o)


def cylinder(radius, depth, at, mat, axis="y", bevel=0.0, segments=40):
    bpy.ops.mesh.primitive_cylinder_add(radius=radius, depth=depth, vertices=segments, location=at)
    o = bpy.context.object
    o.rotation_euler = {"x": (0, math.pi / 2, 0), "y": (math.pi / 2, 0, 0), "z": (0, 0, 0)}[axis]
    o.data.materials.append(material(mat))
    if bevel:
        m = o.modifiers.new("bevel", "BEVEL")
        m.width = bevel
        m.segments = 3
        m.angle_limit = math.radians(50)
    return apply(o)


def ellipsoid(radii, at, mat, rotation=(0, 0, 0), segments=32):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=segments, ring_count=segments // 2, location=at, rotation=rotation)
    o = bpy.context.object
    o.scale = radii
    o.data.materials.append(material(mat))
    return apply(o)


def torus(major, minor, at, mat, axis="y"):
    bpy.ops.mesh.primitive_torus_add(major_radius=major, minor_radius=minor, major_segments=72, minor_segments=14, location=at)
    o = bpy.context.object
    if axis == "y":
        o.rotation_euler = (math.pi / 2, 0, 0)
    o.data.materials.append(material(mat))
    return apply(o)


def tube(points, radii, mat, sides=14, smooth=True):
    points = [Vector(p) for p in points]
    if not hasattr(radii, "__len__"):
        radii = [radii] * len(points)
    ts = np.linspace(0, len(points) - 1, (len(points) - 1) * 10 + 1) if smooth else np.arange(len(points))

    def at(t):
        i = min(int(t), len(points) - 2)
        f = t - i
        if not smooth:
            return points[i].lerp(points[i + 1], f)
        p0, p1, p2, p3 = points[max(i - 1, 0)], points[i], points[i + 1], points[min(i + 2, len(points) - 1)]
        return 0.5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f ** 3)

    centers = [at(t) for t in ts]
    vertices, faces = [], []
    normal = None
    for k, center in enumerate(centers):
        ahead = (centers[min(k + 1, len(centers) - 1)] - centers[max(k - 1, 0)]).normalized()
        if normal is None:
            normal = ahead.orthogonal()
        normal = (normal - ahead * normal.dot(ahead)).normalized()
        side = ahead.cross(normal)
        radius = float(np.interp(ts[k], range(len(radii)), radii))
        for s in range(sides):
            a = 2 * math.pi * s / sides
            vertices.append(center + (normal * math.cos(a) + side * math.sin(a)) * radius)
    for k in range(len(centers) - 1):
        for s in range(sides):
            n = (s + 1) % sides
            faces.append((k * sides + s, k * sides + n, (k + 1) * sides + n, (k + 1) * sides + s))
    faces.append(tuple(reversed(range(sides))))
    last = (len(centers) - 1) * sides
    faces.append(tuple(range(last, last + sides)))
    return mesh_object("tube", vertices, faces, mat)


def fuse(parts, voxel, smooth=8):
    select(parts)
    if len(parts) > 1:
        bpy.ops.object.join()
    o = bpy.context.object
    m = o.modifiers.new("remesh", "REMESH")
    m.mode = "VOXEL"
    m.voxel_size = voxel
    m = o.modifiers.new("smooth", "SMOOTH")
    m.factor = 0.5
    m.iterations = smooth
    return apply(o)


def finish(name, parts, angle=40, move=(0, 0, 0)):
    select(parts)
    if len(parts) > 1:
        bpy.ops.object.join()
    o = bpy.context.object
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    if any(move):
        o.data.transform(Matrix.Translation(move))
    bpy.context.scene.cursor.location = (0, 0, 0)
    bpy.ops.object.origin_set(type="ORIGIN_CURSOR")
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.normals_make_consistent(inside=False)
    if not o.data.uv_layers:
        o.data.uv_layers.new()
    bpy.ops.uv.cube_project(cube_size=1.0, correct_aspect=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(angle))
    o.name = o.data.name = name
    return o
