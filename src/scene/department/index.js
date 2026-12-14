import { geometrySeed } from '../core/geometry.js'
import { hallShell } from './layout.js'
import { buildStairs } from './stairs.js'
import { buildElevator } from './elevator.js'
import { hallLighting } from './lights.js'
import { fillShelves } from './merchandise.js'
import { watches } from './watches.js'
import { festoon } from './lanterns.js'

export function furnishDepartment() {
  const previous = geometrySeed.seed
  geometrySeed.seed = 27018
  hallShell()
  buildStairs()
  buildElevator()
  hallLighting()
  fillShelves()
  watches()
  festoon()
  geometrySeed.seed = previous
}
