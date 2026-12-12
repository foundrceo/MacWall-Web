import csv, math, json, sys

import os
D = os.path.dirname(os.path.abspath(__file__)) + "/"
US_GDP = None
rows = {}
for r in csv.DictReader(open(D + "country-data.csv")):
    rows[r["iso2"]] = r
mac = {r["iso2"]: r for r in csv.DictReader(open(D + "macos-share.csv"))}
US_GDP = float(rows["US"]["gdp_pc_ppp"])

LADDER = [1299, 1199, 1099, 999, 899, 799, 699, 599, 499, 399]
# ratio to the US price = price_level^A * (income vs US)^B, both capped at 1.
# A and B are calibrated so India (price level 0.23, income 13% of the US)
# lands on $4.99 and Poland (0.52, 60%) on $8.99, today's live prices.
A = 0.40
B = 0.20
FLOOR = 399 / 1299    # $3.99: Mac owners anywhere are well-off locally
# Full US price: rich with a high price level (Western Europe, Anglosphere,
# Israel), or very rich whatever the price level (Gulf, Singapore, Macao).
RICH_GDP, RICH_PLR = 55000, 0.75
VERY_RICH_GDP = 75000

# Places with no World Bank data, or that buy at US prices.
OVERRIDE = {
    "US": 1299, "PR": 1299, "GU": 1299, "VI": 1299, "AS": 1299, "MP": 1299,
    "MC": 1299, "LI": 1299, "GI": 1299, "IM": 1299, "JE": 1299, "GG": 1299,
    "AD": 1299, "SM": 1299, "VA": 1299, "BM": 1299, "KY": 1299, "VG": 1299,
    "FO": 1299, "GL": 1299, "AX": 1299,
    "NC": 1099, "PF": 1099, "MF": 1099, "SX": 1099, "CW": 999, "AW": 1099,
    "RE": 1099, "GP": 1099, "MQ": 1099, "GF": 999, "YT": 799,
    # Not in World Bank data: priced with Japan and Korea.
    "TW": 999,
    # Joined the euro in 2026, so the bank's price level (0.23) mixes two
    # currencies; its real level sits with Romania's.
    "BG": 799,
    "IN": 499,
    # A large, Apple-heavy market whose price level reads low mostly because
    # the yen is weak: the formula's $9.99 would give away revenue.
    "JP": 1099,
    # Sanctioned or no usable data: Stripe cannot sell there today anyway.
    "VE": 399, "YE": 399, "CU": 399, "KP": 399, "SY": 399, "IR": 399,
    "LR": 399,
    # Oil output inflates GDP per person far above what people earn.
    "GY": 699, "GQ": 599,
}

def snap(cents):
    # nearest ladder step in log space
    return min(LADDER, key=lambda s: abs(math.log(s) - math.log(cents)))

out = {}
detail = []
rows.setdefault("TW", {"iso2": "TW", "country": "Taiwan", "gdp_pc_ppp": "", "price_level_ratio": ""})
for iso, r in rows.items():
    gdp = float(r["gdp_pc_ppp"]) if r["gdp_pc_ppp"] else None
    plr = float(r["price_level_ratio"]) if r["price_level_ratio"] else None
    if iso in OVERRIDE and OVERRIDE[iso]:
        out[iso] = OVERRIDE[iso]
        detail.append((iso, r["country"], gdp, plr, None, out[iso], "override"))
        continue
    if plr is None:
        continue
    if gdp and ((gdp >= RICH_GDP and plr >= RICH_PLR) or gdp >= VERY_RICH_GDP):
        ratio = 1.0
        why = "rich"
    else:
        income = min(1.0, (gdp or 0) / US_GDP)
        ratio = min(1.0, max(FLOOR, min(1.0, plr) ** A * income ** B))
        why = "ppp"
    step = snap(1299 * ratio)
    out[iso] = step
    detail.append((iso, r["country"], gdp, plr, round(ratio, 3), step, why))

for iso, price in OVERRIDE.items():
    if price and iso not in out:
        out[iso] = price
        detail.append((iso, iso, None, None, None, price, "override"))

if __name__ == "__main__":
    detail.sort(key=lambda d: (-d[5], d[1]))
    for d in detail:
        m = mac.get(d[0], {}).get("median_12m_pct", "")
        print(f"{d[0]} {d[1][:28]:28} gdp={d[2] or 0:>8.0f} plr={d[3] or 0:.2f} r={d[4]} ${d[5]/100:.2f} {d[6]} mac={m}")
    from collections import Counter
    print(Counter(out.values()))
    json.dump(out, open(D + "steps.json", "w"), indent=0, sort_keys=True)
