import { readFileSync } from "node:fs"
import ts from "typescript"

/**
 * Runs one client component without a browser: its hooks are real enough to
 * keep state, compare dependencies and run effects, and it returns the element
 * tree. Child components are not rendered. Imports not listed in `modules`
 * become empty stand-ins; `host(type)` gives the object behind a `ref`.
 */
export function mountClient(
  path,
  name,
  { props = {}, modules = {}, globals = {}, host = () => null } = {}
) {
  const slots = []
  let index = 0
  let dirty = false
  let pending = []
  let tree = null

  const slot = (create) => {
    if (index === slots.length) slots.push(create())
    return slots[index++]
  }
  const changed = (before, after) =>
    !before || !after || after.some((value, i) => !Object.is(value, before[i]))
  const memo = (create, deps) => {
    const kept = slot(() => ({}))
    if (changed(kept.deps, deps)) Object.assign(kept, { value: create(), deps })
    return kept.value
  }
  const effect = (order) => (run, deps) => {
    const kept = slot(() => ({}))
    if (changed(kept.deps, deps)) pending.push({ order, kept, run })
    kept.deps = deps
  }
  const react = {
    Suspense: "Suspense",
    useState(initial) {
      const kept = slot(() => {
        const own = { value: typeof initial === "function" ? initial() : initial }
        own.set = (next) => {
          const value = typeof next === "function" ? next(own.value) : next
          if (Object.is(value, own.value)) return
          own.value = value
          dirty = true
        }
        return own
      })
      return [kept.value, kept.set]
    },
    useRef: (initial) => slot(() => ({ current: initial })),
    useMemo: memo,
    useCallback: (fn, deps) => memo(() => fn, deps),
    useLayoutEffect: effect(0),
    useEffect: effect(1),
    useTransition: () => [false, (run) => run()],
  }
  const element = (type, elementProps) => ({ type, props: elementProps ?? {} })
  const known = {
    react,
    "react/jsx-runtime": { jsx: element, jsxs: element, Fragment: "Fragment" },
    "@/lib/utils": { cn: (...names) => names.filter(Boolean).join(" ") },
    ...modules,
  }
  const standIns = new Proxy(
    {},
    { get: (_, key) => (key === "__esModule" ? true : () => "") }
  )
  const js = ts.transpileModule(readFileSync(path, "utf8"), {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText
  const exported = {}
  // A component the file keeps to itself can be mounted too.
  const code = `${js}\nexports.${name} ??= ${name}`
  new Function("exports", "require", ...Object.keys(globals), code)(
    exported,
    (id) => known[id] ?? standIns,
    ...Object.values(globals)
  )

  /** Renders until no effect changes the state any more. */
  function settle() {
    for (let pass = 0; pass < 50; pass += 1) {
      dirty = false
      index = 0
      tree = exported[name](props)
      for (const { type, props: own } of collect((node) => node.props?.ref, tree)) {
        own.ref.current ??= host(type)
      }
      const run = pending.sort((a, b) => a.order - b.order)
      pending = []
      for (const { kept } of run) kept.cleanup?.()
      for (const { kept, run: start } of run) kept.cleanup = start()
      if (!dirty) return
    }
    throw new Error(`${name} never settles`)
  }
  function collect(match, node, found = []) {
    if (Array.isArray(node)) node.forEach((child) => collect(match, child, found))
    else if (node && typeof node === "object") {
      if (match(node)) found.push(node)
      collect(match, node.props?.children, found)
    }
    return found
  }
  const findAll = (match) => collect(match, tree)

  settle()
  return {
    settle,
    findAll,
    find: (match) => findAll(match)[0],
    /** Lets pending promises finish, then renders again. */
    async flush() {
      await new Promise((resolve) => setImmediate(resolve))
      settle()
    },
  }
}

/** The words inside an element. */
export function textOf(node) {
  if (Array.isArray(node)) return node.map(textOf).join("")
  if (node && typeof node === "object") return textOf(node.props?.children)
  return typeof node === "string" || typeof node === "number" ? String(node) : ""
}
