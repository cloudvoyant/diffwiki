# diffwiki Style Guide

## Critical Rules

- Use `mise run <task>` for all build, test, lint, format, and E2E commands — check `mise tasks` first.
- Conventional Commits only (`feat:`, `fix:`, `chore:`, etc.) — no AI attributions, subject ≤72 chars.
- Workspace structure is managed by Premise (`premise.yaml`): `apps/*`, `libs/*`, and `e2e/*` with Bun workspaces and per-project `mise.toml` files.
- Keep custom UI primitives in private `libs/ui` (`@diffwiki/ui`) free of domain, router, and transport imports; reuse `@cloudvoyant/helical-react` and `@cloudvoyant/helical-ui` first.
- Organize tests into `// Arrange`, `// Act`, and `// Assert` sections.

## Common Tasks

- `mise run install` — Install Bun workspace dependencies
- `mise run build` — Build all workspace projects (`//...:build`)
- `mise run test` — Run all unit and CLI tests (`//apps/...:test`, `//libs/...:test`)
- `mise run lint` — Lint, typecheck, and validate agent skills (`//...:lint`, `skills:validate`)
- `mise run format:check` — Check Prettier formatting across all projects
- `mise run build:pages` — Export the Diffwiki showcase site from `diffwiki.yaml` to `dist-site/`
- `mise run e2e` — Run Playwright browser E2E specs (`//e2e/wiki:test`)
