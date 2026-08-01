import { Component } from '@angular/core';
import { FeaturePlaceholderComponent } from '../../shared/feature-placeholder/feature-placeholder.component';

@Component({
  selector: 'app-keepers-page',
  imports: [FeaturePlaceholderComponent],
  template: `
    <app-feature-placeholder
      title="Keepers"
      description="Keep, trade, or release guidance for your keeper league, weighing cost against long-term value."
      roadmapPhase="Phase 4 — Keeper League Intelligence"
    />
  `,
})
export class KeepersPageComponent {}
