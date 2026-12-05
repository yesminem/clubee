import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';
import { EventsList } from './features/events/events-list/events-list';
import { EventDetail } from './features/events/event-detail/event-detail';
import { RegisterForm } from './features/register/register-form/register-form';
import { MyRegistrations } from './features/register/my-registrations/my-registrations';
import { Login } from './features/auth/login/login';
import { NotFound } from './pages/not-found/not-found';

export const routes: Routes = [
  { path: '', redirectTo: 'events', pathMatch: 'full' },
  { path: 'events', component: EventsList, title: 'Événements · Clubee' },
  // :id is a route parameter, read as an input() thanks to withComponentInputBinding
  { path: 'events/:id', component: EventDetail, title: 'Détails · Clubee' },
  { path: 'register/:id', component: RegisterForm, title: 'Inscription · Clubee' },
  { path: 'my-registrations', component: MyRegistrations, title: 'Mes inscriptions · Clubee' },
  { path: 'login', component: Login, title: 'Connexion · Clubee' },
  // Lazy loading + guard: the admin code is downloaded only when this route is opened
  {
    path: 'admin',
    canActivate: [authGuard],
    loadComponent: () => import('./features/admin/admin/admin').then((m) => m.Admin),
    title: 'Administration · Clubee',
  },
  // Wildcard route: any unknown URL shows the 404 page (must stay last)
  { path: '**', component: NotFound, title: 'Page introuvable · Clubee' },
];
