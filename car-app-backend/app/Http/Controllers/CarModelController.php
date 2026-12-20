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
     * ?q=  ?brand_id=  ?fuel=  ?body_type=  ?sort=price_asc|price_desc|year_desc|name|newest  ?limit=
     */
    public function index(Request $request)
    {
        try {
            $query = CarModel::with('brand')
                ->filter($request->only(['q', 'brand_id', 'fuel', 'body_type']))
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
            $model = CarModel::with('brand')->find($id);

            if (!$model) {
                return $this->errorResponse('Model not found', 404);
            }

            return $this->successResponse($model, 'Model retrieved successfully');
        } catch (\Exception $e) {
            return $this->errorResponse('Failed to retrieve model', 500);
        }
    }

    /**
     * Create a car (admin). Send a picture as "image_file", or a path/URL as "image".
     */
    public function store(StoreCarModelRequest $request)
    {
        $data = $request->safe()->except('image_file');

        if ($request->hasFile('image_file')) {
            $data['image'] = '/storage/' . $request->file('image_file')->store('cars', 'public');
        }

        $model = CarModel::create($data);

        return $this->successResponse($model->load('brand'), 'Model created successfully', 201);
    }

    /**
     * Update a car (admin).
     */
    public function update(UpdateCarModelRequest $request, $id)
    {
        $model = CarModel::find($id);

        if (!$model) {
            return $this->errorResponse('Model not found', 404);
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
     * Delete a car (admin), and its uploaded picture if it has one.
     */
    public function destroy($id)
    {
        $model = CarModel::find($id);

        if (!$model) {
            return $this->errorResponse('Model not found', 404);
        }

        MediaUrl::deleteUploaded($model->getRawOriginal('image'));
        $model->delete();

        return $this->successResponse(null, 'Model deleted successfully');
    }
}
