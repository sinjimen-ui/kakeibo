# Mold Manufacturing DX System (Logic Reference)

This file contains the logic derived from the user request and base code snippet.

## Core Features

1.  **Dashboard (Composition Map)**
    *   Visual representation of Parts/Molds.
    *   **Logic**:
        *   Each part has a `current_shots` and `max_shots` (limit).
        *   If `current_shots / max_shots > 0.9` (90%), the visual indicator (Box) must flash/alert (Red color).
        *   Ability to add new parts.
2.  **History (Processing Result Ledger)**
    *   Table display of processing history.
    *   **Fields**: Date, Part Name, Content (Action), Worker, Machine, Time.
    *   **Search**: Filter history by text input.
    *   **CSV Export**: Export current history to CSV.
    *   **Input**: Modal to add a new history record. Adding a record should update the `current_shots` of the relevant part if the action implies usage (e.g., "Molding" or "Processing").
        *   *Note*: The prompt doesn't explicitly state history updates shots, but usually "Shot count" comes from usage. I will assume a manual update or specific actions increment it. The "Shot count" is a property of the Component.
3.  **Settings (Master Management)**
    *   Manage list of Workers (Add/Delete).
    *   Machines are fixed: "Machining", "NC", "Lathe", "Polishing", "Discharge", "Milling", "Drilling", "Wire Cut".

## Data Models

*   **Component (Part/Mold)**:
    *   `id`: string (UUID)
    *   `name`: string
    *   `current_shots`: number
    *   `max_shots`: number
    *   `status`: 'active' | 'maintenance' | 'discarded' (Implied)
*   **HistoryLog**:
    *   `id`: string
    *   `date`: string (ISO date)
    *   `component_id`: string (FK)
    *   `component_name`: string (Denormalized or Joined)
    *   `content`: string (e.g., "Molding 100 shots", "Maintenance")
    *   `worker`: string
    *   `machine`: string
    *   `time`: number (minutes or hours?) -> Base code says "Time".
*   **Worker**:
    *   `id`: string
    *   `name`: string

## New Requirements (Upgrade)

1.  **Supabase Integration**:
    *   Replace LocalStorage with Supabase.
    *   Tables: `components`, `history`, `workers`.
2.  **QR Code**:
    *   Generate QR for Component ID.
    *   Scan QR to open Component Details/History.
3.  **Notifications**:
    *   Check for Maintenance Warning (>90% shots) -> Send notification.
    *   Simulate Slack/Email.
4.  **UI**:
    *   React + Tailwind CSS.
