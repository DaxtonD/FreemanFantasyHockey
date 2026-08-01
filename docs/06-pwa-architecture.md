# PWA Architecture

PWA support is mandatory, not an enhancement. A fantasy manager needs alerts (injury, lineup lock,
waiver deadline) to arrive like a native app's, even though the platform ships as a web app first.

## Installability

- `apps/web` is generated with `@angular/pwa`, producing a versioned `manifest.webmanifest`
  (name, icons at all required sizes, `display: standalone`, theme/background color matching the
  Material theme) and registering Angular's service worker (`ngsw-worker.js`) in production
  builds only (`ng build --configuration production`).
- Install prompting follows the standard `beforeinstallprompt` pattern, surfaced from `core/` as a
  dismissible, non-intrusive banner — never a blocking modal.

## Service worker strategy

Angular's `@angular/service-worker` (`ngsw-config.json`) rather than a hand-rolled worker, so
asset versioning/update detection is managed for us:

- **App shell**: `prefetch` install mode — the shell must load offline immediately after first
  visit.
- **API data** (`/api/v1/**` GET responses used for read-mostly views: standings, rosters,
  historical stats): `freshness` strategy with a short timeout-to-cache fallback — always try the
  network first (this is a live-data product), fall back to last-known-good when offline.
- **Static player/team assets** (logos, headshots): `lazy` + long-lived cache, since these rarely
  change and are numerous.
- Live/real-time surfaces (draft room, in-progress matchup tracking) are **not** cached — they
  require a live WebSocket connection and explicitly show an "offline / reconnecting" state rather
  than silently serving stale data that could cause a bad live-draft decision.

## Offline resilience

Offline support is deliberately scoped to "resilience," not "full offline operation" — draft
picks, waiver claims, and trades are inherently server-authoritative actions against Yahoo and
league state, and cannot be safely queued and replayed blind. What _is_ supported offline:

- Viewing last-synced roster, standings, and player data.
- Reading previously-delivered notifications and AI explanations.
- Read-only draft prep (rankings, notes) cached from the most recent sync.

Any write action attempted while offline shows an explicit "you're offline, this requires a
connection" state rather than silently queuing — correctness of a waiver claim or trade beats the
appearance of offline capability.

## Push notifications

End-to-end flow:

```mermaid
sequenceDiagram
    participant SW as Service Worker (browser)
    participant API as apps/api (notifications module)
    participant Worker as workers/notifications
    participant Queue as Redis (BullMQ)

    SW->>API: Subscribe (PushSubscription: endpoint + keys)
    API->>API: Persist PushSubscription (Postgres)
    Note over Worker,Queue: Domain event occurs (injury, line change, waiver window, draft reminder...)
    Worker->>Queue: enqueue notification job
    Queue->>Worker: process job
    Worker->>API: fetch subscriber(s) + preferences
    Worker-->>SW: Web Push (VAPID-signed) via push service
    SW->>SW: 'push' event -> showNotification()
    SW->>API: user click -> deep link into app, mark read
```

- Subscription uses the standard Web Push API + VAPID keys (generated per deployment, stored as
  server config — see [10-self-hosting-deployment.md](10-self-hosting-deployment.md)).
- `workers/notifications` owns delivery so a burst of alerts (e.g. 8 injury updates during
  warmups) never blocks the API request/response cycle.
- Every notification type in the product spec — injury alerts, line combination changes,
  promotions/demotions, waiver recommendations, starting goalie confirmations, draft reminders,
  matchup alerts, AI-generated insights — maps to a `NotificationRecord.type` enum value and a
  `NotificationPreference` row, so users can tune channel/threshold per type rather than all-or-
  nothing.
- Background notification handling (notification received while the app is closed) is handled
  entirely by the service worker's `push` and `notificationclick` listeners registered in
  `apps/web/src/app/core/push/` — no dependency on the Angular app being open.

## Why Angular's built-in service worker instead of Workbox/hand-rolled

Angular's service worker is versioned against the exact build output it ships with, which removes
an entire class of stale-cache bugs common to hand-rolled workers. Push notification handling is
layered on top via a small custom worker extension (`push-sw.js`, imported into the Angular SW via
`importScripts`) since Angular's SW does not itself handle the Push API — this keeps update-safety
from Angular while keeping full control over notification payload/actions.
