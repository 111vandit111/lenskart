# Project rules

Read by Claude Code (through `CLAUDE.md`) and by the agent-team skill, whose reviewer checks diffs against these line by line. Project-specific rules win over everything below them.

## Project-specific rules
1. Build UI only from `src/components` (including `src/components/ui/`). Never use a raw `<button>` or `<input>` in app code. If something is missing, add it from shadcn. Creating a custom primitive needs user permission and a reason.
2. No `useEffect` without asking, and never for API calls. Derive state during render, or do the work in the event handler that caused the change. Never use an effect to call `setState` from props or state. The only acceptable uses are subscribing to an external system or a one-time mount initialisation that can't live elsewhere; ask first even then, and explain why no event-driven path works.
3. Fetch data in Server Components by default and mutate through Server Actions or route handlers. If the client needs to own server state, propose TanStack Query under rule 4.
4. New libraries need a stated reason with pros and cons, and user approval. Never use a compromised, paid or proprietary one. Prefer what the project already uses, then the platform, then maintained open source (MIT, Apache, BSD).
5. Enums are named constants with explicit mapper objects. No scattered string literals.
6. Date, money and number formatting goes through shared helpers in `src/lib/`. Never format inline or hardcode a locale or currency symbol in a component.
7. Mock data sits behind a single data seam, so the real API can replace it without touching views.
8. Import from `src/` with the `@/` alias.

## General
9. Follow the existing style of the file you are editing, and `.agent-team/style.md` if it exists.
10. Functions do one thing. Keep functions under about 50 lines and files under about 400.
11. No dead code, commented-out code, debug prints, or `TODO` without an owner or issue.
12. No magic numbers or strings. Use named constants or config.
13. Names describe intent. Booleans read as `is`/`has`/`should`.

## Correctness
14. Validate all external input (user input, API responses, env vars) at the boundary.
15. Never swallow errors. Handle them or propagate them with context.
16. Handle empty, null, zero and very large values explicitly.
17. Money uses integer minor units or a decimal type, never floats.
18. Store dates in UTC. Convert to local time only for display.

## Security
19. No secrets in code, logs or commits. Read them from the environment, and never put a secret in a `NEXT_PUBLIC_` variable.
20. Parameterised queries only. Never build SQL or shell commands from user input.
21. Never render raw user HTML.
22. Check authorisation in every Server Action and route handler, not only in the UI.
23. Never log personal data.

## TypeScript and React
24. Strict TypeScript. No `any` (use `unknown` and narrow), and no non-null `!` unless proven.
25. `async`/`await` with error handling. No floating promises.
26. `const` by default, never `var`.
27. Function components with stable `key`s. Add `"use client"` only where interactivity needs it, as low in the tree as possible.

## UI
- D1. Reuse the layout shell, components and design tokens. No new hard-coded colours or sizes where a token exists.
- D2. Every page works from 320px to 1920px with no horizontal page scroll. Long text wraps and media scales.
- D3. Modals, menus and dropdowns stay inside the viewport and scroll when taller than it.
- D4. Tap targets are at least 44×44px on mobile, focus is visible, and contrast meets WCAG AA.
- D5. Every data view has loading, empty and error states.

## Backend (when the app has one)
- B1. Consistent response and error shapes, with correct HTTP status codes.
- B2. Database changes go through migrations. Never edit an applied one.
- B3. Paginate list endpoints and avoid N+1 queries.
- B4. Multi-step writes use a transaction. Handlers that clients may retry are idempotent.
- B5. Keep API changes backward compatible, or state the break.

## Tests
- T1. New logic has tests for the normal path and at least one edge case.
- T2. Tests are deterministic: no real network, no sleeps, fixed clocks and seeds.

## Git
- G1. One logical change per commit, written as `<type>: <summary>` with a bullet body.
- G2. Never commit `.env` files, build output or `.agent-team/`.
