// The reconstruction: the grid as one heavy wheel, and the delay that grows and shrinks with it.
import { continueButton, heading, table } from '../parts';
import { a, calm, h, sharpCanvas } from '../ui';
import { type Chapter, ENTSOE } from './case';
import { CEASED, dateText, FAST, lateAt, RESTORED, SLOW, span } from './model';

// Seconds of each act.
const STEADY = 3.4;
const LOSS = 6.5;
const GAIN = 4.5;
const REST = 1.2;
const TOTAL = STEADY + LOSS + GAIN + REST;

const CAPTIONS: [number, string, string][] = [
  [0, 'Any normal day', 'Thousands of generators push one huge wheel, and everybody who switches something on brakes it. Push and brake are equal: 50 turns a second.'],
  [STEADY, 'Mid-January to 8 March 2018', `A little less energy goes in than comes out. The wheel keeps turning, at ${SLOW} instead of 50. The clocks count along and fall behind.`],
  [STEADY + LOSS, 'March 2018', `The gap is closed, and the operators give the missing energy back. At ${FAST} on average, the clocks slowly catch up.`],
  [STEADY + LOSS + GAIN, '3 April 2018', 'Back on time, all by themselves. Anybody who had corrected the oven by hand was now minutes ahead.'],
];

const dayAt = (t: number): number =>
  t < STEADY ? 0 : t < STEADY + LOSS ? ((t - STEADY) / LOSS) * CEASED : Math.min(RESTORED, CEASED + ((t - STEADY - LOSS) / GAIN) * (RESTORED - CEASED));

const drawScene = (c: CanvasRenderingContext2D, w: number, hh: number, t: number): void => {
  const small = w < 560;
  const day = dayAt(t);
  const late = lateAt(day);
  const losing = t >= STEADY && day < CEASED;
  const gaining = day >= CEASED && day < RESTORED;
  const font = (size: number, bold = false): string => `${bold ? 700 : 400} ${size}px "Zilla Slab", serif`;
  c.fillStyle = '#e6ebe4';
  c.fillRect(0, 0, w, hh);

  // The wheel. The grey spoke turns at an exact 50, the red one is the real grid; the lag is hugely exaggerated.
  const R = Math.min(hh * 0.25, w * 0.16);
  const cx = w * 0.5;
  const cy = R + 16;
  const turn = t * 2.4;
  const real = turn - (late / 360) * 1.9;
  c.lineWidth = R * 0.2;
  c.strokeStyle = '#4b5a7a';
  c.beginPath();
  c.arc(cx, cy, R, 0, 7);
  c.stroke();
  c.lineWidth = 2;
  c.strokeStyle = '#4b5a7a';
  for (let i = 0; i < 8; i++) {
    const at = real + (i * Math.PI) / 4;
    c.beginPath();
    c.moveTo(cx, cy);
    c.lineTo(cx + Math.cos(at) * R, cy + Math.sin(at) * R);
    c.stroke();
  }
  const spoke = (at: number, ink: string, wide: number, dash: number[]): void => {
    c.setLineDash(dash);
    c.strokeStyle = ink;
    c.lineWidth = wide;
    c.beginPath();
    c.moveTo(cx, cy);
    c.lineTo(cx + Math.cos(at) * R * 1.12, cy + Math.sin(at) * R * 1.12);
    c.stroke();
    c.setLineDash([]);
  };
  spoke(turn, '#17655f', 3, [5, 4]);
  spoke(real, '#b4232a', 5, []);
  c.fillStyle = '#1b2426';
  c.beginPath();
  c.arc(cx, cy, R * 0.12, 0, 7);
  c.fill();

  // Energy in on the left, out on the right.
  const stream = (x0: number, x1: number, size: number, ink: string): void => {
    c.strokeStyle = ink;
    c.lineWidth = R * size;
    c.setLineDash([R * 0.3, R * 0.14]);
    c.lineDashOffset = -t * R * 0.9;
    c.beginPath();
    c.moveTo(x0, cy);
    c.lineTo(x1, cy);
    c.stroke();
    c.setLineDash([]);
  };
  stream(w * 0.04, cx - R * 1.25, losing ? 0.26 : gaining ? 0.5 : 0.4, '#17655f');
  stream(cx + R * 1.25, w * 0.96, 0.4, '#b98f41');
  c.fillStyle = '#1b2426';
  c.font = font(small ? 14 : 17, true);
  c.textAlign = 'left';
  c.fillText('Energy in', w * 0.04, cy - R * 0.42);
  c.textAlign = 'right';
  c.fillText('Energy out', w * 0.96, cy - R * 0.42);

  // The delay, day by day.
  const left = w * 0.04;
  const right = w * 0.96;
  const base = hh - (small ? 24 : 28);
  const top = cy + R * 1.2 + (small ? 30 : 38);
  const X = (d: number): number => left + (d / RESTORED) * (right - left);
  const Y = (seconds: number): number => base - (seconds / 380) * (base - top);
  c.strokeStyle = '#1b242655';
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(left, base);
  c.lineTo(right, base);
  c.stroke();
  c.font = font(small ? 13 : 15);
  c.fillStyle = '#47565a';
  c.textAlign = 'left';
  c.fillText(small ? '15 Jan' : '15 January', left, hh - 7);
  c.textAlign = 'center';
  c.fillText('8 March', X(CEASED), hh - 7);
  c.textAlign = 'right';
  c.fillText('3 April', right, hh - 7);
  c.strokeStyle = '#b4232a';
  c.fillStyle = '#b4232a22';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(X(0), base);
  if (day > CEASED) c.lineTo(X(CEASED), Y(lateAt(CEASED)));
  c.lineTo(X(day), Y(late));
  c.stroke();
  c.lineTo(X(day), base);
  c.fill();
  c.fillStyle = '#b4232a';
  c.beginPath();
  c.arc(X(day), Y(late), 5, 0, 7);
  c.fill();
  c.fillStyle = '#1b2426';
  c.textAlign = 'left';
  c.font = `700 ${small ? 15 : 19}px "Courier Prime", monospace`;
  c.fillText(`${dateText(day)}: ${late < 1 ? 'on time' : `${span(late)} late`}`, left, top - (small ? 8 : 12));
};

export const film: Chapter = (sheet, _file, next) => {
  let t = 0;
  let frame = 0;
  let last = 0;
  const canvas = h('canvas', {
    class: 'scene grid-film',
    role: 'img',
    'aria-label': 'A wheel driven by energy in and braked by energy out. Too little goes in, the wheel lags and the delay of the clocks grows to six minutes, then it shrinks back to zero.',
  });
  const when = h('b');
  const what = h('span');
  const view = sharpCanvas(canvas, (c, w, hh) => drawScene(c, w, hh, t));
  const caption = (): void => {
    const [, title, text] = CAPTIONS.findLast(([from]) => t >= from) ?? CAPTIONS[0]!;
    if (when.textContent !== title) when.textContent = title;
    if (what.textContent !== text) what.textContent = text;
  };
  const end = (): void => {
    cancelAnimationFrame(frame);
    t = TOTAL;
    caption();
    view.redraw();
    skip.remove();
  };
  const step = (now: number): void => {
    t += Math.min(0.1, (now - last) / 1000);
    last = now;
    caption();
    view.redraw();
    if (t >= TOTAL) end();
    else frame = requestAnimationFrame(step);
  };
  const skip = h('button', { type: 'button', class: 'quiet', onclick: end }, 'Skip the film');

  sheet.append(
    heading(
      'What really happened',
      'The dashed spoke turns at an exact 50, the red one is the real grid. The lag between them is drawn far bigger than it was. The curve is our own model, made from the averages that ENTSO-E published.',
    ),
    h('figure', { class: 'film' }, canvas, h('figcaption', {}, when, what)),
    skip,
    h(
      'div',
      { class: 'facts' },
      table(
        '',
        ['Published by ENTSO-E', ''],
        ['Countries in the affected area', '25'],
        ['Average beat, mid-January to 6 March', '49.996 Hz'],
        ['Energy missing by 6 March', '113 GWh'],
        ['Delay of grid-controlled clocks', 'close to 6 min'],
        ['Average beat in March, to catch up', '50.01 Hz'],
        ['Clocks back on time', '3 April 2018'],
      ),
    ),
    h(
      'p',
      {},
      'Why was energy missing? ENTSO-E traced the gap to one control area, Serbia and Kosovo, where a political disagreement had left it open who had to cover it. Arguments like that happen. The mechanism is what stole the time, so this file accuses a mechanism and not a country or its people.',
    ),
    h(
      'p',
      {},
      'Read it at the source: ',
      a(ENTSOE.march6, '6 March'),
      ', ',
      a(ENTSOE.march8, '8 March'),
      ' and ',
      a(ENTSOE.april3, '3 April 2018'),
      '.',
    ),
    continueButton('Get my result', next),
  );
  if (calm()) end();
  else {
    last = performance.now();
    frame = requestAnimationFrame(step);
  }
  return () => {
    cancelAnimationFrame(frame);
    view.stop();
  };
};
