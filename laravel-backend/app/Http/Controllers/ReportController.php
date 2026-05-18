<?php

namespace App\Http\Controllers;

use App\Models\Apartment;
use App\Models\MaintenanceRequest;
use App\Models\Payment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReportController extends ApiController
{
    // GET /api/reports
    public function index(Request $request): JsonResponse
    {
        $ownerId = $request->user()->owner_id;

        // 1. Monthly revenue for last 12 months
        $monthlyRevenue = Payment::where('owner_id', $ownerId)
            ->where('status', 'completed')
            ->where('payment_date', '>=', now()->subMonths(11)->startOfMonth())
            ->selectRaw("DATE_FORMAT(payment_date, '%Y-%m') as month, SUM(amount) as total")
            ->groupBy('month')
            ->orderBy('month')
            ->get()
            ->map(fn ($r) => ['month' => $r->month, 'total' => (float) $r->total]);

        // 2. Occupancy
        $totalApartments    = Apartment::where('owner_id', $ownerId)->count();
        $occupiedApartments = Apartment::where('owner_id', $ownerId)->where('status', 'occupied')->count();
        $occupancyRate      = $totalApartments > 0
            ? round(($occupiedApartments / $totalApartments) * 100, 2)
            : 0;

        // 3. Payment method breakdown
        $paymentMethods = Payment::where('owner_id', $ownerId)
            ->selectRaw('payment_method, COUNT(*) as count, SUM(amount) as total')
            ->groupBy('payment_method')
            ->get()
            ->map(fn ($r) => [
                'method' => $r->payment_method,
                'count'  => (int) $r->count,
                'total'  => (float) $r->total,
            ]);

        // 4. Collection rate
        $completedCount = Payment::where('owner_id', $ownerId)->where('status', 'completed')->count();
        $pendingCount   = Payment::where('owner_id', $ownerId)->where('status', 'pending')->count();
        $collectionRate = ($completedCount + $pendingCount) > 0
            ? round(($completedCount / ($completedCount + $pendingCount)) * 100, 2)
            : 0;

        // 5. Complaint stats by priority
        $complaintStats = MaintenanceRequest::where('owner_id', $ownerId)
            ->selectRaw('priority, COUNT(*) as total, SUM(status IN ("completed","closed")) as resolved')
            ->groupBy('priority')
            ->get()
            ->map(fn ($r) => [
                'priority' => $r->priority,
                'total'    => (int) $r->total,
                'resolved' => (int) $r->resolved,
            ]);

        return $this->successResponse([
            'monthly_revenue'    => $monthlyRevenue,
            'occupancy_rate'     => $occupancyRate,
            'total_apartments'   => $totalApartments,
            'occupied_apartments' => $occupiedApartments,
            'payment_methods'    => $paymentMethods,
            'collection_rate'    => $collectionRate,
            'complaint_stats'    => $complaintStats,
        ]);
    }
}
