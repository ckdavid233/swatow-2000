# Persistent, high-frequency visibility of the street luminaires. The polar maps hold linear
# distances, so the actual BRDF and the light's falloff are evaluated for every viewpoint.
from baker import *
from embreex import rtcore_scene as rt
from embreex.mesh_construction import TriangleMesh

W = 152 if "deep" in sys.argv else 90
N = 4096 if "deep" in sys.argv else 2048
pos, n, uv, RGB, codes, tri = mesh()
emissions = [
    i
    for i, m in enumerate(meta["materials"])
    if m[0] in ["luminaire", "pearl", "tube", "lampWarm", "tail", "headlight", "windshield", "leaves"]
]
flags = codes[tri[:, 0]]
use = (~np.isin(flags >> 21, [4, 6, 29, 30, 31, 33])) & (~np.isin(flags & 1023, emissions))
moving_ids = [100 + i for i, record in enumerate(meta["mechanisms"]) if 20 <= record[-1] <= 23]
use &= ~np.isin(flags >> 21, moving_ids + [39])
scene = rt.EmbreeScene()
body = TriangleMesh(scene, pos.copy(), tri[use].astype("i4"))
log("Source visibility", len(meta["bulbs"]), W)
P0 = (np.arange(W, dtype="f") + 0.5) * 2.0 / W - 1.0
x, y = np.meshgrid(P0, P0)
r = np.ones_like(x)
Q = np.stack(
    [np.stack(a, -1) for a in [[r, y, x], [-r, y, x], [x, r, y], [x, -r, y], [x, y, r], [x, y, -r]]], 0
)
dirs = unit(Q.reshape(-1, 3)).astype("f")
atlas = []
for j, l in enumerate(meta["bulbs"]):
    ref = np.array(l[0], "f")
    orig = ref[None, :] + dirs * 0.065
    D = (
        scene.run(orig, dirs.copy(), query="DISTANCE")
        .reshape(3, 2, W, W)
        .transpose(0, 2, 1, 3)
        .reshape(3 * W, 2 * W)
        + 0.065
    )
    atlas.append(np.clip(D, 0.0, 32.0).astype("<f2"))
log("Polar fields", len(atlas))
# Predict horizontally within each row and store most significant bytes together.
arr = np.stack(atlas).view("u2")
arr[:, :, 1:] = arr[:, :, 1:] - arr[:, :, :-1]


def save(a, f):
    gzipData(a.reshape(-1).view("u1").reshape(-1, 2).T.copy().tobytes(), f, 6 if "deep" in sys.argv else 2)


save(arr, "field.gz")
Y = []
for j in range(0, N, 64):
    x, y = np.meshgrid(np.arange(N, dtype="f"), np.arange(j, j + 64, dtype="f"))
    a = np.stack(((x + 0.5) * (308 / N) - 96, x * 0.0 + 64.0, (y + 0.5) * (471 / N) - 145), -1).reshape(-1, 3)
    b = np.zeros_like(a)
    b[:, 1] = -1
    z = np.clip(64.0 - scene.run(a, b, query="DISTANCE"), -0.096, 60.0)
    Y.append(z.reshape(64, N))
top = np.concatenate(Y).astype("f2").view("u2")
top[:, 1:] = top[:, 1:] - top[:, :-1]
save(top, "roofs.gz")
log("Roof map", N)
