<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\StreamedResponse;

class OrderManagementController extends Controller
{
    private const ALLOWED_STATUSES = [
        'Pending',
        'Confirmed',
        'Shipped',
        'Delivered',
        'Cancelled',
    ];

    /**
     * List incoming COD orders with optional status filter and search query.
     */
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['nullable', 'string', Rule::in(['All', ...self::ALLOWED_STATUSES])],
            'q' => ['nullable', 'string', 'max:100'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $query = Order::query()
            ->with('items.product:id,name,slug')
            ->latest('id');

        if (!empty($validated['status']) && $validated['status'] !== 'All') {
            $query->where('status', $validated['status']);
        }

        if (!empty($validated['q'])) {
            $term = $validated['q'];
            $query->where(function ($sub) use ($term) {
                $sub->where('reference', 'like', "%{$term}%")
                    ->orWhere('customer_name', 'like', "%{$term}%")
                    ->orWhere('phone', 'like', "%{$term}%")
                    ->orWhere('wilaya', 'like', "%{$term}%");
            });
        }

        $orders = $query->paginate((int) ($validated['per_page'] ?? 50));

        return response()->json([
            'data' => $orders->getCollection()->map(fn (Order $o) => $this->present($o)),
            'meta' => [
                'current_page' => $orders->currentPage(),
                'last_page' => $orders->lastPage(),
                'per_page' => $orders->perPage(),
                'total' => $orders->total(),
            ],
        ]);
    }

    /**
     * Return a single order with full customer and line-item snapshot details.
     */
    public function show(Order $order): JsonResponse
    {
        $order->load('items.product:id,name,slug');

        return response()->json([
            'data' => $this->present($order),
        ]);
    }

    /**
     * Update an order's fulfillment status.
     */
    public function updateStatus(Request $request, Order $order): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'string', Rule::in(self::ALLOWED_STATUSES)],
        ]);

        $order->update(['status' => $validated['status']]);
        $order->load('items.product:id,name,slug');

        return response()->json([
            'message' => 'Order status updated.',
            'data' => $this->present($order),
        ]);
    }

    /**
     * Stream orders as a UTF-8 CSV file for shipping companies.
     * Neutralizes leading spreadsheet formula characters (=, +, -, @, tab, CR).
     */
    public function exportCsv(Request $request): StreamedResponse
    {
        $validated = $request->validate([
            'status' => ['nullable', 'string', Rule::in(['All', ...self::ALLOWED_STATUSES])],
        ]);

        $query = Order::query()
            ->with('items.product:id,name')
            ->latest('id');

        if (!empty($validated['status']) && $validated['status'] !== 'All') {
            $query->where('status', $validated['status']);
        }

        $filename = 'dorea-orders-' . strtolower($validated['status'] ?? 'all') . '.csv';

        return response()->streamDownload(function () use ($query): void {
            $handle = fopen('php://output', 'w');
            if ($handle === false) {
                return;
            }

            // UTF-8 BOM for clean Excel rendering of Arabic & French accents.
            fwrite($handle, "\xEF\xBB\xBF");

            fputcsv($handle, [
                'Reference',
                'Date',
                'Status',
                'Customer Name',
                'Phone',
                'Wilaya',
                'Commune',
                'Delivery Type',
                'Address',
                'Items',
                'Shipping (DZD)',
                'Total (DZD)',
                'Notes',
            ]);

            $query->chunkById(200, function ($orders) use ($handle): void {
                foreach ($orders as $order) {
                    $itemsSummary = $order->items
                        ->map(fn (OrderItem $i) => sprintf(
                            '%dx %s%s',
                            $i->quantity,
                            $i->product?->name ?? 'Deleted Product',
                            $i->variant ? " ({$i->variant})" : ''
                        ))
                        ->implode(' | ');

                    fputcsv($handle, array_map([$this, 'safeCsvCell'], [
                        $order->reference,
                        $order->created_at?->toIso8601String(),
                        $order->status,
                        $order->customer_name,
                        $order->phone,
                        $order->wilaya,
                        $order->commune,
                        $order->delivery_type === 'home' ? 'Home Delivery' : 'Stop-Desk',
                        $order->address,
                        $itemsSummary,
                        $order->shipping_cost,
                        $order->total_amount,
                        $order->notes ?? '',
                    ]));
                }
            });

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    private function safeCsvCell(mixed $value): string
    {
        $str = (string) ($value ?? '');
        if ($str !== '' && preg_match('/^[=+\-@\t\r]/', $str) === 1) {
            return "'" . $str;
        }
        return $str;
    }

    /**
     * @return array<string, mixed>
     */
    private function present(Order $order): array
    {
        $subtotal = $order->items->sum(fn (OrderItem $i) => (int) $i->unit_price * (int) $i->quantity);

        return [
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
            'subtotal' => (int) $subtotal,
            'shipping_cost' => (int) $order->shipping_cost,
            'total_amount' => (int) $order->total_amount,
            'status' => $order->status,
            'created_at' => $order->created_at?->toIso8601String(),
            'items' => $order->items->map(fn (OrderItem $i) => [
                'id' => $i->id,
                'product_id' => $i->product_id,
                'product_name' => $i->product?->name ?? 'Deleted Product',
                'variant' => $i->variant,
                'quantity' => (int) $i->quantity,
                'unit_price' => (int) $i->unit_price,
            ]),
        ];
    }
}
