<?php

namespace App\Http\Controllers;

use App\Models\Visitor;
use App\Services\PassCodeService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class VisitorController extends ApiController
{
    public function __construct(private PassCodeService $passCodeService) {}

    // GET /api/visitors
    public function index(Request $request): JsonResponse
    {
        $ownerId = $request->user()->owner_id;
        
        $query = Visitor::with(['apartment', 'resident'])
            ->where('owner_id', $ownerId);

        if ($status = $request->status) {
            $query->where('status', $status);
        }
        if ($date = $request->date) {
            $query->whereDate('created_at', $date);
        }
        if ($search = $request->search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%")
                  ->orWhere('pass_code', 'like', "%{$search}%");
            });
        }

        return $this->paginatedResponse($query->orderByDesc('created_at'));
    }

    // POST /api/visitors
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'name'         => 'required|string|max:255',
            'phone'        => 'nullable|string|max:20',
            'purpose'      => 'nullable|string|max:255',
            'apartment_id' => 'nullable|integer',
            'resident_id'  => 'nullable|integer',
            'pre_approve'  => 'nullable|boolean',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $user        = $request->user();
        $preApprove  = (bool) $request->pre_approve;
        $passCode    = null;
        $status      = 'pending';
        $preApprovedBy = null;

        if ($preApprove) {
            $passCode      = $this->passCodeService->generate();
            $status        = 'approved';
            $preApprovedBy = $user->id;
        }

        $visitor = Visitor::create([
            'owner_id'       => $user->owner_id,
            'apartment_id'   => $request->apartment_id,
            'resident_id'    => $request->resident_id,
            'name'           => $request->name,
            'phone'          => $request->phone,
            'purpose'        => $request->purpose,
            'pre_approved_by' => $preApprovedBy,
            'pass_code'      => $passCode,
            'status'         => $status,
        ]);

        return $this->createdResponse($visitor->load(['apartment', 'resident']), 'Visitor registered.');
    }

    // PUT /api/visitors/{id}/approve
    public function approve(Request $request, int $id): JsonResponse
    {
        $visitor = Visitor::findOrFail($id);

        $passCode = $this->passCodeService->generate();

        $visitor->update([
            'status'         => 'approved',
            'pass_code'      => $passCode,
            'pre_approved_by' => $request->user()->id,
        ]);

        return $this->successResponse($visitor->fresh(), 'Visitor approved.');
    }

    // PUT /api/visitors/{id}/checkin
    public function checkIn(int $id): JsonResponse
    {
        $visitor = Visitor::findOrFail($id);

        if ($visitor->status === 'denied') {
            return $this->errorResponse('DENIED', 'This visitor has been denied entry.', 403);
        }

        if ($visitor->status === 'checked_in') {
            return $this->errorResponse('ALREADY_CHECKED_IN', 'Visitor is already checked in.', 409);
        }

        $visitor->update([
            'status'      => 'checked_in',
            'check_in_at' => now(),
        ]);

        return $this->successResponse($visitor->fresh(), 'Visitor checked in.');
    }

    // PUT /api/visitors/{id}/checkout
    public function checkOut(int $id): JsonResponse
    {
        $visitor = Visitor::findOrFail($id);

        if ($visitor->status !== 'checked_in') {
            return $this->errorResponse('NOT_CHECKED_IN', 'Visitor is not currently checked in.', 409);
        }

        $visitor->update([
            'status'       => 'checked_out',
            'check_out_at' => now(),
        ]);

        return $this->successResponse($visitor->fresh(), 'Visitor checked out.');
    }

    // PUT /api/visitors/{id}/deny
    public function deny(int $id): JsonResponse
    {
        $visitor = Visitor::findOrFail($id);

        if (in_array($visitor->status, ['checked_in', 'checked_out'])) {
            return $this->errorResponse('INVALID_STATUS', 'Cannot deny a visitor who has already checked in or out.', 409);
        }

        $visitor->update(['status' => 'denied']);

        return $this->successResponse($visitor->fresh(), 'Visitor denied.');
    }

    // GET /api/visitors/stats
    public function stats(Request $request): JsonResponse
    {
        $ownerId = $request->user()->owner_id;
        $today   = now()->toDateString();

        $totalToday      = Visitor::where('owner_id', $ownerId)->whereDate('created_at', $today)->count();
        $currentlyInside = Visitor::where('owner_id', $ownerId)->where('status', 'checked_in')->count();
        $checkedOutToday = Visitor::where('owner_id', $ownerId)->where('status', 'checked_out')->whereDate('check_out_at', $today)->count();
        $pendingApproval = Visitor::where('owner_id', $ownerId)->where('status', 'pending')->count();
        $approvedWaiting = Visitor::where('owner_id', $ownerId)->where('status', 'approved')->count();
        $deniedToday     = Visitor::where('owner_id', $ownerId)->where('status', 'denied')->whereDate('updated_at', $today)->count();

        return $this->successResponse([
            'total_today'      => $totalToday,
            'currently_inside' => $currentlyInside,
            'checked_out_today' => $checkedOutToday,
            'pending_approval' => $pendingApproval,
            'approved_waiting' => $approvedWaiting,
            'denied_today'     => $deniedToday,
        ]);
    }

    // DELETE /api/visitors/{id}
    public function destroy(int $id): JsonResponse
    {
        $visitor = Visitor::findOrFail($id);
        $visitor->delete();
        return $this->noContentResponse();
    }
}
