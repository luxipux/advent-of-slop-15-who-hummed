"""Case 2: the map of Europe. Natural Earth outlines, grouped by the electric grid each place was on in early 2018.

Membership follows ENTSO-E's regional groups as listed in the Wikipedia article "Synchronous grid of Continental
Europe" (version of 22 March 2018) and ENTSO-E's press release of 6 March 2018 ("from Spain to Turkiye").
Frequency measurements are not used: their licence asks for permission before re-publishing. The delay curve on the
page is computed from the press release figures in src/minutes/model.ts.
"""
import json, math, os, urllib.request
from shapely.geometry import box, shape
from shapely.ops import unary_union
HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, "raw", "ne_50m_admin_0_countries.geojson")
if not os.path.exists(RAW):
    urllib.request.urlretrieve("https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_50m_admin_0_countries.geojson", RAW)

GRIDS = {
    "continental": "AL AT BE BA BG HR CZ FR DE GR HU IT LI LU MK ME MC NL PL PT RO RS SK SI ES CH TR XK AD SM VA".split(),
    "nordic": "NO SE FI AX".split(),
    "britain": "GB IM".split(),
    "ireland": "IE".split(),
    "baltic": "EE LV LT".split(),
}
LAT0, LON0 = math.radians(50), math.radians(15)

def project(lon, lat):
    """Lambert azimuthal equal-area, 1 unit = 10 km."""
    p, l = math.radians(lat), math.radians(lon) - LON0
    k = math.sqrt(2 / (1 + math.sin(LAT0) * math.sin(p) + math.cos(LAT0) * math.cos(p) * math.cos(l))) * 637.1
    return k * math.cos(p) * math.sin(l), -k * (math.cos(LAT0) * math.sin(p) - math.sin(LAT0) * math.cos(p) * math.cos(l))

def path(geometry, tolerance=0.6, smallest=1.5):
    out = []
    for polygon in getattr(geometry, "geoms", [geometry]):
        if polygon.is_empty or polygon.geom_type != "Polygon":
            continue
        for ring in [polygon.exterior, *polygon.interiors]:
            flat = shape({"type": "Polygon", "coordinates": [[project(*c[:2]) for c in ring.coords]]})
            if flat.area < smallest:
                continue
            simple = flat.simplify(tolerance).exterior.coords[:-1]
            out.append("M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in simple) + "Z")
    return "".join(out)

window = box(-12, 33, 47, 72)
members = {name: [] for name in [*GRIDS, "other"]}
for f in json.load(open(RAW, encoding="utf8"))["features"]:
    code, area = f["properties"]["ISO_A2_EH"], shape(f["geometry"]).buffer(0).intersection(window)
    if area.is_empty:
        continue
    if code == "DK":  # two grids in one country: Jutland and Funen, and everything east of the Great Belt
        for part in area.geoms:
            members["continental" if part.centroid.x < 10.95 else "nordic"].append(part)
    elif f["properties"]["NAME"] == "United Kingdom":  # Northern Ireland shares the grid of the island of Ireland
        ni = box(-8.3, 53.9, -5.35, 55.4)
        members["britain"].append(area.difference(ni)); members["ireland"].append(area.intersection(ni))
    else:
        members[next((g for g, codes in GRIDS.items() if code in codes), "other")].append(area)

borders = [g for group in members.values() for g in group]
CITIES = [("Lisbon", -9.14, 38.72), ("Zurich", 8.54, 47.37), ("Warsaw", 21.01, 52.23), ("Istanbul", 28.98, 41.01),
          ("Aarhus", 10.2, 56.16), ("Copenhagen", 12.57, 55.68), ("London", -0.13, 51.51), ("Dublin", -6.26, 53.35),
          ("Stockholm", 18.07, 59.33), ("Riga", 24.11, 56.95)]
out = {
    "projection": "Lambert azimuthal equal-area, centre 50N 15E, 1 unit = 10 km",
    "grids": {name: path(unary_union(parts)) for name, parts in members.items()},
    "borders": "".join(path(g) for g in borders),
    "cities": [{"name": n, "x": round(project(a, b)[0], 1), "y": round(project(a, b)[1], 1)} for n, a, b in CITIES],
}
target = os.path.join(HERE, "..", "public", "data", "europe.json")
json.dump(out, open(target, "w", encoding="utf8"), separators=(",", ":"))
print(os.path.getsize(target), {k: len(v) for k, v in out["grids"].items()}, out["cities"])
