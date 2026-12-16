// Chapter 3: drag the first day until the missing beats add up to the delay.
import { tick } from '../audio';
import { continueButton, finding, heading, hint } from '../parts';
import { a, h, sharpCanvas } from '../ui';
import { type Chapter, ENTSOE } from './case';
import { digital } from './faces';
import { playMains, stopMains } from './mains';
import { dateText, lostSeconds, NOMINAL, REPORT, SLOW, span } from './model';

const MAX = 95; // days before 6 March: 1 December
const NOON = 12 * 3600;

export const days: Chapter = (sheet, file, next) => {
  const { findings } = file;
  let length = 8;

  const oven = digital('oven');
  const phone = digital('phone');
  const readout = h('p', { class: 'readout' });
  const canvas = h('canvas', {
    class: 'delay',
    role: 'img',
    'aria-label': 'A line that grows from zero on the first day to the delay on 6 March, and a dashed line at six minutes',
  });
  const chart = sharpCanvas(canvas, (c, w, hh) => {
    const left = 12;
    const right = w - 12;
    const top = 8;
    const base = hh - 26;
    const X = (back: number): number => right - (back / MAX) * (right - left);
    const Y = (seconds: number): number => base - (seconds / 680) * (base - top);
    c.font = '15px "Courier Prime", monospace';
    c.lineWidth = 1;
    for (const [back, name] of [[95, 'Dec'], [64, 'Jan'], [33, 'Feb'], [5, '']] as const) {
      c.strokeStyle = '#1b242633';
      c.beginPath();
      c.moveTo(X(back), top);
      c.lineTo(X(back), base);
      c.stroke();
      c.fillStyle = '#47565a';
      c.textAlign = 'left';
      c.fillText(name, X(back), hh - 8);
    }
    c.textAlign = 'right';
    c.fillText('6 March', right, hh - 8);
    const late = lostSeconds(length);
    c.strokeStyle = '#23408e';
    c.fillStyle = '#23408e24';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(X(length), base);
    c.lineTo(right, Y(late));
    c.stroke();
    c.lineTo(right, base);
    c.fill();
    c.fillStyle = '#23408e';
    for (const [x, y] of [[X(length), base], [right, Y(late)]] as const) {
      c.beginPath();
      c.arc(x, y, 6, 0, 7);
      c.fill();
    }
    c.strokeStyle = '#b4232a';
    c.fillStyle = '#b4232a';
    c.setLineDash([7, 5]);
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(left, Y(360));
    c.lineTo(right, Y(360));
    c.stroke();
    c.setLineDash([]);
    c.textAlign = 'left';
    c.fillText('6 minutes late', left + 4, Y(360) - 8);
  });

  const draw = (): void => {
    const late = lostSeconds(length);
    oven.set(NOON - late);
    phone.set(NOON);
    readout.replaceChildren(
      h('b', {}, `If it began on ${dateText(REPORT - length)}`),
      `, ${length} days before the report, the oven is ${span(late)} late.`,
    );
    slider.setAttribute('aria-valuetext', `${dateText(REPORT - length)}, ${span(late)} late`);
    chart.redraw();
  };
  // Dragging to the left moves the first day back in time, as on the chart.
  const slider = h('input', {
    type: 'range',
    min: -MAX,
    max: -1,
    value: -length,
    'aria-label': 'First day of the trouble',
    oninput: () => {
      length = -Number(slider.value);
      draw();
    },
  });

  const confirm = h(
    'button',
    {
      class: 'main',
      type: 'button',
      onclick: () => {
        tick();
        findings.days = length;
        const near = Math.abs(length - REPORT) <= 7;
        slider.disabled = true;
        confirm.remove();
        help.remove();
        stopMains();
        sheet.append(
          finding(
            near,
            near ? `${dateText(REPORT - length)}. That fits` : 'The sum says mid-January',
            h(
              'p',
              {},
              near
                ? 'You worked out the first day from nothing but a slow oven. ENTSO-E gives the same answer: it had been going on since mid-January. '
                : `You said ${dateText(REPORT - length)}, which would make the clocks ${span(lostSeconds(length))} late. ENTSO-E reported “close to six minutes”, and said it had been going on since mid-January. `,
              a(ENTSOE.march6, 'Read it at ENTSO-E'),
              '.',
            ),
            h(
              'p',
              {},
              `A beat of ${SLOW} instead of ${NOMINAL} means one swing missing every 250 seconds. That is ${lostSeconds(1).toFixed(1)} seconds a day. Nobody notices one such day. Everybody notices fifty.`,
            ),
            continueButton('Question the suspects', next),
          ),
        );
      },
    },
    'It began on this day',
  );
  const help = hint(file, 'Pull the first day back until the blue line meets the red one on 6 March.');
  const hum = (hz: number): HTMLElement => h('button', { type: 'button', onclick: () => playMains(hz, 2.6) }, `Hear ${hz} hertz`);

  sheet.append(
    heading(
      'When did it begin?',
      'On 6 March 2018 the grid operators reported clocks “close to six minutes” late. They also published the beat: on average ',
      h('b', {}, `${SLOW} swings a second`),
      `, where ${NOMINAL} are expected. Drag the first day back until the sum fits.`,
    ),
    h(
      'div',
      { class: 'pair' },
      h('figure', {}, phone.el, h('figcaption', {}, 'Phone, noon on 6 March')),
      h('figure', {}, oven.el, h('figcaption', {}, 'Oven, the same moment')),
    ),
    canvas,
    slider,
    readout,
    h('div', { class: 'buttons' }, confirm, hum(NOMINAL), hum(SLOW)),
    h(
      'p',
      { class: 'small' },
      'Cannot hear a difference between the two? Nobody can. (Overtones are added, because small speakers cannot play a tone this deep.)',
    ),
    help,
  );
  draw();
  return () => {
    stopMains();
    chart.stop();
  };
};
