<?php

use Illuminate\Support\Facades\Route;
use Modules\Dashboard\Http\Controllers\DashboardController;

Route::middleware(['auth:sanctum'])->prefix('v1/dashboard')->group(function () {
    Route::get('summary', [DashboardController::class, 'summary']);
    Route::get('charts', [DashboardController::class, 'charts']);
    Route::get('alerts', [DashboardController::class, 'alerts']);
    Route::get('recent-activity', [DashboardController::class, 'recentActivity']);
});