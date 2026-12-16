// The desk: one folder for each case, and the rank for all of them.
import { look } from './drawer';
import { rank } from './rank';
import { address, copyButton } from './result';
import type { Story, StoryId } from './story';
import { h } from './ui';

export const folder = ({ id, name, pitch, emblem }: Story<any, any>, number: number, open?: (id: StoryId) => void): HTMLElement => {
  const kept = look()[id];
  return h(
    'a',
    {
      class: `case-folder ${kept ? 'done' : ''}`,
      href: `?case=${id}`,
      onclick: (event) => {
        const { ctrlKey, metaKey, shiftKey } = event as MouseEvent;
        if (!open || ctrlKey || metaKey || shiftKey) return;
        event.preventDefault();
        open(id);
      },
    },
    h('span', { class: 'case-tab' }, `Case ${number}`),
    h(
      'span',
      { class: 'case-body' },
      h(
        'span',
        { class: 'case-photo' },
        emblem(),
        kept ? h('span', { class: `stamp ${kept.solved ? 'confirmed' : 'disproved'}` }, kept.solved ? 'Solved' : 'Not solved') : null,
      ),
      h('span', { class: 'case-name' }, name),
      h('span', { class: 'case-pitch' }, pitch),
      h('span', { class: 'case-foot' }, kept ? `Your best: ${kept.total}/100, ${kept.title}` : 'Open the case, about 5 minutes'),
    ),
  );
};

export const home = (stories: Story<any, any>[], open: (id: StoryId) => void): HTMLElement => {
  const drawer = look();
  const all = rank(stories.map(({ id }) => drawer[id]));
  const solved = stories.filter(({ id }) => drawer[id]?.solved).length;
  return h(
    'div',
    { class: 'home' },
    h('h1', { tabindex: '-1' }, 'Public Detective'),
    h(
      'p',
      { class: 'lead' },
      'Three real mysteries. Each of them was cracked with data that anyone can look at. Pick a folder, check the alibis and find out who did it.',
    ),
    h('nav', { class: 'case-files', 'aria-label': 'Case files' }, ...stories.map((story, i) => folder(story, i + 1, open))),
    all
      ? h(
          'section',
          { class: 'rank' },
          h('p', { class: 'total' }, h('b', {}, String(all.total)), '/300'),
          h('p', {}, 'All three cases are solved. Your detective rank is'),
          h('span', { class: 'stamp confirmed' }, all.title),
          copyButton('Copy my rank', () =>
            [
              `I solved all three case files. My detective rank: ${all.title}, ${all.total}/300.`,
              ...stories.map(({ id, name }) => `${name} ${drawer[id]?.total}/100`),
              address(),
            ].join('\n'),
          ),
        )
      : h(
          'p',
          { class: 'rank-note' },
          `${solved} of 3 solved. Solve all three to get your detective rank. Results are kept only in this browser.`,
        ),
  );
};
