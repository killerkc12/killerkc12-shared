// Small "new version available" notice for the PWA service worker. Plain DOM with inline
// styles so it looks the same in every app regardless of its CSS setup.

let shown: HTMLElement | null = null;

/** Shows a bottom notice with a Reload button. `onReload` should activate the new version. */
export function showUpdateToast(onReload: () => void, message = 'A new version is available.'): void {
  if (typeof document === 'undefined' || shown) return;
  const el = document.createElement('div');
  el.setAttribute('role', 'status');
  el.style.cssText = [
    'position:fixed', 'left:50%', 'bottom:20px', 'transform:translateX(-50%)', 'z-index:2147483000',
    'display:flex', 'align-items:center', 'gap:12px', 'max-width:calc(100vw - 24px)',
    'padding:10px 10px 10px 16px', 'border-radius:14px', 'background:#17181c', 'color:#f2f2f4',
    'font:500 14px/1.4 Inter,system-ui,sans-serif', 'box-shadow:0 12px 32px -8px rgba(0,0,0,.45)',
    'border:1px solid #2e3038',
  ].join(';');
  const text = document.createElement('span');
  text.textContent = message;
  const reload = document.createElement('button');
  reload.type = 'button';
  reload.textContent = 'Reload';
  reload.style.cssText = 'border:0;border-radius:10px;padding:8px 14px;background:#2684fc;color:#fff;font:600 14px Inter,system-ui,sans-serif;cursor:pointer';
  reload.onclick = () => { reload.disabled = true; reload.textContent = 'Updating…'; onReload(); };
  const close = document.createElement('button');
  close.type = 'button';
  close.setAttribute('aria-label', 'Dismiss');
  close.textContent = '×';
  close.style.cssText = 'border:0;background:transparent;color:#9a9daa;font-size:20px;line-height:1;padding:4px 6px;cursor:pointer';
  close.onclick = () => { el.remove(); shown = null; };
  el.append(text, reload, close);
  document.body.appendChild(el);
  shown = el;
}
