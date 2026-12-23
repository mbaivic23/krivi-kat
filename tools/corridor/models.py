import math

import numpy as np
from mathutils import Vector

from .shapes import box, cylinder, ellipsoid, finish, fuse, mesh_object, torus, tube


def door():
    casing = []
    for side in (-1, 1):
        casing.append(box((0.095, 0.05, 2.16), (side * 0.515, -0.02, 1.08), "frame", 0.012))
        casing.append(box((0.025, 0.03, 2.08), (side * 0.462, -0.012, 1.04), "frame", 0.005))
    casing.append(box((0.935, 0.05, 0.095), (0, -0.02, 2.1125), "frame", 0.012))
    casing.append(box((0.94, 0.06, 0.018), (0, -0.02, 0.009), "steel", 0.006))
    finish("doorFrame", casing)

    leaf = [box((0.9, 0.04, 2.04), (0, 0.004, 1.042), "leaf", 0.004)]
    for low, high in ((0.16, 0.86), (1.08, 1.9)):
        for z in (low, high):
            leaf.append(box((0.66, 0.022, 0.03), (0, -0.02, z), "leaf", 0.009))
        for x in (-0.315, 0.315):
            leaf.append(box((0.03, 0.022, high - low + 0.03), (x, -0.02, (low + high) / 2), "leaf", 0.009))
        leaf.append(box((0.5, 0.012, high - low - 0.14), (0, -0.018, (low + high) / 2), "leaf", 0.006))
    for z in (0.25, 1.05, 1.85):
        leaf.append(cylinder(0.009, 0.09, (-0.452, -0.022, z), "steel", "z", 0.002))
    finish("doorLeaf", leaf)

    lever = [box((0.042, 0.008, 0.23), (0.4, -0.02, 1.03), "steel", 0.004)]
    handle = [cylinder(0.011, 0.05, (0.4, -0.045, 1.08), "steel", "y", 0.002)]
    handle.append(tube([(0.4, -0.066, 1.08), (0.375, -0.07, 1.08), (0.33, -0.069, 1.083), (0.275, -0.064, 1.079)], [0.0105, 0.0105, 0.009, 0.0085], "steel"))
    lever.append(cylinder(0.011, 0.01, (0.4, -0.027, 0.985), "brass", "y", 0.002))
    lever.append(box((0.003, 0.002, 0.011), (0.4, -0.0325, 0.985), "black", 0))
    finish("lever", lever)
    finish("handle", handle, move=(-0.4, 0, -1.08))

    finish("peephole", [
        cylinder(0.017, 0.012, (0, -0.028, 0), "brass", "y", 0.004),
        ellipsoid((0.009, 0.004, 0.009), (0, -0.034, 0), "black"),
    ])
    finish("doorbell", [
        box((0.07, 0.022, 0.07), (0, -0.011, 0), "bakelite", 0.008),
        cylinder(0.014, 0.012, (0, -0.026, 0), "black", "y", 0.003),
    ])
    finish("mat", [box((0.72, 0.42, 0.02), (0, 0, 0.01), "mat", 0.007)])


def bicycle():
    wheel = [torus(0.325, 0.017, (0, 0, 0), "rubber"), torus(0.3, 0.0085, (0, 0, 0), "steel")]
    wheel.append(cylinder(0.018, 0.07, (0, 0, 0), "steel", "y", 0.004))
    for i in range(28):
        a = 2 * math.pi * i / 28
        lean = 0.9 if i % 4 < 2 else -0.9
        side = 0.022 if i % 2 else -0.022
        hub = (0.017 * math.cos(a + lean), side, 0.017 * math.sin(a + lean))
        wheel.append(tube([hub, (0.297 * math.cos(a), 0, 0.297 * math.sin(a))], 0.0014, "steel", 5, False))
    finish("wheel", wheel)

    z = 0.342
    back, front, crank, seat, head, neck = (-0.52, z), (0.52, z), (-0.07, 0.3), (-0.2, 0.78), (0.36, 0.83), (0.385, 0.72)
    p = lambda a, y=0: (a[0], y, a[1])
    red = "bikepaint"
    parts = [
        tube([p(crank), p(seat)], 0.0155, red, 18, False),
        tube([p(crank), p(neck)], 0.017, red, 18, False),
        tube([p((-0.185, 0.73)), p((0.365, 0.8))], 0.0145, red, 18, False),
        tube([p((0.4, 0.66)), p(head)], 0.019, red, 18, False),
        tube([p(seat), p((-0.225, 0.88))], 0.0125, "steel", 16, False),
        tube([p(head), p((0.345, 0.93))], 0.0125, "steel", 16, False),
    ]
    for y in (-0.045, 0.045):
        parts.append(tube([p(back, y), p(crank, y * 0.6)], 0.009, red, 12, False))
        parts.append(tube([p(back, y), p((-0.185, 0.73), y * 0.35)], 0.0075, red, 12, False))
        parts.append(tube([p((0.4, 0.68), y), p((0.44, 0.55), y), p((0.475, 0.44), y), p(front, y)], [0.012, 0.011, 0.009, 0.007], red, 12))
    parts.append(box((0.03, 0.12, 0.03), (0.4, 0, 0.68), red, 0.01))
    for s in (-1, 1):
        parts.append(tube([(0.345, 0, 0.93), (0.36, s * 0.1, 0.96), (0.31, s * 0.23, 0.98), (0.17, s * 0.275, 0.965)], 0.0105, "steel"))
        parts.append(tube([(0.21, s * 0.268, 0.969), (0.09, s * 0.285, 0.95)], 0.0155, "rubber", 14, False))
        parts.append(tube([(0.29, s * 0.23, 0.97), (0.25, s * 0.25, 0.94), (0.16, s * 0.265, 0.925)], 0.004, "steel", 8))
        parts.append(box((0.095, 0.075, 0.022), (-0.07 + s * 0.17, s * 0.12, 0.3), "rubber", 0.006))
        parts.append(tube([(-0.07, s * 0.055, 0.3), (-0.07 + s * 0.17, s * 0.075, 0.3)], 0.008, "steel", 10, False))
    parts.append(cylinder(0.012, 0.13, (-0.07, 0, 0.3), "steel"))
    parts.append(cylinder(0.085, 0.004, (-0.07, -0.05, 0.3), "steel", "y", 0.001, 44))
    guard = box((0.56, 0.02, 0.11), (-0.28, -0.066, 0.32), red, 0.01)
    parts.append(guard)
    for center, start, end in ((back, 20, 190), (front, 40, 175)):
        arc = [math.radians(a) for a in np.linspace(start, end, 9)]
        for y in (-0.016, 0, 0.016):
            parts.append(tube([(center[0] + 0.363 * math.cos(a), y, center[1] + 0.363 * math.sin(a)) for a in arc], 0.0095, red, 8))
    parts.append(fuse([
        ellipsoid((0.085, 0.085, 0.034), (-0.285, 0, 0.905), "leather"),
        ellipsoid((0.15, 0.03, 0.026), (-0.17, 0, 0.91), "leather"),
    ], 0.006, 10))
    for x in (-0.33, -0.25):
        for y in (-0.05, 0.05):
            parts.append(torus(0.017, 0.004, (x, y, 0.872), "steel", "z"))
    parts.append(ellipsoid((0.035, 0.045, 0.045), (0.44, 0, 0.8), "steel"))
    parts.append(box((0.012, 0.055, 0.055), (-0.9, 0, 0.5), "reflector", 0.005))
    finish("bikeFrame", parts)

    strut = [tube([(0.52, y, z), (1.24, y, z)], 0.009, red, 12, False) for y in (-0.045, 0.045)]
    finish("bikeStrut", strut)


def radiator():
    parts = []
    for i in range(13):
        x = (i - 6) * 0.062
        for y in (-0.075, -0.125):
            parts.append(tube([(x, y, 0.15), (x, y, 0.3), (x, y, 0.6), (x, y, 0.75)], 0.019, "radiator", 14))
        for z in (0.16, 0.74):
            parts.append(ellipsoid((0.033, 0.062, 0.04), (x, -0.1, z), "radiator", segments=18))
    parts.append(tube([(0.38, -0.1, 0.16), (0.47, -0.1, 0.16), (0.485, -0.1, 0.13), (0.485, -0.1, 0)], 0.013, "radiator"))
    parts.append(ellipsoid((0.028, 0.028, 0.028), (0.45, -0.1, 0.16), "bakelite"))
    finish("radiator", parts, 60)


def window():
    parts = []
    w, h, z = 1.2, 1.2, 1.55
    for s in (-1, 1):
        parts.append(box((0.075, 0.09, h + 0.075), (s * w / 2, -0.01, z), "window", 0.008))
        parts.append(box((w - 0.075, 0.09, 0.075), (0, -0.01, z + s * h / 2), "window", 0.008))
        for x in (-0.03, -w / 2 + 0.06):
            parts.append(box((0.05, 0.05, h - 0.07), (s * abs(x), 0.0, z), "window", 0.007))
        for up in (-1, 1):
            parts.append(box((w / 2 - 0.14, 0.05, 0.05), (s * (w / 4 - 0.015), 0, z + up * (h / 2 - 0.06)), "window", 0.007))
    parts.append(box((w + 0.22, 0.2, 0.035), (0, -0.08, z - h / 2 - 0.05), "window", 0.01))
    parts.append(box((0.022, 0.014, 0.09), (0, -0.032, z), "steel", 0.004))
    parts.append(box((0.018, 0.018, 0.11), (0, -0.05, z - 0.05), "steel", 0.006))
    finish("window", parts)


def snake_plant(name, seed, count, low, high, width):
    rng = np.random.default_rng(seed)
    parts = [tube([(0, 0, 0), (0, 0, 0.24)], [0.1, 0.14], "terracotta", 40, False)]
    parts.append(torus(0.138, 0.012, (0, 0, 0.235), "terracotta", "z"))
    parts.append(cylinder(0.13, 0.02, (0, 0, 0.226), "soil", "z"))
    rows = 14
    across = (-1, -0.82, 0, 0.82, 1)
    vertices, inner, edges = [], [], []
    for i in range(count):
        angle = 2 * math.pi * (i * 0.382 + rng.uniform(-0.04, 0.04))
        out = Vector((math.cos(angle), math.sin(angle), 0))
        root = out * 0.085 * math.sqrt((i + 0.5) / count) + Vector((0, 0, 0.2))
        height = rng.uniform(low, high)
        lean, turn, twist = rng.uniform(0.04, 0.2) * height, rng.uniform(0, math.pi), rng.uniform(-0.7, 0.7)
        first = len(vertices)
        for row in range(rows + 1):
            t = row / rows
            half = width * (0.55 + 0.6 * math.sin(min(t * 1.25, 1) * math.pi / 2)) * (1 - t ** 5) + 0.0006
            facing = angle + turn + twist * t
            side = Vector((math.cos(facing), math.sin(facing), 0))
            fold = Vector((-side.y, side.x, 0))
            center = root + out * lean * t * t + Vector((0, 0, height * t)) + fold * 0.012 * math.sin(7 * t + i)
            vertices += [center + side * half * a - fold * half * 0.35 * (1 - abs(a)) for a in across]
        for row in range(rows):
            for k in range(4):
                a = first + row * 5 + k
                (edges if k in (0, 3) else inner).append((a, a + 1, a + 6, a + 5))
    parts.append(mesh_object("leaves", vertices, inner, "plant"))
    parts.append(mesh_object("edges", vertices, edges, "plantEdge"))
    finish(name, parts, 60)


def plant():
    snake_plant("plant", 5, 11, 0.34, 0.62, 0.03)
    snake_plant("plantBig", 5, 26, 1.0, 1.75, 0.046)


def guard():
    coat = fuse([
        ellipsoid((0.175, 0.118, 0.3), (0, 0, 1.2), "uniform"),
        ellipsoid((0.215, 0.095, 0.085), (0, 0.01, 1.415), "uniform"),
        ellipsoid((0.18, 0.128, 0.2), (0, 0, 0.96), "uniform"),
        tube([(0, 0.01, 1.4), (0, 0, 1.51)], [0.085, 0.062], "uniform", 20, False),
    ], 0.012, 8)
    head = fuse([
        ellipsoid((0.074, 0.092, 0.112), (0, -0.005, 1.63), "skin"),
        ellipsoid((0.05, 0.05, 0.05), (0, -0.045, 1.565), "skin"),
        tube([(0, 0.01, 1.47), (0, 0, 1.6)], 0.052, "skin", 20, False),
    ], 0.008, 6)
    parts = [coat, head]
    parts.append(cylinder(0.093, 0.05, (0, 0, 1.695), "black", "z", 0.004, 48))
    parts.append(ellipsoid((0.122, 0.128, 0.034), (0, -0.004, 1.738), "uniform"))
    parts.append(ellipsoid((0.078, 0.075, 0.007), (0, -0.095, 1.672), "black"))
    parts.append(ellipsoid((0.016, 0.006, 0.02), (0, -0.095, 1.7), "brass"))
    for z in (0.98, 1.08, 1.18, 1.28):
        parts.append(ellipsoid((0.009, 0.006, 0.009), (0, -0.127, z), "brass"))
    finish("guardBody", parts, 60)

    sleeve = fuse([
        tube([(0, 0, 0.02), (0.02, 0.01, -0.28), (0.015, -0.035, -0.56)], [0.062, 0.053, 0.044], "uniform", 20),
        ellipsoid((0.064, 0.064, 0.06), (0, 0, 0.01), "uniform"),
    ], 0.01, 4)
    hand = fuse([
        ellipsoid((0.022, 0.038, 0.055), (0.012, -0.045, -0.62), "skin"),
        ellipsoid((0.018, 0.028, 0.045), (0.008, -0.052, -0.675), "skin"),
    ], 0.006, 3)
    finish("guardArm", [sleeve, hand], 60)

    trouser = tube([(0, 0, 0.04), (0, -0.012, -0.4), (0, 0.004, -0.83)], [0.096, 0.076, 0.064], "uniform", 24)
    shoe = fuse([
        ellipsoid((0.047, 0.07, 0.042), (0, 0.0, -0.872), "black"),
        ellipsoid((0.046, 0.1, 0.032), (0, -0.075, -0.882), "black"),
    ], 0.008, 4)
    finish("guardLeg", [trouser, shoe], 60)


def lamp():
    finish("lampBase", [cylinder(0.165, 0.035, (0, 0, -0.0175), "enamel", "z", 0.01, 64)], 30)
    rings = []
    profile = [(0.15, -0.03), (0.156, -0.05), (0.152, -0.075), (0.135, -0.1), (0.1, -0.122), (0.05, -0.134), (0.001, -0.137)]
    sides = 56
    for r, z in profile:
        rings += [(r * math.cos(2 * math.pi * s / sides), r * math.sin(2 * math.pi * s / sides), z) for s in range(sides)]
    faces = [(k * sides + s, k * sides + (s + 1) % sides, (k + 1) * sides + (s + 1) % sides, (k + 1) * sides + s)
             for k in range(len(profile) - 1) for s in range(sides)]
    finish("lampGlass", [mesh_object("glass", rings, faces, "lampglass")], 80)


def lift():
    parts = []
    for i in range(3):
        parts.append(box((0.19, 0.012, 2.11), (-0.2 + i * 0.2, 0, 1.055), "steel", 0.004))
    parts.append(box((0.6, 0.02, 2.12), (0, 0.006, 1.06), "steel", 0.003))
    finish("liftDoor", parts)
    trim = []
    for s in (-1, 1):
        trim.append(box((0.09, 0.05, 2.19), (s * 0.645, -0.02, 1.095), "steel", 0.008))
    trim.append(box((1.2, 0.05, 0.09), (0, -0.02, 2.145), "steel", 0.008))
    trim.append(box((1.2, 0.3, 0.012), (0, 0.1, 0.002), "steel", 0.003))
    trim.append(box((0.62, 0.05, 0.2), (0, -0.02, 2.33), "blackmetal", 0.008))
    finish("liftTrim", trim)
    panel = [box((0.3, 0.016, 1.0), (0, -0.008, 1.3), "steel", 0.005), box((0.24, 0.012, 0.13), (0, -0.018, 1.68), "blackmetal", 0.004)]
    for i in range(8):
        x, z = -0.055 + (i % 2) * 0.11, 0.98 + (i // 2) * 0.12
        panel.append(cylinder(0.03, 0.012, (x, -0.02, z), "steel", "y", 0.003))
        panel.append(cylinder(0.022, 0.012, (x, -0.027, z), "bakelite", "y", 0.004))
    finish("liftPanel", panel)
    rail = [tube([(-0.8, 0, 0), (0.8, 0, 0)], 0.018, "steel", 20, False)]
    for x in (-0.7, 0.7):
        rail.append(tube([(x, 0, 0), (x, 0.05, 0)], 0.01, "steel", 12, False))
    finish("liftRail", rail)


def fittings():
    finish("switch", [
        box((0.082, 0.012, 0.082), (0, -0.006, 0), "bakelite", 0.006),
        box((0.045, 0.014, 0.045), (0, -0.014, 0), "bakelite", 0.006),
        ellipsoid((0.004, 0.002, 0.004), (0, -0.0215, -0.012), "glow"),
    ])
    parts = [box((0.42, 0.06, 0.56), (0, -0.03, 0), "cabinet", 0.008), box((0.38, 0.012, 0.52), (0, -0.063, 0), "cabinet", 0.006)]
    parts.append(cylinder(0.014, 0.014, (0.15, -0.072, 0), "steel", "y", 0.003))
    for i in range(5):
        parts.append(box((0.16, 0.004, 0.006), (0, -0.07, -0.2 + i * 0.016), "black", 0.001))
    finish("cabinet", parts)
