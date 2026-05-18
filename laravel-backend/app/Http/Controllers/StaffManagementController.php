<?php

namespace App\Http\Controllers;

use App\Models\Staff;
use App\Services\AttendanceService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class StaffManagementController extends ApiController
{
    public function __construct(private AttendanceService $attendanceService) {}

    // GET /api/staff
    public function index(Request $request): JsonResponse
    {
        $ownerId = $request->user()->owner_id;
        
        $query = Staff::with('building')
            ->where('owner_id', $ownerId);

        if ($request->has('is_active')) {
            $query->where('is_active', (bool) $request->is_active);
        }
        if ($search = $request->search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('role', 'like', "%{$search}%");
            });
        }

        return $this->successResponse($query->orderByDesc('created_at')->get());
    }

    // POST /api/staff
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'name'        => 'required|string|max:255',
            'role'        => 'required|string|max:100',
            'phone'       => 'nullable|string|max:20',
            'salary'      => 'nullable|numeric|min:0',
            'building_id' => 'nullable|integer',
            'joined_at'   => 'nullable|date',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $staff = Staff::create([
            'owner_id'    => $request->user()->owner_id,
            'building_id' => $request->building_id,
            'name'        => $request->name,
            'role'        => $request->role,
            'phone'       => $request->phone,
            'salary'      => $request->salary ?? 0,
            'is_active'   => true,
            'joined_at'   => $request->joined_at,
        ]);

        return $this->createdResponse($staff->load('building'), 'Staff member added.');
    }

    // PUT /api/staff/{id}
    public function update(Request $request, int $id): JsonResponse
    {
        $staff = Staff::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'name'        => 'required|string|max:255',
            'role'        => 'required|string|max:100',
            'phone'       => 'nullable|string|max:20',
            'salary'      => 'nullable|numeric|min:0',
            'building_id' => 'nullable|integer',
            'joined_at'   => 'nullable|date',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $staff->update($request->only('name', 'role', 'phone', 'salary', 'building_id', 'joined_at'));

        return $this->successResponse($staff->load('building'), 'Staff member updated.');
    }

    // DELETE /api/staff/{id}
    public function destroy(int $id): JsonResponse
    {
        $staff = Staff::findOrFail($id);
        $staff->update(['is_active' => false]); // soft delete via is_active
        return $this->noContentResponse();
    }

    // GET /api/staff/attendance
    public function getAttendance(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'date' => 'required|date',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $org  = $request->user()->organization;
        $data = $this->attendanceService->getForDate($org, $request->date);

        return $this->successResponse($data);
    }

    // POST /api/staff/attendance
    public function saveAttendance(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'date'            => 'required|date',
            'records'         => 'required|array',
            'records.*.staff_id' => 'required|integer',
            'records.*.status'   => 'required|in:present,absent,half_day,leave',
            'records.*.note'     => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $org = $request->user()->organization;
        $this->attendanceService->upsertRecords($org, $request->date, $request->records, $request->user()->id);

        return $this->successResponse(null, 'Attendance saved successfully.');
    }

    // GET /api/staff/attendance/report
    public function attendanceReport(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'month' => 'required|date_format:Y-m',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $org    = $request->user()->organization;
        $report = $this->attendanceService->monthlyReport($org, $request->month);

        return $this->successResponse($report);
    }
}
