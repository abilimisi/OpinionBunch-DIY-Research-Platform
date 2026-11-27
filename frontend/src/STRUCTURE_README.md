# Frontend structure

- `app/`: application entry and preserved workspace controller.
- `core/api/`: typed HTTP client and separate auth, organization, team and research API modules.
- `features/`: boundaries for feature-specific components and future extraction.
- `styles/`: base, authentication, team, workspace and research styles.
- `services/api.ts`: compatibility facade so existing workspace journeys continue to use the modular APIs.

The current workspace controller is retained intact to minimize behavior changes during this structural pass. The next pass can extract UI components into feature folders.
