// The evidence file: one dialog, with a part for every case.
import type { Story } from './story';
import { a, h } from './ui';

type Text = (Node | string)[];

export const item = (name: string, ...facts: [string, ...Text][]): HTMLElement =>
  h(
    'section',
    { class: 'entry' },
    h('h3', {}, name),
    h('dl', {}, ...facts.flatMap(([term, ...text]) => [h('dt', {}, term), h('dd', {}, ...text)])),
  );

/** One story gives its own file; more of them are listed folded, because the sources give the answers away. */
export const evidenceDialog = (stories: Story<any, any>[]): HTMLDialogElement => {
  const [only, ...more] = stories;
  const dialog = h(
    'dialog',
    { class: 'evidence', 'aria-labelledby': 'evidence-title' },
    h('form', { method: 'dialog' }, h('button', { class: 'close' }, 'Close')),
    h('h2', { id: 'evidence-title' }, more.length ? 'All evidence' : 'Evidence file'),
    h(
      'p',
      {},
      h('b', {}, 'Yes, this is public. '),
      'Anyone can look these things up, without an account and without paying. The page itself asks none of these services for anything. It uses small copies made once, in December 2026.',
    ),
    ...(more.length
      ? [
          h('p', {}, 'The files give away who did it. Solve a case before you open its file.'),
          ...stories.map((story) => h('details', { class: 'part' }, h('summary', {}, story.name), ...story.evidence())),
        ]
      : (only?.evidence() ?? [])),
    h('p', {}, 'Only instruments, institutions, places and physical causes are in here. No private people.'),
    h(
      'p',
      {},
      'The raw downloads and the scripts are in ',
      a('https://github.com/luxipux/advent-of-slop-15-who-hummed/tree/main/data-prep', 'the repository'),
      '.',
    ),
  );
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  return dialog;
};
