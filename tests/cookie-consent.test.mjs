import assert from "node:assert/strict"
import test from "node:test"
import { elements, inert, loadClientModule, mount } from "./client-harness.mjs"

/** A page with cookies, each on this host or on a whole domain ([name, domain]). */
function browser({
  host = "macwall.app",
  cookies = [],
  country,
  cookieCountry = null,
  zone = "America/New_York",
} = {}) {
  const jar = cookies.map(([name, domain = ""]) => ({ name, domain }))
  const storage = new Map()
  const heard = []
  const names = () => jar.map((cookie) => cookie.name)
  const document = {
    documentElement: { dataset: country ? { country } : {} },
    get cookie() {
      return jar.map(({ name }) => `${name}=value`).join("; ")
    },
    set cookie(line) {
      const [pair, ...rest] = line.split(";").map((part) => part.trim())
      assert.ok(rest.includes("Max-Age=0"), "consent only ever deletes cookies")
      const name = pair.split("=")[0]
      const domain =
        rest
          .find((part) => part.startsWith("Domain="))
          ?.slice(7)
          .replace(/^\./, "") ?? ""
      if (domain && host !== domain && !host.endsWith(`.${domain}`)) return
      const at = jar.findIndex((c) => c.name === name && c.domain === domain)
      if (at >= 0) jar.splice(at, 1)
    },
  }
  const window = {
    location: { hostname: host, reload: () => heard.push("reload") },
    localStorage: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: (key) => storage.delete(key),
    },
    dispatchEvent: () => heard.push("change"),
  }
  const consent = loadClientModule("lib/consent/consent-client.ts", {
    modules: {
      "@/lib/geo/country-client": { getVisitorCountry: () => cookieCountry },
    },
    globals: {
      window,
      document,
      navigator: {},
      Intl: {
        DateTimeFormat: () => ({ resolvedOptions: () => ({ timeZone: zone }) }),
      },
    },
  })
  return { consent, names, heard, window }
}

const OPTIONAL = [
  ["mw_ttclid"],
  ["mw_fbc"],
  ["mw_cs_visit"],
  ["affonso_referral", "macwall.app"],
  ["_fbp", "macwall.app"],
  ["_fbc", "macwall.app"],
  ["_ttp", "macwall.app"],
  ["_twclid", "macwall.app"],
  ["_twpid", "macwall.app"],
  ["_twsid", "macwall.app"],
  ["__oppref"],
  ["__obref"],
  ["_ga", "macwall.app"],
  ["_ga_ABC123", "macwall.app"],
  ["ph_phc_abc123_posthog", "macwall.app"],
]
const ESSENTIAL = [
  ["mw_country"],
  ["mw_lead_email"],
  ["mw_visitor_id"],
  ["mw_tz"],
]

test("turning ad cookies off deletes them and leaves the rest", () => {
  for (const host of ["macwall.app", "www.macwall.app"]) {
    const f = browser({ host, cookies: [...ESSENTIAL, ...OPTIONAL] })
    f.consent.writeConsent("denied")
    assert.deepEqual(
      f.names(),
      ESSENTIAL.map(([name]) => name)
    )
    assert.deepEqual(f.heard, ["change"])
  }
})

test("accepting, or a cleared choice, deletes nothing", () => {
  for (const choice of ["granted", null]) {
    const f = browser({ cookies: OPTIONAL })
    f.consent.writeConsent(choice)
    assert.equal(f.names().length, OPTIONAL.length)
  }
})

test("the Cookie Policy's switch reloads, so loaded pixels are gone", () => {
  const f = browser({ country: "US" })
  const { CookieChoiceReset } = loadClientModule(
    "components/consent/ad-consent.tsx",
    {
      modules: {
        react: { useSyncExternalStore: (_subscribe, read) => read() },
        "next/link": { __esModule: true, default: "next-link" },
        "@/lib/consent/consent-client": f.consent,
      },
      globals: { window: f.window },
    }
  )
  const button = (view) =>
    elements(view.tree).find((el) => el.type === "button")
  button(mount(CookieChoiceReset)).props.onClick()
  assert.equal(f.consent.adPixelState(), "blocked")
  assert.deepEqual(f.heard, ["change", "reload"])
  button(mount(CookieChoiceReset)).props.onClick()
  assert.equal(f.consent.adPixelState(), "allowed")
  assert.equal(f.heard.filter((event) => event === "reload").length, 1)
})

test("a Meta pixel that is still on the page sends nothing without consent", () => {
  let state = "allowed"
  const sent = []
  const meta = loadClientModule("lib/analytics/meta-client.ts", {
    modules: {
      "@/lib/analytics/ad-pixel-privacy": { isPrivateAdPixelUrl: () => false },
      "@/lib/consent/consent-client": { adPixelState: () => state },
      "@/lib/analytics/meta-shared": inert,
    },
    globals: {
      window: {
        fbq: (...args) => sent.push(args[1]),
        location: { href: "https://macwall.app/", pathname: "/", search: "" },
      },
    },
  })
  meta.trackMetaViewContent()
  state = "blocked"
  meta.trackMetaPageView()
  meta.trackMetaViewContent()
  assert.deepEqual(sent, ["ViewContent"])
})

const asks = (options) => browser(options).consent.adPixelState()

test("the country on the page decides who is asked", () => {
  assert.equal(asks({ country: "CY", zone: "UTC" }), "ask")
  assert.equal(asks({ country: "de" }), "ask")
  assert.equal(asks({ country: "RE", zone: "Indian/Reunion" }), "ask")
  assert.equal(asks({ country: "US", zone: "Europe/Berlin" }), "allowed")
  assert.equal(asks({ country: "IN" }), "allowed")
  // Newer than a cookie from an earlier trip.
  assert.equal(asks({ country: "FR", cookieCountry: "US" }), "ask")
})

test("an unknown country falls back to the cookie, then the time zone", () => {
  assert.equal(asks({ cookieCountry: "FR" }), "ask")
  for (const country of [undefined, "XX", "T1"]) {
    assert.equal(asks({ country, zone: "Europe/Paris" }), "ask")
    assert.equal(asks({ country, zone: "America/New_York" }), "allowed")
  }
  for (const zone of ["Asia/Nicosia", "Africa/Ceuta", "Arctic/Longyearbyen"]) {
    assert.equal(asks({ zone }), "ask")
  }
})
