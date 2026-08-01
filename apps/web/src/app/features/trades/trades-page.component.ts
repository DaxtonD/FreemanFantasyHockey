import { Component } from '@angular/core';
import { FeaturePlaceholderComponent } from '../../shared/feature-placeholder/feature-placeholder.component';

@Component({
  selector: 'app-trades-page',
  imports: [FeaturePlaceholderComponent],
  template: `
    <app-feature-placeholder
      title="Trades"
      description="Propose and evaluate trades with a value read for both sides of the deal."
      roadmapPhase="Phase 5 — Matchup Intelligence & Recommendation Engine"
    />
  `,
})
export class TradesPageComponent {}
