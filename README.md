# Nutrition Studio

Personal nutrition builder: maintain a food library, build meals by calorie target, group meals into days, and export or copy CSV summaries.

## Features

- **Library** — add foods manually or import CSV (`weight` + absolute calories/macros; optional serving name for countable foods like eggs)
- **Meals** — pick library foods, set calories, see scaled weight/macros; save, delete, export CSV, copy CSV
- **Days** — attach saved meals to a named day; add/remove freely; export/copy day CSV with meal labels, meal totals, and daily totals
- **Search** — Canadian Nutrient File lookup (reference; separate from your library)

## CSV export format

Columns:

`Food, Amount, Serving, Calories, Carbs, Fats, Fiber, Protein, Sugar`

- **Amount** — grams for that line
- **Serving** — filled only when the food has a serving (e.g. `1 large`); blank otherwise
- Food names include brand when present: `Name (Brand)`
- Meal export ends with a **Total** row (no amount/serving)
- Day export: blank lines between meals, meal title, foods, **Total**, then **Daily totals**

## Run with Docker (everyday use)

Requires [Docker Desktop](https://www.docker.com/products/docker-desktop/).

From this folder:

```bash
docker compose up -d --build
```

Open **http://localhost:3001**

| Service | Role |
|---------|------|
| `nutrition-studio-app` | Next.js app on port **3001** |
| `nutrition-studio-db` | Postgres (internal); data persisted in volume `nutrition_studio_pg` |

Stop:

```bash
docker compose down
```

Rebuild after code changes:

```bash
docker compose up -d --build app
```

## Local development

1. Start only the database:

```bash
docker compose up -d db
```

2. Install and migrate:

```bash
npm install
npx prisma migrate deploy
```

3. Copy `.env.example` to `.env` if needed. Default:

```env
DATABASE_URL=postgresql://nutrition:nutrition@localhost:5432/nutrition_studio
```

4. Run the app:

```bash
npm run dev
```

Open **http://localhost:3000**

## Food CSV import

Required columns:

`name, brand, weight, calories, carbs, fat, fiber, sugar, protein`

Optional: `serving_name` (unit weight = `weight`)

Values are for that weight — **not** per 100g. A sample file is `foods-import.csv`.

## Project layout

| Path | Purpose |
|------|---------|
| `app/` | Next.js routes and API |
| `components/` | UI (library, meals, days, search) |
| `lib/` | CSV helpers, Prisma client, API wrappers |
| `prisma/` | Schema and migrations |
| `types/` | Shared TypeScript types |
| `Dockerfile` / `docker-compose.yml` | Production-style all-in-one run |

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Dev server (port 3000) |
| `npm run build` | Production build |
| `npm start` | Start production build |
| `npx prisma migrate deploy` | Apply migrations |
| `npx prisma studio` | Browse the database |
