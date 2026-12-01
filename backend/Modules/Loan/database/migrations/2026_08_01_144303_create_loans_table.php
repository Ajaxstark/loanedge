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
        Schema::create('loans', function (Blueprint $table) {
            $table->id();
            
            // Foreign keys as nullable integers (constraints hata diye)
            $table->unsignedBigInteger('lead_id')->nullable();
            $table->unsignedBigInteger('approval_id')->nullable();
            $table->unsignedBigInteger('loan_product_id')->nullable();

            $table->decimal('principal_amount', 12, 2);
            $table->decimal('interest_rate', 5, 2);
            $table->unsignedInteger('tenure_months');

            $table->enum('status', ['sanctioned', 'disbursed', 'active', 'closed', 'npa'])->default('sanctioned');

            $table->date('sanction_date');
            $table->date('disbursement_date')->nullable();

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('loans');
    }
};