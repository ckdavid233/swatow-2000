import { fileURLToPath } from 'node:url'
import { GlobalFonts } from '@napi-rs/canvas'

// Only renamed OFL subsets are needed, including on a headless Linux host.
// Registration happens once per authoring process. None are fetched at runtime.
for (const family of ['Kai', 'Song', 'Hei', 'Brush', 'Roman']) {
  const path = new URL('../../../assets/lettering/' + family + '.ttf', import.meta.url)
  if (!GlobalFonts.registerFromPath(fileURLToPath(path), 'Swatow ' + family))
    throw new Error('Missing lettering subset: ' + path.pathname)
}
