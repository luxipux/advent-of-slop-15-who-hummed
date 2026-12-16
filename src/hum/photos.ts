// Chapter 4: the same fjord before and after, with a slider. Taps mark what changed.
import { tick } from '../audio';
import type { Chapter } from './case';
import { continueButton, finding, heading, hint } from '../parts';
import { h, s } from '../ui';

type Point = [number, number];
// Image coordinates, 1350 x 900.
const GLACIER: Point[] = [[572, 505], [612, 538], [640, 580], [652, 640], [652, 710], [662, 790]];
const EDGE_14: Point[] = [[0, 645], [85, 575], [170, 460], [270, 345], [300, 338], [365, 382], [400, 335], [455, 235], [540, 190], [660, 240], [695, 275], [775, 200], [900, 130], [1030, 130], [1070, 170], [1160, 180], [1200, 110], [1275, 0]];
const EDGE_17: Point[] = [[0, 635], [110, 545], [230, 390], [330, 290], [405, 335], [480, 205], [560, 155], [650, 185], [722, 247], [800, 175], [930, 95], [1070, 87], [1115, 122], [1200, 130], [1290, 0]];
const NORTH: Point[] = [[0, 345], [75, 330], [120, 215], [230, 130], [330, 100], [480, 105], [570, 45], [640, 42], [900, 5], [1290, 0]];
const SOUTH: Point[] = [[0, 765], [140, 680], [210, 675], [330, 570], [370, 495], [410, 495], [450, 530], [600, 505], [710, 450], [860, 470], [970, 445], [1160, 395], [1280, 330], [1350, 325]];

const toLine = ([px, py]: Point, line: Point[]): number =>
  Math.min(
    ...line.slice(1).map(([bx, by], i) => {
      const [ax, ay] = line[i]!;
      const t = Math.min(1, Math.max(0, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
      return Math.hypot(px - ax - t * (bx - ax), py - ay - t * (by - ay));
    }),
  );
const heightAt = (x: number, line: Point[]): number => {
  const i = Math.max(1, line.findIndex(([px]) => px >= x));
  const [ax, ay] = line[i - 1]!;
  const [bx, by] = line[i] ?? [ax + 1, ay];
  return ay + ((x - ax) / (bx - ax || 1)) * (by - ay);
};

export type Spot = 'glacier' | 'water' | 'shade' | 'shadow' | 'cloud' | 'rock';
export const spotAt = (p: Point): Spot => {
  const [x, y] = p;
  if (toLine(p, GLACIER) < 62 && y > 490) return 'glacier';
  if (x > 1090 && x < 1245 && y < 115) return 'cloud';
  if (x > 750 && x < 1010 && y > 665) return 'cloud';
  if (y < heightAt(x, NORTH) || y > heightAt(x, SOUTH)) return 'rock';
  if (toLine(p, EDGE_14) < 26 || toLine(p, EDGE_17) < 26) return 'shadow';
  return y < Math.min(heightAt(x, EDGE_14), heightAt(x, EDGE_17)) ? 'water' : 'shade';
};

const SAYS: Record<Spot, string> = {
  glacier: 'Yes. On the 14th a ribbon of blue-grey ice runs down this gully to the shore. On the 17th most of it is gone or buried under grey rubble.',
  water: 'Good eye. The sunlit water turned from dark blue to green, as if something had stirred it up. A clue, not proof: colour also changes with light and weather.',
  shade: 'This water lies in the shadow of the mountain, so its colour is hard to judge. Look where the sun reaches it.',
  shadow: 'That is only the edge of a shadow. The sun stood a little differently when each picture was taken.',
  cloud: 'Just a small cloud and its shadow. Suspicious, but innocent.',
  rock: 'Nothing important changed here. Snow and light play tricks.',
};

export const photos: Chapter = (sheet, file, next) => {
  const { findings } = file;
  let cut = 50;
  let done = false;
  const after = h('img', { src: './img/fjord-2023-09-17.webp', alt: 'The fjord on 17 September: the ice in the gully is gone, the water is greener', draggable: 'false' });
  const before = h('img', { src: './img/fjord-2023-09-14.webp', alt: 'The fjord on 14 September: a narrow tongue of ice runs down a gully to the shore', draggable: 'false' });
  const handle = h('div', {
    class: 'handle',
    role: 'slider',
    tabindex: '0',
    'aria-label': 'Compare 14 September on the left with 17 September on the right',
    'aria-valuemin': 0,
    'aria-valuemax': 100,
  });
  const marks = s('svg', { viewBox: '0 0 1350 900', class: 'marks-layer' });
  const tagBefore = h('span', { class: 'tag left' }, '14 Sept');
  const tagAfter = h('span', { class: 'tag right' }, '17 Sept');
  const photo = h('div', { class: 'photo' }, before, after, marks, tagBefore, tagAfter, handle);
  const scroller = h('div', { class: 'photo-scroll' }, photo);
  const say = h('p', { class: 'readout', 'aria-live': 'polite' }, 'Found 0 of 2.');

  const setCut = (value: number): void => {
    cut = Math.min(100, Math.max(0, value));
    after.style.clipPath = `inset(0 0 0 ${cut}%)`;
    handle.style.left = `${cut}%`;
    handle.setAttribute('aria-valuenow', String(Math.round(cut)));
    tagBefore.style.opacity = cut < 14 ? '0' : '1';
    tagAfter.style.opacity = cut > 86 ? '0' : '1';
  };
  handle.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    handle.focus({ preventScroll: true });
    handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener('pointermove', (event) => {
    if (!handle.hasPointerCapture(event.pointerId)) return;
    const box = photo.getBoundingClientRect();
    setCut(((event.clientX - box.left) / box.width) * 100);
  });
  handle.addEventListener('click', (event) => event.stopPropagation());
  handle.addEventListener('keydown', (event) => {
    const move = { ArrowLeft: -4, ArrowRight: 4, Home: -100, End: 100 }[event.key];
    if (move === undefined) return;
    event.preventDefault();
    setCut(cut + move);
  });

  const ring = (p: Point, good: boolean): void => {
    const el = s('circle', { cx: p[0], cy: p[1], r: 34, class: good ? 'ring-good' : 'ring-poor' });
    marks.append(el);
    if (!good) setTimeout(() => el.remove(), 1400);
  };
  const showGlacier = (): void => {
    const d = GLACIER.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('');
    marks.prepend(s('path', { d, class: 'gully' }));
  };
  const finish = (): void => {
    if (done) return;
    done = true;
    help.remove();
    reveal.remove();
    showGlacier();
    say.after(
      finding(
        findings.glacier,
        'The ice was holding up the mountain',
        h(
          'p',
          {},
          'That tongue was a small glacier in a gully, and the top of it leaned against the foot of a 1,200 metre peak. It had been thinning for decades. The researchers conclude that this took away the support until the rock above gave way.',
        ),
        h(
          'p',
          {},
          'Rock and ice came down that gully and into the fjord. The yellow band shows where.',
        ),
        continueButton('Make an accusation', next),
      ),
    );
  };
  photo.addEventListener('click', (event) => {
    if (done) return;
    const box = photo.getBoundingClientRect();
    const p: Point = [((event.clientX - box.left) / box.width) * 1350, ((event.clientY - box.top) / box.height) * 900];
    const spot = spotAt(p);
    tick();
    if (spot === 'glacier' || spot === 'water') {
      if (!findings[spot]) ring(p, true);
      findings[spot] = true;
    } else {
      ring(p, false);
      if (spot !== 'shade') findings.wrongTaps++;
    }
    say.replaceChildren(h('b', {}, `Found ${Number(findings.glacier) + Number(findings.water)} of 2. `), SAYS[spot]);
    if (findings.glacier && findings.water) finish();
  });

  const reveal = h('button', { type: 'button', class: 'quiet', onclick: finish }, 'I am done looking, show me');
  const zoom = h(
    'button',
    {
      type: 'button',
      'aria-pressed': 'false',
      onclick: () => {
        const big = photo.classList.toggle('big');
        zoom.setAttribute('aria-pressed', String(big));
        zoom.textContent = big ? 'Zoom out' : 'Zoom in';
        if (big) scroller.scrollTo(photo.clientWidth * 0.47 - scroller.clientWidth / 2, photo.clientHeight * 0.68 - scroller.clientHeight / 2);
      },
    },
    'Zoom in',
  );
  const help = hint(file, 'Switch between the two dates and watch the steep south wall, just left of the middle. Then look at the colour of the sunlit water.');
  sheet.append(
    heading(
      'Two photographs, three days apart',
      'A European satellite passed over the fjord on 14 and 17 September 2023. Drag the handle to compare. Two things changed because of that Saturday. Tap them, and do not fall for clouds and shadows.',
    ),
    h('figure', { class: 'pinned' }, scroller, h('figcaption', {}, 'Dickson Fjord, East Greenland, 9 km across. Contains modified Copernicus Sentinel data 2023.')),
    h(
      'div',
      { class: 'buttons' },
      h('button', { type: 'button', onclick: () => setCut(100) }, '14 Sept'),
      h('button', { type: 'button', onclick: () => setCut(0) }, '17 Sept'),
      zoom,
    ),
    say,
    help,
    reveal,
  );
  setCut(50);
  return () => {};
};
