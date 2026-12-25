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

        // More brands for sellers to choose from. No logo file: the site shows the first letter.
        // firstOrCreate, so a logo the admin adds later is never overwritten.
        $more = [
            'Alfa Romeo', 'Aston Martin', 'Bentley', 'BYD', 'Cadillac', 'Chery', 'Chevrolet', 'Chrysler',
            'Citroën', 'Cupra', 'Dacia', 'Dodge', 'DS', 'Ferrari', 'Fiat', 'Geely', 'Genesis', 'GMC',
            'Hyundai', 'Infiniti', 'Isuzu', 'Jaguar', 'Jeep', 'Kia', 'Lamborghini', 'Land Rover', 'Lexus',
            'Lotus', 'Maserati', 'Mazda', 'McLaren', 'MG', 'Mini', 'Mitsubishi', 'Nissan', 'Opel', 'Peugeot',
            'Polestar', 'Ram', 'Renault', 'Rolls-Royce', 'SEAT', 'Skoda', 'Smart', 'Subaru', 'Suzuki',
            'Volkswagen', 'Volvo',
        ];

        foreach ($more as $name) {
            Brand::firstOrCreate(['name' => $name]);
        }
    }
}
