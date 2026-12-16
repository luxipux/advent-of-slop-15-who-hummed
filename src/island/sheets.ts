// The map sheets: one modern coast, and on top of it the island as each map had it.
import { h, s } from '../ui';
import { CHART, type Evidence } from './case';
import { type SheetId, SPOT, toSheet } from './model';

const BOX = { x: 96, y: -6, width: 600, height: 400 };
const [X, Y] = toSheet(SPOT);
const BIGGER = 2; // the island is drawn at twice its size, or nobody would see it on a phone

const oval = (look: string): SVGElement =>
  s('ellipse', { cx: X, cy: Y, rx: 1.4 * BIGGER * 1.6, ry: 6.5 * BIGGER, class: `island ${look}` });
const name = (text: string, x = X + 34, y = Y + 6): SVGElement => s('text', { x, y, class: 'island-name' }, text);

const DRAWN: Record<SheetId | 'today', (evidence: Evidence) => SVGElement[]> = {
  cook: () => {
    // 19 to 20 degrees south, 163°50' to 164°15' east
    const [x, y] = toSheet({ lat: -19.5, lon: 164.04 });
    return [s('ellipse', { cx: x, cy: y, rx: 5, ry: 10, class: 'island dots' }), name('Sandy I.', x - 50, y - 18)];
  },
  levasseur: () => [],
  behr: () => [oval('dots'), name('Sandy I.')],
  admiralty: () => [],
  gone: () => [],
  gebco: ({ facts }) => [
    ...facts.old_land_cells.map(([lat, lon]) => {
      const [x, y] = toSheet({ lat, lon });
      const at = (v: number, mid: number): number => mid + (v - mid) * BIGGER;
      return s('rect', { x: at(x - 0.47, X), y: at(y - 0.5, Y), width: 0.94 * BIGGER, height: BIGGER, class: 'island sand' });
    }),
    name('+1 m'),
  ],
  web: () => [oval('black'), name('Sandy Island')],
  today: ({ ghost }) => [
    s('path', { d: ghost, class: 'land', transform: `translate(${X} ${Y}) scale(${BIGGER}) translate(${-X} ${-Y})` }),
    name('still here'),
  ],
};

/** The paper for one year. The sheet of 1908 is the real one. */
export const drawSheet = (id: SheetId | 'today', evidence: Evidence): Element =>
  id === 'admiralty'
    ? h('img', { src: CHART.src, alt: CHART.alt, width: 510, height: 250, class: 'scan' })
    : s(
        'svg',
        { viewBox: Object.values(BOX).join(' '), class: 'map coral', role: 'img', 'aria-label': 'Map of the sea west of New Caledonia' },
        s('rect', { ...BOX, class: 'sea' }),
        s('path', { d: evidence.reefs, class: 'reefs' }),
        s('path', { d: evidence.land, class: 'land' }),
        s('text', { x: 440, y: 318, class: 'place' }, 'New Caledonia'),
        s('text', { x: 350, y: 60, class: 'place' }, 'Coral Sea'),
        s('circle', { cx: X, cy: Y, r: 26, class: 'spot' }),
        ...DRAWN[id](evidence),
      );
