import assert from "node:assert/strict"
import fs from "node:fs"
import { registerHooks } from "node:module"
import path from "node:path"
import test from "node:test"
import { fileURLToPath, pathToFileURL } from "node:url"
import ts from "typescript"

const ROOT = fileURLToPath(new URL("../", import.meta.url))

function sourceFile(base) {
  return [base, `${base}.ts`, `${base}.tsx`, path.join(base, "index.ts")].find(
    (file) => fs.existsSync(file) && fs.statSync(file).isFile()
  )
}

function resolveSource(specifier, fromFile) {
  if (specifier.startsWith("@/")) return sourceFile(ROOT + specifier.slice(2))
  if (specifier.startsWith("."))
    return sourceFile(path.resolve(path.dirname(fromFile), specifier))
  return undefined
}

// Run the site's .tsx components as they are, so the tests can render them.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "server-only")
      return { url: "data:text/javascript,", shortCircuit: true }
    const inSource =
      context.parentURL?.startsWith(pathToFileURL(ROOT).href) &&
      !context.parentURL.includes("/node_modules/")
    if (inSource) {
      const file = resolveSource(specifier, fileURLToPath(context.parentURL))
      if (file) return nextResolve(pathToFileURL(file).href, context)
      if (/^next\/[\w-]+$/.test(specifier))
        return nextResolve(`${specifier}.js`, context)
    }
    return nextResolve(specifier, context)
  },
  load(url, context, nextLoad) {
    if (url.endsWith(".json"))
      return nextLoad(url, { ...context, importAttributes: { type: "json" } })
    if (!url.endsWith(".tsx")) return nextLoad(url, context)
    const { outputText } = ts.transpileModule(
      fs.readFileSync(fileURLToPath(url), "utf8"),
      {
        compilerOptions: {
          target: ts.ScriptTarget.ES2022,
          module: ts.ModuleKind.ESNext,
          jsx: ts.JsxEmit.ReactJSX,
        },
      }
    )
    return { format: "module", source: outputText, shortCircuit: true }
  },
})

const { createElement } = await import("react")
const { renderToStaticMarkup } = await import("react-dom/server")

/** Every element in a server component's output, without rendering it. */
function* elements(node) {
  if (Array.isArray(node)) for (const child of node) yield* elements(child)
  else if (node && typeof node === "object" && node.props) {
    yield node
    for (const value of Object.values(node.props)) yield* elements(value)
  }
}

/** Modules a file loads with it: `import type` and `import()` don't count. */
function eagerImports(file) {
  const parsed = ts.createSourceFile(
    file,
    fs.readFileSync(file, "utf8"),
    ts.ScriptTarget.Latest,
    true
  )
  const found = []
  for (const node of parsed.statements) {
    const reexport = ts.isExportDeclaration(node) && node.moduleSpecifier
    if (!ts.isImportDeclaration(node) && !reexport) continue
    if (node.isTypeOnly || node.importClause?.isTypeOnly) continue
    const named = node.importClause?.namedBindings
    found.push({
      from: node.moduleSpecifier.text,
      names:
        named && ts.isNamedImports(named)
          ? named.elements.map((one) => (one.propertyName ?? one.name).text)
          : [],
    })
  }
  return found
}

function eagerGraph(entry) {
  const files = new Set()
  const visit = (file) => {
    if (files.has(file)) return
    files.add(file)
    for (const { from } of eagerImports(file)) {
      const next = resolveSource(from, file)
      if (next && /\.tsx?$/.test(next)) visit(next)
    }
  }
  visit(path.join(ROOT, entry))
  return [...files]
}

const PAGES = [
  "app/(product)/layout.tsx",
  "app/(product)/page.tsx",
  "app/(product)/faq/page.tsx",
  "app/(product)/pricing/page.tsx",
  "app/(product)/wallpapers/page.tsx",
  "app/(product)/wallpaper/[category]/[slug]/page.tsx",
]

test("no page loads the full animation libraries up front", () => {
  for (const page of PAGES) {
    for (const file of eagerGraph(page)) {
      const where = `${path.relative(ROOT, file)}, loaded by ${page}`
      for (const { from, names } of eagerImports(file)) {
        assert.notEqual(from, "gsap", where)
        assert.notEqual(from, "motion/react", where)
        if (from === "motion") assert.deepEqual(names, ["inView"], where)
      }
    }
  }
})

test("no page loads the install guide or next/image for it", () => {
  const files = eagerGraph("app/(product)/layout.tsx")
  assert.deepEqual(
    files.filter((file) => file.endsWith("install-guide.client.tsx")),
    []
  )
  const loader = path.join(
    ROOT,
    "components/site/install-guide-mount.client.tsx"
  )
  assert.ok(files.includes(loader))
  assert.match(
    fs.readFileSync(loader, "utf8"),
    /import\("\.\/install-guide\.client"\)/
  )
})

test("every FAQ answer is in the HTML, closed ones inert", async () => {
  const { FaqList } = await import("../components/product/faq.client.tsx")
  const html = renderToStaticMarkup(
    createElement(FaqList, {
      items: [
        { q: "One?", a: "First answer" },
        { q: "Two?", a: "Second answer" },
      ],
      defaultOpen: 1,
    })
  )
  const [first, second] = html.match(/<div id="[^"]+" role="region"[^>]*>/g)
  assert.match(html, /First answer[\s\S]*Second answer/)
  assert.match(first, / inert=""/)
  assert.match(first, /grid-rows-\[0fr\] opacity-0/)
  assert.doesNotMatch(second, / inert=/)
  assert.match(second, /grid-rows-\[1fr\] opacity-100/)
  assert.match(first, /motion-reduce:transition-none/)
})

test("the footer sends its directory as data and still renders every link", async () => {
  const { SiteFooter } = await import("../components/site/site-footer.tsx")
  const { SiteFooterSection } =
    await import("../components/site/site-footer-section.client.tsx")
  const sections = [...elements(SiteFooter({}))].filter(
    (element) => element.type === SiteFooterSection
  )
  assert.ok(sections.length >= 8)
  for (const { props } of sections) {
    assert.deepEqual(Object.keys(props).sort(), ["links", "title"])
    const html = renderToStaticMarkup(createElement(SiteFooterSection, props))
    for (const link of props.links)
      assert.ok(html.includes(`href="${link.href}"`), link.href)
  }
})

test("the not-found fallback carries no wallpapers", async () => {
  const { default: NotFound } =
    await import("../app/(product)/wallpaper/[category]/[slug]/not-found.tsx")
  const { NotFoundPicks } =
    await import("../components/detail/not-found-picks.client.tsx")
  const picks = [...elements(NotFound())].find(
    (element) => element.type === NotFoundPicks
  )
  assert.deepEqual(picks?.props, {})
})

test("the blog index sends a description only where a tile needs it", async () => {
  const { default: BlogPage } = await import("../app/(product)/blog/page.tsx")
  const library = [...elements(BlogPage())].find(
    (element) => element.props.posts
  )
  assert.ok(library.props.posts.length > 50)
  for (const post of library.props.posts)
    assert.equal(Boolean(post.excerpt) && Boolean(post.description), false)
  assert.ok(
    library.props.posts.every((post) => post.excerpt || post.description)
  )
})

test("struck-through prices keep readable contrast", () => {
  for (const file of [
    "components/product/price.client.tsx",
    "app/(product)/pricing/_components/plans.client.tsx",
  ]) {
    const struck = fs.readFileSync(ROOT + file, "utf8").match(/<s\s[^>]*>/g)
    assert.ok(struck.length > 0)
    for (const tag of struck) assert.doesNotMatch(tag, /text-ink-faint/, file)
  }
})
