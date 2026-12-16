// Clock faces, drawn in SVG. `at` is the time shown, in seconds after midnight.
import { s } from '../ui';

const two = (n: number): string => String(n).padStart(2, '0');
const digits = (at: number): string => `${two(Math.floor(at / 3600) % 24)}:${two(Math.floor(at / 60) % 60)}`;

export type Face = { el: SVGSVGElement; set: (at: number) => void };

// Seven-segment digits: which of the bars a to g are lit.
const LIT = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
const BARS: Record<string, (x: number) => string> = {
  a: (x) => `M${x + 2} 0h14`,
  b: (x) => `M${x + 18} 2v13`,
  c: (x) => `M${x + 18} 19v13`,
  d: (x) => `M${x + 2} 34h14`,
  e: (x) => `M${x} 19v13`,
  f: (x) => `M${x} 2v13`,
  g: (x) => `M${x + 2} 17h14`,
};
const segments = (text: string): string => {
  let x = 0;
  let d = '';
  for (const ch of text) {
    if (ch === ':') {
      d += `M${x} 10v2M${x} 22v2`;
      x += 9;
    } else {
      for (const bar of LIT[Number(ch)] ?? '') d += BARS[bar]?.(x) ?? '';
      x += 27;
    }
  }
  return d;
};

const CASES = {
  oven: () => [
    s('rect', { x: 4, y: 8, width: 172, height: 110, rx: 4, class: 'case' }),
    s('rect', { x: 26, y: 28, width: 128, height: 60, class: 'screen' }),
    s('circle', { cx: 15, cy: 58, r: 6, class: 'part' }),
    s('circle', { cx: 165, cy: 58, r: 6, class: 'part' }),
    s('rect', { x: 26, y: 102, width: 128, height: 6, rx: 3, class: 'part' }),
  ],
  radio: () => [
    s('rect', { x: 58, y: 12, width: 64, height: 12, rx: 3, class: 'part' }),
    s('path', { d: 'M18 20H162L174 106H6Z', class: 'case' }),
    s('rect', { x: 26, y: 28, width: 128, height: 60, class: 'screen' }),
  ],
  phone: () => [
    s('rect', { x: 14, y: 3, width: 152, height: 140, rx: 14, class: 'case' }),
    s('rect', { x: 21, y: 10, width: 138, height: 140, rx: 8, class: 'screen' }),
  ],
};

/** A digital display in its case. */
export const digital = (kind: keyof typeof CASES): Face => {
  const path = s('path', { class: 'segments', transform: 'translate(41 41)' });
  const el = s('svg', { viewBox: '0 0 180 120', class: `clock-face ${kind}`, 'aria-hidden': 'true' }, ...CASES[kind](), path);
  let shown = '';
  return {
    el,
    set: (at) => {
      const text = digits(at);
      if (text === shown) return;
      shown = text;
      path.setAttribute('d', segments(text));
    },
  };
};

/** A dial with two hands. */
export const dial = (kind: 'wall' | 'timer' | 'watch'): Face => {
  const hour = s('path', { d: 'M0 5V-24', class: 'hour' });
  const minute = s('path', { d: 'M0 7V-38', class: 'minute' });
  const ticks = Array.from({ length: 60 }, (_, i) => {
    const [x, y] = [Math.sin((i * Math.PI) / 30), -Math.cos((i * Math.PI) / 30)];
    const from = i % 5 ? 43 : 39;
    return `M${(x * from).toFixed(1)} ${(y * from).toFixed(1)}L${(x * 46).toFixed(1)} ${(y * 46).toFixed(1)}`;
  }).join('');
  const el = s(
    'svg',
    { viewBox: '0 0 180 120', class: `clock-face ${kind}`, 'aria-hidden': 'true' },
    kind === 'timer' && s('rect', { x: 12, y: 3, width: 156, height: 114, rx: 5, class: 'case' }),
    kind === 'watch' && s('path', { d: 'M66 0H114L118 120H62Z', class: 'part' }),
    s('circle', { cx: 90, cy: 60, r: 53, class: kind === 'timer' ? 'part' : 'case' }),
    s(
      'g',
      { transform: 'translate(90 60)' },
      s('circle', { r: 48, class: 'dial' }),
      s('path', { d: ticks, class: 'ticks' }),
      hour,
      minute,
      s('circle', { r: 3, class: 'hub' }),
    ),
  );
  return {
    el,
    set: (at) => {
      hour.setAttribute('transform', `rotate(${((at / 120) % 360).toFixed(2)})`);
      minute.setAttribute('transform', `rotate(${((at % 3600) / 10).toFixed(2)})`);
    },
  };
};
