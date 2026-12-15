// Small helpers for building the page.
type Child = Node | string | null | undefined | false;
type Props = Record<string, string | number | boolean | EventListener | undefined>;

const fill = (el: Element, props: Props, children: Child[]): void => {
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === false) continue;
    if (typeof value === 'function') el.addEventListener(key.slice(2), value);
    else el.setAttribute(key, value === true ? '' : String(value));
  }
  for (const child of children) if (child) el.append(child);
};

/** An HTML element: attributes, `onclick`-style listeners, children. */
export const h = <K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Props = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] => {
  const el = document.createElement(tag);
  fill(el, props, children);
  return el;
};

/** The same for SVG. */
export const s = <K extends keyof SVGElementTagNameMap>(
  tag: K,
  props: Props = {},
  ...children: Child[]
): SVGElementTagNameMap[K] => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  fill(el, props, children);
  return el;
};

export const a = (href: string, text: string): HTMLAnchorElement =>
  h('a', { href, target: '_blank', rel: 'noopener' }, text);

export const calm = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A canvas that keeps its drawing sharp at any size. `draw` gets CSS pixels. */
export const sharpCanvas = (
  canvas: HTMLCanvasElement,
  draw: (c: CanvasRenderingContext2D, w: number, h: number) => void,
): { redraw: () => void; stop: () => void } => {
  const redraw = (): void => {
    const { clientWidth: w, clientHeight: hh } = canvas;
    if (w === 0) return;
    const k = Math.min(3, devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * k) || canvas.height !== Math.round(hh * k)) {
      canvas.width = Math.round(w * k);
      canvas.height = Math.round(hh * k);
    }
    const c = canvas.getContext('2d');
    if (c === null) return;
    c.setTransform(k, 0, 0, k, 0, 0);
    c.clearRect(0, 0, w, hh);
    draw(c, w, hh);
  };
  const watcher = new ResizeObserver(redraw);
  watcher.observe(canvas);
  return { redraw, stop: () => watcher.disconnect() };
};
