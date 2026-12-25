<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreProductRequest extends FormRequest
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
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'name' => ['required', 'string', 'min:2', 'max:150'],
            'name_ar' => ['nullable', 'string', 'max:150'],
            'name_en' => ['nullable', 'string', 'max:150'],
            'slug' => ['nullable', 'string', 'max:170', 'unique:products,slug'],
            'description' => ['nullable', 'string', 'max:2000'],
            'description_ar' => ['nullable', 'string', 'max:2000'],
            'price' => ['required', 'integer', 'min:0', 'max:5000000'],
            'stock' => ['required', 'integer', 'min:0', 'max:100000'],
            'variants_json' => ['nullable', 'array'],
            'variants_json.colors' => ['nullable', 'array', 'max:12'],
            'variants_json.colors.*' => ['string', 'max:48'],
            'variants_json.sizes' => ['nullable', 'array', 'max:12'],
            'variants_json.sizes.*' => ['string', 'max:48'],
            'variants_json.materials' => ['nullable', 'array', 'max:12'],
            'variants_json.materials.*' => ['string', 'max:64'],
            'is_active' => ['sometimes', 'boolean'],
            'is_featured' => ['sometimes', 'boolean'],
            'images' => ['nullable', 'array', 'max:6'],
            'images.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
        ];
    }
}
