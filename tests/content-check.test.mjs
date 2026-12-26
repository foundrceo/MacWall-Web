import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import test from "node:test"
import { fileURLToPath } from "node:url"

import {
  calendarDay,
  checkContent,
  comparisonSourceProblems,
  copiedText,
  ctaProblems,
  dateProblems,
  fillerProblems,
  freeClaimProblems,
  imageProblems,
  linkProblems,
  openingProblems,
  phraseKey,
  priceProblems,
  repeatedIdentity,
  sourceDateProblems,
  substanceProblems,
  testedProblems,
} from "../scripts/lib-content-check.mjs"

const today = "2026-12-26"
const apps = [
  { name: "Plash", keys: ["sindresorhus.com/plash", "id1494023538"] },
  { name: "Wallpaper Engine", keys: ["/app/431960"] },
]
const prices = { allowed: ["$12.99"], other: ["$24.99"] }
const site = {
  hasFile: (path) => path === "/blog/ok.jpg",
  status: (path) =>
    path.startsWith("/wallpaper/")
      ? "unknown"
      : ({ "/download": "ok", "/blog/b": "ok", "/old": "redirect" }[path] ??
        "missing"),
  ids: (path) => (path === "/blog/b" ? new Set(["steps"]) : null),
}

/** 40 different instructions of about 13 words, numbered from `from`. */
const steps = (from) =>
  Array.from(
    { length: 40 },
    (_, i) =>
      `Open panel ${from + i} and choose option q${from + i} before you press key${from + i} on row${from + i} again.`
  )

function article(extra = {}) {
  return {
    path: "/blog/a",
    kind: "article",
    title: "Set a Video Wallpaper on Mac",
    headline: "Set a Video Wallpaper on Mac",
    description: "How to set a video as the wallpaper on a Mac.",
    keywords: ["video wallpaper mac"],
    templateCta: true,
    images: [{ src: "/blog/ok.jpg", alt: "A desktop with a rainy street" }],
    publishedAt: "2026-12-01",
    updatedAt: "2026-12-20",
    sections: [
      {
        type: "p",
        text: "**To set a video wallpaper on a Mac, [install MacWall](/download), open a wallpaper and click Set Wallpaper.** It plays behind your windows.",
      },
      { type: "h2", text: "Steps", id: "steps" },
      { type: "ol", items: steps(0) },
      { type: "h2", text: "Sources" },
      {
        type: "ul",
        items: [
          "[Wallpaper settings](https://support.apple.com/x), Apple Support, accessed 6 November 2026",
        ],
      },
    ],
    faq: [{ question: "Which macOS?", answer: "macOS 15 or later." }],
    ...extra,
  }
}

const withText = (text, extra) => {
  const page = article(extra)
  return {
    ...page,
    sections: [
      ...page.sections.slice(0, 3),
      { type: "p", text },
      ...page.sections.slice(3),
    ],
  }
}
const run = (pages, batch) =>
  checkContent(pages, { site, apps, prices, today, batch })
const blocks = (problems) => problems.filter((p) => p.blocking).length
const notes = (problems) => problems.filter((p) => !p.blocking).length

test("a complete article has no problems", () => {
  assert.deepEqual(run([article()]), [])
})

test("titles and main phrases must be used once, whatever their word order", () => {
  assert.equal(
    phraseKey("video wallpaper mac"),
    phraseKey("Mac video wallpapers")
  )
  assert.notEqual(phraseKey("macos wallpapers"), phraseKey("mac wallpapers"))
  const twin = article({
    path: "/blog/b",
    title: "Set a video wallpaper on Mac | MacWall",
  })
  assert.deepEqual(
    repeatedIdentity([article(), twin]).map((p) => p.rule),
    ["unique-title", "unique-query"]
  )
  const listing = {
    path: "/wallpapers/x",
    kind: "listing",
    title: "X",
    keywords: ["mac video wallpaper"],
  }
  assert.equal(blocks(repeatedIdentity([article(), listing])), 1)
  assert.equal(
    blocks(repeatedIdentity([listing, { ...listing, path: "/y" }])),
    0
  )
  const side = article({
    path: "/blog/b",
    title: "Other",
    keywords: ["loop seam", "video wallpaper for mac"],
  })
  assert.deepEqual(
    repeatedIdentity([article(), side]).map((p) => [p.rule, p.blocking]),
    [["shared-query", false]]
  )
  assert.equal(blocks(run([article({ title: "", keywords: [] })])), 2)
})

test("a copied body blocks both pages; template blocks and other text don't", () => {
  const copy = article({
    path: "/blog/b",
    title: "Another title",
    keywords: ["loops"],
  })
  assert.ok(
    copiedText([article(), copy]).some(
      (p) => p.rule === "copied-text" && p.blocking
    )
  )
  const own = article({
    path: "/blog/b",
    sections: [{ type: "ol", items: steps(500) }],
    faq: [],
  })
  assert.deepEqual(copiedText([article(), own]), [])
  const table = { type: "ol", items: steps(900) }
  const tool = (path, from) => ({
    ...article({
      path,
      faq: [],
      sections: [{ type: "ol", items: steps(from) }, table],
    }),
    kind: "tool",
    sharedFrom: 1,
  })
  assert.deepEqual(copiedText([tool("/tools/a", 0), tool("/tools/b", 500)]), [])
})

test("many pages from one template are caught by the own-text rule", () => {
  const pages = Array.from({ length: 250 }, (_, i) =>
    article({
      path: `/blog/${i}`,
      sections: [{ type: "ol", items: [...steps(0), `Only here ${i}.`] }],
    })
  )
  const problems = copiedText(pages)
  assert.equal(problems.length, 250)
  assert.ok(problems.every((p) => p.rule === "own-text" && p.blocking))
})

test("the opening paragraph gives the answer", () => {
  const opening = (text) =>
    openingProblems(article({ sections: [{ type: "p", text }] }))
  assert.equal(
    blocks(
      opening(
        "In this guide we will look at how to put a video wallpaper on your Mac desktop."
      )
    ),
    1
  )
  assert.equal(
    blocks(
      opening(
        "Do you want a video wallpaper on your Mac? Would you like it to move all day long?"
      )
    ),
    1
  )
  assert.equal(blocks(opening("Use MacWall.")), 1)
  assert.equal(
    blocks(
      openingProblems(article({ sections: [{ type: "h2", text: "Steps" }] }))
    ),
    1
  )
  assert.equal(blocks(openingProblems(article({ sections: [] }))), 1)
  const offTopic = opening(
    "Open the settings of the app, choose the second row and press the round button twice."
  )
  assert.deepEqual([blocks(offTopic), notes(offTopic)], [0, 1])
})

test("long text without anything concrete is still too thin", () => {
  const vague =
    "Your desktop deserves something beautiful that makes every single day feel fresh and calm and new."
  const page = article({
    sections: [{ type: "p", text: Array(40).fill(vague).join(" ") }],
    faq: [],
  })
  const problems = substanceProblems(page)
  assert.equal(blocks(problems), 1)
  assert.match(problems[0].text, /concrete statements/)
  assert.equal(blocks(substanceProblems(article({ sections: [], faq: [] }))), 2)
})

test("internal links must lead to a page and a section", () => {
  const link = (href) => linkProblems(withText(`See [this](${href}).`), site)
  assert.deepEqual(link("/download"), [])
  assert.deepEqual(link("/blog/b#steps"), [])
  assert.deepEqual(link("#steps"), [])
  assert.deepEqual(link("https://example.com/x"), [])
  for (const broken of [
    "/nowhere",
    "https://macwall.app/nowhere",
    "/blog/b#gone",
    "#gone",
    "download",
  ])
    assert.equal(blocks(link(broken)), 1, broken)
  for (const unsure of ["/old", "/wallpaper/nature/rain-1"]) {
    assert.equal(blocks(link(unsure)), 0, unsure)
    assert.equal(notes(link(unsure)), 1, unsure)
  }
})

test("claims about another app need its own page as a source", () => {
  const claim = "Plash is free and needs macOS 26.4."
  const about = {
    comparison: true,
    title: "Plash vs MacWall",
    headline: "Plash vs MacWall",
  }
  assert.equal(
    blocks(comparisonSourceProblems(withText(claim, about), apps)),
    1
  )
  assert.deepEqual(
    comparisonSourceProblems(
      withText(`${claim} [Plash](https://sindresorhus.com/plash)`, about),
      apps
    ),
    []
  )
  assert.equal(blocks(comparisonSourceProblems(withText(claim), apps)), 0)
  assert.equal(notes(comparisonSourceProblems(withText(claim), apps)), 1)
  const bare = withText(claim)
  bare.sections = bare.sections.slice(0, 4)
  assert.equal(blocks(comparisonSourceProblems(bare, apps)), 1)
  assert.deepEqual(
    comparisonSourceProblems(
      withText("See [Plash vs MacWall](/alternatives/plash)."),
      apps
    ),
    []
  )
})

test("each outside source says which day it was read", () => {
  const source = (item) =>
    sourceDateProblems(
      article({
        sections: [
          { type: "h2", text: "Sources" },
          { type: "ul", items: [item] },
        ],
      }),
      today
    )
  assert.deepEqual(source("[A](https://a.com), accessed 1 December 2026"), [])
  assert.equal(blocks(source("[A](https://a.com)")), 1)
  assert.equal(
    blocks(source("[A](https://a.com), accessed 31 February 2026")),
    1
  )
  assert.equal(blocks(source("[A](https://a.com), accessed 1 January 2027")), 1)
  assert.equal(notes(source("[A](https://a.com), accessed 1 January 2026")), 1)
  assert.equal(blocks(source("[Our docs](https://macwall.app/docs)")), 0)
})

test("only MacWall's regular price is quoted", () => {
  const price = (text) => priceProblems(withText(text), apps, prices)
  assert.deepEqual(price("MacWall Pro is $12.99 once."), [])
  assert.deepEqual(price("Wallpaper Engine is $4.99 on Steam."), [])
  for (const wrong of [
    "MacWall is $9.09 today.",
    "MacWall is ₹499 in India.",
    "MacWall costs 11,99 €.",
    "Get MacWall with HOLIDAY30.",
    "MacWall is 30% off this week.",
  ])
    assert.ok(blocks(price(wrong)) >= 1, wrong)
  assert.deepEqual(
    [
      blocks(price("MacWall is $24.99 for more Macs.")),
      notes(price("MacWall is $24.99 for more Macs.")),
    ],
    [0, 1]
  )
  assert.equal(notes(price("It costs $7.99.")), 1)
  const table = article()
  table.sections.splice(3, 0, {
    type: "table",
    columns: ["", "Plash", "MacWall"],
    rows: [["Price", "$3.99", "$9.09"]],
  })
  assert.deepEqual(
    priceProblems(table, apps, prices).map((p) => p.blocking),
    [true]
  )
})

test("no paid part of MacWall is called free", () => {
  const free = (text) => freeClaimProblems(withText(text), apps)
  for (const wrong of [
    "The Notch Hub is free.",
    "Synced lyrics stay free after the trial ends.",
    "After the trial, lyrics are free.",
    "You also get free synced lyrics.",
    "MacWall's free version has fewer wallpapers.",
    "Plash is paid; MacWall is completely free.",
    "Bend works at no cost.",
    "MacWall is a free app for Mac.",
    "MacWall is one of the best free apps.",
    "MacWall has a free plan.",
    "MacWall, a free app for the Mac, plays video.",
    "Download the free MacWall app.",
    "MacWall has 1,400+ free live wallpapers.",
    "MacWall gives you free 4K wallpapers for your Mac.",
    "Free live wallpapers in MacWall.",
    "Browse our free live wallpapers.",
    "Download free live wallpapers for your Mac.",
    "Every one of our live wallpapers is free.",
    "Plash is paid; MacWall has free animated wallpapers.",
    "MacWall is a free download.",
    "Free Download: MacWall for Mac",
    "Download MacWall for free.",
    "MacWall lets you download wallpapers for free.",
  ])
    assert.equal(blocks(free(wrong)), 1, wrong)
  for (const fine of [
    "MacWall starts with a free 24-hour trial.",
    "MacWall is free to try for 24 hours, then needs Pro.",
    "The download and the 24-hour trial are free.",
    "MacWall is not free.",
    "Every MacWall update is included and updates are free.",
    "MacWall is free to download.",
    "Plash is free.",
    "Is the Notch Hub free?",
    "MacWall is not a free app.",
    "MacWall has no free plan.",
    "MacWall is a paid app with a free trial.",
    "MacWall has a free 24-hour trial version.",
    "MacWall's free tools resize a picture.",
    "Plash is a free app; MacWall is paid.",
    "MacWall has no free wallpapers.",
    "MacWall is paid; Plash comes with free live wallpapers.",
    "Plash is a free download, unlike MacWall.",
    "MacWall is a free download with a 24-hour trial, then $12.99 once.",
    "MacWall is a free download; setting wallpapers needs Pro after the trial.",
    "Download free wallpapers from Apple's website.",
    "Its store listing mentions 8 free wallpapers.",
    "Open the free wallpaper resizer and pick your Mac.",
    "We found free wallpapers on Pexels.",
    "Our list covers apps with free wallpapers.",
  ])
    assert.deepEqual(free(fine), [], fine)
  const answer = article({
    faq: [{ question: "Is MacWall free?", answer: "Yes. Enjoy it." }],
  })
  assert.equal(blocks(freeClaimProblems(answer, apps)), 1)

  // With no app named, a page that sells MacWall means MacWall. An article's
  // title may be about any app, so a person reads it.
  const titled = (page) =>
    freeClaimProblems({ ...page, title: "Free Live Wallpapers for Mac" }, apps)
  const selling = article({ kind: "commercial" })
  assert.equal(blocks(titled(selling)), 1)
  for (const page of [article(), { ...selling, comparison: true }])
    assert.deepEqual([blocks(titled(page)), notes(titled(page))], [0, 1])

  // A table cell and a paragraph belong to the app named above them.
  const under = (name) =>
    article({
      sections: [
        { type: "h2", text: `What ${name} costs` },
        { type: "p", text: "It is a free download." },
        {
          type: "table",
          columns: ["", name],
          rows: [["Price", "Free download"]],
        },
      ],
    })
  assert.equal(blocks(freeClaimProblems(under("MacWall"), apps)), 2)
  assert.deepEqual(freeClaimProblems(under("Plash"), apps), [])
})

test("filler and unrecorded tests block", () => {
  assert.equal(
    blocks(
      fillerProblems(withText("Look no further: this is a game-changer."))
    ),
    1
  )
  assert.equal(
    blocks(fillerProblems(withText("Let’s dive into the settings."))),
    1
  )
  assert.equal(blocks(testedProblems(withText("We tested it for a week."))), 1)
  assert.equal(
    blocks(testedProblems(withText("In our own test it played."))),
    1
  )
  assert.deepEqual(testedProblems(withText("Test it on your own Mac.")), [])
  const recorded = testedProblems(
    withText(
      "We measured this on a MacBook Air M4 with macOS 27.2 installed. Measured on 20 December 2026."
    )
  )
  assert.deepEqual([blocks(recorded), notes(recorded) > 0], [0, true])
  // One sentence can hold the record, full stop in "27.3" included.
  const oneSentence = testedProblems(
    withText(
      "We tried two files on a MacBook Pro M5 with macOS 27.3 on 20 December 2026."
    )
  )
  assert.deepEqual([blocks(oneSentence), notes(oneSentence)], [0, 1])
})

test("pictures need a file and alt text that says something", () => {
  const image = (src, alt) =>
    imageProblems(article({ images: [{ src, alt }] }), site)
  assert.deepEqual(image("/blog/ok.jpg", "A desktop with a rainy street"), [])
  assert.equal(blocks(image("/blog/ok.jpg", undefined)), 1)
  assert.equal(blocks(image("/blog/ok.jpg", "screenshot-01.png")), 1)
  assert.equal(
    blocks(image("/blog/gone.jpg", "A desktop with a rainy street")),
    1
  )
})

test("every page offers a next step", () => {
  const plain = article({ sections: [{ type: "p", text: "No links." }] })
  assert.equal(blocks(ctaProblems({ ...plain, templateCta: false })), 1)
  assert.deepEqual(
    [blocks(ctaProblems(plain)), notes(ctaProblems(plain))],
    [0, 1]
  )
  assert.deepEqual(ctaProblems(article({ templateCta: false })), [])
})

test("dates are real days, in order and not in the future", () => {
  assert.equal(calendarDay("2026-02-30"), null)
  assert.equal(calendarDay("2026-02-28"), "2026-02-28")
  const dates = (publishedAt, updatedAt) =>
    blocks(dateProblems(article({ publishedAt, updatedAt }), today))
  assert.equal(dates("2026-12-01", undefined), 0)
  assert.equal(dates(undefined, undefined), 1)
  assert.equal(dates("2026-13-01", undefined), 1)
  assert.equal(dates("2027-01-02", undefined), 1)
  assert.equal(dates("2026-12-10", "2026-12-01"), 1)
})

test("a batch is compared with the whole site but only its own pages are reported", () => {
  const broken = article({
    path: "/blog/old",
    title: "Old",
    keywords: ["old"],
    publishedAt: "nope",
    sections: [],
  })
  const copy = article({
    path: "/blog/new",
    title: "New",
    keywords: ["new wallpaper"],
  })
  const problems = run([broken, article(), copy], new Set(["/blog/new"]))
  assert.ok(problems.some((p) => p.rule === "copied-text"))
  assert.ok(problems.every((p) => p.paths.includes("/blog/new")))
})

test("what is missing from a partly read page is only a note", () => {
  const page = article({ partial: true, keywords: [], sections: [], faq: [] })
  assert.equal(blocks(run([page])), 0)
  assert.ok(notes(run([page])) > 0)
})

test("the command reads the real site and rejects unknown pages", () => {
  const script = fileURLToPath(
    new URL("../scripts/content-check.mjs", import.meta.url)
  )
  const go = (...args) =>
    spawnSync(process.execPath, [script, ...args], { encoding: "utf8" })
  const one = go("--only=/tools/wallpaper-resizer")
  assert.match(
    one.stdout,
    /^1 of \d+ pages: \d+ articles, \d+ commercial, \d+ tools/
  )
  assert.match(one.stdout, /of 1 pages have something to fix first\.\n$/)
  assert.equal(go("--only=/nope").status, 1)
  assert.equal(go("--since=nope").status, 1)
  assert.equal(go("--since=2026-1-5").status, 1)
  // An empty batch must not look like a pass.
  assert.equal(go("--only=").status, 1)
  assert.equal(go("--since=2999-01-01").status, 1)
})
