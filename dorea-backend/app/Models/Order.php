<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Order extends Model
{
    use HasFactory;

    protected $fillable = [
        'reference',
        'customer_name',
        'phone',
        'wilaya_code',
        'wilaya',
        'commune',
        'address',
        'delivery_type',
        'notes',
        'shipping_cost',
        'total_amount',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'shipping_cost' => 'integer',
            'total_amount' => 'integer',
        ];
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }
}
