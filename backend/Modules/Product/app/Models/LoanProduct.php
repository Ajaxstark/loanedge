<?php

namespace Modules\Product\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LoanProduct extends Model
{
    use HasFactory;

    protected $table = 'loan_products';

    protected $fillable = [
        'name',
        'loan_type',
        'interest_rate',
        'processing_fee_percent',
        'min_amount',
        'max_amount',
        'min_tenure_months',
        'max_tenure_months',
        'description',
        'status',
    ];

    protected $casts = [
        'interest_rate' => 'decimal:2',
        'processing_fee_percent' => 'decimal:2',
        'min_amount' => 'decimal:2',
        'max_amount' => 'decimal:2',
        'min_tenure_months' => 'integer',
        'max_tenure_months' => 'integer',
    ];

    /* ------------------------------------------------------------
     * Scopes
     * ------------------------------------------------------------ */

    /**
     * Sirf active products
     */
    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    /**
     * Loan type ke hisaab se filter
     */
    public function scopeOfType($query, $type)
    {
        return $query->where('loan_type', $type);
    }

    /* ------------------------------------------------------------
     * Helpers
     * ------------------------------------------------------------ */

    /**
     * Product active hai?
     */
    public function isActive(): bool
    {
        return $this->status === 'active';
    }

    /**
     * Amount valid hai?
     */
    public function isAmountValid(float $amount): bool
    {
        return $amount >= $this->min_amount && $amount <= $this->max_amount;
    }

    /**
     * Tenure valid hai?
     */
    public function isTenureValid(int $months): bool
    {
        return $months >= $this->min_tenure_months
            && $months <= $this->max_tenure_months;
    }
}