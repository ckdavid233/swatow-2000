import { shopLayout } from '../../shared/shop-joints.js'
import { geometrySeed } from '../core/geometry.js'
import { partition, shutCorner } from '../architecture/party-walls.js'
import { shopShell } from './market-shell.js'
import { kuehCounter } from './kueh-counter.js'
import { teaCounter } from './tea-counter.js'
import { groceries } from './grocer.js'

export function fitCorner(f, profile, display) {
  const { bay } = profile
  partition(f, profile)
  if (bay.key === 'arcade-27') return groceries(f, bay.width)
  if (display < 0) return shutCorner(f, profile, bay.id % 4)
  // Changes to the number of chopsticks here must not reposition traffic,
  // awnings or trees on other streets.
  const seed = geometrySeed.seed
  geometrySeed.seed = 73129 + bay.id * 191
  try {
    const layout = shopLayout(profile)
    shopShell(f, profile, display, layout)
    if (display === 5) kuehCounter(f, layout, bay)
    else if (display === 1) teaCounter(f, layout, bay)
    else throw Error('Missing corner shop for ' + bay.key)
  } finally {
    geometrySeed.seed = seed
  }
}
