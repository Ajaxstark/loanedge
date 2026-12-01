<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('loan_products', function (Blueprint $table) {
            $table->id();

            // Basic Information
            $table->string('name');
            $table->enum('loan_type', ['personal', 'business', 'gold', 'vehicle']);

            // Pricing
            $table->decimal('interest_rate', 5, 2); // e.g. 12.50 (%)
            $table->decimal('processing_fee_percent', 5, 2)->default(0); // e.g. 2.00 (%)

            // Amount Limits
            $table->decimal('min_amount', 15, 2);
            $table->decimal('max_amount', 15, 2);

            // Tenure Limits
            $table->unsignedInteger('min_tenure_months');
            $table->unsignedInteger('max_tenure_months');

            // Description
            $table->text('description')->nullable();

            // Status
            $table->enum('status', ['active', 'inactive'])->default('active');

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('loan_products');
    }
};