# 🚗 CarFinder

A full-stack car catalogue. Browse brands, search and filter cars, compare specs and price ranges, save favorites, and manage the catalogue from a built-in admin page.

**Stack:** React 19 · Vite · React Router · Laravel 12 · MySQL · REST JSON API

| Home | Browse |
|---|---|
| ![Home page](docs/screenshots/home.png) | ![Browse page](docs/screenshots/browse.png) |

| Car details | Admin |
|---|---|
| ![Car detail page](docs/screenshots/car-detail.png) | ![Admin page](docs/screenshots/admin.png) |

> The screenshots use placeholder pictures. Add real photos (see [Pictures](#pictures)) and replace them with your own.

## Features

**For visitors**
- Browse by brand, or search the whole catalogue by brand or model name
- Filter by brand, fuel type and body type, and sort by price or year. Filters live in the URL, so a filtered page can be shared
- Car detail page: picture, specifications, price range, description, more cars from the same brand
- Monthly payment estimator (down payment, term and interest rate)
- Favorites saved in the browser, with a live counter in the navbar
- Loading skeletons, empty states, error messages with a retry button, responsive layout

**For the admin**
- Protected admin page (`/admin`) to add, edit and delete cars, and to add brands
- Picture upload with preview; server-side validation errors shown next to each field

**Backend**
- REST API with consistent `{ success, message, data }` responses
- Form Request validation, an admin-key middleware, rate limiting, and CORS configured in one place
- Idempotent seeders (8 brands, 32 cars) that can be re-run safely

## Project structure

```
cars/
├── car-app-backend/      Laravel API
│   ├── app/Http/Controllers   BrandController, CarModelController
│   ├── app/Http/Requests      validation rules
│   ├── app/Http/Middleware    AdminKey (protects /api/admin/*)
│   ├── app/Models             Brand, CarModel (filters + sorting scopes)
│   ├── config/                carfinder.php (admin key), cors.php
│   ├── database/              migrations and seeders
│   └── routes/api.php
└── car-app-frontend/     React app (Vite)
    └── src/
        ├── pages/         Home, Cars, Brand, Model, Favorites, Admin
        ├── components/    Navbar, ModelCard, BrandCard, FilterBar, CarImage, ...
        ├── context/       favorites (shared state + localStorage)
        ├── hooks/         useAsync (data loading)
        └── services/api.js
```

## Run it locally

**You need:** PHP 8.2+, Composer, Node 20.19+ (or 22+), and MySQL (for example from XAMPP).

### 1. Backend

```bash
cd car-app-backend
composer install
cp .env.example .env
php artisan key:generate
```

Create an empty MySQL database called `carfinder`, then check the `DB_*` lines in `.env` (user, password, **port**). Set a value for `ADMIN_KEY` too. Then:

```bash
php artisan migrate --seed
php artisan storage:link      # makes uploaded pictures reachable
php artisan serve             # http://127.0.0.1:8000
```

### 2. Frontend

```bash
cd car-app-frontend
npm install
npm run dev                   # http://localhost:5173
```

The frontend calls `http://127.0.0.1:8000/api` by default. To use another API, copy `.env.example` to `.env` and change `VITE_API_URL`.

### 3. Admin page

Open `http://localhost:5173/admin` and sign in with the `ADMIN_KEY` from the backend `.env`.

## Pictures

Car pictures are looked up at `car-app-frontend/public/cars/<brand>-<model>.jpg` (for example `bmw-x5.jpg`, `tesla-model-3.jpg`) and brand logos at `public/logos/<brand>.png`. Anything that is missing shows a coloured placeholder, so nothing breaks. You can also upload a picture for any car from the admin page.

Only use pictures you have the right to use (for example from Unsplash, Pexels or Wikimedia Commons, with their licenses).

## API

Base URL: `http://127.0.0.1:8000/api`. Full details in [API_DOCUMENTATION.md](API_DOCUMENTATION.md).

| Method | Endpoint | Description |
|---|---|---|
| GET | `/brands` | All brands, with a model count |
| GET | `/brands/{id}` | One brand |
| GET | `/brands/{id}/models` | Cars of a brand |
| GET | `/models` | All cars. Filters: `q`, `brand_id`, `fuel`, `body_type`, `sort`, `limit` |
| GET | `/models/{id}` | One car, with its brand |
| GET | `/admin/check` | Check the admin key |
| POST | `/admin/brands` | Create a brand |
| POST | `/admin/models` | Create a car (multipart, optional picture) |
| PUT | `/admin/models/{id}` | Update a car |
| DELETE | `/admin/models/{id}` | Delete a car |

Admin endpoints need the header `X-Admin-Key: <your key>`.

## Deploying

1. **Backend** on any PHP host. Set `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL`, the `DB_*` values, a strong `ADMIN_KEY`, and `FRONTEND_URL` (the address of the deployed React app). Run `php artisan migrate --seed` and `php artisan storage:link`. Some hosts wipe uploaded files on every deploy, so use persistent storage there if you rely on uploads.
2. **Frontend** on Netlify or Vercel. Set `VITE_API_URL` to the deployed API (ending in `/api`), build with `npm run build`, and publish `dist/`. The `public/_redirects` file (Netlify) and `vercel.json` make direct links like `/cars` work.

## What I would add next

- Real user accounts (Laravel Sanctum) in place of the shared admin key
- Pagination and automated tests (PHPUnit for the API, Vitest for the UI)
- Image resizing for uploads, and a compare-two-cars view

## Notes

Prices and specifications are approximate sample data for demonstration only.
