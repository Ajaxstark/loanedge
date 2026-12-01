<?php

namespace Modules\Lead\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Modules\Lead\Models\Lead;
use Modules\Application\Models\LoanApplication;
use Modules\Approval\Models\LoanApproval;
use Modules\Emi\Models\EmiSchedule;
use Modules\KYC\Models\Document;
use Modules\Loan\Models\Loan;
use Modules\Underwriting\Models\UnderwritingReport;

class LeadController extends Controller
{
    /**
     * Display a listing of leads.
     */
    public function index(Request $request)
    {
        $query = Lead::query();

        // Filter by status
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        // Filter by source
        if ($request->filled('source')) {
            $query->where('source', $request->source);
        }

        // Search by name/phone/email
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        $leads = $query->latest()->paginate(50);

        return response()->json([
            'success' => true,
            'data' => $leads,
        ], 200);
    }

    /**
     * Store a newly created lead.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'phone' => 'required|string|max:15',
            'email' => 'nullable|email',
            'loan_amount_required' => 'required|numeric|min:0',
            'loan_type' => 'nullable|string|max:100',
            'source' => 'required|in:website,walk_in,dsa,referral',
        ]);

        $lead = Lead::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Lead created successfully',
            'data' => $lead,
        ], 201);
    }

    /**
     * Display the specified lead with FULL details.
     *
     * Yeh API ek hi call mein saari information deti hai:
     * - Lead details
     * - Loan application
     * - KYC documents
     * - Underwriting report
     * - Approval status
     * - Loan details
     * - EMI summary
     */
    public function show($id)
    {
        $lead = Lead::find($id);

        if (!$lead) {
            return response()->json([
                'success' => false,
                'message' => 'Lead not found.',
            ], 404);
        }

        /* ------------------------------------------------------------
         * Loan Application
         * ------------------------------------------------------------ */
        $application = LoanApplication::with('product')
            ->where('lead_id', $lead->id)
            ->latest()
            ->first();

        /* ------------------------------------------------------------
         * KYC Documents
         * ------------------------------------------------------------ */
        $documents = Document::where('lead_id', $lead->id)
            ->latest()
            ->get();

        $kycSummary = [
            'total' => $documents->count(),
            'pending' => $documents->where('status', 'pending')->count(),
            'approved' => $documents->where('status', 'approved')->count(),
            'rejected' => $documents->where('status', 'rejected')->count(),
            'documents' => $documents,
        ];

        /* ------------------------------------------------------------
         * Underwriting Report
         * ------------------------------------------------------------ */
        $underwriting = UnderwritingReport::where('lead_id', $lead->id)
            ->latest()
            ->first();

        /* ------------------------------------------------------------
         * Approval
         * ------------------------------------------------------------ */
        $approval = LoanApproval::where('lead_id', $lead->id)
            ->latest()
            ->first();

        /* ------------------------------------------------------------
         * Loan
         * ------------------------------------------------------------ */
        $loan = Loan::with(['loanProduct'])
            ->where('lead_id', $lead->id)
            ->latest()
            ->first();

        /* ------------------------------------------------------------
         * EMI Summary (agar loan exist ho)
         * ------------------------------------------------------------ */
        $emiSummary = null;

        if ($loan) {
            $emis = EmiSchedule::where('loan_id', $loan->id)->get();

            $emiSummary = [
                'total' => $emis->count(),
                'paid' => $emis->where('status', 'paid')->count(),
                'partial' => $emis->where('status', 'partial')->count(),
                'pending' => $emis->where('status', 'pending')->count(),
                'overdue' => $emis->where('status', 'overdue')->count(),
                'total_payable' => $emis->sum('emi_amount'),
                'total_paid' => $emis->sum('paid_amount'),
            ];
        }

        /* ------------------------------------------------------------
         * Workflow Status
         * ------------------------------------------------------------ */
        $workflow = [
            'application' => $application ? [
                'status' => $application->status,
                'step' => $application->current_step,
                'submitted_at' => $application->submitted_at,
            ] : null,
            'kyc' => $kycSummary,
            'underwriting' => $underwriting ? [
                'status' => 'completed',
                'risk_category' => $underwriting->risk_category,
                'cibil_score' => $underwriting->cibil_score,
            ] : null,
            'approval' => $approval ? [
                'status' => $approval->status,
                'approver_level' => $approval->approver_level,
                'loan_amount' => $approval->loan_amount,
            ] : null,
            'loan' => $loan ? [
                'status' => $loan->status,
                'principal_amount' => $loan->principal_amount,
                'sanction_date' => $loan->sanction_date,
                'disbursement_date' => $loan->disbursement_date,
            ] : null,
            'emi' => $emiSummary,
        ];

        return response()->json([
            'success' => true,
            'data' => [
                'lead' => $lead,
                'application' => $application,
                'kyc' => $kycSummary,
                'underwriting' => $underwriting,
                'approval' => $approval,
                'loan' => $loan,
                'emi' => $emiSummary,
                'workflow' => $workflow,
            ],
        ], 200);
    }

    /**
     * Update a specific lead.
     */
    public function update(Request $request, $id)
    {
        $lead = Lead::findOrFail($id);

        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'phone' => 'sometimes|string|max:15',
            'email' => 'nullable|email',
            'loan_amount_required' => 'sometimes|numeric|min:0',
            'loan_type' => 'nullable|string|max:100',
            'source' => 'sometimes|in:website,walk_in,dsa,referral',
            'status' => 'sometimes|in:new,qualified,rejected',
        ]);

        $lead->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Lead updated successfully',
            'data' => $lead,
        ], 200);
    }

    /**
     * Remove a specific lead.
     */
    public function destroy($id)
    {
        $lead = Lead::findOrFail($id);
        $lead->delete();

        return response()->json([
            'success' => true,
            'message' => 'Lead deleted successfully',
        ], 200);
    }
}