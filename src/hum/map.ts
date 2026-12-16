// The paper map: land, stations and travel-time circles.
import { destination, type LatLon, project, radiusKm, type Station } from './geo';
import { s } from '../ui';

export const MAP_BOX = { x: -300, y: -250, w: 560, h: 500 };

const line = (points: [number, number][]): string =>
  points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');

export const circlePath = (station: Station, start: number): string => {
  const r = radiusKm(station, start);
  return `${line(Array.from({ length: 121 }, (_, i) => project(destination(station, i * 3, r))))}Z`;
};

const grid = (): string => {
  const out: string[] = [];
  for (let lat = 40; lat <= 80; lat += 10)
    out.push(line(Array.from({ length: 73 }, (_, i) => project({ lat, lon: i * 5 - 180 }))));
  for (let lon = -180; lon < 180; lon += 20)
    out.push(line(Array.from({ length: 12 }, (_, i) => project({ lat: 35 + i * 5, lon }))));
  return out.join('');
};

const NAMES: [string, LatLon][] = [
  ['Greenland', { lat: 71, lon: -40 }],
  ['Iceland', { lat: 64.9, lon: -18.6 }],
  ['Svalbard', { lat: 75.6, lon: 19 }],
  ['Canada', { lat: 57, lon: -63 }],
  ['Norway', { lat: 64.5, lon: 13.5 }],
];

export const paperMap = (land: string): { svg: SVGSVGElement; circles: SVGGElement; marks: SVGGElement } => {
  const circles = s('g', { class: 'circles' });
  const marks = s('g', { class: 'marks' });
  const { x, y, w, h } = MAP_BOX;
  const svg = s(
    'svg',
    { viewBox: `${x} ${y} ${w} ${h}`, class: 'map' },
    s('rect', { x, y, width: w, height: h, class: 'sea' }),
    s('path', { d: grid(), class: 'grid' }),
    s('path', { d: land, class: 'land' }),
    ...NAMES.map(([name, at]) => {
      const [px, py] = project(at);
      return s('text', { x: px, y: py, class: 'place' }, name);
    }),
    circles,
    marks,
  );
  return { svg, circles, marks };
};

/** A red map pin whose tip is at 0,0. */
export const pinShape = (): SVGGElement =>
  s(
    'g',
    { class: 'pin' },
    s('circle', { r: 34, cy: -14, class: 'grab' }),
    s('line', { x1: 0, y1: 0, x2: 0, y2: -20, stroke: '#1b2426', 'stroke-width': 3 }),
    s('circle', { cy: -28, r: 11, fill: '#b4232a', stroke: '#7c151b', 'stroke-width': 1.5 }),
    s('circle', { cx: -3.5, cy: -32, r: 3, fill: '#f3a5a2' }),
  );
