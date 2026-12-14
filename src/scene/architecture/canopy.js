import {
  PI,
  T,
  V,
  bark,
  block,
  clamp,
  cos,
  curve,
  emit,
  floor,
  frame,
  hypot,
  max,
  min,
  mix,
  pick,
  pow,
  r,
  range,
  rod,
  sin,
  surface,
  tau,
  up,
} from '../core/geometry.js'
import { capColors, faceGeo, leaves, trees } from '../streets/trees.js'

// Ficus microcarpa. Curved tapered main arms, forked crown, aerial root cascades
// and ridged flares at pavement level. Axillary sprays grow from the actual terminal joints.
const bladeFans = [0, 1, 2, 3].map((i) => {
  let g = new T.PlaneGeometry(1, 1, 2, 3),
    p = g.attributes.position
  for (let j = 0; j < p.count; j++) {
    let x = p.getX(j),
      y = p.getY(j) + 0.5
    p.setXYZ(
      j,
      x + 0.047 * y * sin(i * 2.29),
      y,
      x * x * (0.47 + i * 0.069) + y * y * (0.223 - 0.146 * i) + x * y * (0.38 * sin(i * 2.44)),
    )
  }
  g.computeVertexNormals()
  return g
})
function banyan(x, z, h, big = false) {
  const home = frame(x, z),
    D = hypot(x, z),
    near = D < 38,
    outer = D > 51,
    span = h * range(0.364, 0.435),
    sg = range(0.8, 1.18),
    trunk = sg * (0.086 + 0.021 * h),
    neck = max(2.284, h * range(0.281, 0.351))
  const site = V(x, 0, z),
    tone = pick([0xcfc2a8, 0xd0c4b1, 0xd0c9b3, 0xd9ceac]),
    cap = pick(capColors)
  trees.push([x, z, span])
  block(x, z, trunk + 0.202)
  const xy = (a, m, dy = 0) => V(cos(a) * m, dy, sin(a) * m)
  function stem(pts, rad, R, n = 9, S = 5, col = tone, ruff = 0.039) {
    let tr = curve(pts),
      { normals: N, binormals: B } = tr.computeFrenetFrames(S, false)
    let steps = tr.getPoints(S),
      len = tr.getLength(),
      phase = range(0, tau),
      b = range(0.65, 1.385)
    let pt = (u, v) => {
      let k = Math.round(u * S),
        a = v * tau
      let radius =
        mix(rad, R, pow(u, 0.87)) *
        (1 + ruff * (sin(5 * a + u * b + phase) + 0.571 * sin(8 * a - u * 1.45) + 0.446 * sin(a + u * 8)))
      return steps[k]
        .clone()
        .addScaledVector(N[k], radius * cos(a))
        .addScaledVector(B[k], radius * sin(a))
    }
    // v follows the grain. The circumference has a UV seam; match its normal before upload.
    let o = surface(S, n, pt, bark, col, true, (u, v) => [v * max(0.342, rad * 4.388), u * len * 0.621])
    let g = o.geometry,
      no = g.attributes.normal
    for (let k = 0; k <= S; k++) {
      let l = k * (n + 1),
        t = l + n
      let a = V().fromBufferAttribute(no, l).add(V().fromBufferAttribute(no, t)).normalize()
      for (let i of [t, l]) no.setXYZ(i, a.x, a.y, a.z)
    }
    return tr
  }
  let tilt = range(0, tau),
    root = home(0, 0.076, 0)
  let bend = site.clone().add(xy(tilt + 0.752, 0.194, neck * 0.486))
  let crotch = site.clone().add(xy(tilt, range(0.113, 0.489), neck))
  let main = stem(
    [root, bend, crotch],
    trunk * 1.382,
    trunk * 0.687,
    near ? 23 : 11,
    near ? 13 : 6,
    tone,
    0.149,
  )
  if (near)
    for (let k = 0; k < 13; k++) {
      let a = tilt + (k * tau) / 13 + range(-0.117, 0.104),
        t = range(0.423, 0.996),
        off = range(-0.53, 0.54),
        q = range(0.632, 1.104)
      let point = (u, rr, o) => main.getPoint(u * t).add(xy(a + off * o, rr * trunk))
      stem(
        [
          point(1, 0.43, 1.51),
          point(0.773, 0.86, 0.86),
          point(0.454, 0.995, 0.144),
          site.clone().add(xy(a, 0.483, 0.533)),
          site.clone().add(xy(a - 0.027, q, 0.286)),
        ],
        trunk * range(0.185, 0.409),
        trunk * 0.141,
        7,
        9,
        tone,
        0.073,
      )
    }
  const offset = r() * tau,
    nMain = near ? 6 : 5
  function rootThread(o, seedAngle) {
    let L = range(0.668, min(3.272, o.y - 2.57))
    for (let t = 0; t < 7; t++) {
      let start = o.clone().add(xy(seedAngle + range(-0.7, 0.9), range(0.018, 0.101), 0.048)),
        slip = r() * 6.29
      let rayL = L * range(0.34, 1.2),
        ax = range(-0.014, 0.056),
        az = range(-0.058, 0.061)
      let pt = (u) =>
        start
          .clone()
          .add(V(ax * u + 0.017 * sin(slip + u * 9.117), -rayL * u, az * u + 0.021 * sin(u * 8.67 + slip)))
      if (t < 2) stem([pt(0), pt(0.364), pt(0.678), pt(0.981)], 0.018, 0.003, 4, 5, 0xaa9678)
      else rod(start, pt(1), range(0.005, 0.012), 0xaf9165, bark, 0.238, 4)
    }
  }
  function burst(center, axis, level, s, size) {
    // Spread leaf systems on a twisted spiral to avoid planar bands seen from below.
    let number = near ? 6 : 4
    for (let j = 0; j < number; j++) {
      let yaw = axis + j * 2.399963 + range(-0.3, 0.3)
      let upness = range(-0.72, 0.28) + level * 0.491 + (j === 0 ? 0.87 : 0)
      let v = xy(yaw, range(0.33, 1.121), upness).normalize()
      let spin = new T.Quaternion().setFromAxisAngle(up, r() * PI * 2)
      let Q = new T.Quaternion().setFromUnitVectors(up, v).multiply(spin)
      let scalar = size * range(0.672, 1.276),
        id = floor(r() * 4)
      let tint = new T.Color(cap).multiplyScalar(s * range(0.715, 1.277) * (0.894 + upness * 0.156))
      let origin = center.clone().add(xy(yaw, range(-0.036, 0.045), range(-0.048, 0.041)))
      if (near)
        emit(
          bladeFans[id],
          leaves[id],
          tint,
          origin,
          V(scalar * range(0.674, 1.092), scalar, scalar),
          Q,
          true,
        )
      else
        emit(
          faceGeo,
          leaves[id],
          tint,
          origin.addScaledVector(v, scalar * 0.471),
          V(scalar * 0.93, scalar, 1),
          Q,
          true,
        )
    }
  }
  function feather(src, a, target, crownY, size, top) {
    let delta = target.clone().sub(src),
      high = clamp((target.y - neck) / (h - neck)),
      primary = range(0.75, 0.984)
    let knee = src
      .clone()
      .lerp(target, 0.47)
      .add(xy(a + 1.571, range(-0.317, 0.304), range(-0.481, 0.257)))
    let a0 = stem([src, knee, target], near ? 0.059 : 0.048, 0.012, near ? 6 : 5, near ? 5 : 3)
    let rad = size * (near ? 1 : 1.6),
      ns = near ? 6 : 4
    for (let g = 0; g < ns; g++) {
      let t = 0.37 + g * (0.625 / ns),
        at = a0.getPoint(t),
        turn = a + (g % 2 ? -1 : 1) * range(0.377, 1.746)
      let d = rad * range(0.32, 0.94)
      let tip = at.clone().add(xy(turn, d, range(-0.236, 0.844) * rad))
      tip.y = max(2.807, tip.y)
      if (near && g % 2 === 0) {
        let p = at
          .clone()
          .lerp(tip, 0.54)
          .add(xy(turn + 0.776, d * 0.134, -0.038))
        rod(at, p, 0.019, 0xa4997d, bark, 0.67, 5)
        rod(p, tip, 0.013, 0xb3a27e, bark, 0.447, 5)
      } else rod(at, tip, 0.014, 0x998769, bark, 0.398, 4)
      let light = clamp(0.451 + ((tip.y - neck) / (h - neck)) * 0.683, 0.45, 1.36)
      burst(tip, turn, high, light, rad * range(0.714, 1.284))
    }
    burst(target, a, high, primary + 0.286 * high, rad * 1.06)
  }
  for (let i = 0; i <= nMain; i++) {
    let top = i === nMain
    let a = offset + (tau * i) / nMain + range(-0.278, 0.238)
    let D = span * (top ? 0.14 : range(0.69, 1.069)),
      aheight = top ? h * 0.901 : mix(max(neck + 0.577, h * 0.516), h * 0.83, r())
    let collar = main.getPoint(top ? 0.982 : range(0.731, 0.972))
    let k1 = collar
      .clone()
      .add(
        xy(
          a + range(-0.643, 0.674),
          max(0.283, D * range(0.166, 0.371)),
          (aheight - neck) * range(0.199, 0.512),
        ),
      )
    let peak = site.clone().add(xy(a, D, aheight))
    let k2 = k1
      .clone()
      .lerp(peak, 0.544)
      .add(xy(a + 1.571, range(-0.321, 0.546), range(-0.693, 0.36)))
    let limb = stem(
      [collar, k1, k2, peak],
      trunk * (top ? 0.837 : range(0.332, 0.641)),
      0.027,
      near ? 11 : 7,
      near ? 9 : 5,
    )
    if (near && !top && aheight > 4.42)
      for (let k = 0; k < 2; k++) {
        let origin = limb.getPoint(range(0.356, 0.757))
        if (origin.y > 3.745) rootThread(origin, a)
      }
    let count = near ? 4 : 3
    for (let j = 0; j < count; j++) {
      let an = a + (j % 2 ? -1 : 1) * range(0.61, 1.639),
        S = (j + 0.406) / count
      let p = limb.getPoint(0.185 + S * 0.76),
        q = limb.getPoint(0.28 + S * 0.72)
      let ss = top ? 0.916 : 1 - S * 0.313,
        add = span * ss * range(0.284, 0.587)
      let target = q.add(xy(an, add, (h - aheight) * range(0.062, 0.398) + range(-0.126, 0.498)))
      feather(p, an, target, aheight, clamp(h * 0.103, 0.74, 1.178), top)
    }
    burst(peak, a, 0.8, 0.852, clamp(h * 0.092, 0.767, 1.23))
  }
}
function additionalRoots() {}

export { additionalRoots, banyan }
