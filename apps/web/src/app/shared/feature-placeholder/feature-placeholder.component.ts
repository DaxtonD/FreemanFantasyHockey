import { Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

/**
 * At this phase, features/ contains only route shells and placeholder pages — see
 * docs/05-frontend-architecture.md. Each feature route renders this with its own copy so the
 * route structure (and lazy-loading boundary) already exists for when real UI lands per
 * docs/11-roadmap-mvp.md.
 */
@Component({
  selector: 'app-feature-placeholder',
  imports: [MatCardModule],
  templateUrl: './feature-placeholder.component.html',
  styleUrl: './feature-placeholder.component.scss',
})
export class FeaturePlaceholderComponent {
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  readonly roadmapPhase = input<string>();
}
