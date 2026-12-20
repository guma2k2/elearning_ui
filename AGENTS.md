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
