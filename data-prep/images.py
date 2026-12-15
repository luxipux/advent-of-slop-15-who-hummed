"""Make the two satellite pictures and the map outline. Run fetch.py first."""
import json, os
import numpy as np
import rasterio
from PIL import Image
from shapely.geometry import box, shape
from shapely.ops import unary_union
import shapely

HERE = os.path.dirname(os.path.abspath(__file__))
RAW, PUB = os.path.join(HERE, "raw"), os.path.join(HERE, "..", "public")
os.makedirs(os.path.join(PUB, "img"), exist_ok=True); os.makedirs(os.path.join(PUB, "data"), exist_ok=True)

# The same brightness curve for both days, nothing retouched: reflectance 0..0.9 to 0..255 with gamma 0.55,
# which is bright enough to see into the mountain's shadow. Enlarged 1.5 times.
for day in ("14", "17"):
    with rasterio.open(os.path.join(RAW, f"S2B_26XMF_202309{day}_crop.tif")) as s:
        a = s.read().astype(float)
    a = (np.clip(a / 9000, 0, 1) ** .55 * 255).astype("uint8").transpose(1, 2, 0)
    im = Image.fromarray(a).resize((1350, 900), Image.LANCZOS)
    p = os.path.join(PUB, "img", f"fjord-2023-09-{day}.webp"); im.save(p, quality=80, method=6); print(p, os.path.getsize(p))

# Map: azimuthal equidistant, centred on 67 N 15 W, 1 unit = 10 km, x to the right, y down.
LAT0, LON0 = np.radians(67), np.radians(-15)
def project(c):
    lon, lat = np.radians(c[:, 0]), np.radians(c[:, 1])
    cosc = np.sin(LAT0) * np.sin(lat) + np.cos(LAT0) * np.cos(lat) * np.cos(lon - LON0)
    z = np.arccos(np.clip(cosc, -1, 1)); k = np.where(z < 1e-9, 1, z / np.sin(np.maximum(z, 1e-9))) * 637.1
    return np.c_[k * np.cos(lat) * np.sin(lon - LON0), -k * (np.cos(LAT0) * np.sin(lat) - np.sin(LAT0) * np.cos(lat) * np.cos(lon - LON0))]
land = []
for f in json.load(open(os.path.join(RAW, "ne_50m_land.geojson")))["features"]:
    g = shape(f["geometry"]).buffer(0).intersection(box(-180, 5, 180, 90))
    if not g.is_empty:
        land.append(shapely.transform(shapely.segmentize(g, 1), project).buffer(0))
g = unary_union(land).intersection(box(-520, -400, 520, 400)).simplify(.8)
polys = [p for p in getattr(g, "geoms", [g]) if p.geom_type == "Polygon" and p.area > 3]
path = "".join("M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in r.coords[:-1]) + "Z" for p in polys for r in [p.exterior, *[i for i in p.interiors if i.length > 12]])
p = os.path.join(PUB, "data", "land.json")
json.dump(dict(projection="azimuthal equidistant, centre 67N 15W, 1 unit = 10 km", d=path), open(p, "w")); print(p, os.path.getsize(p))
