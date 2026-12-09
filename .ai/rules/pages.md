---
paths:
  - 'resources/js/pages/**'
  - 'resources/js/config/navigation.ts'
  - 'app/Http/Controllers/**'
---

# Pages

## Instant visit or prefetch: decided by the page's kind
Before building a page or linking to one, decide its kind (docs/adr/0019):
- Panel page (dashboard, list, report): every page-specific prop is `Inertia::defer`red in the controller. Each section takes its data as optional and draws its own loading state: titles, icons, table search and column headers render at once, only figures/rows/plot areas pulse (`DataTable loading` + `loadingCell`, `ChartRingSkeleton`, `ChartBodySkeleton`, `ListSkeleton`, `KpiRow`). A placeholder takes the loaded content's size and shape (a table's full page of rows at the real row height, a ring for a donut, the list's own tile), so nothing moves when the data lands. Never blank a whole card with a `<Deferred>` fallback. Nothing may read an eager prop on first render. Link it with `instant="<page>"`.
- Record or filled form (detail, edit, settings): props eager. Link it with `instant={false}`: a form must not draw empty and then fill.
- Empty form (create page): `instant="<page>"`.
Nav items set `instant` in `resources/js/config/navigation.ts`; `navigation.test.tsx` renders each instant page with shared props only and fails if it throws.

## Every link is an AppLink
Link between pages with `AppLink` from `@/components/app-link`, never Inertia's `Link`: the lint gate rejects `import { Link } from '@inertiajs/react'` everywhere but `app-link.tsx`. `AppLink` prefetches by default (on hover, or on mount on a screen with no hover) and makes the instant decision unavoidable: a GET link that has no `instant` does not type-check. Pass `instant="<page component>"` (e.g. `instant="projects/index"`) when the target is a panel page or an empty form, and `instant={false}` when it is a record, a filled form, or a URL that only redirects. Choose it by the target page's kind above, never by the page the link sits on. TypeScript's error for a missing `instant` names `method` instead, because a string `href` also matches the action variant: add `instant` anyway. A link that sends something (`method="post"`, or a Wayfinder route such as `logout()`) is an action: it takes no `instant` and never prefetches. The components that render links for you (`PagePrimaryAction`, `PageHeader`'s `backHref` with `backInstant`, `TextLink`, breadcrumbs, nav items) take the same decision, so pass it through rather than defaulting it.

## Where the default prefetch is wrong
- **A link repeated on every row of a list** takes `prefetch="hover"`. On a phone the default prefetches on mount, so a 50-row page would request all 50 pages at once, and again each time the 30-second cache expires.
- **A link to a page behind `password.confirm`** (Seguridad) takes `prefetch={false}`. The prefetch goes through the middleware, which records the page as the session's intended URL, so a later password confirmation lands there unasked.
