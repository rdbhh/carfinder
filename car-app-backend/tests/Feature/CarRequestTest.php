<?php

namespace Tests\Feature;

use App\Models\Brand;
use App\Models\CarModel;
use App\Models\CarRequest;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CarRequestTest extends TestCase
{
    use RefreshDatabase;

    private const QUESTION = ['type' => 'contact', 'name' => 'Sam', 'email' => 'sam@example.com', 'message' => 'Is it available?'];

    private function user(string $role): User
    {
        $user = User::factory()->create();
        $user->forceFill(['role' => $role])->save();

        return $user;
    }

    private function carOf(?User $owner, string $name): CarModel
    {
        $car = new CarModel(['brand_id' => Brand::firstOrCreate(['name' => 'BMW'])->id, 'name' => $name]);
        $car->user_id = $owner?->id;
        $car->save();

        return $car;
    }

    public function test_a_seller_sees_requests_for_their_own_cars_and_the_admin_sees_all(): void
    {
        $seller = $this->user(User::SELLER);
        $other = $this->user(User::SELLER);
        foreach ([[$seller, 'X1'], [$other, 'X2'], [null, 'X3']] as [$owner, $name]) {
            $this->postJson("/api/models/{$this->carOf($owner, $name)->id}/requests", self::QUESTION)
                ->assertCreated()->assertJsonPath('data', null);
        }

        Sanctum::actingAs($seller);
        $this->getJson('/api/requests')->assertOk()->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.car_name', 'BMW X1')->assertJsonPath('data.0.email', 'sam@example.com');

        Sanctum::actingAs($this->user(User::ADMIN));
        $this->getJson('/api/requests')->assertOk()->assertJsonCount(3, 'data')
            ->assertJsonPath('data.0.car_name', 'BMW X3')->assertJsonPath('data.0.seller', null)
            ->assertJsonPath('data.2.seller.name', $seller->name)->assertJsonMissingPath('data.2.seller.email');
    }

    public function test_guests_and_visitors_cannot_read_requests(): void
    {
        $this->getJson('/api/requests')->assertUnauthorized();
        Sanctum::actingAs($this->user(User::VISITOR));
        $this->getJson('/api/requests')->assertForbidden();
    }

    public function test_the_fields_are_checked(): void
    {
        $url = "/api/models/{$this->carOf(null, 'X5')->id}/requests";

        $this->postJson($url, ['type' => 'contact'])->assertStatus(422)->assertJsonValidationErrors(['name', 'email', 'message']);
        $this->postJson($url, ['type' => 'other', 'email' => 'nope', 'phone' => 'call me'] + self::QUESTION)
            ->assertStatus(422)->assertJsonValidationErrors(['type', 'email', 'phone']);
        $this->postJson($url, ['type' => 'test_drive', 'preferred_date' => '2020-01-01'] + self::QUESTION)
            ->assertStatus(422)->assertJsonValidationErrors(['preferred_date']);
        $this->postJson('/api/models/999/requests', self::QUESTION)->assertNotFound();
        $this->assertSame(0, CarRequest::count());
    }

    public function test_a_test_drive_needs_no_message_and_a_question_keeps_no_date(): void
    {
        $url = "/api/models/{$this->carOf(null, 'X5')->id}/requests";
        $day = now()->addDays(3)->format('Y-m-d');

        $this->postJson($url, ['type' => 'test_drive', 'message' => '', 'preferred_date' => $day] + self::QUESTION)->assertCreated();
        $this->postJson($url, ['preferred_date' => $day, 'seller_id' => $this->user(User::SELLER)->id] + self::QUESTION)->assertCreated();

        [$drive, $question] = CarRequest::orderBy('id')->get()->all();
        $this->assertSame($day, $drive->preferred_date->format('Y-m-d'));
        $this->assertNull($question->preferred_date);
        $this->assertNull($question->seller_id);
    }

    public function test_requests_survive_when_the_car_is_deleted(): void
    {
        $seller = $this->user(User::SELLER);
        $car = $this->carOf($seller, 'X5');
        $this->postJson("/api/models/{$car->id}/requests", self::QUESTION)->assertCreated();
        $car->delete();

        Sanctum::actingAs($seller);
        $this->getJson('/api/requests')->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.car_name', 'BMW X5')->assertJsonPath('data.0.car_model_id', null);
    }

    public function test_sending_many_requests_is_slowed_down(): void
    {
        $url = "/api/models/{$this->carOf(null, 'X5')->id}/requests";
        for ($i = 0; $i < 5; $i++) {
            $this->postJson($url, self::QUESTION)->assertCreated();
        }
        $this->postJson($url, self::QUESTION)->assertStatus(429);
    }
}
