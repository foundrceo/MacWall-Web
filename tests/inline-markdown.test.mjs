import "./alias-hooks.mjs"

import assert from "node:assert/strict"
import fs from "node:fs"
import test from "node:test"
import ts from "typescript"

const { screenSaverMacPage } = await import("../lib/seo/landing-pages.ts")

/**
 * The renderers are .tsx, so they are compiled here with a tiny JSX factory
 * that prints plain HTML.
 */
function load(file, name) {
  const source = fs
    .readFileSync(file, "utf8")
    .replace(/^import[\s\S]*?from ".*"\n/gm, "")
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.React,
      jsxFactory: "h",
      jsxFragmentFactory: "Fragment",
    },
  })
  const flat = (children) =>
    children
      .flat(Infinity)
      .filter((c) => c != null && c !== false)
      .join("")
  const h = (tag, props, ...children) => {
    const inside = flat(children)
    if (typeof tag === "function") return tag({ ...props, children: inside })
    return `<${tag}${props?.href ? ` href="${props.href}"` : ""}>${inside}</${tag}>`
  }
  const Link = ({ href, children }) => `<a href="${href}">${children}</a>`
  const Fragment = ({ children }) => children
  const exports = {}
  new Function("exports", "h", "Link", "Fragment", "cn", outputText)(
    exports,
    h,
    Link,
    Fragment,
    () => ""
  )
  const render = exports[name]
  return name.startsWith("render")
    ? (text) => flat([render(text)])
    : (text) => flat([render({ text })])
}

const RENDERERS = [
  ["components/articles/inline.tsx", "renderInline"],
  ["components/landings/inline.tsx", "renderInline"],
  ["components/company/content-blocks.tsx", "renderInline"],
  ["components/commerce/inline-text.tsx", "InlineText"],
  ["components/gallery/inline-markdown.tsx", "renderInlineMarkdown"],
]

test("a link inside bold text is a link, never raw Markdown", () => {
  for (const [file, name] of RENDERERS) {
    const render = load(file, name)
    assert.equal(
      render(
        "**Open [collections](/wallpapers/collections), pick one.** Done."
      ),
      '<strong>Open <a href="/wallpapers/collections">collections</a>, pick one.</strong> Done.',
      file
    )
  }
})

test("the screen saver page names every playback mode", () => {
  const { sections } = screenSaverMacPage
  const heading = sections.findIndex(
    (block) => block.type === "h2" && /playback mode/i.test(block.text)
  )
  const list = sections.slice(heading).find((block) => block.type === "ul")
  const modes = list.items.filter((item) => /^\*\*[^*]+\*\*:\s/.test(item))
  assert.equal(modes.length, 2)
})
