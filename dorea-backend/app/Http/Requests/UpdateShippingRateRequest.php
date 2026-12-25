<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateShippingRateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Enforced by auth:sanctum middleware on admin routes
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'home_price' => ['required', 'integer', 'min:0', 'max:20000'],
            'desk_price' => ['required', 'integer', 'min:0', 'max:20000'],
        ];
    }
}
