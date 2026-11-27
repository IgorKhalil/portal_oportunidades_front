# UFMA Oportunidades — Agent Guide

Read `DEVELOPING.md` before changing application code. This is a React Router app backed by the Spring API.

## Project rules

- Keep the existing UFMA interface, routes, and accessible controls intact unless the user requests a redesign.
- Backend data is accessed through `app/services/` and the shared `api` client. Do not call `fetch` from pages or bypass the same-origin proxy.
- Use TanStack Query hooks from `app/hooks/` for screen reads and mutations. Invalidate the relevant query keys after a successful write.
- The Spring backend is the source of truth for authentication and application data. Validate sessions through `/api/auth/me`; do not create a frontend-only login session.
- The resource route `app/routes/api.portal-auth.$.ts` forwards only allowlisted backend endpoints and the backend session/CSRF cookies. Preserve its allowlist, origin checks, and CSRF validation when changing it.
- Do not add a local database or a second source of truth for backend data.
- Never log or expose passwords, access cookies, CSRF tokens, or private profile data.
- Be explicit when a backend capability is missing. Do not replace a missing endpoint with demo data or report a local-only mutation as saved.

## Verification

Run `pnpm typecheck` after changing services, routes, API proxying, or shared types. The runtime requires Node 22.23 or newer. Use `pnpm dev` to start the app locally and `docker compose up --build` for the frontend container; the Spring backend runs separately.
