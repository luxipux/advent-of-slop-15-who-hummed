// Distances on the globe, the map projection and the fit of the travel-time circles. No DOM in here.
export type LatLon = { lat: number; lon: number };
export type Station = LatLon & { code: string; name: string; tone_mHz: number; arrival_s?: number };

export const EARTH_KM = 6371;
/** One constant speed for the surface waves. The real one changes with the rock below, hence the error. */
export const WAVE_KM_S = 3.5;
/** The landslide as located by Svennevig et al. (2024). */
export const FJORD: LatLon = { lat: 72.81, lon: -26.95 };

const rad = (d: number): number => (d * Math.PI) / 180;
const deg = (r: number): number => (r * 180) / Math.PI;

export const distanceKm = (a: LatLon, b: LatLon): number => {
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
  return 2 * EARTH_KM * Math.asin(Math.sqrt(h));
};

export const destination = (from: LatLon, bearing: number, km: number): LatLon => {
  const d = km / EARTH_KM;
  const lat = Math.asin(
    Math.sin(rad(from.lat)) * Math.cos(d) + Math.cos(rad(from.lat)) * Math.sin(d) * Math.cos(rad(bearing)),
  );
  const lon =
    rad(from.lon) +
    Math.atan2(
      Math.sin(rad(bearing)) * Math.sin(d) * Math.cos(rad(from.lat)),
      Math.cos(d) - Math.sin(rad(from.lat)) * Math.sin(lat),
    );
  return { lat: deg(lat), lon: ((deg(lon) + 540) % 360) - 180 };
};

// Azimuthal equidistant, the same as in data-prep/images.py: centre 67 N 15 W, 1 unit = 10 km.
const C = { lat: rad(67), lon: rad(-15) };
const R = EARTH_KM / 10;

export const project = ({ lat, lon }: LatLon): [number, number] => {
  const la = rad(lat);
  const dl = rad(lon) - C.lon;
  const z = Math.acos(
    Math.min(1, Math.max(-1, Math.sin(C.lat) * Math.sin(la) + Math.cos(C.lat) * Math.cos(la) * Math.cos(dl))),
  );
  const k = z < 1e-9 ? R : (z / Math.sin(z)) * R;
  return [
    k * Math.cos(la) * Math.sin(dl),
    -k * (Math.cos(C.lat) * Math.sin(la) - Math.sin(C.lat) * Math.cos(la) * Math.cos(dl)),
  ];
};

export const unproject = (x: number, y: number): LatLon => {
  const rho = Math.hypot(x, y);
  if (rho < 1e-9) return { lat: deg(C.lat), lon: deg(C.lon) };
  const c = rho / R;
  const lat = Math.asin(Math.cos(c) * Math.sin(C.lat) + (-y * Math.sin(c) * Math.cos(C.lat)) / rho);
  const lon =
    C.lon + Math.atan2(x * Math.sin(c), rho * Math.cos(C.lat) * Math.cos(c) + y * Math.sin(C.lat) * Math.sin(c));
  return { lat: deg(lat), lon: ((deg(lon) + 540) % 360) - 180 };
};

/** How far the wave has come when it reaches the station, if it left `start` seconds after 12:35:00 UTC. */
export const radiusKm = (station: Station, start: number): number =>
  Math.max(0, ((station.arrival_s ?? 0) - start) * WAVE_KM_S);

/** The average distance between the pin and the circles, in km. */
export const missKm = (pin: LatLon, stations: Station[], start: number): number =>
  stations.length === 0
    ? Infinity
    : stations.reduce((sum, s) => sum + Math.abs(distanceKm(pin, s) - radiusKm(s, start)), 0) / stations.length;
