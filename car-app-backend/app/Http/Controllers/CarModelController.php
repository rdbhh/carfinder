<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreCarModelRequest;
use App\Http\Requests\UpdateCarModelRequest;
use App\Models\Brand;
use App\Models\CarModel;
use App\Support\MediaUrl;
use Illuminate\Http\Request;

class CarModelController extends Controller
{
    /**
     * List cars with optional filters:
     * ?ids=1,2,3  ?q=  ?brand_id=  ?fuel=  ?body_type=  ?sort=price_asc|price_desc|year_desc|name|newest  ?limit=
     */
    public function index(Request $request)
    {
        try {
            $query = CarModel::with('brand', 'seller')
                ->filter($request->only(['ids', 'q', 'brand_id', 'fuel', 'body_type']))
                ->sortBy($request->query('sort'));

            if ($limit = (int) $request->query('limit')) {
                $query->limit(min($limit, 100));
            }

            return $this->successResponse($query->get(), 'Models retrieved successfully');
        } catch (\Exception $e) {
            return $this->errorResponse('Failed to retrieve models', 500);
        }
    }

    /**
     * Get models by brand ID
     */
    public function byBrand($id)
    {
        try {
            // Check if brand exists
            $brand = Brand::find($id);
            if (!$brand) {
                return $this->errorResponse('Brand not found', 404);
            }

            $models = CarModel::where('brand_id', $id)->orderBy('id')->get();
            return $this->successResponse($models, 'Models retrieved successfully');
        } catch (\Exception $e) {
            return $this->errorResponse('Failed to retrieve models', 500);
        }
    }

    /**
     * Get a single model
     */
    public function show($id)
    {
        try {
            $model = CarModel::with('brand', 'seller')->find($id);

            if (!$model) {
                return $this->errorResponse('Model not found', 404);
            }

            return $this->successResponse($model, 'Model retrieved successfully');
        } catch (\Exception $e) {
            return $this->errorResponse('Failed to retrieve model', 500);
        }
    }

    /**
     * The logged-in seller's own cars, newest first.
     */
    public function mine(Request $request)
    {
        $cars = $request->user()->cars()->with('brand')->sortBy('newest')->get();

        return $this->successResponse($cars, 'Models retrieved successfully');
    }

    /**
     * Create a car. A seller's car belongs to them and is on the site right away. Send a picture as "image_file", or a path/URL as "image".
     */
    public function store(StoreCarModelRequest $request)
    {
        $data = $request->safe()->except('image_file');

        if ($request->hasFile('image_file')) {
            $data['image'] = '/storage/' . $request->file('image_file')->store('cars', 'public');
        }

        $model = new CarModel($data);
        // cars added by an admin are catalogue cars, without a seller
        $model->user_id = $request->user()->isAdmin() ? null : $request->user()->id;
        $model->save();

        return $this->successResponse($model->load('brand'), 'Model created successfully', 201);
    }

    /**
     * Update a car (its seller, or an admin).
     */
    public function update(UpdateCarModelRequest $request, $id)
    {
        $model = CarModel::find($id);

        if (!$model) {
            return $this->errorResponse('Model not found', 404);
        }

        if (!$model->canBeManagedBy($request->user())) {
            return $this->errorResponse('You can only edit your own cars', 403);
        }

        $data = $request->safe()->except('image_file');

        if ($request->hasFile('image_file')) {
            MediaUrl::deleteUploaded($model->getRawOriginal('image'));
            $data['image'] = '/storage/' . $request->file('image_file')->store('cars', 'public');
        }

        $model->update($data);

        return $this->successResponse($model->fresh('brand'), 'Model updated successfully');
    }

    /**
     * Delete a car (its seller, or an admin), and its uploaded picture if it has one.
     */
    public function destroy(Request $request, $id)
    {
        $model = CarModel::find($id);

        if (!$model) {
            return $this->errorResponse('Model not found', 404);
        }

        if (!$model->canBeManagedBy($request->user())) {
            return $this->errorResponse('You can only delete your own cars', 403);
        }

        MediaUrl::deleteUploaded($model->getRawOriginal('image'));
        $model->delete();

        return $this->successResponse(null, 'Model deleted successfully');
    }
}
