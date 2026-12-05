import { Pipe, PipeTransform } from '@angular/core';
import { ClubEvent } from '../../models/event';

// Custom pure pipe: {{ event | seatsLeft }} -> "Complet" or "5 places restantes"
@Pipe({ name: 'seatsLeft' })
export class SeatsLeftPipe implements PipeTransform {
  transform(event: Pick<ClubEvent, 'capacity' | 'registered'>): string {
    const remaining = event.capacity - event.registered;
    if (remaining <= 0) return 'Complet';
    return remaining === 1 ? '1 place restante' : `${remaining} places restantes`;
  }
}
