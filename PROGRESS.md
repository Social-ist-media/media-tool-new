# PROGRESS

## Production checks

Dated runs of the core flow (PRODUCT.md §13 ship checklist, steps 7–9) using
`e2e/core-flow.spec.ts`. Run it against production with
`E2E_BASE_URL=https://nexus-console-eta.vercel.app npm run test:e2e`; the test
creates a throwaway `claude-e2e-<timestamp>@example.invalid` account per run.

### 2026-12-14 — commit 47aa503 (main) + this branch

| Step | Local dev server (PGLite, Playwright `webServer`) | Production `nexus-console-eta.vercel.app` |
| --- | --- | --- |
| 7. `GET /api/v1/health` ok | pass (`db: "pglite"`) | pass (`db: "neon"`, checked with curl, read-only) |
| 8. Register a new user, reach `/dashboard` | pass | not run |
| 9a. Connect one demo network (X) | pass | not run |
| 9b. Publish one post | pass (simulated target reports "Posted") | not run |
| 9c. See it in publishing history | pass | not run |

Production steps 8–9 were not executed in this session: the agent sandbox's
permission policy blocked creating an account on the live site. The test is
ready; an owner runs the one command above and fills the right-hand column.
Production is still serving `d7f909e` (2026-10-03); see the deploy-gap note in
the PR for `claude/e2e-core-flow`.

## 2026-09-19 — GitHub write restored
- Branch `nexus-console-build` created on `Social-ist-media/media-tool-new` (does not overwrite Next stub on `main`).
- Pushing console docs + source onto that branch.

## 2026-09-17 — session continuation (enterprise loop)

### Completed
- Login already working (email/password + Google/X broker). Left intact.
- Shipped Buffer-class surfaces: drafts, inbox replies, month calendar, library, approvals, reports, developers (API keys + webhooks), REST `/api/v1/*`, AI rewrite, command palette, notifications, best-time heatmap, CSV export, workspace data delete, timezone.
- Schema: `migrations/0003_ops.sql`.
- Tracking docs: FEATURES.md, ENTERPRISE.md, RESUME.md.

### Commands and results
- `npm run typecheck` → pass
- `npm run check:auth` → sign-in on (dev and build agree)
- `GET /api/v1/health` → `{"ok":true,"service":"nexus","db":"pglite"}`
- Playwright register → dashboard Overview
- Connect X `@birdman` → imported timeline
- Pages with H1 verified: Overview, Feed, Inbox, Calendar, Library, Approvals, Developers, Reports, Help, Analytics, Settings
- Create API key → `nxk_` token shown once
- Console pageerrors on those tours: none
- Mobile 390px overview screenshot captured

### Blockers
- Live Twitter/Meta OAuth: no operator developer keys in this sandbox (`src/lib/nexus/demo.ts`).
- Native Electron/iOS/Android: PWA only. Named in RESUME.md.
- Magic-link password email: forbidden by auth skill; forgot-password page is honest.

### Next 3
1. Finish source push onto `nexus-console-build`.
2. Merge/cutover only after Vercel is pointed at TanStack Start, not the Next stub.
3. Keep shipping: recurring posts, RSS in, bulk CSV import.
