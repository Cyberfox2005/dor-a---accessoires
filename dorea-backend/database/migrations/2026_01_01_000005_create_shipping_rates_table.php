<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('shipping_rates', function (Blueprint $table) {
            $table->id();
            $table->char('wilaya_code', 2)->unique(); // '01' through '58'
            $table->string('wilaya_name', 100);
            $table->string('wilaya_name_ar', 100);
            $table->unsignedInteger('home_price'); // Home delivery fee in DZD
            $table->unsignedInteger('desk_price'); // Stop-Desk pickup fee in DZD
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('shipping_rates');
    }
};
