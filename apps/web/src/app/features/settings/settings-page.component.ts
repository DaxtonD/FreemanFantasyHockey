import { Component } from '@angular/core';
import { FeaturePlaceholderComponent } from '../../shared/feature-placeholder/feature-placeholder.component';

@Component({
  selector: 'app-settings-page',
  imports: [FeaturePlaceholderComponent],
  template: `
    <app-feature-placeholder
      title="Settings"
      description="Account, connected Yahoo account, notification preferences, and AI provider/verbosity settings."
      roadmapPhase="Phase 1 — Identity & User Management"
    />
  `,
})
export class SettingsPageComponent {}
