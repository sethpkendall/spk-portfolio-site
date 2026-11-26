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

### Requirement: Isolate new data from Goal-Keeper
The system SHALL leave existing Goal-Keeper data untouched and SHALL NOT silently migrate or delete it.

#### Scenario: Open the new app
- **WHEN** a browser with existing Goal-Keeper records opens the punch-card app
- **THEN** Goal-Keeper records remain available in their original storage
