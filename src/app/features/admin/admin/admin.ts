import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe, NgClass } from '@angular/common';
import { forkJoin } from 'rxjs';
import { ClubService } from '../../../core/services/club';
import { EventService } from '../../../core/services/event';
import { Club } from '../../../models/club';
import { ClubEvent } from '../../../models/event';
import { EventForm } from '../event-form/event-form';

// Lazy-loaded + guarded page. PARENT of <app-event-form>
@Component({
  selector: 'app-admin',
  imports: [EventForm, DatePipe, NgClass],
  templateUrl: './admin.html',
})
export class Admin implements OnInit {
  private eventService = inject(EventService);
  private clubService = inject(ClubService);

  protected events = signal<ClubEvent[]>([]);
  protected clubs = signal<Club[]>([]);
  protected loading = signal(true);
  protected message = signal('');
  // undefined = form hidden, null = new event, object = event being edited
  protected editing = signal<ClubEvent | null | undefined>(undefined);

  ngOnInit(): void {
    forkJoin({ events: this.eventService.getAll(), clubs: this.clubService.getAll() }).subscribe(
      ({ events, clubs }) => {
        this.events.set(events.sort((a, b) => a.date.localeCompare(b.date)));
        this.clubs.set(clubs);
        this.loading.set(false);
      },
    );
  }

  clubName(id: string): string {
    return this.clubs().find((c) => c.id === id)?.name ?? '—';
  }

  // Receives the child's (saved) output: create or update through the HTTP service
  onSaved(event: ClubEvent): void {
    if (event.id) {
      this.eventService.update(event).subscribe((updated) => {
        this.events.update((list) => list.map((e) => (e.id === updated.id ? updated : e)));
        this.done('Événement modifié ✓');
      });
    } else {
      const { id, ...data } = event;
      this.eventService.create(data).subscribe((created) => {
        this.events.update((list) => [...list, created]);
        this.done('Événement créé ✓');
      });
    }
  }

  remove(event: ClubEvent): void {
    if (!confirm(`Supprimer « ${event.title} » ?`)) return;
    this.eventService.delete(event.id).subscribe(() => {
      this.events.update((list) => list.filter((e) => e.id !== event.id));
      this.done('Événement supprimé ✓');
    });
  }

  private done(text: string): void {
    this.editing.set(undefined);
    this.message.set(text);
    setTimeout(() => this.message.set(''), 3000);
  }
}
