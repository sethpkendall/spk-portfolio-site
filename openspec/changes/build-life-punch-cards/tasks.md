# Tasks

## 1. Data and scheduling foundation

- [ ] 1.1 Add a separate versioned Dexie database for card definitions, challenge snapshots, slots, and completions; verify it opens without modifying `GoalKeeperDB` or its records.
- [ ] 1.2 Implement local-date/weekly slot generation, allowed-day windows, stable IDs, and nonduplicating punch/undo operations; verify focused tests for daily rollover, Saturday/Sunday weigh-in, multi-slot weeks, DST, and repeated activation.
- [ ] 1.3 Implement frozen challenge schedules and week-specific labels; verify a four-week fixture yields 56 slots and later card edits do not change its slots.

## 2. Card-first interface

- [ ] 2.1 Build the quick-open today card and weekly tray, with date/week navigation and an empty-state creation action; verify a returning user reaches available punches without setup navigation on phone and desktop.
- [ ] 2.2 Build the tactile punch/undo control and history correction action; verify keyboard use, visible focus, announced state, reduced-motion behavior, and accurate counts after correction.
- [ ] 2.3 Build daily/weekly card creation, editing, and archiving, including quantities and allowed weekdays; verify invalid quantities are rejected and archived cards retain history.
- [ ] 2.4 Add brief in-app guidance for weekly versus daily assignments and the scope of edits; verify the guidance matches observed behavior.

## 3. Four-week challenge and prizes

- [ ] 3.1 Build challenge setup for start date, week count, activities, per-week milestone labels, and optional base/stretch prizes; verify the specified four-week configuration displays 56 prospective punches and blocks invalid thresholds.
- [ ] 3.2 Implement earned/attainable/unattainable prize calculations from completed and remaining punchable slots; verify focused tests at threshold, after missed windows, and after a correction.
- [ ] 3.3 Build compact challenge feedback and final review beside the card, without a chart as the primary input surface; verify a finished challenge remains readable while standalone cards continue to work.

## 4. Local backup and showcase integration

- [ ] 4.1 Implement versioned JSON export and validated, confirmed replacement import in one transaction; verify round-trip restoration and that invalid files leave existing records unchanged.
- [ ] 4.2 Add local-only storage notice at first setup and backup controls in an accessible settings surface; verify it states the one-browser boundary and does not claim automatic sync.
- [ ] 4.3 Register the new project under its own showcase slug with accurate metadata and an opt-in unsaved example; verify the production build and confirm Goal-Keeper remains available with no personal seed data bundled.
- [ ] 4.4 Run integrated phone/desktop review of the full 56-slot scenario, backup/restore, keyboard/reduced motion, and old-app coexistence; record results in the change or project documentation and fix observed failures before considering showcase replacement.

## Workflow follow-up

- After Seth reviews the new app, decide whether and when to replace Goal-Keeper's featured showcase position; keep its route/data available for rollback.
- Archive this OpenSpec change after implementation and review are complete.
