"""Compile Swatow models for native WebGPU and trace object-space irradiance proxies."""
import os, sys, json, struct, math, time, hashlib, base64, shutil, subprocess as sp
from pathlib import Path as P
import numpy as np
from scipy.spatial import cKDTree
import zlib

os.chdir(P(__file__).resolve().parents[2] / "build")
B = P("compiled")
B.mkdir(exist_ok=True)
src = P("authored")
maps = P("../assets/textures")
meta = json.loads((src / "manifest.json").read_text(encoding="utf8"))
raw = (src / "geometry.dat").read_bytes()
tic = time.time()


def log(*a):
    print("%6.2f" % (time.time() - tic), *a, flush=True)


def r(handle, size=3, t="f4"):
    a, n = handle
    return np.frombuffer(raw, t, n // 4, offset=a).reshape((-1, size))


def write_json(name, data):
    (B / name).write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf8")


def gzipData(b, f, level=5):
    c = zlib.compressobj(level, method=zlib.DEFLATED, wbits=31)
    data = c.compress(b) + c.flush()
    (B / f).write_bytes(data)
    log(f, "%.2fMB" % (len(data) / 1e6))


def unit(P):
    return P / np.maximum(np.linalg.norm(P, axis=1, keepdims=True), 1.0e-9)


def mesh(on_part=None):
    start = 0
    xyz = []
    norm = []
    colors = []
    uvs = []
    tri = []
    records = []
    for item, (stage, group, gi, mi, ma, co) in enumerate(meta["items"]):
        if group == "tip":
            stage = 302
        if group in ["wood", "roots"]:
            stage = 301
        if group == "trees":
            stage = 301
        material = meta["materials"][mi]
        g = meta["geometries"][gi]
        pt = r(g["position"])
        n = r(g["normal"])
        uv = r(g["uv"], 2) if g.get("uv") else np.zeros((len(pt), 2), "f")
        tr = r(g["index"], 3, "i4") if g.get("index") else np.arange(len(pt), dtype="i4").reshape(-1, 3)
        mm = r(ma, 16).reshape((-1, 4, 4))
        rgb = r(co)
        rotation = mm[:, :3, :3]
        sc = np.maximum((rotation * rotation).sum(2, keepdims=True), 1e-12)
        pos = (pt @ rotation + mm[:, None, 3, :3]).reshape(-1, 3)
        N = unit((n @ (rotation / sc)).reshape(-1, 3))
        indexes = (tr[None, :, :] + np.arange(len(mm), dtype="i4")[:, None, None] * len(pt)).reshape(-1, 3)
        C = np.broadcast_to(rgb[:, None, :], (len(mm), len(pt), 3))
        if "color" in g:
            C = C * r(g["color"])[None, :, :]
        C = C.reshape(-1, 3)
        coords = np.tile(uv, (len(mm), 1))
        # Up-facing top surfaces and two-sided shell normals. Mesh data are in an east/up/south metric frame.
        if material[0] in ("flag", "floor", "road") and np.mean(N[:, 1]) < -0.5:
            N = -N
            indexes = indexes[:, [0, 2, 1]]
        if (
            group in ("middle", "canopy", "upper")
            and material[0] in ("roof", "whitewashed")
            and len(pt) > 200
        ):
            if (np.mean(N[:, 1]) < 0) == (material[0] == "roof"):
                N = -N
                indexes = indexes[:, [0, 2, 1]]
        # Orient each of the eight hand-cut sectors outwards before baking occlusion.
        # Mirroring the stairs to the other side of the opening reverses its winding.
        if (
            group == "plinth"
            and material[0] in ("dressed-rock", "granite")
            and len(mm) == 1
            and len(pt) in (8, 12, 16, 18, 20, 52, 65)
        ):
            centre = pos.mean(0)
            avg = N.mean(0)
            outward = avg[1] if abs(avg[1]) > 0.7 else avg[0] * centre[0] + avg[2] * centre[2]
            if outward < -0.01:
                N = -N
                indexes = indexes[:, [0, 2, 1]]
        # Keep only complete components: do not sort or cull individual vertices on foreground boundaries.
        A = pos[indexes[:, 0]]
        D = pos[indexes[:, 1]]
        E = pos[indexes[:, 2]]
        faceNormal = np.cross(D - A, E - A)
        area = (faceNormal**2).sum(1)
        good = area > 1e-20
        if not good.any():
            continue
        ix = indexes[good]
        # Skip hidden cylinders' coplanar caps on distant small tubular mouldings.
        if (
            group in ("shophouses", "department", "distribution", "wood", "middle", "canopy", "upper")
            and len(pt) < 150
            and len(pt) > 24
        ):
            center = pos[ix[:, 0]]
            if len(pt) > 32 and len(pt) < 120 and len(tr) > 14:
                triangles = ix % len(pt)
                isCap = np.min(triangles, 1) > len(pt) * 0.38
                grain = np.sqrt(area[good])
                skip = (grain < 0.000188) & isCap & (center[:, 1] > 4.65)
                ix = ix[~skip]
        if group in (
            "shophouses",
            "tip",
            "wood",
            "far",
            "trees",
            "distribution",
            "outer-facades",
            "upper",
            "middle",
            "canopy",
            "post-lanes",
            "shopfronts",
            "old-posters",
        ):
            from cavity import carve

            pos, N, coords, C, ix = carve(pos, N, coords, C, ix)
        if not len(ix):
            continue
        if on_part is not None:
            on_part(item, stage, group, material[0], pos, len(pt), len(mm))
        part = (100 + int(group.split("/")[1])) if group.startswith("rotor/") else sector.get(group, 0)
        codes = np.full(len(pos), mi + (stage << 10) + (part << 21), dtype="u4")
        if material[0] == "leaves":
            # Original quad centre phase and face-space leaf scale are retained in uv.
            C = np.maximum(C, 0.095)
        xyz.append(pos)
        norm.append(N)
        uvs.append(coords)
        colors.append(C)
        records.append(codes)
        tri.append(ix.astype("i4") + start)
        start += len(pos)

    def cat(q):
        a = np.concatenate(q)
        q.clear()
        return a

    data = (cat(xyz), cat(norm), cat(uvs), cat(colors), cat(records), cat(tri))
    log("vertices", len(data[0]), "triangles", len(data[-1]))
    return data


sector = {
    k: i
    for i, k in enumerate(
        [
            "body",
            "pavilion",
            "plinth",
            "department",
            "tip",
            "wood",
            "leaf-litter",
            "cargo",
            "taxi",
            "van",
            "tram",
            "kitchen",
            "produce",
            "grocery",
            "cycle",
            "surface",
            "walk",
            "shops",
            "roofline",
            "plaque",
            "hawkers",
            "gaslamps",
            "fan",
            "orchids",
            "posters",
            "ice",
            "window",
            "wire",
            "sweets",
            "grocer-glass",
            "van-glass",
            "taxi-glass",
            "porcelain",
            "tram-glass",
            "carLamp",
            "canopy",
            "middle",
            "upper",
            "pavilion-lamps",
            "swifts",
        ]
    )
}


def traceAO(POS, NORM, codes, T, colors):
    from embreex import rtcore_scene as rt
    from embreex.mesh_construction import TriangleMesh

    ids = codes >> 21
    use = ~np.isin(ids[T[:, 0]], [4, 6, 29, 30, 31, 33, 39])
    # Use stratified porous coverage for indirect sky at the tree base.
    leafID = np.nonzero(ids[T[:, 0]] == 4)[0]
    use[leafID[::11]] = True
    scene = rt.EmbreeScene()
    tree = TriangleMesh(scene, POS.copy(), T[use].astype("i4"))
    us = np.where((ids != 4) & (ids != 6))[0]
    p = POS[us]
    n = NORM[us]
    fine = np.isin((codes[us] >> 10) & 2047, [402, 403, 405]) & (p[:, 1] < 7.55)
    # Quantise only the cache key. All visibility rays depart from genuine, unquantised surfaces.
    QP = (
        np.rint(
            p * (np.where((p[:, 1] > 4.5) | (np.abs(p[:, [0, 2]]).max(1) > 41.0), 13.3, 23.75)[:, None])
        ).astype("i8")
        + 4400
    )
    UD = (p[:, 1] > 4.5) | (np.abs(p[:, [0, 2]]).max(1) > 41)
    top = (np.abs(n).argmax(1) * 2 + (n[np.arange(len(n)), np.abs(n).argmax(1)] < 0)) + UD.astype("i4") * 8
    hashed = ((QP[:, 0] * 16384 + QP[:, 1]) * 16384 + QP[:, 2]) * 16 + top
    if np.any(fine):
        # Sub-centimetre baked contact detail on the hero food and the raised postal stamp.
        # Offset grid is computed in millimetres, separately from the distant building cache.
        pts = np.rint((p[fine] + 192.0) * 397.0).astype("i8")
        hashed[fine] = (((pts[:, 0] << 19) + pts[:, 1] << 19) + pts[:, 2]) * 8 + (top[fine] & 7) + (1 << 58)
    del QP
    _, I, rev = np.unique(hashed, return_index=True, return_inverse=True)
    c0 = p[I]
    d0 = n[I]
    del hashed, p, n
    log("Tracing visibility on", len(I), "surface samples")
    active = np.zeros((len(I), 4), dtype="f")
    lxyz = np.array([x[0] for x in meta["bulbs"]], "f")
    watts = np.array([x[2] for x in meta["bulbs"]], "f")
    reach = np.array([x[3] for x in meta["bulbs"]], "f")
    treeL = cKDTree(lxyz)
    count = 48 if "deep" in sys.argv else 17 if "draft" not in sys.argv else 6
    # Spherical Fibonacci quadrature with mirrored hemisphere. Samples have no frame-dependent noise.
    a = np.arange(count, dtype="f") + 0.5
    y = a / count
    z = np.sqrt(1.0 - y * y)
    gold = a * 2.399963
    dirs = np.stack([z * np.cos(gold), y, z * np.sin(gold)], -1).astype("f")
    import gc

    gc.collect()
    for first in range(0, len(I), 35000):
        J = slice(first, first + 35000)
        p = c0[J]
        n = d0[J]
        O = p + n * np.where(fine[I[J]][:, None], 0.00155, 0.027).astype("f")
        alpha = np.zeros(len(p), "f")
        sky = alpha.copy()
        bounce = alpha.copy()
        sums = alpha.copy()
        for d in dirs:
            cos = (n * d).sum(1)
            u = np.where(cos[:, None] > 0.0, d, -d)
            w = abs(cos) + 0.017
            depth = scene.run(O, u, query="DISTANCE")
            alpha += w * (1 - np.exp(-depth * 0.866))
            sky += w * np.minimum(1, depth * 0.033) * (0.35 + 0.65 * np.maximum(0, u[:, 1]))
            bounce += w * np.minimum(1, depth * 0.21)
            sums += w
        alpha /= sums
        sky /= sums
        bounce /= sums
        # Account for visibility loss from nearby incandescent and fluorescent sources. Static local bounce
        # remains continuous under weather changes. Specular response is evaluated at run time.
        d, j = treeL.query(O, k=5)
        local = np.zeros(len(O), "f")
        for col in range(5):
            index = j[:, col]
            delta = lxyz[index] - O
            D = np.maximum(d[:, col], 0.08).astype("f")
            att = np.clip(1.0 - (D / reach[index]) ** 2, 0, 1) ** 2 * watts[index] / (0.57 + D * D)
            vis = att > 0.007
            if not vis.any():
                continue
            l = delta / D[:, None]
            lambert = np.clip((n * l).sum(1), 0, 1)
            obs = scene.run(O[vis], l[vis], query="DISTANCE")
            local[vis] += (att * (0.117 + 0.883 * lambert))[vis] * np.where(obs > D[vis] - 0.23, 1.0, 0.038)
        a1 = np.stack([alpha, sky, bounce, np.clip(local / (1.73 + local), 0.0, 1.0)], axis=1)
        active[J] = a1
        if first % 350000 == 0:
            log(first, "AO", np.round(a1.mean(0), 3))
    if "deep" in sys.argv or "bounce" in sys.argv:
        from interreflection import bounce_irradiance

        moved = bounce_irradiance(
            scene,
            T[use],
            c0,
            d0,
            fine[I],
            colors,
            codes,
            meta["materials"],
            active,
            us,
            rev,
            24 if "deep" in sys.argv else 10,
            log,
        )
    else:
        moved = None
    acc = np.full((len(POS), 4), [0.89, 0.77, 0.88, 0.025], "f")
    acc[us] = active[rev]
    # Tree canopy. Cooler shaded interior, larger transmission of skylight near the outer branch tips.
    un = ids == 4
    acc[un, 0] = np.clip(0.69 + POS[un, 1] * 0.022, 0.6, 0.97)
    acc[un, 1] = np.clip(0.37 + POS[un, 1] * 0.026, 0.35, 0.92)
    if moved is not None:
        acc = np.column_stack([acc, np.zeros((len(POS), 2), "f")])
        acc[us, 2] = moved[rev, 0]
        acc[us, 4:6] = moved[rev, 1:3]
        acc[un, 2] = 0.0
    return np.clip(np.rint(acc * 255), 0, 255).astype("u1")


def spatial(POS, codes, T):
    # Spatial cells and an extra far culling class for sub-centimetre detail.
    t = POS[T]
    ctr = t.mean(1)
    ext = np.max(t, axis=1) - np.min(t, axis=1)
    d = np.max(ext, axis=1)
    tiny = ((d < 0.145) & (ctr[:, 1] > 2.65)) | (d < 0.096)
    cell = np.floor((ctr[:, [0, 2]] + 5.25) / 10.5).astype("i4") + 32
    leaf = ((codes[T[:, 0]] >> 21) == 4).astype("i4")
    glass = np.isin(codes[T[:, 0]] >> 21, [29, 30, 31, 33]).astype("i4")
    group = cell[:, 0] + cell[:, 1] * 128 + (4 * glass + tiny.astype("i4") + 2 * leaf) * 128 * 128
    # Animated wings remain visible throughout the complete flight circle.
    flight = (codes[T[:, 0]] >> 21) == sector["swifts"]
    group[flight] = 0
    idx = np.argsort(group, kind="stable")
    ordg = group[idx]
    cut = np.r_[0, np.where(np.diff(ordg) != 0)[0] + 1, len(T)]
    T = T[idx]
    a = t[idx].min(1)
    b = t[idx].max(1)
    chunks = []
    for i, j in zip(cut[:-1], cut[1:]):
        low = a[i:j].min(0)
        high = b[i:j].max(0)
        if ordg[i] == 0:
            low, high = np.array([-22.0, 12.0, -22.0]), np.array([22.0, 27.0, 22.0])
        kind = ordg[i] // 16384
        chunks.append(
            [
                int(i * 3),
                int((j - i) * 3),
                int(kind),
                *np.round(low - 0.08, 3).tolist(),
                *np.round(high + 0.08, 3).tolist(),
            ]
        )
    return T, chunks


def compileGeometry():
    pos, N, uv, C, codes, T = mesh()
    signature = hashlib.blake2s(pos.tobytes(), digest_size=8).hexdigest() + (
        "-48-24-gi" if "deep" in sys.argv else "-17-10-gi" if "bounce" in sys.argv else "-17"
    )
    cache = src / (signature + ".npy")
    if cache.exists() and "renew" not in sys.argv:
        acc = np.load(cache)
    elif "white" in sys.argv:
        acc = np.full((len(pos), 4), [216, 152, 205, 24], "u1")
    else:
        acc = traceAO(pos, N, codes, T, C)
        if "draft" not in sys.argv:
            np.save(cache, acc)
    T, cells = spatial(pos, codes, T)
    # Quantized attribs are interleaved by the client. Byte shuffling before compression preserves
    # full 32-bit positions while reducing the offline file size.
    a = np.zeros((len(pos), 32), dtype="u1")
    a[:, :12] = np.ascontiguousarray(pos.astype("f4")).view("u1").reshape(-1, 12)
    a[:, 12:15] = np.clip(np.rint(N * 127), -127, 127).astype("i1").view("u1")
    a[:, 16:20] = np.ascontiguousarray(uv.astype("f2")).view("u1").reshape(-1, 4)
    a[:, 20:23] = np.clip(np.rint(np.sqrt(np.maximum(C, 0.0)) * 251), 0, 255).astype("u1")
    a[:, 24:28] = codes.view("u1").reshape(-1, 4)
    a[:, 28:32] = acc[:, :4]
    if acc.shape[1] > 4:
        a[:, 15] = np.maximum(1, acc[:, 4] // 2)
        a[:, 23] = acc[:, 5]
    gzipData(a.T.copy().tobytes(), "plaster.gz", 7 if "deep" in sys.argv else 3)
    iz = T.ravel().astype("i4")
    dz = np.diff(iz, prepend=np.zeros(1, "i4"))
    zig = (dz << 1) ^ (dz >> 31)
    gzipData(zig.view("u1").reshape(-1, 4).T.copy().tobytes(), "detail.gz")
    meta["bounds"] = cells
    meta["elements"] = len(iz)
    meta["vertices"] = len(pos)
    for k in ["geometries", "items", "units"]:
        meta.pop(k, None)
    write_json("world.json", meta)
    log("OK. Draw ranges", len(cells), "with", len(meta["materials"]), "material slots.")


if __name__ == "__main__":
    compileGeometry()
