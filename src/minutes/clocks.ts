// Chapter 1: six clocks in one flat, the same moment every morning.
import { tick } from '../audio';
import { continueButton, finding, heading, hint } from '../parts';
import { question } from '../question';
import { calm, h } from '../ui';
import type { Chapter } from './case';
import { dial, digital, type Face } from './faces';
import { dateText, lateAt, REPORT } from './model';

const MORNING = 7.5 * 3600;
const RUN_S = 9;

type Clock = { name: string; about: string; mains: boolean; face: () => Face };
const CLOCKS: Clock[] = [
  { name: 'Phone', about: 'digital, new, battery', mains: false, face: () => digital('phone') },
  { name: 'Oven', about: 'digital, new, plugged in', mains: true, face: () => digital('oven') },
  { name: 'Wall clock', about: 'dial, old, battery', mains: false, face: () => dial('wall') },
  { name: 'Clock radio', about: 'digital, old, plugged in', mains: true, face: () => digital('radio') },
  { name: 'Wristwatch', about: 'dial, new, battery', mains: false, face: () => dial('watch') },
  { name: 'Heating timer', about: 'dial, old, wired in', mains: true, face: () => dial('timer') },
];

export const clocks: Chapter = (sheet, file, next) => {
  const { findings } = file;
  const picked = new Set<Clock>();
  let day = 0;
  let frame = 0;
  let ran = false;
  let checked = false;

  const cards = CLOCKS.map((clock) => {
    const face = clock.face();
    const card = h(
      'button',
      {
        type: 'button',
        class: 'clock-card',
        'aria-pressed': 'false',
        disabled: true,
        onclick: () => {
          if (checked) return;
          if (!picked.delete(clock)) picked.add(clock);
          card.setAttribute('aria-pressed', String(picked.has(clock)));
          check.disabled = picked.size === 0;
          tick();
        },
      },
      face.el,
      h('b', {}, clock.name),
      h('small', {}, clock.about),
    );
    return { clock, face, card };
  });
  const when = h('b');
  const note = h('span');

  const draw = (): void => {
    for (const { clock, face } of cards) face.set(MORNING - (clock.mains ? lateAt(day) : 0));
    when.textContent = `${dateText(day)} 2018, 7:30 in the morning. `;
    slider.value = String(day);
    slider.setAttribute('aria-valuetext', dateText(day));
    if (checked) return;
    const open = ran && day >= REPORT - 1;
    for (const { card } of cards) card.disabled = !open;
    note.textContent = open ? 'Tap every clock that is wrong.' : day < 2 ? 'All six agree.' : 'Keep watching.';
  };
  const stop = (): void => cancelAnimationFrame(frame);
  const run = (): void => {
    stop();
    tick();
    if (calm()) {
      day = REPORT;
      ran = true;
      return draw();
    }
    if (day >= REPORT) day = 0;
    let last = performance.now();
    const step = (now: number): void => {
      day = Math.min(REPORT, day + Math.min(0.1, (now - last) / 1000) * (REPORT / RUN_S));
      last = now;
      if (day >= REPORT) ran = true;
      draw();
      if (day < REPORT) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  };
  const slider = h('input', {
    type: 'range',
    min: 0,
    max: REPORT,
    step: 1,
    value: 0,
    'aria-label': 'Date, 15 January to 6 March 2018',
    oninput: () => {
      stop();
      day = Number(slider.value);
      if (day >= REPORT) ran = true;
      draw();
    },
  });

  const check = h(
    'button',
    {
      class: 'main',
      type: 'button',
      disabled: true,
      onclick: () => {
        stop();
        day = REPORT;
        draw();
        checked = true;
        const errors = CLOCKS.filter((c) => c.mains !== picked.has(c)).length;
        findings.clockErrors = errors;
        for (const { clock, card } of cards) {
          card.disabled = true;
          card.classList.add(clock.mains ? 'late' : 'fine');
          card.append(h('i', {}, clock.mains ? '6 min late' : 'right'));
        }
        note.textContent = `${errors ? `Not quite, ${errors} in the wrong group.` : 'Right.'} Three clocks are late, all by the same amount.`;
        check.remove();
        slot.append(ask);
        ask.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      },
    },
    'These are wrong',
  );
  const slot = h('div');
  const ask = question(
    'What do the three late clocks share?',
    [
      { text: 'They are old', why: 'The oven is new and late. The wall clock is old and right.' },
      { text: 'They are digital', why: 'The heating timer has a dial and is late. The phone is digital and right.' },
      { text: 'They get their power from the wall', right: true, why: 'Yes. Nothing else fits all six.' },
      { text: 'Somebody set them wrong', why: 'All six agreed on 15 January, and nobody touched them since.' },
    ],
    (wrong) => {
      findings.plugWrong = wrong;
      help.remove();
      sheet.append(
        finding(
          true,
          'The trail leads into the wall socket',
          h(
            'p',
            {},
            'Mains electricity swings back and forth 50 times a second. Many plugged-in clocks have no timekeeper of their own. They count those swings: 50 swings, one second. Battery clocks follow a small quartz crystal instead, and phones ask the network.',
          ),
          h('p', {}, 'So the thief did not have to visit every kitchen. One visit to the wire was enough. How far does that wire reach?'),
          continueButton('Ask the neighbours', next),
        ),
      );
    },
  );
  const help = hint(file, 'Compare with the phone. Then read the small print under the clocks: display, age, power.');

  sheet.append(
    heading(
      'Six clocks, one flat',
      'It is 15 January 2018 and every clock is right. Look at them at the same moment each morning for seven weeks.',
    ),
    h('div', { class: 'buttons' }, h('button', { type: 'button', class: 'start', onclick: run }, 'Let the weeks run'), check),
    slider,
    h('p', { class: 'readout' }, when, note),
    h('div', { class: 'clock-wall' }, ...cards.map(({ card }) => card)),
    slot,
    h(
      'p',
      { class: 'small' },
      'An example flat, not a real one. The delay is worked out from the average beat that the grid operators published.',
    ),
    help,
  );
  draw();
  return stop;
};
