import { createElement, use, type ComponentType } from 'react'

// Read a prepared module synchronously on first render. The lazy path also
// handles direct links and early input while preparation is still running.
function prepareChapter<Props extends object>(importModule: () => Promise<{ default: ComponentType<Props> }>) {
  let component: ComponentType<Props> | undefined
  let pending: ReturnType<typeof importModule> | undefined
  const load = () => pending ??= importModule().then(module => {
    component = module.default
    return module
  })
  function Scene(props: Props) {
    const Prepared = component ?? use(load()).default
    return createElement(Prepared, props)
  }
  return { load, get ready() { return component }, Component: Scene }
}

export const geography = prepareChapter(() => import('./PersonalGeography'))
export const fjord = prepareChapter(() => import('./project/Fjord'))
export const vokri = prepareChapter(() => import('./vokri/Vokri'))
export const coast = prepareChapter(() => import('./coast/Coast'))
export const horizon = prepareChapter(() => import('./horizon/Horizon'))
export const explorer = prepareChapter(() => import('./project/Explorer'))
