# Spec Delta

## Purpose

Punch cards turn recurring daily and weekly commitments into visible, quickly actionable slots that retain an accurate record of completion.

## ADDED Requirements

### Requirement: Configure cards
The system SHALL let a user create, edit, and archive named daily or weekly cards with at least one activity. Each activity SHALL have a label and a positive integer quantity per day or week.

#### Scenario: Create daily and weekly cards
- **WHEN** a user saves a daily card with one teeth-whitening activity and a weekly card with three OpenClaw sessions
- **THEN** the system shows one teeth slot on each active day and three distinguishable OpenClaw slots in each active week

#### Scenario: Invalid quantity
- **WHEN** a user attempts to save an activity with zero or a fractional quantity
- **THEN** the system rejects the save and explains the valid quantity

### Requirement: Show the current card first
The system SHALL open directly to today's assignments and the current week's flexible assignments when an active card exists, with navigation to other dates and weeks.

#### Scenario: Quick return
- **WHEN** a user reopens the app during an active card period
- **THEN** today's available punches and the weekly tray are visible without selecting a challenge, card, or goal first

#### Scenario: No active card
- **WHEN** no card is active
- **THEN** the system offers a direct card-creation action rather than an empty tracking dashboard

### Requirement: Punch an individual slot
The system SHALL record one completion per scheduled slot, visibly distinguish completed from open slots, and allow a mistaken punch to be undone. Repeated activation SHALL NOT create duplicate completions.

#### Scenario: Complete and undo
- **WHEN** a user punches an open slot and then undoes it
- **THEN** the slot changes to completed and back to open, and the displayed count follows those states

#### Scenario: Duplicate activation
- **WHEN** a user activates a completed slot again without invoking undo
- **THEN** no second completion is recorded

### Requirement: Respect assignment windows
The system SHALL associate daily slots with one local calendar day and weekly slots with a defined seven-day card week. A weekly activity MAY restrict completion to selected weekdays, including weekend-only; slots outside their window SHALL remain visible in history but cannot be newly punched without an explicit correction action.

#### Scenario: Weekend weigh-in
- **WHEN** a weekly weigh-in is restricted to Saturday or Sunday
- **THEN** its open slot is punchable on either day once, and not punchable on other weekdays

#### Scenario: Missed daily slot
- **WHEN** the next local day begins without a daily slot being punched
- **THEN** the previous day's slot remains unpunched in history and does not roll forward

### Requirement: Support week-specific milestones
The system SHALL allow a weekly activity to assign a distinct label to each week of a bounded card run.

#### Scenario: Four-part project
- **WHEN** a user configures four labeled home-project milestones for a four-week run
- **THEN** each week displays its corresponding milestone as one punchable assignment

### Requirement: Accessible punch feedback
The system SHALL make punch state and actions understandable without animation, sound, color alone, or pointer input. Motion feedback SHALL respect reduced-motion settings.

#### Scenario: Keyboard and reduced motion
- **WHEN** a keyboard user with reduced motion enabled punches a slot
- **THEN** the action works, an accessible state change is exposed, and no essential feedback depends on animation

### Requirement: Delightful physical-card interaction
The system SHALL give the card-first interface deliberate visual polish and smooth, physical-card-inspired transitions for handling and punching cards. A successful punch SHALL play a brief punch sound effect when sound is enabled. Feedback SHALL be immediate, pleasant on repeated use, and not delay the next action. The system SHALL offer a sound on/off control and SHALL start silently until the user interacts with the page.

#### Scenario: Punch with sound enabled
- **WHEN** a user punches an open slot with sound enabled
- **THEN** the card shows a satisfying punch transition, plays one brief punch sound, and remains ready for another action

#### Scenario: Quiet or reduced-motion use
- **WHEN** sound is disabled or reduced motion is requested
- **THEN** the punch remains visually clear and accessible without sound or substantial motion
