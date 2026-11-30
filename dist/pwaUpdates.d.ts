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
    /** Where the deployed build id is published. Default '/version.json' ({ "build": "<id>" }). */
    versionUrl?: string;
    /** How often to check while the tab is open. Default 30 minutes. */
    intervalMs?: number;
}
/** "Update now": switch to the new service worker if one is waiting, then reload (pages are network-first). */
export declare function applyUpdate(): void;
export declare function watchForUpdates(options: WatchForUpdatesOptions): void;
export {};
