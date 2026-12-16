// The drawings made from the seismic data: the pitch strip and the fading curves.
import { DAYS, type Evidence, FIRST_DAY } from './data';

const STOPS: [number, [number, number, number]][] = [
  [0, [16, 32, 38]],
  [0.2, [20, 52, 60]],
  [0.45, [29, 122, 122]],
  [0.7, [226, 171, 47]],
  [1, [255, 244, 214]],
];
const colour = (v: number): [number, number, number] => {
  const i = Math.max(1, STOPS.findIndex(([at]) => at >= v));
  const [a0, c0] = STOPS[i - 1]!;
  const [a1, c1] = STOPS[i]!;
  const t = (v - a0) / (a1 - a0);
  return [0, 1, 2].map((k) => c0[k]! + (c1[k]! - c0[k]!) * t) as [number, number, number];
};

/** The strip as a picture: one column per hour, one row per pitch, high pitches on top. */
export const spectrumPicture = ({ spectrum }: Evidence): HTMLCanvasElement => {
  const { rows, cols, cells } = spectrum;
  const canvas = document.createElement('canvas');
  canvas.width = cols;
  canvas.height = rows;
  const c = canvas.getContext('2d')!;
  const image = c.createImageData(cols, rows);
  for (let x = 0; x < cols; x++)
    for (let y = 0; y < rows; y++) {
      const at = ((rows - 1 - y) * cols + x) * 4;
      const [r, g, b] = colour((cells[x * rows + y] ?? 0) / 255);
      image.data.set([r, g, b, 255], at);
    }
  c.putImageData(image, 0, 0);
  return canvas;
};

const INKS = ['#b4232a', '#23408e', '#1d7a7a', '#8a5a12', '#5c3b86', '#1b2426'];

/** Loudness of the note at every station, each step a tenth of the one above. */
export const drawFading = (c: CanvasRenderingContext2D, w: number, h: number, evidence: Evidence, names: boolean): void => {
  const left = 34;
  const bottom = h - 20;
  const x = (day: number): number => left + ((day - FIRST_DAY) / DAYS) * (w - left - 6);
  const y = (v: number): number => bottom - ((Math.log10(Math.max(v, 0.2)) + 0.7) / 2.7) * (bottom - 8);
  c.font = '12px "Courier Prime", monospace';
  c.lineWidth = 1;
  for (const v of [1, 10, 100]) {
    c.strokeStyle = '#1b242622';
    c.beginPath();
    c.moveTo(left, y(v));
    c.lineTo(w, y(v));
    c.stroke();
    c.fillStyle = '#3c4a4d';
    c.textAlign = 'right';
    c.fillText(String(v), left - 6, y(v) + 4);
  }
  c.textAlign = 'center';
  for (let day = 16; day <= 24; day += 2) c.fillText(`${day} Sep`, x(day), h - 4);
  const step = evidence.toneLevel.step_s / 86_400;
  Object.entries(evidence.toneLevel.data).forEach(([code, values], n) => {
    c.strokeStyle = INKS[n] ?? '#000';
    c.lineWidth = 1.8;
    c.beginPath();
    values.forEach((v, i) => c.lineTo(x(FIRST_DAY + (i + 0.5) * step), y(v)));
    c.stroke();
    if (names) {
      c.fillStyle = INKS[n] ?? '#000';
      c.textAlign = 'right';
      c.fillText(code.slice(3), w - 8, 16 + n * 14);
    }
  });
};

/** The recording as an outline, for the share card. */
export const drawWave = (c: CanvasRenderingContext2D, w: number, h: number, hum: Float32Array, ink: string): void => {
  const per = hum.length / w;
  c.fillStyle = ink;
  for (let x = 0; x < w; x++) {
    let top = 0;
    for (let i = Math.floor(x * per); i < (x + 1) * per; i++) top = Math.max(top, Math.abs(hum[i] ?? 0));
    const tall = Math.max(1, top * h);
    c.fillRect(x, (h - tall) / 2, 1, tall);
  }
};
