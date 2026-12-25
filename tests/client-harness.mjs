import fs from "node:fs"
import ts from "typescript"

/**
 * Runs one client module as the browser would, module state included.
 * `modules` answers its imports, `globals` its window, document, fetch and so
 * on. An import nobody answered throws, so nothing real is loaded by accident.
 */
export function loadClientModule(path, { modules = {}, globals = {} } = {}) {
  const { outputText } = ts.transpileModule(fs.readFileSync(path, "utf8"), {
    fileName: path,
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  })
  const answers = { react, "react/jsx-runtime": jsxRuntime, ...modules }
  const requireStub = (name) => {
    if (!(name in answers))
      throw new Error(`${path} imports ${name}: not stubbed`)
    return answers[name]
  }
  const exports = {}
  new Function("require", "exports", ...Object.keys(globals), outputText)(
    requireStub,
    exports,
    ...Object.values(globals)
  )
  return exports
}

/** A module whose every export is a component or function that does nothing. */
export const inert = new Proxy(
  {},
  {
    get: (_target, name) => (name === "__esModule" ? true : () => null),
    has: () => true,
  }
)

const element = (type, props, key) => ({ type, props, key })
const jsxRuntime = { jsx: element, jsxs: element, Fragment: "fragment" }

/* Just enough of React's hooks to run one component at a time. */
let current = null
const slot = (create) => {
  const at = current.at++
  if (!(at in current.slots)) current.slots[at] = create()
  return current.slots[at]
}
const sameDeps = (a, b) =>
  Boolean(a && b) &&
  a.length === b.length &&
  a.every((dep, i) => Object.is(dep, b[i]))

export const react = {
  useState(initial) {
    const owner = current
    const cell = slot(() => ({
      value: typeof initial === "function" ? initial() : initial,
    }))
    cell.set ??= (next) => {
      const value = typeof next === "function" ? next(cell.value) : next
      if (Object.is(value, cell.value)) return
      cell.value = value
      owner.render()
    }
    return [cell.value, cell.set]
  },
  useRef: (initial) => slot(() => ({ current: initial })),
  useId: () => slot(() => `id-${current.at}`),
  useMemo(create, deps) {
    const cell = slot(() => ({}))
    if (!sameDeps(cell.deps, deps))
      Object.assign(cell, { deps, value: create() })
    return cell.value
  },
  useCallback: (callback, deps) => react.useMemo(() => callback, deps),
  useEffect(run, deps) {
    const cell = slot(() => ({}))
    if (cell.ran && sameDeps(cell.deps, deps)) return
    Object.assign(cell, { deps, run, due: true })
  },
}

export function mount(Component, props = {}) {
  const view = {
    slots: [],
    tree: null,
    render() {
      const outer = current
      current = view
      view.at = 0
      view.tree = Component(props)
      current = outer
      for (const cell of view.slots) {
        if (!cell.due) continue
        cell.due = false
        cell.cleanup?.()
        cell.ran = true
        cell.cleanup = cell.run()
      }
    },
    unmount() {
      for (const cell of view.slots) cell.cleanup?.()
    },
  }
  view.render()
  return view
}

/** Every element in a rendered tree, props that hold elements included. */
export function elements(node, found = []) {
  if (Array.isArray(node)) node.forEach((child) => elements(child, found))
  else if (node && typeof node === "object" && "props" in node) {
    found.push(node)
    Object.values(node.props ?? {}).forEach((value) => elements(value, found))
  }
  return found
}

/** Lets promises that are already settled run their callbacks. */
export async function settle() {
  for (let i = 0; i < 50; i += 1) await Promise.resolve()
}
