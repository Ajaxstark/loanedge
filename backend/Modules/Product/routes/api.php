<?php

use Illuminate\Support\Facades\Route;
use Modules\Product\Http\Controllers\ProductController;

/*
|--------------------------------------------------------------------------
| Product Module API Routes
|--------------------------------------------------------------------------
|
| Products are FIXED — only read operations allowed.
| No create, update, or delete endpoints.
|
*/

Route::middleware(['auth:sanctum'])->prefix('v1')->group(function () {
    // List all products (with filters)
    Route::get('products', [ProductController::class, 'index']);

    // Get single product details
    Route::get('products/{id}', [ProductController::class, 'show']);
});