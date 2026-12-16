// Chapter 2: travel-time circles on a paper map.
import { tick } from '../audio';
import type { Case, Chapter } from './case';
import { distanceKm, FJORD, type LatLon, missKm, project, type Station, unproject } from './geo';
import { circlePath, MAP_BOX, paperMap, pinShape } from './map';
import { continueButton, finding, heading, hint } from '../parts';
import { h, s } from '../ui';

const utc = (start: number): string => new Date(Date.UTC(2023, 8, 16, 12, 35, 0) + start * 1000).toISOString().slice(11, 19);

/** Sixteen minutes of one seismogram with a red line at the arrival. */
const trace = (file: Case, station: Station): SVGSVGElement => {
  const { start_s, interval_s, data } = file.evidence.traces;
  const all = data[station.code] ?? [];
  const from = Math.floor((-60 - start_s) / interval_s);
  const values = all.slice(from, from + Math.floor(1320 / interval_s));
  const d = values.map((v, i) => `${i ? 'L' : 'M'}${((i / values.length) * 200).toFixed(1)} ${(20 - v * 0.18).toFixed(1)}`);
  const at = (((station.arrival_s ?? 0) + 60) / 1320) * 200;
  return s(
    'svg',
    { viewBox: '0 0 200 40', class: 'trace', 'aria-hidden': 'true' },
    s('path', { d: d.join(''), class: 'wiggle' }),
    s('line', { x1: at, x2: at, y1: 2, y2: 38, class: 'pick' }),
  );
};

export const locate: Chapter = (sheet, file, next) => {
  const stations = file.evidence.stations.filter((st) => st.arrival_s !== undefined);
  const used = new Set<Station>();
  const map = paperMap(file.evidence.land);
  map.svg.setAttribute('aria-label', 'Map of the North Atlantic and the Arctic');
  let start = -150;
  let pin: LatLon = { lat: 55.5, lon: -37 };
  let moved = false;
  let done = false;

  const pinEl = pinShape();
  pinEl.setAttribute('tabindex', '0');
  pinEl.setAttribute('role', 'button');
  pinEl.setAttribute('aria-label', 'Pin for the source. Move it with the arrow keys.');
  const call = s('text', { x: 0, y: -48, class: 'call' }, 'drag me');
  pinEl.append(call);
  const dots = new Map(
    stations.map((st) => {
      const [x, y] = project(st);
      const dot = s(
        'g',
        { class: 'station', transform: `translate(${x} ${y})` },
        s('path', { d: 'M0 -9 8 6 -8 6Z' }),
        s('text', { y: st.code === 'II.ALE' ? -14 : 24 }, st.code.slice(3)),
      );
      return [st, dot] as const;
    }),
  );
  map.marks.append(...dots.values(), pinEl);

  const readout = h('p', { class: 'readout' });
  const timeText = h('strong');
  const clockInput = h('input', {
    type: 'range',
    min: -240,
    max: 240,
    step: 5,
    value: start,
    'aria-label': 'Time when the waves left the source',
    oninput: () => {
      start = Number(clockInput.value);
      update();
    },
  });
  const confirm = h('button', { class: 'main', type: 'button', disabled: true }, 'It came from here');

  const paths = new Map<Station, SVGPathElement>();
  const update = (): void => {
    timeText.textContent = `${utc(start)} UTC`;
    for (const st of stations) {
      let path = paths.get(st);
      if (!path) {
        path = s('path', { class: 'ring' });
        paths.set(st, path);
        map.circles.append(path);
      }
      path.style.display = used.has(st) ? '' : 'none';
      path.setAttribute('d', circlePath(st, start));
      dots.get(st)?.classList.toggle('on', used.has(st));
    }
    const [x, y] = project(pin);
    pinEl.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    if (moved) call.remove();
    if (done) return;
    const miss = missKm(pin, [...used], start);
    confirm.disabled = used.size < 3 || !moved;
    readout.textContent =
      used.size < 3
        ? `Draw at least three circles. You have ${used.size}.`
        : !moved
          ? 'Now drag the red pin to where the circles meet.'
          : `Your pin misses the circles by ${Math.round(miss)} km on average. ${miss < 60 ? 'That is a tight fit.' : miss < 200 ? 'Getting warm. Try the clock too.' : 'Keep looking.'}`;
  };

  const buttons = stations.map((st) => {
    const note = h('small', {}, `waves arrive ${utc(st.arrival_s ?? 0)}`);
    const button = h(
      'button',
      {
        type: 'button',
        class: 'record',
        'aria-pressed': 'false',
        onclick: () => {
          if (used.has(st)) used.delete(st);
          else used.add(st);
          button.setAttribute('aria-pressed', String(used.has(st)));
          tick();
          update();
        },
      },
      h('span', {}, h('b', {}, st.code.slice(3)), ` ${st.name}`),
      trace(file, st),
      note,
    );
    return button;
  });

  const place = (event: { clientX: number; clientY: number }): void => {
    const box = map.svg.getBoundingClientRect();
    const x = MAP_BOX.x + ((event.clientX - box.left) / box.width) * MAP_BOX.w;
    const y = MAP_BOX.y + ((event.clientY - box.top) / box.height) * MAP_BOX.h;
    const inside = (v: number, low: number, size: number): number => Math.min(low + size - 8, Math.max(low + 8, v));
    pin = unproject(inside(x, MAP_BOX.x, MAP_BOX.w), inside(y, MAP_BOX.y, MAP_BOX.h));
    moved = true;
    update();
  };
  let grab: { dx: number; dy: number } | null = null;
  pinEl.addEventListener('pointerdown', (event) => {
    if (done) return;
    event.preventDefault();
    pinEl.setPointerCapture(event.pointerId);
    const box = map.svg.getBoundingClientRect();
    const [x, y] = project(pin);
    grab = {
      dx: event.clientX - (box.left + ((x - MAP_BOX.x) / MAP_BOX.w) * box.width),
      dy: event.clientY - (box.top + ((y - MAP_BOX.y) / MAP_BOX.h) * box.height),
    };
  });
  // Some phones ignore `touch-action` on parts of a drawing and would scroll the page instead.
  pinEl.addEventListener('touchstart', (event) => event.preventDefault(), { passive: false });
  pinEl.addEventListener('pointermove', (event) => {
    if (grab) place({ clientX: event.clientX - grab.dx, clientY: event.clientY - grab.dy });
  });
  const release = (): void => {
    if (grab) tick();
    grab = null;
  };
  pinEl.addEventListener('pointerup', release);
  pinEl.addEventListener('pointercancel', release);
  pinEl.addEventListener('click', (event) => event.stopPropagation());
  pinEl.addEventListener('keydown', (event) => {
    const step = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }[event.key];
    if (!step || done) return;
    event.preventDefault();
    const [x, y] = project(pin);
    pin = unproject(x + step[0]!, y + step[1]!);
    moved = true;
    update();
  });
  map.svg.addEventListener('click', (event) => {
    if (!done) place(event);
  });

  confirm.addEventListener('click', () => {
    done = true;
    file.pin = pin;
    file.start = start;
    const off = distanceKm(pin, FJORD);
    file.findings.circles = used.size;
    file.findings.pinErrorKm = off;
    pinEl.removeAttribute('tabindex');
    clockInput.disabled = true;
    for (const b of buttons) b.disabled = true;
    const [x, y] = project(FJORD);
    const [px, py] = project(pin);
    map.marks.prepend(
      s('line', { x1: x, y1: y, x2: px, y2: py, class: 'miss' }),
      s('g', { class: 'truth', transform: `translate(${x} ${y})` }, s('path', { d: 'M-8 -8 8 8M8 -8 -8 8' })),
    );
    confirm.remove();
    help.remove();
    const near = off <= 400;
    readout.replaceWith(
      finding(
        near,
        near ? 'East Greenland' : 'Not quite. It was East Greenland',
        h(
          'p',
          {},
          `The cross marks the real source, an empty fjord at about 73° north. Your pin is ${Math.round(off)} km away from it.`,
        ),
        h(
          'p',
          {},
          'The circles never meet in one point, and that is honest. They assume 3.5 km per second everywhere, but the waves run faster through some rock than through other rock, and the arrivals are read off a noisy line. Even the best fit to these five lands about 135 km from the fjord. Anything within 250 km gets full marks here.',
        ),
        h('p', {}, 'It is one of the emptiest coasts on Earth. So who was there? Time to question the suspects.'),
        continueButton('Question the suspects', next),
      ),
    );
  });

  const help = hint(
    file,
    'Turn on all five circles. Move the clock to just after 12:35: that is where the rings come closest to sharing a crossing. Look at the east coast of Greenland.',
  );
  const controls = h(
    'div',
    { class: 'locate-side' },
    h('div', { class: 'recordings' }, ...buttons),
    h('label', { class: 'clock' }, h('span', {}, 'The waves left at ', timeText), clockInput),
    readout,
    confirm,
    help,
  );
  sheet.append(
    heading(
      'Find the place',
      'The waves crossed the Earth at roughly 3.5 km per second. Each station you pick draws a circle: the source was somewhere on it. Nobody knows when it happened either, so move the clock until the circles meet. Then pin the spot.',
    ),
    h('div', { class: 'locate' }, h('div', { class: 'map-box' }, map.svg), controls),
  );
  update();
  return () => {};
};

