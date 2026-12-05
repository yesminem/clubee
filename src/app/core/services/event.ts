import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ClubEvent } from '../../models/event';
import { API_URL } from '../api';

// HTTP service: CRUD on /events. providedIn 'root' = one instance for the whole app
@Injectable({ providedIn: 'root' })
export class EventService {
  private http = inject(HttpClient);
  private url = `${API_URL}/events`;

  getAll(): Observable<ClubEvent[]> {
    return this.http.get<ClubEvent[]>(this.url);
  }

  getById(id: string): Observable<ClubEvent> {
    return this.http.get<ClubEvent>(`${this.url}/${id}`);
  }

  create(event: Omit<ClubEvent, 'id'>): Observable<ClubEvent> {
    return this.http.post<ClubEvent>(this.url, event);
  }

  update(event: ClubEvent): Observable<ClubEvent> {
    return this.http.put<ClubEvent>(`${this.url}/${event.id}`, event);
  }

  // PATCH only changes the fields we send (used to update the "registered" counter)
  patch(id: string, changes: Partial<ClubEvent>): Observable<ClubEvent> {
    return this.http.patch<ClubEvent>(`${this.url}/${id}`, changes);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
