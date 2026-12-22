# 🚗 Car Finder Application - Setup & Run Guide

## Project Overview

This is a full-stack car application with:
- **Backend**: Laravel API with Brand and CarModel management
- **Frontend**: React + Vite with routing, filtering, search, and favorites

## Architecture

### Backend (Laravel)
```
car-app-backend/
├── app/Models/
│   ├── Brand.php
│   └── CarModel.php
├── app/Http/Controllers/
│   ├── BrandController.php
│   └── CarModelController.php
├── database/
│   ├── migrations/
│   │   ├── brands table
│   │   └── car_models table
│   └── seeders/
│       ├── BrandSeeder.php
│       └── CarModelSeeder.php
└── routes/api.php
```

**API Endpoints:**
- `GET /api/brands` - Get all brands
- `GET /api/brands/{id}/models` - Get models for a brand

### Frontend (React)
```
car-app-frontend/src/
├── pages/
│   ├── Home.jsx (Brand listing)
│   └── Brand.jsx (Models with filters)
├── components/
│   ├── BrandCard.jsx
│   ├── ModelCard.jsx (with favorites ♥)
│   └── FilterBar.jsx (search + fuel type)
├── services/
│   └── api.js (centralized API calls)
└── App.jsx (routing with React Router)
```

**Features Implemented:**
✅ Phase 1: Centralized API service, loading states, error handling
✅ Phase 2: Filtering (fuel type), search by name
✅ Phase 3: Card layouts with grid system, responsive design
✅ Phase 4: Loading UI, empty states, error messages
✅ Phase 5: Favorite/heart system with persistence (localStorage)

## Setup Instructions

### Step 1: Backend Setup

1. Navigate to backend:
```bash
cd car-app-backend
```

2. Create `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

3. Generate app key:
```bash
php artisan key:generate
```

4. Configure database in `.env`:
```
DB_CONNECTION=sqlite
DB_DATABASE=database.sqlite
```

5. Create SQLite database file:
```bash
touch database/database.sqlite
```

6. Run migrations:
```bash
php artisan migrate
```

7. Seed the database:
```bash
php artisan db:seed
```

8. Start the backend server:
```bash
php artisan serve
```
Backend will run on: `http://127.0.0.1:8001`

### Step 2: Frontend Setup

1. Navigate to frontend:
```bash
cd car-app-frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the dev server:
```bash
npm run dev
```
Frontend will run on: `http://localhost:5174`

## Running Together

Open two terminals:

**Terminal 1 (Backend):**
```bash
cd car-app-backend
php artisan serve
```

**Terminal 2 (Frontend):**
```bash
cd car-app-frontend
npm run dev
```

Then visit: `http://localhost:5174`

## Features Walkthrough

### Home Page
- Displays all car brands (BMW, Audi, Mercedes, Tesla, Toyota)
- Click any brand to view its models
- Loading state while fetching data
- Error handling if backend isn't running

### Brand Page
- Shows all models for selected brand
- **Search**: Type model name to filter
- **Fuel Filter**: Filter by Diesel, Gasoline, Hybrid, Electric
- **Favorites**: Click ♥ to save to favorites (persisted in localStorage)
- **Back Button**: Return to brands list

### UI/UX
- Responsive grid layout (desktop → tablet → mobile)
- Smooth hover effects and transitions
- Color-coded fuel types
- Professional gradient navbar
- Empty state messages

## Database Structure

### Brands Table
```
id | name     | logo          | created_at | updated_at
1  | BMW      | bmw.png       | ...        | ...
2  | Audi     | audi.png      | ...        | ...
```

### Car Models Table
```
id | brand_id | name       | year | fuel      | created_at | updated_at
1  | 1        | X5         | 2023 | Diesel    | ...        | ...
2  | 1        | 3 Series   | 2023 | Gasoline  | ...        | ...
```

## Technologies Used

### Backend
- Laravel 12.x
- SQLite database
- RESTful API design

### Frontend
- React 18
- Vite (fast bundler)
- React Router DOM (navigation)
- CSS3 (no external UI library needed)
- localStorage API (for favorites)

## Data Flow

1. **User loads app** → React Router renders Home page
2. **Home page mounts** → Calls `getBrands()` API service
3. **User clicks brand** → Navigates to Brand page with :id param
4. **Brand page mounts** → Calls `getModelsByBrand(id)`
5. **User searches/filters** → Local state filtering (no API call)
6. **User favorites model** → Toggles state + localStorage sync

## Troubleshooting

### Backend not connecting?
- Ensure `php artisan serve` is running
- Check API URL in `src/services/api.js` is correct
- Check CORS headers (Laravel should default to accepting localhost)

### Database errors during migration?
- Delete existing `database.sqlite`
- Re-create empty database: `touch database/database.sqlite`
- Run migrations again: `php artisan migrate`

### Frontend not loading?
- Ensure `npm run dev` is running
- Clear browser cache (Ctrl+Shift+Delete)
- Check console for errors (F12)

## Next Steps (Optional Enhancements)

1. **Authentication**: Add login/register
2. **Admin Panel**: Create/edit/delete cars
3. **Pagination**: Implement server-side pagination
4. **Images**: Add actual car images
5. **Advanced Filters**: Year range, price range
6. **Sort Options**: By name, year, fuel type
7. **User Accounts**: Save favorites to backend
8. **API Optimization**: Implement caching, reduce payloads

## File Structure Summary

```
cars/
├── car-app-backend/          # Laravel API
│   ├── app/Models/
│   ├── app/Http/Controllers/
│   ├── database/migrations/
│   ├── database/seeders/
│   ├── routes/api.php
│   └── .env
│
└── car-app-frontend/         # React App
    ├── src/
    │   ├── pages/
    │   ├── components/
    │   ├── services/
    │   ├── App.jsx
    │   ├── App.css
    │   └── index.css
    ├── package.json
    └── vite.config.js
```

## Commands Reference

**Backend:**
```bash
php artisan serve              # Start server
php artisan migrate           # Run migrations
php artisan db:seed          # Seed database
php artisan tinker           # Interactive shell
```

**Frontend:**
```bash
npm run dev                   # Start dev server
npm run build                # Build for production
npm run preview              # Preview production build
```

---

**Status**: ✅ Production-ready MVP with all Phase 1-5 features
