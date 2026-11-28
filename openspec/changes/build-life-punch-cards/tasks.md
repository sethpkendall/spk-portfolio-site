# Tasks

## 1. Data and scheduling foundation

- [x] 1.1 Add a separate versioned Dexie database for card definitions, challenge snapshots, slots, and completions; verify it opens independently of legacy Goal-Keeper records.
- [x] 1.2 Implement local-date/weekly slot generation, allowed-day windows, stable IDs, and nonduplicating punch/undo operations; verify focused tests for daily rollover, Saturday/Sunday weigh-in, multi-slot weeks, DST, and repeated activation.
- [x] 1.3 Implement frozen challenge schedules and week-specific labels; verify a four-week fixture yields 56 slots and later card edits do not change its slots.

## 2. Card-first interface

- [x] 2.1 Build the quick-open today card and weekly tray, with date/week navigation and an empty-state creation action; verify a returning user reaches available punches without setup navigation on phone and desktop.
- [x] 2.2 Build a polished physical-card visual system and punch/undo control with brief punch sound, persistent sound toggle, card-like transitions, and history correction; verify repeated punches feel immediate on phone and desktop, sound starts only after interaction, keyboard/focus/announced state work, reduced motion remains clear, and counts follow corrections.
- [x] 2.3 Build daily/weekly card creation, editing, and archiving, including quantities and allowed weekdays; verify invalid quantities are rejected and archived cards retain history.
- [x] 2.4 Add brief in-app guidance for weekly versus daily assignments and the scope of edits; verify the guidance matches observed behavior.

## 3. Four-week challenge and prizes

- [x] 3.1 Build challenge setup for start date, week count, activities, per-week milestone labels, and optional base/stretch prizes; verify the specified four-week configuration displays 56 prospective punches and blocks invalid thresholds.
- [x] 3.2 Implement earned/attainable/unattainable prize calculations from completed and remaining punchable slots; verify focused tests at threshold, after missed windows, and after a correction.
- [x] 3.3 Build compact challenge feedback and final review beside the card, without a chart as the primary input surface; verify a finished challenge remains readable while standalone cards continue to work.

## 4. Local backup and showcase integration

- [x] 4.1 Implement versioned JSON export and validated, confirmed replacement import in one transaction; verify round-trip restoration and that invalid files leave existing records unchanged.
- [x] 4.2 Add local-only storage notice at first setup and backup controls in an accessible settings surface; verify it states the one-browser boundary and does not claim automatic sync.
- [x] 4.3 Seed an illustrative first-visit card/challenge with mixed punch states and prize progress; show a prominent example-data banner and “Start my own card” action. Verify successful setup atomically replaces only example records, cancellation preserves them, personal records never trigger reseeding, and no real personal data is bundled.
- [x] 4.4 Register the new showcase under a reviewable route and run integrated phone/desktop review of the full 56-slot scenario, visual and repeated-use quality, punch sound on/off, example takeover, backup/restore, keyboard/reduced motion, and legacy-data independence; record results and fix observed failures before cutover.
- [x] 4.5 Remove Goal-Keeper's public registration/route and obsolete code/storage model as part of the replacement. Verify the production build, no broken links or references, and that old browser records are not imported into the new app.

## 5. Review feedback — 2026-11-27

- [x] 5.1 Replace the blip with a short layered mechanical ka-chunk sound. Verify one sound per successful punch, silence on load/off, and reduced-motion behavior.
- [x] 5.2 Merge weekly slots into the daily paper card under “Anytime this week,” remove the standalone weekly card and its title/description, and verify daily/weekly slot actions at phone and desktop widths.
- [x] 5.3 Hide unused long-game UI; put New card, a contrasting gently wiggling Add a personal challenge action, and context-only Correct history together; put a full-width Card Box action below. Verify challenge availability and correction visibility across current, previous, and future weeks.
- [x] 5.4 Build an off-screen Card Box overlay with daily/weekly Rolodex browsing, separate active cards, animated activation/deactivation filing, and edit/close controls. Verify persistence, history preservation, keyboard access, reduced motion, and phone/desktop behavior.
- [x] 5.5 Record the feedback retest results, run focused checks and production build, and commit this review batch locally without pushing or deploying.

## 6. Review feedback — 2026-11-28

- [x] 6.1 Square the working and Card Box cards and place visible ring binding on each; replace the header text action with an aligned settings icon and make the logo play the punch sound when enabled.
- [x] 6.2 Replace personally specific example wording in new and existing example-only records without resetting completions or filing state; leave personal records untouched.
- [x] 6.3 Label the daily section “Today's tasks” and count only daily slots above it, leaving the weekly count below.
- [x] 6.4 Run focused data, browser, TypeScript, OpenSpec, and production-build checks; inspect phone and desktop renderings, then commit this review batch locally.

## Workflow follow-up

- The new app is intended to fully replace Goal-Keeper. The public cutover remains a separate deployment/review step; no legacy data migration or preservation is required.
- Archive this OpenSpec change after implementation and review are complete.
