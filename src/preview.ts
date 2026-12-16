// ?preview=1: one fixed frame of 1200 by 630 for the share picture. No timers, no sound.
import { folder } from './home';
import type { Story } from './story';
import { h } from './ui';

export const preview = (app: HTMLElement, stories: Story<any, any>[]): void => {
  document.documentElement.classList.add('preview');
  app.replaceChildren(
    h(
      'div',
      { class: 'frame' },
      h('h1', {}, 'Public Detective'),
      h('p', {}, 'Three real mysteries. Solve them with real public data.'),
      h('div', { class: 'case-files' }, ...stories.map((story, i) => folder(story, i + 1))),
    ),
  );
};
