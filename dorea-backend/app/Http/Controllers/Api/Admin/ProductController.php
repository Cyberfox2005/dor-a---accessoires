<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreProductRequest;
use App\Http\Requests\UpdateProductRequest;
use App\Models\Product;
use App\Models\ProductImage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    /**
     * List all products (active and hidden) for admin inventory management.
     */
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'category_id' => ['nullable', 'integer', 'exists:categories,id'],
            'q' => ['nullable', 'string', 'max:100'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $query = Product::query()
            ->with([
                'category:id,name_ar,name_fr,slug',
                'images' => fn ($q) => $q->orderByDesc('is_primary')->orderBy('id'),
            ])
            ->latest('id');

        if (!empty($validated['category_id'])) {
            $query->where('category_id', (int) $validated['category_id']);
        }
        if (!empty($validated['q'])) {
            $term = $validated['q'];
            $query->where('name', 'like', "%{$term}%");
        }
        if (array_key_exists('is_active', $validated)) {
            $query->where('is_active', (bool) $validated['is_active']);
        }

        $products = $query->get()->map(fn (Product $p) => $this->present($p));

        return response()->json(['data' => $products]);
    }

    /**
     * Create a product and store any uploaded images on the public disk (`storage:link`).
     */
    public function store(StoreProductRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $product = DB::transaction(function () use ($request, $validated): Product {
            $slug = $validated['slug'] ?? $this->generateUniqueSlug($validated['name']);

            $product = Product::query()->create([
                'category_id' => (int) $validated['category_id'],
                'name' => $validated['name'],
                'name_ar' => $validated['name_ar'] ?? null,
                'name_en' => $validated['name_en'] ?? null,
                'slug' => $slug,
                'description' => $validated['description'] ?? null,
                'description_ar' => $validated['description_ar'] ?? null,
                'price' => (int) $validated['price'],
                'stock' => (int) $validated['stock'],
                'variants_json' => $validated['variants_json'] ?? [
                    'colors' => [],
                    'sizes' => [],
                    'materials' => [],
                ],
                'is_active' => (bool) ($validated['is_active'] ?? true),
                'is_featured' => (bool) ($validated['is_featured'] ?? false),
            ]);

            if ($request->hasFile('images')) {
                foreach ($request->file('images') as $index => $file) {
                    $path = $file->store('products', 'public');
                    ProductImage::query()->create([
                        'product_id' => $product->id,
                        'image_path' => $path,
                        'is_primary' => $index === 0,
                    ]);
                }
            }

            return $product->load(['category:id,name_ar,name_fr,slug', 'images']);
        });

        return response()->json([
            'message' => 'Product created successfully.',
            'data' => $this->present($product),
        ], 201);
    }

    /**
     * Update product fields without overwriting unrelated columns.
     */
    public function update(UpdateProductRequest $request, Product $product): JsonResponse
    {
        $product->fill($request->validated());
        $product->save();

        $product->load([
            'category:id,name_ar,name_fr,slug',
            'images' => fn ($q) => $q->orderByDesc('is_primary')->orderBy('id'),
        ]);

        return response()->json([
            'message' => 'Product updated successfully.',
            'data' => $this->present($product),
        ]);
    }

    /**
     * Toggle storefront visibility (`is_active`) quickly.
     */
    public function toggleActive(Product $product): JsonResponse
    {
        $product->update([
            'is_active' => !$product->is_active,
        ]);

        return response()->json([
            'message' => $product->is_active ? 'Product activated.' : 'Product hidden.',
            'data' => [
                'id' => $product->id,
                'is_active' => (bool) $product->is_active,
            ],
        ]);
    }

    /**
     * Upload one or more gallery images to `storage/app/public/products`.
     */
    public function uploadImages(Request $request, Product $product): JsonResponse
    {
        $request->validate([
            'images' => ['required', 'array', 'min:1', 'max:6'],
            'images.*' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
        ]);

        $hasPrimary = $product->images()->where('is_primary', true)->exists();
        $created = [];

        foreach ($request->file('images') as $index => $file) {
            $path = $file->store('products', 'public');
            $image = ProductImage::query()->create([
                'product_id' => $product->id,
                'image_path' => $path,
                'is_primary' => !$hasPrimary && $index === 0,
            ]);
            $created[] = [
                'id' => $image->id,
                'image_path' => asset('storage/' . ltrim($image->image_path, '/')),
                'is_primary' => (bool) $image->is_primary,
            ];
        }

        return response()->json([
            'message' => 'Images uploaded successfully.',
            'data' => $created,
        ], 201);
    }

    /**
     * Delete a single product image from storage and database.
     */
    public function deleteImage(ProductImage $image): JsonResponse
    {
        $productId = $image->product_id;
        $wasPrimary = (bool) $image->is_primary;

        Storage::disk('public')->delete($image->image_path);
        $image->delete();

        if ($wasPrimary) {
            ProductImage::query()
                ->where('product_id', $productId)
                ->orderBy('id')
                ->first()
                ?->update(['is_primary' => true]);
        }

        return response()->json(['message' => 'Image deleted.']);
    }

    /**
     * Soft-delete a product while cleaning up or preserving historical order references.
     */
    public function destroy(Product $product): JsonResponse
    {
        $product->delete();

        return response()->json(['message' => 'Product deleted.']);
    }

    private function generateUniqueSlug(string $name): string
    {
        $base = Str::slug($name) ?: 'piece';
        $slug = $base;
        $suffix = 1;

        while (Product::withTrashed()->where('slug', $slug)->exists()) {
            $slug = "{$base}-{$suffix}";
            $suffix++;
        }

        return $slug;
    }

    /**
     * @return array<string, mixed>
     */
    private function present(Product $product): array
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
            'variants_json' => $product->variants_json ?? [
                'colors' => [],
                'sizes' => [],
                'materials' => [],
            ],
            'is_active' => (bool) $product->is_active,
            'is_featured' => (bool) $product->is_featured,
            'images' => $product->images->map(fn (ProductImage $img) => [
                'id' => $img->id,
                'image_path' => asset('storage/' . ltrim($img->image_path, '/')),
                'is_primary' => (bool) $img->is_primary,
            ]),
        ];
    }
}
