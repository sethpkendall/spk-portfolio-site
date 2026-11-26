# Proposal

## Why

Goal-Keeper's session/goal/log flow and chart-led feedback make a simple daily completion feel cumbersome. A new punch-card-first app can make recurring commitments easy and satisfying to record, while still supporting a bounded, prize-motivated challenge for the next four weeks.

## What Changes

- Add a standalone portfolio showcase app centered on a quick-open daily card and a weekly tray of assignments, with a tactile, accessible, reversible punch interaction.
- Let a person create and edit reusable daily or weekly cards with named activities, frequencies, weekly quantities, and optional week-specific milestones.
- Add a finite challenge that combines cards, displays completed/remaining punches and base/stretch prize status in plain language, and handles missed opportunities without misleading projections.
- Support the proposed four-week example: daily teeth whitening; one weekend weigh-in and one distinct home-project milestone per week; three OpenClaw and two Conga sessions per week (56 scheduled punches total).
- Store records locally in a separate Dexie database, with explicit export/import and a visible local-only storage explanation. One browser/device is the source of truth for this release.
- Keep Goal-Keeper and its existing data unchanged during development. Replace its showcase position only after the new app has been reviewed and is ready.

## Capabilities

### New Capabilities

- `punch-cards`: Configure recurring daily/weekly assignments and record individual punches through a card-first interface.
- `punch-challenges`: Run a date-bounded challenge over cards and explain prize progress and attainability.
- `local-card-data`: Persist and back up locally stored cards, challenges, and punches without sign-in or sync.

### Modified Capabilities

None. No OpenSpec capabilities currently exist in this repository.

## Impact

New app/components and a dedicated Dexie schema in the Next.js portfolio; new showcase metadata and eventual routing/registry cutover. No server API, auth, Neon database, or migration of Goal-Keeper data is required. Goal-Keeper remains available until replacement is explicitly reviewed.
