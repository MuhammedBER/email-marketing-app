<?php

namespace App\Http\Controllers;

use App\Models\EmailLead;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class EmailLeadController extends Controller
{
    /**
     * Display a listing of the email leads.
     * Optionally filter by lead_id if provided as query parameter
     */
    public function index(Request $request)
    {
        $query = EmailLead::query();

        // Filter by lead_id if provided
        if ($request->has('lead_id') && $request->lead_id) {
            $query->where('lead_id', $request->lead_id);
        }

        $emailLeads = $query->get();

        return response()->json([
            'data' => $emailLeads,
            'count' => $emailLeads->count(),
            'lead_id' => $request->lead_id ?? 'all'
        ]);
    }

    /**
     * Store multiple emails for a single lead
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'lead_id' => 'required|integer',
            'emails' => 'required|array|min:1',
            'emails.*' => 'required|email|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $leadId = $request->lead_id;
        $emails = array_unique($request->emails); // Remove duplicates from input
        $now = now();

        try {
            DB::beginTransaction();

            // Check for existing emails to avoid duplicates
            $existingEmails = EmailLead::where('lead_id', $leadId)
                ->whereIn('email', $emails)
                ->pluck('email')
                ->toArray();

            // Filter out existing emails
            $newEmails = array_diff($emails, $existingEmails);

            if (empty($newEmails)) {
                DB::rollback();
                return response()->json([
                    'message' => 'All emails already exist for this lead',
                    'existing_emails' => $existingEmails,
                ], 409);
            }

            // Prepare data for bulk insert
            $insertData = array_map(function ($email) use ($leadId, $now) {
                return [
                    'lead_id' => $leadId,
                    'email' => $email,
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            }, $newEmails);

            EmailLead::insert($insertData);

            DB::commit();

            return response()->json([
                'message' => 'Email leads created successfully',
                'created_count' => count($newEmails),
                'skipped_count' => count($existingEmails),
                'created_emails' => array_values($newEmails),
                'existing_emails' => $existingEmails,
            ], 201);
        } catch (\Exception $e) {
            DB::rollback();
            return response()->json([
                'error' => 'Failed to store email leads',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified email lead.
     */
    public function show($id)
    {
        $emailLead = EmailLead::findOrFail($id);
        return response()->json($emailLead);
    }

    /**
     * Get all emails for a specific lead
     */
    public function getByLead($leadId)
    {
        $emailLeads = EmailLead::where('lead_id', $leadId)->get();

        return response()->json([
            'lead_id' => $leadId,
            'emails' => $emailLeads,
            'count' => $emailLeads->count()
        ]);
    }

    /**
     * Update the specified email lead in storage.
     */
    public function update(Request $request, $id)
    {
        $emailLead = EmailLead::findOrFail($id);

        $validated = $request->validate([
            'lead_id' => 'sometimes|required|integer',
            'email' => [
                'sometimes',
                'required',
                'email',
                Rule::unique('email_lead', 'email')->ignore($id),
            ],
        ]);

        $emailLead->update($validated);

        return response()->json([
            'message' => 'Email lead updated successfully',
            'data' => $emailLead,
        ]);
    }

    /**
     * Remove the specified email lead from storage.
     */
    public function destroy($id)
    {
        $emailLead = EmailLead::findOrFail($id);
        $emailLead->delete();

        return response()->json([
            'message' => 'Email lead deleted successfully',
        ]);
    }
}