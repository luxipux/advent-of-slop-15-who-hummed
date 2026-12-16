import '@fontsource/zilla-slab/latin-400.css';
import '@fontsource/zilla-slab/latin-600.css';
import '@fontsource/zilla-slab/latin-700.css';
import '@fontsource/courier-prime/latin-400.css';
import '@fontsource/courier-prime/latin-700.css';
import './style.css';
import { isMuted, rustle, setMuted, wake } from './audio';
import { evidenceDialog } from './evidence';
import { home } from './home';
import { hum } from './hum/story';
import { island } from './island/story';
import { minutes } from './minutes/story';
import { preview } from './preview';
import { result } from './result';
import { clock } from './score';
import type { Basics, Story, StoryId } from './story';
import { h } from './ui';

const app = document.querySelector<HTMLElement>('#app');
if (app === null) throw new Error('Missing #app in index.html');

// Every case has its own evidence and findings, so the list cannot name one type for all.
const STORIES: Story<any, any>[] = [hum, minutes, island];
const TITLE = document.title;

/** What to do before the next screen: stop films, sounds and timers of the one on the desk. */
let leave: (() => void) | undefined;
/** True while a case is being solved and its notes would be lost. */
let busy = false;
let visit = 0;

const mute = (): HTMLButtonElement => {
  const label = (): string => (isMuted() ? 'Sound off' : 'Sound on');
  const button = h(
    'button',
    {
      type: 'button',
      'aria-pressed': String(isMuted()),
      onclick: () => {
        setMuted(!isMuted());
        button.textContent = label();
        button.setAttribute('aria-pressed', String(isMuted()));
      },
    },
    label(),
  );
  return button;
};
const fileButton = (label: string, dialog: HTMLDialogElement): HTMLElement =>
  h(
    'button',
    {
      type: 'button',
      onclick: () => {
        dialog.showModal();
        rustle();
      },
    },
    label,
  );

const goHome = (): void => {
  if (busy && !confirm('Leave this case? Your notes so far will be lost.')) return;
  go(null);
};

const showHome = (): void => {
  document.title = TITLE;
  const dialog = evidenceDialog(STORIES);
  app.className = 'at-home';
  app.replaceChildren(
    h('header', { class: 'desk' }, fileButton('All evidence', dialog), mute()),
    home(STORIES, (id) => {
      rustle();
      go(id);
    }),
    dialog,
  );
};

const showCase = async (story: Story<Basics, unknown>): Promise<void> => {
  const mine = ++visit;
  const { tabs: names, chapters, cover } = story;
  const title = `${story.name.replace(/\w$/, '$&.')} Public Detective, case ${STORIES.indexOf(story) + 1}`;
  let file: Basics | undefined;

  const timer = h('span', { class: 'timer', role: 'timer', 'aria-label': 'Time on the case' });
  const dialog = evidenceDialog([story]);
  const tabs = names.map((name) => h('li', {}, name));
  const sheet = h('div', { class: 'sheet' });
  app.className = 'closed';
  app.replaceChildren(
    h(
      'header',
      { class: 'desk' },
      h('button', { type: 'button', class: 'back', onclick: goHome }, 'Case files'),
      h('span', { class: 'logo' }, story.name),
      timer,
      mute(),
      fileButton('Evidence file', dialog),
    ),
    h('div', { class: 'folder' }, h('ol', { class: 'tabs', 'aria-label': 'Chapters' }, ...tabs), sheet),
    dialog,
  );
  document.title = title;

  let evidence: unknown;
  const start = h(
    'button',
    {
      class: 'main',
      type: 'button',
      disabled: true,
      onclick: () => {
        wake();
        file = story.open(evidence);
        timer.textContent = '0:00';
        open(0);
      },
    },
    cover.button,
  );
  const watch = setInterval(() => {
    if (file) timer.textContent = clock(file.findings.seconds || (performance.now() - file.opened) / 1000);
  }, 500);
  let leaveChapter: (() => void) | undefined;
  leave = () => {
    clearInterval(watch);
    leaveChapter?.();
  };

  /** -1 is the cover, 0 to 5 the chapters, 6 the result. */
  const open = (at: number): void => {
    leaveChapter?.();
    leaveChapter = undefined;
    busy = at >= 0 && at < chapters.length;
    timer.hidden = at < 0;
    app.classList.toggle('closed', at < 0);
    tabs.forEach((tab, i) => {
      tab.className = i < at ? 'past' : '';
      if (i === Math.min(at, tabs.length - 1)) tab.setAttribute('aria-current', 'step');
      else tab.removeAttribute('aria-current');
    });
    sheet.replaceChildren();
    sheet.classList.remove('in');
    void sheet.offsetWidth;
    sheet.classList.add('in');
    if (at < 0 || !file) {
      document.title = title;
      sheet.append(
        h(
          'div',
          { class: 'cover' },
          h('h1', { tabindex: '-1' }, story.name),
          h('p', { class: 'lead' }, cover.lead),
          ...cover.text.map((text) => h('p', {}, text)),
          start,
          h('p', { class: 'small' }, cover.small),
        ),
      );
      return;
    }
    const chapter = chapters[at];
    leaveChapter = chapter
      ? chapter(sheet, file, () => open(at + 1))
      : result(sheet, story, file, () => open(-1), goHome);
    scrollTo(0, 0);
    sheet.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
  };
  open(-1);

  try {
    evidence = await story.load();
    start.disabled = false;
  } catch (error) {
    console.error(error);
    if (mine === visit) start.replaceWith(h('p', { class: 'missing' }, 'The evidence did not arrive. Check your connection and reload the page.'));
  }
};

const show = (): void => {
  leave?.();
  leave = undefined;
  busy = false;
  visit++;
  const wanted = new URLSearchParams(location.search).get('case');
  const story = STORIES.find(({ id }) => id === wanted);
  if (story) void showCase(story);
  else showHome();
  scrollTo(0, 0);
};

const go = (id: StoryId | null): void => {
  history.pushState(null, '', id ? `?case=${id}` : location.pathname);
  show();
  app.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
};

if (new URLSearchParams(location.search).has('preview')) preview(app, STORIES);
else {
  addEventListener('popstate', show);
  show();
}
