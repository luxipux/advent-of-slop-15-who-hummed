import '@fontsource/zilla-slab/latin-400.css';
import '@fontsource/zilla-slab/latin-600.css';
import '@fontsource/zilla-slab/latin-700.css';
import '@fontsource/courier-prime/latin-400.css';
import '@fontsource/courier-prime/latin-700.css';
import './style.css';
import { accuse } from './accuse';
import { isMuted, rustle, setMuted, setRecording, wake } from './audio';
import { type Case, type Chapter, newCase } from './case';
import { type Evidence, loadEvidence } from './data';
import { evidenceDialog } from './evidence';
import { listen } from './listen';
import { locate } from './locate';
import { photos } from './photos';
import { preview } from './preview';
import { reconstruct } from './reconstruct';
import { result } from './result';
import { clock } from './score';
import { suspects } from './suspects';
import { h } from './ui';

const app = document.querySelector<HTMLElement>('#app');
if (app === null) throw new Error('Missing #app in index.html');

const TITLE = document.title;
const TABS = ['Listen', 'Locate', 'Suspects', 'Photos', 'Accuse'];
const CHAPTERS: Chapter[] = [listen, locate, suspects, photos, accuse, reconstruct];

const start = (evidence: Evidence): void => {
  setRecording(evidence.hum);
  let leave: (() => void) | undefined;
  let file: Case | undefined;

  const timer = h('span', { class: 'timer', role: 'timer', 'aria-label': 'Time on the case' });
  const mute = h(
    'button',
    {
      type: 'button',
      'aria-pressed': 'false',
      onclick: () => {
        setMuted(!isMuted());
        mute.textContent = isMuted() ? 'Sound off' : 'Sound on';
        mute.setAttribute('aria-pressed', String(isMuted()));
      },
    },
    'Sound on',
  );
  const dialog = evidenceDialog();
  const openFile = h(
    'button',
    {
      type: 'button',
      onclick: () => {
        dialog.showModal();
        rustle();
      },
    },
    'Evidence file',
  );
  const tabs = TABS.map((name) => h('li', {}, name));
  const sheet = h('div', { class: 'sheet' });
  app.replaceChildren(
    h('header', { class: 'desk' }, h('span', { class: 'logo' }, 'Who Hummed?'), timer, mute, openFile),
    h('div', { class: 'folder' }, h('ol', { class: 'tabs', 'aria-label': 'Chapters' }, ...tabs), sheet),
    dialog,
  );
  setInterval(() => {
    if (file) timer.textContent = clock(file.findings.seconds || (performance.now() - file.opened) / 1000);
  }, 500);

  /** -1 is the cover, 0 to 5 the chapters, 6 the result. */
  const open = (at: number): void => {
    leave?.();
    leave = undefined;
    timer.hidden = at < 0;
    app.classList.toggle('closed', at < 0);
    tabs.forEach((tab, i) => {
      tab.className = i < at ? 'past' : '';
      if (i === Math.min(at, 4)) tab.setAttribute('aria-current', 'step');
      else tab.removeAttribute('aria-current');
    });
    sheet.replaceChildren();
    sheet.classList.remove('in');
    void sheet.offsetWidth;
    sheet.classList.add('in');
    if (at < 0 || !file) return cover();
    const chapter = CHAPTERS[at];
    leave = chapter ? chapter(sheet, file, () => open(at + 1)) : result(sheet, file, () => open(-1));
    scrollTo(0, 0);
    sheet.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
  };

  const cover = (): void => {
    document.title = TITLE;
    sheet.append(
      h(
        'div',
        { class: 'cover' },
        h('h1', {}, 'Who Hummed?'),
        h(
          'p',
          { class: 'lead' },
          'On 16 September 2023, the Earth began to hum. One note, one beat every 92 seconds, for nine days. Instruments from the Arctic to South Africa heard it. Nobody knew what it was.',
        ),
        h(
          'p',
          {},
          'You have the same evidence the scientists had: real seismograms, a real earthquake catalogue and real satellite images, all public, all free.',
        ),
        h(
          'p',
          {},
          'Listen to the planet. Find the place. Question the suspects. But be careful: the one who started it is not the one who kept singing.',
        ),
        h(
          'button',
          {
            class: 'main',
            type: 'button',
            onclick: () => {
              wake();
              file = newCase(evidence);
              timer.textContent = '0:00';
              open(0);
            },
          },
          'Press to listen to the Earth',
        ),
        h('p', { class: 'small' }, 'About five minutes. Best with sound, works without it. Careful work earns more than a lucky guess.'),
      ),
    );
  };
  open(-1);
};

try {
  const evidence = await loadEvidence();
  if (new URLSearchParams(location.search).has('preview')) preview(app, evidence);
  else start(evidence);
} catch (error) {
  console.error(error);
  app.replaceChildren(h('p', { class: 'failed' }, 'The evidence did not arrive. Check your connection and reload the page.'));
}
