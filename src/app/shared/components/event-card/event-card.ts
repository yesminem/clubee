import { Component, computed, input, output } from '@angular/core';
import { DatePipe, UpperCasePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ClubEvent } from '../../../models/event';
import { SeatsLeftPipe } from '../../pipes/seats-left-pipe';
import { Highlight } from '../../directives/highlight';

@Component({
  selector: 'app-event-card',
  imports: [RouterLink, DatePipe, UpperCasePipe, SeatsLeftPipe, Highlight],
  templateUrl: './event-card.html',
})
export class EventCard {
  // input(): receives the event from the parent EventsList via [event]="..."
  event = input.required<ClubEvent>();
  clubName = input<string>('');
  registered = input<boolean>(false);
  // output(): tells the parent that the user wants to sign up, via (register)="..."
  register = output<string>();

  protected remaining = computed(() => this.event().capacity - this.event().registered);
  protected isFull = computed(() => this.remaining() <= 0);
  protected almostFull = computed(() => !this.isFull() && this.remaining() <= 3);
  protected fillPercent = computed(() =>
    Math.min(100, Math.round((this.event().registered / this.event().capacity) * 100)),
  );
}
