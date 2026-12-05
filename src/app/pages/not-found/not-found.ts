import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

// Shown by the wildcard route '**'
@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <div class="mx-auto max-w-md py-16 text-center">
      <p class="animate-bounce text-7xl">🐝</p>
      <h1 class="mt-4 text-6xl font-extrabold text-honey">404</h1>
      <p class="mt-2 text-xl font-bold">Oups, cette abeille s'est perdue !</p>
      <p class="mt-2 text-bee-soft">La page que tu cherches n'existe pas ou a été déplacée.</p>
      <a routerLink="/events" class="btn-primary mt-6">Retour à la ruche</a>
    </div>
  `,
})
export class NotFound {}
