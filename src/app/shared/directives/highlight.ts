import { Directive, input } from '@angular/core';

// Custom attribute directive: <div [appHighlight]="almostFull"> adds a honey ring
// and honey background to its host element when the value is true
@Directive({
  selector: '[appHighlight]',
  host: {
    '[class.ring-2]': 'appHighlight()',
    '[class.ring-honey]': 'appHighlight()',
    '[class.bg-honey-light]': 'appHighlight()',
    '[attr.title]': 'appHighlight() ? "Bientôt complet" : null',
  },
})
export class Highlight {
  appHighlight = input<boolean>(false);
}
