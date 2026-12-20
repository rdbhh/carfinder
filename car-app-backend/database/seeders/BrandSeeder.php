<?php

namespace Database\Seeders;

use App\Models\Brand;
use Illuminate\Database\Seeder;

class BrandSeeder extends Seeder
{
    /**
     * Run the database seeds. Safe to run more than once (no duplicates).
     */
    public function run(): void
    {
        $brands = [
            'BMW' => 'bmw.png',
            'Audi' => 'audi.png',
            'Mercedes' => 'mercedes.png',
            'Tesla' => 'tesla.png',
            'Toyota' => 'toyota.png',
            'Porsche' => 'porsche.png',
            'Ford' => 'ford.png',
            'Honda' => 'honda.png',
        ];

        foreach ($brands as $name => $logo) {
            Brand::updateOrCreate(['name' => $name], ['logo' => $logo]);
        }
    }
}
