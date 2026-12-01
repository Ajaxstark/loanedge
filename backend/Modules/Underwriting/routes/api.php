<?php

use Illuminate\Support\Facades\Route;
use Modules\Underwriting\Http\Controllers\UnderwritingController;
use Modules\Underwriting\Http\Controllers\CibilController;

Route::middleware(['auth:sanctum'])
    ->prefix('v1')
    ->group(function () {
        /* ------------------------------------------------------------
         * Underwriting Reports
         * ------------------------------------------------------------ */
        Route::get('underwriting', [UnderwritingController::class, 'index']);
        Route::get('underwriting/lead/{leadId}', [UnderwritingController::class, 'index']);
        Route::get('underwriting/prefill/{leadId}', [UnderwritingController::class, 'prefill']);
        Route::post('underwriting', [UnderwritingController::class, 'store']);
        Route::patch('underwriting/{id}', [UnderwritingController::class, 'update']);

        /* ------------------------------------------------------------
         * Mock CIBIL Score Generation
         * ------------------------------------------------------------ */
        Route::get('cibil/generate/{leadId}', [CibilController::class, 'generate']);
    });