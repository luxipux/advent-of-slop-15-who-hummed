// One question with a few answers. A wrong answer says why it does not fit, and the reader tries again.
import { thud, tick } from './audio';
import { h } from './ui';

export type Answer = { text: string; right?: boolean; why: string };

export const question = (title: string, answers: Answer[], solved: (wrong: number) => void): HTMLElement => {
  let wrong = 0;
  const say = h('p', { class: 'readout', 'aria-live': 'polite' });
  const buttons: HTMLButtonElement[] = answers.map(({ text, right, why }) => {
    const button = h(
      'button',
      {
        type: 'button',
        onclick: () => {
          say.textContent = why;
          button.className = right ? 'yes' : 'no';
          if (!right) {
            wrong++;
            tick();
            button.disabled = true;
            return;
          }
          thud();
          for (const other of buttons) other.disabled = true;
          solved(wrong);
        },
      },
      text,
    );
    return button;
  });
  return h('section', { class: 'question' }, h('h3', {}, title), h('div', { class: 'answers' }, ...buttons), say);
};
