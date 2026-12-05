import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, switchMap, tap } from 'rxjs';
import { ClubEvent } from '../../models/event';
import { Registration } from '../../models/registration';
import { API_URL } from '../api';
import { EventService } from './event';

// SHARED STATE SERVICE: providedIn 'root' gives ONE instance, so the Navbar badge,
// the event cards and MyRegistrations all read the same signal.
@Injectable({ providedIn: 'root' })
export class RegistrationService {
  private http = inject(HttpClient);
  private eventService = inject(EventService);
  private url = `${API_URL}/registrations`;

  // signal(): the state; private writable, public read-only
  private readonly _registrations = signal<Registration[]>([]);
  readonly registrations = this._registrations.asReadonly();
  // computed(): recalculated automatically when the signal changes
  readonly count = computed(() => this._registrations().length);
  readonly loaded = signal(false);

  constructor() {
    // Demo app with no student accounts: every registration stored in db.json counts as "mine"
    this.http.get<Registration[]>(this.url).subscribe({
      next: (list) => {
        this._registrations.set(list);
        this.loaded.set(true);
      },
      error: () => this.loaded.set(true),
    });
  }

  isRegistered(eventId: string): boolean {
    return this._registrations().some((r) => r.eventId === eventId);
  }

  // POST the registration, then PATCH the event counter, then update the signal
  register(data: Omit<Registration, 'id' | 'createdAt'>, event: ClubEvent): Observable<ClubEvent> {
    const registration: Registration = { ...data, createdAt: new Date().toISOString() };
    let saved: Registration;
    return this.http.post<Registration>(this.url, registration).pipe(
      tap((r) => (saved = r)),
      switchMap(() => this.eventService.patch(event.id, { registered: event.registered + 1 })),
      tap(() => this._registrations.update((list) => [...list, saved])),
    );
  }

  // DELETE the registration, then give the seat back
  cancel(registration: Registration, event: ClubEvent): Observable<ClubEvent> {
    return this.http.delete<void>(`${this.url}/${registration.id}`).pipe(
      switchMap(() =>
        this.eventService.patch(event.id, { registered: Math.max(0, event.registered - 1) }),
      ),
      tap(() => this._registrations.update((list) => list.filter((r) => r.id !== registration.id))),
    );
  }
}
