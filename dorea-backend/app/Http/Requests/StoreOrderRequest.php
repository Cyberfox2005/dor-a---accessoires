<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreOrderRequest extends FormRequest
{
    /**
     * Public guest Cash on Delivery checkout requires no authentication.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Normalize phone whitespace and pad wilaya code before validation.
     */
    protected function prepareForValidation(): void
    {
        $phone = is_string($this->input('phone'))
            ? preg_replace('/[\s\-().]/', '', $this->input('phone'))
            : $this->input('phone');

        $wilayaCode = is_string($this->input('wilaya_code'))
            ? str_pad(trim($this->input('wilaya_code')), 2, '0', STR_PAD_LEFT)
            : $this->input('wilaya_code');

        $this->merge([
            'phone' => $phone,
            'wilaya_code' => $wilayaCode,
            'customer_name' => is_string($this->input('customer_name'))
                ? trim($this->input('customer_name'))
                : $this->input('customer_name'),
            'commune' => is_string($this->input('commune'))
                ? trim($this->input('commune'))
                : $this->input('commune'),
            'address' => is_string($this->input('address'))
                ? trim($this->input('address'))
                : $this->input('address'),
            'notes' => is_string($this->input('notes'))
                ? trim($this->input('notes'))
                : null,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'customer_name' => ['required', 'string', 'min:2', 'max:120'],
            'phone' => [
                'required',
                'string',
                'regex:/^(0[567]\d{8}|\+213[567]\d{8}|00213[567]\d{8})$/',
            ],
            'wilaya_code' => [
                'required',
                'string',
                'size:2',
                Rule::exists('shipping_rates', 'wilaya_code'),
            ],
            'commune' => ['required', 'string', 'min:2', 'max:100'],
            'delivery_type' => ['required', 'string', Rule::in(['home', 'desk'])],
            'address' => [
                Rule::requiredIf(fn () => $this->input('delivery_type') === 'home'),
                'nullable',
                'string',
                'min:4',
                'max:255',
            ],
            'notes' => ['nullable', 'string', 'max:400'],
            'items' => ['required', 'array', 'min:1', 'max:25'],
            'items.*.product_id' => ['required', 'integer', 'exists:products,id'],
            'items.*.variant' => ['nullable', 'string', 'max:120'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:20'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'phone.regex' => 'Please enter a valid Algerian mobile number starting with 05, 06, or 07.',
            'wilaya_code.exists' => 'Please select a valid Algerian wilaya (01-58).',
            'items.required' => 'Your cart must contain at least one item.',
        ];
    }
}
