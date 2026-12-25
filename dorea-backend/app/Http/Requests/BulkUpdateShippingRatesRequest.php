<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class BulkUpdateShippingRatesRequest extends FormRequest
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
            'rates' => ['required', 'array', 'min:1', 'max:58'],
            'rates.*.id' => ['required', 'integer', 'exists:shipping_rates,id'],
            'rates.*.home_price' => ['required', 'integer', 'min:0', 'max:20000'],
            'rates.*.desk_price' => ['required', 'integer', 'min:0', 'max:20000'],
        ];
    }
}
