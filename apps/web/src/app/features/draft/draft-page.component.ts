import { Component } from '@angular/core';
import { FeaturePlaceholderComponent } from '../../shared/feature-placeholder/feature-placeholder.component';

@Component({
  selector: 'app-draft-page',
  imports: [FeaturePlaceholderComponent],
  template: `
    <app-feature-placeholder
      title="Draft Assistant"
      description="Live draft tracking with pick-by-pick recommendations based on roster construction, category needs, and position scarcity."
      roadmapPhase="Phase 4 — Draft Assistant Engine"
    />
  `,
})
export class DraftPageComponent {}
