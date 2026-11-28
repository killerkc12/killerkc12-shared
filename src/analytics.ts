// Shared PostHog setup for killerkc12.in apps. One PostHog project covers every site;
// each event carries a `site` property so the dashboard can be filtered per site.
import posthog from 'posthog-js';

const KEY = 'phc_CFNWkYzetFBf9KmMQcZn9ej57x5sVqRGod7KDHLRFP6g'; // public project key (send-only)
const HOST = 'https://us.i.posthog.com';

let started = false;

/**
 * Starts analytics for one site. No cookies (state lives in localStorage), anonymous visitors
 * don't create person profiles, page text is masked in autocaptured clicks, and session
 * recording is off (these apps show private data such as money and tasks).
 */
export function initAnalytics(site: string): void {
  if (started || typeof window === 'undefined') return;
  if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') return; // no dev traffic
  posthog.init(KEY, {
    api_host: HOST,
    defaults: '2026-08-30',
    persistence: 'localStorage',
    person_profiles: 'identified_only',
    mask_all_text: true,
    disable_session_recording: true,
  });
  posthog.register({ site });
  started = true;
}

/** Links this visitor to a signed-in account (user ID only, no email or name). */
export function identifyUser(uid: string): void {
  if (started && uid) posthog.identify(uid);
}

/** Forgets the signed-in account on this device, e.g. on sign-out. */
export function resetAnalytics(): void {
  if (started) posthog.reset();
}
