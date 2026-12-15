# Testing a change

Every change gets tested on dev before it merges and on prod after it deploys,
signed in as the designated test account for that environment. A PR's testing steps should be something
Kerem can follow without reading the diff or setting anything up.

## Local QA from a fresh checkout

Any agent with repository access, Node 22.23+ and Chrome or Chromium can run this check. Start in the repository root. A system Chrome installation lets you skip the browser download.

```sh
npm ci
npx playwright-core install chromium
npm run qa:local
```

On Linux images missing browser libraries, install Chromium with `npx playwright-core install --with-deps chromium` on a machine you administer, or use the PR check. The test captures a draft, simulates a failed save, verifies the draft survives and retries the save. It bundles real components in memory and intercepts requests. It needs no server, env files, account, mailbox or production credentials. It skips CSS and cannot verify layout, Clerk, persistence or live services.

Run the check before editing. Add a failing assertion for the affected behavior in `scripts/qa/` or the relevant test suite, fix the issue, then rerun that check and `npm test`. Record the failure, fix, passing commands and outstanding checks in the PR. Keep test data synthetic.

### Signed-in development check

A worktree link only reuses files already on the same machine. On another machine use the workspace's approved development configuration for this project. Never send an env file, paste secrets into chat or use production values. Without development access, run the local checks, describe the missing service by name and hand off the signed-in check to a provisioned environment before reporting it as passed.

Use `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` from the same development instance. Use a disposable local PostgreSQL 16 database. Set both `DATABASE_URL` and `DATABASE_URL_UNPOOLED` to that same local database before running `npm run db:migrate` or starting Next. Set `RATE_LIMIT_SUBJECT_SECRET` to a random development-only value. Stop if either database target is unknown or shared. The fake Clerk option also writes to the configured database.

Start `npm run dev -- -H localhost` and run `npm run qa:dev` in a second terminal. For a different port set `QA_PORT` to match. The check opens a fresh browser context, checks for development Clerk before submitting the dev address below, verifies the exact account and dashboard, then reloads and checks both again. It closes the browser on exit. Exercise the changed flow separately and follow the production instructions after deploy.

## The test account

Use the address for the environment below.

|                | Dev                                | Prod                                                      |
| -------------- | ---------------------------------- | --------------------------------------------------------- |
| Site           | `http://localhost:3000`            | `https://ypr.app`                                         |
| Clerk instance | development (`pk_test`)            | `clerk.ypr.app`                                           |
| Email          | `the.ypr.app+clerk_test@gmail.com` | `the.ypr.app+qa@gmail.com`                                |
| Sign-in code   | `424242`, and no email is sent     | a real code, delivered to the the.ypr.app@gmail.com inbox |

Clerk reserves `+clerk_test` addresses for test mode, enabled by default on development instances. They are not ordinary production addresses: production rejected this address with “Email address must be a valid email address.” Keep production test mode disabled and use the ordinary `+qa` alias, whose real verification email reaches `the.ypr.app@gmail.com`. See [Clerk’s test-email guidance](https://clerk.com/docs/guides/development/testing/test-emails-and-phones).

Dev and prod are separate Clerk users with separate data. Create the dev one
with `npm run test-account`; dev sign-up asks for a password and the script
skips that. On prod, sign up with the address the first time.

For sign-up checks on dev, use a new address such as
`signup-1+clerk_test@example.com`. The code is still 424242.

## Dev

In a worktree, link the ignored `.env.local` from the main checkout and install
dependencies first:

```bash
bash scripts/link-worktree-env.sh
```

```bash
npm ci
```

Then run `npm run dev`, open `/sign-in` and sign in with the test account and 424242. Local dev uses whatever database `.env.local` points at, so the test
account's ideas and videos land there (see [local fake auth](local-fake-auth.md)).

Running another app's dev server in the same browser can break Clerk sign-in
on `localhost`, because cookies ignore the port. If the form never appears and
the server logs "infinite redirect loop", clear the cookies for `localhost`.

Preview deployments are switched off, because Clerk does not accept the
generated preview domains. For a quick signed-in look at a screen without
Clerk, [local fake auth](local-fake-auth.md) still works, but test the real
sign-in path with this account.

## Prod

After deployment, open [sign-in](https://ypr.app/sign-in). Agents can sign in
independently as `the.ypr.app+qa@gmail.com`. Reuse an existing session
only after confirming it belongs to that account. If another account is signed
in, use a separate browser session.

Request a code and retrieve the fresh verification email addressed to the exact
QA alias in the connected `the.ypr.app@gmail.com` inbox. Enter the code only in
the sign-in flow that requested it. Keep codes and session details out of logs
and PRs. The inbox address itself is not the QA account.

The test account's prod events reach PostHog like anyone else's. Exclude emails
matching `the.ypr.app+qa@gmail.com` and any development addresses containing `+clerk_test` when reading numbers.

## Credits

There is no manual grant. Credits come from the welcome grant and Stripe. If a
check on prod needs a purchase, ask Kerem first.

## Testing steps in a PR

Fill the PR's testing section like this:

```
Dev account: the.ypr.app+clerk_test@gmail.com (code 424242)
Prod account: the.ypr.app+qa@gmail.com (real email verification)

Dev, run by <who>:
1. Open http://localhost:3000/<page>, signed in. Expect ...
2. ...

Prod, after deploy:
1. Open https://ypr.app/<page>, signed in. Expect ...
```

Give the URL, the starting state, what to click and what should happen, plus
one check that something nearby still works. Mark each step run or not run.
A missing Clerk setup is never a reason to skip dev: everything it needs is on
this page. If a step really can't run, name the blocker and the command that
would clear it.

## Looking at the Mac editor's panels without the app

`PanelSnapshotTests` draws every editor tab to a PNG, light and dark, at a
narrow and a wide pane width. It needs no sign-in and does not touch the
installed app, so run it after any change to a panel and look at the pictures
before installing a build.

```bash
cd native-macos && YAPPER_SNAPSHOT_DIR=/tmp/panels swift test --filter PanelSnapshotTests
```

`YAPPER_SNAPSHOT_TABS=captions,text` limits it to those tabs.
`YAPPER_SNAPSHOT_SELECT` picks what is selected: `text` for the text layer,
`background` for a library background added to the track, `layout` for a split
screen with a gradient behind it. The default selects a caption.
`YAPPER_SNAPSHOT_SHELF=backgrounds` opens the Media tab on its library.

The same run writes `editor-dark.png` and `editor-light.png`: the whole editor
with its rail, panes and timeline. `YAPPER_SNAPSHOT_PRIMARY`,
`YAPPER_SNAPSHOT_SECONDARY` and `YAPPER_SNAPSHOT_LAYOUT` choose its panes and
layout. The video in the preview is blank there, because a player layer
cannot be captured this way. The test does nothing when
`YAPPER_SNAPSHOT_DIR` is unset, which is how CI runs it.

Dragging, hover labels and the video in the preview still need the real app.
