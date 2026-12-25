<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProductRequest extends FormRequest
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
        $product = $this->route('product');
        $productId = is_object($product) ? $product->id : $product;

        return [
            'category_id' => ['sometimes', 'integer', 'exists:categories,id'],
            'name' => ['sometimes', 'string', 'min:2', 'max:150'],
            'name_ar' => ['sometimes', 'nullable', 'string', 'max:150'],
            'name_en' => ['sometimes', 'nullable', 'string', 'max:150'],
            'slug' => [
                'sometimes',
                'string',
                'max:170',
                Rule::unique('products', 'slug')->ignore($productId),
            ],
            'description' => ['sometimes', 'nullable', 'string', 'max:2000'],
            'description_ar' => ['sometimes', 'nullable', 'string', 'max:2000'],
            'price' => ['sometimes', 'integer', 'min:0', 'max:5000000'],
            'stock' => ['sometimes', 'integer', 'min:0', 'max:100000'],
            'variants_json' => ['sometimes', 'nullable', 'array'],
            'variants_json.colors' => ['nullable', 'array', 'max:12'],
            'variants_json.colors.*' => ['string', 'max:48'],
            'variants_json.sizes' => ['nullable', 'array', 'max:12'],
            'variants_json.sizes.*' => ['string', 'max:48'],
            'variants_json.materials' => ['nullable', 'array', 'max:12'],
            'variants_json.materials.*' => ['string', 'max:64'],
            'is_active' => ['sometimes', 'boolean'],
            'is_featured' => ['sometimes', 'boolean'],
        ];
    }
}
