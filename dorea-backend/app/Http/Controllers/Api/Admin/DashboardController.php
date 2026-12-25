<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    private const LOW_STOCK_THRESHOLD = 5;

    /**
     * Aggregate KPI metrics for the admin dashboard overview.
     */
    public function summary(): JsonResponse
    {
        $totalRevenue = (int) Order::query()
            ->where('status', '!=', 'Cancelled')
            ->sum('total_amount');

        $newOrders = Order::query()
            ->where('status', 'Pending')
            ->count();

        $confirmedOrders = Order::query()
            ->whereIn('status', ['Confirmed', 'Shipped'])
            ->count();

        $lowStockAlerts = Product::query()
            ->where('is_active', true)
            ->where('stock', '<=', self::LOW_STOCK_THRESHOLD)
            ->count();

        $totalOrders = Order::query()->count();

        return response()->json([
            'data' => [
                'total_revenue' => $totalRevenue,
                'new_orders' => $newOrders,
                'confirmed_orders' => $confirmedOrders,
                'low_stock_alerts' => $lowStockAlerts,
                'total_orders' => $totalOrders,
            ],
        ]);
    }
}
