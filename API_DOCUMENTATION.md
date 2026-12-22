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
| 401 | Missing or wrong `X-Admin-Key` |
| 404 | Brand or model not found |
| 422 | Validation failed (see `errors`) |
| 429 | Too many requests (admin routes: 60 per minute) |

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
  "brand": { "id": 1, "name": "BMW", "logo": "bmw.png" }
}
```

`image` is a path inside the React app's `public/` folder (like `/cars/bmw-x5.jpg`), or a full URL for pictures uploaded through the admin page.

---

## Admin endpoints

Send the header `X-Admin-Key: <ADMIN_KEY from the backend .env>` with every request.

### `GET /admin/check`
Returns `200` when the key is valid, `401` otherwise. Used by the admin login screen.

### `POST /admin/brands`
`multipart/form-data` or JSON.

| Field | Rules |
|---|---|
| `name` | required, unique, max 255 |
| `logo_file` | optional image (jpg, png, webp, svg), max 2 MB |
| `logo` | optional text (a file name such as `bmw.png`) |

### `POST /admin/models`
Create a car. Use `multipart/form-data` to include a picture.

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
| `image` | optional text path or URL (used when no file is uploaded) |

### `PUT /admin/models/{id}`
Update a car. Same fields as above; `brand_id` and `name` are only checked when sent. Browsers can't send a file with `PUT`, so the frontend sends `POST` with an extra field `_method=PUT`. Uploading a new picture deletes the previous uploaded one.

### `DELETE /admin/models/{id}`
Delete a car (and its uploaded picture, if any).

---

## Quick test with curl

```bash
curl "http://127.0.0.1:8001/api/models?fuel=Electric&sort=price_asc"

curl -X POST http://127.0.0.1:8001/api/admin/models \
  -H "X-Admin-Key: your-key" -H "Accept: application/json" \
  -F brand_id=1 -F name="iX" -F year=2024 -F fuel=Electric -F price_min=85000 -F price_max=110000
```
