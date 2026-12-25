<?php

namespace App\Http\Controllers;

use App\Models\CarModel;
use App\Models\CarRequest;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CarRequestController extends Controller
{
    /** Requests this account may see, newest first. */
    public function index(Request $request)
    {
        $requests = CarRequest::with('seller')->visibleTo($request->user())->latest()->latest('id')->get();

        return $this->successResponse($requests, 'Requests retrieved successfully');
    }

    /** Ask a question or request a test drive. It goes to the car's seller and to the admin. */
    public function store(Request $request, $id)
    {
        $car = CarModel::with('brand')->findOrFail($id);

        $data = $request->validate([
            'type' => ['required', Rule::in([CarRequest::CONTACT, CarRequest::TEST_DRIVE])],
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255',
            'phone' => ['nullable', 'string', 'max:30', 'regex:/^[0-9+().\s-]+$/'],
            // the server runs on UTC, where it can already be tomorrow for the visitor
            'preferred_date' => 'exclude_unless:type,' . CarRequest::TEST_DRIVE . '|nullable|date_format:Y-m-d|after_or_equal:yesterday',
            'message' => 'nullable|required_if:type,' . CarRequest::CONTACT . '|string|max:2000',
        ], [
            'type.*' => 'Choose a question or a test drive',
            'phone.regex' => 'The phone number can only have digits, spaces and + ( ) . -',
            'preferred_date.after_or_equal' => 'Choose a day that is not in the past',
            'message.required_if' => 'Write your question',
        ]);

        $carRequest = new CarRequest($data);
        $carRequest->car_model_id = $car->id;
        $carRequest->car_name = "{$car->brand->name} {$car->name}";
        $carRequest->seller_id = $car->user_id;
        $carRequest->save();

        return $this->successResponse(null, 'Request sent successfully', 201);
    }
}
