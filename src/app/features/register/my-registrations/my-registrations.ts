import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe, SlicePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { EventService } from '../../../core/services/event';
import { RegistrationService } from '../../../core/services/registration';
import { ClubEvent } from '../../../models/event';
import { Registration } from '../../../models/registration';

@Component({
  selector: 'app-my-registrations',
  imports: [RouterLink, DatePipe, SlicePipe],
  templateUrl: './my-registrations.html',
})
export class MyRegistrations implements OnInit {
  // Same shared instance as the Navbar: cancelling here updates the badge too
  protected registrations = inject(RegistrationService);
  private eventService = inject(EventService);
  protected events = signal<ClubEvent[]>([]);

  ngOnInit(): void {
    this.eventService.getAll().subscribe((list) => this.events.set(list));
  }

  eventOf(r: Registration): ClubEvent | undefined {
    return this.events().find((e) => e.id === r.eventId);
  }

  cancel(r: Registration): void {
    const event = this.eventOf(r);
    if (!event || !confirm(`Annuler ton inscription à « ${event.title} » ?`)) return;
    this.registrations.cancel(r, event).subscribe((updated) =>
      this.events.update((list) => list.map((e) => (e.id === updated.id ? updated : e))),
    );
  }
}
