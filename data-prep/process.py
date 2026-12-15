"""Turn data-prep/raw/ into the small static files of the page. Run fetch.py first."""
import base64, json, os, warnings
import numpy as np
import obspy
from obspy import UTCDateTime as T
from scipy.signal import hilbert, spectrogram
warnings.filterwarnings("ignore")

HERE = os.path.dirname(os.path.abspath(__file__))
RAW, OUT = os.path.join(HERE, "raw"), os.path.join(HERE, "..", "public", "data")
os.makedirs(OUT, exist_ok=True)
T0, T1 = T("2023-09-14"), T("2023-09-26")      # the 12 days the reader hears
REF = T("2023-09-16T12:35:00")                 # minute given by the USGS catalogue entry
TONE = 10.87e-3
NAMES = {"II.ALE": "Alert, Arctic Canada", "IU.KBS": "Ny-Ålesund, Svalbard", "IU.KONO": "Kongsberg, Norway",
         "II.ESK": "Eskdalemuir, Scotland", "II.BFO": "Black Forest, Germany", "II.SUR": "Sutherland, South Africa"}

def dump(name, obj):
    path = os.path.join(OUT, name)
    with open(path, "w", encoding="utf8") as f:
        json.dump(obj, f, ensure_ascii=False, separators=(",", ":"))
    print(name, os.path.getsize(path))

def b64(a):
    return base64.b64encode(a.tobytes()).decode()

def velocity(code, start, end):
    """Ground velocity in m/s: gaps merged, trend removed, instrument response removed."""
    inv = obspy.read_inventory(os.path.join(RAW, code + ".00.LHZ.xml"))
    st = obspy.read(os.path.join(RAW, code + ".00.LHZ.mseed"))
    gaps = len(st.get_gaps())
    st.merge(method=1, fill_value="interpolate")
    tr = st[0].trim(start, end)
    tr.detrend("linear"); tr.taper(max_percentage=0.05, max_length=1800)
    tr.remove_response(inv, output="VEL", pre_filt=(.002, .004, .2, .4))
    return tr, inv[0][0][0], gaps

def band(tr, lo, hi):
    return tr.copy().filter("bandpass", freqmin=lo, freqmax=hi, corners=3, zerophase=True)

stations, traces, envelopes = [], {}, {}
for code, name in NAMES.items():
    full, ch, gaps = velocity(code, T0 - 6 * 3600, T1 + 6 * 3600)
    # the tone: spectrum of 72 h that start three hours after the first arrival
    z = full.slice(REF + 3 * 3600, REF + 75 * 3600).data
    a = (z - z.mean()) * np.hanning(len(z))
    f = np.fft.rfftfreq(len(a) * 4); S = np.abs(np.fft.rfft(a, len(a) * 4)); m = (f > .010) & (f < .012)
    tone = f[m][S[m].argmax()]
    # loudness of the tone, hour by hour (median of the envelope in 10.4-11.4 mHz, so that short quakes drop out)
    e = np.abs(hilbert(band(full, .0104, .0114).data)); i0 = int(round(T0 - full.stats.starttime))
    hourly = [float(np.median(e[i0 + h * 3600:i0 + (h + 3) * 3600])) * 1e9 for h in range(0, 288, 3)]
    envelopes[code] = [round(v, 3) for v in hourly]
    s = dict(code=code, name=name, lat=round(ch.latitude, 3), lon=round(ch.longitude, 3), gaps=gaps, tone_mHz=round(tone * 1e3, 3))
    # the first arrival: top of the envelope in 20-40 mHz, first 20 minutes after the reference time
    if code != "II.SUR":
        b = band(full, .02, .04); w = b.slice(REF - 600, REF + 1800)
        env = np.abs(hilbert(b.data)); o = int(round(REF - b.stats.starttime))
        s["arrival_s"] = int(env[o:o + 1200].argmax())
        x = w.data[::4]; traces[code] = [int(v) for v in np.round(x / np.abs(x).max() * 100)]
    stations.append(s); print(s)
    if code == "II.ALE":
        wide = band(full, .005, .02)
        x = wide.data[i0:i0 + 12 * 86400:10]
        scale = float(np.percentile(np.abs(x), 99.5)); print("99.5 percentile nm/s", scale * 1e9, "max", np.abs(x).max() * 1e9)
        hum = np.clip(x / scale, -1, 1)
        with open(os.path.join(OUT, "ale.i16"), "wb") as fh:
            fh.write(np.round(hum * 32767).astype("<i2").tobytes())
        fr, tt, P = spectrogram(full.data[i0 - 5400:i0 + 12 * 86400 + 5400], fs=1, nperseg=10800, noverlap=7200, nfft=10800)
        k = (fr >= .005) & (fr <= .02); db = 10 * np.log10(P[k] + 1e-30)
        db -= np.median(db[:, :40], axis=1)[:, None]     # 0 dB = the usual noise of each pitch on 14-15 September
        q = np.clip((db + 5) / 35 * 255, 0, 255).astype("uint8")
        dump("spectrogram.json", dict(station="II.ALE.00.LHZ", start=str(T0), step_s=3600, f0_mHz=round(fr[k][0] * 1e3, 4), df_mHz=round((fr[1] - fr[0]) * 1e3, 5),
             rows=int(q.shape[0]), cols=int(q.shape[1]), note="dB above the 14-15 September median of each row, -5..+30 dB as 0..255", data=b64(q.T.copy())))
        ale = dict(start=str(T0), end=str(T1), interval_s=10, samples=len(hum), band_mHz=[5, 20], full_scale_nm_s=round(scale * 1e9, 2), file="ale.i16")

dump("seismic.json", dict(reference=str(REF), ale=ale, stations=stations,
     arrival_note="Top of the envelope of ground velocity, 20-40 mHz band-pass, seconds after 12:35:00 UTC on 16 September 2023",
     traces=dict(start_s=-600, interval_s=4, note="20-40 mHz, each normalised to 100", data=traces),
     tone_level=dict(start=str(T0), step_s=10800, unit="nm/s", note="median envelope in 10.4-11.4 mHz", data=envelopes)))

cat = json.load(open(os.path.join(RAW, "usgs-2023-09-16.geojson"), encoding="utf8"))
rows, quakes = [], []
def far(lat, lon, lat0=72.81, lon0=-26.95):       # angle to the fjord, only used for sorting
    a, b = np.radians([lat, lat0])
    return float(np.arccos(np.sin(a) * np.sin(b) + np.cos(a) * np.cos(b) * np.cos(np.radians(lon - lon0))))
def row(ft):
    p, g = ft["properties"], ft["geometry"]["coordinates"]
    return dict(id=ft["id"], time=str(T(p["time"] / 1000))[:19] + "Z", mag=p["mag"], type=p["type"], place=p["place"], lat=round(g[1], 2), lon=round(g[0], 2))
for ft in cat["features"]:
    p = ft["properties"]
    if p["type"] != "earthquake" or (p["mag"] or 0) >= 4.5:
        rows.append(row(ft))
    if p["type"] == "earthquake":
        quakes.append(row(ft))
rows.sort(key=lambda r: r["time"])
types = {}
for ft in cat["features"]:
    types[ft["properties"]["type"]] = types.get(ft["properties"]["type"], 0) + 1
dump("usgs.json", dict(day="2023-09-16", total=len(cat["features"]), types=types, events=rows,
     nearest_quake=min(quakes, key=lambda r: far(r["lat"], r["lon"]))))
