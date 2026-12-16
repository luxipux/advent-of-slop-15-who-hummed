// Chapter 1: hear the planet, then mark where the hum begins.
import { playHum, stopHum } from './recording';
import type { Chapter } from './case';
import { spectrumPicture } from './charts';
import { DAYS, FIRST_DAY, SECONDS_PER_DAY, START_OF_HUM } from './data';
import { continueButton, finding, heading, hint } from '../parts';
import { h, sharpCanvas } from '../ui';

const LAST_DAY = FIRST_DAY + DAYS;
const NOTE_MHZ = 10.87;

export const dayText = (day: number): string => {
  const hours = Math.round((day % 1) * 24);
  return `${Math.floor(day) + (hours === 24 ? 1 : 0)} September, ${String(hours % 24).padStart(2, '0')}:00`;
};

export const listen: Chapter = (sheet, file, next) => {
  const { evidence, findings } = file;
  const picture = spectrumPicture(evidence);
  const { rows, f0, df } = evidence.spectrum;
  let shown = FIRST_DAY; // how far the strip has been played
  let head: number | null = null;
  let mark: number | null = null;
  let done = false;
  let only = false;
  let frame = 0;

  const canvas = h('canvas', {
    class: 'strip',
    role: 'slider',
    tabindex: '0',
    'aria-label': 'Strip of the recording. Use the arrow keys to mark the moment the hum starts.',
    'aria-valuemin': FIRST_DAY,
    'aria-valuemax': LAST_DAY,
    'aria-valuenow': FIRST_DAY,
  });
  const left = 40;
  const bottom = 24;
  const x = (day: number, w: number): number => left + ((day - FIRST_DAY) / DAYS) * (w - left);

  const strip = sharpCanvas(canvas, (c, w, hh) => {
    const tall = hh - bottom;
    const high = f0 + df * (rows - 0.5);
    const low = f0 - df * 0.5;
    const y = (mHz: number): number => ((high - mHz) / (high - low)) * tall;
    c.fillStyle = '#dfe3da';
    c.fillRect(left, 0, w - left, tall);
    const part = (shown - FIRST_DAY) / DAYS;
    if (part > 0) {
      c.imageSmoothingEnabled = true;
      c.drawImage(picture, 0, 0, picture.width * part, rows, left, 0, (w - left) * part, tall);
    }
    c.font = '13px "Courier Prime", monospace';
    c.fillStyle = '#3c4a4d';
    c.textAlign = 'right';
    for (const f of [5, 10, 15, 20]) c.fillText(String(f), left - 6, Math.min(tall - 2, Math.max(11, y(f) + 4)));
    c.textAlign = 'center';
    const every = w < 560 ? 2 : 1;
    for (let day = FIRST_DAY; day < LAST_DAY; day++) {
      c.fillStyle = '#1b242633';
      c.fillRect(x(day, w), tall, 1, 5);
      c.fillStyle = '#3c4a4d';
      if ((day - FIRST_DAY) % every === 0) c.fillText(String(day), x(day + 0.5, w), hh - 5);
    }
    if (head !== null) {
      c.fillStyle = '#ffffff';
      c.fillRect(x(head, w) - 1, 0, 2, tall);
    }
    if (done) {
      c.strokeStyle = '#ffffff';
      c.setLineDash([4, 4]);
      c.strokeRect(x(START_OF_HUM, w), y(NOTE_MHZ) - 9, w - x(START_OF_HUM, w) - 1, 18);
      c.setLineDash([]);
    }
    if (mark !== null) {
      const at = x(mark, w);
      c.fillStyle = '#e8474f';
      c.fillRect(at - 1.5, 0, 3, tall);
      c.beginPath();
      c.moveTo(at - 9, 0);
      c.lineTo(at + 9, 0);
      c.lineTo(at, 13);
      c.fill();
    }
  });

  const play = (from: number, to: number): void => {
    cancelAnimationFrame(frame);
    playHum(from, to, only);
    const began = performance.now();
    const step = (now: number): void => {
      const day = from + Math.max(0, now - began) / 1000 / SECONDS_PER_DAY;
      if (day >= to) {
        head = null;
        shown = Math.max(shown, to);
      } else {
        head = day;
        shown = Math.max(shown, day);
        frame = requestAnimationFrame(step);
      }
      strip.redraw();
    };
    frame = requestAnimationFrame(step);
  };

  const readout = h('p', { class: 'readout' }, 'Tap the strip where the hum begins.');
  const confirm = h('button', { class: 'main', type: 'button', disabled: true }, 'The hum starts here');
  const setMark = (day: number): void => {
    if (done) return;
    mark = Math.min(LAST_DAY, Math.max(FIRST_DAY, day));
    shown = LAST_DAY;
    confirm.disabled = false;
    readout.textContent = `Your mark: ${dayText(mark)} UTC`;
    canvas.setAttribute('aria-valuenow', mark.toFixed(2));
    canvas.setAttribute('aria-valuetext', dayText(mark));
    strip.redraw();
  };
  canvas.addEventListener('click', (event) => {
    const box = canvas.getBoundingClientRect();
    setMark(FIRST_DAY + ((event.clientX - box.left - left) / (box.width - left)) * DAYS);
  });
  canvas.addEventListener('keydown', (event) => {
    const move = { ArrowLeft: -1, ArrowRight: 1, PageDown: -24, PageUp: 24 }[event.key];
    if (move === undefined) return;
    event.preventDefault();
    setMark((mark ?? 18) + move / 24);
  });

  const player = h(
    'div',
    { class: 'buttons' },
    h('button', { type: 'button', onclick: () => play(FIRST_DAY, LAST_DAY) }, 'Play all 12 days'),
    h('button', { type: 'button', onclick: () => play(15, 16) }, 'Only 15 Sept'),
    h('button', { type: 'button', onclick: () => play(17, 18) }, 'Only 17 Sept'),
    h(
      'label',
      { class: 'check' },
      h('input', {
        type: 'checkbox',
        onchange: (event) => {
          only = (event.target as HTMLInputElement).checked;
        },
      }),
      'Filter out everything but the note',
    ),
  );

  const finish = (): void => {
    done = true;
    const error = mark === null ? null : Math.abs(mark - START_OF_HUM) * 24;
    findings.onsetErrorH = error;
    confirm.remove();
    help.remove();
    strip.redraw();
    const body = [
      h(
        'p',
        {},
        error === null
          ? ''
          : error <= 6
            ? 'Your mark is within a few hours of the truth. '
            : `Your mark is about ${error < 48 ? `${Math.round(error)} hours` : `${Math.round(error / 24)} days`} off. `,
        'The first waves left their source around 12:35 UTC on 16 September 2023. The single yellow line that follows is one note, at 10.87 millihertz: one beat every 92 seconds.',
      ),
      h(
        'p',
        {},
        'You heard it 40,000 times faster than it happened, so 92 seconds became 435 beats per second. That is almost a concert A (440).',
      ),
      h(
        'table',
        { class: 'records' },
        h('caption', {}, 'The same note, measured at six stations (16 to 25 September)'),
        ...evidence.stations.map((st) =>
          h('tr', {}, h('td', {}, st.code), h('td', {}, st.name), h('td', {}, `${st.tone_mHz.toFixed(2)} mHz`)),
        ),
      ),
    ];
    readout.replaceWith(
      finding(
        error !== null && error <= 18,
        'One note, all over the world',
        ...body,
        continueButton('Find out where it came from', next),
      ),
    );
  };
  confirm.addEventListener('click', finish);

  const help = hint(
    file,
    'Look at the height of 11 on the left scale. The line there is dark at first, then turns yellow and stays. Short vertical flashes are ordinary earthquakes.',
  );
  sheet.append(
    heading(
      'Listen to the planet',
      'This is the ground moving in Alert, Arctic Canada, from 14 to 25 September 2023. Twelve days in 26 seconds. One note joins in and refuses to leave. Mark the moment it starts.',
    ),
    h(
      'figure',
      { class: 'strip-box' },
      canvas,
      h('figcaption', {}, 'Pitch (millihertz) by day of September. Brighter is louder. Thumps and flashes are earthquakes.'),
    ),
    player,
    readout,
    confirm,
    help,
  );
  play(FIRST_DAY, LAST_DAY);

  return () => {
    cancelAnimationFrame(frame);
    stopHum();
    strip.stop();
  };
};
