<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\Storefront\CatalogController;
use App\Http\Controllers\Api\Storefront\OrderController;
use App\Http\Controllers\Api\Admin\AuthController;
use App\Http\Controllers\Api\Admin\DashboardController;
use App\Http\Controllers\Api\Admin\ProductController as AdminProductController;
use App\Http\Controllers\Api\Admin\OrderManagementController;
use App\Http\Controllers\Api\Admin\ShippingRateController as AdminShippingRateController;

/*
|--------------------------------------------------------------------------
| DORÉA API Routes (v1)
|--------------------------------------------------------------------------
| Public storefront endpoints require zero customer authentication (100%
| guest Cash on Delivery). Only /api/v1/admin/* routes are protected by
| Laravel Sanctum.
*/

Route::prefix('v1')->group(function () {

    // ---- Public Storefront Routes ----
    Route::get('/categories', [CatalogController::class, 'categories']);
    Route::get('/products', [CatalogController::class, 'products']); // ?category=&q=&min_price=&max_price=&featured=&sort=
    Route::get('/products/{slug}', [CatalogController::class, 'showProduct']);
    Route::get('/shipping-rates', [CatalogController::class, 'shippingRates']);

    // Rate-limited guest Cash on Delivery order submission
    Route::post('/orders', [OrderController::class, 'store'])
        ->middleware('throttle:10,1');

    // ---- Admin Authentication (Sanctum Token) ----
    Route::post('/admin/login', [AuthController::class, 'login'])
        ->middleware('throttle:6,1');

    // ---- Sanctum-Protected Admin Routes ----
    Route::prefix('admin')
        ->middleware('auth:sanctum')
        ->group(function () {
            Route::get('/me', [AuthController::class, 'me']);
            Route::post('/logout', [AuthController::class, 'logout']);

            // Dashboard KPIs
            Route::get('/dashboard', [DashboardController::class, 'summary']);

            // Products CRUD + Multi-Image Upload + Visibility Toggle
            Route::get('/products', [AdminProductController::class, 'index']);
            Route::post('/products', [AdminProductController::class, 'store']);
            Route::put('/products/{product}', [AdminProductController::class, 'update']);
            Route::patch('/products/{product}/toggle-active', [AdminProductController::class, 'toggleActive']);
            Route::delete('/products/{product}', [AdminProductController::class, 'destroy']);
            Route::post('/products/{product}/images', [AdminProductController::class, 'uploadImages']);
            Route::delete('/product-images/{image}', [AdminProductController::class, 'deleteImage']);

            // Orders Management + CSV Export
            Route::get('/orders', [OrderManagementController::class, 'index']);
            Route::get('/orders/export', [OrderManagementController::class, 'exportCsv']);
            Route::get('/orders/{order}', [OrderManagementController::class, 'show']);
            Route::patch('/orders/{order}/status', [OrderManagementController::class, 'updateStatus']);

            // Shipping Rates (58 Wilayas — single & bulk update)
            Route::get('/shipping-rates', [AdminShippingRateController::class, 'index']);
            Route::put('/shipping-rates/bulk', [AdminShippingRateController::class, 'bulkUpdate']);
            Route::put('/shipping-rates/{shippingRate}', [AdminShippingRateController::class, 'update']);
        });
});
