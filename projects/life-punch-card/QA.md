# Punch Cards implementation QA — 2026-11-26

## Automated checks

- `npm run test:punch`: 9 passing tests. Covers local-date/DST rollover, weekend-only and multi-slot weeks, duplicate punch and undo, frozen 56-slot challenge, prize thresholds and missed windows, card edit scope, backup round trip/invalid import, example takeover, and legacy database independence.
- `npx tsc --noEmit`: passed.
- `npm run build`: passed after making the pre-existing Contentful empty-result path safe; static route list includes `/showcase/life-punch-card` and excludes Goal-Keeper.
- `npm run qa:punch` with Chromium: passed at 390×844 with reduced motion and 1440×900. Covered first-visit 56-slot example, visible daily/weekly assignments, punch/undo, sound starts only after a user punch and respects sound off/reduced motion, keyboard Space activation, example takeover, 28-slot personal challenge setup, reload persistence, JSON export/import confirmation, invalid backup rejection, archive/restore, and no uncaught page errors.
- Screenshots at both widths were visually inspected: legible, card-first layout, clear example banner and punch states; no overlap observed after the modal portal fix.

## Environment and boundary

Browser QA used a user-local set of Chromium shared libraries because the host lacks system packages; those libraries are not app dependencies. Run `qa:punch` against a running local app (default port 3217, overridable with `PUNCH_QA_URL`). This is headless interaction/visual inspection, not Seth's subjective acceptance of the feel or a deployed-device test. No branch was pushed or deployed.

## Review feedback retest — 2026-11-27

- The four fix-now feedback items were folded into the active OpenSpec change. Strict validation passes.
- Replaced the single pitched blip with three short filtered mechanical strikes and a low thud. Browser QA proves no audio on load, exactly one audio context with layered strikes for a successful desktop punch, no audio with sound off, and no audio in the reduced-motion phone case. The subjective ka-chunk quality remains for Seth to judge in the live preview.
- Combined daily and weekly slots on one paper card under “Anytime this week”; removed the separate weekly card. No long-game panel appears outside a viewed challenge. A personal challenge action is visually distinct and wiggles periodically when motion is allowed; Correct history appears only in a previous week; Card Box opens from a full-width row.
- The Card Box opens as a body-mounted overlay with daily/weekly inactive trays, card flipping, and grouped Active cards. The sample now includes three inactive example cards so the browsing effect is immediately demonstrable while the challenge remains 56 slots; older example-only browsers receive just those missing cards without changing punches or personal data. Filing/unfiling persists through reload, still completes if the overlay closes during its animation, leaves frozen challenge totals unchanged, and offers keyboard tab switching and reduced-motion fallbacks.
- `npm run test:punch` passed 9/9; `npx tsc --noEmit` passed; `npm run qa:punch` passed at 390×844 and 1440×900; `npm run build` passed and includes `/showcase/life-punch-card`. Screenshots of the phone and desktop card and phone Card Box overlay were visually inspected. Browser QA used disposable libraries extracted into `/tmp/punch-browser-libs`, not installed as app dependencies.
- This is local-branch review only. Seth's on-device feel/interaction acceptance, push, PR, and deployment remain separate gates.

## Review feedback retest — 2026-11-28

- Square-cut working and Card Box cards now show three metal rings through their top edges. The header has a compact settings icon; the logo plays the existing punch sound when sound is enabled, without recording a punch.
- Fresh demo cards use generic reading, recipe, tidying, walking, hobby, sketching, stretching, and outing examples. Existing example-only browsers update known sample labels and frozen sample slots in place, preserving completions and filing state. Personal records are not updated.
- The working card now says “Today's tasks.” Its upper count covers daily slots only; “Anytime this week” keeps a separate weekly count.
- Ten data tests pass, including example refresh preserving punches/filing and refusing to touch personal records. TypeScript and strict OpenSpec validation pass. Browser QA passes at 390×844 and 1440×900, covering ring/corner geometry, daily-only top count, logo sound respecting its toggle, example takeover, filing, and backup. Screenshots of both widths and the phone Card Box were visually inspected. The production build passes and includes `/showcase/life-punch-card`. This remains local-branch review only; on-device acceptance, push, PR, and deployment are separate.
