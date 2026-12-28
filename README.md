# 🚗 CarFinder

A full-stack car catalogue. Browse brands, search and filter cars, compare specs and price ranges, save favorites, and manage the catalogue from a built-in admin page.

**All my projects:** [reda-bouich.vercel.app](https://reda-bouich.vercel.app/)

**Stack:** React 19 · Vite · React Router · Laravel 12 · MySQL · REST JSON API

| Home | Browse |
|---|---|
| ![Home page](docs/screenshots/home.png) | ![Browse page](docs/screenshots/browse.png) |

| Car details | Admin |
|---|---|
| ![Car detail page](docs/screenshots/car-detail.png) | ![Admin page](docs/screenshots/admin.png) |

**Compare up to three cars side by side**

![Compare page with three cars](docs/screenshots/compare.png)

## Features

**For visitors**
- Browse by brand, or search the whole catalogue by brand or model name
- Filter by brand, fuel type and body type, and sort by price or year. Filters live in the URL, so a filtered page can be shared
- Car detail page: picture, specifications, price range, description, more cars from the same brand
- Monthly payment estimator (down payment, term and interest rate)
- Favorites with a live counter in the navbar: saved in the browser, or in your account when you log in, so you see them on any device
- Compare page: up to three cars side by side by spec and price
- Ask a question about a car or request a test drive, from the car's page
- Loading skeletons, empty states, error messages with a retry button, responsive layout

**Accounts**
- Sign up as a visitor or a seller, log in, log out, and reset a forgotten password by email

**For sellers**
- "My cars" page (`/my-cars`) to add, edit and delete their own cars. A new car is on the site right away, with the seller's name on it
- A list of the questions and test drive requests about their cars

**For the admin**
- Protected admin page (`/admin`) to add, edit and delete any car, and to add brands
- Every question and test drive request, for all cars
- Picture upload with preview; server-side validation errors shown next to each field

**Backend**
- REST API with consistent `{ success, message, data }` responses
- Form Request validation, token login (Laravel Sanctum) with visitor, seller and admin roles, rate limiting, and CORS configured in one place
- Idempotent seeders (56 brands, 32 cars) that can be re-run safely

## Project structure

```
cars/
├── car-app-backend/      Laravel API
│   ├── app/Http/Controllers   AuthController, BrandController, CarModelController, CarRequestController
│   ├── app/Http/Requests      validation rules
│   ├── app/Http/Middleware    RequireRole (seller and admin routes)
│   ├── app/Models             User (roles), Brand, CarModel (filters + sorting scopes), CarRequest
│   ├── config/                cors.php, database.php, mail.php, ...
│   ├── database/              migrations and seeders
│   └── routes/api.php
└── car-app-frontend/     React app (Vite)
    └── src/
        ├── pages/         Home, Cars, Brand, Model, Favorites, Compare, Login, Register, MyCars, Admin, ...
        ├── components/    Navbar, ModelCard, BrandCard, FilterBar, CarImage, ...
        ├── context/       auth (who is logged in), favorites (account or localStorage), compare (localStorage)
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

Create an empty MySQL database called `carfinder`, then check the `DB_*` lines in `.env` (user, password, **port**). Then:

```bash
php artisan migrate --seed
php artisan storage:link      # makes uploaded pictures reachable
php artisan serve             # http://127.0.0.1:8001
```

### 2. Frontend

```bash
cd car-app-frontend
npm install
npm run dev                   # http://localhost:5174
```

The frontend calls `http://127.0.0.1:8001/api` by default. To use another API, copy `.env.example` to `.env` and change `VITE_API_URL`.

### 3. Admin page

Sign up on the site, then give that account the admin role from the backend folder:

```bash
php artisan user:make-admin you@example.com
```

Log out and in again, then open `http://localhost:5174/admin`. Nobody can become admin through the site itself.

Password reset emails are written to `car-app-backend/storage/logs/laravel.log` until you set up a mail service (`MAIL_*` in `.env`).

## Pictures

Car pictures are looked up at `car-app-frontend/public/cars/<brand>-<model>.jpg` (for example `bmw-x5.jpg`, `tesla-model-3.jpg`) and brand logos at `public/logos/<brand>.png`. Anything that is missing shows a coloured placeholder, so nothing breaks. You can also upload a picture for any car from the admin page.

Only use pictures you have the right to use (for example from Unsplash, Pexels or Wikimedia Commons, with their licenses).

## API

Base URL: `http://127.0.0.1:8001/api`. Full details in [API_DOCUMENTATION.md](API_DOCUMENTATION.md).

| Method | Endpoint | Description |
|---|---|---|
| GET | `/brands` | All brands, with a model count |
| GET | `/brands/{id}` | One brand |
| GET | `/brands/{id}/models` | Cars of a brand |
| GET | `/models` | All cars. Filters: `q`, `brand_id`, `fuel`, `body_type`, `sort`, `limit` |
| GET | `/models/{id}` | One car, with its brand |
| POST | `/models/{id}/requests` | Ask a question or request a test drive |
| POST | `/auth/register`, `/auth/login` | Create an account, log in. Both return a token |
| GET, POST | `/auth/me`, `/auth/logout` | Who is logged in, log out |
| POST | `/auth/forgot-password`, `/auth/reset-password` | Reset a password by email |
| GET, POST, DELETE | `/favorites` | The account's favorite cars: list, add, clear |
| DELETE | `/favorites/{id}` | Remove one car from the account's favorites |
| GET | `/my/models` | The logged-in seller's cars |
| GET | `/requests` | Requests about the seller's cars, or all of them for an admin |
| POST | `/models` | Create a car (seller or admin; multipart, optional picture) |
| PUT, DELETE | `/models/{id}` | Update or delete a car (its seller, or an admin) |
| POST | `/brands` | Create a brand (admin) |

Endpoints that need an account expect the header `Authorization: Bearer <token>`.

## Deploying

1. **Backend** on any PHP host. Set `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL`, the `DB_*` values, `FRONTEND_URL` (the address of the deployed React app), and `MAIL_*` for a real mail service, so password reset emails arrive. Run `php artisan migrate --seed` and `php artisan storage:link`. Some hosts wipe uploaded files on every deploy, so use persistent storage there if you rely on uploads.
2. **Frontend** on Netlify or Vercel. Set `VITE_API_URL` to the deployed API (ending in `/api`), build with `npm run build`, and publish `dist/`. The `public/_redirects` file (Netlify) and `vercel.json` make direct links like `/cars` work.

## Speed: measure first

I timed the BMW brand page on my computer (dev mode, browser cache off, middle of 3 runs) before changing anything.

| | Before | After |
|---|---|---|
| Page with photos | 1116 ms | 562 ms |
| Laravel request (`/brands/1/models`) | 140 ms | 23 ms |
| MySQL query (cars of the brand) | 0.78 ms | 0.64 ms |

The slowest part was Laravel: PHP compiled about 550 files again on every request. Fix: turn on OPcache with `zend_extension=opcache` in `php.ini`, then restart the backend.

## What I would add next

- Email verification for new accounts
- Pagination, and automated tests for the UI (the API has PHPUnit tests: `php artisan test`)
- Image resizing for uploads

## Notes

Prices and specifications are approximate sample data for demonstration only.
