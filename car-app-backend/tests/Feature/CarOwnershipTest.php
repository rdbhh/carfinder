<?php

namespace Tests\Feature;

use App\Models\Brand;
use App\Models\CarModel;
use App\Models\User;
use Database\Seeders\BrandSeeder;
use Database\Seeders\CarModelSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CarOwnershipTest extends TestCase
{
    use RefreshDatabase;

    private Brand $brand;

    protected function setUp(): void
    {
        parent::setUp();
        $this->brand = Brand::create(['name' => 'BMW']);
    }

    private function actAs(string $role): User
    {
        $user = User::factory()->create();
        $user->forceFill(['role' => $role])->save();
        Sanctum::actingAs($user);

        return $user;
    }

    private function carOf(?User $owner): CarModel
    {
        $car = new CarModel(['brand_id' => $this->brand->id, 'name' => 'X5']);
        $car->user_id = $owner?->id;
        $car->save();

        return $car;
    }

    public function test_guests_and_visitors_cannot_change_cars(): void
    {
        $car = $this->carOf(null);
        $new = ['brand_id' => $this->brand->id, 'name' => 'X3'];

        $this->postJson('/api/models', $new)->assertUnauthorized();
        $this->deleteJson("/api/models/{$car->id}")->assertUnauthorized();

        $this->actAs(User::VISITOR);
        $this->postJson('/api/models', $new)->assertForbidden();
        $this->putJson("/api/models/{$car->id}", $new)->assertForbidden();
        $this->deleteJson("/api/models/{$car->id}")->assertForbidden();
        $this->getJson('/api/my/models')->assertForbidden();
        $this->postJson('/api/brands', ['name' => 'Fiat'])->assertForbidden();

        $this->assertSame(1, CarModel::count());
    }

    public function test_a_sellers_car_is_on_the_site_right_away_and_belongs_to_them(): void
    {
        $seller = $this->actAs(User::SELLER);
        $other = User::factory()->create();

        $id = $this->postJson('/api/models', [
            'brand_id' => $this->brand->id,
            'name' => 'M3',
            'user_id' => $other->id, // ignored
        ])->assertCreated()->json('data.id');

        $this->assertSame($seller->id, CarModel::find($id)->user_id);
        $this->getJson('/api/models')->assertJsonPath('data.0.name', 'M3');
        $this->getJson("/api/models/{$id}")
            ->assertJsonPath('data.seller.name', $seller->name)
            ->assertJsonMissingPath('data.seller.email');
    }

    public function test_sellers_manage_only_their_own_cars(): void
    {
        $theirs = $this->carOf(User::factory()->create());
        $catalogue = $this->carOf(null);
        $seller = $this->actAs(User::SELLER);
        $mine = $this->carOf($seller);

        foreach ([$theirs, $catalogue] as $car) {
            $this->putJson("/api/models/{$car->id}", ['name' => 'Hacked'])->assertForbidden();
            $this->deleteJson("/api/models/{$car->id}")->assertForbidden();
        }

        $this->getJson('/api/my/models')->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $mine->id);
        $this->putJson("/api/models/{$mine->id}", ['name' => 'X6'])->assertOk()->assertJsonPath('data.name', 'X6');
        $this->deleteJson("/api/models/{$mine->id}")->assertOk();
        $this->postJson('/api/brands', ['name' => 'Fiat'])->assertForbidden();
        $this->assertSame(2, CarModel::count());
    }

    public function test_seller_pictures_are_uploaded_and_cannot_point_at_other_files(): void
    {
        Storage::fake('public');
        $this->actAs(User::SELLER);
        $new = ['brand_id' => $this->brand->id, 'name' => 'M3'];

        $this->postJson('/api/models', $new + ['image' => '/storage/cars/someone-else.jpg'])->assertStatus(422);

        // a real 1x1 PNG, so this doesn't need the GD extension
        $png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==');
        $id = $this->post('/api/models', $new + ['image_file' => UploadedFile::fake()->createWithContent('car.png', $png)])
            ->assertCreated()->json('data.id');

        $path = substr(CarModel::find($id)->getRawOriginal('image'), strlen('/storage/'));
        Storage::disk('public')->assertExists($path);

        $this->deleteJson("/api/models/{$id}")->assertOk();
        Storage::disk('public')->assertMissing($path);
    }

    public function test_admins_manage_every_car_and_brands(): void
    {
        $theirs = $this->carOf(User::factory()->create());
        $this->actAs(User::ADMIN);

        $this->postJson('/api/brands', ['name' => 'Fiat'])->assertCreated();
        $this->putJson("/api/models/{$theirs->id}", ['name' => 'X7'])->assertOk();
        $this->assertNotNull($theirs->fresh()->user_id); // still the seller's car

        $id = $this->postJson('/api/models', ['brand_id' => $this->brand->id, 'name' => 'i4'])->assertCreated()->json('data.id');
        $this->assertNull(CarModel::find($id)->user_id);

        $this->deleteJson("/api/models/{$theirs->id}")->assertOk();
    }

    public function test_seeding_again_leaves_sellers_cars_alone(): void
    {
        $car = $this->carOf(User::factory()->create()); // a "BMW X5", like one in the catalogue
        $this->seed([BrandSeeder::class, CarModelSeeder::class]);
        $this->seed(CarModelSeeder::class);

        $this->assertNull($car->fresh()->price_min);
        $this->assertSame(33, CarModel::count());
    }
}
