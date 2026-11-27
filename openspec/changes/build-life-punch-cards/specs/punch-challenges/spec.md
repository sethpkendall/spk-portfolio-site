# Spec Delta

## Purpose

Challenges group punch-card assignments into a bounded run and give truthful, easy-to-read feedback about progress toward chosen prizes.

## ADDED Requirements

### Requirement: Configure a bounded challenge
The system SHALL let a user choose a start date, a positive number of seven-day weeks, included card activities, and optional base and stretch prize labels with punch-count thresholds. A stretch threshold SHALL exceed the base threshold and no threshold SHALL exceed scheduled slots.

#### Scenario: Four-week configuration
- **WHEN** a user selects four weeks with daily whitening, one weekly weigh-in, one weekly home milestone, three weekly OpenClaw sessions, and two weekly Conga sessions
- **THEN** the challenge schedules 56 individual slots across its four weeks

#### Scenario: Invalid prize threshold
- **WHEN** a user sets a stretch threshold below the base threshold or above the scheduled slot total
- **THEN** the system blocks activation and explains the threshold error

### Requirement: Preserve a challenge's schedule
The system SHALL show and score an activated challenge against the schedule captured at activation; later edits to reusable cards SHALL NOT silently rewrite past or future challenge slots.

#### Scenario: Edit a reusable card
- **WHEN** a user changes a reusable weekly card after a challenge starts
- **THEN** the active challenge retains its original scheduled slots and punch history

### Requirement: Explain challenge progress
When the selected date belongs to a challenge, the system SHALL show completed, remaining available, and missed slot counts, plus the status of each configured prize as earned, attainable, or no longer attainable. When no challenge is in use for the selected date, the long-game panel SHALL be absent, including its empty-state placeholder. Prize status SHALL be derived from completed punches and remaining punchable slots, not forecasted from a chart trend.

#### Scenario: Prize earned
- **WHEN** completed punches meet a prize threshold
- **THEN** that prize is labeled earned

#### Scenario: Prize impossible
- **WHEN** completed punches plus remaining punchable slots fall below a prize threshold
- **THEN** that prize is labeled no longer attainable and the shortfall is explained

#### Scenario: Prize still attainable
- **WHEN** a prize is not yet earned but enough slots remain to meet its threshold
- **THEN** the prize is labeled attainable with the required additional punch count

### Requirement: Close and review a challenge
The system SHALL retain the challenge and its outcome after its end date, display a legible final summary, and allow the card system to continue independently of challenge participation.

#### Scenario: Challenge ends
- **WHEN** the final challenge day has passed
- **THEN** no new ordinary punches count toward that challenge and its final completed/missed totals and prize outcomes remain viewable

#### Scenario: Standalone card
- **WHEN** a user has a card but no active challenge
- **THEN** the user can still punch its current slots without configuring a prize
