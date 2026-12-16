// The accusation: a few rows of choices, one answer in each.
import { tick } from './audio';
import { heading, hint } from './parts';
import type { Basics, Chapter } from './story';
import { h } from './ui';

export type Choice = { id: string; text: string; face?: () => Element };
export type Row<K extends string> = { key: K; title: string; choices: Choice[] };

export const accusation =
  <C extends Basics, K extends string>(o: {
    title: string;
    task: string;
    rows: Row<K>[];
    said: (file: C) => Record<K, string>;
    hint: string;
  }): Chapter<C> =>
  (sheet, file, next) => {
    const said = o.said(file);
    const confirm = h(
      'button',
      {
        class: 'main',
        type: 'button',
        disabled: true,
        onclick: () => {
          file.findings.seconds = (performance.now() - file.opened) / 1000;
          next();
        },
      },
      'Close the case',
    );
    const row = ({ key, title, choices }: Row<K>): HTMLElement =>
      h(
        'fieldset',
        { class: `accuse ${choices[0]?.face ? '' : 'where'}`, style: `--n:${choices.length}` },
        h('legend', {}, title),
        ...choices.map(({ id, text, face }) =>
          h(
            'label',
            {},
            h('input', {
              type: 'radio',
              name: key,
              value: id,
              onchange: () => {
                said[key] = id;
                tick();
                confirm.disabled = !o.rows.every((r) => said[r.key]);
              },
            }),
            face?.(),
            h('span', {}, text),
          ),
        ),
      );
    sheet.append(heading(o.title, o.task), ...o.rows.map(row), confirm, hint(file, o.hint));
    return () => {};
  };

export const nameIn = (rows: Row<string>[], id: string): string =>
  rows.flatMap((r) => r.choices).find((c) => c.id === id)?.text ?? 'nobody';
