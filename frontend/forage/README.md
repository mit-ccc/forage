# Forage Frontend

Forage is a search and analysis frontend for exploring conversation and media corpora. It lets users choose sources, run semantic search, and optionally generate AI analysis over the returned results.

This package lives in the frontend workspace at `frontend/forage` and is built with Vite, React, Material UI, TanStack Query, and a small amount of local UI state in Zustand.

## What This App Owns

- Search and analysis UX for Forage
- Source selection and corpus-aware settings
- Search history and cached result rehydration
- Playback and citation-oriented result browsing
- Static marketing and support pages like About, FAQs, Contact, and Terms

## High-Level Structure

The app is organized around a few main layers:

```text
frontend/forage/
├── src/
│   ├── api/           # API types, TanStack query client, fetch helpers
│   ├── components/    # Search UI, results UI, drawers, media players
│   ├── content/       # Static corpus and YouTube metadata
│   ├── contexts/      # Auth, toast, and UI context providers
│   ├── controllers/   # Imperative media playback controllers
│   ├── hooks/         # App orchestration hooks and query wrappers
│   ├── layouts/       # Shared page layout components
│   ├── pages/         # Route-level screens
│   ├── stores/        # Zustand search settings store
│   ├── theme/         # MUI theme and global styling
│   ├── utils/         # Date, downloads, image helpers, error handling
│   ├── App.tsx        # App shell, providers, routes, lazy pages
│   └── main.tsx       # Root mount
├── public/            # Static manifest and icons
├── vite.config.ts     # Vite config, aliases, chunking, proxy
└── imagetools.config.ts
```

## App Flow

The main search experience is driven by a few core files:

- [`src/main.tsx`](./src/main.tsx) mounts the app and shared providers.
- [`src/App.tsx`](./src/App.tsx) sets up routing, theming, drawers, and error boundaries.
- [`src/pages/Search.tsx`](./src/pages/Search.tsx) is the route-level search screen.
- [`src/components/search/SearchPanel.tsx`](./src/components/search/SearchPanel.tsx) handles search form submission and navigation to results.
- [`src/components/results/ResultsPanel.tsx`](./src/components/results/ResultsPanel.tsx) renders the search results, analysis panel, and active media playback.

At a high level:

1. Search settings are edited in the Zustand store.
2. Submitting a search copies those settings into `activeQueryParams`.
3. TanStack Query uses `activeQueryParams` to fetch and cache search results.
4. If the selected input scope includes analysis, a second TanStack query runs once search results are available.
5. Results and analysis are restored from persisted cache on reload when the same user context is still valid.

## API Endpoints

| Method | Path                         | Auth     | Description                                                       |
| ------ | ---------------------------- | -------- | ----------------------------------------------------------------- |
| `GET`  | `/api/forage/health`         | None     | Health check                                                      |
| `GET`  | `/api/forage/corpora`        | Optional | List accessible corpora (public + user's private)                 |
| `POST` | `/api/forage/search`         | Optional | Enqueue search task → `task_id` (202)                             |
| `POST` | `/api/forage/analyze`        | Optional | Enqueue analysis task → `task_id` (202)                           |
| `GET`  | `/api/forage/task/<task_id>` | None     | Poll task status (`pending`, `processing`, `completed`, `failed`) |
| `POST` | `/api/forage/capture-email`  | None     | Capture user email                                                |
| `POST` | `/api/forage/download-csv`   | None     | Convert results array to CSV                                      |

`pollTask()` in `src/api/utils.ts` polls every 2s for up to 5 minutes.

## State and Caching

Forage uses two different persistence layers on purpose:

### 1. TanStack Query for server data

Defined in [`src/api/client.tsx`](./src/api/client.tsx).

- Query data is persisted to IndexedDB using `idb-keyval`
- Persistence is wired through `PersistQueryClientProvider`
- Global query defaults disable background refetches
- General query `staleTime` is `24h`
- Search and analysis queries are explicitly set to `staleTime: Infinity` and `gcTime: Infinity`
- Search history clearing removes cached corpora, corpus info, search results, and analysis results

This means searches are intentionally treated like durable local history, not transient request state.

### 2. Zustand for search form state

Defined in [`src/stores/searchStore.ts`](./src/stores/searchStore.ts).

- Stores selected corpora, subject, objective, model, date range, and active query params
- Persisted locally with Zustand middleware
- Store entries expire after `24h`
- `initializedUsername` is not persisted, which forces a per-user revalidation step on startup

This separation is useful:

- Zustand remembers what the user was editing
- TanStack Query remembers what the backend already returned

## TanStack Query Notes

TanStack Query is the main async state layer for Forage.

Important hooks and patterns:

- [`src/hooks/useCorpora.ts`](./src/hooks/useCorpora.ts) fetches the corpora list for the current user and avoids running during cache restoration.
- [`src/hooks/useSearchAndAnalysis.ts`](./src/hooks/useSearchAndAnalysis.ts) owns the active search and analysis queries.
- [`src/hooks/useInitializeUser.ts`](./src/hooks/useInitializeUser.ts) reconciles persisted settings and persisted query cache whenever auth state changes.
- Query keys include the current username plus the full search or analysis params, so cached results are scoped to both user and request shape.

Implementation details worth knowing:

- Search queries only run once the app is fully initialized.
- Analysis queries depend on successful search results and are keyed by both analysis params and `search.task_id`.
- Cached searches with an existing success result are reused instead of being re-run.
- Cached searches with an error are invalidated before retrying.
- Query restoration is part of app startup, so UI waits for auth, persisted query hydration, and persisted store hydration before treating the app as ready.

## Error Handling

- `ApiError` class (in `src/utils/errorHandler.ts`) carries `statusCode`, `endpoint`, `details`, and `timestamp`.
- `handleApiError()` returns user-friendly messages for 400/401/403/404/429/500+.
- `getErrorInfo()` returns severity and retry info.
- All async operations have loading states and fallback UI.

## Key Packages

`forage/package.json` declares app-specific dependencies; workspace-level dev dependencies (TypeScript, ESLint, Vite, MUI, React) are in `frontend/package.json`.

The main packages to know about are:

- `react` and `react-dom`: app runtime
- `react-router`: route handling inside the app
- `@mui/material` and `@mui/icons-material`: component system and layout primitives
- `@tanstack/react-query`: async data fetching and caching
- `@tanstack/react-query-persist-client`: persisted query cache
- `@tanstack/query-async-storage-persister`: async persister bridge for IndexedDB
- `idb-keyval`: lightweight IndexedDB storage used by the query persister
- `zustand`: local search settings store
- `dayjs`: date parsing and formatting
- `react-error-boundary`: route and app-level error boundaries
- `react-markdown` and `remark-gfm`: analysis rendering with markdown support
- `react-player`, `player.js`, and `@types/youtube-player`: media playback integrations
- `react-window`: list virtualization support
- `@fontsource/inter` and `@fontsource/dm-mono`: self-hosted fonts
- `@mantine/hooks`: utility hooks (used selectively)
- `vite-plugin-svgr`: SVG imports as React components
- `vite-imagetools`: responsive image generation

## Build and Runtime Notes

Relevant config lives in [`vite.config.ts`](./vite.config.ts).

- App base path is `/forage/`
- Local dev server runs on port `3002`
- `/api` is proxied to `http://localhost:5001`
- Route-level pages are lazy-loaded in `App.tsx`
- Build output uses manual chunking for files under `src/pages/`
- Aliases:
  - `@` -> `src`

## Common Places To Work

- Add or adjust search settings: `src/stores/`, `src/components/search/`, `src/constants.ts`
- Change result rendering: `src/components/results/`
- Update API request or response handling: `src/api/`
- Adjust cache behavior: `src/api/client.tsx`, `src/hooks/useSearchAndAnalysis.ts`
- Change auth-aware initialization: `src/hooks/useInitializeUser.ts`
- Update theme or globals: `src/theme/`, `src/styles/`

## Local Development

Run the root (forage) docker container.

Then see realtime frontend updates using:

```bash
cd frontend/forage
npm run dev
```

Forage expects the backend API to be available at `http://localhost:5001` during local development.
