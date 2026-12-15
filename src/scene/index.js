import { buildArcades } from './architecture/arcades.js'
import { buildDepartmentExterior } from './architecture/department-exterior.js'
import { buildXinguan } from './streets/xinguan.js'
import { buildSteps } from './architecture/steps.js'
import { buildPavilion } from './architecture/pavilion.js'
import { furnishStreets } from './streets/furniture.js'
import { parkBicycles } from './vehicles/bicycles.js'
import { parkMinivan } from './vehicles/microvan.js'
import { parkSaloons } from './vehicles/saloons.js'
import { parkShuttle } from './vehicles/haise.js'
import { parkTruck } from './vehicles/lorry.js'
import { parkPedicabs } from './vehicles/pedicab.js'
import { buildPostOfficeHall } from './post/hall.js'
import { furnishPostOffice } from './post/counter.js'
import { buildPostYard } from './post/yard.js'
import { dressMarket } from './food/fruit-cart.js'
import { ageStreets } from './streets/surface-details.js'
import { fitUtilities } from './streets/utilities.js'
import { furnishFlat } from './house/living-room.js'
import { furnishDepartment } from './department/index.js'
import { buildEateries } from './eateries/index.js'
import { swifts } from './streets/swifts.js'
import { blocksBehindArcades } from './architecture/backstreets.js'
import { serializeWorld } from './core/serialize.js'

// Preserve the order of deterministic geometry and its seeded variations.
buildArcades()
buildDepartmentExterior()
buildXinguan()
buildSteps()
buildPavilion()
furnishStreets()
parkBicycles()
parkMinivan()
parkSaloons()
parkShuttle()
parkTruck()
parkPedicabs()
buildPostOfficeHall()
furnishPostOffice()
buildPostYard()
dressMarket()
ageStreets()
fitUtilities()
furnishFlat()
furnishDepartment()
buildEateries()
blocksBehindArcades()
swifts()
serializeWorld()
