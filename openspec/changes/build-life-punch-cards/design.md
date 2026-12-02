# Design

## Context

See proposal.md for motivation. The portfolio is a Next.js showcase whose projects are registered in `projects/registry.ts` and rendered in `/showcase/[slug]`. Goal-Keeper already uses Dexie in `models/db.ts`, but its session/goal/log schema, linked ID arrays, and chart-first UI are not a suitable base for slot-level punching. This app fully replaces Goal-Keeper; old records may be discarded. The first real challenge will use one browser/device; no account or cross-device synchronization is required.

## Goals / Non-Goals

**Goals:**
- Make one combined daily/weekly card, rather than analytics or setup, the default interaction on narrow and wide screens.
- Make visual polish and the pleasure of repeated use a primary showcase outcome, alongside useful challenge mechanics.
- Keep schedule generation, punch state, prize math, and backup format deterministic and independently testable.
- Let a first-time public visitor immediately explore a rich example, then replace it with personal data through a clear banner action.

**Non-Goals:**
- Sync, login, shared/family cards, notifications, quantified measurements, legacy-data migration or retention, or automatically awarding a physical prize.
- Recreating Goal-Keeper's step-up/down goal types or chart analytics.

## Decisions

### 1. New showcase project and isolated database

Build `projects/life-punch-card/` with its own Dexie database and data module; do not reuse Goal-Keeper's incompatible tables. During implementation, review the new route without mutating old data. At cutover, remove Goal-Keeper's showcase registration/route and obsolete implementation/storage code; there is no legacy-data migration or retention requirement. If the old browser database remains inert, it is not part of the new app; it may also be removed as part of cleanup. Alternative: rewrite Goal-Keeper in place, which would conflate old records with incompatible slot semantics.

### 2. Card definitions versus frozen run slots

Store reusable card/activity definitions separately from materialized assignment slots. A standalone daily card produces local-date slots; a weekly card produces Monday–Sunday slots. An activated challenge captures its own complete set of dated slots for consecutive seven-day weeks beginning on the chosen start date, including weekday restrictions and week-specific labels. Each slot has a stable ID and at most one completion state. Later definition edits affect subsequent standalone periods, not an active challenge; archival hides a definition without deleting history. Alternative: calculate all slots afresh from mutable recurrence rules, which would rewrite history after edits.

### 3. Explicit local-date and window semantics

Use `YYYY-MM-DD` local-date keys, not UTC timestamps, for assignment identity. Store activation start date and timezone metadata for display/audit; generate each challenge week by calendar-day arithmetic, not 24-hour millisecond increments. Daily slots expire at the next local day. Weekly slots can be punched on any allowed day within their seven-day week, then expire. The weekend weigh-in allows Saturday or Sunday but only one punch. Past corrections use a deliberate history action and retain a corrected-at timestamp; ordinary quick punch never backfills. Alternative: UTC date grouping, which can move a punch to the wrong day near midnight or DST.

### 4. Prize calculation from finite opportunities

Use one punch per slot and optional, user-entered total-punch thresholds for base/stretch prizes. Require `0 < base < stretch <= scheduled slots` when both prizes are present. A prize is earned when completed count reaches threshold; attainable when completed plus remaining unexpired, unpunched slots can reach it; otherwise unattainable. Show counts and short plain-language explanation adjacent to the ledger. Do not import Goal-Keeper points or extrapolate a graph. Alternative: per-goal weighting, which increases setup and obscures the relationship between a punch and a prize; it can be reconsidered after the first challenge.

### 5. Polished physical-card experience with accessible sound and motion

Treat visual craft as a first-class acceptance criterion, not decorative finish: establish coherent card materials, typography, spacing, depth, and completed-punch states that read well at phone and desktop sizes. Render each slot as a semantic button with an obvious unpunched/punched state, a brief press/punch transition with a physical-card feel, and explicit undo. Add a short punch sound, triggered only after user interaction and only when sound is enabled; provide a persistent sound toggle and avoid audio on initial page load. Keep animation and audio responsive and non-blocking through repeated punches. Respect reduced motion with a clear static state change. Use labels/live status and visible focus; color, motion, and sound are supplementary. Alternative: a canvas-only interaction, which complicates keyboard access and state semantics.

### 6. Versioned JSON backup with validated replacement

Export all new-app tables in a single versioned JSON envelope. Validate schema/version, references, uniqueness, and slot/completion consistency before a preview summary. After explicit confirmation, replace the new database's contents in one Dexie transaction; on error, preserve the old records. Import is replacement, not merge, to avoid ambiguous duplicate punches. An import also replaces any example seed. A local-only notice appears during setup and near export/import. Alternative: cloud sync or automatic merge, unnecessary for the single-device first release and much more complex to trust.

### 7. First-visit showcase seed and personal takeover

Follow Aquarium Manager's first-visit example/banner convention, but seed this app's own browser-local database with a coherent example card and bounded challenge, including completed and open punches and legible prize progress. Anchor example dates relative to the visit so today’s and this week’s assignments are explorable on the combined card. Mark example data explicitly and show a persistent banner with a direct “Start my own card” action. That action opens setup; after successful personal creation, replace example records atomically. A canceled or failed setup preserves the example. Never reseed when personal records exist, and never bundle Seth's actual challenge history or private data. Keep seed provenance distinct from ordinary personal records so clearing an example cannot clear user-created work.

### 8. Feedback revision: one working card and contextual actions

Fold weekly slots into the daily paper card below a simple “Anytime this week” heading, with no separate weekly card, title, or descriptive copy. Keep both daily and weekly punch counts legible on the one card. Show the challenge summary only when the selected date belongs to a challenge; no empty long-game placeholder. Put New card and a contrasting Add a personal challenge action in one row. The challenge action appears when a personal card exists and no personal challenge is currently in use; a short, infrequent CSS wiggle calls attention to it without monopolizing motion. Correct history appears only while viewing a previous week and exits automatically when returning to the current/future week. A full-width Card Box button sits below the action row.

### 9. Feedback revision: on-demand Card Box

Move card management to a body-mounted modal overlay. Daily and Weekly tabs provide a keyboard-operable, one-card-at-a-time Rolodex-style flip through inactive cards. An Active cards section lists filed cards, grouped by daily and weekly. Activating an inactive card animates it into the Active section; deactivating it animates it back to its frequency tray. Persist that state using the existing `archived` flag so old slots and punches remain untouched; retain edit for personal card definitions and keep example definitions uneditable. Filing still completes if the overlay closes during animation. Seed inactive examples for new visitors and add only missing examples to older example-only browsers, preserving their punches; never augment personal records. Refresh known example-only labels, including frozen example slots, to neutral illustrations without resetting completions or filing state. Keep visible focus, status text, reduced-motion fallbacks, and a close action. Do not add a new data schema or migrate personal browser records.

Use square-cut paper for the working card and Card Box cards, with three visible metal rings passing through holes along each top edge. Keep the header settings action compact and icon-only with an accessible name. The logo acts as a playful punch-sound button subject to the sound setting. The upper count covers daily slots only; the weekly section retains its own count.

## Risks / Trade-offs

- **Browser storage is cleared or site origin changes** → Explain locality, provide export/import, and make backup easy to find; do not suggest a backup exists until exported.
- **A configured challenge becomes impossible after missed slots** → Show `no longer attainable` candidly, without deleting the card or discouraging continued punching.
- **Weekly recurrence edits could surprise users** → Freeze active challenge slots and label the effective scope of card edits.
- **Time-zone travel or device-clock changes could alter the apparent current day** → Anchor historical slot keys at creation and show the browser-local date used for new punches; keep corrections explicit.
- **A live personal challenge in a public portfolio** → Seed only fictional/illustrative data, never Seth's actual challenge history or private records. Label examples visibly so visitors do not mistake them for their own progress.
- **Showcase polish conflicts with speed/accessibility** → Review repeated punches on phone and desktop, sound on/off, reduced motion, and keyboard use; simplify effects that delay interaction.

## Migration Plan

1. Implement and verify the new project under a reviewable showcase route with isolated storage and illustrative first-visit data.
2. Review card visual quality and repeated-use feel on phone and desktop, including sound, reduced motion, keyboard use, example takeover, the four-week scenario, and backup/restore.
3. Replace Goal-Keeper in the public showcase: remove its registration/route and obsolete implementation/storage code. Do not migrate legacy records. Verify no navigation or build references remain, and verify the new app works in a browser with old Goal-Keeper data.
