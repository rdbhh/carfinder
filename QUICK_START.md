# CarFinder: quick start

Two terminals, one for each half of the app. MySQL must be running first (XAMPP: click **Start** next to MySQL).

## First time only

```bash
# backend
cd car-app-backend
composer install
cp .env.example .env          # then set DB_* (user, password, port)
php artisan key:generate
php artisan migrate --seed
php artisan storage:link

# frontend
cd ../car-app-frontend
npm install
```

You also need an empty MySQL database named `carfinder` (create it in phpMyAdmin).

## Every time

```bash
# terminal 1
cd car-app-backend
php artisan serve             # http://127.0.0.1:8001

# terminal 2
cd car-app-frontend
npm run dev                   # http://localhost:5174
```

## Become the admin

Sign up on the site, then give that account the admin role from the backend folder:

```bash
php artisan user:make-admin you@example.com
```

Log out and in again, and the Admin link appears in the menu.

Password reset emails aren't really sent on your computer: the link is written to `car-app-backend/storage/logs/laravel.log`.

## Common problems

| Problem | Fix |
|---|---|
| "Failed to load brands" | The backend isn't running, or is not on port 8000 |
| `could not find driver` | Enable `extension=pdo_mysql` in `php.ini` |
| `Connection refused` | MySQL isn't started, or `DB_PORT` in `.env` is wrong |
| Changed `.env` but nothing happened | `php artisan config:clear`, then restart `php artisan serve` |
| Uploaded pictures don't show | Run `php artisan storage:link` once |
| A car shows a coloured box instead of a picture | The file `public/cars/<brand>-<model>.jpg` is missing, or its name doesn't match |
| Blank page + red overlay in the browser | Read the first line of the error: it is usually a wrong file name or import path |
