<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreCarModelRequest extends FormRequest
{
    public const FUELS = ['Gasoline', 'Diesel', 'Hybrid', 'Electric'];
    public const BODY_TYPES = ['SUV', 'Sedan', 'Hatchback', 'Coupe', 'Convertible', 'Wagon', 'Truck', 'Van'];
    public const TRANSMISSIONS = ['Automatic', 'Manual'];

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'brand_id' => 'required|exists:brands,id',
            'name' => 'required|string|max:255',
            'year' => 'nullable|integer|min:1900|max:2100',
            'fuel' => ['nullable', 'string', Rule::in(self::FUELS)],
            'body_type' => ['nullable', 'string', Rule::in(self::BODY_TYPES)],
            'transmission' => ['nullable', 'string', Rule::in(self::TRANSMISSIONS)],
            'horsepower' => 'nullable|integer|min:1|max:3000',
            'seats' => 'nullable|integer|min:1|max:12',
            'description' => 'nullable|string|max:2000',
            'price_min' => 'nullable|integer|min:0|max:100000000',
            'price_max' => array_filter([
                'nullable',
                'integer',
                'min:0',
                'max:100000000',
                $this->filled('price_min') ? 'gte:price_min' : null,
            ]),
            // Admins only: a seller could point this at another car's uploaded picture,
            // which would then be deleted together with the seller's car
            'image' => $this->user()->isAdmin() ? 'nullable|string|max:500' : 'prohibited',
            'image_file' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:4096',
        ];
    }

    public function messages(): array
    {
        return [
            'brand_id.required' => 'Brand is required',
            'brand_id.exists' => 'Selected brand does not exist',
            'name.required' => 'Model name is required',
            'name.max' => 'Model name cannot exceed 255 characters',
            'year.integer' => 'Year must be a valid number',
            'year.min' => 'Year cannot be before 1900',
            'year.max' => 'Year cannot be after 2100',
            'fuel.in' => 'Fuel type must be one of: ' . implode(', ', self::FUELS),
            'body_type.in' => 'Body type must be one of: ' . implode(', ', self::BODY_TYPES),
            'transmission.in' => 'Transmission must be one of: ' . implode(', ', self::TRANSMISSIONS),
            'price_max.gte' => 'Maximum price cannot be lower than the minimum price',
            'image_file.image' => 'The picture must be an image file',
            'image_file.mimes' => 'The picture must be a JPG, PNG or WebP file',
            'image_file.max' => 'The picture cannot be larger than 4 MB',
        ];
    }
}
