<?php

namespace App\Http\Controllers;

use App\Models\EmailSetting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class EmailSettingController extends Controller
{
    /**
     * Display a listing of the email settings.
     */
    public function index()
    {
        $emailSettings = EmailSetting::all();
        return response()->json($emailSettings);
    }

    /**
     * Store a newly created email setting in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email|max:255',
            'password' => 'required|string|max:255',
            'host' => 'required|string|max:255',
            'max_sent' => 'required|integer|min:0',
            'username' => 'required|string|max:255',
        ]);

        // Assign logged-in user
        $validated['user_id'] = Auth::id();

        $emailSetting = EmailSetting::create($validated);

        return response()->json([
            'message' => 'Email setting created successfully',
            'data' => $emailSetting,
        ], 201);
    }

    /**
     * Display the specified email setting.
     */
    public function show($id)
    {
        $emailSetting = EmailSetting::findOrFail($id);
        return response()->json($emailSetting);
    }

    /**
     * Update the specified email setting in storage.
     */
    public function update(Request $request, $id)
    {
        $emailSetting = EmailSetting::findOrFail($id);

        $validated = $request->validate([
            'email' => 'sometimes|required|email|max:255',
            'password' => 'sometimes|required|string|max:255',
            'host' => 'sometimes|required|string|max:255',
            'max_sent' => 'sometimes|required|integer|min:0',
            'username' => 'sometimes|required|string|max:255',
        ]);

        $emailSetting->update($validated);

        return response()->json([
            'message' => 'Email setting updated successfully',
            'data' => $emailSetting,
        ]);
    }

    /**
     * Remove the specified email setting from storage.
     */
    public function destroy($id)
    {
        $emailSetting = EmailSetting::findOrFail($id);
        $emailSetting->delete();

        return response()->json([
            'message' => 'Email setting deleted successfully',
        ]);
    }
}
