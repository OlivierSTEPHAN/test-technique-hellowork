# Offres d’emploi à Rennes

## Lancer et tester la démo

Docker avec Compose suffit pour lancer la démo.

1. Démarrez Docker, puis lancez cette commande depuis le dossier du projet.

   ```sh
   docker compose up --build --wait
   ```

2. Ouvrez le site. Les 25 offres fictives sont importées au démarrage. [Application sur localhost:3000](http://localhost:3000)
3. Changez le tri ou passez à la page suivante, puis cliquez sur le titre d’une offre pour l’ouvrir. Ajoutez-la aux favoris avec le cœur et activez **Favoris uniquement**. Rechargez la page et réactivez le filtre pour retrouver l’offre.

Pour arrêter la démo, lancez `docker compose down`. Le volume PostgreSQL conserve les favoris.

## API et données

Le front utilise React, TypeScript et Vite. Au démarrage, le back Fastify applique les migrations PostgreSQL, puis importe les offres depuis un service HTTP séparé. [Migrations](back/migrations) · [Mock HTTP](http://localhost:3002/offers) · [Offres fictives](mock-api/data/offers.json)

- `GET /api/offers` renvoie les offres par pages de 10. Utilisez `sort=oldest` pour inverser le tri et `favoritesOnly=true` pour afficher les favoris. [Première page renvoyée par l’API](http://localhost:3000/api/offers?page=1&sort=newest)
- `PUT` et `DELETE` sur `/api/offers/:id/favorite` permettent d’ajouter ou de retirer un favori.
- `GET /api/health` vérifie l’accès à PostgreSQL. [État de l’API](http://localhost:3000/api/health)

## Développer en local

Vite recharge le front à chaque modification. Le back redémarre quand ses sources ou ses migrations changent.

```sh
docker compose -f compose.yaml -f compose.dev.yaml up --build --wait
```

## Utiliser France Travail

Copiez `.env.example` vers `.env`, choisissez `OFFER_SOURCE=france-travail` et renseignez `FRANCE_TRAVAIL_CLIENT_ID` et `FRANCE_TRAVAIL_CLIENT_SECRET`. Relancez ensuite `docker compose up --wait`.

Je n'ai malheureusement pas pu tester en condition réelle.

Le back synchronise les offres au démarrage puis à minuit, heure de Paris. `SYNC_CRON` permet de changer l’horaire. Si la source est indisponible, le back sert les offres du dernier import réussi.
