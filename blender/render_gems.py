"""Arvène — procedural faceted gemstone renders (Blender 5.x, Cycles CPU).

Usage:
  blender --background --python blender/render_gems.py -- <out_dir> <size> <samples> <frames> [gem ...]

Each gem is rendered as a short "rocking" sequence (the stone tilts under fixed
studio lights) so the web UI can scrub real ray-traced scintillation.
"""
import bpy, bmesh, math, sys, os, random
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:]
OUT, SIZE, SAMPLES, FRAMES = argv[0], int(argv[1]), int(argv[2]), int(argv[3])
WHICH = argv[4:]
DOME = float(os.environ.get("DOME", "2.0"))
DENS = float(os.environ.get("DENS", "1.9"))
os.makedirs(OUT, exist_ok=True)

# name: (cut, a, b, crown, pavilion, ior, absorption colour, density)
GEMS = {
    "ruby":         ("oval",    1.00, 0.80, 0.27, 0.72, 1.77, (0.95, 0.015, 0.06), 1.25),
    "sapphire":     ("cushion", 1.00, 0.86, 0.28, 0.78, 1.77, (0.04, 0.16, 0.95), 1.15),
    "emerald":      ("step",    1.00, 0.74, 0.24, 0.66, 1.58, (0.0, 0.62, 0.27), 1.05),
    "paraiba":      ("oval",    1.00, 0.76, 0.26, 0.68, 1.63, (0.0, 0.78, 0.86), 0.85),
    "padparadscha": ("cushion", 1.00, 0.88, 0.28, 0.80, 1.77, (1.0, 0.36, 0.30), 0.70),
    "alexandrite":  ("round",   1.00, 1.00, 0.30, 0.88, 1.75, (0.0, 0.50, 0.40), 1.10),
    "alexandrite-warm": ("round", 1.00, 1.00, 0.30, 0.88, 1.75, (0.62, 0.03, 0.30), 1.10),
    "spinel":       ("cushion", 1.00, 1.00, 0.29, 0.88, 1.72, (1.0, 0.05, 0.28), 0.90),
    "topaz":        ("step",    1.00, 0.62, 0.24, 0.56, 1.62, (1.0, 0.47, 0.10), 0.75),
}


def outline(cut, t, a, b):
    c, s = math.cos(t), math.sin(t)
    if cut == "cushion":
        n = 2.0 / 3.1
        return (a * math.copysign(abs(c) ** n, c), b * math.copysign(abs(s) ** n, s))
    return (a * c, b * s)


def brilliant_points(cut, a, b, crown, pav):
    g = 0.035
    pts = []
    for k in range(8):
        t = math.radians(k * 45)
        x, y = outline(cut, t, a, b)
        pts.append((x * 0.54, y * 0.54, crown))                      # table
        pts.append((x * 0.22, y * 0.22, -g - pav * 0.86))            # lower pavilion
        t2 = math.radians(k * 45 + 22.5)
        x, y = outline(cut, t2, a, b)
        pts.append((x * 0.79, y * 0.79, crown * 0.56))               # crown mains
        pts.append((x * 0.50, y * 0.50, -g - pav * 0.62))            # pavilion mains
    for k in range(32):
        t = math.radians(k * 11.25)
        x, y = outline(cut, t, a, b)
        pts.append((x, y, 0.0))
        pts.append((x, y, -g))
    pts.append((0, 0, -g - pav))
    return pts


def step_points(a, b, crown, pav):
    g = 0.035
    c = 0.26 * b
    base = [(a - c, b), (a, b - c), (a, -(b - c)), (a - c, -b),
            (-(a - c), -b), (-a, -(b - c)), (-a, b - c), (-(a - c), b)]
    tiers = [(0.60, crown), (0.80, crown * 0.60), (0.92, crown * 0.26), (1.0, 0.0), (1.0, -g),
             (0.80, -g - pav * 0.36), (0.58, -g - pav * 0.66), (0.34, -g - pav * 0.88)]
    pts = []
    for s, z in tiers:
        for x, y in base:
            pts.append((x * s, y * s, z))
    k = (a - b) * 0.9
    pts += [(k, 0, -g - pav), (-k, 0, -g - pav)]
    return pts


def make_gem(name):
    cut, a, b, crown, pav, ior, col, dens = GEMS[name]
    pts = step_points(a, b, crown, pav) if cut == "step" else brilliant_points(cut, a, b, crown, pav)
    bm = bmesh.new()
    for p in pts:
        bm.verts.new(p)
    bmesh.ops.convex_hull(bm, input=bm.verts)
    bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(0.6), verts=bm.verts, edges=bm.edges)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)

    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    outn = nt.nodes.new("ShaderNodeOutputMaterial")
    add1 = nt.nodes.new("ShaderNodeAddShader")
    add2 = nt.nodes.new("ShaderNodeAddShader")
    spread = 0.016  # exaggerated dispersion: one glass lobe per channel
    lobes = []
    for i, rgb in enumerate([(1, 0, 0), (0, 1, 0), (0, 0, 1)]):
        gl = nt.nodes.new("ShaderNodeBsdfGlass")
        gl.inputs["Color"].default_value = (*rgb, 1)
        gl.inputs["Roughness"].default_value = 0.0
        gl.inputs["IOR"].default_value = ior + (i - 1) * spread
        lobes.append(gl)
    nt.links.new(lobes[0].outputs[0], add1.inputs[0])
    nt.links.new(lobes[1].outputs[0], add1.inputs[1])
    nt.links.new(add1.outputs[0], add2.inputs[0])
    nt.links.new(lobes[2].outputs[0], add2.inputs[1])
    nt.links.new(add2.outputs[0], outn.inputs["Surface"])
    vol = nt.nodes.new("ShaderNodeVolumeAbsorption")
    vol.inputs["Color"].default_value = (*col, 1)
    vol.inputs["Density"].default_value = dens * DENS
    nt.links.new(vol.outputs[0], outn.inputs["Volume"])
    me.materials.append(mat)
    return ob


def emitter(loc, size, strength, color=(1, 1, 1)):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc)
    ob = bpy.context.object
    ob.scale = (size[0], size[1], 1)
    d = Vector((0, 0, 0)) - Vector(loc)
    ob.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    m = bpy.data.materials.new("emit")
    m.use_nodes = True
    m.node_tree.nodes.clear()
    o = m.node_tree.nodes.new("ShaderNodeOutputMaterial")
    e = m.node_tree.nodes.new("ShaderNodeEmission")
    e.inputs["Color"].default_value = (*color, 1)
    e.inputs["Strength"].default_value = strength
    m.node_tree.links.new(e.outputs[0], o.inputs["Surface"])
    ob.data.materials.append(m)
    ob.visible_camera = False
    return ob


def setup():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = SAMPLES
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 24
    sc.cycles.transmission_bounces = 20
    sc.cycles.glossy_bounces = 12
    sc.cycles.volume_bounces = 0
    sc.cycles.sample_clamp_indirect = 12
    sc.render.resolution_x = sc.render.resolution_y = SIZE
    sc.render.film_transparent = True
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.look = "None"
    sc.view_settings.exposure = float(os.environ.get("EXPO", "0.45"))
    sc.render.threads_mode = "AUTO"
    w = bpy.data.worlds.new("w")
    sc.world = w
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (0.012, 0.012, 0.014, 1)

    cam = bpy.data.cameras.new("cam")
    cam.lens = 110
    co = bpy.data.objects.new("cam", cam)
    sc.collection.objects.link(co)
    co.location = (0, 0, 8.3)
    sc.camera = co

    # studio: one broad softbox, one strip, and a seeded constellation of small hard panels
    emitter((0.6, 0.8, 7.5), (13.0, 13.0), DOME)      # broad overhead dome
    bpy.ops.mesh.primitive_circle_add(radius=float(os.environ.get("OCC","3.6")), fill_type="NGON", location=(0.15, -0.1, 5.6))
    occ = bpy.context.object                           # dark "observer" disc: gives facet contrast
    bm_ = bpy.data.materials.new("occ"); bm_.use_nodes = True
    pb = bm_.node_tree.nodes["Principled BSDF"]
    pb.inputs["Base Color"].default_value = (0, 0, 0, 1)
    pb.inputs["Emission Color"].default_value = (1, 1, 1, 1)
    pb.inputs["Emission Strength"].default_value = float(os.environ.get("CORE", "0.3"))
    occ.data.materials.append(bm_); occ.visible_camera = False
    emitter((-5.5, -1.5, 3.2), (1.0, 5.0), 5.0, (1.0, 0.96, 0.9))
    emitter((5.0, -3.5, 2.6), (0.7, 3.6), 4.0, (0.9, 0.95, 1.0))
    rnd = random.Random(7)
    for i in range(26):
        az = rnd.uniform(0, math.tau)
        el = math.radians(rnd.uniform(12, 78))
        r = 7.0
        loc = (r * math.cos(el) * math.cos(az), r * math.cos(el) * math.sin(az), r * math.sin(el))
        s = rnd.uniform(0.2, 0.6)
        emitter(loc, (s, s * rnd.uniform(0.5, 1.6)), rnd.uniform(10, 34))
    return sc


sc = setup()
for name in (WHICH or list(GEMS)):
    ob = make_gem(name)
    for f in range(FRAMES):
        u = 0.0 if FRAMES == 1 else (f / (FRAMES - 1)) * 2 - 1
        ob.rotation_euler = (math.radians(9), math.radians(u * 12), math.radians(u * 5))
        sc.render.filepath = os.path.join(OUT, f"{name}_{f:02d}.png")
        bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(ob)
