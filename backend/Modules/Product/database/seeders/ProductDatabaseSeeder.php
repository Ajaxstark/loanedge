<?php

namespace Modules\Product\Database\Seeders;

use Illuminate\Database\Seeder;
use Modules\Product\Models\LoanProduct;

class ProductDatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $products = [
            [
                'name' => 'Personal Loan Standard',
                'loan_type' => 'personal',
                'interest_rate' => 12.50,
                'processing_fee_percent' => 2.00,
                'min_amount' => 50000,
                'max_amount' => 1000000,
                'min_tenure_months' => 12,
                'max_tenure_months' => 60,
                'description' => 'Standard personal loan for salaried and self-employed individuals.',
                'status' => 'active',
            ],
            [
                'name' => 'Personal Loan Premium',
                'loan_type' => 'personal',
                'interest_rate' => 10.50,
                'processing_fee_percent' => 1.50,
                'min_amount' => 500000,
                'max_amount' => 2500000,
                'min_tenure_months' => 12,
                'max_tenure_months' => 84,
                'description' => 'Premium personal loan for high-income applicants with better rates.',
                'status' => 'active',
            ],
            [
                'name' => 'Business Loan',
                'loan_type' => 'business',
                'interest_rate' => 15.00,
                'processing_fee_percent' => 2.50,
                'min_amount' => 100000,
                'max_amount' => 5000000,
                'min_tenure_months' => 12,
                'max_tenure_months' => 84,
                'description' => 'Business expansion and working capital loan for SMEs.',
                'status' => 'active',
            ],
            [
                'name' => 'Gold Loan',
                'loan_type' => 'gold',
                'interest_rate' => 10.00,
                'processing_fee_percent' => 1.00,
                'min_amount' => 25000,
                'max_amount' => 500000,
                'min_tenure_months' => 6,
                'max_tenure_months' => 24,
                'description' => 'Short-term secured loan against gold ornaments.',
                'status' => 'active',
            ],
            [
                'name' => 'Vehicle Loan',
                'loan_type' => 'vehicle',
                'interest_rate' => 11.50,
                'processing_fee_percent' => 1.75,
                'min_amount' => 100000,
                'max_amount' => 2000000,
                'min_tenure_months' => 12,
                'max_tenure_months' => 72,
                'description' => 'New and used vehicle financing for individuals.',
                'status' => 'active',
            ],
        ];

        foreach ($products as $product) {
            LoanProduct::updateOrCreate(
                ['name' => $product['name']],
                $product
            );
        }
    }
}