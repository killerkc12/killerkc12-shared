# @killerkc12/shared

Code shared by the killerkc12.in apps (FinTrack Pro, MasteryTech, TaskBoard):

- **Single sign-on helpers** for [auth.killerkc12.in](https://auth.killerkc12.in)
- **`<AppSwitcher>`**, the menu for jumping between apps
- **`watchForUpdates({ registerSW, buildId })`**: PWA updates that only prompt when the page is really out of date
- **`showUpdateToast(onReload)`**, the "new version available" notice it shows by default
- **Analytics** (PostHog): `initAnalytics(site)`, `identifyUser(uid)`, `resetAnalytics()`

## Install

Apps install it straight from GitHub, pinned to an exact commit (an HTTPS tarball, so
Vercel needs no SSH key or token, and the lockfile gets an integrity checksum):

```bash
npm install https://codeload.github.com/killerkc12/killerkc12-shared/tar.gz/<commit-sha>
```

Current version: 1.3.0 (see `version` in `package.json`); apps pin a commit SHA.

Peer dependencies: `react >= 18`, `firebase >= 10` and `posthog-js`.

## Use

```js
import { ssoSignIn, goToLogin, redirectToLogin, ssoSignOut, AppSwitcher } from '@killerkc12/shared';

await ssoSignIn(auth);        // sign in with the shared session if there is one -> user | null
goToLogin();                  // send the visitor to auth.killerkc12.in and back (sign-in buttons)
redirectToLogin();            // automatic redirect; returns false if it would loop
await ssoSignOut(auth);       // log out of every app (guests only locally)

<AppSwitcher current="taskboard" />   // 'fintrack' | 'masterytech' | 'taskboard'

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

## Releasing a change

1. Edit `src/`, then `npm install && npm run build`. The built `dist/` is committed, so apps
   need no build step to install it.
2. Bump `version` in `package.json` and update "Current version" above, then commit and push.
3. In each app (FinTrack Pro, MasteryTech, TaskBoard) run the install command above with the
   new commit SHA, and push.
