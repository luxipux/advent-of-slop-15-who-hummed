// Drawing the depth grid: deep water is dark, the 13 land points of 2008 are sand.
import { type Grid, type LatLon, OUTLINE, SPOT } from './model';

/** The window on the screen, in grid steps. */
export const VIEW = { row: 16, col: 12, rows: 48, cols: 68 };

const INKS: [number, number, number][] = [
  [17, 44, 70],
  [40, 98, 125],
  [120, 176, 178],
  [226, 239, 214],
];
const ink = (depth: number): [number, number, number] => {
  const t = Math.min(1, Math.max(0, (depth + 3600) / 3600)) * (INKS.length - 1);
  const i = Math.min(INKS.length - 2, Math.floor(t));
  const [from, to] = [INKS[i]!, INKS[i + 1]!];
  return from.map((v, k) => v + (to[k]! - v) * (t - i)) as [number, number, number];
};

/** One pixel for each grid point. With `fade`, everything that nobody has measured is paler. */
export const raster = (g: Grid, heights: Int16Array, fade: boolean): HTMLCanvasElement => {
  const canvas = document.createElement('canvas');
  canvas.width = g.cols;
  canvas.height = g.rows;
  const c = canvas.getContext('2d');
  const image = new ImageData(g.cols, g.rows);
  heights.forEach((height, i) => {
    let colour = height > 0 ? ([247, 205, 92] as [number, number, number]) : ink(height);
    if (fade && !g.measured[i]) colour = colour.map((v) => v * 0.45 + 228 * 0.55) as typeof colour;
    image.data.set([...colour, 255], i * 4);
  });
  c?.putImageData(image, 0, 0);
  return canvas;
};

export type Frame = { X: (lon: number) => number; Y: (lat: number) => number; back: (x: number, y: number) => LatLon; step: number };
export const frame = (g: Grid, w: number): Frame => {
  const step = w / VIEW.cols;
  const west = g.west + (VIEW.col - 0.5) * g.step;
  const north = g.north - (VIEW.row - 0.5) * g.step;
  return {
    step,
    X: (lon) => ((lon - west) / g.step) * step,
    Y: (lat) => ((north - lat) / g.step) * step,
    back: (x, y) => ({ lat: north - (y / step) * g.step, lon: west + (x / step) * g.step }),
  };
};

export const drawRaster = (c: CanvasRenderingContext2D, image: HTMLCanvasElement, w: number, hh: number): void => {
  c.imageSmoothingEnabled = false;
  c.drawImage(image, VIEW.col, VIEW.row, VIEW.cols, VIEW.rows, 0, 0, w, hh);
};

export const drawOutline = (c: CanvasRenderingContext2D, { X, Y }: Frame, colour: string): void => {
  c.strokeStyle = colour;
  c.lineWidth = 2.5;
  c.setLineDash([2, 5]);
  c.lineCap = 'round';
  c.beginPath();
  c.ellipse(
    X(SPOT.lon),
    Y(SPOT.lat),
    (X(OUTLINE.east) - X(OUTLINE.west)) / 2 + 2,
    (Y(OUTLINE.south) - Y(OUTLINE.north)) / 2 + 2,
    0,
    0,
    7,
  );
  c.stroke();
  c.setLineDash([]);
  c.lineCap = 'butt';
};
