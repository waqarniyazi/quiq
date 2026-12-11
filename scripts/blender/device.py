# Builds the QUIQ test device as public/models/device.glb.
# Run: /Applications/Blender.app/Contents/MacOS/Blender -b -P scripts/blender/device.py
# Named meshes (Body, Strip, Pad, Fill) are what components/home/device-scene.tsx looks up.
import bpy, bmesh, math, os

OUT = os.path.join(os.path.dirname(__file__), "../../public/models/device.glb")
bpy.ops.wm.read_factory_settings(use_empty=True)

L, W, T = 0.9, 0.24, 0.07  # half length, half width, half thickness
TOP = T


def cube(name, sx, sy, sz, loc=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    o = bpy.context.object
    o.name = name
    o.scale = (sx, sy, sz)
    bpy.ops.object.transform_apply(scale=True)
    return o


def cyl(name, r, depth, loc, verts=64):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=depth, location=loc, vertices=verts)
    o = bpy.context.object
    o.name = name
    return o


def bevel(o, width, segments, limit="ANGLE"):
    m = o.modifiers.new("bevel", "BEVEL")
    m.width, m.segments, m.limit_method = width, segments, limit
    m.harden_normals = True


def cut(target, tool):
    m = target.modifiers.new("cut_" + tool.name, "BOOLEAN")
    m.operation, m.object, m.solver = "DIFFERENCE", tool, "EXACT"
    bpy.context.view_layer.objects.active = target
    bpy.ops.object.modifier_apply(modifier=m.name)
    bpy.data.objects.remove(tool)


def apply_all(o):
    bpy.context.view_layer.objects.active = o
    for m in list(o.modifiers):
        bpy.ops.object.modifier_apply(modifier=m.name)


def rounded_prism(name, hx, hy, hz, r, loc=(0, 0, 0), segs=12):
    # a rounded rectangle extruded: corner radius r in plan, never larger than the slab (a bevel can be)
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    pts = []
    for cx, cy, a0 in ((hx - r, hy - r, 0), (-hx + r, hy - r, 90), (-hx + r, -hy + r, 180), (hx - r, -hy + r, 270)):
        for i in range(segs + 1):
            t = math.radians(a0 + 90 * i / segs)
            pts.append((cx + r * math.cos(t), cy + r * math.sin(t), -hz))
    bm.faces.new([bm.verts.new(p) for p in pts])
    ext = bmesh.ops.extrude_face_region(bm, geom=list(bm.faces))
    bmesh.ops.translate(bm, verts=[v for v in ext["geom"] if isinstance(v, bmesh.types.BMVert)], vec=(0, 0, 2 * hz))
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.to_mesh(me)
    o = bpy.data.objects.new(name, me)
    o.location = loc
    bpy.context.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o
    return o


# body: a pill-ended slab
body = rounded_prism("Body", L, W, T, 0.2, segs=14)
bpy.context.view_layer.objects.active = body
bpy.ops.object.transform_apply(location=True)

# sample well, read window, fill indicator
WELL_X, WIN_X, WIN_HL, WIN_HW, FILL_X = -0.6, 0.12, 0.36, 0.05, 0.66
cut(body, cyl("well", 0.085, 0.08, (WELL_X, 0, TOP)))
cut(body, rounded_prism("win", WIN_HL, WIN_HW, 0.03, 0.045, (WIN_X, 0, TOP)))
cut(body, cyl("fillhole", 0.032, 0.06, (FILL_X, 0, TOP)))
bevel(body, 0.014, 3)
apply_all(body)
bpy.ops.object.shade_smooth_by_angle(angle=0.6)


def plane(name, hx, hy, z, x=0.0):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    vs = [bm.verts.new(p) for p in ((x - hx, -hy, z), (x + hx, -hy, z), (x + hx, hy, z), (x - hx, hy, z))]
    f = bm.faces.new(vs)
    uv = bm.loops.layers.uv.new()
    for loop, (u, v) in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
        loop[uv].uv = (u, v)  # u runs along the strip: the flow front in the shader
    bm.to_mesh(me)
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    return o


plane("Strip", WIN_HL - 0.01, WIN_HW - 0.012, TOP - 0.024, WIN_X)
cyl("Pad", 0.08, 0.004, (WELL_X, 0, TOP - 0.036))
cyl("Fill", 0.03, 0.004, (FILL_X, 0, TOP - 0.024), 48)


# raised markings: the wordmark, and C / T beside the control and test lines (u = 0.72 and 0.42 on the strip)
def mark(text, x, y, size):
    bpy.ops.object.text_add(location=(x, y, TOP - 0.001))
    o = bpy.context.object
    o.data.body, o.data.size, o.data.extrude = text, size, 0.0025
    o.data.align_x, o.data.align_y = "CENTER", "CENTER"
    bpy.ops.object.convert(target="MESH")
    return o


SX0, SLEN = WIN_X - (WIN_HL - 0.01), 2 * (WIN_HL - 0.01)
marks = [mark("QUIQ", -0.36, 0, 0.075), mark("C", SX0 + SLEN * 0.72, -0.085, 0.045), mark("T", SX0 + SLEN * 0.42, -0.085, 0.045)]
bpy.ops.object.select_all(action="DESELECT")
for m in marks:
    m.select_set(True)
bpy.context.view_layer.objects.active = marks[0]
bpy.ops.object.join()
bpy.context.object.name = "Mark"
bpy.ops.object.transform_apply(location=True)

os.makedirs(os.path.dirname(OUT), exist_ok=True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", export_yup=True, export_apply=True, export_materials="NONE")
print("wrote", os.path.abspath(OUT))
