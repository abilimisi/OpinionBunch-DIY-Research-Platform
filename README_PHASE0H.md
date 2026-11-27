# Phase 0H — Workspace Navigation

## Install safely
1. Back up the current project folder.
2. Extract this package.
3. Copy only the `frontend` folder into the existing project and replace files when prompted.
4. Keep `.env`, database, and Docker volumes.
5. From the existing project directory run:

```powershell
docker compose up --build
```

Open http://localhost:5173. The new top navigation has Dashboard, Organizations and Team. Research, Projects and Marketplace are visible placeholders for future phases. Navigation uses scroll-to-section for the current dashboard/organization/team content, so backend and migrations are unchanged.
