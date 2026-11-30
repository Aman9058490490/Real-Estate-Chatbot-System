# KLwin: Real-Estate Chatbot System

KLwin is a real-estate chatbot. Property dealers add and manage their listings through a secure portal. The chatbot (built in later phases) answers user questions by reading that data through a **read-only MCP server**. End users never touch the database directly.

```
Dealer -> Web Form -> FastAPI backend -> Database <- MCP Server <- KLwin (LLM) <- User chat
```

## Project status

| Phase | Scope | Status |
|---|---|---|
| 1 | Backend + database (auth, property CRUD, migrations, seed, tests) | Done |
| 2 | Dealer portal (React frontend) | Done |
| 3 | Read-only MCP server | Planned |
| 4 | KLwin chatbot service | Planned |
| 5 | Chat UI | Planned |
| 6 | Hardening, Docker, docs | Planned |

This README covers **Phase 1 and Phase 2**.

## Phase 1: what is built

- **Dealer authentication**: register and login with JWT. Passwords are hashed with bcrypt.
- **Property CRUD** (JWT protected): create, list own listings, edit, delete, and change status.
- **Ownership enforcement**: a dealer can edit, delete, or change the status of only their own properties. Anything else returns `403`.
- **No public property listing**: there is no endpoint that lets anyone list or read all properties.
- **Validation** (Pydantic):
  - `contact_number` must be a valid 10-digit Indian mobile number (`^[6-9]\d{9}$`)
  - `price > 0` and `area_sqft > 0`
  - latitude in [-90, 90], longitude in [-180, 180]
  - enum-checked fields: `property_type`, `listing_type`, `status`, `furnishing`
  - update payloads reject `id` and `dealer_id` (extra fields forbidden)
- **Database**: SQLAlchemy models with indexes on `city`, `locality`, `property_type`, `listing_type`, `price`, `status`. Works with SQLite (local dev) and PostgreSQL.
- **Migrations**: Alembic.
- **Seed script**: 2 dealers and 25 properties across Agra, Delhi, and Lucknow. Safe to run repeatedly (it replaces its own seeded rows, so the total stays at 25).
- **Tests**: 14 pytest tests, passing on both SQLite and PostgreSQL 16.

## Tech stack

Python 3.12, FastAPI, SQLAlchemy, Alembic, Pydantic, passlib + bcrypt, python-jose/JWT (see `requirements.txt` for pinned versions), pytest, PostgreSQL 16 (via Docker for verification).

## API endpoints

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | No | Register a dealer |
| POST | `/auth/login` | No | Log in, returns a JWT |
| POST | `/properties` | Yes | Create a property |
| GET | `/properties/mine` | Yes | List the logged-in dealer's properties |
| PUT | `/properties/{id}` | Yes | Edit own property |
| DELETE | `/properties/{id}` | Yes | Delete own property |
| PATCH | `/properties/{id}/status` | Yes | Mark as available / sold / hold |

Interactive docs are at `http://127.0.0.1:8000/docs` when the server is running. The root path `/` returns 404 on purpose.

## Property fields

`title`, `property_type` (flat / plot / house / shop / villa), `listing_type` (sale / rent), `price`, `negotiable`, `area_sqft`, `length`, `width`, `facing`, `bedrooms`, `bathrooms`, `floor`, `parking`, `furnishing`, `city`, `locality`, `full_address`, `latitude`, `longitude`, `description`, `amenities`, `images`, `status`, `contact_name`, `contact_number`.

## Getting started (Windows PowerShell)

All commands are run from the `backend` folder.

### 1. Install dependencies

```powershell
py -3.12 -m pip install -r requirements.txt
```

### 2. Create your `.env`

```powershell
Copy-Item .env.example .env
```

Generate a strong secret and put it in `.env` as `SECRET_KEY=...`:

```powershell
py -3.12 -c "import secrets; print(secrets.token_urlsafe(48))"
```

The app refuses to start if `SECRET_KEY` is missing, shorter than 32 characters, or a known weak value. **Never commit `.env`.**

### 3. Create the database tables

```powershell
py -3.12 -m alembic upgrade head
```

### 4. (Optional) Load sample data

```powershell
py -3.12 -m scripts.seed
```

### 5. Run the server

```powershell
py -3.12 -m uvicorn app.main:app --reload
```

Open `http://127.0.0.1:8000/docs`.

## Environment variables

| Variable | Purpose |
|---|---|
| `PROJECT_NAME` | App title |
| `DATABASE_URL` | Database connection string (SQLite or PostgreSQL) |
| `SECRET_KEY` | JWT signing key (required, at least 32 characters) |
| `ALGORITHM` | JWT algorithm |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token lifetime |
| `CORS_ORIGINS` | Allowed frontend origins |

## Phase 2: Dealer portal

The React/Vite dealer portal is in `frontend/`.

### Install frontend dependencies

```powershell
cd "d:\Idea\Idea 2\frontend"
npm install
```

### Configure the frontend

```powershell
Copy-Item .env.example .env
```

Set `.env`:

```text
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Do not commit `.env`. Vite environment variables are public in browser builds.

### Run the portal

Start FastAPI first:

```powershell
cd "d:\Idea\Idea 2\backend"
py -3.12 -m uvicorn app.main:app --reload
```

Then start the frontend:

```powershell
cd "d:\Idea\Idea 2\frontend"
npm run dev
```

Open `http://localhost:5173`.

### Phase 2 features

- Dealer register and login
- JWT Bearer authentication with automatic expired-session logout
- Protected dealer routes
- My Listings loaded from `GET /properties/mine`
- Add and edit property forms
- Delete confirmation and available/sold/hold status updates
- Loading, empty, error, success, and 403 feedback states
- Zod validation matching backend property rules

### Frontend testing and quality

```powershell
cd "d:\Idea\Idea 2\frontend"
npm test
npm run lint
npm run build
```

The frontend test suite covers property validation, protected routes, API 401 handling, and edit form pre-fill.

## Environment variables

| Variable | Purpose |
|---|---|
| `VITE_API_BASE_URL` | FastAPI base URL (for frontend dev) |

## Project layout

```text
backend/
  app/
  alembic/
  scripts/
  tests/
frontend/
  src/
    api/
    components/
    context/
    pages/
    routes/
    tests/
    utils/
```

## Next

Phase 3 adds the read-only MCP server for property search and privacy-controlled dealer contacts.
