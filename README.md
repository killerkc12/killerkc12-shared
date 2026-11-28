# @killerkc12/shared

Code shared by the killerkc12.in apps (FinTrack Pro, MasteryTech, TaskBoard):

- **Single sign-on helpers** for [auth.killerkc12.in](https://auth.killerkc12.in)
- **`<AppSwitcher>`**, the menu for jumping between apps

## Install

Apps install it straight from GitHub, pinned to a release tag:

```json
"dependencies": {
  "@killerkc12/shared": "github:killerkc12/killerkc12-shared#v1.0.0"
}
```

Peer dependencies: `react >= 18` and `firebase >= 10`, which every app already has.

## Use

```js
import { ssoSignIn, goToLogin, redirectToLogin, ssoSignOut, AppSwitcher } from '@killerkc12/shared';

await ssoSignIn(auth);        // sign in with the shared session if there is one -> user | null
goToLogin();                  // send the visitor to auth.killerkc12.in and back (sign-in buttons)
redirectToLogin();            // automatic redirect; returns false if it would loop
await ssoSignOut(auth);       // log out of every app (guests only locally)

<AppSwitcher current="taskboard" />   // 'fintrack' | 'masterytech' | 'taskboard'
```

## Releasing a change

1. Edit `src/`, then `npm install && npm run build` (the built `dist/` is committed, so apps
   need no build step to install it).
2. Bump `version` in `package.json`, commit, and tag: `git tag v1.1.0 && git push --tags`.
3. In each app, change the `#v1.0.0` in its dependency to the new tag and run `npm install`.
