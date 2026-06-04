<?php

namespace App\Http\Controllers;

use App\Models\DaysSetting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DaysSettingController extends Controller
{
    /**
     * Display a listing of the days settings (no relationships).
     */
    public function index()
    {
        $daysSettings = DaysSetting::all();
        return response()->json($daysSettings);
    }

    /**
     * Store a newly created days setting in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'settings_id' => 'required|exists:settings,id',
            'days'        => 'required|array|size:7', // must be exactly 7 days
            'days.*.day_name' => 'required|string|max:255',
            'days.*.statut'   => 'required|boolean',
        ]);

        $settingsId = $validated['settings_id'];
        $daysData   = $validated['days'];

        DB::transaction(function () use ($settingsId, $daysData) {
            foreach ($daysData as $day) {
                DaysSetting::updateOrCreate(
                    [
                        'settings_id' => $settingsId,
                        'day_name'    => $day['day_name'],
                    ],
                    [
                        'statut'      => $day['statut'],
                    ]
                );
            }
        });

        return response()->json([
            'message' => '7 days settings stored successfully',
            'data'    => DaysSetting::where('settings_id', $settingsId)->get(),
        ], 201);
    }

    /**
     * Display the specified days setting.
     */
    public function show($id)
    {
        $daysSetting = DaysSetting::findOrFail($id);
        return response()->json($daysSetting);
    }

    /**
     * Update the specified days setting in storage.
     */
    public function update(Request $request, $id)
    {
        $daysSetting = DaysSetting::findOrFail($id);

        $validated = $request->validate([
            'day_name' => 'sometimes|required|string|max:255',
            'statut' => 'sometimes|required|boolean',
            'settings_id' => 'sometimes|required|exists:settings,id',
        ]);

        $daysSetting->update($validated);

        return response()->json([
            'message' => 'Days setting updated successfully',
            'data' => $daysSetting,
        ]);
    }

    /**
     * Remove the specified days setting from storage.
     */
    public function destroy($id)
    {
        $daysSetting = DaysSetting::findOrFail($id);
        $daysSetting->delete();

        return response()->json([
            'message' => 'Days setting deleted successfully',
        ]);
    }
}