// The evidence: static files made by data-prep/, loaded once.
import type { Station } from './geo';

export type CatalogueRow = { id: string; time: string; mag: number; type: string; place: string; lat: number; lon: number };
export type Evidence = {
  stations: Station[];
  traces: { start_s: number; interval_s: number; data: Record<string, number[]> };
  toneLevel: { step_s: number; data: Record<string, number[]> };
  spectrum: { rows: number; cols: number; step_s: number; f0: number; df: number; cells: Uint8Array };
  catalogue: { total: number; types: Record<string, number>; events: CatalogueRow[]; nearest_quake: CatalogueRow };
  land: string;
  /** Station ALE, 14 to 26 September, one value every 10 s, -1 to 1. */
  hum: Float32Array;
};

const file = async (name: string): Promise<Response> => {
  const answer = await fetch(`./data/${name}`);
  if (!answer.ok) throw new Error(`${name}: ${answer.status}`);
  return answer;
};
const json = async (name: string): Promise<any> => (await file(name)).json();

export const loadEvidence = async (): Promise<Evidence> => {
  const [seismic, spectrum, catalogue, land, raw] = await Promise.all([
    json('seismic.json'),
    json('spectrogram.json'),
    json('usgs.json'),
    json('land.json'),
    file('ale.i16').then((r) => r.arrayBuffer()),
  ]);
  const view = new DataView(raw);
  const hum = Float32Array.from({ length: raw.byteLength / 2 }, (_, i) => view.getInt16(i * 2, true) / 32767);
  return {
    stations: seismic.stations,
    traces: seismic.traces,
    toneLevel: seismic.tone_level,
    spectrum: {
      rows: spectrum.rows,
      cols: spectrum.cols,
      step_s: spectrum.step_s,
      f0: spectrum.f0_mHz,
      df: spectrum.df_mHz,
      cells: Uint8Array.from(atob(spectrum.data), (ch) => ch.charCodeAt(0)),
    },
    catalogue,
    land: land.d,
    hum,
  };
};

/** Days of September as a number: 16.5 is noon (UTC) on the 16th. */
export const FIRST_DAY = 14;
export const DAYS = 12;
export const START_OF_HUM = 16 + (12 + 35 / 60) / 24;
/** The recording is played this many times faster than it was made. */
export const SPEED_UP = 40_000;
export const SECONDS_PER_DAY = 86_400 / SPEED_UP;
