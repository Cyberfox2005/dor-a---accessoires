<?php

namespace App\Http\Controllers\Api\Storefront;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreOrderRequest;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\ShippingRate;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;
use Symfony\Component\HttpKernel\Exception\UnprocessableEntityHttpException;

class OrderController extends Controller
{
    /**
     * Create a guest Cash on Delivery order.
     *
     * Security invariants:
     * - Never trusts client-submitted unit prices, shipping costs, or totals.
     * - Runs inside a DB transaction with row-level locks to prevent overselling.
     */
    public function store(StoreOrderRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $shippingRate = ShippingRate::query()
            ->where('wilaya_code', $validated['wilaya_code'])
            ->firstOrFail();

        $shippingCost = $validated['delivery_type'] === 'home'
            ? (int) $shippingRate->home_price
            : (int) $shippingRate->desk_price;

        $normalizedPhone = $this->normalizeAlgerianPhone($validated['phone']);

        // Aggregate requested quantity per product ID to prevent overselling across variants.
        $requestedQuantities = collect($validated['items'])
            ->groupBy('product_id')
            ->map(fn ($group) => (int) $group->sum('quantity'));

        $productIds = $requestedQuantities->keys()->all();

        $order = DB::transaction(function () use (
            $validated,
            $shippingRate,
            $shippingCost,
            $normalizedPhone,
            $requestedQuantities,
            $productIds
        ): Order {
            // Lock product rows for the duration of the transaction.
            $products = Product::query()
                ->whereIn('id', $productIds)
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $subtotal = 0;

            foreach ($requestedQuantities as $productId => $totalQty) {
                /** @var Product|null $product */
                $product = $products->get($productId);

                if (!$product || !$product->is_active) {
                    throw new UnprocessableEntityHttpException(
                        'One of the selected items is no longer available.'
                    );
                }

                if ($product->stock < $totalQty) {
                    throw new ConflictHttpException(
                        "Insufficient stock for {$product->name}."
                    );
                }
            }

            // Build line items using server-side authoritative prices.
            $itemsToInsert = [];
            foreach ($validated['items'] as $entry) {
                /** @var Product $product */
                $product = $products->get((int) $entry['product_id']);
                $quantity = (int) $entry['quantity'];
                $unitPrice = (int) $product->price;

                $subtotal += $unitPrice * $quantity;

                $itemsToInsert[] = [
                    'product_id' => $product->id,
                    'variant' => isset($entry['variant']) ? trim((string) $entry['variant']) : null,
                    'quantity' => $quantity,
                    'unit_price' => $unitPrice,
                ];
            }

            // Decrement stock safely inside the locked transaction.
            foreach ($requestedQuantities as $productId => $totalQty) {
                $products->get($productId)->decrement('stock', $totalQty);
            }

            $reference = $this->generateUniqueReference();

            $order = Order::query()->create([
                'reference' => $reference,
                'customer_name' => $validated['customer_name'],
                'phone' => $normalizedPhone,
                'wilaya_code' => $shippingRate->wilaya_code,
                'wilaya' => $shippingRate->wilaya_name,
                'commune' => $validated['commune'],
                'address' => $validated['address'] ?: 'Stop-Desk Pickup',
                'delivery_type' => $validated['delivery_type'],
                'notes' => $validated['notes'] ?? null,
                'shipping_cost' => $shippingCost,
                'total_amount' => $subtotal + $shippingCost,
                'status' => 'Pending',
            ]);

            foreach ($itemsToInsert as $item) {
                OrderItem::query()->create([
                    'order_id' => $order->id,
                    ...$item,
                ]);
            }

            return $order->load('items.product:id,name,slug');
        });

        return response()->json([
            'message' => 'Order placed successfully.',
            'data' => [
                'id' => $order->id,
                'reference' => $order->reference,
                'customer_name' => $order->customer_name,
                'phone' => $order->phone,
                'wilaya_code' => $order->wilaya_code,
                'wilaya' => $order->wilaya,
                'commune' => $order->commune,
                'address' => $order->address,
                'delivery_type' => $order->delivery_type,
                'notes' => $order->notes,
                'shipping_cost' => (int) $order->shipping_cost,
                'total_amount' => (int) $order->total_amount,
                'status' => $order->status,
                'created_at' => $order->created_at?->toIso8601String(),
                'items' => $order->items->map(fn (OrderItem $item) => [
                    'id' => $item->id,
                    'product_id' => $item->product_id,
                    'product_name' => $item->product?->name,
                    'variant' => $item->variant,
                    'quantity' => (int) $item->quantity,
                    'unit_price' => (int) $item->unit_price,
                ]),
            ],
        ], 201);
    }

    private function normalizeAlgerianPhone(string $phone): string
    {
        if (str_starts_with($phone, '+213')) {
            return '0' . substr($phone, 4);
        }
        if (str_starts_with($phone, '00213')) {
            return '0' . substr($phone, 5);
        }
        return $phone;
    }

    private function generateUniqueReference(): string
    {
        $date = now()->format('Ymd');
        do {
            $reference = sprintf('DOR-%s-%s', $date, strtoupper(Str::random(4)));
        } while (Order::query()->where('reference', $reference)->exists());

        return $reference;
    }
}
