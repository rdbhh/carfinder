<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('car_requests', function (Blueprint $table) {
            $table->id();
            // The request outlives the car, so nobody loses a customer's details when a car is deleted
            $table->foreignId('car_model_id')->nullable()->constrained()->nullOnDelete();
            $table->string('car_name', 520);
            // The seller who posted the car. Null = catalogue car, only the admin sees the request.
            $table->foreignId('seller_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('type', 20);
            $table->string('name');
            $table->string('email');
            $table->string('phone', 30)->nullable();
            $table->date('preferred_date')->nullable();
            $table->text('message')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('car_requests');
    }
};
