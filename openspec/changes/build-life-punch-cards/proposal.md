# Proposal

## Why

Goal-Keeper's session/goal/log flow and chart-led feedback make a simple daily completion feel cumbersome. Replace it with a visually polished, punch-card-first showcase whose smooth, playful interaction makes recurring commitments enjoyable to keep, while supporting a bounded, prize-motivated challenge for the next four weeks.

## What Changes

- Replace Goal-Keeper with a portfolio showcase app centered on one quick-open card containing today's assignments and an “Anytime this week” section. Visual design and interaction polish are first-class goals: cards should feel satisfying to handle, with a mechanical ka-chunk punch sound, physical-card-inspired transitions, accessible feedback, and reversible punches.
- Let a person create and edit reusable daily or weekly cards with named activities, frequencies, weekly quantities, and optional week-specific milestones.
- Add a finite challenge that combines cards, displays completed/remaining punches and base/stretch prize status in plain language, and handles missed opportunities without misleading projections.
- Support a generic four-week example: daily reading; one weekend recipe, one distinct tidying milestone, three short walks, and two hobby sessions per week (56 scheduled punches total).
- Store records locally in a separate Dexie database, with explicit export/import and a visible local-only storage explanation. One browser/device is the source of truth for this release.
- Seed the public showcase with illustrative example cards, challenge progress, and prize feedback; label the example clearly and offer a banner action to replace it with the visitor's own data.
- Remove Goal-Keeper from the showcase when the replacement is ready. Its records need not be migrated or preserved.
- Keep the challenge panel out of the layout when no challenge is in use. Move the Card Box into an on-demand overlay with daily/weekly browsing, a separate active-cards section, and animated filing/unfiling. Put New card and the visually distinct Add a personal challenge action together, show Correct history only while viewing a previous week, and place the full-width Card Box action beneath them.
- Use squared paper cards with visible solid-ring binding, a compact settings icon, a playful sound-triggering logo, and separate daily and weekly counts on the combined card.

## Capabilities

### New Capabilities

- `punch-cards`: Configure recurring daily/weekly assignments and record individual punches through a card-first interface.
- `punch-challenges`: Run a date-bounded challenge over cards and explain prize progress and attainability.
- `local-card-data`: Persist, seed, and back up locally stored cards, challenges, and punches without sign-in or sync.

### Modified Capabilities

None. No OpenSpec capabilities currently exist in this repository.

## Impact

New app/components and a dedicated Dexie schema in the Next.js portfolio; replace Goal-Keeper's showcase registration and route rather than retaining it as a second app. Remove obsolete Goal-Keeper implementation and storage code after cutover. Existing Goal-Keeper data may be discarded; no migration is required. No server API, auth, or Neon database is required.
