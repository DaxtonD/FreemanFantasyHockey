import { Component } from '@angular/core';
import { FeaturePlaceholderComponent } from '../../shared/feature-placeholder/feature-placeholder.component';

@Component({
  selector: 'app-waiver-wire-page',
  imports: [FeaturePlaceholderComponent],
  template: `
    <app-feature-placeholder
      title="Waiver Wire"
      description="Personalized waiver and streaming recommendations based on your open roster spots and category needs."
      roadmapPhase="Phase 5 — Matchup Intelligence & Recommendation Engine"
    />
  `,
})
export class WaiverWirePageComponent {}
