import { Component, input, output } from '@angular/core';
import { CATEGORIES } from '../../../models/event';

@Component({
  selector: 'app-event-filter',
  templateUrl: './event-filter.html',
  styleUrl: './event-filter.css',
})
export class EventFilter {
  // input(): the active category, so the right button is highlighted
  activeCategory = input<string>('');
  search = input<string>('');
  // output(): the child sends the user's choices up to the parent EventsList
  searchChange = output<string>();
  categoryChange = output<string>();

  protected categories = CATEGORIES;
}
