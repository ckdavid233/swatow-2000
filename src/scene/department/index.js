import { asUnit } from '../core/units.js'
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
  asUnit('hall-base', () => hallShell())
  asUnit('hall-stair', () => buildStairs())
  asUnit('hall-lift', () => buildElevator())
  asUnit('hall-bulbs', () => hallLighting())
  asUnit('hall-goods', () => fillShelves())
  asUnit('hall-clocks', () => watches())
  asUnit('hall-festoons', () => festoon())
  geometrySeed.seed = previous
}
