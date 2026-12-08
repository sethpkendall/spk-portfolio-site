# Spec Delta

## Purpose

Punch cards turn recurring daily and weekly commitments into visible, quickly actionable slots that retain an accurate record of completion.

## ADDED Requirements

### Requirement: Configure cards
The system SHALL let a user create, edit, and archive named daily or weekly cards with at least one activity. Each activity SHALL have a label and a positive integer quantity per day or week.

#### Scenario: Create daily and weekly cards
- **WHEN** a user saves a daily card with one reading activity and a weekly card with three short walks
- **THEN** the system shows one reading slot on each active day and three distinguishable walking slots in each active week

#### Scenario: Invalid quantity
- **WHEN** a user attempts to save an activity with zero or a fractional quantity
- **THEN** the system rejects the save and explains the valid quantity

### Requirement: Show the current card first
The system SHALL open directly to one paper card containing today's assignments and the current week's flexible assignments under an “Anytime this week” heading, with navigation to other dates and weeks. It SHALL NOT render a separate weekly card or a weekly title/description block.
The card SHALL use squared corners and visible solid-ring binding. Its “Today's tasks” count SHALL include only daily slots; the separate “Anytime this week” count SHALL include only weekly slots.

#### Scenario: Quick return
- **WHEN** a user reopens the app during an active card period
- **THEN** today's available punches and the “Anytime this week” section are visible on one card without selecting a challenge, card, or goal first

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

#### Scenario: Weekend recipe
- **WHEN** a weekly recipe activity is restricted to Saturday or Sunday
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
The system SHALL give the card-first interface deliberate visual polish and smooth, physical-card-inspired transitions for handling and punching cards. A successful punch SHALL play a brief layered mechanical ka-chunk sound effect, not a single pitched blip, when sound is enabled. Feedback SHALL be immediate, pleasant on repeated use, and not delay the next action. The system SHALL offer a sound on/off control and SHALL start silently until the user interacts with the page.

#### Scenario: Punch with sound enabled
- **WHEN** a user punches an open slot with sound enabled
- **THEN** the card shows a satisfying punch transition, plays one brief punch sound, and remains ready for another action

#### Scenario: Quiet or reduced-motion use
- **WHEN** sound is disabled or reduced motion is requested
- **THEN** the punch remains visually clear and accessible without sound or substantial motion

### Requirement: Playful header controls
The logo SHALL be a keyboard-operable button that plays the punch sound on demand when sound is enabled. Settings and backup SHALL open from a compact, accessible icon button in the header.

#### Scenario: Try the punch sound
- **WHEN** a user activates the logo with sound enabled
- **THEN** the punch sound plays without changing any card or completion

### Requirement: Contextual card actions
The system SHALL place New card and a visually contrasting Add a personal challenge action together, with a brief periodic wiggle on the challenge action when shown. It SHALL show Correct history only when the selected date is in a previous week and SHALL show a full-width Card Box action on a row below. The challenge action SHALL require at least one personal active card and no currently in-use personal challenge.

#### Scenario: Previous week
- **WHEN** the user navigates to a date in a previous week
- **THEN** Correct history appears, and returning to the current or a future week hides it and exits correction mode

#### Scenario: No personal cards
- **WHEN** only example cards or no active cards exist
- **THEN** Add a personal challenge is absent or unavailable without presenting an unusable challenge form

### Requirement: On-demand Card Box
The system SHALL keep the Card Box off-screen until its button is used. Its overlay SHALL provide daily and weekly inactive-card trays with one-card-at-a-time Rolodex-style browsing, plus an Active cards section grouped by daily and weekly.

#### Scenario: Open and browse
- **WHEN** a user opens the Card Box and switches between daily and weekly tabs
- **THEN** the corresponding inactive cards can be flipped through without leaving the overlay

### Requirement: File active cards reversibly
Activating an inactive card SHALL file it into Active cards with a brief animation; deactivating it SHALL move it back to its daily or weekly tray with a reverse animation. State SHALL persist across reloads without deleting past slots or punches. Keyboard controls, focus, and reduced-motion users SHALL retain equivalent controls and status.

#### Scenario: File and unfile a card
- **WHEN** a user activates an inactive weekly card and later deactivates it
- **THEN** it moves into and out of Active cards with animation, the saved state survives reload, and its existing punch history remains unchanged
