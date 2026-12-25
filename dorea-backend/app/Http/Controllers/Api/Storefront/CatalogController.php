<?php

namespace App\Http\Controllers\Api\Storefront;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use App\Models\ShippingRate;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class CatalogController extends Controller
{
    /**
     * Public categories list for navigation and filtering.
     */
    public function categories(): JsonResponse
    {
        $categories = Cache::remember('dorea:categories:v1', now()->addHours(6), function () {
            return Category::query()
                ->orderBy('id', 'asc')
                ->get(['id', 'name_ar', 'name_fr', 'name_en', 'slug', 'image'])
                ->map(fn (Category $cat) => [
                    'id' => $cat->id,
                    'name_ar' => $cat->name_ar,
                    'name_fr' => $cat->name_fr,
                    'name_en' => $cat->name_en,
                    'slug' => $cat->slug,
                    'image' => $cat->image ? asset('storage/' . ltrim($cat->image, '/')) : null,
                ])
                ->all();
        });

        return response()->json(['data' => $categories]);
    }

    /**
     * Filtered and searchable active products catalog.
     */
    public function products(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'category' => ['nullable', 'string', 'max:120'],
            'q' => ['nullable', 'string', 'max:100'],
            'min_price' => ['nullable', 'integer', 'min:0'],
            'max_price' => ['nullable', 'integer', 'min:0'],
            'featured' => ['nullable', 'boolean'],
            'sort' => ['nullable', 'in:newest,price_asc,price_desc'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:48'],
        ]);

        $query = Product::query()
            ->with([
                'category:id,name_ar,name_fr,slug',
                'images' => fn ($q) => $q->orderByDesc('is_primary')->orderBy('id'),
            ])
            ->where('is_active', true);

        if (!empty($validated['category']) && $validated['category'] !== 'all') {
            $slug = $validated['category'];
            $query->whereHas('category', fn ($q) => $q->where('slug', $slug));
        }

        if (!empty($validated['q'])) {
            $term = $validated['q'];
            $query->where(function ($sub) use ($term) {
                $sub->where('name', 'like', "%{$term}%")
                    ->orWhere('description', 'like', "%{$term}%");
            });
        }

        if (isset($validated['min_price'])) {
            $query->where('price', '>=', (int) $validated['min_price']);
        }

        if (isset($validated['max_price'])) {
            $query->where('price', '<=', (int) $validated['max_price']);
        }

        if (!empty($validated['featured'])) {
            $query->where('is_featured', true);
        }

        match ($validated['sort'] ?? 'newest') {
            'price_asc' => $query->orderBy('price', 'asc'),
            'price_desc' => $query->orderBy('price', 'desc'),
            default => $query->latest('id'),
        };

        $paginated = $query->paginate((int) ($validated['per_page'] ?? 24));

        return response()->json([
            'data' => $paginated->getCollection()->map(fn (Product $p) => $this->presentProduct($p)),
            'meta' => [
                'current_page' => $paginated->currentPage(),
                'last_page' => $paginated->lastPage(),
                'per_page' => $paginated->perPage(),
                'total' => $paginated->total(),
            ],
        ]);
    }

    /**
     * Single active product detail by slug with up to 3 related pieces.
     */
    public function showProduct(string $slug): JsonResponse
    {
        $product = Product::query()
            ->with([
                'category:id,name_ar,name_fr,slug',
                'images' => fn ($q) => $q->orderByDesc('is_primary')->orderBy('id'),
            ])
            ->where('slug', $slug)
            ->where('is_active', true)
            ->firstOrFail();

        $related = Product::query()
            ->with([
                'category:id,name_ar,name_fr,slug',
                'images' => fn ($q) => $q->orderByDesc('is_primary')->orderBy('id'),
            ])
            ->where('is_active', true)
            ->where('category_id', $product->category_id)
            ->where('id', '!=', $product->id)
            ->limit(3)
            ->get();

        return response()->json([
            'data' => $this->presentProduct($product),
            'related' => $related->map(fn (Product $p) => $this->presentProduct($p)),
        ]);
    }

    /**
     * Cached shipping rates for all 58 Algerian wilayas.
     */
    public function shippingRates(): JsonResponse
    {
        $rates = Cache::remember('dorea:shipping_rates:v1', now()->addHours(6), function () {
            return ShippingRate::query()
                ->orderBy('wilaya_code', 'asc')
                ->get(['id', 'wilaya_code', 'wilaya_name', 'wilaya_name_ar', 'home_price', 'desk_price'])
                ->map(fn (ShippingRate $r) => [
                    'id' => $r->id,
                    'wilaya_code' => $r->wilaya_code,
                    'wilaya_name' => $r->wilaya_name,
                    'wilaya_name_ar' => $r->wilaya_name_ar,
                    'home_price' => (int) $r->home_price,
                    'desk_price' => (int) $r->desk_price,
                ])
                ->all();
        });

        return response()->json(['data' => $rates]);
    }

    /**
     * @return array<string, mixed>
     */
    private function presentProduct(Product $product): array
    {
        return [
            'id' => $product->id,
            'category_id' => $product->category_id,
            'category' => $product->category ? [
                'id' => $product->category->id,
                'name_ar' => $product->category->name_ar,
                'name_fr' => $product->category->name_fr,
                'slug' => $product->category->slug,
            ] : null,
            'name' => $product->name,
            'name_ar' => $product->name_ar,
            'name_en' => $product->name_en,
            'slug' => $product->slug,
            'description' => $product->description,
            'description_ar' => $product->description_ar,
            'price' => (int) $product->price,
            'stock' => (int) $product->stock,
            'in_stock' => $product->stock > 0,
            'variants_json' => $product->variants_json ?? [
                'colors' => [],
                'sizes' => [],
                'materials' => [],
            ],
            'is_active' => (bool) $product->is_active,
            'is_featured' => (bool) $product->is_featured,
            'images' => $product->images->map(fn ($img) => [
                'id' => $img->id,
                'image_path' => asset('storage/' . ltrim($img->image_path, '/')),
                'is_primary' => (bool) $img->is_primary,
            ]),
        ];
    }
}
