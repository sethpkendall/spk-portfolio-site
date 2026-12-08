# Private meal planner — release readiness

Provider settings checked November 20, 2026 (UTC); development QA evidence
updated December 8. This is a preparation record, **not deployment approval**.
Recheck mutable provider settings immediately before an approved release.
The accepted implementation and archived OpenSpec change remain closed;
see [VERIFICATION](VERIFICATION.md) for their earlier evidence.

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
  remain open for a separate focused UI session; do not treat the earlier
  keyboard-fix pass as covering them.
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
  signed in. This confirms meal creation on device, but his report did not
  separately specify whether keyboard obstruction, scroll-dismiss, and the
  **Add ingredient** tap all passed; keep those focused checks open. The live
  owner-session expiry check also remains open; the sign-out transition passed
  as recorded above.

## Candidate and observed state

| Area | Result |
| --- | --- |
| Git | Feature branch preview was updated at `6cb6589`; remote `main` was last rechecked at `276e928` and was not changed. The full branch includes OpenSpec setup, the Next.js upgrade, planner code/tests, and operational documentation. Recheck the current three-dot diff before publication. PR state remains unverified because GitHub API access is unavailable in this session. |
| Preview QA | Seth verified the Android Add Meal keyboard fix, homepage, posts, demo-link styling, and public-demo continuity on the authenticated feature-branch preview. Private owner-session flows remain unverified there because preview runtime variables are not configured. |
| Public site | `https://sethpkendall.com/` and `/showcase/meal-planner` return 200 from Vercel; `www` redirects to the canonical host. `/meal-planner` and `/auth/sign-in` still return 404. Seth identified the existing Vercel project as [`seth-kendalls-projects/spk-portfolio-site`](https://vercel.com/seth-kendalls-projects/spk-portfolio-site) and confirmed that pushing the feature branch creates a preview and pushing `main` redeploys production. The private project URL is not independently readable with current credentials, so project ID, connected-repository settings, build/runtime settings, and rollback controls remain uninspected. |
| Vercel variables | Seth's November 19 screenshot shows `CONTENTFUL_CMA_TOKEN`, `CONTENTFUL_ACCESS_TOKEN`, and `CONTENTFUL_SPACE_ID` marked “All Environments,” plus a first variable whose displayed name is truncated to `CONTENTFUL_P…CCESS_TOKEN` (likely the preview access token, but not verified). It exposes no values. The planner runtime names, `CONTENTFUL_PREVIEW_SECRET`, and `CONTENTFUL_REVALIDATE_SECRET` are not shown; the screenshot does not establish whether they are absent elsewhere. The CMA token is for content management, not the runtime delivery token used by the site build. |
| Neon | Read-only scoped API confirmed project `red-butterfly-13807271` (`Meal-planner`, AWS Ohio, PostgreSQL 18). Default `production` is `br-gentle-rain-berb08uc`; `private-planner-dev` is child `br-fragrant-base-bev6mh1o`. Production Auth uses `https://ep-calm-queen-bexyouy8.neonauth.c-9.us-east-2.aws.neon.tech/neondb/auth`, has no trusted domains, uses shared email delivery, and has only `neondb_owner` in the role list. The prior development migration and live checks did not touch production; production schema presence was not queried in this check. |
| Automated checks | Fresh Node 26: 13/13 private tests, TypeScript, 14/14 Chromium browser tests, strict validation of both main specs, and `git diff --check` passed. A fixture-backed build generated all 16 pages; this only checks route/framework compatibility. |
| Genuine build | **Blocked.** With `NODE_OPTIONS` unset and no Contentful variables in the local ignored environment, Next 16.4.6 compiled and typechecked, then failed while prerendering `/` because `getAllPosts` returned no posts. The fixture must never be used for deployment. React 18 deprecation and stale Browserslist warnings remain. |

## Unclosed release gates

1. Inspect the identified Vercel project's still-unseen project ID, domain/Git
   linkage, Node runtime, build settings, complete variable-name list, and
   rollback controls using a logged-in read-only view when available. Seth has
   confirmed preview and production push triggers, but the URL alone does not
   grant settings access. Preserve unrelated settings. A Vercel preview with
   the existing Contentful environment can provide a genuine CMS-configured
   build without copying secrets into Git or chat. GitHub publishing also needs
   an authorized identity.
2. Agree on a production-capable email delivery arrangement and any cost **before**
   configuring it. Production currently uses shared email delivery. Verify an
   actual owner code and effective rate limiting after configuration.
3. With Seth, finish the still-unrun real-session expiry check in development.
   The neutral sign-out transition, confirmed clear, cross-tab private-view
   clearing, the fresh-load signed-out state, and local demo continuity have
   passed within their recorded scopes.
   Automated tests are not substitutes.
   Retest the local mobile dialog follow-up on Android for keyboard obstruction,
   scroll-dismiss, and misdirected taps before production. Browser emulation
   alone does not close these owner-reported defects.
4. Verify the exact production migration target and schema, create a restricted
   pooled runtime role with only private-schema DML, and keep the DDL/unpooled
   credential outside app runtime. Confirm `private_planner` is not exposed via
   Data API. These are pending production changes, **not** preparatory actions.

## Proposed execution sequence — requires separate explicit confirmation

1. Freeze and review the exact PR diff from the candidate commit against
   refreshed `main`. The preview branch has been pushed at `6cb6589`, and Seth
   verified the mobile keyboard fix, homepage/posts, public demo, and demo-link
   styling there. Review Vercel's build. With
   no planner runtime variables the private route should show its unavailable
   state, not an owner session. Do not mix sibling worktrees or assume the
   branch is a narrow code-only diff.
2. After approval of the named Neon `production` branch, check its schema and
   migration ledger, apply only `001_private_meal_planner` through a separate
   unpooled migration credential, verify the ledger/checksum, and create/grant
   the least-privilege runtime role. Do not copy development meals, reset a
   branch, or restore a historical database over production.
3. After approval of the named Vercel project and email provider, configure
   production SMTP, exact trusted origin `https://sethpkendall.com`, and
   server-only `DATABASE_URL` (production pooled restricted role),
   `NEON_AUTH_BASE_URL` (production branch), stable
   `NEON_AUTH_COOKIE_SECRET`, `MEAL_PLANNER_OWNER_EMAIL`, and
   `APP_ORIGIN=https://sethpkendall.com`. Preserve existing Contentful variables.
   The management key and unpooled migration URL are **not** app runtime vars.
4. Review the preview and PR, including a real-CMS build of the whole site and
   posts. Verify draft/revalidation routes only with their configured secrets;
   do not infer them from a successful build. Merge or push to `main` only after
   a separate explicit production approval; Seth confirmed this redeploys the
   production site.
5. Verify deployment commit/URL, owner login/save/reload, anonymous and non-owner
   denial, public demo, homepage/posts, and email delivery. Record actual results.

**Rollback boundary:** retain the private schema and data. Reassign the domain to
the last known-good Vercel deployment or revert the application commit, after
verifying the project-specific rollback mechanism. This rolls back code, **not**
database writes, email configuration, or owner data. Any database restoration is
a separate reviewed operation. Do not use the fixture build as a rollback artifact.

No production push, migration, configuration change, or deployment was made for
this checkpoint. A further preview-branch push can be approved separately from
production work. The eventual production approval request must name the Vercel
project and exact Git/deployment actions, production branch,
email solution, test status, remaining issues, and rollback target; this record
alone is not that approval.
