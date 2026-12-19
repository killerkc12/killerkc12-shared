// PWA updates that only prompt when the page is really out of date.
//
// A service worker update alone is a bad signal: pages are fetched network-first, so a reload already runs
// the newest code while the new service worker is still "waiting" — and the old prompt then asked users to
// update a page that was already up to date. Instead each build carries an id, the server publishes the
// deployed id in /version.json, and we compare the two:
//   - same id, new service worker waiting  -> activate it silently (no prompt, no reload)
//   - different id                         -> the page is stale: prompt
// We check at startup, when the tab becomes visible again, and periodically, so a tab left open for days
// also learns about new deploys.
import { showUpdateToast, type UpdateToastOptions } from './updateToast';

type RegisterSW = (options: {
  onNeedRefresh?: () => void;
  onRegisteredSW?: (swUrl: string, registration: ServiceWorkerRegistration | undefined) => void;
}) => unknown;

export interface WatchForUpdatesOptions {
  /** registerSW from 'virtual:pwa-register' (vite-plugin-pwa, registerType 'prompt'). */
  registerSW: RegisterSW;
  /** The id of the running build; the same value the build writes to /version.json. */
  buildId: string;
  /** Called when the page is out of date. Default: the shared toast. Call `apply` to update and reload. */
  onUpdate?: (apply: () => void) => void;
  /** Look of the default toast, e.g. { bottom: '84px', accent: '#ff8a3d' } to sit above a tab bar in the app's colour. */
  toast?: UpdateToastOptions;
  /** Where the deployed build id is published. Default '/version.json' ({ "build": "<id>" }). */
  versionUrl?: string;
  /** How often to check while the tab is open. Default 30 minutes. */
  intervalMs?: number;
}

let registration: ServiceWorkerRegistration | undefined;

/** Make the waiting service worker take over; optionally reload once it has. */
function activateWaiting(reload: boolean): boolean {
  const waiting = registration?.waiting;
  if (!waiting) return false;
  if (reload) {
    let done = false;
    const go = () => { if (!done) { done = true; window.location.reload(); } };
    navigator.serviceWorker.addEventListener('controllerchange', go, { once: true });
    setTimeout(go, 3000);   // fallback if the switch is slow or already happened
  }
  waiting.postMessage({ type: 'SKIP_WAITING' });
  return true;
}

/** "Update now": switch to the new service worker if one is waiting, then reload (pages are network-first). */
export function applyUpdate(): void {
  if (!activateWaiting(true)) window.location.reload();
}

export function watchForUpdates(options: WatchForUpdatesOptions): void {
  if (typeof window === 'undefined') return;
  const { registerSW, buildId, versionUrl = '/version.json', intervalMs = 30 * 60 * 1000 } = options;
  const onUpdate = options.onUpdate ?? ((apply: () => void) => showUpdateToast(apply, options.toast));
  let prompted = false;

  /** The deployed build id, or null if it can't be fetched (offline, or no version file yet). */
  const deployed = async (): Promise<string | null> => {
    try {
      const res = await fetch(versionUrl, { cache: 'no-store' });
      if (!res.ok) return null;
      const data = await res.json();
      return typeof data?.build === 'string' ? data.build : null;
    } catch {
      return null;
    }
  };
  const prompt = () => {
    if (prompted) return;
    prompted = true;
    onUpdate(applyUpdate);
  };
  const check = async () => {
    const live = await deployed();
    if (live && live !== buildId) prompt();
  };

  registerSW({
    async onNeedRefresh() {
      const live = await deployed();
      if (live === null || live !== buildId) prompt();   // stale page (or can't tell): ask
      else activateWaiting(false);                          // page already runs this build: switch quietly
    },
    onRegisteredSW(_url, reg) {
      registration = reg;
      setInterval(() => { reg?.update().catch(() => {}); void check(); }, intervalMs);
    },
  });

  setTimeout(() => void check(), 3000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    registration?.update().catch(() => {});
    void check();
  });
}
