import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { map } from 'rxjs';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { PwaInstallService } from '../../pwa/pwa-install.service';

interface NavLink {
  readonly path: string;
  readonly label: string;
  readonly icon: string;
}

const NAV_LINKS: readonly NavLink[] = [
  { path: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { path: '/leagues', label: 'Leagues', icon: 'groups' },
  { path: '/draft', label: 'Draft', icon: 'assignment' },
  { path: '/roster', label: 'Roster', icon: 'sports_hockey' },
  { path: '/waiver-wire', label: 'Waiver Wire', icon: 'swap_horiz' },
  { path: '/matchups', label: 'Matchups', icon: 'scoreboard' },
  { path: '/trades', label: 'Trades', icon: 'compare_arrows' },
  { path: '/keepers', label: 'Keepers', icon: 'lock' },
  { path: '/notifications', label: 'Notifications', icon: 'notifications' },
  { path: '/settings', label: 'Settings', icon: 'settings' },
];

/**
 * App-wide responsive layout: a Material sidenav that overlays on handset-width viewports and
 * sits alongside content on larger ones — see docs/05-frontend-architecture.md
 * ("Responsiveness & mobile"). Feature routes render inside via <router-outlet>.
 */
@Component({
  selector: 'app-shell',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
  ],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.scss',
})
export class ShellComponent {
  private readonly breakpointObserver = inject(BreakpointObserver);
  protected readonly pwaInstall = inject(PwaInstallService);

  protected readonly navLinks = NAV_LINKS;

  protected readonly isHandset = toSignal(
    this.breakpointObserver.observe(Breakpoints.Handset).pipe(map((result) => result.matches)),
    { initialValue: false },
  );
}
