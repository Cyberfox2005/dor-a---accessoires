<?php

namespace App\Http\Controllers\Api\Storefront;

use App\Http\Controllers\Controller;
use App\Models\ShippingRate;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;

class ShippingRateController extends Controller
{
    /**
     * Return Home & Stop-Desk delivery fees for all 58 Algerian wilayas.
     * Cached briefly to keep guest checkout fast under load; bust this key
     * inside Admin\ShippingRateManagementController::update().
     */
    public function index(): JsonResponse
    {
        $rates = Cache::remember('dorea:shipping_rates:v1', now()->addHours(6), function () {
            return ShippingRate::query()
                ->orderBy('wilaya_code', 'asc')
                ->get(['id', 'wilaya_code', 'wilaya_name', 'wilaya_name_ar', 'home_price', 'desk_price'])
                ->map(fn (ShippingRate $rate) => [
                    'id' => $rate->id,
                    'wilaya_code' => $rate->wilaya_code,
                    'wilaya_name' => $rate->wilaya_name,
                    'wilaya_name_ar' => $rate->wilaya_name_ar,
                    'home_price' => (int) $rate->home_price,
                    'desk_price' => (int) $rate->desk_price,
                ])
                ->all();
        });

        return response()->json([
            'data' => $rates,
        ]);
    }
}
