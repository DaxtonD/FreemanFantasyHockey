import { Routes } from '@angular/router';

/**
 * Every feature is lazy-loaded from day one so the route/lazy-loading boundary already exists
 * when real feature UIs land per docs/11-roadmap-mvp.md — see docs/05-frontend-architecture.md.
 */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./features/dashboard/dashboard-page.component').then((m) => m.DashboardPageComponent),
    title: 'Dashboard — Freeman Fantasy Hockey',
  },
  {
    path: 'leagues',
    loadComponent: () =>
      import('./features/leagues/leagues-page.component').then((m) => m.LeaguesPageComponent),
    title: 'Leagues — Freeman Fantasy Hockey',
  },
  {
    path: 'draft',
    loadComponent: () =>
      import('./features/draft/draft-page.component').then((m) => m.DraftPageComponent),
    title: 'Draft Assistant — Freeman Fantasy Hockey',
  },
  {
    path: 'roster',
    loadComponent: () =>
      import('./features/roster/roster-page.component').then((m) => m.RosterPageComponent),
    title: 'Roster — Freeman Fantasy Hockey',
  },
  {
    path: 'waiver-wire',
    loadComponent: () =>
      import('./features/waiver-wire/waiver-wire-page.component').then(
        (m) => m.WaiverWirePageComponent,
      ),
    title: 'Waiver Wire — Freeman Fantasy Hockey',
  },
  {
    path: 'matchups',
    loadComponent: () =>
      import('./features/matchups/matchups-page.component').then((m) => m.MatchupsPageComponent),
    title: 'Matchups — Freeman Fantasy Hockey',
  },
  {
    path: 'trades',
    loadComponent: () =>
      import('./features/trades/trades-page.component').then((m) => m.TradesPageComponent),
    title: 'Trades — Freeman Fantasy Hockey',
  },
  {
    path: 'keepers',
    loadComponent: () =>
      import('./features/keepers/keepers-page.component').then((m) => m.KeepersPageComponent),
    title: 'Keepers — Freeman Fantasy Hockey',
  },
  {
    path: 'notifications',
    loadComponent: () =>
      import('./features/notifications/notifications-page.component').then(
        (m) => m.NotificationsPageComponent,
      ),
    title: 'Notifications — Freeman Fantasy Hockey',
  },
  {
    path: 'settings',
    loadComponent: () =>
      import('./features/settings/settings-page.component').then((m) => m.SettingsPageComponent),
    title: 'Settings — Freeman Fantasy Hockey',
  },
  {
    path: '**',
    loadComponent: () =>
      import('./features/not-found/not-found-page.component').then((m) => m.NotFoundPageComponent),
    title: 'Not found — Freeman Fantasy Hockey',
  },
];
