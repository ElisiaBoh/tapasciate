---
paths:
  - "frontend/**"
---

# Frontend rules (React 19 + TypeScript)

- TypeScript only in `frontend/src/`. No `.js` files there.
- Each component has its own folder in `components/` with a `.tsx` and a `.css` file.
- No CSS-in-JS, no UI framework. Plain `.css` or CSS modules only.
- No routing library: the app uses the History API through `hooks/useRoute.ts`.
- Put logic in pure functions in `utils/`. Keep components and hooks thin.
- `status` is a discriminated union: `loading`, `success`, `error`.
- Data access goes only through `eventsService.ts`.
- Unit and integration tests: `frontend/src/test/*.test.ts(x)` (Jest + React Testing Library).
- E2E tests: `frontend/tests/*.spec.ts` (Playwright). Supabase calls are mocked.
- `scripts/sitemap.js` duplicates `eventPath` and `zonePaths`. If you change those, update the sitemap and keep the tests that check it green.
