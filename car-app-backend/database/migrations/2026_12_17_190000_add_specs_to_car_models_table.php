<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('car_models', function (Blueprint $table) {
            $table->string('body_type')->nullable();
            $table->unsignedSmallInteger('horsepower')->nullable();
            $table->unsignedTinyInteger('seats')->nullable();
            $table->string('transmission')->nullable();
            $table->text('description')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('car_models', function (Blueprint $table) {
            $table->dropColumn(['body_type', 'horsepower', 'seats', 'transmission', 'description']);
        });
    }
};
