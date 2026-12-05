import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ClubService } from '../../../core/services/club';
import { EventService } from '../../../core/services/event';
import { RegistrationService } from '../../../core/services/registration';
import { Club } from '../../../models/club';
import { ClubEvent } from '../../../models/event';
import { EventCard } from '../../../shared/components/event-card/event-card';
import { EventFilter } from '../event-filter/event-filter';

// PARENT component: nests <app-event-filter> and many <app-event-card>
@Component({
  selector: 'app-events-list',
  imports: [EventFilter, EventCard],
  templateUrl: './events-list.html',
})
export class EventsList implements OnInit {
  private eventService = inject(EventService);
  private clubService = inject(ClubService);
  private router = inject(Router);
  protected registrations = inject(RegistrationService);

  protected events = signal<ClubEvent[]>([]);
  protected clubs = signal<Club[]>([]);
  protected loading = signal(true);
  protected error = signal(false);

  // Filter state, updated by the child EventFilter's outputs
  protected search = signal('');
  protected category = signal('');

  // computed(): re-runs only when events, search or category change
  protected filtered = computed(() => {
    const term = this.search().trim().toLowerCase();
    return this.events()
      .filter((e) => !this.category() || e.category === this.category())
      .filter(
        (e) =>
          !term ||
          [e.title, e.location, this.clubName(e.clubId)].some((t) => t.toLowerCase().includes(term)),
      )
      .sort((a, b) => a.date.localeCompare(b.date));
  });

  ngOnInit(): void {
    // forkJoin: waits for both HTTP calls, then gives both results at once
    forkJoin({ events: this.eventService.getAll(), clubs: this.clubService.getAll() }).subscribe({
      next: ({ events, clubs }) => {
        this.events.set(events);
        this.clubs.set(clubs);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }

  clubName(clubId: string): string {
    return this.clubs().find((c) => c.id === clubId)?.name ?? '';
  }

  // Called when a child EventCard emits (register): go to the sign-up form
  onRegister(eventId: string): void {
    this.router.navigate(['/register', eventId]);
  }

  resetFilters(): void {
    this.search.set('');
    this.category.set('');
  }
}
