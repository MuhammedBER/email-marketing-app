<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Auth;


class UserController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $perPage = $request->get('per_page', 10); // Default to 10 items per page
        $search = $request->get('search');

        $query = User::query();

        // Add search functionality (searching by ID)
        if ($search) {
            $query->where('id', 'like', '%' . $search . '%');
        }

        // Get paginated results
        $users = $query->paginate($perPage);

        return response()->json($users);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validatedData = $request->validate([
            'first_name' => ['required', 'string', 'max:255'],
            'last_name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
            'role' => ['nullable', 'string', Rule::in(['admin', 'user'])],
        ]);
        $user = User::create(
            [
                'first_name' => $validatedData['first_name'],
                'last_name' => $validatedData['last_name'],
                'email' => $validatedData['email'],
                'password' => Hash::make($validatedData['password']),
                'role' => $validatedData['role'] ?? 'user'
            ]
        );
        return response()->json(['message' => 'User created successfully.'], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $user = User::findOrFail($id);
        return response()->json($user);
    }

    /**
     * Update the specified resource in storage.
     */
    public function updateUserByAdmin(Request $request, string $id)
    {

        $user = User::findOrFail($id);

        $validated = $request->validate([
            'first_name' => ['sometimes', 'string', 'max:255'],
            'last_name' => ['sometimes', 'string', 'max:255'],
            'email' => ['sometimes', 'string', 'email', 'max:255', 'unique:users,email,' . $user->id],
            'current_password' => ['sometimes', 'required_with:new_password'],
            'new_password' => ['sometimes', 'string', 'min:8', 'confirmed'],
        ]);

        if (! Hash::check($validated["cuurrent_password"], $user->password)) {
            return response()->json(['message' => 'Current password is incorrect'], 422);
        }
        if (isset($validated['new_password'])) $user->password = bcrypt($validated['new_password']);
        if (isset($validated['first_name'])) $user->name = $validated['first_name'];
        if (isset($validated['last_name'])) $user->name = $validated['last_name'];
        if (isset($validated['email'])) $user->email = $validated['email'];
        $user->save();

        return response()->json(['message' => 'User updated successfully', 'user' => $user]);
    }


    public function updateSelf(Request $request)
    {
        /** @var \App\Models\User|null $user */
        $user = Auth::user();

        $validated = $request->validate([
            'first_name' => ['sometimes', 'string', 'max:255'],
            'last_name' => ['sometimes', 'string', 'max:255'],
            'email' => ['sometimes', 'string', 'email', 'max:255', 'unique:users,email,' . $user->id],
            'current_password' => ['sometimes', 'required_with:new_password'],
            'new_password' => ['sometimes', 'string', 'min:8', 'confirmed'],
        ]);

        if (isset($validated['current_password']) && ! Hash::check($validated['current_password'], $user->password)) {
            return response()->json(['message' => 'Current password is incorrect'], 422);
        }
        if (isset($validated['new_password'])) $user->password = bcrypt($validated['new_password']);
        if (isset($validated['first_name'])) $user->first_name = $validated['first_name'];
        if (isset($validated['last_name'])) $user->last_name = $validated['last_name'];

        if (isset($validated['email'])) $user->email = $validated['email'];

        $user->save();

        return response()->json(['message' => 'User updated successfully', 'user' => $user]);
    }
    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $user = User::findOrFail($id);
        $user->delete();

        return response()->json(['message' => 'User deleted successfully']);
    }
}