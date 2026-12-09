# Private meal planner — release readiness

Provider settings were first checked November 20, 2026 (UTC); release execution
was updated December 9. Seth authorized proceeding toward production on
December 8, accepted a real-session expiry check after deployment, and did not
require a separate downtime approval. This records progress, **not a completed
deployment**. Recheck mutable provider settings before the production merge.
The accepted implementation and archived OpenSpec change remain closed;
see [VERIFICATION](VERIFICATION.md) for their earlier evidence.

## Release execution checkpoint — December 8

- Refreshed `origin/main` at `f5fdcda` and merged it into the planner branch at
  `1c9bab9`, preserving the already-merged Punch Cards changes. The two package
  conflicts were resolved by retaining both test suites and their dependencies.
  Node 26 checks passed: 13 private tests, 10 Punch Cards tests, TypeScript,
  18 browser checks (2 skipped), two strict OpenSpec specs, `git diff --check`,
  and a fixture-free local build without Contentful variables. That local build
  does not prove genuine CMS content. The head was pushed to the feature branch;
  Vercel Preview reported success for that exact SHA. The preview is protected,
  so a rendered page check by the agent remains unverified. [Draft PR #11](https://github.com/sethpkendall/spk-portfolio-site/pull/11)
  tracks the release. `main` remains at `f5fdcda`.
- Reverified Neon project `red-butterfly-13807271`: the default `production`
  branch is `br-gentle-rain-berb08uc`, distinct from `private-planner-dev`.
  Its private planner schema and public migration ledger were absent. Applied
  only `001_private_meal_planner` using the direct production owner connection;
  verified the recorded SQL checksum, five private tables, and zero plan rows.
  Created `private_planner_app` scoped to DML on the private schema, proved it
  has no superuser/admin membership, and verified a pooled login and read.
  Neon Data API was not provisioned for this branch.
- Set the production Auth trusted domain to exactly
  `https://sethpkendall.com`, named the app **Private Meal Planner**, and
  disabled localhost access. The production email provider still reports
  Neon's shared sender. On December 9, Seth explicitly accepted its delivery
  limits and reliability for this personal app; dedicated SMTP is not a launch
  requirement. Vercel production variables are **not configured**; no
  production deployment has occurred.

## Production configuration checkpoint — December 9

- Seth chose to retain Neon's shared Auth email sender for this personal app,
  accepting its delivery limits and reliability. Dedicated SMTP is not a
  launch gate; real owner-code delivery remains a post-deploy check.
- Seth authorized the Vercel CLI device login. Inspected the existing project
  `prj_NLzpiLrj8dygQTan2yk45r5cwgX6`: GitHub repo
  `sethpkendall/spk-portfolio-site`, production branch `main`, Next.js,
  Node 26.x. The only preexisting variables were four Contentful variables in
  all environments; they were preserved. The last known-ready production
  deployment is `dpl_FLtR7fCAhxYZmWPsAgiFMiLyzKkc` for `f5fdcda`.
- Added only five **Production** variables: `DATABASE_URL` uses the verified
  pooled `private_planner_app` role on the production Neon branch;
  `NEON_AUTH_BASE_URL` matches that branch; the cookie secret is random and
  stable in Vercel; the configured owner email came from the local ignored
  environment; and `APP_ORIGIN` is `https://sethpkendall.com`. Verified all
  five names appear in Production. The credential values were not printed,
  and neither Neon management nor migration credentials were added.
- PR #11 at `8aec896` is mergeable with passing Vercel Preview checks. The
  Preview is protected and rendered CMS-backed routes were not independently
  inspected by the agent; earlier owner-reported Preview route checks and
  local automated checks are recorded above. No production merge/deploy yet.

## Preview QA checkpoint — November 19–20

- Seth approved a preview-only push of `work/private-meal-planner-neon` at
  `aaa8942`. That exact ref was pushed; Vercel reported a successful deployment.
  `main` was not pushed. The preview is behind Vercel Authentication, so the
  agent has not inspected rendered pages directly.
- Seth's mobile check found a meal-name input layout failure on the public
  demo, broken styling on the demo link, and `/auth/sign-in` unavailable. The
  private sign-in unavailability is expected until preview runtime variables
  are configured; it is not a completed login check. Homepage and post QA
  had not yet been reported. A later Chrome-on-Android screenshot shows the keyboard
  open with the Add Meal drawer compressed into a shallow white strip, its
  title clipped, and the meal-name field partly covered. This corroborated the
  reproduced drawer collapse before the fix was deployed. Seth suspected the
  issue might disappear on deployment to `main`; no production deployment was
  needed to test that possibility.
- Local follow-up `fb97b20` removes Vaul's `fixed` setting from the mobile
  meal sheets, which otherwise cumulatively shrank the drawer during staged
  keyboard viewport changes, and gives demo links a visible violet underline.
  Mobile browser regressions and TypeScript passed locally. On November 20,
  Seth authorized a preview-only update. The clean feature branch was pushed
  at `6cb6589`; Vercel reported the deployment complete. Seth then retried
  Add Meal with the Android keyboard open and reported **“It's fixed.”** This
  verifies that specific on-device preview failure. Seth subsequently reported
  that the preview homepage, posts, demo-link styling, and public-demo
  continuity all pass. These are owner-reported rendered-page checks; the agent
  could not inspect the authenticated preview directly. They do not verify the
  private sign-in flow or the unrun development real-session checks. No
  production action was taken.
- During the November 20 private development-portal owner-session check, Seth
  signed in successfully and reported that the earlier meal-name focus error
  did not recur. He also reported a distinct mobile usability problem: the
  Add Meal drawer is largely obscured by the keyboard, making lower form fields
  difficult to use. In a later edit of the saved test meal, focusing the name
  moved the form above the keyboard, but a short upward scroll triggered the
  discard-changes prompt as though he had dragged the drawer closed; tapping
  **Add ingredient** focused the Instructions field instead. These are
  owner-reported mobile interactions, not yet reproduced by the agent. They
  remained open for a separate focused UI session; the December 8 retest below
  covers them, not the earlier keyboard-fix pass.
- The development stale-edit/recovery check passed on November 20: tab 1 saved
  disposable meal A; tab 2, left stale, rejected meal B with the expected
  conflict message; **Discard draft and refresh** then
  showed A in the slot.
- The development grocery continuity check passed on November 20: the meal's
  Hotdog ingredient appeared as a grocery row with quantity 1 and unit Unit;
  Seth marked it acquired in tab 1 and confirmed the acquired state remained
  after refreshing tab 2. This is owner-reported cross-tab verification.
- The development export check passed on November 20: Seth tapped **Export**
  in tab 2 and confirmed that the JSON file downloaded. Its contents and
  restorability were not independently inspected; the app has no user-facing
  import. The test planner data was later cleared as described below.
- On November 21, Seth signed out in tab 2 and observed tab 1 replace its
  private planner with the sign-in view without a refresh. After he refreshed
  tab 1, it still displayed the sign-in view and no private plan. These are
  owner-reported cross-tab clearing and fresh-load sign-out checks; the HTTP
  response was not independently captured.
  The unconditional **Retry sign-out** button on the cleared tab was a UI
  defect, not evidence of a sign-out failure; the local branch now displays
  it only when sign-out actually reports an error. The refreshed view also
  exposed a full-width hover underline on **Sign in** from global link CSS;
  a follow-up local fix scopes its underline and focus outline to the text.
- Seth confirmed on November 21 that the local preview reopened and the
  sign-in link styling fix looked good on his device. This is owner-reported
  visual acceptance of the local fix, not a deployed-preview check.
- Seth then observed that the initiating tab briefly showed the signed-out
  fallback before navigating to the email sign-in screen. This is the expected
  immediate private-data clear followed by confirmed server sign-out, but the
  transient page is visually jarring. A local fix now shows only **Signing
  out…** during that request; successful navigation and failed-sign-out retry
  behavior are unchanged. Seth later passed the on-device visual retest below.
- On November 21, Seth opened the browser-local demo from the signed-out flow
  and confirmed it works with his previous local data still present. This is
  owner-reported development demo-continuity verification; no demo or private
  planner records were changed by this check.
- On December 7, Seth reported that he had previously completed the in-app
  confirmed clear and observed the expected empty planner. A read-only check
  through the restricted development runtime role found zero meals, foods,
  ingredient links, and grocery rows. The single plan row remains as the
  intended revision tombstone. This closes the development confirmed-clear
  gate; the exact date of Seth's in-app action was not recorded. The local-demo
  continuity check above occurred before the clear and was not repeated after it.
- On December 8, Seth reported that signing out on his phone showed only
  **Signing out…** before the email sign-in screen, with no fallback or private
  data flash. This closes the visual transition retest as an owner-reported
  development preview pass; an HTTP response was not independently captured.
  A sign-out pass does not establish natural session expiry.
- A December 7 local follow-up replaces only the private meal editor's mobile
  draggable sheet with a fixed, scrollable dialog sized to the visual viewport.
  This targets the distinct keyboard obstruction, scroll-dismiss prompt, and
  misdirected **Add ingredient** tap. The public demo retains its existing
  drawer. TypeScript and four focused mobile browser scenarios passed, including
  a simulated keyboard resize, ingredient tap, scroll, full meal flow, demo
  drawer, and mocked 401 expiry behavior. On December 8, Seth reported that
  adding a meal after signing back in worked on Android and left the session
  signed in. He subsequently confirmed that opening the keyboard, scrolling,
  and tapping **Add ingredient** worked as expected on the phone. This closes
  the focused mobile interaction retest as an owner-reported development
  preview pass. The live owner-session expiry check remains open; the sign-out
  transition passed as recorded above.

## Historical candidate and observed state — November 20

| Area | Result |
| --- | --- |
| Git | Feature branch preview was updated at `6cb6589`; remote `main` was last rechecked at `276e928` and was not changed. The full branch includes OpenSpec setup, the Next.js upgrade, planner code/tests, and operational documentation. Recheck the current three-dot diff before publication. PR state remains unverified because GitHub API access is unavailable in this session. |
| Preview QA | Seth verified the Android Add Meal keyboard fix, homepage, posts, demo-link styling, and public-demo continuity on the authenticated feature-branch preview. Private owner-session flows remain unverified there because preview runtime variables are not configured. |
| Public site | `https://sethpkendall.com/` and `/showcase/meal-planner` return 200 from Vercel; `www` redirects to the canonical host. `/meal-planner` and `/auth/sign-in` still return 404. Seth identified the existing Vercel project as [`seth-kendalls-projects/spk-portfolio-site`](https://vercel.com/seth-kendalls-projects/spk-portfolio-site) and confirmed that pushing the feature branch creates a preview and pushing `main` redeploys production. The private project URL is not independently readable with current credentials, so project ID, connected-repository settings, build/runtime settings, and rollback controls remain uninspected. |
| Vercel variables | Seth's November 19 screenshot shows `CONTENTFUL_CMA_TOKEN`, `CONTENTFUL_ACCESS_TOKEN`, and `CONTENTFUL_SPACE_ID` marked “All Environments,” plus a first variable whose displayed name is truncated to `CONTENTFUL_P…CCESS_TOKEN` (likely the preview access token, but not verified). It exposes no values. The planner runtime names, `CONTENTFUL_PREVIEW_SECRET`, and `CONTENTFUL_REVALIDATE_SECRET` are not shown; the screenshot does not establish whether they are absent elsewhere. The CMA token is for content management, not the runtime delivery token used by the site build. |
| Neon | Read-only scoped API confirmed project `red-butterfly-13807271` (`Meal-planner`, AWS Ohio, PostgreSQL 18). Default `production` is `br-gentle-rain-berb08uc`; `private-planner-dev` is child `br-fragrant-base-bev6mh1o`. Production Auth uses `https://ep-calm-queen-bexyouy8.neonauth.c-9.us-east-2.aws.neon.tech/neondb/auth`, has no trusted domains, uses shared email delivery, and has only `neondb_owner` in the role list. The prior development migration and live checks did not touch production; production schema presence was not queried in this check. |
| Automated checks | Fresh Node 26: 13/13 private tests, TypeScript, 14/14 Chromium browser tests, strict validation of both main specs, and `git diff --check` passed. A fixture-backed build generated all 16 pages; this only checks route/framework compatibility. |
| Genuine build | **Blocked.** With `NODE_OPTIONS` unset and no Contentful variables in the local ignored environment, Next 16.4.6 compiled and typechecked, then failed while prerendering `/` because `getAllPosts` returned no posts. The fixture must never be used for deployment. React 18 deprecation and stale Browserslist warnings remain. |

## Remaining work before and after production merge

1. Merge the final PR head to `main` under Seth's December 8 authorization;
   this triggers the existing Vercel production deployment. The protected
   Preview's rendered CMS content remains an agent-verification gap; given
   Seth's low-downtime-concern personal release, public routes will be checked
   live rather than treating that gap as a deployment blocker.
2. Verify the exact production deployment and public/homepage/post/demo routes,
   anonymous and non-owner denial, then owner-code delivery and owner
   login/save/reload with Seth. Real-session expiry is explicitly deferred
   until after deployment. Revisit dedicated SMTP only if delivery is inadequate.

## Release sequence — authorized December 8; remaining dependencies above

1. Confirm the final PR head and merge to `main` under Seth's December 8
   authorization. The production Neon migration, restricted role, trusted
   origin, app name, localhost hardening, and Vercel server variables are
   complete. Do not copy development meals, reset a branch, or expose the
   private schema in Neon Data API.
2. Verify the exact deployment commit/URL, owner login/save/reload, anonymous
   and non-owner denial, public demo, homepage/posts, and email delivery.
   Record actual results; check natural expiry later as Seth requested.

**Rollback boundary:** retain the private schema and data. Reassign the domain to
the last known-good Vercel deployment or revert the application commit, after
verifying the project-specific rollback mechanism. This rolls back code, **not**
database writes, email configuration, or owner data. Any database restoration is
a separate reviewed operation. Do not use the fixture build as a rollback artifact.

The December 8–9 release work changed production Neon schema, role, and Auth
settings, added only the five production Vercel planner variables, and pushed
the feature branch for Preview. It has **not** merged to `main` or deployed
production. Seth's December 8 instruction to proceed covers those steps.
