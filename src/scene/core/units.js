// Construction cues are semantic labels on existing geometry. Staging must
// never repartition the mesh, disturb the random stream or start the clock.
let current = ''
export const unitName = () => current
export function asUnit(name, construct) {
  const parent = current
  current = name || parent
  try {
    return construct()
  } finally {
    current = parent
  }
}
