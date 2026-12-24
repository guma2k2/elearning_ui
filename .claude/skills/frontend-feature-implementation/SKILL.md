---
name: frontend-feature-implementation
description: >-
  Standard implementation workflow for E-Learning UI (Next.js 16) frontend code.
  Read and follow this skill before creating or modifying any Next.js route,
  React component, API service, Zustand store, Zod schema, or style in src/.
---

# Frontend Feature Implementation

Follow this checklist before writing or refactoring frontend code.

## Step 1: Verify Placement & Boundaries

- Place domain-specific code inside `src/features/<domain>/` (`api/`, `components/`, `hooks/`, `schemas/`, `types/`).
- Place code shared by 2+ features in `src/components/`, `src/hooks/`, `src/lib/`, `src/services/`, `src/store/`, `src/types/`, or `src/utils/`.
- **Check:** Does your change import anything from another `src/features/<other>/`? If yes, move that shared dependency out of the sibling feature first.

## Step 2: Implement Route (if adding/updating a page)

- Create or update a **thin** file in `src/app/` (`kebab-case`).
- `await params` and `await searchParams` (Promises in Next.js 16) and validate route params/queries.
- Delegate rendering to the feature component in `src/features/<domain>/`.
- Enforce cookie-based auth/role guards in `src/proxy.ts` (and server-side checks via `getServerSession()` when needed).

## Step 3: Implement API & Server State

- Define endpoint functions and query key factories in `src/features/<domain>/api/` using `axiosClient` (`/api/proxy`) or `authBffClient` (`/api/auth`) from `src/services/axiosClient.ts`.
- Use TanStack Query v5 `useQuery` for reads and `useMutation` for writes, invalidating affected query keys in `onSuccess`.
- Keep client/session UI state in `src/store/` (Zustand v5) with explicit TypeScript interfaces and zero `any`.

## Step 4: Implement Forms & Validation

- Build every HTML `<form>` with `src/components/Form.tsx` (`FormBase`, `FormInput`, etc.) wrapped in `FieldGroup` from `src/components/ui/Field.tsx`. Ask the user before using raw inputs or any alternative form pattern.
- Define form schemas in `src/features/<domain>/schemas/` using React Hook Form v7 + Zod v4 (`z.email(...)`, `z.url(...)`).
- Use typed `as const` maps or string unions for roles/statuses instead of magic numbers or strings.

## Step 5: Style with Tailwind CSS v4 & shadcn/ui

- Compose UI with Tailwind CSS v4 utility classes and shadcn/ui primitives in `src/components/ui/`.
- Configure design tokens in `src/app/globals.css` (`@theme inline`).
- Do not add SCSS files, Ant Design, `!important` rules, or static inline `style={{ ... }}`.

## Step 6: Pre-Merge Verification

Run all available checks before finishing:

1. Type check: `npm run typecheck`
2. Linter: `npm run lint`
3. Production build: `npm run build`
4. Confirm no `any`, no `console.log`, no cross-feature imports, and no `localStorage` token storage.
