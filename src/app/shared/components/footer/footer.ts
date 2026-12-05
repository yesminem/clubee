import { Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  template: `
    <footer class="border-t border-bee/10 bg-white/60">
      <div class="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm text-bee-soft sm:flex-row sm:px-6">
        <p>🐝 Clubee · Les événements des clubs de l'ISIMS</p>
        <p>Projet Framework Web Front-End · {{ year }}</p>
      </div>
    </footer>
  `,
})
export class Footer {
  protected year = new Date().getFullYear();
}
