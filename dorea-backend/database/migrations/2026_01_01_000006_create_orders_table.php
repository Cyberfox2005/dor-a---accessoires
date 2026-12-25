<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('reference', 32)->unique(); // e.g. DOR-20261224-1042
            $table->string('customer_name', 120);
            $table->string('phone', 20);
            $table->string('wilaya_code', 2);
            $table->string('wilaya', 100);
            $table->string('commune', 100);
            $table->string('address', 255);
            $table->enum('delivery_type', ['home', 'desk']);
            $table->text('notes')->nullable();
            $table->unsignedInteger('shipping_cost');
            $table->unsignedInteger('total_amount');
            $table->enum('status', [
                'Pending',
                'Confirmed',
                'Shipped',
                'Delivered',
                'Cancelled',
            ])->default('Pending');
            $table->timestamps();

            $table->index(['status', 'created_at']);
            $table->index('phone');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
