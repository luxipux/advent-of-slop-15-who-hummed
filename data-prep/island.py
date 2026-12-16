"""Case 3: two depth grids around "Sandy Island", the coast for the map sheets, and the 1908 chart.

GEBCO grids are in the public domain: https://www.gebco.net/data-products/gridded-bathymetry/terms-of-use
Read through OPeNDAP at CEDA, only the window that is needed. Needs numpy, netCDF4, shapely and Pillow.
"""
import base64, json, os, urllib.request
import numpy as np
from PIL import Image
from shapely.geometry import box, shape
HERE = os.path.dirname(os.path.abspath(__file__))
RAW, OUT = os.path.join(HERE, "raw"), os.path.join(HERE, "..", "public")
DAP = "https://dap.ceda.ac.uk/thredds/dodsC/bodc/gebco/global/"
SOUTH, NORTH, WEST, EAST = -19.95, -18.55, 159.15, 160.75     # the window of the depth chart
FOOT = (-(19 + 20 / 60), -(19 + 7 / 60), 159.9, 159.96)        # 19 07' to 19 20' S, around 159 57' E: the 1879 directory

def grid(name, variable):
    path = os.path.join(RAW, name.split("/")[-1].replace(".nc", f".{variable}.npz"))
    if not os.path.exists(path):
        import netCDF4
        d = netCDF4.Dataset(DAP + name)
        la, lo = np.array(d["lat"][:]), np.array(d["lon"][:])
        j, i = np.where((la > SOUTH) & (la < NORTH))[0], np.where((lo > WEST) & (lo < EAST))[0]
        np.savez_compressed(path, lat=la[j], lon=lo[i], z=np.array(d[variable][j[0]:j[-1] + 1, i[0]:i[-1] + 1]))
    f = np.load(path)
    return f["lat"], f["lon"], f["z"].astype(float)

la, lo, old = grid("gebco_one_minute_2008/GRIDONE_2D.nc", "elevation")
fa, fo, new = grid("gebco_2022/ice_surface_elevation/netcdf/GEBCO_2022_CF.nc", "elevation")
_, _, tid = grid("gebco_2022/type_identifier_grid/netcdf/GEBCO_2022_TID.nc", "tid")
measured = (tid >= 10) & (tid < 20)                            # types 10 to 17: soundings; 40 and up: estimated

def near(values, pick):
    """The fine grid (15 arc-seconds) brought to the points of the old one (1 arc-minute)."""
    half = 1 / 120 + 1e-6
    return np.array([[pick(values[np.ix_(abs(fa - a) < half, abs(fo - o) < half)]) for o in lo] for a in la])

modern, known = near(new, np.mean), near(measured, np.mean) >= 0.5
foot = lambda a, o: np.ix_((a >= FOOT[0]) & (a <= FOOT[1]), (o >= FOOT[2]) & (o <= FOOT[3]))
facts = {
    "window_top_m": int(new.max()),
    "outline_shallowest_m": int(new[foot(fa, fo)].max()), "outline_deepest_m": int(new[foot(fa, fo)].min()),
    "outline_measured": round(float(measured[foot(fa, fo)].mean()), 2), "window_measured": round(float(measured.mean()), 2),
    "old_top_m": int(old.max()), "old_land_cells": [[round(float(la[a]), 4), round(float(lo[b]), 4)] for a, b in zip(*np.where(old > 0))],
}
print(facts, old.shape)
pack = lambda v: base64.b64encode(np.rint(v[::-1]).astype("<i2").tobytes()).decode()     # north first

# The coast: New Caledonia and the real reefs, flat map, degrees times 60 with the width shrunk by cos 20
K, X0, Y0 = 60, 156, -16.6
to = lambda o, a: ((o - X0) * K * 0.9397, (Y0 - a) * K)
def path(coords, close):
    return "M" + "L".join("%.1f %.1f" % to(*c[:2]) for c in coords) + ("Z" if close else "")
view = box(155.5, -24.5, 170, -16)
reefs = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_reefs.geojson"
if not os.path.exists(os.path.join(RAW, "ne_10m_reefs.geojson")):
    urllib.request.urlretrieve(reefs, os.path.join(RAW, "ne_10m_reefs.geojson"))
load = lambda n: [shape(f["geometry"]) for f in json.load(open(os.path.join(RAW, n), encoding="utf8"))["features"]]
shores = [p for g in load("ne_50m_admin_0_countries.geojson") if g.intersects(view) for p in getattr(g, "geoms", [g]) if p.intersects(view)]
# Natural Earth 1:50m still has Sandy Island as a part of New Caledonia (seen in v5.1.2 and in the main branch, December 2026).
# It goes into a path of its own, so that the other sheets stay clean.
ghosts = [p for p in shores if p.within(box(159.5, -19.6, 160.5, -18.8))]
assert len(ghosts) == 1, ghosts
land = "".join(path(p.simplify(0.01).exterior.coords, True) for p in shores if p not in ghosts)
ghost = path(ghosts[0].exterior.coords, True)
reef = "".join(path(p.simplify(0.01).coords, False) for g in load("ne_10m_reefs.geojson") if g.intersects(view) for p in getattr(g, "geoms", [g]))

json.dump({
    "facts": facts, "land": land, "ghost": ghost, "reefs": reef,
    "depth": {"rows": old.shape[0], "cols": old.shape[1], "north": float(la[-1]), "west": float(lo[0]), "step": 1 / 60,
              "gebco2008": pack(old), "gebco2022": pack(modern), "measured": base64.b64encode(known[::-1].astype("u1").tobytes()).decode()},
}, open(os.path.join(OUT, "data", "island.json"), "w"), separators=(",", ":"))

# The scan from Wikimedia Commons (public domain), only recompressed
scan = os.path.join(RAW, "admiralty-1908-sandy-island.jpg")
Image.open(scan).convert("RGB").save(os.path.join(OUT, "img", "chart-1908.webp"), quality=86, method=6)
for f in ("data/island.json", "img/chart-1908.webp"):
    print(f, os.path.getsize(os.path.join(OUT, f)))
