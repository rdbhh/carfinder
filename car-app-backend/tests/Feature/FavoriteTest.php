<?php

namespace Tests\Feature;

use App\Models\Brand;
use App\Models\CarModel;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class FavoriteTest extends TestCase
{
    use RefreshDatabase;

    /** @return list<int> */
    private function cars(int $count): array
    {
        $brand = Brand::firstOrCreate(['name' => 'BMW']);

        return array_map(fn ($n) => CarModel::create(['brand_id' => $brand->id, 'name' => "X{$n}"])->id, range(1, $count));
    }

    public function test_guests_have_no_account_favorites(): void
    {
        $this->getJson('/api/favorites')->assertUnauthorized();
        $this->postJson('/api/favorites', ['ids' => $this->cars(1)])->assertUnauthorized();
        $this->deleteJson('/api/favorites/1')->assertUnauthorized();
        $this->deleteJson('/api/favorites')->assertUnauthorized();
    }

    public function test_favorites_are_added_once_in_order_and_removed(): void
    {
        [$a, $b, $c] = $this->cars(3);
        Sanctum::actingAs(User::factory()->create());

        $this->getJson('/api/favorites')->assertOk()->assertJsonPath('data', []);
        $this->postJson('/api/favorites', ['ids' => [$c, $a]])->assertOk()->assertJsonPath('data', [$c, $a]);
        // already saved, repeated and unknown cars are skipped
        $this->postJson('/api/favorites', ['ids' => [$a, $b, $b, 999]])->assertOk()->assertJsonPath('data', [$c, $a, $b]);

        $this->deleteJson("/api/favorites/{$a}")->assertOk()->assertJsonPath('data', [$c, $b]);
        $this->deleteJson('/api/favorites/999')->assertOk()->assertJsonPath('data', [$c, $b]);
        $this->deleteJson('/api/favorites')->assertOk()->assertJsonPath('data', []);
    }

    public function test_accounts_do_not_share_favorites(): void
    {
        [$a, $b] = $this->cars(2);
        [$sam, $kim] = User::factory()->count(2)->create()->all();
        $sam->favorites()->attach([$a, $b]);
        $kim->favorites()->attach($a);

        Sanctum::actingAs($kim);
        $this->getJson('/api/favorites')->assertJsonPath('data', [$a]);
        $this->deleteJson('/api/favorites')->assertOk();

        $this->assertSame(2, $sam->favorites()->count());
    }

    public function test_a_deleted_car_leaves_the_list(): void
    {
        [$a, $b] = $this->cars(2);
        $user = User::factory()->create();
        $user->favorites()->attach([$a, $b]);
        CarModel::find($a)->delete();

        Sanctum::actingAs($user);
        $this->getJson('/api/favorites')->assertJsonPath('data', [$b]);
    }

    public function test_the_ids_are_checked(): void
    {
        Sanctum::actingAs(User::factory()->create());
        $this->postJson('/api/favorites', [])->assertStatus(422);
        $this->postJson('/api/favorites', ['ids' => ['abc']])->assertStatus(422);
    }
}
