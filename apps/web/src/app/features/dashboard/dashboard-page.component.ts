import { Component } from '@angular/core';
import { FeaturePlaceholderComponent } from '../../shared/feature-placeholder/feature-placeholder.component';

@Component({
  selector: 'app-dashboard-page',
  imports: [FeaturePlaceholderComponent],
  template: `
    <app-feature-placeholder
      title="Dashboard"
      description="Your at-a-glance view of every league: what needs a decision right now."
      roadmapPhase="Populated starting Phase 1 (Yahoo league import)"
    />
  `,
})
export class DashboardPageComponent {}
