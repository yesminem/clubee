# 🐝 Clubee

Plateforme des événements des clubs de l'ISIMS : consulter, filtrer, s'inscrire, et gérer les événements côté administrateur.
Projet du module *Framework Web Front-End* : Angular 22 (standalone, signals), Tailwind CSS v4 et json-server.

## Installation

```bash
npm install
```

## Lancement (2 terminaux)

```bash
npm run api     # json-server sur http://localhost:3001 (données : .data/db.json)
npm start       # Angular sur http://localhost:4200
```

- `npm run api:reset` remet les données de départ (copie `.data/db.seed.json` vers `.data/db.json`).
- `npm run build` compile pour la production.

> json-server utilise le port **3001** parce que le port 3000 est souvent pris par d'autres outils.
> Les données sont dans le dossier caché `.data/` : `ng serve` ignore ce dossier, donc les écritures de json-server ne rechargent pas la page.

## Connexion admin (démo)

| E-mail | Mot de passe |
|---|---|
| `admin@clubee.tn` | `admin123` |

⚠️ Authentification **factice** pour la démo : le mot de passe est en clair dans `db.json` et vérifié dans le navigateur.

## Parcours à tester

1. `/events` : recherche et filtres par catégorie
2. Détails d'un événement, puis « S'inscrire » : essayer d'abord un formulaire invalide, puis un valide
3. Le badge « Mes inscriptions » augmente ; on peut annuler depuis `/my-registrations`
4. `/admin` sans être connecté renvoie vers `/login`
5. Connexion, puis créer, modifier et supprimer un événement (une date passée est refusée)
6. Recharger la page : les données sont conservées dans `.data/db.json`
7. Une URL inconnue affiche la page 404

## Structure

```
src/app/
  core/       services (HTTP + état partagé), guards, interceptors
  shared/     components (navbar, footer, event-card), pipes, directives, validators
  features/   events/, register/, admin/, auth/
  pages/      not-found/
  models/     interfaces TypeScript
```

Les explications détaillées pour l'examen sont dans [EXPLICATIONS.md](EXPLICATIONS.md).
