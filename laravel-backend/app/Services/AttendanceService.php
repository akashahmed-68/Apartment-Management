<?php

namespace App\Services;

use App\Models\Organization;
use App\Models\Staff;
use App\Models\StaffAttendance;
use Carbon\Carbon;
use Illuminate\Support\Collection;

class AttendanceService
{
    /**
     * Get all active staff with their attendance record for a given date.
     * Returns null attendance fields if no record exists.
     */
    public function getForDate(Organization $org, string $date): Collection
    {
        $staffList = Staff::where('owner_id', $org->id)
            ->where('is_active', true)
            ->get();

        $attendanceMap = StaffAttendance::where('owner_id', $org->id)
            ->whereDate('date', $date)
            ->get()
            ->keyBy('staff_id');

        return $staffList->map(function ($staff) use ($attendanceMap) {
            $record = $attendanceMap->get($staff->id);
            return [
                'staff_id'   => $staff->id,
                'name'       => $staff->name,
                'role'       => $staff->role,
                'salary'     => $staff->salary,
                'attendance' => $record ? [
                    'id'     => $record->id,
                    'status' => $record->status,
                    'note'   => $record->note,
                ] : null,
            ];
        });
    }

    /**
     * Upsert attendance records for a given date.
     * Validates org ownership and skips invalid records silently.
     */
    public function upsertRecords(Organization $org, string $date, array $records, int $markedBy): void
    {
        // Get valid staff IDs for this org
        $validStaffIds = Staff::where('owner_id', $org->id)
            ->pluck('id')
            ->toArray();

        foreach ($records as $record) {
            $staffId = $record['staff_id'] ?? null;
            $status  = $record['status'] ?? null;

            // Skip invalid records silently
            if (! $staffId || ! in_array($staffId, $validStaffIds)) {
                continue;
            }

            if (! in_array($status, ['present', 'absent', 'half_day', 'leave'])) {
                continue;
            }

            $dateStr = \Carbon\Carbon::parse($date)->toDateString();

            $record_model = StaffAttendance::where('staff_id', $staffId)
                ->whereDate('date', $dateStr)
                ->first();

            if ($record_model) {
                $record_model->update([
                    'status'    => $status,
                    'note'      => $record['note'] ?? null,
                    'marked_by' => $markedBy,
                ]);
            } else {
                StaffAttendance::create([
                    'owner_id'  => $org->id,
                    'staff_id'  => $staffId,
                    'date'      => $dateStr,
                    'status'    => $status,
                    'note'      => $record['note'] ?? null,
                    'marked_by' => $markedBy,
                ]);
            }
        }
    }

    /**
     * Generate monthly attendance report with salary calculation.
     */
    public function monthlyReport(Organization $org, string $month): array
    {
        [$year, $monthNum] = explode('-', $month);
        $daysInMonth = Carbon::createFromDate($year, $monthNum, 1)->daysInMonth;

        $staffList = Staff::where('owner_id', $org->id)
            ->where('is_active', true)
            ->get();

        $attendanceData = StaffAttendance::where('owner_id', $org->id)
            ->whereYear('date', $year)
            ->whereMonth('date', $monthNum)
            ->get()
            ->groupBy('staff_id');

        $totalPayroll = 0;

        $report = $staffList->map(function ($staff) use ($attendanceData, $daysInMonth, &$totalPayroll) {
            $records   = $attendanceData->get($staff->id, collect());
            $present   = $records->where('status', 'present')->count();
            $absent    = $records->where('status', 'absent')->count();
            $halfDay   = $records->where('status', 'half_day')->count();
            $leave     = $records->where('status', 'leave')->count();

            $calculatedSalary = round(
                ($staff->salary / $daysInMonth) * ($present + $halfDay * 0.5),
                2
            );

            $totalPayroll += $calculatedSalary;

            return [
                'staff_id'          => $staff->id,
                'name'              => $staff->name,
                'role'              => $staff->role,
                'monthly_salary'    => $staff->salary,
                'present_days'      => $present,
                'absent_days'       => $absent,
                'half_day_days'     => $halfDay,
                'leave_days'        => $leave,
                'calculated_salary' => $calculatedSalary,
            ];
        });

        return [
            'month'         => $month,
            'days_in_month' => $daysInMonth,
            'staff'         => $report->values(),
            'total_payroll' => round($totalPayroll, 2),
        ];
    }
}
