"""One diffuse exchange in the same Embree scene. No screen-space/history dependence.
The skylight transfer is RGB and can be rescaled under rain. Incandescent transfer
has a separate irradiance channel, so crossed occlusion stays local to the room.
"""
import numpy as np


def bounce_irradiance(
    scene, triangles, samples, normals, refine, colors, codes, materials, primary, ids, rev, count, log
):
    # Estimate diffuse reflectance. Colours in the mesh are linear reflectance
    # before albedo, normal, abrasion, stain and metallic textures.
    reflectivity = {
        "metal": 0.122,
        "pane": 0.125,
        "glass-pane": 0.12,
        "transom": 0.12,
        "leaves": 0.251,
        "stained-tile": 0.614,
        "cotton": 0.646,
        "roof": 0.287,
        "pearl": 0.4,
        "lampWarm": 0.31,
        "teak": 0.74,
        "vermilion": 0.417,
        "old-lime": 0.67,
        "whitewashed": 0.84,
        "crack": 0.628,
        "peel": 0.646,
        "dressed-rock": 0.688,
        "plaster": 0.773,
        "road": 0.091,
        "flag": 0.131,
        "floor": 0.153,
        "granite": 0.567,
        "paint": 0.724,
        "uncoated-paper": 0.793,
        "sticky": 0.618,
        "gelled-rice": 0.537,
        "shade": 0.331,
        "clay-grate": 0.634,
        "automotive": 0.236,
        "nickel-worn": 0.168,
        "chrome": 0.073,
        "rubber": 0.17,
        "windshield": 0.046,
        "inscription": 0.126,
        "stationery": 0.662,
        "lime-quoins": 0.777,
        "mottled-stone": 0.587,
    }
    coefs = np.array([reflectivity.get(m[0], 0.576) for m in materials], "f")[(codes & 1023).astype("i4")]
    rho = np.minimum(colors * coefs[:, None], 0.825).astype("f")
    pervertex = np.empty((len(colors), 4), "f")
    day = (primary[:, 1] ** 0.82) * (0.815 + 0.185 * primary[:, 0])
    daylight = rho[ids] * day[rev, None]
    pervertex[:] = [0.03, 0.048, 0.022, 0.001]
    pervertex[ids, :3] = daylight
    lamp = primary[:, 3] * 1.73 / np.maximum(0.032, 1.0 - primary[:, 3])
    pervertex[ids, 3] = (rho[ids, 0] * 0.42 + rho[ids, 1] * 0.49 + rho[ids, 2] * 0.09) * np.minimum(
        lamp[rev], 5.4
    )
    # Precompute mean triangle exitance rather than duplicating ray attributes.
    patches = (pervertex[triangles[:, 0]] + pervertex[triangles[:, 1]] + pervertex[triangles[:, 2]]) * (1 / 3)
    del rho, coefs, daylight, day, pervertex
    # Interleaved stratified cosine transport. A missed ray has already been
    # counted in the independent, direct environment term, so it contributes zero.
    A = np.arange(count, dtype="f") + 0.366
    y = A / count
    r = np.sqrt(1.0 - y * y)
    a = A * 2.3999632
    dirs = np.stack([r * np.cos(a), y, r * np.sin(a)], -1).astype("f")
    moved = np.zeros((len(samples), 4), "f")
    log("Tracing diffuse interreflection", len(samples), count, "directions")
    for first in range(0, len(samples), 62000):
        J = slice(first, first + 62000)
        p = samples[J]
        N = normals[J]
        O = p + N * np.where(refine[J, None], 0.00123, 0.016).astype("f")
        wsum = np.zeros(len(p), "f")
        mix = moved[J]
        for d in dirs:
            cos = (N * d).sum(1)
            D = np.where(cos[:, None] > 0.0, d, -d)
            w = np.abs(cos) + 0.004
            wsum += w
            hit = scene.run(O, D, query="INTERSECT", output=1)
            indices = hit["primID"]
            t = hit["tfar"]
            incident = patches[indices]
            # Cap distant off-block contribution. Falloff from each patch is already
            # implicit in the solid angle it subtends at the receiving point.
            f = np.maximum(0.0, 1.0 - 0.00685 * t)
            mix += incident * (w * f)[:, None]
        mix /= np.maximum(wsum[:, None], 0.001)
        if first % 620000 == 0:
            log(first, "indirect", np.round(mix.mean(0), 4))
    # Moderate indirect lamp irradiance is added before its HDR compression.
    lamp = np.minimum(35.0, lamp + 0.769 * moved[:, 3])
    primary[:, 3] = lamp / (1.73 + lamp)
    return np.sqrt(np.clip(moved[:, :3] * 1.462, 0.0, 1.0))
