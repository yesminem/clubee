import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Club } from '../../models/club';
import { API_URL } from '../api';

@Injectable({ providedIn: 'root' })
export class ClubService {
  private http = inject(HttpClient);

  getAll(): Observable<Club[]> {
    return this.http.get<Club[]>(`${API_URL}/clubs`);
  }
}
