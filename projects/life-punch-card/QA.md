# Punch Cards implementation QA — 2026-11-26

## Automated checks

- `npm run test:punch`: 9 passing tests. Covers local-date/DST rollover, weekend-only and multi-slot weeks, duplicate punch and undo, frozen 56-slot challenge, prize thresholds and missed windows, card edit scope, backup round trip/invalid import, example takeover, and legacy database independence.
- `npx tsc --noEmit`: passed.
- `npm run build`: passed after making the pre-existing Contentful empty-result path safe; static route list includes `/showcase/life-punch-card` and excludes Goal-Keeper.
- `npm run qa:punch` with Chromium: passed at 390×844 with reduced motion and 1440×900. Covered first-visit 56-slot example, visible daily/weekly assignments, punch/undo, sound starts only after a user punch and respects sound off/reduced motion, keyboard Space activation, example takeover, 28-slot personal challenge setup, reload persistence, JSON export/import confirmation, invalid backup rejection, archive/restore, and no uncaught page errors.
- Screenshots at both widths were visually inspected: legible, card-first layout, clear example banner and punch states; no overlap observed after the modal portal fix.

## Environment and boundary

Browser QA used a user-local set of Chromium shared libraries because the host lacks system packages; those libraries are not app dependencies. Run `qa:punch` against a running local app (default port 3217, overridable with `PUNCH_QA_URL`). This is headless interaction/visual inspection, not Seth's subjective acceptance of the feel or a deployed-device test. No branch was pushed or deployed.
