<?php

namespace App\Http\Controllers;

use App\Models\Setting;
use App\Models\DaysSetting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class SettingController extends Controller
{
    private $weekDays = [
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
        'Sunday'
    ];

    /**
     * Display a listing of the settings with their days.
     */
    public function index()
    {
        $settings = Setting::with('daysSetting')->get();

        // Format response with 2D array for each setting
        $formattedSettings = $settings->map(function ($setting) {
            $dayStatusArray = $setting->daysSetting->map(function ($daySetting) {
                return [
                    'day_name' => $daySetting->day_name,
                    'statut' => $daySetting->statut
                ];
            })->toArray();

            return [
                'id' => $setting->id,
                'name' => $setting->name,
                'timeFrom' => $setting->timeFrom,
                'timeTo' => $setting->timeTo,
                'delayInSeconds' => $setting->delayInSeconds,
                'user_id' => $setting->user_id,
                'created_at' => $setting->created_at,
                'updated_at' => $setting->updated_at,
                'days_settings' => $setting->daysSetting,
                'day_status_array' => $dayStatusArray
            ];
        });

        return response()->json($formattedSettings);
    }

    /**
     * Store a newly created setting with days in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'timeFrom' => 'required|date_format:H:i:s',
            'timeTo' => 'required|date_format:H:i:s',
            'delayInSeconds' => 'required|integer|min:0',
            // Days can be provided or will default to all false
            'days' => 'sometimes|array|size:7',
            'days.*.day_name' => 'required_with:days|string|max:255',
            'days.*.statut' => 'required_with:days|boolean',
            // Or use default_statut for all days
            'default_statut' => 'sometimes|boolean'
        ]);

        $validated['user_id'] = Auth::id();

        DB::beginTransaction();

        try {
            // Create the setting first
            $setting = Setting::create([
                'name' => $validated['name'],
                'timeFrom' => $validated['timeFrom'],
                'timeTo' => $validated['timeTo'],
                'delayInSeconds' => $validated['delayInSeconds'],
                'user_id' => $validated['user_id']
            ]);

            // Prepare days data
            $daysToCreate = [];

            if (isset($validated['days']) && count($validated['days']) === 7) {
                // Use provided days
                $daysToCreate = $validated['days'];
            } else {
                // Create default days (all with same status)
                $defaultStatus = $validated['default_statut'] ?? false;
                foreach ($this->weekDays as $dayName) {
                    $daysToCreate[] = [
                        'day_name' => $dayName,
                        'statut' => $defaultStatus
                    ];
                }
            }

            // Call DaysSettingController's store method
            $daysSettingController = new DaysSettingController();
            $daysRequest = new Request([
                'settings_id' => $setting->id,
                'days' => $daysToCreate
            ]);

            // Call the store method of DaysSettingController
            $daysResponse = $daysSettingController->store($daysRequest);
            $daysResponseData = json_decode($daysResponse->getContent(), true);

            // Check if days creation was successful
            if ($daysResponse->getStatusCode() !== 201) {
                throw new \Exception('Failed to create days settings');
            }

            DB::commit();

            // Create 2D array response
            $createdDays = $daysResponseData['data'];
            $dayStatusArray = collect($createdDays)->map(function ($daySetting) {
                return [
                    'day_name' => $daySetting['day_name'],
                    'statut' => $daySetting['statut']
                ];
            })->toArray();

            return response()->json([
                'message' => 'Setting and days created successfully',
                'data' => $setting,
                'days_settings' => $createdDays,
                'day_status_array' => $dayStatusArray,
            ], 201);
        } catch (\Exception $e) {
            DB::rollback();
            return response()->json([
                'message' => 'Error creating setting and days',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified setting with its days.
     */
    public function show($id)
    {
        $setting = Setting::with('daysSetting')->findOrFail($id);

        // Create 2D array with day_name and status
        $dayStatusArray = $setting->daysSetting->map(function ($daySetting) {
            return [
                'day_name' => $daySetting->day_name,
                'statut' => $daySetting->statut
            ];
        })->toArray();

        return response()->json([
            'data' => $setting,
            'day_status_array' => $dayStatusArray
        ]);
    }

    /**
     * Update the specified setting and optionally its days.
     */
    public function update(Request $request, $id)
    {
        $setting = Setting::findOrFail($id);

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'timeFrom' => 'sometimes|required|date_format:H:i:s',
            'timeTo' => 'sometimes|required|date_format:H:i:s',
            'delayInSeconds' => 'sometimes|required|integer|min:0',
            // Optional days update
            'days' => 'sometimes|array',
            'days.*.day_name' => 'required_with:days|string|in:Monday,Tuesday,Wednesday,Thursday,Friday,Saturday,Sunday',
            'days.*.statut' => 'required_with:days|boolean',
        ]);

        DB::beginTransaction();

        try {
            // Update setting
            $setting->update([
                'name' => $validated['name'] ?? $setting->name,
                'timeFrom' => $validated['timeFrom'] ?? $setting->timeFrom,
                'timeTo' => $validated['timeTo'] ?? $setting->timeTo,
                'delayInSeconds' => $validated['delayInSeconds'] ?? $setting->delayInSeconds,
            ]);

            // Update days if provided
            if (isset($validated['days'])) {
                foreach ($validated['days'] as $dayData) {
                    DaysSetting::where('settings_id', $setting->id)
                        ->where('day_name', $dayData['day_name'])
                        ->update(['statut' => $dayData['statut']]);
                }
            }

            DB::commit();

            // Get current days for response
            $currentDays = DaysSetting::where('settings_id', $setting->id)->get();
            $dayStatusArray = $currentDays->map(function ($daySetting) {
                return [
                    'day_name' => $daySetting->day_name,
                    'statut' => $daySetting->statut
                ];
            })->toArray();

            return response()->json([
                'message' => 'Setting updated successfully',
                'data' => $setting,
                'days_settings' => $currentDays,
                'day_status_array' => $dayStatusArray
            ]);
        } catch (\Exception $e) {
            DB::rollback();
            return response()->json([
                'message' => 'Error updating setting',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Remove the specified setting and all its days from storage.
     */
    public function destroy($id)
    {
        $setting = Setting::findOrFail($id);

        DB::beginTransaction();

        try {
            // Get all days for this setting before deletion
            $daySettings = DaysSetting::where('settings_id', $setting->id)->get();

            // Delete each day using DaysSettingController's destroy method
            $daysSettingController = new DaysSettingController();
            $deletedDaysCount = 0;

            foreach ($daySettings as $daySetting) {
                $daysResponse = $daysSettingController->destroy($daySetting->id);
                if ($daysResponse->getStatusCode() === 200) {
                    $deletedDaysCount++;
                }
            }

            // Then delete the setting
            $setting->delete();

            DB::commit();

            return response()->json([
                'message' => 'Setting and related days deleted successfully',
                'deleted_days_count' => $deletedDaysCount
            ]);
        } catch (\Exception $e) {
            DB::rollback();
            return response()->json([
                'message' => 'Error deleting setting',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}