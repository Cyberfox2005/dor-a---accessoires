<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\BulkUpdateShippingRatesRequest;
use App\Http\Requests\UpdateShippingRateRequest;
use App\Models\ShippingRate;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class ShippingRateController extends Controller
{
    private const CACHE_KEY = 'dorea:shipping_rates:v1';

    /**
     * List all 58 wilayas with editable Home and Stop-Desk fees.
     */
    public function index(): JsonResponse
    {
        $rates = ShippingRate::query()
            ->orderBy('wilaya_code', 'asc')
            ->get(['id', 'wilaya_code', 'wilaya_name', 'wilaya_name_ar', 'home_price', 'desk_price'])
            ->map(fn (ShippingRate $r) => [
                'id' => $r->id,
                'wilaya_code' => $r->wilaya_code,
                'wilaya_name' => $r->wilaya_name,
                'wilaya_name_ar' => $r->wilaya_name_ar,
                'home_price' => (int) $r->home_price,
                'desk_price' => (int) $r->desk_price,
            ]);

        return response()->json(['data' => $rates]);
    }

    /**
     * Update Home & Stop-Desk fees for a single wilaya.
     */
    public function update(UpdateShippingRateRequest $request, ShippingRate $shippingRate): JsonResponse
    {
        $validated = $request->validated();

        $shippingRate->update([
            'home_price' => (int) $validated['home_price'],
            'desk_price' => (int) $validated['desk_price'],
        ]);

        Cache::forget(self::CACHE_KEY);

        return response()->json([
            'message' => 'Shipping rate updated.',
            'data' => [
                'id' => $shippingRate->id,
                'wilaya_code' => $shippingRate->wilaya_code,
                'wilaya_name' => $shippingRate->wilaya_name,
                'home_price' => (int) $shippingRate->home_price,
                'desk_price' => (int) $shippingRate->desk_price,
            ],
        ]);
    }

    /**
     * Bulk update Home & Stop-Desk fees across multiple wilayas atomically.
     */
    public function bulkUpdate(BulkUpdateShippingRatesRequest $request): JsonResponse
    {
        $ratesPayload = $request->validated()['rates'];

        DB::transaction(function () use ($ratesPayload): void {
            foreach ($ratesPayload as $row) {
                ShippingRate::query()
                    ->where('id', (int) $row['id'])
                    ->update([
                        'home_price' => (int) $row['home_price'],
                        'desk_price' => (int) $row['desk_price'],
                    ]);
            }
        });

        Cache::forget(self::CACHE_KEY);

        return response()->json([
            'message' => sprintf('Updated %d wilaya shipping rates.', count($ratesPayload)),
        ]);
    }
}
