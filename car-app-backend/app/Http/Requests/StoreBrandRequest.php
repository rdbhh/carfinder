<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreBrandRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => 'required|string|max:255|unique:brands,name',
            'logo' => 'nullable|string|max:255',
            // no SVG: those files can contain scripts
            'logo_file' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Brand name is required',
            'name.unique' => 'A brand with this name already exists',
            'name.max' => 'Brand name cannot exceed 255 characters',
            'logo.max' => 'Logo path cannot exceed 255 characters',
            'logo_file.image' => 'The logo must be an image file',
            'logo_file.mimes' => 'The logo must be a JPG, PNG or WebP file',
            'logo_file.max' => 'The logo cannot be larger than 2 MB',
        ];
    }
}
