<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')
                ->constrained('categories')
                ->cascadeOnUpdate()
                ->restrictOnDelete();
            $table->string('name', 150);
            $table->string('name_ar', 150)->nullable();
            $table->string('name_en', 150)->nullable();
            $table->string('slug', 170)->unique();
            $table->text('description')->nullable();
            $table->text('description_ar')->nullable();
            $table->unsignedInteger('price'); // Stored in whole DZD (no floating point drift)
            $table->unsignedInteger('stock')->default(0);
            $table->json('variants_json')->nullable(); // { colors: [], sizes: [], materials: [] }
            $table->boolean('is_active')->default(true);
            $table->boolean('is_featured')->default(false);
            $table->timestamps();
            $table->softDeletes();

            $table->index(['category_id', 'is_active']);
            $table->index('price');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
