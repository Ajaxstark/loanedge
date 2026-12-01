<?php

namespace Modules\Dashboard\Http\Controllers;

use App\Http\Controllers\Controller;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Modules\Application\Models\LoanApplication;
use Modules\Approval\Models\LoanApproval;
use Modules\Collection\Models\CollectionRecord;
use Modules\Emi\Models\EmiSchedule;
use Modules\KYC\Models\Document;
use Modules\Lead\Models\Lead;
use Modules\Loan\Models\Loan;

class DashboardController extends Controller
{
    /**
     * KPI Summary — 6 cards ke liye
     */
    public function summary()
    {
        // Total Disbursed
        $totalDisbursed = Loan::whereIn('status', ['disbursed', 'active', 'closed'])
            ->sum('principal_amount');

        // Active Loans
        $activeLoans = Loan::whereIn('status', ['disbursed', 'active'])
            ->count();

        // Overdue Amount
        $overdueAmount = EmiSchedule::whereIn('status', ['overdue', 'partial'])
            ->sum(DB::raw('emi_amount - COALESCE(paid_amount, 0)'));

        // New Leads (this month)
        $newLeadsThisMonth = Lead::whereMonth('created_at', now()->month)
            ->whereYear('created_at', now()->year)
            ->count();

        // Pending Approvals
        $pendingApprovals = LoanApproval::where('status', 'pending')->count();

        // KYC Pending
        $kycPending = Document::where('status', 'pending')->count();

        return response()->json([
            'success' => true,
            'data' => [
                'total_disbursed' => round($totalDisbursed, 2),
                'active_loans' => $activeLoans,
                'overdue_amount' => round($overdueAmount, 2),
                'new_leads_this_month' => $newLeadsThisMonth,
                'pending_approvals' => $pendingApprovals,
                'kyc_pending' => $kycPending,
            ],
        ]);
    }

    /**
     * Charts Data — 3 charts ke liye
     */
    public function charts()
    {
        // Monthly Disbursement (last 6 months)
        $monthlyDisbursement = [];
        for ($i = 5; $i >= 0; $i--) {
            $month = Carbon::now()->subMonths($i);
            $amount = Loan::whereMonth('disbursement_date', $month->month)
                ->whereYear('disbursement_date', $month->year)
                ->sum('principal_amount');

            $monthlyDisbursement[] = [
                'month' => $month->format('M Y'),
                'amount' => round($amount, 2),
            ];
        }

        // Collection Efficiency (last 6 months)
        $collectionEfficiency = [];
        for ($i = 5; $i >= 0; $i--) {
            $month = Carbon::now()->subMonths($i);

            $totalDue = EmiSchedule::whereMonth('due_date', $month->month)
                ->whereYear('due_date', $month->year)
                ->sum('emi_amount');

            $totalCollected = EmiSchedule::whereMonth('due_date', $month->month)
                ->whereYear('due_date', $month->year)
                ->sum('paid_amount');

            $efficiency = $totalDue > 0
                ? round(($totalCollected / $totalDue) * 100, 1)
                : 0;

            $collectionEfficiency[] = [
                'month' => $month->format('M Y'),
                'efficiency' => $efficiency,
            ];
        }

        // Loan Status Distribution
        $loanStatus = [
            ['name' => 'Active', 'value' => Loan::whereIn('status', ['disbursed', 'active'])->count()],
            ['name' => 'Closed', 'value' => Loan::where('status', 'closed')->count()],
            ['name' => 'NPA', 'value' => Loan::where('status', 'npa')->count()],
            ['name' => 'Sanctioned', 'value' => Loan::where('status', 'sanctioned')->count()],
        ];

        return response()->json([
            'success' => true,
            'data' => [
                'monthly_disbursement' => $monthlyDisbursement,
                'collection_efficiency' => $collectionEfficiency,
                'loan_status' => $loanStatus,
            ],
        ]);
    }

    /**
     * Alerts — 3 alerts ke liye
     */
    public function alerts()
    {
        // Pending Approvals (latest 5)
        $pendingApprovals = LoanApproval::with('lead')
            ->where('status', 'pending')
            ->latest()
            ->limit(5)
            ->get()
            ->map(function ($approval) {
                return [
                    'id' => $approval->id,
                    'lead_name' => $approval->lead->name ?? 'Unknown',
                    'loan_amount' => $approval->loan_amount,
                    'approver_level' => $approval->approver_level,
                    'created_at' => $approval->created_at->toDateTimeString(),
                ];
            });

        // Overdue EMIs (latest 5)
        $overdueEmis = EmiSchedule::with('loan.lead')
            ->where('status', 'overdue')
            ->orderBy('due_date', 'asc')
            ->limit(5)
            ->get()
            ->map(function ($emi) {
                return [
                    'id' => $emi->id,
                    'lead_name' => $emi->loan->lead->name ?? 'Unknown',
                    'emi_amount' => $emi->emi_amount,
                    'due_date' => $emi->due_date->toDateString(),
                    'overdue_days' => now()->diffInDays($emi->due_date),
                ];
            });

        // KYC Pending (latest 5)
        $kycPending = Document::with('lead')
            ->where('status', 'pending')
            ->latest()
            ->limit(5)
            ->get()
            ->map(function ($document) {
                return [
                    'id' => $document->id,
                    'lead_name' => $document->lead->name ?? 'Unknown',
                    'document_type' => $document->document_type,
                    'created_at' => $document->created_at->toDateTimeString(),
                ];
            });

        return response()->json([
            'success' => true,
            'data' => [
                'pending_approvals' => $pendingApprovals,
                'overdue_emis' => $overdueEmis,
                'kyc_pending' => $kycPending,
            ],
        ]);
    }

    /**
     * Recent Activity — last 10 activities
     */
    public function recentActivity()
    {
        $activities = [];

        // Recent Loan Applications
        $recentApplications = LoanApplication::with('user')
            ->latest()
            ->limit(3)
            ->get()
            ->map(function ($app) {
                return [
                    'type' => 'application',
                    'title' => 'New application from ' . ($app->full_name ?? 'Customer'),
                    'subtitle' => 'Application #' . ($app->application_number ?? '—'),
                    'time' => $app->created_at->diffForHumans(),
                ];
            });

        // Recent Loans
        $recentLoans = Loan::with('lead')
            ->latest()
            ->limit(3)
            ->get()
            ->map(function ($loan) {
                return [
                    'type' => 'loan',
                    'title' => 'Loan sanctioned for ' . ($loan->lead->name ?? 'Customer'),
                    'subtitle' => '₹' . number_format($loan->principal_amount, 0) . ' · ' . $loan->status,
                    'time' => $loan->created_at->diffForHumans(),
                ];
            });

        // Recent Documents
        $recentDocs = Document::with('lead')
            ->latest()
            ->limit(2)
            ->get()
            ->map(function ($doc) {
                return [
                    'type' => 'document',
                    'title' => 'Document uploaded by ' . ($doc->lead->name ?? 'Customer'),
                    'subtitle' => ucfirst($doc->document_type) . ' · ' . $doc->status,
                    'time' => $doc->created_at->diffForHumans(),
                ];
            });

        // Recent Collections
        $recentCollections = CollectionRecord::with('loan.lead')
            ->latest()
            ->limit(2)
            ->get()
            ->map(function ($rec) {
                return [
                    'type' => 'collection',
                    'title' => 'Collection updated for ' . ($rec->loan->lead->name ?? 'Customer'),
                    'subtitle' => 'Bucket: ' . $rec->bucket . ' · ' . $rec->status,
                    'time' => $rec->updated_at->diffForHumans(),
                ];
            });

        // Merge all and sort by time
        $activities = collect()
            ->merge($recentApplications)
            ->merge($recentLoans)
            ->merge($recentDocs)
            ->merge($recentCollections)
            ->take(10)
            ->values();

        return response()->json([
            'success' => true,
            'data' => $activities,
        ]);
    }
}