"""
Table & Culet — gemstone plate renderer (Blender 5.x, Cycles CPU).

Usage:
  blender --background --python blender/render_gems.py -- <out_dir> [stone ...] [--frames N] [--size PX] [--samples S]

Each stone is rendered as an N-frame "rocking" loop: the stone precesses at a
constant tilt under a fixed studio rig, so facets flash the way they do when a
dealer rocks a stone under a lamp. Frames are RGBA PNGs on a transparent film.
"""
import bpy, bmesh, sys, math, os, random
from mathutils import Vector, Euler

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0] if argv else "/tmp/gems"
FRAMES, SIZE, SAMPLES = 24, 448, 72
WORLD_SCALE, WORLD_STRENGTH = 2.6, 0.72
names = []
i = 1
while i < len(argv):
    a = argv[i]
    if a == "--frames": FRAMES = int(argv[i + 1]); i += 2
    elif a == "--size": SIZE = int(argv[i + 1]); i += 2
    elif a == "--samples": SAMPLES = int(argv[i + 1]); i += 2
    else: names.append(a); i += 1

# name: (cut, aspect, absorption colour, density, ior, dispersion, scale)
STONES = {
    "spinel":       ("cushion", 1.00, (1.00, 0.10, 0.30), 1.15, 1.72, 0.012, 0.92),
    "topaz":        ("oval",    1.38, (1.00, 0.46, 0.10), 0.95, 1.63, 0.010, 0.98),
    "ceylon":       ("oval",    1.22, (0.20, 0.42, 1.00), 1.00, 1.77, 0.012, 0.95),
    "padparadscha": ("oval",    1.18, (1.00, 0.42, 0.34), 0.80, 1.77, 0.012, 0.95),
    "alexandrite":  ("cushion", 1.08, (0.10, 0.78, 0.60), 1.20, 1.75, 0.011, 0.92),
    "paraiba":      ("oval",    1.25, (0.02, 0.92, 0.95), 1.05, 1.64, 0.012, 0.95),
    "emerald":      ("step",    1.32, (0.02, 0.80, 0.36), 1.25, 1.58, 0.009, 0.98),
    "ruby":         ("cushion", 1.10, (1.00, 0.02, 0.07), 1.45, 1.77, 0.012, 0.95),
    "kashmir":      ("cushion", 1.14, (0.07, 0.20, 1.00), 1.35, 1.77, 0.013, 1.00),
}
if not names:
    names = list(STONES)


def outline(kind, aspect, t):
    """Girdle outline radius vector for angle t."""
    c, s = math.cos(t), math.sin(t)
    if kind == "cushion":
        n = 3.2
        r = 1.0 / (abs(c) ** n + abs(s) ** n) ** (1.0 / n)
    else:
        r = 1.0
    return Vector((c * r * aspect, s * r, 0.0))


def build_brilliant(kind, aspect):
    pts = []
    def ring(count, scale, z, offset=0.0):
        for k in range(count):
            t = (k + offset) / count * math.tau
            v = outline(kind, aspect, t) * scale
            pts.append(Vector((v.x, v.y, z)))
    ring(8, 0.56, 0.30)                 # table
    ring(8, 0.80, 0.185, 0.5)           # star / bezel junctions
    ring(16, 0.94, 0.075, 0.0)          # upper girdle breaks
    ring(32, 1.00, 0.0)                 # girdle top
    ring(32, 1.00, -0.045)              # girdle bottom
    ring(16, 0.80, -0.26, 0.5)          # lower girdle breaks
    ring(8, 0.47, -0.54, 0.0)           # pavilion mains
    ring(8, 0.20, -0.76, 0.5)
    pts.append(Vector((0, 0, -0.90)))   # culet
    return pts


def build_step(aspect):
    pts = []
    def ring(sx, sy, z, clip):
        w, h = aspect * sx, 1.0 * sy
        c = clip
        for x, y in [(w - c, h), (w, h - c), (w, -h + c), (w - c, -h), (-w + c, -h), (-w, -h + c), (-w, h - c), (-w + c, h)]:
            pts.append(Vector((x, y, z)))
    ring(0.60, 0.56, 0.27, 0.16)
    ring(0.80, 0.78, 0.17, 0.22)
    ring(0.93, 0.92, 0.07, 0.26)
    ring(1.00, 1.00, 0.0, 0.28)
    ring(1.00, 1.00, -0.045, 0.28)
    ring(0.84, 0.80, -0.30, 0.24)
    ring(0.62, 0.55, -0.56, 0.18)
    ring(0.40, 0.28, -0.76, 0.10)
    pts.append(Vector((aspect * 0.26, 0, -0.88)))
    pts.append(Vector((-aspect * 0.26, 0, -0.88)))
    return pts


def make_gem(cut, aspect):
    pts = build_step(aspect) if cut == "step" else build_brilliant(cut, aspect)
    bm = bmesh.new()
    for p in pts:
        bm.verts.new(p)
    bmesh.ops.convex_hull(bm, input=bm.verts)
    bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(1.2), verts=bm.verts, edges=bm.edges)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new("gem")
    bm.to_mesh(me); bm.free()
    for p in me.polygons:
        p.use_smooth = False
    ob = bpy.data.objects.new("gem", me)
    bpy.context.collection.objects.link(ob)
    return ob


def gem_material(col, density, ior, disp):
    m = bpy.data.materials.new("gemmat")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    glasses = []
    for chan, d in (((1, 0, 0, 1), -disp), ((0, 1, 0, 1), 0.0), ((0, 0, 1, 1), disp)):
        g = nt.nodes.new("ShaderNodeBsdfGlass")
        g.inputs["Color"].default_value = chan
        g.inputs["Roughness"].default_value = 0.0
        g.inputs["IOR"].default_value = ior + d
        glasses.append(g)
    a1 = nt.nodes.new("ShaderNodeAddShader")
    a2 = nt.nodes.new("ShaderNodeAddShader")
    nt.links.new(glasses[0].outputs[0], a1.inputs[0])
    nt.links.new(glasses[1].outputs[0], a1.inputs[1])
    nt.links.new(a1.outputs[0], a2.inputs[0])
    nt.links.new(glasses[2].outputs[0], a2.inputs[1])
    nt.links.new(a2.outputs[0], out.inputs["Surface"])
    vol = nt.nodes.new("ShaderNodeVolumeAbsorption")
    vol.inputs["Color"].default_value = (*col, 1)
    vol.inputs["Density"].default_value = density * 1.15
    nt.links.new(vol.outputs[0], out.inputs["Volume"])
    return m


def emitter(loc, size, strength, color=(1, 1, 1)):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc)
    o = bpy.context.object
    o.scale = (size[0], size[1], 1)
    d = Vector(loc)
    o.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
    m = bpy.data.materials.new("emit")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    e = nt.nodes.new("ShaderNodeEmission")
    e.inputs["Color"].default_value = (*color, 1)
    e.inputs["Strength"].default_value = strength
    nt.links.new(e.outputs[0], out.inputs["Surface"])
    o.data.materials.append(m)
    o.visible_camera = False
    return o


def setup_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = SAMPLES
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.adaptive_threshold = 0.03
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 20
    sc.cycles.transmission_bounces = 18
    sc.cycles.glossy_bounces = 12
    sc.cycles.volume_bounces = 0
    sc.cycles.caustics_reflective = True
    sc.cycles.caustics_refractive = True
    sc.cycles.sample_clamp_indirect = 12.0
    sc.render.film_transparent = True
    sc.render.resolution_x = SIZE
    sc.render.resolution_y = SIZE
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    try:
        sc.view_settings.view_transform = "Standard"
        sc.view_settings.look = "None"
    except Exception:
        pass
    sc.render.threads_mode = "AUTO"

    # World: a bright, blotched studio dome above (light/dark contrast is what
    # makes facets read), and a soft pale bounce below to light the body colour.
    w = bpy.data.worlds.new("w")
    w.use_nodes = True
    nt = w.node_tree
    bg = nt.nodes["Background"]
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(geo.outputs["Position"], sep.inputs[0])
    vor = nt.nodes.new("ShaderNodeTexVoronoi")
    vor.inputs["Scale"].default_value = WORLD_SCALE
    nt.links.new(geo.outputs["Position"], vor.inputs["Vector"])
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.interpolation = "CONSTANT"
    e = ramp.color_ramp.elements
    e[0].position = 0.0; e[0].color = (0.02, 0.02, 0.025, 1)
    e[1].position = 0.42; e[1].color = (1.0, 1.0, 1.0, 1)
    e2 = ramp.color_ramp.elements.new(0.74); e2.color = (2.6, 2.6, 2.6, 1)
    nt.links.new(vor.outputs["Color"], ramp.inputs["Fac"])
    up = nt.nodes.new("ShaderNodeMath"); up.operation = "GREATER_THAN"; up.inputs[1].default_value = -0.05
    nt.links.new(sep.outputs["Z"], up.inputs[0])
    mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"
    nt.links.new(up.outputs[0], mix.inputs["Factor"])
    mix.inputs["A"].default_value = (0.30, 0.30, 0.31, 1)
    nt.links.new(ramp.outputs["Color"], mix.inputs["B"])
    # dark cap at the zenith (the lens / black card) keeps the table free of glare
    cap = nt.nodes.new("ShaderNodeMath"); cap.operation = "GREATER_THAN"; cap.inputs[1].default_value = 0.86
    nt.links.new(sep.outputs["Z"], cap.inputs[0])
    mix2 = nt.nodes.new("ShaderNodeMix"); mix2.data_type = "RGBA"
    nt.links.new(cap.outputs[0], mix2.inputs["Factor"])
    nt.links.new(mix.outputs["Result"], mix2.inputs["A"])
    mix2.inputs["B"].default_value = (0.10, 0.10, 0.11, 1)
    nt.links.new(mix2.outputs["Result"], bg.inputs["Color"])
    bg.inputs[1].default_value = WORLD_STRENGTH
    sc.world = w

    cam_d = bpy.data.cameras.new("cam")
    cam_d.type = "ORTHO"
    cam_d.ortho_scale = 3.25
    cam = bpy.data.objects.new("cam", cam_d)
    cam.location = (0, 0, 8)
    sc.collection.objects.link(cam)
    sc.camera = cam

    # Studio rig: hard-edged panels and pin lights on the upper hemisphere.
    rnd = random.Random(7)
    emitter((0, 0, 6.5), (1.2, 1.2), 0.8)                         # overhead key (around lens)
    emitter((4.6, 1.2, 3.6), (2.6, 1.0), 6.0, (1.0, 0.97, 0.92))  # warm strip
    emitter((-4.2, -2.4, 3.2), (1.0, 2.8), 5.0, (0.92, 0.96, 1.0))
    emitter((-1.0, 5.0, 2.6), (3.0, 0.7), 5.0)
    emitter((1.6, -5.2, 2.4), (2.2, 0.6), 4.0)
    for k in range(14):
        az = rnd.uniform(0, math.tau)
        el = rnd.uniform(math.radians(22), math.radians(78))
        r = 6.0
        loc = (r * math.cos(el) * math.cos(az), r * math.cos(el) * math.sin(az), r * math.sin(el))
        s = rnd.uniform(0.18, 0.5)
        emitter(loc, (s, s), rnd.uniform(14, 40))
    return sc


def main():
    os.makedirs(OUT, exist_ok=True)
    for name in names:
        cut, aspect, col, dens, ior, disp, scale = STONES[name]
        sc = setup_scene()
        ob = make_gem(cut, aspect)
        ob.data.materials.append(gem_material(col, dens, ior, disp))
        s = scale * (1.18 / max(aspect, 1.0)) * (1.06 if cut != "step" else 1.0)
        ob.scale = (s, s, s)
        tilt = math.radians(13.0)
        spin = math.radians({"step": 0, "oval": 0}.get(cut, 0))
        for f in range(FRAMES):
            a = f / FRAMES * math.tau
            # precess: tilt axis sweeps the horizon
            ob.rotation_euler = Euler((tilt * math.sin(a), tilt * math.cos(a), spin), "XYZ")
            sc.render.filepath = os.path.join(OUT, f"{name}_{f:02d}.png")
            bpy.ops.render.render(write_still=True)


main()
