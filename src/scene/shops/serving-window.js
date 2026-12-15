// One side of the vestibule in metres from the central axis. Mirror it for
// the other side. Both the jamb and its raised wooden frame have real depth.
export const servicePier = Object.freeze({
  centre: 0.815,
  width: 0.206,
  depth: 0.238,
  stripWidth: 0.196,
  stripHeight: 2.208,
  stripY: 1.91,
  stripZ: 0.168,
  backing: 0.031,
  clearance: 0.018,
  addressX: 0.491,
  addressY: 2.785,
  addressWidth: 0.238,
})
function span(side, inner, outer) {
  return { x: side * (inner + outer) * 0.5, width: outer - inner }
}
export function servingWindow(side) {
  if (side !== -1 && side !== 1) throw new RangeError('Unknown side of the service window')
  const p = servicePier
  const pierEdge = p.centre + p.width / 2
  const frameEdge = p.centre + p.stripWidth / 2 + p.backing
  // A shallow return underneath meets the pier. The projecting stone lip
  // stops outside the red strip, including the full width of the wood frame.
  const top = span(side, Math.max(pierEdge, frameEdge + p.clearance), 2.384)
  const cabinet = span(side, pierEdge, 2.351)
  return { pier: side * p.centre, top, cabinet, collision: span(side, p.centre - p.width / 2, 2.384) }
}
