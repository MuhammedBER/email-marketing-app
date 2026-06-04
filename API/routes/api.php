<?php

use App\Http\Controllers\CampaignController;
use App\Http\Controllers\DaysSettingController;
use App\Http\Controllers\EmailLeadController;
use App\Http\Controllers\EmailSettingController;
use App\Http\Controllers\LeadController;
use App\Http\Controllers\SettingController;
use App\Http\Controllers\TemplateController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;
use App\Http\Middleware\RoleMiddleware;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::put(
    "/users",
    [UserController::class, "updateSelf"]
)->middleware(["auth:sanctum", RoleMiddleware::class . ":admin,user"]);



Route::post('/login', [AuthController::class, "login"]);
Route::post('/Register', [AuthController::class, "Register"]);

Route::middleware(['auth:sanctum', RoleMiddleware::class . ':admin'])->group(function () {
    Route::delete('users/{id}', [UserController::class, "destroy"]);
    Route::get("/users", [UserController::class, "index"]);
    Route::post("/users", [UserController::class, "store"]);
});

Route::post('/logout', [AuthController::class, "logout"])->middleware('auth:sanctum');


Route::middleware('auth:sanctum')->group(function () {
    Route::apiResource('campaigns', CampaignController::class);
    Route::apiResource('days-settings', DaysSettingController::class);
    Route::apiResource('email-leads', EmailLeadController::class);
    Route::apiResource('email-settings', EmailSettingController::class);
    Route::apiResource('leads', LeadController::class);
    Route::apiResource('settings', SettingController::class);
    Route::apiResource('templates', TemplateController::class);
});
