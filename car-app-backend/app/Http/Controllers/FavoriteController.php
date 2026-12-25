<?php

namespace App\Http\Controllers;

use App\Models\CarModel;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/** The logged-in account's favorite cars. Every answer is the full list of car ids, oldest first. */
class FavoriteController extends Controller
{
    public function index(Request $request)
    {
        return $this->ids($request->user());
    }

    /** Add one or more cars. Ones already saved, or that no longer exist, are skipped. */
    public function store(Request $request)
    {
        $data = $request->validate([
            'ids' => 'required|array|max:1000',
            'ids.*' => 'integer',
        ]);

        $user = $request->user();
        $existing = CarModel::whereIn('id', $data['ids'])->pluck('id')->all();
        $rows = collect($data['ids'])->map(fn ($id) => (int) $id)->unique()->intersect($existing)
            ->map(fn (int $id) => ['user_id' => $user->id, 'car_model_id' => $id])->values()->all();

        // "ignore" keeps this safe when two devices save the same car at the same moment
        DB::table('favorites')->insertOrIgnore($rows);

        return $this->ids($user);
    }

    public function destroy(Request $request, $id)
    {
        $request->user()->favorites()->detach((int) $id);

        return $this->ids($request->user());
    }

    public function clear(Request $request)
    {
        $request->user()->favorites()->detach();

        return $this->ids($request->user());
    }

    private function ids(User $user)
    {
        $ids = $user->favorites()->orderBy('favorites.id')->pluck('car_models.id');

        return $this->successResponse($ids, 'Favorites retrieved successfully');
    }
}
