# @killerkc12/shared

Code shared by the killerkc12.in apps (FinTrack Pro, MasteryTech, TaskBoard, CarCost):

- **Single sign-on helpers** for [auth.killerkc12.in](https://auth.killerkc12.in)
- **The family look**: `<AppSwitcher>` (grid-icon menu for app headers), `<FamilyBar>` (slim green
  strip for the top of public pages) and `<FamilyFooter>`. All use one app list (`APPS`) with the
  same codes and colours as the hub page's line map, so visitors always know they're on killerkc12.in
- **`watchForUpdates({ registerSW, buildId })`**: PWA updates that only prompt when the page is really out of date
- **`showUpdateToast(onReload, options?)`**, the "new version available" notice it shows by default. On phones it's a full-width bar that keeps clear of the home indicator; pass `{ bottom: '84px' }` to sit above a bottom tab bar and `{ accent, accentText }` for the app's colour (`watchForUpdates({ toast })` passes these through). A plain string still works as the message
- **Analytics** (PostHog): `initAnalytics(site)`, `identifyUser(uid)`, `resetAnalytics()`

## Install

Apps install it straight from GitHub, pinned to an exact commit (an HTTPS tarball, so
Vercel needs no SSH key or token, and the lockfile gets an integrity checksum):

```bash
npm install https://codeload.github.com/killerkc12/killerkc12-shared/tar.gz/<commit-sha>
```

Current version: 1.7.0 (see `version` in `package.json`); apps pin a commit SHA.

Peer dependencies: `react >= 18`; `firebase >= 10` and `posthog-js` are optional (only the main entry's sign-in and analytics need them).

## Use

```js
import { ssoSignIn, goToLogin, redirectToLogin, ssoSignOut, AppSwitcher } from '@killerkc12/shared';

await ssoSignIn(auth);        // sign in with the shared session if there is one -> user | null
goToLogin();                  // send the visitor to auth.killerkc12.in and back (sign-in buttons)
redirectToLogin();            // automatic redirect; returns false if it would loop
await ssoSignOut(auth);       // log out of every app (guests only locally)

<AppSwitcher current="taskboard" />   // 'portfolio' | 'masterytech' | 'fintrack' | 'taskboard' | 'pickshelf' | 'carcost'
<FamilyBar current="taskboard" maxWidth={1280} gutter={24} />  // top of public pages; match your nav's width and side padding
<FamilyFooter note="App-specific line, e.g. a disclaimer" />

initAnalytics('taskboard');  // once, at startup (skipped on localhost)
identifyUser(user.uid);      // when signed in; ssoSignIn does this automatically
resetAnalytics();            // ssoSignOut does this automatically
```

### PWA updates

```js
import { registerSW } from 'virtual:pwa-register';
watchForUpdates({ registerSW, buildId: __BUILD_ID__ });              // default: the shared toast
watchForUpdates({ registerSW, buildId: __BUILD_ID__, onUpdate: apply => openMyModal(apply) });
```

The app's build must define `__BUILD_ID__` and write the same id to `/version.json` as
`{ "build": "<id>" }` (not precached). The page compares its own id with the deployed one at
startup, when the tab becomes visible and every 30 minutes, and prompts only if they differ. A
waiting service worker for the build the page already runs is activated silently, so a reload
never leads to a pointless "new version" prompt.

### Apps without sign-in

`@killerkc12/shared/family` exports only the family look (`AppSwitcher`, `FamilyBar`,
`FamilyFooter`, `StopMark`, `KcBadge`, `APPS`, `KC`), with no firebase or PostHog imports. It is
marked `"use client"`, so Next.js server layouts can render it directly.

### Static sites (no React)

`dist/kc-family.js` is a small plain-JavaScript build of the bar and footer (~6 KB). Copy it into
the site, since those CSPs only allow scripts from `'self'`, then mark where they go:

```html
<div data-kc-bar="pickshelf" data-kc-max-width="1100px" data-kc-gutter="24px"></div>
...
<div data-kc-footer data-kc-note="Optional line for this app" data-kc-max-width="1100px"></div>
<script src="kc-family.js" defer></script>
```

After changing the app list, copy the new `dist/kc-family.js` into PickShelf and the portfolio.

### Adding an app

Add it to `APPS` in `src/apps.ts` (same code and colour as on the hub page), release, and update
each app's pin.

## Releasing a change

1. Edit `src/`, then `npm install && npm run build`. The built `dist/` is committed, so apps
   need no build step to install it.
2. Bump `version` in `package.json` and update "Current version" above, then commit and push.
3. In each app (FinTrack Pro, MasteryTech, TaskBoard, CarCost) run the install command above with the
   new commit SHA, and push.
