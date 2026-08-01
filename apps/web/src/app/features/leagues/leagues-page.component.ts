import { Component } from '@angular/core';
import { FeaturePlaceholderComponent } from '../../shared/feature-placeholder/feature-placeholder.component';

@Component({
  selector: 'app-leagues-page',
  imports: [FeaturePlaceholderComponent],
  template: `
    <app-feature-placeholder
      title="Leagues"
      description="Connect your Yahoo account and browse your synced leagues, scoring settings, and standings."
      roadmapPhase="Phase 1 — Yahoo connection & read-only league import"
    />
  `,
})
export class LeaguesPageComponent {}
