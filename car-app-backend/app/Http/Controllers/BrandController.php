<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreBrandRequest;
use App\Models\Brand;

class BrandController extends Controller
{
    /**
     * Get all brands (with how many models each one has)
     */
    public function index()
    {
        try {
            $brands = Brand::withCount('models')->orderBy('id')->get();
            return $this->successResponse($brands, 'Brands retrieved successfully');
        } catch (\Exception $e) {
            return $this->errorResponse('Failed to retrieve brands', 500);
        }
    }

    /**
     * Get a single brand
     */
    public function show($id)
    {
        try {
            $brand = Brand::withCount('models')->find($id);

            if (!$brand) {
                return $this->errorResponse('Brand not found', 404);
            }

            return $this->successResponse($brand, 'Brand retrieved successfully');
        } catch (\Exception $e) {
            return $this->errorResponse('Failed to retrieve brand', 500);
        }
    }

    /**
     * Create a brand (admin). Accepts a logo file ("logo_file") or a logo name ("logo").
     */
    public function store(StoreBrandRequest $request)
    {
        $data = $request->safe()->except('logo_file');

        if ($request->hasFile('logo_file')) {
            $data['logo'] = '/storage/' . $request->file('logo_file')->store('logos', 'public');
        }

        $brand = Brand::create($data);

        return $this->successResponse($brand->loadCount('models'), 'Brand created successfully', 201);
    }
}
