import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, map, tap } from 'rxjs';
import { API_URL } from '../api';

interface User {
  id: string;
  email: string;
  password: string;
  role: string;
}

const STORAGE_KEY = 'clubee-admin';

// DEMO ONLY: fake authentication. Passwords in db.json and a check in the browser
// are NOT secure; a real app must authenticate on a server.
@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);

  readonly isLoggedIn = signal(this.readStorage());

  login(email: string, password: string): Observable<boolean> {
    return this.http.get<User[]>(`${API_URL}/users`, { params: { email } }).pipe(
      map((users) => users.some((u) => u.password === password && u.role === 'admin')),
      tap((ok) => {
        this.isLoggedIn.set(ok);
        this.writeStorage(ok);
      }),
    );
  }

  logout(): void {
    this.isLoggedIn.set(false);
    this.writeStorage(false);
  }

  // localStorage can throw (private mode, blocked storage), hence the try/catch
  private readStorage(): boolean {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  }

  private writeStorage(value: boolean): void {
    try {
      if (value) localStorage.setItem(STORAGE_KEY, 'true');
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore: the session simply won't survive a refresh */
    }
  }
}
