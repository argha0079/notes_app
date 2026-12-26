# stillnote frontend

A minimal dark-mode frontend built with React, Vite, and Tailwind CSS. Login,
registration, session restoration (`/me` and refresh), and logout call the
backend's `/api/auth` endpoints. After login, the notes workspace loads and
manages the signed-in user's notes through `/api/notes`.

## Routes

- `/` redirects to `/home`
- `/home` is the public landing page
- `/login` and `/register` provide authentication
- `/notes` is the authenticated notes workspace

## Run locally

```sh
npm install
cp .env.example .env.local
# Set VITE_BACKEND_ORIGIN to the backend's local origin and port.
npm run dev
```

The Vite dev server proxies `/api` requests to `VITE_BACKEND_ORIGIN`. The API
base defaults to `/api`; override `VITE_API_BASE_URL` for a separately deployed
frontend/backend setup that has credentialed CORS configured.

Run `npm run build` to create a production build and `npm run lint` to check
the frontend code. Configure the production web server to serve `index.html`
for these client-side routes so direct links and page reloads work.
