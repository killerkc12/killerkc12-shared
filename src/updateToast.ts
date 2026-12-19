// Small "new version available" notice for the PWA service worker. Plain DOM with inline
// styles so it looks the same in every app regardless of its CSS setup.
//
// Phones: a full-width bar (minus a margin) that keeps clear of the home indicator, and of an
// app's bottom tab bar when the app passes its height as `bottom`. Wider screens: a compact
// card centred at the bottom.

export interface UpdateToastOptions {
  /** Text before the button. Default 'A new version is available.' */
  message?: string;
  /** Button label. Default 'Update'. */
  action?: string;
  /** Distance from the bottom of the screen, e.g. '76px' to sit above a 64px tab bar. Default '16px'. The safe area is added on top. */
  bottom?: string;
  /** Button colour (the app's accent). Default '#2684fc'. */
  accent?: string;
  /** Button text colour. Default '#fff'. */
  accentText?: string;
}

let shown: HTMLElement | null = null;

/** Shows a bottom notice with an update button. `onReload` should activate the new version. */
export function showUpdateToast(onReload: () => void, options: string | UpdateToastOptions = {}): void {
  if (typeof document === 'undefined' || shown) return;
  const o: UpdateToastOptions = typeof options === 'string' ? { message: options } : options;
  const accent = o.accent || '#2684fc';
  const bottom = o.bottom || '16px';

  const el = document.createElement('div');
  el.setAttribute('role', 'status');
  el.setAttribute('aria-live', 'polite');
  el.style.cssText = [
    'position:fixed', 'left:12px', 'right:12px', `bottom:calc(${bottom} + env(safe-area-inset-bottom, 0px))`,
    'margin:0 auto', 'max-width:440px', 'box-sizing:border-box', 'z-index:2147483000',
    'display:flex', 'align-items:center', 'gap:10px',
    'padding:10px 8px 10px 14px', 'border-radius:16px', 'background:#17181c', 'color:#f2f2f4',
    'font:500 14px/1.35 Inter,system-ui,-apple-system,sans-serif', 'box-shadow:0 12px 32px -6px rgba(0,0,0,.55)',
    'border:1px solid #2e3038', 'transform:translateY(12px)', 'opacity:0', 'transition:transform .2s ease-out,opacity .2s ease-out',
  ].join(';');

  const dot = document.createElement('span');
  dot.setAttribute('aria-hidden', 'true');
  dot.style.cssText = `flex:none;width:8px;height:8px;border-radius:50%;background:${accent}`;

  const text = document.createElement('span');
  text.textContent = o.message || 'A new version is available.';
  text.style.cssText = 'flex:1;min-width:0';

  const reload = document.createElement('button');
  reload.type = 'button';
  reload.textContent = o.action || 'Update';
  reload.style.cssText = `flex:none;border:0;border-radius:10px;min-height:40px;padding:0 16px;background:${accent};color:${o.accentText || '#fff'};font:700 14px Inter,system-ui,-apple-system,sans-serif;cursor:pointer;white-space:nowrap`;
  reload.onclick = () => { reload.disabled = true; reload.textContent = 'Updating…'; onReload(); };

  const close = document.createElement('button');
  close.type = 'button';
  close.setAttribute('aria-label', 'Dismiss');
  close.textContent = '×';
  close.style.cssText = 'flex:none;border:0;background:transparent;color:#9a9daa;font-size:22px;line-height:1;width:36px;height:40px;cursor:pointer;border-radius:10px';
  close.onclick = () => { el.remove(); shown = null; };

  el.append(dot, text, reload, close);
  document.body.appendChild(el);
  shown = el;
  requestAnimationFrame(() => { el.style.transform = 'none'; el.style.opacity = '1'; });
}
