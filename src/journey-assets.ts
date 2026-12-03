import { coast as coastModule, explorer, fjord as fjordModule, geography, horizon as horizonModule, vokri as vokriModule } from './chapter-modules'

export const narrowScene = '(max-width: 640px)'
export const narrowProject = '(max-width: 680px)'
export const portrait = '(orientation: portrait)'
export const narrowPortrait = narrowScene + ' and ' + portrait
export const vokriPortrait = narrowProject + ' and ' + portrait
export const vokriScreenSizes = narrowProject + ' 174px, 210px'

const base = import.meta.env.BASE_URL

type Asset = {
  path: string
  media?: string
  alternative?: string
  srcset?: string
  sizes?: string
}

const images = (directory: string, names: string[], media?: string, suffix = '-small'): Asset[] =>
  names.map(name => ({ path: directory + name + '.webp', media,
    alternative: media ? directory + name + suffix + '.webp' : undefined }))

const lake = images('scene/', ['lake-atmosphere', 'lake-ridge', 'lake-east-island', 'lake-west-island'], narrowScene)
const forest = images('scene/', ['wooded-bank', 'pine-east', 'pine-west', 'granite', 'pine-near'], narrowScene)
const fells = images('scene/', ['fells-sky', 'fells-summits', 'fells-slope', 'fells-rock', 'fells-pointing-hand'], narrowScene)
const atlasTextures: Asset[] = ['world.webp', 'europe.webp', 'iberian-coverage.png', 'nordic-coverage.png']
  .map(path => ({ path: 'geography/' + path }))
const atlasPosters = images('geography/static/', ['world', 'lisboa', 'northward', 'finland'], portrait, '-mobile')
const madeira = images('geography/funchal/', ['sky', 'hills', 'villas', 'garden'], narrowPortrait, '-mobile')
const finland = images('geography/haminalahti/', ['distance', 'right-tree', 'woodland', 'terrace', 'pine'], narrowPortrait, '-mobile')
const fjord = images('fjord/', ['distance', 'shore', 'rocks'], narrowProject)
const vokri: Asset[] = ['woodland', 'clearing', 'birch'].flatMap(name => [
  { path: 'vokri/' + name + '-portrait.webp', media: vokriPortrait },
  { path: 'vokri/' + name + '-small.webp', media: narrowProject + ' and (orientation: landscape)' },
  { path: 'vokri/' + name + '.webp', media: 'not all and ' + narrowProject },
])
const coast = images('coast/', ['distance', 'cliff', 'shore'], narrowProject)
const horizon = images('horizon/', ['rondane', 'western-trees', 'eastern-trees'], narrowProject)
const portraitSky: Asset[] = [{ path: 'horizon/upper-sky.webp', media: portrait }]
const fonts: Asset[] = ['instrument-serif-latin-400-normal', 'instrument-serif-latin-400-italic', 'dm-sans-latin-wght-normal']
  .map(path => ({ path: 'fonts/' + path + '.woff2' }))
const vokriFonts = ['500 16px VokriInter', '16px VokriNews']
const vokriFontBytes = ['inter', 'newsreader'].reduce((sum, font) =>
  sum + __JOURNEY_ASSET_SIZES__['vokri/fonts/' + font + '.woff2'], 0)
const vokriScreens: Asset[] = ['course', 'home', 'history', 'swedish', 'sentence', 'cards', 'dark'].map(name => {
  const path = 'vokri/screens/' + name
  return {
    path: path + '-small.webp',
    srcset: base + path + '-small.webp 390w, ' + base + path + '.webp 1170w',
    sizes: vokriScreenSizes,
    alternative: path + '.webp',
  }
})

// Include the outgoing artwork needed for a direct arrival and reverse travel.
const scenery = [
  [...lake, ...forest],
  [...lake, ...forest, ...images('scene/', ['edelfelt-shore'])],
  [...fells, ...forest],
  [...fells, ...atlasTextures, atlasPosters[0]],
  [...madeira, ...atlasTextures, atlasPosters[1]],
  [...atlasTextures, atlasPosters[2]],
  [...finland, ...atlasTextures, atlasPosters[3]],
  [...finland, ...fjord],
  [...fjord, ...vokri],
  [...vokri, ...coast],
  [...coast, ...horizon, ...portraitSky],
]
const projects = [
  { chapter: 7, images: images('fjord/', ['nordic-regions', 'swiss-relief']), load: fjordModule.load },
  { chapter: 8, images: [...vokriScreens], load: vokriModule.load },
  { chapter: 9, images: images('coast/screens/', ['details-small', 'explore-small', 'list-small']), load: coastModule.load },
  { chapter: 10, images: [], load: horizonModule.load },
]

function selected(asset: Asset) {
  if (asset.srcset) {
    const display = matchMedia(narrowProject).matches ? 174 : 210
    return display * devicePixelRatio > 390 ? asset.alternative! : asset.path
  }
  if (!asset.media) return asset.path
  if (!matchMedia(asset.media).matches) return asset.alternative ? asset.path : undefined
  return asset.alternative ?? asset.path
}

// A responsive preload uses the same source-selection and request mode as the
// consuming image or @font-face, without mounting an offscreen decoded image.
const preloads = new Map<string, Promise<void>>()
function preload(asset: Asset, path: string, high: boolean) {
  const existing = preloads.get(path)
  if (existing) return existing
  const pending = new Promise<void>((resolve, reject) => {
    const link = document.createElement('link')
    link.rel = 'preload'
    link.as = 'image'
    if (high) link.setAttribute('fetchpriority', 'high')
    if (asset.srcset) {
      link.imageSrcset = asset.srcset
      link.imageSizes = asset.sizes!
    } else link.href = base + path
    const finish = (ok: boolean) => {
      link.onload = link.onerror = null
      link.remove()
      if (ok) resolve()
      else reject(new Error('Could not prepare ' + path))
    }
    link.onload = () => finish(true)
    link.onerror = () => finish(false)
    document.head.append(link)
  }).catch(error => {
    preloads.delete(path)
    throw error
  })
  preloads.set(path, pending)
  return pending
}

// A responsive change can select a different file without touching the
// animation timeline. Warm only variants that actually changed.
export function watchResponsiveAssets() {
  const queries = [narrowScene, narrowProject, portrait].map(media => matchMedia(media))
  const assets = [...new Set([...scenery.flat(), ...vokriScreens])].filter(asset => asset.media || asset.srcset)
  let previous = assets.map(selected)
  const update = () => {
    const next = assets.map(selected)
    const changed = next.flatMap((path, i) => path && path !== previous[i] ? [{ path, asset: assets[i] }] : [])
    previous = next
    let index = 0
    for (let lane = 0; lane < Math.min(5, changed.length); lane++) {
      void (async () => {
        while (index < changed.length) {
          const { asset, path } = changed[index++]
          await preload(asset, path, false).catch(() => undefined)
        }
      })()
    }
  }
  for (const query of queries) query.addEventListener('change', update)
  window.addEventListener('resize', update)
  return () => {
    for (const query of queries) query.removeEventListener('change', update)
    window.removeEventListener('resize', update)
  }
}

type Task = {
  bytes: number
  priority: number
  run: () => Promise<unknown>
  state: 'pending' | 'ready' | 'failed'
}

export function prepareJourney(destination: number, onProgress: (percent: number) => void) {
  const tasks = new Map<string, Task>()
  const required = scenery.map(() => new Set<Task>())
  const primary = new Set<Task>()
  const add = (name: string, bytes: number, priority: number, run: Task['run']) => {
    const prior = tasks.get(name)
    if (prior) {
      prior.priority = Math.min(prior.priority, priority)
      return prior
    }
    const task: Task = { bytes, priority, run, state: 'pending' }
    tasks.set(name, task)
    return task
  }
  const assetTask = (asset: Asset, priority: number) => {
    const path = selected(asset)
    if (path) return add(path, __JOURNEY_ASSET_SIZES__[path] ?? 32000, priority, () => preload(asset, path, priority < 2))
  }
  primary.add(add('portfolio-fonts', fonts.reduce((sum, font) => sum + __JOURNEY_ASSET_SIZES__[font.path], 0), 0,
    () => Promise.all(['16px DM', '16px Passage', 'italic 16px Passage'].map(font => document.fonts.load(font)))))
  const priorityFor = (chapter: number) => chapter === destination ? 1 : chapter < 3 ? 2 : 3
  scenery.forEach((assets, chapter) => {
    for (const asset of assets) {
      const task = assetTask(asset, priorityFor(chapter))
      if (task) required[chapter].add(task)
    }
  })
  const atlasModule = add('geography', 64000, destination >= 3 ? 1 : 3, geography.load)
  for (const group of required.slice(3)) group.add(atlasModule)
  for (const project of projects) {
    required[project.chapter].add(add('project' + project.chapter, 15000,
      destination === project.chapter ? 1 : 4, project.load))
    for (const asset of project.images) {
      const task = assetTask(asset, destination === project.chapter ? 2 : 5)
      if (destination === project.chapter && task) primary.add(task)
    }
  }
  add('vokri-fonts', vokriFontBytes, destination === 8 ? 2 : 5,
    () => vokriModule.load().then(() => Promise.all(vokriFonts.map(font => document.fonts.load(font)))))
  add('data-explorer', 120000, 5, explorer.load)
  const queue = [...tasks.values()].sort((a, b) => a.priority - b.priority)
  const total = queue.reduce((sum, task) => sum + task.bytes, 0)
  let done = 0
  let failures = 0
  let index = 0
  const workers = Array.from({ length: 5 }, async () => {
    while (index < queue.length) {
      const task = queue[index++]
      try {
        await task.run()
        task.state = 'ready'
      } catch {
        task.state = 'failed'
        failures++
      }
      done += task.bytes
      onProgress(Math.min(failures ? 99 : 100, Math.floor(done / total * 100)))
    }
  })
  const status = (chapter: number) => {
    const set = required[chapter]
    if ([...set].some(task => task.state === 'failed')) return 'failed'
    return [...set].every(task => task.state === 'ready') ? 'ready' : 'pending'
  }
  return {
    status,
    destinationReady: () => status(destination) !== 'pending' && [...primary].every(task => task.state !== 'pending'),
    complete: Promise.all(workers),
  }
}
