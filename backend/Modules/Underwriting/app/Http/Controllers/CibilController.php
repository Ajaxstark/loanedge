<?php

namespace Modules\Underwriting\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Modules\Application\Models\LoanApplication;
use Modules\Lead\Models\Lead;
use Modules\Underwriting\Services\CibilService;

class CibilController extends Controller
{
    protected $cibilService;

    public function __construct(CibilService $cibilService)
    {
        $this->cibilService = $cibilService;
    }

    /**
     * Generate CIBIL score for a lead
     */
    public function generate(Request $request, $leadId)
    {
        $lead = Lead::find($leadId);

        if (!$lead) {
            return response()->json([
                'success' => false,
                'message' => 'Lead not found.',
            ], 404);
        }

        // Get latest application
        $application = LoanApplication::where('lead_id', $lead->id)
            ->latest()
            ->first();

        if (!$application) {
            return response()->json([
                'success' => false,
                'message' => 'No application found for this lead.',
            ], 404);
        }

        // Generate CIBIL score (Mock)
        $result = $this->cibilService->generateScore([
            'pan_number' => $application->pan_number,
            'date_of_birth' => $application->date_of_birth,
            'monthly_income' => $application->monthly_income,
            'employment_type' => $application->employment_type,
            'existing_emi' => $application->existing_emi,
            'requested_amount' => $application->requested_amount,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'CIBIL score generated successfully.',
            'data' => $result,
        ]);
    }
}