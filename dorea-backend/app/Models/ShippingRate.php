<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ShippingRate extends Model
{
    use HasFactory;

    protected $fillable = [
        'wilaya_code',
        'wilaya_name',
        'wilaya_name_ar',
        'home_price',
        'desk_price',
    ];
}
