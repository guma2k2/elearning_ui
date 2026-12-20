# Anti-Slop Code Rule

Write minimal, direct, production-grade React and TypeScript code. Every line added must earn its place.

## 1. Minimal Scope (KISS, YAGNI, DRY)

- Touch only the files required for the requested task. Never perform drive-by refactors, reformat unrelated code, or rename symbols outside scope.
- Implement only what is explicitly requested. Do not add speculative options, feature flags, config knobs, or "future-proofing" hooks.

## 2. No Unnecessary Abstractions

- Inspect existing helpers, hooks, and components before writing new ones; reuse what already exists.
- Do not create one-off wrappers, factories, helper utilities for single-use logic, or pass-through interfaces/types that add indirection without clarity.
- Avoid duplicating logic: if two blocks share non-trivial behavior, extract a clean, single-purpose helper or parameterize the difference.

## 3. No Unjustified Defensive Code or Silent Fallbacks

- Validate only at **system boundaries**: API responses, user/form input, route `params`/`searchParams`, and environment config.
- Trust internal TypeScript types and contracts. Do not add redundant `null`/`undefined` checks, `?.` chains, or type guards for states that cannot occur internally.
- Never add silent fallback chains (`a ?? b ?? c ?? ""`), compatibility shims, or empty `catch` blocks that swallow errors unless explicitly required.

## 4. No AI Slop or Noise

- **No narrating comments:** Comment *why* a non-obvious decision or constraint exists, never *what* the next line does.
- **No dead code:** Leave zero commented-out blocks, unused imports, unused variables, unused props, or leftover `console.log` statements.
- **No placeholder implementations:** Never leave `TODO` stubs, mock returns, or half-wired handlers when real logic is requested.

## 5. Clean React Idioms

- Never use `useEffect` for derived state (compute during render or `useMemo` if expensive) or for resetting component state on prop/route changes (use `key` or Next.js App Router `searchParams`).
- Keep components focused and shallowly nested; use early returns instead of deep `if/else` trees.

## 6. Pre-Finish Diff Self-Audit

Before reporting completion:
1. Review your diff to strip unused code, duplication, narrating comments, and unnecessary defensive checks.
2. Run `npm run typecheck`, `npm run lint`, and `npm run build` and report only observed results.
