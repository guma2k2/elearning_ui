# E-Learning UI

Web interface for an online learning platform: students find, buy and take courses; instructors and administrators manage content at `/admin`.

**Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/ui, TanStack Query v5, Zustand v5, React Hook Form + Zod v4.

## Running the project

Requires Node.js 22 or later and a running backend. Copy the variables of [.env.example](.env.example) into `.env`.

Students, instructors and admins each sign in on their own address: `http://localhost:3000`, `http://instructor.localhost:3000` and `http://admin.localhost:3000`. `UI_URL`, `UI_INSTRUCTOR_URL` and `UI_ADMIN_URL` must have the same values as in the API. Without them, no page opens.

```bash
npm install
npm run dev
```

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start the development server |
| `npm run typecheck` | Check TypeScript types |
| `npm run lint` | Run ESLint |
| `npm run build` | Build for production |

Coding rules are in [AGENTS.md](AGENTS.md) and [frontend-architecture.md](.agents/rules/frontend-architecture.md).

### Docker

The image runs the website with the Next.js Node server, as a non-root user on port 3000.

```bash
docker build -t elearning-ui .
docker run -p 3000:3000 \
  -e BACKEND_URL=http://host.docker.internal:8080/api/v1 \
  -e UI_URL=http://localhost:3000 \
  -e UI_INSTRUCTOR_URL=http://instructor.localhost:3000 \
  -e UI_ADMIN_URL=http://admin.localhost:3000 \
  elearning-ui
```

These four variables are not part of the image, so give them each time a container starts. The three `UI_` addresses must have the same values as in the API. Without them, no page opens. Inside a container, `localhost` is the container itself. With Docker Desktop, `host.docker.internal` reaches a backend on the same computer.

Every merge into `development` checks the code and pushes the image to Docker Hub as `<DOCKER_USERNAME>/elearning-fe`, for Intel/AMD and ARM. `latest` is the newest version, and `sha-<first 7 characters of the commit>` always means the same one. Pull requests into `development` are checked and built, but not pushed. The workflow, [ci.yml](.github/workflows/ci.yml), needs the repository secrets `DOCKER_USERNAME` and `DOCKER_ACCESS_TOKEN`.

---

# Redesign workflow with Claude Design

The redesign starts with the design system and moves out to the screens, rather than fixing pages one by one. Use Claude Design to choose a direction and review the UI; use Claude Code to bring the design into the repo. **The code is the source of truth for the design system:** tokens live in `globals.css` and components live in `src/components/`. When the two sides differ, change the code and sync again.

```mermaid
flowchart TD
    A["1. Sync the current UI to Claude Design"]
    A --> B["2. Choose a visual direction on 3 sample screens"]
    B --> C["3. Build the design system in code"]
    C --> D["4. Sync the design system again"]
    D --> E["5. Design one group of screens"]
    E --> F["6. Hand off and code"]
    F --> G["7. Check and merge"]
    G -->|"Next group"| E
    G -->|"Token or component changed"| D
```

| Step | Where | Output | Done when |
| :--- | :--- | :--- | :--- |
| 1. Sync the current UI | Claude Code | "Old" design system | Button, Card and Field look the same as in the app |
| 2. Choose a direction | Claude Design | 2–3 directions for 3 screens | One direction is chosen |
| 3. Build the design system | Claude Code | New tokens, primitives and patterns | The app runs on the new tokens and all checks pass |
| 4. Sync again | Claude Code | "New" design system | A test screen uses the new components correctly |
| 5. Design the screens | Claude Design | Designs covering all states and breakpoints | The design is approved |
| 6. Hand off and code | Claude Code | One PR per group | It matches the design with no logic changes |
| 7. Check | Repo, browser | An approved PR | The step 7 checklist passes |

## Before you start

- Claude Code 2.1.329 or later, for `/design-sync`.
- A Claude plan that supports design systems (Pro, Max, Ultra, Team or Enterprise; the feature is in beta). On Enterprise, an owner must turn it on first.
- Claude Design is now part of Claude. The standalone `claude.ai/design` site closed on December 14, 2026, so ignore older guides that use it.
- Claude Design has no version history yet. Save the link and screenshots of each approved design in the PR.

## Step 1: Sync the current UI

In Claude Code, from the repo folder:

```text
/design-sync
```

Name the sources: tokens in `src/app/globals.css`, components in `src/components/` (including `ui/`, `layout/`, `CourseCard.tsx` and `Form.tsx`). Leave out `src/features/`, because those views are tied to the API.

This sync tells Claude Design which components the app has. It also carries over the old style, so in step 2 say clearly that the look is allowed to change.

## Step 2: Choose a visual direction

Try it on three screens that represent three kinds of layout:

- **Home** (`/`): marketing and a course grid.
- **Learning page** (`/course/[slug]/learning`): focused, with a lot of interaction.
- **Course management** (`/admin/courses`): a dense data table.

Sample prompt:

```text
Use the E-Learning design system as the list of components, but you may
change color, type, corner radius, spacing and layout.

Propose 3 clearly different visual directions for 3 screens: home, the
learning page and course management (admin). The style I want:
<short description, reference products, colors or logo to keep>.

For each direction, give: the palette, font (must support Vietnamese),
type scale, corner radius, density and why it suits learners.
```

Settle on **one** direction before step 3. Don't design the remaining screens yet.

## Step 3: Build the design system in code

Work from the bottom up, one PR per layer:

```text
Tokens       src/app/globals.css        color, type, radius, shadow
  ↓
Primitives   src/components/ui/         Button, Input, Card, Dialog, Table, Tabs
  ↓
Patterns     src/components/            CourseCard, EmptyState, ErrorState, Form
  ↓
Layout       src/components/layout/     SiteHeader, SiteFooter
             src/features/admin/        AdminShell
  ↓
Screens      src/features/<domain>/     steps 5 and 6
```

### Tokens

Keep the existing shadcn token names (`primary`, `muted`, `border`...) and change only their values; components that use them update automatically. Add tokens for the colors that are currently hardcoded:

| Proposed token | Replaces | Used in |
| :--- | :--- | :--- |
| `inverse`, `inverse-raised`, `inverse-foreground`, `inverse-muted` | `slate-*` | Admin sidebar, course page header, learning page |
| `rating`, `rating-text` | `amber-*` | `StarRating`, rating chart |
| `success`, `success-subtle`, `success-subtle-foreground` | `emerald-*` | Payment, quizzes, completed lessons |

Declare each token in two places in `globals.css`:

```css
:root {
  --rating: oklch(0.828 0.189 84.429);
}

@theme inline {
  --color-rating: var(--rating);
}
```

Then use `text-rating` and `fill-rating`. To change the font, edit `src/app/layout.tsx` and keep the `vietnamese` subset.

### Components

- Keep the props of existing components, so you don't have to edit every place that uses them.
- Rename the files of new shadcn components to follow the repo convention (`Table.tsx`, not `table.tsx`).
- Create a component only when it's used in two or more places.
- Give each interactive component all its states: default, hover, focus, disabled, loading and error (where they apply).

## Step 4: Sync again

Run `/design-sync` again after the step 3 PRs are merged, and whenever a token or shared component changes. The synced design system page is read-only, so make every change in the code.

To check it, ask Claude Design to rebuild the sign-in page. If the result uses the wrong colors or invents a new button, add a usage note, such as "`destructive` is only for delete actions".

## Step 5: Design each group of screens

| Order | Group | Routes | Code |
| :--- | :--- | :--- | :--- |
| 1 | Course discovery | `/`, `/courses/search`, `/courses/[courseId]` | `features/catalog` |
| 2 | Account | `/login`, `/register`, `/forgotpassword`, `/password-confirm`, `/verify/...` | `features/auth` |
| 3 | Purchase | `/cart`, `/payment/checkout`, `/purchase-history`, `/vn-pay-callback` | `features/commerce` |
| 4 | Learning | `/my-learning`, `/profile`, `/course/[slug]/learning` | `features/student`, `features/learning` |
| 5 | Admin | `/admin/**` | `features/admin` |

For the admin group, design one "list + filters + dialog" template and apply it to the list pages. Only the dashboard and the course edit page need their own designs.

Sample prompt:

```text
Design the course detail page with the E-Learning design system.
Use existing components only; if one is missing, list it separately
instead of adding it.

Real data on the page: <list the fields the API returns>.
Actions: add to cart, buy now, view reviews.
States: loading, empty, error, signed out, already purchased.
Sizes: 375px and 1440px.
Name artboards like this: CourseDetail / <state> / <size>.
```

Approve the design before handing it off. If the design needs data the API doesn't provide, remove it or split it out as backend work.

## Step 6: Hand off and code

Create a branch for the group, such as `redesign/catalog`. In Claude Design, open the menu under the design's name and choose **Hand off to Claude Code**. Or paste the design link into Claude Code while it's open in the repo.

Sample prompt:

```text
Implement this design in src/features/catalog/components/CourseDetailView.tsx:
<design link>

- Follow AGENTS.md.
- Change only the presentation. Keep the API, query keys, schemas, routes and permissions as they are.
- Use existing tokens and components; don't hardcode colors.
- Update the skeleton in loading.tsx to match the new layout.
- List anything that differs from the design, and why.
```

Treat the HTML/CSS from Claude Design as a reference. Don't paste it straight into the repo.

## Step 7: Check and merge

```bash
npm run typecheck
npm run lint
npm run build
```

Checklist for each PR:

- [ ] Matches the design at 375px, 768px and 1440px, with before/after screenshots and the design link.
- [ ] Covers the loading, empty and error states.
- [ ] No hardcoded colors; no `slate-*`, `amber-*` or `emerald-*` left in the edited files.
- [ ] Works with the keyboard, focus is clearly visible, and text contrast meets WCAG AA (4.5:1).
- [ ] Vietnamese diacritics display correctly, and long text doesn't break the layout.
- [ ] The group's main flow still works with the real backend (for example: add to cart → pay → VNPay callback).
- [ ] No imports between sibling folders in `src/features/`.
- [ ] If a token or shared component changed: `/design-sync` has been run again.

## Claude Design documentation

- [Get started with Claude Design](https://support.claude.com/en/articles/14604416-get-started-with-claude-design)
- [Set up your design system](https://support.claude.com/en/articles/14604397-set-up-your-design-system-in-claude-design)
- [Create a design system with Claude](https://academy.claude.com/tutorials/create-a-design-system-with-claude)
- [Use Claude Design for prototypes and UX](https://academy.claude.com/tutorials/using-claude-design-for-prototypes-and-ux)
