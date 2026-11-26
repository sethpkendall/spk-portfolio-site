# Design

## Context

See proposal.md for motivation. The portfolio is a Next.js showcase whose projects are registered in `projects/registry.ts` and rendered in `/showcase/[slug]`. Goal-Keeper already uses Dexie in `models/db.ts`, but its session/goal/log schema, linked ID arrays, and chart-first UI are not a suitable base for slot-level punching. The first real challenge will use one browser/device; no account or cross-device synchronization is required.

## Goals / Non-Goals

**Goals:**
- Make the card, rather than analytics or setup, the default interaction on narrow and wide screens.
- Keep schedule generation, punch state, prize math, and backup format deterministic and independently testable.
- Preserve Goal-Keeper and its database while the new showcase is reviewed.

**Non-Goals:**
- Sync, login, shared/family cards, notifications, quantified measurements, legacy-data migration, or automatically awarding a physical prize.
- Recreating Goal-Keeper's step-up/down goal types or chart analytics.

## Decisions

### 1. New showcase project and isolated database

Build `projects/life-punch-card/` as a new registered showcase project with its own Dexie database and data module. Do not modify `GoalKeeperDB` or reuse its tables. Register the new slug for review; defer hiding/removing the old slug or changing featured prominence until the replacement is approved. This follows existing portfolio integration and avoids a risky migration. Alternative: rewrite Goal-Keeper in place, which would conflate old records with incompatible slot semantics.

### 2. Card definitions versus frozen run slots

Store reusable card/activity definitions separately from materialized assignment slots. A standalone daily card produces local-date slots; a weekly card produces Monday–Sunday slots. An activated challenge captures its own complete set of dated slots for consecutive seven-day weeks beginning on the chosen start date, including weekday restrictions and week-specific labels. Each slot has a stable ID and at most one completion state. Later definition edits affect subsequent standalone periods, not an active challenge; archival hides a definition without deleting history. Alternative: calculate all slots afresh from mutable recurrence rules, which would rewrite history after edits.

### 3. Explicit local-date and window semantics

Use `YYYY-MM-DD` local-date keys, not UTC timestamps, for assignment identity. Store activation start date and timezone metadata for display/audit; generate each challenge week by calendar-day arithmetic, not 24-hour millisecond increments. Daily slots expire at the next local day. Weekly slots can be punched on any allowed day within their seven-day week, then expire. The weekend weigh-in allows Saturday or Sunday but only one punch. Past corrections use a deliberate history action and retain a corrected-at timestamp; ordinary quick punch never backfills. Alternative: UTC date grouping, which can move a punch to the wrong day near midnight or DST.

### 4. Prize calculation from finite opportunities

Use one punch per slot and optional, user-entered total-punch thresholds for base/stretch prizes. Require `0 < base < stretch <= scheduled slots` when both prizes are present. A prize is earned when completed count reaches threshold; attainable when completed plus remaining unexpired, unpunched slots can reach it; otherwise unattainable. Show counts and short plain-language explanation adjacent to the ledger. Do not import Goal-Keeper points or extrapolate a graph. Alternative: per-goal weighting, which increases setup and obscures the relationship between a punch and a prize; it can be reconsidered after the first challenge.

### 5. Tactile but accessible punch control

Render each slot as a semantic button with an obvious unpunched/punched state, a small press/tear visual transition, and explicit undo. Keep feedback quick, non-blocking, and optional under reduced motion. Use labels/live status and visible focus; color and animation are decorative. No sound is required. Alternative: a canvas-only interaction, which complicates keyboard access and state semantics.

### 6. Versioned JSON backup with validated replacement

Export all new-app tables in a single versioned JSON envelope. Validate schema/version, references, uniqueness, and slot/completion consistency before a preview summary. After explicit confirmation, replace the new database's contents in one Dexie transaction; on error, preserve the old records. Import is replacement, not merge, to avoid ambiguous duplicate punches. Keep the old Goal-Keeper database untouched. A local-only notice appears during setup and near export/import. Alternative: cloud sync or automatic merge, unnecessary for the single-device first release and much more complex to trust.

## Risks / Trade-offs

- **Browser storage is cleared or site origin changes** → Explain locality, provide export/import, and make backup easy to find; do not suggest a backup exists until exported.
- **A configured challenge becomes impossible after missed slots** → Show `no longer attainable` candidly, without deleting the card or discouraging continued punching.
- **Weekly recurrence edits could surprise users** → Freeze active challenge slots and label the effective scope of card edits.
- **Time-zone travel or device-clock changes could alter the apparent current day** → Anchor historical slot keys at creation and show the browser-local date used for new punches; keep corrections explicit.
- **A live personal challenge in a public portfolio** → Each visitor gets an empty local database; no real personal data is bundled in project source or seed data. Offer an opt-in, unsaved example configuration for exploration.

## Migration Plan

1. Implement and verify the new project under its own showcase slug with isolated storage; keep Goal-Keeper visible and unchanged.
2. Review card feel and four-week scenario on a phone-size viewport and desktop, including real data backup/restore and reduced-motion/keyboard behavior.
3. Once approved, update showcase positioning so the new app replaces Goal-Keeper's featured role. Retain the old route and data for rollback; reverting showcase metadata/registry restores the old presentation without touching either database.
