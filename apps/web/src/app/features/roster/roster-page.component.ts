import { Component } from '@angular/core';
import { FeaturePlaceholderComponent } from '../../shared/feature-placeholder/feature-placeholder.component';

@Component({
  selector: 'app-roster-page',
  imports: [FeaturePlaceholderComponent],
  template: `
    <app-feature-placeholder
      title="Roster & Lineup"
      description="Your current roster with start/sit guidance for the next lineup lock."
      roadmapPhase="Phase 5 — Matchup Intelligence & Recommendation Engine"
    />
  `,
})
export class RosterPageComponent {}
