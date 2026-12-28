# E-Learning UI — Agent Instructions

Before implementing or modifying any frontend code in `src/`, follow the project architecture and rules:

- **Architecture Rules:** Read [.agents/rules/frontend-architecture.md](.agents/rules/frontend-architecture.md)
- **Anti-Slop Code Rule:** Read [.agents/rules/anti-slop-code.md](.agents/rules/anti-slop-code.md)
- **Implementation Workflow:** Read [.agents/skills/frontend-feature-implementation/SKILL.md](.agents/skills/frontend-feature-implementation/SKILL.md)
- **Graphify Workflow:** Read [.agents/skills/graphify-workflow/SKILL.md](.agents/skills/graphify-workflow/SKILL.md)

## Non-Negotiable Constraints

1. **Stack:** TypeScript (`strict: true`, no `any`), Next.js 16 (App Router + `src/proxy.ts`), React 19, TanStack Query v5 (`useQuery` + `useMutation`), Zustand v5 (`src/store/`), Axios (`src/services/axiosClient.ts`), Tailwind CSS v4 + shadcn/ui (no SCSS, no Ant Design), React Hook Form v7 + Zod v4 (`z.email()`, `z.url()`), HttpOnly cookie auth via BFF Route Handlers (`src/app/api/`).
2. **Import Boundaries:** Never import across sibling `src/features/*` folders. Promote shared code to `src/components/`, `src/hooks/`, `src/lib/`, `src/services/`, `src/store/`, `src/types/`, or `src/utils/`.
3. **Thin Routes:** Keep `src/app/` route files thin (await async `params`/`searchParams`, delegate UI to `src/features/<domain>/`).
4. **Forms:** Every HTML `<form>` must use `src/components/Form.tsx` (`FormBase`, `FormInput`, etc., built on `src/components/ui/Field.tsx`). Ask the user before making any exception.
5. **No Magic Values or Unvalidated Boundaries:** Use typed `as const` maps / string unions, Zod v4 schemas for forms/env/API boundaries, and `src/lib/env.ts` for env config.
6. **Verify:** Run `npm run typecheck`, `npm run lint`, and `npm run build` after changes.
7. **Anti-Slop & Graphify:** Keep diffs minimal with no unused code, speculative wrappers, or unjustified defensive checks; query `graphify-out/graph.json` first when available for architectural or cross-module questions.
8. **Small Components:** Keep each component file around 200–300 lines, and never above 300. Shorter is fine; do not pad or merge files to reach 200. Split a page into focused child components by responsibility (form, table, dialog, filter, list item). Keep them in `src/features/<domain>/components/`, and move complex state or data logic into hooks. The page-level component only composes them. When a change touches a component that is already over 300 lines, split out the part you are changing, not the whole file.
<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
