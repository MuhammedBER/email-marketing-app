<?php

namespace App\Http\Controllers;

use App\Models\Lead;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\EmailLead;
use Illuminate\Support\Facades\DB;

class LeadController extends Controller
{
    /**
     * Display a listing of the leads.
     */
    public function index()
    {
        $user = Auth::user();
        $leads = $user->leads;

        return response()->json($leads);
    }

    /**
     * Store a newly created lead in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
        ]);

        // Automatically set user_id from authenticated user
        $validated['user_id'] = Auth::id();

        $lead = Lead::create($validated);

        return response()->json([
            'message' => 'Lead created successfully',
            'data' => $lead,
        ], 201);
    }

    /**
     * Display the specified lead.
     */
    public function show($id)
    {
        $lead = Lead::findOrFail($id);
        return response()->json($lead);
    }

    /**
     * Update the specified lead in storage.
     */
    public function update(Request $request, $id)
    {
        $lead = Lead::findOrFail($id);

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
        ]);

        $lead->update($validated);

        return response()->json([
            'message' => 'Lead updated successfully',
            'data' => $lead,
        ]);
    }

    /**
     * Remove the specified lead from storage.
     */
    public function destroy($id)
    {
        try {
            DB::beginTransaction();

            $lead = Lead::findOrFail($id);

            // Delete all associated email leads first
            $deletedEmailsCount = EmailLead::where('lead_id', $id)->delete();

            // Delete the lead
            $lead->delete();

            DB::commit();

            return response()->json([
                'message' => 'Lead deleted successfully',
                'deleted_emails_count' => $deletedEmailsCount,
            ]);
        } catch (\Exception $e) {
            DB::rollback();
            return response()->json([
                'error' => 'Failed to delete lead',
                'message' => $e->getMessage()
            ], 500);
        }
    }
}