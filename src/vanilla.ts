// Plain-JavaScript version of the family bar and footer, for static sites without React
// (PickShelf, Portfolio, the hub). Built to dist/kc-family.js; copy that file into the site
// (CSPs there only allow 'self' scripts) and mark where the bar and footer go:
//
//   <div data-kc-bar="pickshelf" data-kc-max-width="1100px" data-kc-gutter="24px"></div>
//   ...
//   <div data-kc-footer data-kc-note="Optional app line" data-kc-max-width="1100px"></div>
//   <script src="kc-family.js" defer></script>
//
// Everything is built with DOM calls and element.style, so it works under strict CSPs.
import { APPS, HUB_URL, KC, type FamilyApp } from './apps';

const FONT = 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
const SVG_NS = 'http://www.w3.org/2000/svg';

type Style = Partial<Record<keyof CSSStyleDeclaration, string>>;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, style: Style = {}, attrs: Record<string, string> = {}, children: (Node | string)[] = []): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  Object.assign(node.style, style);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  for (const c of children) node.append(c);
  return node;
}

function stopMark(app: FamilyApp, size: number): HTMLElement {
  return el('span', {
    width: `${size}px`, height: `${size}px`, borderRadius: '50%', flex: 'none', boxSizing: 'border-box',
    background: KC.green, border: `${Math.max(3, Math.round(size / 9))}px solid ${app.color}`, color: '#fff',
    display: 'inline-grid', placeItems: 'center', fontFamily: FONT, fontWeight: '700', fontSize: `${Math.round(size * 0.3)}px`, lineHeight: '1',
  }, { 'aria-hidden': 'true' }, [app.code]);
}

function kcBadge(size: number): HTMLElement {
  return el('span', {
    width: `${size}px`, height: `${size}px`, borderRadius: '50%', flex: 'none', background: KC.coral, color: '#fff',
    display: 'inline-grid', placeItems: 'center', fontFamily: FONT, fontWeight: '700', fontSize: `${Math.round(size * 0.45)}px`, lineHeight: '1',
  }, { 'aria-hidden': 'true' }, ['KC']);
}

function chevron(): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('width', '10'); svg.setAttribute('height', '10'); svg.setAttribute('viewBox', '0 0 10 10'); svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', 'M1 3l4 4 4-4'); path.setAttribute('stroke', 'currentColor'); path.setAttribute('stroke-width', '1.5'); path.setAttribute('fill', 'none');
  svg.append(path);
  return svg;
}

function appMenu(current: string): HTMLElement {
  const menu = el('div', {
    position: 'absolute', right: '0', top: 'calc(100% + 6px)', width: '280px', maxWidth: 'calc(100vw - 24px)', background: '#fff', color: KC.ink,
    borderRadius: '16px', boxShadow: '0 20px 40px -12px rgba(0,0,0,.35)', border: `1px solid ${KC.line}`, padding: '8px', zIndex: '1000',
    fontFamily: FONT, textAlign: 'left', display: 'none',
  }, { role: 'menu' });
  menu.append(el('p', { fontSize: '12px', fontWeight: '600', color: KC.soft, padding: '8px 10px 6px', margin: '0' }, {}, ['killerkc12.in apps']));
  for (const a of APPS) {
    const here = a.id === current;
    const text = el('span', {}, {}, [
      el('span', { display: 'block', fontSize: '15px', fontWeight: '600', lineHeight: '1.2' }, {}, [a.name]),
      el('span', { display: 'block', fontSize: '12px', color: KC.soft, marginTop: '2px' }, {}, [a.text]),
    ]);
    const item = el('a', {
      display: 'flex', alignItems: 'center', gap: '12px', padding: '10px', borderRadius: '12px', textDecoration: 'none', color: KC.ink,
      background: here ? KC.tint : '',
    }, { href: a.url, role: 'menuitem', ...(here ? { 'aria-current': 'page' } : {}) }, [stopMark(a, 34), text]);
    if (here) item.append(el('span', { marginLeft: 'auto', fontSize: '11px', fontWeight: '600', color: KC.soft }, {}, ["You're here"]));
    item.addEventListener('mouseenter', () => { item.style.background = KC.tint; });
    item.addEventListener('mouseleave', () => { item.style.background = here ? KC.tint : ''; });
    menu.append(item);
  }
  menu.append(el('a', {
    display: 'block', textAlign: 'center', fontSize: '13px', fontWeight: '600', color: KC.green, textDecoration: 'none', padding: '10px',
    marginTop: '4px', borderTop: `1px solid ${KC.line}`,
  }, { href: HUB_URL }, ['All projects on killerkc12.in →']));
  return menu;
}

export function renderBar(host: HTMLElement): void {
  const current = host.dataset.kcBar ?? '';
  const maxWidth = host.dataset.kcMaxWidth ?? '1152px';
  const gutter = host.dataset.kcGutter ?? '16px';
  const menu = appMenu(current);
  const button = el('button', {
    display: 'flex', alignItems: 'center', gap: '6px', background: 'transparent', color: 'rgba(255,255,255,.92)', border: '0',
    borderRadius: '999px', padding: '4px 10px', cursor: 'pointer', font: 'inherit',
  }, { type: 'button', 'aria-expanded': 'false', 'aria-haspopup': 'menu' }, ['All apps', chevron()]);
  const wrap = el('div', { position: 'relative' }, {}, [button, menu]);

  const setOpen = (open: boolean) => {
    menu.style.display = open ? 'block' : 'none';
    button.style.background = open ? 'rgba(255,255,255,.12)' : 'transparent';
    button.setAttribute('aria-expanded', String(open));
  };
  button.addEventListener('click', () => setOpen(menu.style.display === 'none'));
  document.addEventListener('mousedown', (e) => { if (!wrap.contains(e.target as Node)) setOpen(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });

  const home = el('a', { display: 'flex', alignItems: 'center', gap: '8px', color: 'rgba(255,255,255,.92)', textDecoration: 'none', fontWeight: '600' },
    { href: HUB_URL }, [kcBadge(20), 'killerkc12.in']);
  const inner = el('div', {
    maxWidth, margin: '0 auto', padding: `6px ${gutter}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  }, {}, [home, wrap]);
  const bar = el('div', { background: KC.green, color: '#fff', fontFamily: FONT, fontSize: '13px', lineHeight: '1.4', position: 'relative', zIndex: '900' }, {}, [inner]);
  host.replaceChildren(bar);
}

const SOCIALS = [
  ['GitHub', 'https://github.com/killerkc12'],
  ['LinkedIn', 'https://www.linkedin.com/in/killerkc12/'],
  ['YouTube', 'https://www.youtube.com/channel/UCAmdURTMLgwCJuiswA9P2Gg/'],
];

export function renderFooter(host: HTMLElement): void {
  const maxWidth = host.dataset.kcMaxWidth ?? '1152px';
  const gutter = host.dataset.kcGutter ?? '16px';
  const note = host.dataset.kcNote;
  const link: Style = { color: KC.nightSoft, textDecoration: 'none' };

  const grid = el('div', { maxWidth, margin: '0 auto', padding: `40px ${gutter}`, boxSizing: 'border-box', display: 'grid', gap: '24px' });
  if (note) grid.append(el('div', { background: KC.nightCard, color: KC.nightText, borderRadius: '12px', padding: '12px 16px' }, {}, [note]));

  const nav = el('nav', { display: 'flex', flexWrap: 'wrap', gap: '8px 20px' }, { 'aria-label': 'killerkc12 apps' });
  for (const a of APPS) {
    nav.append(el('a', { ...link, display: 'flex', alignItems: 'center', gap: '6px' }, { href: a.url }, [
      el('span', { width: '8px', height: '8px', borderRadius: '50%', background: a.color }, { 'aria-hidden': 'true' }), a.name,
    ]));
  }
  grid.append(el('div', { display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }, {}, [
    el('a', { display: 'flex', alignItems: 'center', gap: '8px', color: KC.nightText, textDecoration: 'none', fontWeight: '600' }, { href: HUB_URL },
      [kcBadge(24), 'A killerkc12.in project']),
    nav,
  ]));

  const bottom = el('div', { display: 'flex', flexWrap: 'wrap', gap: '20px', fontSize: '12px' });
  for (const [label, url] of SOCIALS) bottom.append(el('a', link, { href: url }, [label]));
  bottom.append(el('span', { marginLeft: 'auto' }, {}, [`© ${new Date().getFullYear()} Kiran Chavan`]));
  grid.append(bottom);

  host.replaceChildren(el('footer', { background: KC.night, color: KC.nightSoft, fontFamily: FONT, fontSize: '14px', lineHeight: '1.5' }, {}, [grid]));
}

function init(): void {
  document.querySelectorAll<HTMLElement>('[data-kc-bar]').forEach(renderBar);
  document.querySelectorAll<HTMLElement>('[data-kc-footer]').forEach(renderFooter);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
