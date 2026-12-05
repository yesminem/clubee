# Clubee — Explications du projet

Clubee (club + bee 🐝) est une application Angular **front-end** qui présente les événements des clubs de l'ISIMS. Les étudiants consultent, filtrent et s'inscrivent ; un administrateur crée, modifie et supprime des événements. Le « backend » est simulé par **json-server**.

Ce document suit le barème : chaque section dit **où** se trouve le code, **ce qu'il fait**, puis donne des **questions d'examen probables** avec une réponse courte.

---

## 0. Architecture générale : SPA, `index.html`, `main.ts`, `app.config.ts`

```
index.html  ──contient──>  <app-root>
main.ts     ──bootstrapApplication(App, appConfig)──>  App (app.ts)
app.config.ts ──providers : router, HttpClient + intercepteur, locale fr
App ──> <app-navbar/>  <router-outlet/>  <app-footer/>
```

| Fichier | Rôle |
|---|---|
| `src/index.html` | La **seule** page HTML. Elle contient la balise `<app-root>` où Angular s'affiche. |
| `src/main.ts` | Point d'entrée : `bootstrapApplication(App, appConfig)` démarre l'application. |
| `src/app/app.config.ts` | Providers globaux (injecteur racine) : `provideRouter`, `provideHttpClient(withInterceptors([...]))`, `LOCALE_ID = 'fr'`. |
| `src/app/app.ts` | Composant racine : le gabarit de mise en page (navbar, `<router-outlet>`, footer). |

**SPA vs MPA** : dans une MPA (Multi Page Application), chaque clic charge une nouvelle page HTML depuis le serveur. Dans une **SPA** (Single Page Application), le navigateur charge une seule page ; Angular remplace ensuite le contenu de `<router-outlet>` en JavaScript, sans recharger la page. Seules les données transitent (JSON via HTTP).

**Questions probables**
- *Que se passe-t-il au démarrage ?* → Le navigateur charge `index.html` et le bundle JS ; `main.ts` appelle `bootstrapApplication`, qui crée l'injecteur racine à partir de `appConfig` et affiche `App` dans `<app-root>`.
- *Avantage d'une SPA ?* → Navigation fluide sans rechargement, moins de données échangées. Inconvénient : premier chargement plus lourd et SEO plus difficile sans SSR.
- *Qu'est-ce qu'un composant standalone ?* → Un composant qui déclare lui-même ses dépendances dans `imports: [...]`, sans `NgModule`.

---

## 1. Composants (min. 4) — 12 composants

| Composant | Dossier | Rôle |
|---|---|---|
| `Navbar` | `shared/components/navbar` | Menu, badge du nombre d'inscriptions, connexion/déconnexion |
| `Footer` | `shared/components/footer` | Pied de page |
| `EventCard` | `shared/components/event-card` | Carte d'un événement (réutilisable) |
| `EventsList` | `features/events/events-list` | Page `/events` : liste + filtres |
| `EventFilter` | `features/events/event-filter` | Barre de recherche + boutons de catégorie |
| `EventDetail` | `features/events/event-detail` | Page `/events/:id` |
| `RegisterForm` | `features/register/register-form` | Formulaire d'inscription `/register/:id` |
| `MyRegistrations` | `features/register/my-registrations` | Liste de mes inscriptions |
| `Login` | `features/auth/login` | Connexion admin |
| `Admin` | `features/admin/admin` | Tableau d'administration (lazy + guard) |
| `EventForm` | `features/admin/event-form` | Formulaire de création/modification |
| `NotFound` | `pages/not-found` | Page 404 |

Un composant = une classe TypeScript (logique) + un template HTML (vue) + des styles, reliés par le décorateur `@Component({ selector, templateUrl, imports })`. Ils ont été générés avec `ng g c`.

**Questions probables**
- *Que contient `@Component` ?* → `selector` (la balise, ex. `app-event-card`), `templateUrl`/`template`, `styleUrl`, `imports` (composants, pipes et directives utilisés dans le template).
- *Différence entre `shared/` et `features/` ?* → `shared/` contient ce qui est réutilisé partout (carte, navbar, pipes) ; `features/` regroupe les pages par fonctionnalité.

---

## 2. Composants imbriqués : `input()` / `output()`

```
EventsList (parent)
 ├── EventFilter   ── (searchChange) / (categoryChange) ──▶ parent
 │       ▲ [activeCategory] [search]
 └── EventCard ×N  ── (register) ──▶ parent ──▶ router.navigate('/register/:id')
         ▲ [event] [clubName] [registered]

Admin (parent)
 └── EventForm     ── (saved) / (cancelled) ──▶ parent ──▶ EventService
         ▲ [event] [clubs]
```

- **Parent → enfant** : `event = input.required<ClubEvent>()` dans `EventCard`, utilisé côté parent avec un **property binding** `[event]="event"`.
- **Enfant → parent** : `register = output<string>()` ; l'enfant fait `this.register.emit(id)` et le parent écoute avec un **event binding** `(register)="onRegister($event)"`. `$event` contient la valeur émise (ici l'id).
- `input()` renvoie un **signal** : dans le template on le lit avec des parenthèses : `event().title`.

Fichiers : `events-list.html`, `event-card.ts`, `event-filter.ts`, `admin.html`, `event-form.ts`.

**Questions probables**
- *Différence entre `[prop]` et `(event)` ?* → `[prop]="expr"` envoie une valeur **vers** l'enfant (ou une propriété DOM) ; `(event)="handler($event)"` écoute un événement **venant** de l'enfant (ou du DOM).
- *Que vaut `$event` ?* → Pour un `output()` : la valeur passée à `emit()`. Pour un événement DOM : l'objet `Event` du navigateur.
- *`input()` vs `@Input()` ?* → Même rôle ; `input()` est l'API moderne basée sur les signaux, `input.required()` rend la valeur obligatoire.

---

## 3. Services partagés et injection de dépendances (5 pts)

Fichiers : `core/services/registration.ts`, `core/services/auth.ts`.

`RegistrationService` est le **service d'état partagé** :

```ts
@Injectable({ providedIn: 'root' })
export class RegistrationService {
  private readonly _registrations = signal<Registration[]>([]);
  readonly registrations = this._registrations.asReadonly();
  readonly count = computed(() => this._registrations().length);
  register(...) { POST /registrations → PATCH /events/:id → mise à jour du signal }
}
```

```
                 ┌──────────── RegistrationService (UNE instance, injecteur racine) ───────────┐
                 │  registrations = signal([...])        count = computed(length)              │
                 └─────────▲───────────────────▲──────────────────▲──────────────────▲─────────┘
                       Navbar             EventsList        RegisterForm        MyRegistrations
                    (badge count())   (isRegistered())       (register())          (cancel())
```

Quand `RegisterForm` appelle `register()`, le signal change ⇒ le badge de la `Navbar` se met à jour **tout seul**. Cela prouve qu'il n'y a qu'**une seule instance** partagée.

`AuthService` garde `isLoggedIn = signal(false)` : utilisé par la `Navbar` (bouton Connexion/Déconnexion), `Login` et le guard `authGuard`.

**Injection** : on récupère un service avec `inject(RegistrationService)` (ou par le constructeur). Angular cherche le provider dans l'arbre d'**injecteurs** (injecteur du composant → parents → injecteur racine).

**Questions probables**
- *`providedIn: 'root'` vs `providers: [...]` dans un composant ?* → `root` : une seule instance (singleton) pour toute l'application, partagée. Dans `providers` d'un composant : **une nouvelle instance** pour ce composant et ses enfants ; l'état ne serait plus partagé (le badge ne bougerait plus).
- *Pourquoi un service plutôt qu'un `output()` pour le badge ?* → La Navbar et le formulaire ne sont pas parent/enfant ; un service partagé évite de faire remonter l'information à travers toute l'arborescence.
- *Que fait `@Injectable` ?* → Il indique qu'Angular peut créer la classe et lui injecter ses propres dépendances.

---

## 4. Signals vs Observables

| | Signal | Observable (RxJS) |
|---|---|---|
| Nature | Une **valeur** qui change dans le temps | Un **flux** d'événements (asynchrone) |
| Lecture | `count()` | `.subscribe(valeur => ...)` |
| Écriture | `set()`, `update()` | émis par la source (ex. réponse HTTP) |
| Dérivé | `computed(() => ...)` | opérateurs `pipe(map, switchMap, tap…)` |
| Exemple ici | `filtered`, `count`, `isLoggedIn` | `eventService.getAll()`, `register()` |

- `computed()` (ex. `filtered` dans `EventsList`) est recalculé **automatiquement** quand un signal lu à l'intérieur change (`events`, `search`, `category`).
- `effect()` (dans `EventForm`) exécute du code à chaque changement d'un signal : il remplit le formulaire quand l'`input` `event` change.
- `HttpClient` renvoie des **Observables « froids »** : la requête part seulement au `subscribe()`.
- Opérateurs utilisés : `forkJoin` (attendre deux requêtes), `switchMap` (enchaîner POST puis PATCH), `tap` (effet de bord), `map` (transformer).

**Questions probables**
- *Pourquoi ma requête HTTP ne part pas ?* → Parce qu'on n'a pas appelé `subscribe()`.
- *Différence `signal` / `computed` ?* → `signal` est modifiable ; `computed` est en lecture seule et dérivé d'autres signaux.
- *Rôle de `switchMap` dans `register()` ?* → Quand le POST réussit, il lance le PATCH et renvoie ce nouvel Observable.

---

## 5. Formulaires réactifs et validation (5 pts)

Fichiers : `register-form.ts/html`, `event-form.ts/html`, `login.ts/html`, `shared/validators/future-date.ts`.

```ts
form = this.fb.nonNullable.group({
  fullName: ['', [Validators.required, Validators.minLength(3)]],
  email:    ['', [Validators.required, Validators.email]],
  phone:    ['', [Validators.required, Validators.pattern(/^[2459]\d{7}$/)]],
  level:    ['', Validators.required],
  accept:   [false, Validators.requiredTrue],
});
```

- `FormGroup` regroupe des `FormControl` ; `FormBuilder` (`fb.group`) simplifie leur création. `nonNullable` fait revenir aux valeurs initiales au `reset()`.
- Template : `[formGroup]="form"`, `formControlName="email"`, `(ngSubmit)="submit()"`.
- Message d'erreur affiché si `control.touched && control.invalid` ; le message précis vient de `hasError('required')`, `hasError('pastDate')`…
- Bouton désactivé : `[disabled]="form.invalid || submitting()"`.
- Classes CSS automatiques `ng-invalid`, `ng-touched` → bordure rouge (`styles.css`).

**Validateur personnalisé** `futureDate()` :

```ts
export function futureDate(): ValidatorFn {
  return (control) => new Date(control.value) < aujourdHui ? { pastDate: true } : null;
}
```
Un validateur renvoie `null` si c'est valide, sinon un objet d'erreur.

**Questions probables**
- *Réactif vs template-driven ?* → Réactif : le modèle et les validateurs sont dans le TypeScript (plus testable, typé). Template-driven : `ngModel` dans le HTML, logique dans le template.
- *`touched` vs `dirty` ?* → `touched` : le champ a perdu le focus au moins une fois ; `dirty` : sa valeur a été modifiée.
- *Comment écrire un validateur personnalisé ?* → Une fonction `(control) => ValidationErrors | null`, ajoutée dans le tableau des validateurs.

---

## 6. Routing (3 pts)

Fichier : `app.routes.ts`.

| URL | Composant | Concept |
|---|---|---|
| `''` | → `events` | `redirectTo` + `pathMatch: 'full'` |
| `/events` | `EventsList` | route simple |
| `/events/:id` | `EventDetail` | **paramètre** |
| `/register/:id` | `RegisterForm` | paramètre |
| `/admin` | `Admin` | **guard** `canActivate` + **lazy loading** `loadComponent` |
| `**` | `NotFound` | **wildcard** (404), toujours en dernier |

- **Paramètres** : grâce à `withComponentInputBinding()` (dans `app.config.ts`), `:id` arrive directement dans `id = input.required<string>()`.
- **Navigation** : `routerLink="/events"`, `[routerLink]="['/events', e.id]"`, `routerLinkActive="bg-honey"` (lien actif), et en TS `router.navigate(['/register', id])`.
- **Guard fonctionnel** (`core/guards/auth-guard.ts`) : renvoie `true` si `isLoggedIn()`, sinon un `UrlTree` vers `/login`.
- **Lazy loading** : `loadComponent: () => import('./features/admin/admin/admin')` ⇒ `ng build` produit un fichier séparé `admin` téléchargé uniquement à l'ouverture de `/admin`.

**Questions probables**
- *Pourquoi `**` en dernier ?* → Le routeur prend la première route qui correspond ; placé avant, il capturerait toutes les URL.
- *Intérêt du lazy loading ?* → Réduire le bundle initial et accélérer le premier affichage.
- *Comment lire un paramètre de route ?* → Avec `withComponentInputBinding()` + `input()`, ou avec `ActivatedRoute.snapshot.paramMap.get('id')`.

---

## 7. Services HTTP + json-server + intercepteur (3 pts)

Fichiers : `core/services/event.ts`, `club.ts`, `registration.ts`, `core/interceptors/logging-interceptor.ts`, `.data/db.json`.

```
Composant ──appelle──▶ EventService ──HttpClient──▶ intercepteur (console.log) ──▶ json-server :3001 ──▶ .data/db.json
```

| Méthode | Verbe HTTP | URL |
|---|---|---|
| `getAll()` | GET | `/events` |
| `getById(id)` | GET | `/events/:id` |
| `create(e)` | POST | `/events` |
| `update(e)` | PUT | `/events/:id` |
| `patch(id, x)` | PATCH | `/events/:id` |
| `delete(id)` | DELETE | `/events/:id` |

- **json-server** transforme `db.json` en API REST complète et **écrit** les changements dans le fichier.
- Le fichier est dans `.data/` (dossier qui commence par un point) car `ng serve` ignore ces dossiers. Sinon chaque écriture de json-server rechargerait la page.
- **Intercepteur** : fonction `HttpInterceptorFn` exécutée pour **chaque** requête, enregistrée avec `provideHttpClient(withInterceptors([loggingInterceptor]))`. Ici il affiche `[HTTP] GET http://localhost:3001/events` dans la console. Usage réel : ajouter un token d'authentification, gérer les erreurs globalement, afficher un loader.

**Questions probables**
- *PUT vs PATCH ?* → PUT remplace toute la ressource ; PATCH ne modifie que les champs envoyés (on l'utilise pour `registered`).
- *Où déclarer HttpClient ?* → `provideHttpClient()` dans `app.config.ts`.
- *À quoi sert un intercepteur ?* → À intercepter/modifier toutes les requêtes et réponses à un seul endroit.

---

## 8. Directives et pipes (prédéfinis + personnalisés) (3 pts)

**Prédéfinis utilisés**

| Élément | Où |
|---|---|
| `@if / @else if / @else` | partout (états chargement / erreur / vide) |
| `@for (...; track ...)` + `@empty` | `events-list.html`, `admin.html`, `my-registrations.html` |
| `@let` | `register-form.html`, `my-registrations.html` |
| `[class.x]`, `[style.width.%]` | `event-card.html`, `navbar.html` |
| `[ngClass]` | `admin.html` (lignes du tableau) |
| `date` | `event-card` (`'dd MMM yyyy'`), `event-detail` (`'EEEE d MMMM yyyy'`) |
| `uppercase` | catégorie dans `event-card` |
| `titlecase` | date complète dans `event-detail` |
| `slice` | date d'inscription dans `my-registrations` |

**Pipe personnalisé** `seatsLeft` (`shared/pipes/seats-left-pipe.ts`) :
```html
{{ event | seatsLeft }}   <!-- "Complet" ou "5 places restantes" -->
```
C'est un pipe **pur** : il n'est recalculé que si la référence de l'entrée change.

**Directive personnalisée** `appHighlight` (`shared/directives/highlight.ts`) : directive **d'attribut** qui ajoute un anneau miel et un fond `honey-light` à la carte quand il reste 3 places ou moins.
```html
<article [appHighlight]="almostFull()">
```
Elle utilise la propriété `host` du décorateur pour lier des classes à l'élément hôte.

**Questions probables**
- *Directive structurelle vs d'attribut ?* → Structurelle : ajoute/retire des éléments du DOM (`@if`, `@for`, `*ngIf`). D'attribut : change l'apparence ou le comportement d'un élément existant (`ngClass`, `appHighlight`).
- *Pipe pur vs impur ?* → Pur (par défaut) : recalculé seulement quand l'entrée change ; impur (`pure: false`) : recalculé à chaque détection de changements.
- *À quoi sert `track` dans `@for` ?* → À identifier chaque élément pour qu'Angular réutilise le DOM au lieu de tout recréer.

---

## 9. Design (Tailwind + couleurs + UX)

- **Tailwind CSS v4** via PostCSS (`.postcssrc.json`), thème défini dans `src/styles.css` avec `@theme` : `honey #F5B700`, `honey-light`, `cream`, `bee #2B2118`, `bee-soft`. Ces jetons créent des classes comme `bg-honey` ou `text-bee`.
- Classes réutilisables (`.btn-primary`, `.field-input`…) dans `@layer components`.
- **Responsive** : grille `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`, menu hamburger sur mobile.
- **UX** : squelettes de chargement, états vides (`@empty`), messages d'erreur serveur, messages de validation, badge « Bientôt complet », barre de remplissage, bouton désactivé quand c'est complet, confirmations avant suppression.
- Rouge réservé aux erreurs et à l'état « Complet ».

---

## 10. Clarté du code

- Dossiers par rôle : `core/` (services, guard, intercepteur), `shared/` (réutilisable), `features/` (pages par fonctionnalité), `models/` (interfaces TypeScript).
- Modèles typés : `ClubEvent`, `Club`, `Registration`. Le modèle s'appelle `ClubEvent` (et non `Event`) pour ne pas entrer en conflit avec le type `Event` du DOM.
- Méthodes courtes, un commentaire d'une ligne au-dessus de chaque concept clé.
