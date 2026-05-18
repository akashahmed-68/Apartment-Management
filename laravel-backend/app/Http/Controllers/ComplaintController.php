<?php

namespace App\Http\Controllers;

use App\Models\MaintenanceRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ComplaintController extends ApiController
{
    // GET /api/complaints
    public function index(Request $request): JsonResponse
    {
        $ownerId = $request->user()->owner_id;
        
        $query = MaintenanceRequest::with(['apartment', 'resident', 'submittedBy', 'assignedTo'])
            ->where('owner_id', $ownerId);

        if ($status = $request->status) {
            // Map API 'resolved' back to DB 'completed'
            $dbStatus = $status === 'resolved' ? 'completed' : $status;
            $query->where('status', $dbStatus);
        }
        if ($priority = $request->priority) {
            $query->where('priority', $priority);
        }
        if ($search = $request->search) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        $paginator = $query->orderByDesc('created_at')
            ->paginate(min((int) $request->get('per_page', 15), 100));

        // Map status in response
        $items = collect($paginator->items())->map(fn ($c) => $this->formatComplaint($c));

        return response()->json([
            'success' => true,
            'data'    => $items,
            'pagination' => [
                'total'        => $paginator->total(),
                'per_page'     => $paginator->perPage(),
                'current_page' => $paginator->currentPage(),
                'last_page'    => $paginator->lastPage(),
            ],
        ]);
    }

    // POST /api/complaints
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'title'        => 'required|string|max:255',
            'description'  => 'required|string',
            'apartment_id' => 'nullable|integer',
            'priority'     => 'nullable|in:low,medium,high,urgent',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $user = $request->user();

        $complaint = MaintenanceRequest::create([
            'owner_id'     => $user->owner_id,
            'apartment_id' => $request->apartment_id,
            'submitted_by' => $user->id,
            'title'        => $request->title,
            'description'  => $request->description,
            'priority'     => $request->priority ?? 'medium',
            'status'       => 'open',
        ]);

        return $this->createdResponse($this->formatComplaint($complaint), 'Complaint submitted successfully.');
    }

    // GET /api/complaints/{id}
    public function show(int $id): JsonResponse
    {
        $complaint = MaintenanceRequest::with(['apartment', 'resident', 'submittedBy', 'assignedTo'])->findOrFail($id);
        return $this->successResponse($this->formatComplaint($complaint));
    }

    // PUT /api/complaints/{id}
    public function update(Request $request, int $id): JsonResponse
    {
        $complaint = MaintenanceRequest::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'title'       => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'priority'    => 'nullable|in:low,medium,high,urgent',
            'status'      => 'nullable|in:open,assigned,in_progress,completed,closed',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $complaint->update(array_filter($request->only('title', 'description', 'priority', 'status')));

        return $this->successResponse($this->formatComplaint($complaint->fresh()), 'Complaint updated.');
    }

    // PUT /api/complaints/{id}/status
    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $complaint = MaintenanceRequest::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'status' => 'required|in:open,assigned,in_progress,resolved,completed,closed',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        // Map API 'resolved' to DB 'completed'
        $dbStatus = $request->status === 'resolved' ? 'completed' : $request->status;

        $updates = ['status' => $dbStatus];
        if (in_array($dbStatus, ['completed', 'closed'])) {
            $updates['resolved_at'] = now();
        }

        $complaint->update($updates);

        return $this->successResponse($this->formatComplaint($complaint->fresh()), 'Status updated.');
    }

    // PUT /api/complaints/{id}/assign
    public function assign(Request $request, int $id): JsonResponse
    {
        $complaint = MaintenanceRequest::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'assigned_to' => 'nullable|integer',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $assignedTo = $request->assigned_to;

        if ($assignedTo) {
            // Validate user belongs to same org
            $user = User::where('id', $assignedTo)
                ->where('owner_id', $request->user()->owner_id)
                ->first();

            if (! $user) {
                return $this->errorResponse('NOT_FOUND', 'Assigned user not found in your organization.', 404);
            }

            // Only update status if not already progressed
            $progressedStatuses = ['in_progress', 'completed', 'closed'];
            $newStatus = in_array($complaint->status, $progressedStatuses)
                ? $complaint->status
                : 'assigned';

            $complaint->update([
                'assigned_to' => $assignedTo,
                'status'      => $newStatus,
            ]);
        } else {
            // Unassign
            $progressedStatuses = ['in_progress', 'completed', 'closed'];
            $newStatus = in_array($complaint->status, $progressedStatuses)
                ? $complaint->status
                : 'open';

            $complaint->update([
                'assigned_to' => null,
                'status'      => $newStatus,
            ]);
        }

        return $this->successResponse($this->formatComplaint($complaint->fresh(['assignedTo'])), 'Assignment updated.');
    }

    // POST /api/complaints/{id}/rate
    public function rate(Request $request, int $id): JsonResponse
    {
        $complaint = MaintenanceRequest::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'rating' => 'required|integer|min:1|max:5',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        // Must be in resolved/completed/closed status
        if (! in_array($complaint->status, ['completed', 'closed'])) {
            return $this->errorResponse('INVALID_STATUS', 'Can only rate resolved or closed complaints.', 422);
        }

        // Already rated
        if ($complaint->rating !== null) {
            return $this->errorResponse('ALREADY_RATED', 'This complaint has already been rated.', 409);
        }

        $complaint->update([
            'rating'   => $request->rating,
            'rated_by' => $request->user()->id,
        ]);

        return $this->successResponse($this->formatComplaint($complaint->fresh()), 'Rating submitted.');
    }

    // GET /api/complaints/staff
    public function staffList(Request $request): JsonResponse
    {
        $users = User::where('owner_id', $request->user()->owner_id)
            ->where('is_active', true)
            ->whereNull('deleted_at')
            ->get(['id', 'name', 'email', 'staff_type']);

        return $this->successResponse($users);
    }

    // DELETE /api/complaints/{id}
    public function destroy(int $id): JsonResponse
    {
        $complaint = MaintenanceRequest::findOrFail($id);
        $complaint->delete();
        return $this->noContentResponse();
    }

    private function formatComplaint(MaintenanceRequest $c): array
    {
        $data = $c->toArray();
        // Map DB status 'completed' → API status 'resolved'
        $data['status'] = $c->status === 'completed' ? 'resolved' : $c->status;
        return $data;
    }
}
