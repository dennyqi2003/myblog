// Display names for categories, read from src/data/category-names.txt
// (`English = 中文` per line). Categories keep their English names as their
// identity everywhere else — links, ordering, the build — and only the text a
// reader sees goes through here. An unlisted category shows its English name.
import source from './data/category-names.txt?raw'

const names = new Map()
for (const raw of source.split('\n')) {
  const line = raw.trim()
  if (!line || line.startsWith('#')) continue
  const eq = line.indexOf('=')
  if (eq < 0) continue
  const english = line.slice(0, eq).trim()
  const shown = line.slice(eq + 1).trim()
  if (english && shown) names.set(english, shown)
}

/** How a category is shown on the site. */
export function categoryName(english) {
  return names.get(english) ?? english
}
