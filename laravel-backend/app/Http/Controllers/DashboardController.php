<?php

namespace App\Http\Controllers;

use App\Models\Apartment;
use App\Models\MaintenanceRequest;
use App\Models\Payment;
use App\Models\Resident;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends ApiController
{
    // GET /api/dashboard
    public function index(Request $request): JsonResponse
    {
        $ownerId = $request->user()->owner_id;

        $totalApartments    = Apartment::where('owner_id', $ownerId)->count();
        $occupiedApartments = Apartment::where('owner_id', $ownerId)->where('status', 'occupied')->count();
        $totalResidents     = Resident::where('owner_id', $ownerId)->where('is_active', true)->count();

        $monthlyRevenue = Payment::where('owner_id', $ownerId)
            ->where('status', 'completed')
            ->whereYear('payment_date', now()->year)
            ->whereMonth('payment_date', now()->month)
            ->sum('amount');

        $pendingComplaints = MaintenanceRequest::where('owner_id', $ownerId)
            ->whereIn('status', ['open', 'in_progress', 'assigned'])
            ->count();

        $overduePayments = Payment::where('owner_id', $ownerId)
            ->where('status', 'pending')
            ->where('due_date', '<', now()->toDateString())
            ->count();

        // Recent activity: 5 latest payments + 5 latest maintenance requests
        $recentPayments = Payment::where('owner_id', $ownerId)
            ->with(['apartment', 'resident'])
            ->orderByDesc('created_at')
            ->limit(5)
            ->get()
            ->map(fn ($p) => [
                'type'        => 'payment',
                'id'          => $p->id,
                'description' => "Payment of {$p->amount} received",
                'amount'      => $p->amount,
                'status'      => $p->status,
                'apartment'   => $p->apartment?->number,
                'resident'    => $p->resident?->name,
                'created_at'  => $p->created_at->toISOString(),
            ]);

        $recentComplaints = MaintenanceRequest::where('owner_id', $ownerId)
            ->with(['apartment', 'resident'])
            ->orderByDesc('created_at')
            ->limit(5)
            ->get()
            ->map(fn ($c) => [
                'type'        => 'complaint',
                'id'          => $c->id,
                'description' => $c->title,
                'priority'    => $c->priority,
                'status'      => $c->status === 'completed' ? 'resolved' : $c->status,
                'apartment'   => $c->apartment?->number,
                'resident'    => $c->resident?->name,
                'created_at'  => $c->created_at->toISOString(),
            ]);

        // Merge and sort by created_at descending, take top 10
        $recentActivity = $recentPayments->concat($recentComplaints)
            ->sortByDesc('created_at')
            ->take(10)
            ->values();

        return $this->successResponse([
            'total_apartments'    => $totalApartments,
            'occupied_apartments' => $occupiedApartments,
            'total_residents'     => $totalResidents,
            'monthly_revenue'     => (float) $monthlyRevenue,
            'pending_complaints'  => $pendingComplaints,
            'overdue_payments'    => $overduePayments,
            'recent_activity'     => $recentActivity,
        ]);
    }
}
