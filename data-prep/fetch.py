"""Download every raw file the page is built from into data-prep/raw/. No account or key needed."""
import json, os, urllib.request
RAW = os.path.join(os.path.dirname(os.path.abspath(__file__)), "raw")
os.makedirs(RAW, exist_ok=True)
FDSN = "https://service.earthscope.org/fdsnws"
T0, T1 = "2023-09-13T12:00:00", "2023-09-26T12:00:00"
STATIONS = [("II", "ALE", "00"), ("IU", "KBS", "00"), ("IU", "KONO", "00"), ("II", "ESK", "00"),
            ("II", "BFO", "00"), ("II", "SUR", "00")]

def get(url, name, data=None):
    path = os.path.join(RAW, name)
    if os.path.exists(path) and os.path.getsize(path):
        return
    req = urllib.request.Request(url, data=data, headers={"User-Agent": "static-page-data-prep/1.0", "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=300) as r, open(path, "wb") as f:
        f.write(r.read())
    print(name, os.path.getsize(path))

for net, sta, loc in STATIONS:
    q = f"net={net}&sta={sta}&loc={loc}&cha=LHZ&starttime={T0}&endtime={T1}"
    get(f"{FDSN}/dataselect/1/query?{q}&format=miniseed", f"{net}.{sta}.{loc}.LHZ.mseed")
    get(f"{FDSN}/station/1/query?{q}&level=response&format=xml", f"{net}.{sta}.{loc}.LHZ.xml")
get("https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&starttime=2023-09-16&endtime=2023-09-17", "usgs-2023-09-16.geojson")
get("https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_50m_land.geojson", "ne_50m_land.geojson")
get("https://earth-search.aws.element84.com/v1/search", "s2-search.json", json.dumps({
    "collections": ["sentinel-2-l2a"], "intersects": {"type": "Point", "coordinates": [-26.95, 72.82]},
    "datetime": "2023-09-13T00:00:00Z/2023-09-18T23:59:59Z", "limit": 60}).encode())

# Sentinel-2: only a 9 x 6 km window of the red, green and blue bands, kept as 16-bit GeoTIFF
import rasterio
from rasterio.windows import from_bounds
S2 = "https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/26/X/MF/2023/9/S2B_26XMF_202309{}_0_L2A/{}.tif"
WEST, NORTH = 496870, 8083950                  # UTM 26N metres; the window is 9000 x 6000 m
for day in ("14", "17"):
    path = os.path.join(RAW, f"S2B_26XMF_202309{day}_crop.tif")
    if os.path.exists(path):
        continue
    bands = []
    for b in ("B04", "B03", "B02"):
        with rasterio.open(S2.format(day, b)) as s:
            w = from_bounds(WEST, NORTH - 6000, WEST + 9000, NORTH, s.transform)
            bands.append(s.read(1, window=w)); crs, tf = s.crs, s.window_transform(w)
    with rasterio.open(path, "w", driver="GTiff", width=bands[0].shape[1], height=bands[0].shape[0], count=3, dtype="uint16", crs=crs, transform=tf, compress="deflate", predictor=2) as d:
        for i, a in enumerate(bands):
            d.write(a, i + 1)
    print(path, bands[0].shape)
get("https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&starttime=2023-09-14&endtime=2023-09-26&minmagnitude=5.8", "usgs-2023-09-14-26-m58.geojson")
