<?php

use Illuminate\Support\Facades\Route;
use Modules\Lead\Http\Controllers\LeadController;

Route::middleware(['auth:sanctum'])->prefix('v1')->group(function () {
    // List all leads
    Route::get('leads', [LeadController::class, 'index']);

    // Create new lead
    Route::post('leads', [LeadController::class, 'store']);

    // Get single lead with FULL details (KYC, Underwriting, Approval, Loan, EMI)
    Route::get('leads/{id}/details', [LeadController::class, 'show']);

    // Get single lead (basic)
    Route::get('leads/{id}', [LeadController::class, 'show']);

    // Update lead
    Route::put('leads/{id}', [LeadController::class, 'update']);

    // Delete lead
    Route::delete('leads/{id}', [LeadController::class, 'destroy']);
});