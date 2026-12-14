"""Compute independent, walkable body/eye envelopes from actual authored triangles.
Tripod height, the clearance for a standing visitor and a shorter crouching
visitor share world metres with the shader. No hand-drawn occupancy textures.
"""
from baker import *
from embreex import rtcore_scene as rt
from embreex.mesh_construction import TriangleMesh
from scipy.ndimage import distance_transform_edt, minimum_filter, median_filter
from PIL import Image

blocks = [
    ("core", -54, -54, 108, 108, 0.04, 0),
    ("street", -15, -105, 32, 54, 0.04, 0),
    ("kitchen", 114, 22, 41, 35, 0.04, 0),
    ("post", -9, 247, 53, 48, 0.04, 0),
    ("up", 22, -6, 12, 8, 0.02, 4.65),
    ("department", -41, 12, 34, 42, 0.029, 4.539),
    ("aixi", 90, 181, 32, 37, 0.029, 0),
    ("shangping", -85, 110, 32, 37, 0.029, 0),
]


def readscene():
    import gzip

    raw = np.frombuffer(gzip.decompress((B / "plaster.gz").read_bytes()), "u1").reshape(32, -1).T.copy()
    pos = raw[:, :12].copy().view("f4")
    c = raw[:, 24:28].copy().view("u4")[:, 0]
    db = (
        np.frombuffer(gzip.decompress((B / "detail.gz").read_bytes()), "u1")
        .reshape(4, -1)
        .T.copy()
        .view("u4")[:, 0]
    )
    tri = np.cumsum(((db >> 1) ^ -(db & 1)).view("i4"), dtype="i4").reshape(-1, 3)
    return pos, c, tri


pos, codes, T = readscene()
s = codes[T[:, 0]]
xy = pos[T[:, :], 1]
hi = xy.max(1)
lo = xy.min(1)
del xy


def sceneFor(active):
    scene = rt.EmbreeScene()
    body = TriangleMesh(scene, pos, T[active].astype("i4"))
    return scene, body


# Leave, paper, transient rain and light cones are not obstacles. Solid plants,
# windscreens, glazing and furniture continue to have an independent envelope.
use = (hi > 0.071) & (lo < 3.196) & (~np.isin(s >> 21, [4, 6]))
roomActive = (hi > 4.666) & (lo < 6.56) & (~np.isin(s >> 21, [4, 6]))
# Moving car panels are constrained at runtime. Neither closed landing door
# is baked into the clearance fields for both states.
moving_ids = [100 + i for i, record in enumerate(meta["mechanisms"]) if 20 <= record[-1] <= 23]
moving_faces = np.isin(s >> 21, moving_ids)
use &= ~moving_faces
roomActive &= ~moving_faces
groundFaces = (lo >= -0.105) & (hi < 1.245) & (hi - lo < 0.023) & (~np.isin(s >> 21, [4, 6]))
X = pos[T[:, 0], 0]
Z = pos[T[:, 0], 2]
groundFaces &= (hi < 0.427) | ((X * X + Z * Z) < 54.0) | ((Z > 246) & (hi < 0.549))
# Very small horizontal parts are fittings. Do not use them to estimate a floor.
cand = T[groundFaces]
a, b, d = [pos[cand[:, k]][:, [0, 2]] for k in range(3)]
B1 = b - a
B2 = d - a
area = abs(B1[:, 0] * B2[:, 1] - B1[:, 1] * B2[:, 0])
groundFaces[np.flatnonzero(groundFaces)[area < 0.0085]] = False
# Preserve small nosings and handcut stones.
groundFaces |= (
    (abs(X) < 6.79)
    & (abs(Z) < 6.79)
    & (lo > 0.118)
    & (hi <= 1.209)
    & (((s >> 10) & 2047) == 101)
    & (hi - lo < 0.021)
)
log("Bodies", int(use.sum()), "floor", int(groundFaces.sum()), "up", int(roomActive.sum()))
floor, ground = sceneFor(groundFaces)
street, hull = sceneFor(use)
up, upper = sceneFor(roomActive)
del B1, B2, area, a, b, d, cand


def samples(scene, x, y, z):
    a = np.stack((x, y, z), -1).reshape(-1, 3).astype("f")
    b = np.zeros_like(a)
    b[:, 1] = -1.0
    return y - scene.run(a, b, query="DISTANCE").reshape(x.shape)


def samplePatch(region):
    label, x0, z0, xspan, zspan, scale, base = region
    w = round(xspan / scale)
    h = round(zspan / scale)
    print(label, w, h, flush=True)
    f = np.full((h, w), base + 0.014, "f")
    tops = np.zeros_like(f)
    lows = np.zeros_like(f)
    for j in range(0, h, 88):
        x, z = np.meshgrid(
            (np.arange(w, dtype="f") + 0.5) * scale + x0,
            (np.arange(j, min(j + 88, h), dtype="f") + 0.5) * scale + z0,
        )
        if not base:
            hit = samples(floor, x, x * 0 + 1.255, z)
            hit = np.where(hit < -0.015, 0.014, hit)
            # Ignore isolated screws, casters and a handful of horizontal pot lids.
            f[j : j + 88] = np.clip(hit, 0.009, 1.22)
            if label == "core":
                r = np.hypot(x, z)
                H = np.maximum(np.maximum(abs(x), abs(z)), (abs(x) + abs(z)) * 0.707106781)
                sx = np.minimum(abs(x), abs(z))
                steps = np.clip(np.floor((6.226 - H) / 0.294) + 1, 0, 7)
                f[j : j + 88] = np.where(
                    H < 4.475,
                    1.202,
                    np.where(
                        (H < 6.226) & (sx < 1.093),
                        0.138 + 0.152 * steps,
                        np.where((H < 6.675) & (r < 11.4), 0.141, f[j : j + 88]),
                    ),
                )
    # Median at ~8cm keeps broad transitions and ignores surface grooves.
    f = median_filter(f, size=3, mode="nearest")
    for j in range(0, h, 100):
        x, z = np.meshgrid(
            (np.arange(w, dtype="f") + 0.5) * scale + x0,
            (np.arange(j, min(j + 100, h), dtype="f") + 0.5) * scale + z0,
        )
        F = f[j : j + 100]
        a = up if base else street
        tops[j : j + 100] = samples(a, x, F + 1.781, z) - F
        lows[j : j + 100] = samples(a, x, F + 1.271, z) - F
    # Detect steep faces from the low side. Body clearance is measured to the actual obstacle,
    # not the centre of a pole. The exact oriented boxes plug infinitely thin sheets.
    blocked = (lows > 0.204) | (f - minimum_filter(f, size=3) > 0.221)
    head = (tops > 0.204) & (~blocked)
    body = distance_transform_edt(~blocked)
    stand = distance_transform_edt(~(blocked | head))
    fb = np.clip(np.rint((f - base) * 200), 0, 255).astype("u1")

    def quant(q):
        return np.clip(np.rint((q - 0.5) * scale * 400.0), 0, 255).astype("u1")

    rr = np.stack([fb, quant(body), quant(stand)], axis=0)
    im = np.zeros((h, w, 3), "u1")
    im[:] = np.uint8(45 + np.clip((f - base) * 180, 0, 210))[:, :, None]
    im[stand * scale < 0.235] = [135, 108, 68]
    im[blocked] = [41, 66, 69]
    im[head] = [182, 93, 63]
    Image.fromarray(im).save("tests/floor-" + label + ".png")
    log(label, "ok %.1f%%" % ((stand * scale > 0.228).mean() * 100))
    return rr.tobytes(), [label, x0, z0, w, h, scale, base]


data = []
index = []
for patch in blocks:
    arr, p = samplePatch(patch)
    index.append(p)
    data.append(arr)
write_json("walk.json", index)
gzipData(b"".join(data), "walk.gz", 7)
log("Done")
