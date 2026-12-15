import { poseHere } from './geography.js'

// Guoping Road is measured from the shopfront. The dining room and the
// camera are measured from the back of the three-metre arcade.
export const sideTable = Object.freeze({ x: -1.437, z: -3.066, yaw: 0.34, radius: 0.481 })
export const peachPlate = Object.freeze({ x: -0.094, z: 0.084, yaw: -0.631 })
const recess = 3
function inRoom(X, Y, Z) {
  const table = sideTable,
    plate = peachPlate
  const a = table.yaw,
    b = a + plate.yaw
  const { cos, sin } = Math
  return [
    table.x + plate.x * cos(a) + plate.z * sin(a) + X * cos(b) + Z * sin(b),
    Y,
    table.z - recess + plate.z * cos(a) - plate.x * sin(a) + Z * cos(b) - X * sin(b),
  ]
}
export function platePose(x, y, z, u, h, v, angle = 47) {
  return poseHere('guoping', ...inRoom(x, y, z), ...inRoom(u, h, v), angle)
}
