<?php

namespace App\Http\Requests;

/**
 * Same rules as creating a car, except the required fields are only
 * checked when they are actually sent ("sometimes").
 */
class UpdateCarModelRequest extends StoreCarModelRequest
{
    public function rules(): array
    {
        $rules = parent::rules();

        $rules['brand_id'] = 'sometimes|required|exists:brands,id';
        $rules['name'] = 'sometimes|required|string|max:255';

        return $rules;
    }
}
