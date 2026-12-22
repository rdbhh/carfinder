# 👨‍💻 Developer Guide - Car Finder

**For:** Future developers working on this project  
**Version:** 1.0  
**Last Updated:** March 29, 2026

---

## 📚 Project Overview

Car Finder is a full-stack web application for browsing and filtering car brands and models. 

**Stack:**
- Backend: Laravel 12 with SQLite
- Frontend: React 18 with Vite
- API: RESTful JSON API with CORS

---

## 🎯 Project Goals

1. **User Goal:** Easily browse car brands and models with search/filter
2. **Developer Goal:** Demonstrate full-stack development best practices
3. **Portfolio Goal:** Show professional code quality and architecture

---

## 🏗️ Architecture Overview

```
┌─────────────────┐
│   React App     │     Browser
│  (localhost:5174)│
└────────┬────────┘
         │
      FETCH │ CORS
         │ │ JSON
         └─┼──────────────┐
           │              │
    ┌──────▼─────────┐    │
    │   Navigation   │    │
    │   (React Router)    │
    └────────────────┘    │
                          │
                    HTTP API
                          │
    ┌──────────────────────▼──┐
    │   Laravel API Server     │
    │  (http://127.0.0.1:8001) │
    └──────────────────────────┘
         │          │
         ├──────────┼─────────────┐
         │          │             │
    ┌────▼──┐ ┌────▼──┐ ┌───────▼────┐
    │Brand  │ │CarModel│ │  Seeding   │
    │Model  │ │Model   │ │  (Initial) │
    └─────┬─┘ └───┬────┘ └────┬───────┘
          │       │           │
          └───────┼───────────┘
                  │
            ┌─────▼──────┐
            │ SQLite DB  │
            └────────────┘
```

---

## 📁 Understanding the Code

### Backend Structure

**Models** (`app/Models/`)
- Define database structure and relationships
- `Brand.php` - Car brands, hasMany models
- `CarModel.php` - Car models, belongsTo brand

**Controllers** (`app/Http/Controllers/`)
- Handle API requests
- `BrandController.php` - Brand endpoints
- `CarModelController.php` - Model endpoints
- Contains helper methods: `successResponse()`, `errorResponse()`

**Requests** (`app/Http/Requests/`)
- Validate incoming data
- `StoreBrandRequest.php` - Brand validation
- `StoreCarModelRequest.php` - Model validation

**Middleware** (`app/Http/Middleware/`)
- Process requests before controllers
- `HandleCors.php` - Cross-origin request handling

**Routes** (`routes/api.php`)
- Define API endpoints
- All wrapped in CORS middleware
- Each endpoint maps to controller method

**Migrations** (`database/migrations/`)
- Define database schema
- Create `brands` and `car_models` tables
- Run with: `php artisan migrate`

**Seeders** (`database/seeders/`)
- Populate database with initial data
- `BrandSeeder.php` - Creates 5 sample brands
- `CarModelSeeder.php` - Creates 15 sample models
- Run with: `php artisan db:seed`

### Frontend Structure

**Pages** (`src/pages/`)
- Represent routes
- `Home.jsx` - Brand listing page
- `Brand.jsx` - Models for a brand page

**Components** (`src/components/`)
- Reusable UI components
- `BrandCard.jsx` - Brand display card
- `ModelCard.jsx` - Model display card with favorites
- `FilterBar.jsx` - Search and filter controls

**Services** (`src/services/`)
- API communication layer
- `api.js` - Centralized API calls
- All fetch requests go through here

**Styling** (`src/App.css`, `src/index.css`)
- CSS Variables for theming
- Component-specific styles
- Responsive grid layouts

**Routing** (`src/App.jsx`)
- React Router configuration
- Layout wrapper (navbar)
- Route definitions

---

## 🔄 Data Flow

### Fetching Brands (Example)

```
1. Home.jsx renders
   └─> useEffect runs
       └─> calls getBrands() from api.js
           └─> fetch() to http://127.0.0.1:8001/api/brands
               └─> BrandController.index()
                   └─> Brand::all() from database
                       └─> returns JSON
                           └─> api.js processes response
                               └─> Home.jsx sets state
                                   └─> components re-render
```

### API Response Format

```json
{
  "success": true,
  "message": "Brands retrieved successfully",
  "data": [
    { "id": 1, "name": "BMW", "logo": "bmw.png" },
    { "id": 2, "name": "Audi", "logo": "audi.png" }
  ]
}
```

### Error Response Format

```json
{
  "success": false,
  "message": "Brand not found",
  "errors": null
}
```

---

## 🛠️ Common Development Tasks

### Adding a New Feature

#### Example: Add price field to models

1. **Backend - Create Migration:**
```bash
php artisan make:migration add_price_to_car_models
```
```php
// In migration file
$table->decimal('price', 10, 2)->nullable();
```

2. **Backend - Update Model:**
```php
// In CarModel.php
protected $fillable = [..., 'price'];
```

3. **Backend - Update Validation:**
```php
// In StoreCarModelRequest.php
'price' => 'nullable|numeric|min:0',
```

4. **Run Migration:**
```bash
php artisan migrate
```

5. **Frontend - Update Component:**
```jsx
// In ModelCard.jsx
<p><strong>Price:</strong> ${model.price}</p>
```

6. **Test:**
- Call API: `GET /api/models`
- Verify price shows in response
- Verify UI displays correctly

### Modifying an Endpoint

#### Example: Add pagination to brands

1. **Update Controller:**
```php
public function index() {
    $brands = Brand::paginate(10);
    return $this->successResponse($brands, 'Brands retrieved');
}
```

2. **Update API Service:**
```js
export const getBrands = async () => {
    const res = await fetch(`${API_URL}/brands?page=1`);
    return res.json();
};
```

3. **Update Frontend:**
```jsx
// Display pagination controls
// Handle page changes
```

### Adding Validation

1. **Create Request Class:**
```bash
php artisan make:request StoreMyRequest
```

2. **Define Rules:**
```php
public function rules() {
    return ['field' => 'required|string|max:255'];
}
```

3. **Use in Controller:**
```php
public function store(StoreMyRequest $request) {
    // Automatically validated
    $data = $request->validated();
}
```

### Testing an Endpoint

**Using cURL:**
```bash
curl -X GET http://127.0.0.1:8001/api/brands \
  -H "Content-Type: application/json"
```

**Using Postman:**
1. Import API_DOCUMENTATION.md
2. Test each endpoint
3. Verify response format

**Using JavaScript Console:**
```js
fetch('http://127.0.0.1:8001/api/brands')
  .then(r => r.json())
  .then(data => console.log(data))
```

---

## 🐛 Debugging

### Backend Debugging

**See query errors:**
```bash
php artisan tinker
# Then test code
$brands = Brand::all();
```

**View logs:**
```bash
tail -f storage/logs/laravel.log
```

**Use debugbar (optional):**
```bash
composer require barryvdh/laravel-debugbar --dev
```

### Frontend Debugging

**Browser DevTools:**
- F12 opens developer tools
- Network tab: see API requests
- Console tab: see JavaScript errors
- Sources tab: debug code

**React DevTools Extension:**
- Install React DevTools browser extension
- Inspect component state
- Track re-renders

### Common Issues

| Issue | Solution |
|-------|----------|
| CORS error | Check HandleCors middleware |
| 404 error | Check route definition in api.php |
| Validation error | Check request validation rules |
| No data showing | Check API response format |
| Favorites not saving | Check localStorage in browser |

---

## 📝 Best Practices

### Backend
- [ ] Always use Form Requests for validation
- [ ] Return consistent response format
- [ ] Handle errors with proper status codes
- [ ] Use model relationships (hasMany, belongsTo)
- [ ] Add error messages

### Frontend
- [ ] Centralize API calls in services/api.js
- [ ] Use proper error handling (try-catch)
- [ ] Display loading states during fetch
- [ ] Validate user input before sending
- [ ] Use React hooks for state (useState, useEffect)

### General
- [ ] Write meaningful commit messages
- [ ] Test features before committing
- [ ] Update documentation when changing code
- [ ] Use consistent naming conventions
- [ ] Add comments for complex logic

---

## 📚 File Locations Reference

| File | Purpose |
|------|---------|
| `bootstrap/app.php` | App configuration, middleware setup |
| `routes/api.php` | API route definitions |
| `app/Models/*.php` | Database models |
| `app/Http/Controllers/*.php` | Request handlers |
| `app/Http/Requests/*.php` | Input validation |
| `app/Http/Middleware/*.php` | Request middleware |
| `database/migrations/*.php` | Database schema |
| `database/seeders/*.php` | Sample data |
| `src/pages/*.jsx` | React pages/routes |
| `src/components/*.jsx` | Reusable components |
| `src/services/api.js` | API client |
| `src/App.css` | Component styles |
| `src/index.css` | Global styles |

---

## 🔄 Workflow

### Daily Development

```
1. Pull latest from Git
2. Verify .env is correct
3. Start backend: php artisan serve
4. Start frontend: npm run dev
5. Make changes
6. Test in browser
7. Commit with clear message
8. Push to Git
```

### Before Committing

```
1. Test all features
2. Check for console errors
3. Verify API responses
4. Check code formatting
5. Update documentation if needed
6. Review changes: git diff
```

### Deploying

```
1. Update version number
2. Run final tests
3. Build frontend: npm run build
4. Push to main branch
5. Deploy to production
6. Verify everything works
7. Post deployment notes
```

---

## 🚀 Performance Tips

### Backend
- Use database indexes on foreign keys
- Eager load relationships: `Brand::with('models')->get()`
- Cache frequently accessed data
- Use pagination for large datasets

### Frontend
- Use React.memo() for expensive components
- Lazy load routes with React.lazy()
- Optimize images
- Minimize bundle size

---

## 📖 Resources

- [Laravel Documentation](https://laravel.com/docs)
- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [SQLite Documentation](https://sqlite.org/docs.html)
- [MDN Web Docs](https://developer.mozilla.org)

---

## 💬 Getting Help

1. **Check documentation:** API_DOCUMENTATION.md, README.md
2. **Check existing issues:** GitHub Issues
3. **Debug:** Use browser DevTools and Laravel logs
4. **Ask:** Create a discussion or issue with details

---

## ✅ Code Review Checklist

Before merging code:
- [ ] Tests pass
- [ ] No console errors
- [ ] No code comments left (debug code removed)
- [ ] Variables are named clearly
- [ ] No hardcoded values
- [ ] Error handling present
- [ ] Documentation updated
- [ ] Follows project conventions

---

**Last Updated:** March 29, 2026  
**Maintainers:** Development Team  
**Status:** Active Development
