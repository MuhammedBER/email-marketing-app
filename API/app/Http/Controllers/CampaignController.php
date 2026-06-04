<?php

namespace App\Http\Controllers;

use App\Models\Campaign;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Auth;

class CampaignController extends Controller
{
    /**
     * Display a listing of the campaigns with their relationships.
     */
    public function index()
    {
        // Eager load relationships to prevent N+1 issues
        $campaigns = Campaign::with(['template', 'leads', 'emailSettings', 'settings'])->latest()->get();
        return response()->json($campaigns);
    }

    /**
     * Store a newly created campaign in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'statut' => ['required', Rule::in(['completed', 'drafted', 'running'])],
            'id_template' => 'required|exists:templates,id',
            'settings_id' => 'required|exists:settings,id',
            'lead_ids' => 'required|array',
            'lead_ids.*' => 'exists:leads,id',
            'email_settings_ids' => 'required|array',
            'email_settings_ids.*' => 'exists:email_settings,id',
        ]);

        // Prepare data for campaign creation, including the user ID
        $campaignData = $request->only(['name', 'statut', 'id_template', 'settings_id']);
        $campaignData['id_user'] = $request->user()->id;

        // Create the campaign
        $campaign = Campaign::create($campaignData);

        // Attach the many-to-many relationships from the validated data
        $campaign->leads()->attach($validated['lead_ids']);
        $campaign->emailSettings()->attach($validated['email_settings_ids']);

        return response()->json([
            'message' => 'Campaign created successfully',
            'data' => $campaign->load(['template', 'leads', 'emailSettings', 'settings'])
        ], 201);
    }

    /**
     * Display the specified campaign with relationships.
     */
    public function show($id)
    {
        $campaign = Campaign::with(['template', 'leads', 'emailSettings', 'settings'])->findOrFail($id);
        return response()->json($campaign);
    }

    /**
     * Update the specified campaign in storage.
     */
    public function update(Request $request, $id)
    {
        $campaign = Campaign::findOrFail($id);

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'statut' => ['sometimes', 'required', Rule::in(['completed', 'drafted', 'running'])],
            'id_template' => 'sometimes|required|exists:templates,id',
            'settings_id' => 'sometimes|required|exists:settings,id',
            'lead_ids' => 'sometimes|required|array',
            'lead_ids.*' => 'exists:leads,id',
            'email_settings_ids' => 'sometimes|required|array',
            'email_settings_ids.*' => 'exists:email_settings,id',
        ]);

        // Update the campaign's direct attributes
        $campaign->update($request->only(['name', 'statut', 'id_template', 'settings_id']));

        // Sync the many-to-many relationships
        if ($request->has('lead_ids')) {
            $campaign->leads()->sync($validated['lead_ids']);
        }
        if ($request->has('email_settings_ids')) {
            $campaign->emailSettings()->sync($validated['email_settings_ids']);
        }

        return response()->json([
            'message' => 'Campaign updated successfully',
            'data' => $campaign->load(['template', 'leads', 'emailSettings', 'settings'])
        ]);
    }

    /**
     * Remove the specified campaign from storage.
     */
    public function destroy($id)
    {
        $campaign = Campaign::findOrFail($id);

        // Detach relationships before deleting
        $campaign->leads()->detach();
        $campaign->emailSettings()->detach();
        $campaign->delete();

        return response()->json(['message' => 'Campaign deleted successfully']);
    }
}