import * as React from 'react'

/** Keeps hook state between renders, so events can be tested without a browser. Child components are not rendered. */
export function mount(component, props) {
  const internals = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE
  const slots = []
  let index = 0
  let effects = []
  const effectSlots = new Set()
  const slot = create => {
    const at = index++
    if (!(at in slots)) slots[at] = create()
    return at
  }
  const dispatcher = {
    useState(initial) {
      const at = slot(() => typeof initial === 'function' ? initial() : initial)
      return [slots[at], next => { slots[at] = typeof next === 'function' ? next(slots[at]) : next }]
    },
    useRef: initial => slots[slot(() => ({ current: initial }))],
    useEffect(run, deps) {
      const at = slot(() => ({}))
      const previous = slots[at]
      if (previous.deps?.every((value, i) => Object.is(value, deps[i]))) return
      slots[at] = { deps, run }
      effectSlots.add(at)
      effects.push(() => { previous.cleanup?.(); slots[at].cleanup = run() })
    },
  }
  return {
    replayEffects() {
      for (const at of effectSlots) {
        slots[at].cleanup?.()
        slots[at].cleanup = slots[at].run()
      }
    },
    render() {
      const outer = internals.H
      internals.H = dispatcher
      index = 0
      effects = []
      let tree
      try { tree = component(props) } finally { internals.H = outer }
      effects.forEach(run => run())
      return tree
    },
  }
}

/** Returns the first element in a rendered tree that matches. */
export function find(node, match) {
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = find(child, match)
      if (found) return found
    }
    return undefined
  }
  if (!node?.props) return undefined
  return match(node) ? node : find(node.props.children, match)
}
/** Lets mocked requests finish. */
export const settle = () => new Promise(resolve => setTimeout(resolve, 20))
