# Frontend Architecture (`apps/web`)

Angular (standalone components, no `NgModule`s), TypeScript strict, Angular Material, RxJS for
streams that are genuinely asynchronous/event-based, Angular **signals** for local and derived UI
state. PWA from day one — see [06-pwa-architecture.md](06-pwa-architecture.md).

## Structure

```
apps/web/src/app/
├── core/                  singleton services: auth, http interceptors, websocket client,
│                          error handling, app-wide config. Provided once at root.
├── shared/                dumb/presentational components, pipes, directives used by 2+ features.
│                          Never imports from `features/`.
└── features/              one folder per user-facing capability, lazy-loaded via routes:
    ├── dashboard/
    ├── leagues/
    ├── draft/
    ├── roster/
    ├── waiver-wire/
    ├── matchups/
    ├── trades/
    ├── keepers/
    ├── notifications/
    └── settings/
```

Each `features/<name>/` follows: `pages/` (routed, container components), `components/`
(presentational, feature-local), `data-access/` (Angular services calling `apps/api`, typed
entirely through `@freeman/contracts`), `state/` (signal-based stores where a feature needs shared
local state beyond a single component tree).

At this phase, `features/` contains only route shells and placeholder pages — see
[11-roadmap-mvp.md](11-roadmap-mvp.md) for when each feature's real UI is built. The point of this
structure now is that feature work never has to fight the app shell later.

## State management

- **Signals** for component and feature-local state (`signal`, `computed`, `effect`) — this is
  Angular's own idiomatic model going forward and avoids pulling in a store library before one is
  actually justified.
- **RxJS** stays where it fits naturally: HTTP calls, WebSocket streams, route params, debounced
  search/filter inputs. `toSignal()`/`toObservable()` bridge the two at component boundaries so a
  feature never has to pick one paradigm and fight the other.
- No global store (NgRx, Akita, etc.) is introduced at this phase. If cross-feature shared state
  grows complex enough to need one, it will be added as an isolated `core/state` concern, not
  spread ad hoc through features — revisit only when a concrete feature needs it.

## Data access pattern

Every feature's `data-access/*.service.ts` is a thin wrapper over `HttpClient` (and, where
relevant, the WebSocket client in `core/`) whose method signatures use `@freeman/contracts` types
for both request and response. No feature ever constructs a raw fetch/HTTP call outside this
layer, and no component talks to `HttpClient` directly — this is what lets an offline/cache layer
(see PWA doc) be added centrally later without touching feature code.

## Styling / component framework

Angular Material, themed via a single design-token file (`apps/web/src/styles/theme.scss`) so the
platform can carry one visual identity across desktop, mobile web, and installed-PWA contexts.
Layout uses CSS Grid/Flexbox with Angular CDK's `BreakpointObserver` for responsive behavior, not
separate desktop/mobile component trees.

## Responsiveness & mobile

Single responsive codebase (no separate mobile app at this phase — see
[12-roadmap-long-term.md](12-roadmap-long-term.md) for native-wrapper consideration). Layout
breakpoints are defined once in `core/layout` and consumed via a `BreakpointObserver`-backed
signal so any component can react to viewport size without duplicating media-query logic.

## Why this shape

The frontend's job is to _render_ decisions the backend already computed and explained — it
should never re-derive a valuation or a probability client-side. Keeping `data-access/` thin and
`@freeman/contracts`-typed guarantees that discipline: if a number isn't in the DTO, the UI cannot
invent it.
