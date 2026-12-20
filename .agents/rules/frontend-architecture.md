# Frontend Architecture & Coding Rules

All code changes in this repository must conform to the Next.js 16 App Router feature-based architecture below.

## 1. Approved Tech Stack

- **Language:** TypeScript (`strict: true`, zero `any`)
- **Framework & UI:** Next.js 16 (App Router + `src/proxy.ts`) + React 19
- **Server State:** TanStack Query v5 (`useQuery`, `useMutation`)
- **Client / Session State:** Zustand v5 (`src/store/`)
- **HTTP Client:** Axios (`src/services/axiosClient.ts` via `/api/proxy` and `/api/auth` BFF routes; server-side Route Handlers use native `fetch` against `BACKEND_URL`)
- **Auth & Route Guards:** `HttpOnly` cookies (`src/lib/authCookies.ts`) + Next.js 16 `src/proxy.ts`
- **UI & Styling:** Tailwind CSS v4 + shadcn/ui (`src/components/ui/`) + `lucide-react` + `sonner` — **no SCSS**
- **Forms & Validation:** React Hook Form v7 + Zod v4 (`@hookform/resolvers`)

## 2. Directory Boundaries & Import Direction

Imports must flow strictly downward:

1. `src/app/` → `src/features/<domain>/`, `src/components/layout/`, `src/lib/` (server helpers only in Server Components / Route Handlers)
2. `src/features/<domain>/` → shared modules (`src/components/`, `src/hooks/`, `src/lib/`, `src/services/`, `src/store/`, `src/types/`, `src/utils/`)
3. **Never import across sibling features** (`features/A` must not import from `features/B`). Promote any shared UI component, hook, type, or constant to `src/components/`, `src/hooks/`, `src/types/`, or `src/utils/`.

## 3. Naming Conventions

| Target | Convention | Examples |
| :--- | :--- | :--- |
| Folders & route segments | `kebab-case` | `features/auth/`, `app/(auth)/forgotpassword/`, `app/api/auth/login/route.ts` |
| React components (`.tsx`) | `PascalCase` | `SiteHeader.tsx`, `LoginForm.tsx`, `Button.tsx` |
| Logic, hooks, services, utils (`.ts`) | `camelCase` | `axiosClient.ts`, `authCookies.ts`, `authStore.ts`, `cn.ts` |

## 4. Routing & Server/Client Boundary (Next.js 16)

- Keep `src/app/` files thin: `await params` / `await searchParams` (both are Promises in Next.js 16), validate inputs, and delegate rendering to `src/features/<domain>/`.
- Default to Server Components; add `'use client'` only for interactive components, hooks, Zustand, TanStack Query, or browser APIs.
- Protect routes at the network boundary in `src/proxy.ts` (must export `proxy`, not `middleware`) using `HttpOnly` auth cookies.
- Keep route error handling in `src/app/error.tsx`, `src/app/not-found.tsx`, and `src/app/forbidden/page.tsx`.

## 5. State, HTTP & Validation

- **Server state:** Use `useQuery` for reads and `useMutation` for writes (invalidate queries in `onSuccess`). Never mirror API lists/details into Zustand.
- **HTTP:** Route client API calls through `axiosClient` (`/api/proxy`) or `authBffClient` (`/api/auth`) in `src/services/axiosClient.ts`. Never call raw `fetch` or `axios.create` ad-hoc inside features.
- **Auth cookies:** Never store JWT tokens in `localStorage`. Set/read/clear `HttpOnly` cookies strictly on the server via `src/lib/authCookies.ts`.
- **Forms:** Every HTML `<form>` must use `src/components/Form.tsx` (`FormBase`, `FormInput`, and future field wrappers built on `src/components/ui/Field.tsx` + React Hook Form `Controller`). Ask the user before bypassing this component.
- **Zod v4:** Use top-level `z.email(...)` and `z.url(...)` (never deprecated `z.string().email(...)`). Co-locate schemas in `src/features/<domain>/schemas/`.
- **No magic values or hardcoded URLs:** Use `src/lib/env.ts` and typed `as const` maps or string unions in `src/utils/constants.ts`.

## 6. Styling

- Define design tokens in `src/app/globals.css` (`@import "tailwindcss";` + `@theme inline`).
- Build reusable UI primitives with Tailwind CSS v4 + shadcn/ui in `src/components/ui/`.
- Avoid inline `style={{ ... }}` (except runtime-computed coordinates/percentages) and never use SCSS or `!important` overrides.
