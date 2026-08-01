import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink, MatButtonModule],
  template: `
    <div class="not-found">
      <h1>Page not found</h1>
      <a mat-button routerLink="/dashboard">Back to dashboard</a>
    </div>
  `,
  styles: `
    .not-found {
      text-align: center;
      margin-top: 3rem;
    }
  `,
})
export class NotFoundPageComponent {}
