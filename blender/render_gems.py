"""
Maison Vauclair — gemstone plate renderer.
Headless: blender --background --python blender/render_gems.py -- [--only name] [--frames N] [--res N] [--samples N]

Builds faceted cuts procedurally (convex hull of crown / girdle / pavilion rings),
shades them with clear glass + volume absorption (colour deepens with path length,
as in a real stone) and renders a short "rocking" sequence per stone on a
transparent film, lit by a black studio of emissive strips.
"""
import bpy, bmesh, math, sys, os
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
def arg(name, default):
    return type(default)(argv[argv.index(name) + 1]) if name in argv else default

ONLY = arg("--only", "")
FRAMES = arg("--frames", 12)
RES = arg("--res", 512)
SAMPLES = arg("--samples", 64)
OUT = arg("--out", os.path.join(os.path.dirname(os.path.abspath(__file__)), "frames"))
ROCK = 20.0  # degrees either side

# name: (cut, aspect (x/y), absorption colour, density, ior)
GEMS = {
    "ruby":         ("oval",    0.80, (0.93, 0.015, 0.07), 1.55, 1.77),
    "kashmir":      ("cushion", 0.90, (0.06, 0.17, 0.90), 1.45, 1.77),
    "ceylon":       ("oval",    0.78, (0.20, 0.36, 0.95), 0.95, 1.77),
    "emerald":      ("step",    0.76, (0.01, 0.60, 0.25), 2.3, 1.58),
    "paraiba":      ("pear",    0.74, (0.02, 0.80, 0.86), 1.05, 1.63),
    "padparadscha": ("cushion", 0.86, (1.00, 0.42, 0.34), 0.80, 1.77),
    "alexandrite":  ("cushion", 1.00, (0.05, 0.52, 0.46), 1.30, 1.75),
    "spinel":       ("round",   1.00, (0.96, 0.07, 0.30), 1.10, 1.72),
    "topaz":        ("step",    0.70, (1.00, 0.48, 0.10), 1.5, 1.62),
}


def outline(cut, t):
    """Unit outline (x, y) for angle t; long axis on Y."""
    c, s = math.cos(t), math.sin(t)
    if cut == "round" or cut == "oval":
        return c, s
    if cut == "cushion":
        n = 3.2
        r = (abs(c) ** n + abs(s) ** n) ** (-1.0 / n)
        return r * c, r * s
    if cut == "pear":
        # teardrop: round belly, pointed head at +Y
        k = (1 - s) * 0.5
        w = 0.62 + 0.38 * k ** 0.75
        return c * w * (1.0 if s < 0 else (1 - 0.55 * s ** 3)), s
    return c, s


def ring(cut, n, radius, z, aspect, phase=0.0):
    pts = []
    for i in range(n):
        t = (i + phase) / n * math.tau
        x, y = outline(cut, t)
        pts.append(Vector((x * radius * aspect, y * radius, z)))
    return pts


def step_ring(hw, hl, corner, z):
    """Octagon (rectangle with cut corners)."""
    c = corner
    return [Vector(p + (z,)) for p in [
        (hw - c, hl), (hw, hl - c), (hw, -hl + c), (hw - c, -hl),
        (-hw + c, -hl), (-hw, -hl + c), (-hw, hl - c), (-hw + c, hl)]]


def gem_points(cut, aspect):
    pts = []
    if cut == "step":
        hw, hl = aspect, 1.0
        pts += step_ring(hw * 0.60, hl * 0.66, 0.16, 0.30)   # table
        pts += step_ring(hw * 0.80, hl * 0.83, 0.20, 0.215)
        pts += step_ring(hw * 0.93, hl * 0.945, 0.24, 0.11)
        pts += step_ring(hw, hl, 0.27, 0.0)                   # girdle
        pts += step_ring(hw, hl, 0.27, -0.04)
        pts += step_ring(hw * 0.80, hl * 0.84, 0.21, -0.27)
        pts += step_ring(hw * 0.52, hl * 0.62, 0.13, -0.50)
        pts += step_ring(hw * 0.22, hl * 0.40, 0.05, -0.66)
        pts += [Vector((0, hl * 0.26, -0.74)), Vector((0, -hl * 0.26, -0.74))]
        return pts
    n = 8
    pts += ring(cut, n, 0.56, 0.30, aspect, 0.0)        # table
    pts += ring(cut, n, 0.80, 0.19, aspect, 0.5)        # star / kite junction
    pts += ring(cut, 4 * n, 1.0, 0.0, aspect, 0.0)      # girdle top
    pts += ring(cut, 4 * n, 1.0, -0.04, aspect, 0.0)    # girdle bottom
    pts += ring(cut, n, 0.50, -0.46, aspect, 0.5)       # pavilion mains (slightly bulged)
    pts += ring(cut, n, 0.17, -0.72, aspect, 0.0)
    pts.append(Vector((0, -0.08 if cut == "pear" else 0, -0.80)))  # culet
    return pts


def build_gem(cut, aspect):
    mesh = bpy.data.meshes.new("gem")
    bm = bmesh.new()
    for p in gem_points(cut, aspect):
        bm.verts.new(p)
    bmesh.ops.convex_hull(bm, input=bm.verts)
    bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(0.6), verts=bm.verts, edges=bm.edges)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    ob = bpy.data.objects.new("gem", mesh)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def gem_material(col, density, ior):
    m = bpy.data.materials.new("gemmat")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    glass = nt.nodes.new("ShaderNodeBsdfGlass")
    glass.inputs["Roughness"].default_value = 0.0
    glass.inputs["IOR"].default_value = ior
    glass.inputs["Color"].default_value = (1, 1, 1, 1)
    vol = nt.nodes.new("ShaderNodeVolumeAbsorption")
    vol.inputs["Color"].default_value = (*col, 1)
    vol.inputs["Density"].default_value = density
    nt.links.new(glass.outputs[0], out.inputs["Surface"])
    nt.links.new(vol.outputs[0], out.inputs["Volume"])
    return m


def emitter(name, loc, size, strength, color=(1, 1, 1), aim=(0, 0, 0)):
    mesh = bpy.data.meshes.new(name)
    sx, sy = size
    mesh.from_pydata([(-sx, -sy, 0), (sx, -sy, 0), (sx, sy, 0), (-sx, sy, 0)], [], [(0, 1, 2, 3)])
    ob = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(ob)
    ob.location = loc
    d = Vector(aim) - Vector(loc)
    ob.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (*color, 1)
    em.inputs["Strength"].default_value = strength
    nt.links.new(em.outputs[0], out.inputs["Surface"])
    mesh.materials.append(m)
    ob.visible_camera = False
    return ob


def setup_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    cy = sc.cycles
    cy.samples = SAMPLES
    cy.use_adaptive_sampling = True
    cy.adaptive_threshold = 0.02
    cy.use_denoising = True
    cy.max_bounces = 20
    cy.transmission_bounces = 20
    cy.glossy_bounces = 20
    cy.volume_bounces = 0
    cy.caustics_reflective = True
    cy.caustics_refractive = True
    cy.blur_glossy = 0.0
    cy.sample_clamp_indirect = 12.0
    sc.render.film_transparent = True
    sc.render.resolution_x = RES
    sc.render.resolution_y = RES
    sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    sc.render.threads_mode = "AUTO"
    try:
        sc.view_settings.view_transform = "Filmic"
        sc.view_settings.look = "Medium High Contrast"
    except Exception:
        try:
            sc.view_settings.view_transform = "AgX"
            sc.view_settings.look = "AgX - Medium High Contrast"
        except Exception:
            pass

    world = bpy.data.worlds.new("w")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs[0].default_value = (0.045, 0.043, 0.04, 1)
    sc.world = world

    cam_data = bpy.data.cameras.new("cam")
    cam_data.type = "ORTHO"
    cam_data.ortho_scale = 2.5
    cam = bpy.data.objects.new("cam", cam_data)
    sc.collection.objects.link(cam)
    cam.location = (0, -2.6, 9.6)
    cam.rotation_euler = (Vector((0, 0, 0)) - cam.location).to_track_quat("-Z", "Y").to_euler()
    sc.camera = cam

    # Studio: a soft key overhead, a ring of strips for facet contrast, pin lights for scintillation
    emitter("key", (0.6, -1.2, 6.5), (1.5, 1.5), 6.0)
    emitter("top_small", (-1.6, 1.0, 6.0), (0.35, 0.35), 60.0, (1.0, 0.97, 0.92))
    for i in range(10):
        a = i / 10 * math.tau + 0.3
        r = 6.0
        z = 2.2 + 1.6 * (i % 3)
        w = 0.5 + 0.5 * (i % 2)
        emitter(f"strip{i}", (r * math.cos(a), r * math.sin(a), z), (w, 2.4), 16.0 + 10 * (i % 3),
                (1.0, 0.98, 0.95) if i % 2 else (0.95, 0.97, 1.0))
    for i in range(9):
        a = i / 9 * math.tau + 1.1
        r = 2.6 + 1.2 * (i % 2)
        emitter(f"pin{i}", (r * math.cos(a), r * math.sin(a), 5.2 + 0.5 * (i % 3)), (0.12, 0.12), 420.0)
    # under-bounce so pavilion windows never go dead black
    emitter("under", (0, 0, -5.0), (5, 5), 0.5)
    return sc


def main():
    os.makedirs(OUT, exist_ok=True)
    for name, (cut, aspect, col, density, ior) in GEMS.items():
        if ONLY and name != ONLY:
            continue
        sc = setup_scene()
        gem = build_gem(cut, aspect)
        gem.data.materials.append(gem_material(col, density, ior))
        # normalise so every stone fills the plate similarly
        m = max(aspect, 1.0)
        gem.scale = (1.0 / m,) * 3
        for f in range(FRAMES):
            t = 0.5 if FRAMES == 1 else f / (FRAMES - 1)
            ang = math.radians(-ROCK + 2 * ROCK * t)
            gem.rotation_euler = (math.radians(4.0) * math.sin(t * math.pi), ang, math.radians(-8))
            sc.render.filepath = os.path.join(OUT, f"{name}_{f:02d}.png")
            bpy.ops.render.render(write_still=True)
        print(f"[vauclair] rendered {name}", flush=True)


main()
