## Backend Contribution Guide

This document explains how to set up the **Flask backend**, how it is structured, and where to put new code so that someone unfamiliar with the codebase can jump in quickly.

---

## 1. Getting Set Up

Follow the set up steps in the root README.md.

---

## 2. High-Level Backend Architecture

Backend root: `backend/app/`

- **`__init__.py`**: defines `create_app`, wires config, extensions, blueprints, CLI, error handlers.
- **`celery.py`**: Celery application configuration.
- **`commands.py`**: custom Flask CLI commands (e.g., `init-db`, creating admins).
- **`config.py`**: configuration class (`Config`) with DB, logging, security, mail, session.
- **`errors.py`**: custom error classes.
- **`admin/`**: Flask-Admin registration and admin UI setup.
- **`blueprints/`**: HTTP/API layer (Flask Blueprints).
- **`configuration/`**: static configuration files and data (e.g., forage config, corpus ID mappings).
- **`models/`**: SQLAlchemy models and ORM-related code.
- **`dbutils/`**: shared database operations / query helpers.
- **`services/`**: business logic, background tasks, cross-cutting services.
- **`templates/`**: Jinja templates (admin + security/login flows).
- **`utils/`**: external integrations, helpers, and shared utilities.

The main application factory is:

- `backend/app/__init__.py` → `create_app(config_override: dict | None = None)`

It:

- Loads configuration (`Config`, with optional overrides for testing).
- Configures logging.
- Initializes JWT (`JWTManager`).
- Initializes extensions: SQLAlchemy, Mail, Migrate, Flask-Security.
- Creates a shared Redis client and attaches `rate_limiter`, `openai_rate_limiter`, and `token_storage` to the app.
- Initializes Flask-Admin and Flask-Session.
- Registers blueprints (`auth`, `applications`, `forage` under `/api/`, and `frontend` at root).
- Registers root routes (`/` → redirect to `/forage`, `/health`).
- Registers a `SessionExpiredError` handler that logs the user out and cleans up tokens.
- Registers CLI commands (`init-db`, `create-admin`, `create-super-admin`, `add-super-admin-role`).
- Pre-warms the embedding model if `PRELOAD_EMBEDDINGS=true`.

---

## 3. Blueprints: HTTP & API Layer

Directory: `backend/app/blueprints/`

Submodules:

- **`auth/`** → authentication & session management, mounted at `/api/auth`.
- **`forage/`** → Forage-related endpoints (embedding/search/etc.), mounted at `/api/forage`.
- **`frontend/`** → routes that serve static assets and handle frontend routing at root level.

Each subdir has:

- `__init__.py`: defines the blueprint object.
- `routes.py`: defines the HTTP routes for that domain.

**When adding or changing endpoints:**

- **Existing domain** (auth, forage, applications, conversation guides, frontend):
  - Add routes to the relevant `routes.py` file.
  - Follow existing patterns for:
    - Authentication/authorization decorators.
    - Request validation and error handling.
    - JSON response structure.

- **New domain** (new logical area of the API):
  - Create a new folder under `blueprints/` (e.g. `reports/`).
  - Add `__init__.py` that creates a `Blueprint`.
  - Add `routes.py` with the endpoints.
  - Expose the blueprint in `blueprints/__init__.py`.
  - Register it in `create_app` with a suitable `url_prefix`.

**Rule of thumb**

- Keep route functions thin: parse/validate the request, call **services** / **dbutils**, and return responses.

---

## 4. Models, DB Utilities, and Migrations

Directory: `backend/app/models/`

Key files:

- `__init__.py`: imports/exposes models and the `db` instance.
- `core.py`: base classes and shared model mixins (timestamps, IDs, etc.).
- Domain models:
  - `account.py`, `role.py`, `permission.py` (auth & permissions).
  - `organization.py`, `project.py`, (org/project structure).
  - `conversation.py`, `speaker_turn.py` (conversation data).
  - `forage_query.py` (Forage search queries).
  - `email_capture.py` (anonymous users).
  - `enums.py`: shared enum definitions.
- `association_tables.py`: many-to-many association tables.
- `check_constraints.py`: SQLAlchemy event listeners and DB constraints.
- `schemas.py`: schemas (if used) for serialization/validation.

**DB utilities** live in `backend/app/dbutils/`:

- `accounts.py`, `conversations.py`, `projects.py`, `roles.py`, etc.
- These implement reusable queries and DB operations that sit between models and business logic.

**When changing persistence:**

- **New field / relationship / table**:
  - Update or create an appropriate model in `models/`.
  - Add or update related queries in `dbutils/`.
  - Generate an Alembic migration:
    - `docker compose exec backend flask db migrate -m "add xyz to model abc"`
    - `docker compose exec backend flask db upgrade`

- **New reusable DB operation**:
  - Add a function to the relevant `dbutils/<domain>.py` file rather than repeating ad hoc query code in routes or services.

---

## 5. Services and Background Tasks

Directory: `backend/app/services/`

Services are aware of the application and database and often make use of `dbutils`.

Typical contents:

- `authorization.py`: centralized authorization/permission checks.
- `common.py`: shared business logic services.
- `common_tasks.py`: shared Celery task services.
- `embeddings.py`: embedding model loading and encoding.
- `forage.py`: Forage domain logic.
- `forage_search_tasks.py`: Celery tasks for search operations.
- `forage_processing_tasks.py`: Celery tasks for embedding/processing.
- `cortico_sync.py`: Cortico data synchronization logic.
- `cortico_sync_tasks.py`: Celery tasks for Cortico sync orchestration.
- `nightly_sync_tasks.py`: Celery tasks for nightly scheduled sync operations.

Celery configuration:

- `backend/app/celery.py`: defines the Celery app, configuration, and how tasks are discovered.

**When adding business logic:**

- Put **non-trivial** logic here instead of directly in `routes.py`.
- Patterns:
  - Route → call a function in `services/<domain>.py`.
  - That service function → use `dbutils` and `models` for persistence.

**When adding background work or async tasks:**

- Add a Celery task to:
  - An existing task module such as `cortico_sync_tasks.py` / `forage_tasks.py`, **or**
  - A new `<domain>_tasks.py` file if it's a new domain or getting large.
- Ensure the module is imported/discoverable by Celery (follow existing patterns).
- Trigger the task from:
  - A route (HTTP-initiated job),
  - A CLI command (scheduled/one-off),
  - Another service layer function.

**Large modules**

- Some modules (like `cortico_sync_tasks.py`) can grow large.
- When they become unwieldy:
  - Split them into a directory with multiple files (e.g. `services/cortico_sync/__init__.py`, `core.py`, `tasks.py`), keeping public interfaces stable.

---

## 6. Utilities and Integrations

Directory: `backend/app/utils/`

Utilities do not know about the application. These are helper functions that interact with external APIs or run calculations.

Examples:

- `cortico/`: Cortico integration utilities (`api.py`, `token_storage.py`).
- `gpt.py`: GPT/LLM interaction logic.
- `forage.py`: embedding encoder helpers (`get_encoder()` etc.).
- `common.py`: shared small helpers.
- `rate_limiter.py`: rate limiter implementations (`CorticoRateLimiter`, `OpenAIRateLimiter`).

Static configuration and data that doesn't belong in the database lives in `backend/app/configurations/`:

- `configurations/forage/forage_config.py`: Forage-specific configuration.
- `configurations/forage/public_cortico_conversation_ids.py`: Cortico conversation ID mappings.
- `configurations/forage/narrative_analysis.txt`: static text resource for narrative analysis.

**Guidelines:**

- New external integrations (APIs, SDKs):
  - Create or extend a dedicated module in `utils/`.
  - Keep these modules focused on making network calls and handling low-level details.
- Cross-cutting helpers used by multiple blueprints/services:
  - Prefer adding to `utils/common.py` or a dedicated utility file over duplicating logic.

---

## 7. Admin, Security, and Templates

Admin:

- `backend/app/admin/__init__.py`: sets up Flask-Admin, model views, and admin-specific behavior.

Security & sessions:

- Configuration in `backend/app/config.py` (Flask-Security, session config).
- JWT & session handling in `backend/app/__init__.py`.
- Auth flows in `backend/app/blueprints/auth/routes.py`.

Templates:

- `backend/app/templates/admin/`: admin interface templates.
- `backend/app/templates/security/`: login, register, and related templates.

**When modifying login/admin behavior:**

- Update the relevant blueprint (`auth`) and the security config in `config.py`.
- Adjust templates under `templates/security/` or `templates/admin/` as needed.

---

## 8. Coding Conventions & Best Practices

**General**

- Follow existing style in the surrounding code.
- Use type hints where practical.
- Keep functions small and focused; push complex logic from routes into services.

**Where to put new code**

- **New endpoint for existing domain**:
  - Add route: `blueprints/<domain>/routes.py`.
  - Business logic: `services/<domain>.py`.
  - Data access: `dbutils/<domain>.py`.
  - Persistence changes: `models/<domain>.py` + migrations.

- **New domain / feature area**:
  - New blueprint under `blueprints/`.
  - New service module(s) under `services/`.
  - New models and dbutils modules if it introduces new tables or complex queries.

- **Shared helper used in multiple places**:
  - Add to `utils/` (or `services/common.py` if business-logic oriented).

**Error handling**

- Prefer consistent error responses from routes.
- Use existing exceptions (like `SessionExpiredError`) and patterns where available.
- Log at appropriate levels (INFO/WARNING/ERROR) using `current_app.logger`.

---

## 9. Testing

### Structure

Tests are organized by layer, mirroring the `app/` source tree. Every test file targets a single module and contains only unit/integration tests that run entirely in-process (no network calls, no real Celery workers).

```
tests/
├── conftest.py                        # shared fixtures (app, db_session, models)
├── constants.py                       # shared test constants
├── blueprints/
│   └── test_forage_routes.py          # forage HTTP endpoints (search, export, task status, corpora, availability)
├── models/
│   ├── test_forage_query_model.py     # ForageQuery CRUD + relationships
│   ├── test_speaker_turn.py
│   └── … (other model tests)
├── services/
│   ├── test_cortico_sync.py           # conversation_needs_sync, get_cortico_resource_data_from_dict
│   └── test_forage_service.py        # forage search helpers (_get_target_num_results, _should_include_result, etc.)
└── utils/
    └── test_forage_utils.py           # forage utility functions (playback_link, fix_citations, format_results, etc.)
```

### Running the tests

From the `backend/` directory:

```bash
# Run all tests
pytest

# Run only Forage / Cortico tests
pytest tests/blueprints/test_forage_routes.py \
       tests/models/test_forage_query_model.py \
       tests/services/test_cortico_sync.py \
       tests/services/test_forage_service.py \
       tests/utils/test_forage_utils.py

# Run with verbose output
pytest -v

# Run a single test by name
pytest -k "test_local_is_outdated"
```

### Test philosophy

| Layer                 | Strategy                                                                                                                                               |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Blueprints**        | Use the `client` fixture to exercise HTTP routes end-to-end; Celery tasks are mocked so no workers are needed.                                         |
| **Models**            | Use the `db_session` fixture (transaction-rolled-back after each test) to exercise real SQLAlchemy ORM behaviour against an in-memory SQLite database. |
| **Service helpers**   | Pure-function tests using `MagicMock` where a database model is required as input. No Celery tasks are invoked.                                        |
| **Utility functions** | Pure-function tests — no fixtures required beyond `app` context for functions that call `current_app`.                                                 |

### Key fixtures (conftest.py)

| Fixture            | Scope    | Description                                                  |
| ------------------ | -------- | ------------------------------------------------------------ |
| `mock_aws_secrets` | session  | Auto-use; patches `get_aws_secret` to return test keys       |
| `app`              | session  | Flask application in testing mode                            |
| `client`           | session  | Flask test client                                            |
| `_db`              | session  | Creates/drops all tables once per session                    |
| `db_session`       | function | Wraps each test in a rolled-back transaction                 |
| `account`          | function | A persisted `Account` row                                    |
| `organization`     | function | A persisted `Organization` row                               |
| `project`          | function | A persisted `Project` linked to `account` and `organization` |
| `conversation`     | function | A persisted `Conversation` linked to `project`               |

### Mocking strategy

Heavy dependencies are mocked at import time in `conftest.py`:

- **boto3 / botocore** — prevents AWS credential errors; `get_aws_secret` is patched to return a test Fernet key and a dummy OpenAI key.
- **torch / transformers / sentence_transformers** — prevents loading large ML models during test collection. Tests that exercise embedding-dependent code paths mock `get_encoder()` directly.

---

## 10. Forage: Search Pipeline

Forage (FOra Retrieval-Augmented GEneration) is a semantic search engine that lets users query conversation data using natural language and get AI-powered analysis with citations.

### Data Flow

**Search & Analysis:**

1. Frontend POSTs to `/api/forage/search` → backend enqueues `run_forage_search` and returns `task_id` (202).
2. Frontend polls `/api/forage/task/<task_id>` every 2 seconds until `status: completed`.
3. If input scope includes analysis, frontend POSTs to `/api/forage/analyze` → enqueues `run_forage_analysis`, returns `task_id`.
4. Analysis results display with citation links; results are reranked by citation frequency.

**Corpus Processing:**

1. Organization added → `process_organization()` creates corpus projects.
2. `sync_and_process_corpus()` runs snippet syncs in parallel (Celery chord).
3. `sync_conversation_snippets()` fetches speaker turns from Cortico API and writes to DB.
4. `process_corpus()` calculates embeddings and builds the FAISS index.
5. Corpus is marked available when processing completes.

### Services

- **`forage.py`** — In-memory caches for corpus data and conversations. `load_data()` loads the FAISS index, speaker turns, conversations, and speaker intros. `run_query()` embeds the user query, runs FAISS search, and filters/enriches results by input scope and date range. Input scope options: `search_only`, `top_100`, `top_100_with_context_1` (prev/next turns), `top_50_with_bio` (speaker bio + context window).

- **`forage_search_tasks.py`** — Celery tasks on the interactive queue (high priority). `run_forage_search`: loads corpus data, checks permissions, runs queries across selected corpora, sorts by distance, formats results. `run_forage_analysis`: calls `run_rag_query()`, parses citations from markdown, reranks results by citation frequency.

- **`forage_processing_tasks.py`** — Celery tasks on the background queue (low priority). `process_organization()`, `sync_and_process_corpus()`, `sync_conversation_snippets()`, `process_corpus()`, `sync_public_conversations()`, `remove_organization()`.

### Search Technology

- **FAISS** — vector similarity search over pre-computed speaker turn embeddings. Index serialized and stored in the database; loaded and cached in memory. Configurable `nprobe` for search accuracy/speed tradeoff.
- **Embeddings** — `all-MiniLM-L6-v2` (sentence-transformers); optionally pre-warmed at startup via `PRELOAD_EMBEDDINGS=true`.
- **RAG** — Combines FAISS results with OpenAI models (`gpt-4o`, `o1`, `o3`). Analysis includes citation markers; results are reranked by citation frequency.

### API Endpoints

| Method | Path                                    | Auth             | Description                                                       |
| ------ | --------------------------------------- | ---------------- | ----------------------------------------------------------------- |
| `GET`  | `/api/forage/health`                    | None             | Health check                                                      |
| `GET`  | `/api/forage/corpora`                   | Optional         | List accessible corpora (public + user's private)                 |
| `POST` | `/api/forage/search`                    | Optional         | Enqueue search task → `task_id` (202)                             |
| `POST` | `/api/forage/analyze`                   | Optional         | Enqueue analysis task → `task_id` (202)                           |
| `GET`  | `/api/forage/task/<task_id>`            | None             | Poll task status (`pending`, `processing`, `completed`, `failed`) |
| `POST` | `/api/forage/capture-email`             | None             | Capture user email                                                |
| `POST` | `/api/forage/download-csv`              | None             | Convert results array to CSV                                      |
| `GET`  | `/api/forage/sync_public_conversations` | Required (admin) | Trigger public conversation sync                                  |

### Key Data Structures

Search result:

```python
{
  "res_idx": 1,
  "distance": 0.123,
  "corpus_type": "corpus_name",
  "conversation_id": 42,
  "conversation_title": "Community Discussion",
  "content": "Speaker turn text...",
  "speaker_name": "John Doe",
  "speaker_intro": "Bio from first turn",
  "prev_content": "...", "prev_speaker_name": "...",
  "next_content": "...", "next_speaker_name": "...",
  "audio_start_offset": 123.45,
  "playback_link": "https://...",
  "start_time": "HH:MM:SS"
}
```

Task status poll response:

```json
{ "task_id": "abc123", "state": "SUCCESS", "status": "completed", "result": { ... } }
```

### Database Schema (Forage-relevant tables)

- **Projects** (corpora): `id`, `name`, `description`, `faiss_index` (binary blob), `processing` (bool), `context_window`
- **Conversations**: `id`, `title`, `start_time`, `project_id` (FK → Project)
- **SpeakerTurns**: `id`, `conversation_id` (FK), `speaker_name`, `words`, `word_timestamps`, `index_in_conversation`

---

## 11. Summary: Quick "Where Do I Put X?" Cheatsheet

- **New API route** for auth/forage/applications/conversation guides:
  - `blueprints/<domain>/routes.py`
- **New API domain**:
  - New folder under `blueprints/` + registration in `blueprints/__init__.py` and `create_app`.
- **Complex business logic**:
  - `services/<domain>.py`
- **Common DB queries / updates**:
  - `dbutils/<domain>.py`
- **New models / fields / relationships**:
  - `models/<domain>.py` + Alembic migration.
- **Background job / scheduled task**:
  - `services/<domain>_tasks.py` (or a dedicated tasks module) + Celery integration.
- **External API, rate limiting, LLM helpers, misc utilities**:
  - `utils/*.py`

If you're unsure where something should live, default to following the pattern of the closest existing feature (route → service → dbutils → models), and keep route functions as thin as possible.
