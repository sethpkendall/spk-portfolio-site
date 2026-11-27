# Spec Delta

## Purpose

Local card data keeps personal assignments and punch history available in one browser, with a deliberate path to back up and restore that record.

## ADDED Requirements

### Requirement: Persist locally
The system SHALL retain cards, activated challenge schedules, and punch states across reloads in the same browser and site origin, including while offline after the app has loaded. It SHALL NOT require an account or transmit personal card data to an app backend.

#### Scenario: Reload on the same browser
- **WHEN** a user reloads after punching a slot
- **THEN** the punch and the associated card and challenge remain intact

### Requirement: Explain the storage boundary
The system SHALL clearly state that records are local to this browser and site origin, are not automatically synchronized, and may be lost if browser data is cleared. The explanation SHALL be available before relying on the card and near backup controls.

#### Scenario: First-use notice
- **WHEN** a user creates a first card
- **THEN** the local-only limitation and backup option are visible

### Requirement: Export a complete backup
The system SHALL let a user download a versioned, portable backup containing all cards, challenges, schedules, and punches needed to restore the app's state.

#### Scenario: Export and inspect
- **WHEN** a user exports after recording punches
- **THEN** a downloadable file contains the records and format version needed to restore those punches

### Requirement: Restore deliberately
The system SHALL validate a selected backup before import, show a summary of what will be restored, and require confirmation before replacing existing local card data. Invalid or unsupported backups SHALL leave existing data unchanged.

#### Scenario: Valid replacement
- **WHEN** a user confirms restoration of a valid backup
- **THEN** cards, challenge schedules, and punch states match the backup after reload

#### Scenario: Invalid backup
- **WHEN** a user selects an invalid or unsupported backup
- **THEN** the app explains the problem and preserves existing records

### Requirement: Seed an illustrative public showcase
On first visit to an empty punch-card database, the system SHALL seed clearly labeled example cards, an example challenge, punches, and prize progress that demonstrate its designed use. It SHALL show a prominent banner offering to start with the visitor's own data. Starting their own card SHALL replace only the example data and SHALL NOT erase visitor-created records. Subsequent visits with personal records SHALL NOT reseed the example.

#### Scenario: First public visit
- **WHEN** a visitor opens the showcase with no punch-card records
- **THEN** an illustrative card and challenge are visible immediately, with a banner identifying them as example data and offering to start their own card

#### Scenario: Start a personal card
- **WHEN** the visitor chooses the banner action and completes their own card setup
- **THEN** example records are replaced by their own records and the example banner disappears

#### Scenario: Return with personal records
- **WHEN** a visitor returns to a browser containing personal card data
- **THEN** their records remain and no example records are added

#### Scenario: Existing example browser receives Card Box demos
- **WHEN** a browser contains an older example-only card set without the inactive Card Box examples
- **THEN** only the missing inactive examples are added, without changing its existing punches or adding examples to a personal record

### Requirement: No Goal-Keeper migration
The system SHALL NOT require migration, retention, or restoration of legacy Goal-Keeper records when the new showcase replaces it.

#### Scenario: Existing legacy records
- **WHEN** a browser has Goal-Keeper data and opens the replacement showcase
- **THEN** the new app works independently without importing the legacy records
