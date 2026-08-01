import { Component } from '@angular/core';
import { FeaturePlaceholderComponent } from '../../shared/feature-placeholder/feature-placeholder.component';

@Component({
  selector: 'app-matchups-page',
  imports: [FeaturePlaceholderComponent],
  template: `
    <app-feature-placeholder
      title="Matchups"
      description="Category-by-category win probability against your current opponent, with schedule and opponent-weakness analysis."
      roadmapPhase="Phase 5 — Matchup Intelligence & Recommendation Engine"
    />
  `,
})
export class MatchupsPageComponent {}
