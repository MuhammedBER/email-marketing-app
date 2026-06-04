<?php

namespace App\Http\Controllers;

use App\Models\Template;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class TemplateController extends Controller
{
    /**
     * Display a listing of the templates.
     */
    public function index()
    {
        $user = Auth::user();
        $templates = $user->templates;

        return response()->json($templates);
    }

    /**
     * Store a newly created template in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'subjectLine' => 'required|string|max:255',
            'body' => 'required|string',
        ]);

        $validated['user_id'] = Auth::id();

        $template = Template::create($validated);

        return response()->json([
            'message' => 'Template created successfully',
            'data' => $template,
        ], 201);
    }

    /**
     * Display the specified template.
     */
    public function show($id)
    {
        $template = Template::findOrFail($id);
        return response()->json($template);
    }

    /**
     * Update the specified template in storage.
     */
    public function update(Request $request, $id)
    {
        $template = Template::findOrFail($id);

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'subjectLine' => 'sometimes|required|string|max:255',
            'body' => 'sometimes|required|string',
        ]);

        $template->update($validated);

        return response()->json([
            'message' => 'Template updated successfully',
            'data' => $template,
        ]);
    }

    /**
     * Remove the specified template from storage.
     */
    public function destroy($id)
    {
        $template = Template::findOrFail($id);
        $template->delete();

        return response()->json([
            'message' => 'Template deleted successfully',
        ]);
    }
}