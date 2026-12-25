<?php

namespace Database\Seeders;

use App\Models\Brand;
use App\Models\CarModel;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class CarModelSeeder extends Seeder
{
    /**
     * Sample catalogue. Prices (USD) and specs are approximate and for demo purposes only.
     *
     * Pictures are expected at car-app-frontend/public/cars/<brand>-<model>.jpg
     * (for example bmw-x5.jpg). A car without a picture shows a styled placeholder,
     * and pictures can also be uploaded from the admin page.
     *
     * Safe to run more than once (no duplicates).
     */
    public function run(): void
    {
        // name, year, fuel, body type, hp, seats, transmission, min price, max price, description
        $catalogue = [
            'BMW' => [
                ['X5', 2023, 'Diesel', 'SUV', 340, 5, 'Automatic', 65000, 95000, 'A large premium SUV that mixes family space with sporty handling and a refined cabin.'],
                ['3 Series', 2023, 'Gasoline', 'Sedan', 255, 5, 'Automatic', 45000, 60000, 'The classic compact sports sedan, known for sharp steering and a balanced chassis.'],
                ['7 Series', 2022, 'Diesel', 'Sedan', 340, 5, 'Automatic', 100000, 130000, 'BMW\'s flagship luxury sedan with a quiet, tech-filled cabin and effortless power.'],
                ['M4', 2023, 'Gasoline', 'Coupe', 473, 4, 'Automatic', 78000, 95000, 'A high-performance coupe with a twin-turbo straight-six built for track days and fast roads.'],
            ],
            'Audi' => [
                ['A4', 2023, 'Gasoline', 'Sedan', 201, 5, 'Automatic', 42000, 55000, 'A comfortable and well-built compact sedan with quattro all-wheel-drive available.'],
                ['Q5', 2023, 'Diesel', 'SUV', 201, 5, 'Automatic', 46000, 62000, 'A practical mid-size SUV that is easy to drive every day and feels premium inside.'],
                ['A6', 2022, 'Diesel', 'Sedan', 261, 5, 'Automatic', 58000, 75000, 'A relaxed executive sedan with excellent refinement and a long list of driver aids.'],
                ['e-tron GT', 2023, 'Electric', 'Sedan', 523, 4, 'Automatic', 105000, 145000, 'A low, wide electric grand tourer with fast charging and supercar-level acceleration.'],
            ],
            'Mercedes' => [
                ['C-Class', 2023, 'Gasoline', 'Sedan', 255, 5, 'Automatic', 47000, 62000, 'A scaled-down S-Class feel: elegant design, a big touchscreen and a smooth ride.'],
                ['GLE', 2023, 'Diesel', 'SUV', 362, 5, 'Automatic', 62000, 90000, 'A roomy luxury SUV with strong engines, air suspension and a hushed cabin.'],
                ['E-Class', 2022, 'Diesel', 'Sedan', 191, 5, 'Automatic', 60000, 80000, 'The long-distance favourite: comfortable seats, frugal diesel and clever safety tech.'],
                ['EQS', 2023, 'Electric', 'Sedan', 516, 5, 'Automatic', 105000, 130000, 'Mercedes\' electric flagship, with a huge range, a Hyperscreen dash and a calm ride.'],
            ],
            'Tesla' => [
                ['Model 3', 2023, 'Electric', 'Sedan', 283, 5, 'Automatic', 40000, 55000, 'The affordable electric sedan: quick, efficient and covered by a large charging network.'],
                ['Model S', 2023, 'Electric', 'Sedan', 670, 5, 'Automatic', 75000, 100000, 'A long-range electric liftback with astonishing acceleration and lots of storage.'],
                ['Model X', 2022, 'Electric', 'SUV', 670, 7, 'Automatic', 80000, 110000, 'A family-sized electric SUV with falcon-wing doors and room for up to seven.'],
                ['Model Y', 2023, 'Electric', 'SUV', 299, 5, 'Automatic', 45000, 60000, 'A practical electric crossover with a big boot and one of the best efficiency figures around.'],
            ],
            'Toyota' => [
                ['Corolla', 2023, 'Gasoline', 'Sedan', 169, 5, 'Automatic', 22000, 28000, 'A dependable, low-cost compact known for reliability and very low running costs.'],
                ['RAV4', 2023, 'Hybrid', 'SUV', 219, 5, 'Automatic', 29000, 40000, 'The world\'s best-selling SUV, with a smooth hybrid system and plenty of space.'],
                ['Camry', 2022, 'Gasoline', 'Sedan', 203, 5, 'Automatic', 28000, 38000, 'A comfortable mid-size sedan that\'s easy to live with and holds its value well.'],
                ['Supra', 2023, 'Gasoline', 'Coupe', 382, 2, 'Automatic', 45000, 60000, 'A rear-wheel-drive sports coupe with a turbocharged straight-six and sharp handling.'],
            ],
            'Porsche' => [
                ['911', 2023, 'Gasoline', 'Coupe', 379, 4, 'Automatic', 115000, 230000, 'The iconic rear-engined sports car, usable every day and thrilling on a twisty road.'],
                ['Cayenne', 2023, 'Gasoline', 'SUV', 348, 5, 'Automatic', 75000, 110000, 'A sports car in an SUV body: strong engines, sharp steering and a practical cabin.'],
                ['Taycan', 2023, 'Electric', 'Sedan', 402, 4, 'Automatic', 90000, 185000, 'Porsche\'s all-electric sports sedan with 800-volt fast charging and great handling.'],
                ['Macan', 2023, 'Gasoline', 'SUV', 261, 5, 'Automatic', 62000, 85000, 'A compact SUV that is among the most fun to drive in its class.'],
            ],
            'Ford' => [
                ['Mustang', 2023, 'Gasoline', 'Coupe', 480, 4, 'Manual', 31000, 55000, 'The American pony car: a rumbling V8, rear-wheel drive and unmistakable styling.'],
                ['F-150', 2023, 'Gasoline', 'Truck', 400, 5, 'Automatic', 35000, 80000, 'America\'s best-selling pickup, with strong towing and many cab and bed options.'],
                ['Explorer', 2023, 'Gasoline', 'SUV', 300, 7, 'Automatic', 37000, 55000, 'A three-row family SUV with a spacious interior and confident towing ability.'],
                ['Mustang Mach-E', 2023, 'Electric', 'SUV', 266, 5, 'Automatic', 43000, 60000, 'A sporty electric crossover with up to roughly 300 miles of range.'],
            ],
            'Honda' => [
                ['Civic', 2023, 'Gasoline', 'Sedan', 158, 5, 'Automatic', 23000, 30000, 'A fun and efficient compact with a roomy cabin and a reputation for lasting.'],
                ['Accord', 2023, 'Hybrid', 'Sedan', 204, 5, 'Automatic', 28000, 39000, 'A spacious mid-size sedan whose hybrid version is both quick and very efficient.'],
                ['CR-V', 2023, 'Hybrid', 'SUV', 204, 5, 'Automatic', 29000, 39000, 'A practical, comfortable compact SUV that is popular with families.'],
                ['Pilot', 2023, 'Gasoline', 'SUV', 285, 8, 'Automatic', 38000, 52000, 'A three-row SUV with room for up to eight and a smooth V6.'],
            ],
        ];

        foreach ($catalogue as $brandName => $cars) {
            $brand = Brand::where('name', $brandName)->first();

            if (!$brand) {
                continue;
            }

            foreach ($cars as [$name, $year, $fuel, $bodyType, $hp, $seats, $gearbox, $min, $max, $description]) {
                CarModel::updateOrCreate(
                    // user_id null: never touch a seller's car that has the same name
                    ['brand_id' => $brand->id, 'name' => $name, 'user_id' => null],
                    [
                        'year' => $year,
                        'fuel' => $fuel,
                        'body_type' => $bodyType,
                        'horsepower' => $hp,
                        'seats' => $seats,
                        'transmission' => $gearbox,
                        'description' => $description,
                        'price_min' => $min,
                        'price_max' => $max,
                        'image' => '/cars/' . Str::slug("{$brandName} {$name}") . '.jpg',
                    ]
                );
            }
        }
    }
}
