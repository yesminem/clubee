import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { DatePipe, TitleCasePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ClubService } from '../../../core/services/club';
import { EventService } from '../../../core/services/event';
import { RegistrationService } from '../../../core/services/registration';
import { Club } from '../../../models/club';
import { ClubEvent } from '../../../models/event';
import { SeatsLeftPipe } from '../../../shared/pipes/seats-left-pipe';

@Component({
  selector: 'app-event-detail',
  imports: [RouterLink, DatePipe, TitleCasePipe, SeatsLeftPipe],
  templateUrl: './event-detail.html',
})
export class EventDetail implements OnInit {
  // Route parameter /events/:id received as an input (withComponentInputBinding)
  id = input.required<string>();

  private eventService = inject(EventService);
  private clubService = inject(ClubService);
  protected registrations = inject(RegistrationService);

  protected event = signal<ClubEvent | null>(null);
  protected club = signal<Club | undefined>(undefined);
  protected loading = signal(true);
  protected notFound = signal(false);

  protected isFull = computed(() => {
    const e = this.event();
    return !!e && e.registered >= e.capacity;
  });

  ngOnInit(): void {
    forkJoin({ event: this.eventService.getById(this.id()), clubs: this.clubService.getAll() }).subscribe({
      next: ({ event, clubs }) => {
        this.event.set(event);
        this.club.set(clubs.find((c) => c.id === event.clubId));
        this.loading.set(false);
      },
      error: () => {
        this.notFound.set(true);
        this.loading.set(false);
      },
    });
  }
}
