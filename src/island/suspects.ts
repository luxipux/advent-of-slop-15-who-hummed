// Chapter 3: five suspects. Only the copies have no alibi.
import { lineUp, mug, type Suspect } from '../line-up';
import { quote, table } from '../parts';
import { a, h, sharpCanvas } from '../ui';
import { type Case, type Chapter, CHART, metres, SOURCE } from './case';
import { cellAt, type Grid, OUTLINE, SPOT } from './model';
import { type SuspectId, TRUTH } from './score';

export const SHAPES: Record<SuspectId, string> = {
  volcano: 'M10 90 38 40H62L90 90ZM44 34C40 24 50 22 46 10 58 16 54 24 58 34Z',
  erosion: 'M6 62C18 46 30 46 38 58 44 34 66 28 80 44 70 42 64 50 70 58 78 62 88 58 94 54V90H6Z',
  trap: 'M50 10 86 24V50C86 72 70 84 50 92 30 84 14 72 14 50V24ZM46 30V56H54V30ZM46 64V72H54V64Z',
  typo: 'M10 34H90V78H10ZM18 42V50H26V42ZM32 42V50H40V42ZM46 42V50H54V42ZM60 42V50H68V42ZM74 42V50H82V42ZM26 62V70H74V62Z',
  copies: 'M12 12H58V28H28V68H12ZM34 34H88V90H34ZM42 46V52H80V46ZM42 59V65H80V59ZM42 72V78H66V72Z',
};

/** The sea floor from west to east at one latitude. */
export const profile = (g: Grid, heights: Int16Array, lat: number): { lon: number; height: number }[] => {
  const start = cellAt(g, { lat, lon: g.west });
  return Array.from({ length: g.cols }, (_, i) => ({ lon: g.west + i * g.step, height: heights[start + i] ?? 0 })).slice(12, 80);
};

/** The section through the middle of the outline, drawn taller than it is. */
const section = (file: Case): { el: HTMLElement; stop: () => void } => {
  const g = file.evidence.depth;
  const line = profile(g, g.now, SPOT.lat);
  const canvas = h('canvas', {
    class: 'cut tall',
    role: 'img',
    'aria-label': 'Section through the sea from west to east. Under the island outline the sea floor is about two kilometres down.',
  });
  const { stop } = sharpCanvas(canvas, (c, w, hh) => {
    const [west, east] = [line[0]!.lon, line.at(-1)!.lon];
    const X = (lon: number): number => ((lon - west) / (east - west)) * w;
    const Y = (height: number): number => 30 - (height / 2700) * (hh - 36);
    c.fillStyle = '#b9d5d6';
    c.fillRect(0, Y(0), w, hh);
    c.fillStyle = '#b4232a26';
    c.fillRect(X(OUTLINE.west), Y(0), X(OUTLINE.east) - X(OUTLINE.west), hh);
    c.fillStyle = '#6d675c';
    c.beginPath();
    c.moveTo(0, hh);
    for (const { lon, height } of line) c.lineTo(X(lon), Y(height));
    c.lineTo(w, hh);
    c.fill();
    c.fillStyle = '#23408e';
    c.fillRect(0, Y(0) - 1, w, 2);
    c.font = '600 15px "Zilla Slab", serif';
    c.fillText('Sea level', 8, 20);
    c.fillStyle = '#1b2426';
    c.fillText('1 km down', 8, Y(-1000) - 5);
    c.fillRect(0, Y(-1000), 80, 1);
    c.fillStyle = '#b4232a';
    c.textAlign = 'center';
    c.fillText('the island', X(SPOT.lon), 20);
  });
  return {
    el: h('figure', {}, canvas, h('figcaption', {}, 'West to east through the outline. Sea floor of the GEBCO grid 2022, drawn much steeper than it is.')),
    stop,
  };
};

const heightAt = (file: Case, heights: 'old' | 'now', lat: number): string => {
  const g = file.evidence.depth;
  const height = g[heights][cellAt(g, { lat, lon: SPOT.lon })] ?? 0;
  return height > 0 ? `+${height} m` : `−${metres(height)}`;
};

const eos = (): HTMLElement => h('span', {}, 'In short, from ', a(SOURCE.eosCopy, 'the paper about the voyage, Eos, April 2013'));

const SUSPECTS: Suspect<Case, SuspectId>[] = [
  {
    id: 'volcano',
    face: () => mug('volcano', SHAPES.volcano),
    name: 'The sunken volcano',
    alibi: 'Yes, islands of mine do vanish sometimes. But then I leave a shoal under the waves, and not two kilometres of water.',
    look: 'The sea floor under the island, and a mountain next to it.',
    exhibit: (file) => {
      const cut = section(file);
      return {
        el: h(
          'div',
          {},
          cut.el,
          quote(
            'There is an underwater mountain less than 15 km to the west. Its summit lies 1,474 metres down.',
            h('span', {}, 'In short, from ', a(SOURCE.shom, 'the French hydrographic office SHOM, December 2012')),
          ),
        ),
        stop: cut.stop,
      };
    },
    why: 'The alibi holds. Even that mountain would have had to sink almost eleven metres a year since 1876. The scientists of the 2012 voyage know of no active volcanoes nearby that could explain such a thing.',
  },
  {
    id: 'erosion',
    face: () => mug('erosion', SHAPES.erosion),
    name: 'The waves',
    alibi: 'I eat sandbanks for breakfast. But I work at the surface. Further down I cannot even reach.',
    look: 'How far down the sand would have to go.',
    exhibit: ({ evidence: { facts } }) => ({
      el: h(
        'div',
        {},
        table(
          '',
          ['Inside the outline', 'Depth'],
          ['Shallowest point in the 2022 grid', metres(facts.outline_shallowest_m)],
          ['Deepest point in the 2022 grid', metres(facts.outline_deepest_m)],
        ),
        quote('An island worn down by waves is unlikely. The sea there is more than 1,400 metres deep.', eos()),
      ),
    }),
    why: 'The alibi holds. Waves can flatten a sandbank, but they leave its foot standing close to the surface. Here the foot is missing too.',
  },
  {
    id: 'trap',
    face: () => mug('trap', SHAPES.trap),
    name: 'The map trap',
    alibi: 'Some street maps hide a fake street to catch thieves, I admit that. But who would hide a fake rock from sailors? And sign it with a ship’s name?',
    look: 'The island on the Admiralty chart of 1908. Read what stands next to it.',
    exhibit: () => ({
      el: h(
        'div',
        {},
        h('img', { src: CHART.src, alt: CHART.alt, width: 510, height: 250, class: 'scan' }),
        quote(
          'Fake details against copying are not standard practice on nautical charts. They would make sailors trust the charts less.',
          h('span', {}, 'In short, from the Australian Hydrographic Service in 2012, ', a(SOURCE.blog, 'on the GeoGarage blog')),
        ),
      ),
    }),
    why: 'The alibi holds. A trap would keep quiet about itself. This chart names its witness: the Velocity, 1876. The mapmaker believed somebody.',
  },
  {
    id: 'typo',
    face: () => mug('typo', SHAPES.typo),
    name: 'The computer typo',
    alibi: 'Blame the keyboard, sure. When this island first went on paper, nobody owned one.',
    look: 'The position, before and after computers.',
    exhibit: () => ({
      el: h(
        'div',
        {},
        table(
          '',
          ['Source', 'South', 'East'],
          ['Directory for sailors, 1879', '19°07′ to 19°20′', '159°57′'],
          ['GEBCO world grid, 2008', '19°08′ to 19°17′', '159°55′ to 159°56′'],
        ),
        h(
          'p',
          { class: 'small' },
          'The directory after ',
          a(SOURCE.guardian, 'The Guardian, November 2012'),
          ', the grid from its 13 land points. One minute is a little less than two kilometres.',
        ),
      ),
    }),
    why: 'The alibi holds. The computer put the island almost exactly where the paper had it. Whether the sailors of 1876 noted their own position correctly is another question, and nobody can answer it any more.',
  },
  {
    id: 'copies',
    face: () => mug('copies', SHAPES.copies),
    name: 'The copies',
    alibi: 'The paper chart, the shoreline file, the depth grid, the web map: so many witnesses, and all of them agree. How could all of us be wrong?',
    look: 'One of these witnesses claims to know the depth of the sea. Compare it with the newer grid.',
    exhibit: (file) => ({
      el: h(
        'div',
        {},
        table(
          '',
          ['On the island', 'Grid of 2008', 'Grid of 2022'],
          ...([['North', -19.15], ['Middle', -19.2167], ['South', -19.2667]] as const).map(([name, lat]) => [
            name,
            heightAt(file, 'old', lat),
            heightAt(file, 'now', lat),
          ]),
        ),
        quote('The island in the depth and satellite data was no independent evidence. It came out of a faulty digital shoreline.', eos()),
      ),
    }),
    why: 'The alibi falls apart. Nobody ever measured one metre above the sea there. That number came along with a coastline out of another file. They all agree because they copied from each other.',
  },
];

export const suspects: Chapter = lineUp({
  suspects: SUSPECTS,
  truth: TRUTH,
  stamps: (file) => file.findings.stamps,
  title: 'Question the suspects',
  task: 'Each of them has a story. Check it against the exhibit, then use a stamp. Confirmed means they are off the hook.',
  hint: 'Four of them can show you why they did not do it. The fifth only says that everybody else says the same.',
  closing: 'Copies, then. But a copy needs something to copy from. Follow the papers back to the very first one.',
  button: 'Follow the papers',
});
