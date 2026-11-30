# KLwin Dealer Portal — Frontend

React/Vite dealer portal for registering, logging in, and managing property listings.

## Install

```powershell
cd "d:\Idea\Idea 2\frontend"
npm install
```

## Configure

Copy the example environment file:

```powershell
Copy-Item .env.example .env
```

Set:

```text
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Do not commit `.env`. Vite variables are public in the browser build.

## Run

Start the FastAPI backend first, then:

```powershell
npm run dev
```

Open `http://localhost:5173`.

## Tests

```powershell
npm test
```

## Lint and build

```powershell
npm run lint
npm run build
```

## Token storage

The JWT is stored in `sessionStorage` under `klwin_token` so it survives page refreshes but ends when the browser tab/session ends. The frontend decodes only the token's `exp` claim to schedule automatic logout. It never uses decoded identity data for authorization. Never log passwords or tokens.
