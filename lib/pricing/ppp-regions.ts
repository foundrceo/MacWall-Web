import type { PricingRegion } from "@/lib/license/offers.shared"

/**
 * Where every country sits on the price ladder (PRICE_POINTS in
 * lib/license/offers.shared.ts), set 2026-12-13 from public data:
 *
 *   share of the US price = price_level^0.40 * (income / US income)^0.20
 *
 * - price_level: World Bank price level ratio (PPP conversion factor over
 *   the market exchange rate, PA.NUS.PPP / PA.NUS.FCRF): how much things
 *   cost there next to the US.
 * - income: World Bank GDP per person at PPP (NY.GDP.PCAP.PP.CD), capped at
 *   the US level.
 * - The two exponents are set so today's live prices hold: India (0.23,
 *   13% of US income) lands on $4.99 and Poland (0.52, 60%) on $8.99.
 * - Full US price ($12.99) for rich countries with high prices (income
 *   ≥ $55k and price level ≥ 0.75) and for very rich ones (income ≥ $75k).
 * - Floor $3.99: people who own a Mac are well-off wherever they live.
 * - Each result is rounded to the nearest step in log terms.
 * - By hand: US territories and small rich places with no data at US
 *   price; Japan at $10.99 (the weak yen, not buyers, makes it read cheap);
 *   Taiwan with Japan and Korea (no World Bank data); Bulgaria with Romania
 *   (its 2026 euro switch breaks the ratio); sanctioned countries at the
 *   floor.
 *
 * Checked against StatCounter macOS share, the Big Mac Index and Steam's
 * regional price table. Rebuild the table with the script in
 * reports/regional-pricing/ when the World Bank publishes a new year.
 * A country not listed pays the US price.
 */
const COUNTRY_STEPS: Readonly<Record<string, PricingRegion>> = {
  // $12.99, the US price (45)
  AD: "default", AE: "default", AS: "default", AT: "default", AU: "default", AX: "default",
  BE: "default", BM: "default", BN: "default", CA: "default", CH: "default", DE: "default",
  DK: "default", FI: "default", FO: "default", FR: "default", GB: "default", GG: "default",
  GI: "default", GL: "default", GU: "default", HK: "default", IE: "default", IL: "default",
  IM: "default", IS: "default", JE: "default", KY: "default", LI: "default", LU: "default",
  MC: "default", MO: "default", MP: "default", NL: "default", NO: "default", NZ: "default",
  PR: "default", QA: "default", SE: "default", SG: "default", SM: "default", US: "default",
  VA: "default", VG: "default", VI: "default",
  // $10.99 (12)
  AW: "usd_1099", BS: "usd_1099", GP: "usd_1099", JP: "usd_1099", MF: "usd_1099", MQ: "usd_1099",
  MT: "usd_1099", NC: "usd_1099", PF: "usd_1099", RE: "usd_1099", SX: "usd_1099", TC: "usd_1099",
  // $9.99 (13)
  BB: "usd_999", CW: "usd_999", CY: "usd_999", CZ: "usd_999", EE: "usd_999", ES: "usd_999",
  GF: "usd_999", IT: "usd_999", KR: "usd_999", LT: "usd_999", PT: "usd_999", SI: "usd_999",
  TW: "usd_999",
  // $8.99 (15)
  AG: "usd_899", BH: "usd_899", CR: "usd_899", GR: "usd_899", HR: "usd_899", HU: "usd_899",
  KN: "usd_899", KW: "usd_899", LV: "usd_899", NR: "usd_899", PL: "usd_899", PW: "usd_899",
  SA: "usd_899", SK: "usd_899", UY: "usd_899",
  // $7.99 (21)
  AL: "usd_799", AR: "usd_799", BG: "usd_799", CL: "usd_799", CN: "usd_799", GD: "usd_799",
  LC: "usd_799", ME: "usd_799", MH: "usd_799", MV: "usd_799", MX: "usd_799", OM: "usd_799",
  PA: "usd_799", RO: "usd_799", RS: "usd_799", RU: "usd_799", SC: "usd_799", TR: "usd_799",
  TT: "usd_799", VC: "usd_799", YT: "usd_799",
  // $6.99 (27)
  AM: "usd_699", BA: "usd_699", BR: "usd_699", BW: "usd_699", BY: "usd_699", BZ: "usd_699",
  CO: "usd_699", DM: "usd_699", DO: "usd_699", EC: "usd_699", FM: "usd_699", GA: "usd_699",
  GE: "usd_699", GT: "usd_699", GY: "usd_699", JM: "usd_699", KZ: "usd_699", MD: "usd_699",
  MK: "usd_699", MU: "usd_699", MY: "usd_699", PE: "usd_699", TO: "usd_699", TV: "usd_699",
  VU: "usd_699", WS: "usd_699", XK: "usd_699",
  // $5.99 (37)
  AO: "usd_599", AZ: "usd_599", BO: "usd_599", CV: "usd_599", DJ: "usd_599", DZ: "usd_599",
  FJ: "usd_599", GH: "usd_599", GQ: "usd_599", HN: "usd_599", HT: "usd_599", ID: "usd_599",
  IQ: "usd_599", JO: "usd_599", KI: "usd_599", LB: "usd_599", LK: "usd_599", LY: "usd_599",
  MA: "usd_599", MN: "usd_599", NA: "usd_599", PG: "usd_599", PH: "usd_599", PS: "usd_599",
  PY: "usd_599", SB: "usd_599", SR: "usd_599", ST: "usd_599", SV: "usd_599", SZ: "usd_599",
  TH: "usd_599", TM: "usd_599", TN: "usd_599", UA: "usd_599", VN: "usd_599", ZA: "usd_599",
  ZW: "usd_599",
  // $4.99 (20)
  BD: "usd_499", BJ: "usd_499", BT: "usd_499", CG: "usd_499", CI: "usd_499", CM: "usd_499",
  EG: "usd_499", GN: "usd_499", KE: "usd_499", KG: "usd_499", KH: "usd_499", KM: "usd_499",
  LA: "usd_499", MR: "usd_499", NI: "usd_499", SN: "usd_499", TG: "usd_499", TJ: "usd_499",
  UG: "usd_499", UZ: "usd_499",
  // $4.99, India's own catalog Prices (1)
  IN: "india",
  // $3.99 (35)
  AF: "usd_399", BF: "usd_399", BI: "usd_399", CD: "usd_399", CF: "usd_399", CU: "usd_399",
  ER: "usd_399", ET: "usd_399", GM: "usd_399", GW: "usd_399", IR: "usd_399", KP: "usd_399",
  LR: "usd_399", LS: "usd_399", MG: "usd_399", ML: "usd_399", MM: "usd_399", MW: "usd_399",
  MZ: "usd_399", NE: "usd_399", NG: "usd_399", NP: "usd_399", PK: "usd_399", RW: "usd_399",
  SD: "usd_399", SL: "usd_399", SO: "usd_399", SS: "usd_399", SY: "usd_399", TD: "usd_399",
  TL: "usd_399", TZ: "usd_399", VE: "usd_399", YE: "usd_399", ZM: "usd_399",
}

export function pricingRegionForCountry(
  country: string | null | undefined
): PricingRegion {
  const code = country?.trim().toUpperCase()
  if (!code || !/^[A-Z]{2}$/.test(code)) return "default"
  return COUNTRY_STEPS[code] ?? "default"
}
