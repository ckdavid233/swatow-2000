"""Boolean subtraction of intersecting neighbouring building shells.
The five streets meet at oblique angles. Preserve each street façade exactly
and trim just its occluded return against the independent upstairs interior.
"""
import numpy as np

a = -1.750649826587375
rot = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]], dtype="f")
origin = np.array([23.5, 0, -2.25], dtype="f")
lower = np.array([-2.698, 4.569, -8.753], dtype="f")
upper = np.array([2.698, 8.126, 0.05], dtype="f")


def carve(pos, N, uv, rgb, tri):
    # Trim only what can cross the upper-storey boundary. Split edges in world
    # coordinates and carry material attributes through the same interpolation.
    if pos[:, 1].max() < 4.568 or pos[:, 1].min() > 8.127:
        return pos, N, uv, rgb, tri
    if pos[:, 0].max() < 22.72 or pos[:, 0].min() > 33.17:
        return pos, N, uv, rgb, tri
    if pos[:, 2].max() < -5.44 or pos[:, 2].min() > 2.484:
        return pos, N, uv, rgb, tri
    P = (pos - origin) @ rot
    p = P[tri]
    test = np.all((p.max(1) > lower) & (p.min(1) < upper), axis=1)
    if not test.any():
        return pos, N, uv, rgb, tri
    idx = tri[test]
    site = p[test]
    all_inside = np.all((site >= lower) & (site <= upper), axis=(1, 2))
    out = tri[~test]
    add = []
    rows = []
    base = len(pos)
    for vertices in idx[~all_inside]:
        attributes = np.concatenate(
            (P[vertices], pos[vertices], N[vertices], uv[vertices], rgb[vertices]), axis=1
        )
        core = list(attributes)
        for i, edge, side in [
            (1, lower[1], 1),
            (1, upper[1], -1),
            (0, lower[0], 1),
            (0, upper[0], -1),
            (2, lower[2], 1),
            (2, upper[2], -1),
        ]:
            if len(core) < 3:
                break
            q = core[-1]
            v = side * (q[i] - edge)
            inside = []
            outer = []
            for b in core:
                vb = side * (b[i] - edge)
                if (v >= 0) != (vb >= 0):
                    m = q + v / (v - vb) * (b - q)
                    inside.append(m)
                    outer.append(m)
                (inside if vb >= 0 else outer).append(b)
                q = b
                v = vb
            if len(outer) > 2:
                s = base + len(rows)
                rows.extend(outer)
                for k in range(2, len(outer)):
                    add.append([s, s + k - 1, s + k])
            core = inside
    if not add:
        return pos, N, uv, rgb, out
    more = np.array(rows, "f")
    v = np.vstack([pos, more[:, 3:6]])
    t = np.array(add, dtype="i4")
    p = v[t]
    keep = np.sum(np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]) ** 2, axis=1) > 1e-16
    return (
        v,
        np.vstack([N, more[:, 6:9]]),
        np.vstack([uv, more[:, 9:11]]),
        np.vstack([rgb, more[:, 11:14]]),
        np.vstack([out, t[keep]]),
    )
