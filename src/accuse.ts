// Chapter 5: the accusation.
import { tick } from './audio';
import type { Chapter } from './case';
import { heading, hint } from './parts';
import type { SuspectId } from './score';
import { mugshot } from './suspects';
import { h } from './ui';

type Choice = { id: string; text: string };
const WHERE: Choice[] = [
  { id: 'jan-mayen', text: 'Jan Mayen, a volcanic island' },
  { id: 'iceland', text: 'North coast of Iceland' },
  { id: 'dickson', text: 'Dickson Fjord, East Greenland' },
  { id: 'west', text: 'Karrat Fjord, West Greenland' },
];
const WHO: Choice[] = [
  { id: 'quake', text: 'The earthquake' },
  { id: 'volcano', text: 'The volcano' },
  { id: 'bomb', text: 'The explosion' },
  { id: 'machine', text: 'The machine' },
  { id: 'water', text: 'The water' },
  { id: 'landslide', text: 'The landslide' },
];

export const nameOf = (id: string): string => [...WHERE, ...WHO].find((c) => c.id === id)?.text ?? 'nobody';

export const accuse: Chapter = (sheet, file, next) => {
  const said = file.findings.accusation;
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
  const row = (key: 'where' | 'starter' | 'singer', title: string, choices: Choice[]): HTMLElement =>
    h(
      'fieldset',
      { class: `accuse ${key}` },
      h('legend', {}, title),
      ...choices.map(({ id, text }) =>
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
              confirm.disabled = !(said.where && said.starter && said.singer);
            },
          }),
          key === 'where' ? null : mugshot(id as SuspectId),
          h('span', {}, text),
        ),
      ),
    );
  sheet.append(
    heading(
      'Make your accusation',
      'Name the place, the one who started it and the one who kept humming. The last two may be different suspects.',
    ),
    row('where', 'Where did it happen?', WHERE),
    row('starter', 'Who started it?', WHO),
    row('singer', 'Who kept humming for nine days?', WHO),
    confirm,
    hint(file, 'Who was there at 12:35? And who was still moving a week later, at almost the same beat?'),
  );
  return () => {};
};
