// The last screen: the card to share, and where the points came from.
import { thud } from './audio';
import { keep } from './drawer';
import type { Basics, Story } from './story';
import { h } from './ui';

export const copyButton = (label: string, text: () => string): HTMLButtonElement => {
  const copy = h(
    'button',
    {
      type: 'button',
      onclick: async () => {
        try {
          await navigator.clipboard.writeText(text());
          copy.textContent = 'Copied';
        } catch {
          copy.textContent = 'Could not copy';
        }
      },
    },
    label,
  );
  return copy;
};

export const address = (query = ''): string => location.origin + location.pathname + query;

export const pointsTable = (lines: { label: string; got: number; of: number }[]): HTMLElement =>
  h(
    'table',
    { class: 'records points' },
    ...lines.map(({ label, got, of }) =>
      h(
        'tr',
        {},
        h('td', {}, label),
        h('td', { class: 'bar' }, h('span', { style: `width:${(got / of) * 100}%` })),
        h('td', {}, `${got}/${of}`),
      ),
    ),
  );

export const result = <C extends Basics, E>(
  sheet: HTMLElement,
  story: Story<C, E>,
  file: C,
  again: () => void,
  home: () => void,
): (() => void) => {
  const { findings } = file;
  const { score: done, headline, art, corrections, extra, stop } = story.report(file);
  document.title = `${headline} ${story.name}`; // what the Share button of the badge sends
  keep(story.id, { total: done.total, title: done.title, solved: done.solved });

  const copy = copyButton('Copy my result', () =>
    [
      headline,
      `Detective work ${done.detective}/80 · Accusation ${done.accusation}/20 · ${done.title}`,
      address(`?case=${story.id}`),
    ].join('\n'),
  );
  const bonuses = [
    findings.hints === 0 ? 'no hints +3' : '',
    findings.seconds <= 360 ? 'under six minutes +2' : '',
  ].filter(Boolean);
  sheet.append(
    h(
      'article',
      { class: 'share' },
      h('p', { class: 'share-name' }, story.name),
      h('h2', { tabindex: '-1' }, headline),
      ...art,
      h(
        'div',
        { class: 'share-foot' },
        h('p', { class: 'total' }, h('b', {}, String(done.total)), '/100'),
        h('p', {}, `Detective work ${done.detective}/80`, h('br'), `Accusation ${done.accusation}/20`),
        h('span', { class: `stamp ${done.solved ? 'confirmed' : 'disproved'}` }, done.title),
      ),
    ),
    h(
      'div',
      { class: 'buttons' },
      h('button', { class: 'main', type: 'button', onclick: home }, 'Back to the case files'),
      copy,
      h('button', { type: 'button', onclick: again }, 'Play again'),
      extra,
    ),
    h('p', { class: 'small' }, 'To share the page itself, use Share in the top right corner.'),
  );
  if (corrections.length)
    sheet.append(h('h3', {}, 'What the file says'), h('ul', {}, ...corrections.map((text) => h('li', {}, text))));
  sheet.append(
    h('h3', {}, 'Where the points came from'),
    pointsTable([...done.lines, { label: 'Accusation', got: done.accusation, of: 20 }]),
    h(
      'p',
      {},
      bonuses.length
        ? `Bonus: ${bonuses.join(', ')}. The total stops at 100.`
        : 'No bonus this time. Playing without hints and finishing under six minutes add a few points.',
    ),
  );
  thud();
  return () => stop?.();
};
