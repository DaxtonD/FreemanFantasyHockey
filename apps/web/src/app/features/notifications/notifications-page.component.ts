import { Component } from '@angular/core';
import { FeaturePlaceholderComponent } from '../../shared/feature-placeholder/feature-placeholder.component';

@Component({
  selector: 'app-notifications-page',
  imports: [FeaturePlaceholderComponent],
  template: `
    <app-feature-placeholder
      title="Notifications"
      description="Injury alerts, line changes, goalie confirmations, waiver recommendations, and AI insights — history and preferences."
      roadmapPhase="Phase 6 — AI Explanations & Notifications"
    />
  `,
})
export class NotificationsPageComponent {}
