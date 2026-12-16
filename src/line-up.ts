// The line-up: suspects with an alibi and an exhibit each, and two stamps.
import { tick } from './audio';
import { continueButton, finding, heading, hint, stamp } from './parts';
import type { Verdict } from './score';
import type { Basics, Chapter } from './story';
import { h, s } from './ui';

export type Suspect<C, Id extends string> = {
  id: Id;
  face: () => Element;
  name: string;
  alibi: string;
  look: string;
  /** Fills the exhibit and returns what to do when it is put away. */
  exhibit: (file: C) => { el: HTMLElement; stop?: () => void };
  why: string;
};

/** A mugshot: a plain shape in front of a height chart. */
export const mug = (id: string, shape: string): SVGSVGElement =>
  s(
    'svg',
    { viewBox: '0 0 100 100', class: `mug ${id}`, 'aria-hidden': 'true' },
    s('path', { d: 'M0 20H100M0 40H100M0 60H100M0 80H100', class: 'heights' }),
    s('path', { d: shape, class: 'shape', 'fill-rule': 'evenodd' }),
  );

export const lineUp =
  <C extends Basics, Id extends string>(o: {
    suspects: Suspect<C, Id>[];
    truth: Record<Id, Verdict>;
    stamps: (file: C) => Partial<Record<Id, Verdict>>;
    title: string;
    task: string;
    hint: string;
    closing: string;
    button: string;
  }): Chapter<C> =>
  (sheet, file, next) => {
    const { suspects, truth } = o;
    const stamps = o.stamps(file);
    let stop: (() => void) | undefined;

    const tabs = new Map(
      suspects.map((who) => {
        const tab = h(
          'button',
          { type: 'button', class: 'mug-tab', onclick: () => show(who) },
          who.face(),
          h('span', {}, who.name),
        );
        return [who.id, tab] as const;
      }),
    );
    const card = h('article', { class: 'suspect' });
    const foot = h('div');
    const isLast = (): boolean => suspects.every(({ id }) => stamps[id]);

    const decide = (who: Suspect<C, Id>, said: Verdict): void => {
      stamps[who.id] = said;
      const right = said === truth[who.id];
      const tab = tabs.get(who.id)!;
      tab.classList.add('done', truth[who.id]);
      tab.append(h('i', {}, truth[who.id]));
      card.querySelector('.stamps')?.replaceWith(
        h(
          'section',
          { class: `verdict ${right ? 'good' : 'poor'}`, 'aria-live': 'polite' },
          stamp(truth[who.id]),
          h('p', {}, h('b', {}, right ? 'Right. ' : `You stamped it “${said}”. `), who.why),
          isLast()
            ? null
            : h(
                'button',
                {
                  class: 'main',
                  type: 'button',
                  onclick: () => {
                    show(suspects.find(({ id }) => !stamps[id])!);
                    card.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
                  },
                },
                'Next suspect',
              ),
        ),
      );
      if (isLast()) {
        const good = suspects.filter(({ id }) => stamps[id] === truth[id]).length;
        const all = suspects.length;
        help.remove();
        foot.append(
          finding(
            good >= all * 0.6,
            `${good} of ${all} stamps were right`,
            h('p', {}, o.closing),
            continueButton(o.button, next),
          ),
        );
      }
    };

    const show = (who: Suspect<C, Id>): void => {
      stop?.();
      for (const [id, tab] of tabs) {
        if (id === who.id) tab.setAttribute('aria-current', 'true');
        else tab.removeAttribute('aria-current');
      }
      const { el, stop: leave } = who.exhibit(file);
      stop = leave;
      const said = stamps[who.id];
      card.replaceChildren(
        h('h3', {}, who.name),
        h('p', { class: 'alibi' }, `“${who.alibi}”`),
        h('div', { class: 'exhibit' }, h('p', { class: 'look' }, who.look), el),
        said
          ? h('section', { class: 'verdict' }, stamp(truth[who.id], false), h('p', {}, who.why))
          : h(
              'div',
              { class: 'stamps' },
              h('p', {}, 'Does the story hold up?'),
              h('button', { type: 'button', class: 'stamp-button confirmed', onclick: () => decide(who, 'confirmed') }, 'Alibi confirmed'),
              h('button', { type: 'button', class: 'stamp-button disproved', onclick: () => decide(who, 'disproved') }, 'Alibi disproved'),
            ),
      );
      if (said) tick();
    };

    const help = hint(file, o.hint);
    sheet.append(
      heading(o.title, o.task),
      h('nav', { class: 'line-up', style: `--n:${suspects.length}`, 'aria-label': 'Suspects' }, ...tabs.values()),
      card,
      foot,
      help,
    );
    show(suspects[0]!);
    return () => stop?.();
  };
