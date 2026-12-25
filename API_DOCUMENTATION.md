# CarFinder API

Base URL (local): `http://127.0.0.1:8001/api`

## Response format

Every response is JSON in one of these shapes.

```json
{ "success": true,  "message": "Models retrieved successfully", "data": { } }
{ "success": false, "message": "Validation failed", "errors": { "name": ["Model name is required"] } }
```

| Status | Meaning |
|---|---|
| 200 / 201 | OK / created |
| 401 | Not logged in, or the token has expired |
| 403 | Logged in, but this account isn't allowed to do that |
| 404 | Brand or model not found |
| 422 | Validation failed (see `errors`) |
| 429 | Too many requests (login and sign up: 5 per minute per email; changing cars: 60 per minute) |

---

## Public endpoints

### `GET /brands`
All brands, each with `models_count`.

```json
{ "id": 1, "name": "BMW", "logo": "bmw.png", "models_count": 4 }
```

### `GET /brands/{id}`
One brand (same shape). `404` if it doesn't exist.

### `GET /brands/{id}/models`
All cars of a brand (without the nested brand object).

### `GET /models`
All cars, each with its `brand`. Every parameter is optional.

| Parameter | Example | Description |
|---|---|---|
| `ids` | `3,8,12` | Only these cars. Ones that no longer exist are left out |
| `q` | `tesla` | Matches the car name or the brand name |
| `brand_id` | `3` | Only cars of this brand |
| `fuel` | `Electric` | `Gasoline`, `Diesel`, `Hybrid` or `Electric` |
| `body_type` | `SUV` | `SUV`, `Sedan`, `Hatchback`, `Coupe`, `Convertible`, `Wagon`, `Truck`, `Van` |
| `sort` | `price_asc` | `price_asc`, `price_desc`, `year_desc`, `name`, `newest` (default: by brand) |
| `limit` | `4` | Maximum number of cars (up to 100) |

Example: `GET /models?body_type=SUV&fuel=Hybrid&sort=price_asc`

### `GET /models/{id}`
One car, with its brand:

```json
{
  "id": 1,
  "brand_id": 1,
  "name": "X5",
  "year": 2023,
  "fuel": "Diesel",
  "body_type": "SUV",
  "horsepower": 340,
  "seats": 5,
  "transmission": "Automatic",
  "description": "A large premium SUV ...",
  "price_min": 65000,
  "price_max": 95000,
  "image": "/cars/bmw-x5.jpg",
  "brand": { "id": 1, "name": "BMW", "logo": "bmw.png" },
  "user_id": null,
  "seller": null
}
```

`image` is a path inside the React app's `public/` folder (like `/cars/bmw-x5.jpg`), or a full URL for pictures uploaded by a seller or admin. `seller` is `{ "id", "name" }` for a car posted by a seller, and `null` for catalogue cars.

### `POST /models/{id}/requests`
Ask a question about a car or request a test drive. The car's seller and the admin can both read it; a request about a catalogue car goes to the admin only. No account needed, at most 5 per minute.

| Field | Rules |
|---|---|
| `type` | required, `contact` or `test_drive` |
| `name`, `email` | required, max 255 |
| `phone` | optional, max 30 |
| `preferred_date` | optional, `YYYY-MM-DD`, not in the past; only kept for a test drive |
| `message` | max 2000 characters, required when `type` is `contact` |

---

## Account endpoints

Logging in returns a token. Send it as `Authorization: Bearer <token>`; it works for 30 days, or until you log out or reset the password. Every account has a role: `visitor`, `seller` or `admin`.

| Endpoint | Fields | Answer |
|---|---|---|
| `POST /auth/register` | `name`, `email`, `password` (8 to 72 characters), `password_confirmation`, `role` (`visitor` or `seller`) | `{ token, user }` |
| `POST /auth/login` | `email`, `password` | `{ token, user }` |
| `GET /auth/me` | needs a token | the user |
| `POST /auth/logout` | needs a token | ends this session |
| `POST /auth/forgot-password` | `email` | always `200`, so it doesn't show who has an account |
| `POST /auth/reset-password` | `token` and `email` from the emailed link, `password`, `password_confirmation` | logs the account out everywhere |

There is no way to become admin through the API. Run `php artisan user:make-admin <email>` on the server.

## Favorites (any account, needs a token)

Every answer has the account's full list of car ids in `data`, oldest first, for example `[3, 8, 12]`. Load the cars with `GET /models?ids=3,8,12`.

| Endpoint | Send | What it does |
|---|---|---|
| `GET /favorites` | | the list |
| `POST /favorites` | `ids`: up to 1000 car ids | adds them; cars already saved or that no longer exist are skipped |
| `DELETE /favorites/{id}` | | removes one car |
| `DELETE /favorites` | | clears the list |

Limit: 120 requests per minute. The site keeps favorites in the browser while logged out, and moves them into the account at login.

---

## Admin only

### `POST /brands`
`multipart/form-data` or JSON.

| Field | Rules |
|---|---|
| `name` | required, unique, max 255 |
| `logo_file` | optional image (jpg, png, webp), max 2 MB |
| `logo` | optional text (a file name such as `bmw.png`) |

---

## Sellers and admins

A seller can only change their own cars (`403` otherwise). An admin can change every car.

### `GET /my/models`
The logged-in account's own cars, newest first.

### `GET /requests`
Contact and test drive requests, newest first. A seller gets the ones about their own cars, an admin gets all of them. They stay in the list when the car is deleted.

### `POST /models`
Create a car. It is on the site right away. A seller's car belongs to that seller; a car added by an admin has no seller. Use `multipart/form-data` to include a picture.

| Field | Rules |
|---|---|
| `brand_id` | required, must exist |
| `name` | required, max 255 |
| `year` | 1900–2100 |
| `fuel` | one of the fuel types above |
| `body_type` | one of the body types above |
| `transmission` | `Automatic` or `Manual` |
| `horsepower` | 1–3000 |
| `seats` | 1–12 |
| `price_min`, `price_max` | whole numbers ≥ 0, and `price_max` ≥ `price_min` |
| `description` | max 2000 characters |
| `image_file` | optional picture (jpg, png, webp), max 4 MB |
| `image` | optional text path or URL, admins only (used when no file is uploaded) |

### `PUT /models/{id}`
Update a car. Same fields as above; `brand_id` and `name` are only checked when sent. Browsers can't send a file with `PUT`, so the frontend sends `POST` with an extra field `_method=PUT`. Uploading a new picture deletes the previous uploaded one.

### `DELETE /models/{id}`
Delete a car (and its uploaded picture, if any).

---

## Quick test with curl

```bash
curl "http://127.0.0.1:8001/api/models?fuel=Electric&sort=price_asc"

curl -X POST http://127.0.0.1:8001/api/models \
  -H "Authorization: Bearer your-token" -H "Accept: application/json" \
  -F brand_id=1 -F name="iX" -F year=2024 -F fuel=Electric -F price_min=85000 -F price_max=110000
```
