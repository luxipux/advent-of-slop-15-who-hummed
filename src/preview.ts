// ?preview=1: one fixed frame of 1200 by 630 for the share picture. No timers, no sound.
import { drawWave } from './charts';
import type { Evidence } from './data';
import { FJORD, project } from './geo';
import { circlePath, paperMap } from './map';
import { mugshot } from './suspects';
import { h, s, sharpCanvas } from './ui';

export const preview = (app: HTMLElement, evidence: Evidence): void => {
  document.documentElement.classList.add('preview');
  const map = paperMap(evidence.land);
  for (const st of evidence.stations) {
    if (st.arrival_s === undefined) continue;
    const [x, y] = project(st);
    map.circles.append(s('path', { class: 'ring', d: circlePath(st, 15) }));
    map.marks.append(
      s('g', { class: 'station on', transform: `translate(${x} ${y})` }, s('path', { d: 'M0 -9 8 6 -8 6Z' })),
    );
  }
  const [x, y] = project(FJORD);
  map.marks.append(s('text', { x, y: y + 22, class: 'question' }, '?'));
  map.svg.setAttribute('viewBox', '-235 -215 430 410');
  const canvas = h('canvas', { class: 'wave' });
  app.replaceChildren(
    h(
      'div',
      { class: 'frame' },
      h(
        'div',
        { class: 'frame-text' },
        h('h1', {}, 'Who Hummed?'),
        h('p', {}, 'In September 2023 the Earth hummed one note for nine days. Solve the case with the real evidence.'),
        canvas,
      ),
      h('div', { class: 'frame-map' }, map.svg),
      h(
        'div',
        { class: 'frame-card' },
        mugshot('volcano'),
        h('b', {}, 'The volcano'),
        h('span', { class: 'stamp confirmed' }, 'Alibi confirmed'),
      ),
    ),
  );
  sharpCanvas(canvas, (c, w, hh) => drawWave(c, w, hh, evidence.hum, '#e2ab2f'));
};
