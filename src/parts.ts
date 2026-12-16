// Pieces shared by the chapters.
import { rustle, thud } from './audio';
import type { Verdict } from './score';
import type { Basics } from './story';
import { h } from './ui';

export const heading = (title: string, ...task: (Node | string)[]): DocumentFragment => {
  const out = document.createDocumentFragment();
  out.append(h('h2', { tabindex: '-1' }, title), h('p', { class: 'task' }, ...task));
  return out;
};

/** "Give me a hint": the first look costs a small bonus and nothing else. */
export const hint = (file: Basics, text: string): HTMLElement => {
  const note = h('p', { class: 'hint', hidden: true }, text);
  const button = h(
    'button',
    {
      class: 'quiet',
      type: 'button',
      onclick: () => {
        file.findings.hints++;
        note.hidden = false;
        button.remove();
        rustle();
      },
    },
    'Give me a hint',
  );
  return h('div', { class: 'hint-row' }, button, note);
};

export const continueButton = (label: string, next: () => void): HTMLButtonElement =>
  h(
    'button',
    {
      class: 'main',
      type: 'button',
      onclick: () => {
        rustle();
        next();
      },
    },
    label,
  );

/** The note that closes a chapter: what was found, then the way on. */
export const finding = (good: boolean, title: string, ...body: (Node | string)[]): HTMLElement => {
  const note = h(
    'section',
    { class: `finding ${good ? 'good' : 'poor'}`, 'aria-live': 'polite' },
    h('h3', {}, title),
    ...body,
  );
  setTimeout(() => note.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 60);
  return note;
};

export const stamp = (verdict: Verdict, sound = true): HTMLElement => {
  if (sound) thud();
  return h('span', { class: `stamp ${verdict}` }, `Alibi ${verdict}`);
};

export const quote = (text: string, source: HTMLElement): HTMLElement =>
  h('blockquote', {}, h('p', {}, text), h('footer', {}, source));

/** A table in typewriter letters. The first row is the header. */
export const table = (caption: string, ...rows: (Node | string)[][]): HTMLElement =>
  h(
    'table',
    { class: 'records' },
    caption ? h('caption', {}, caption) : null,
    ...rows.map((row, i) => h('tr', {}, ...row.map((cell) => h(i ? 'td' : 'th', {}, cell)))),
  );
