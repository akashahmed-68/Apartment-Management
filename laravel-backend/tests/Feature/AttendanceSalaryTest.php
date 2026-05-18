<?php

namespace Tests\Feature;

use App\Models\Staff;
use App\Models\StaffAttendance;
use App\Services\AttendanceService;
use Tests\TestCase;

class AttendanceSalaryTest extends TestCase
{
    #[\PHPUnit\Framework\Attributes\Test]
    public function calculated_salary_formula_is_correct_for_full_month(): void
    {
        ['org' => $org, 'user' => $user] = $this->createOrg();

        // Staff with 30,000 monthly salary
        $staff = Staff::create([
            'owner_id'  => $org->id,
            'name'      => 'Test Staff',
            'role'      => 'security_guard',
            'salary'    => 30000,
            'is_active' => true,
        ]);

        // June 2026 has 30 days
        // Present: 20 days, Half-day: 4 days, Absent: 6 days
        $month = '2026-06';
        $this->createAttendanceRecords($org->id, $staff->id, $month, 20, 4, 6, 0);

        $service = new AttendanceService();
        $report  = $service->monthlyReport($org, $month);

        $staffReport = collect($report['staff'])->firstWhere('staff_id', $staff->id);

        // Formula: ROUND(30000 / 30 * (20 + 4 * 0.5), 2)
        // = ROUND(1000 * 22, 2) = 22000.00
        $this->assertEquals(22000.00, $staffReport['calculated_salary']);
        $this->assertEquals(20, $staffReport['present_days']);
        $this->assertEquals(4, $staffReport['half_day_days']);
        $this->assertEquals(6, $staffReport['absent_days']);
    }

    #[\PHPUnit\Framework\Attributes\Test]
    public function calculated_salary_is_zero_for_fully_absent_staff(): void
    {
        ['org' => $org] = $this->createOrg();

        $staff = Staff::create([
            'owner_id'  => $org->id,
            'name'      => 'Absent Staff',
            'role'      => 'cleaner',
            'salary'    => 15000,
            'is_active' => true,
        ]);

        // No attendance records = 0 present days
        $service = new AttendanceService();
        $report  = $service->monthlyReport($org, '2026-06');

        $staffReport = collect($report['staff'])->firstWhere('staff_id', $staff->id);

        $this->assertEquals(0.00, $staffReport['calculated_salary']);
    }

    #[\PHPUnit\Framework\Attributes\Test]
    public function total_payroll_is_sum_of_all_staff_calculated_salaries(): void
    {
        ['org' => $org] = $this->createOrg();

        $staff1 = Staff::create(['owner_id' => $org->id, 'name' => 'Staff 1', 'role' => 'guard', 'salary' => 20000, 'is_active' => true]);
        $staff2 = Staff::create(['owner_id' => $org->id, 'name' => 'Staff 2', 'role' => 'cleaner', 'salary' => 10000, 'is_active' => true]);

        $month = '2026-06'; // 30 days

        // Staff 1: 30 present days = full salary 20000
        $this->createAttendanceRecords($org->id, $staff1->id, $month, 30, 0, 0, 0);

        // Staff 2: 15 present days = half salary 5000
        $this->createAttendanceRecords($org->id, $staff2->id, $month, 15, 0, 15, 0);

        $service = new AttendanceService();
        $report  = $service->monthlyReport($org, $month);

        // Total payroll = 20000 + 5000 = 25000
        $this->assertEquals(25000.00, $report['total_payroll']);
    }

    #[\PHPUnit\Framework\Attributes\Test]
    public function attendance_upsert_updates_existing_record(): void
    {
        ['org' => $org, 'user' => $user] = $this->createOrg();

        $staff = Staff::create([
            'owner_id'  => $org->id,
            'name'      => 'Upsert Staff',
            'role'      => 'guard',
            'salary'    => 10000,
            'is_active' => true,
        ]);

        $service = new AttendanceService();
        $date    = '2026-06-15';

        // First save: present
        $service->upsertRecords($org, $date, [
            ['staff_id' => $staff->id, 'status' => 'present'],
        ], $user->id);

        $attendance = \App\Models\StaffAttendance::where('staff_id', $staff->id)->where('date', 'like', '2026-06-15%')->first();
        $this->assertNotNull($attendance);
        $this->assertEquals('present', $attendance->status);

        // Update to absent
        $service->upsertRecords($org, $date, [
            ['staff_id' => $staff->id, 'status' => 'absent'],
        ], $user->id);

        $attendance->refresh();
        $this->assertEquals('absent', $attendance->status);
        $this->assertDatabaseCount('staff_attendance', 1); // still only 1 record
    }

    #[\PHPUnit\Framework\Attributes\Test]
    public function attendance_upsert_skips_invalid_staff_ids(): void
    {
        ['org' => $org, 'user' => $user] = $this->createOrg();

        $service = new AttendanceService();

        // Staff ID 99999 doesn't belong to this org
        $service->upsertRecords($org, '2026-06-15', [
            ['staff_id' => 99999, 'status' => 'present'],
        ], $user->id);

        $this->assertDatabaseCount('staff_attendance', 0);
    }

    // -------------------------------------------------------------------------
    // Helper
    // -------------------------------------------------------------------------

    private function createAttendanceRecords(
        int $ownerId,
        int $staffId,
        string $month,
        int $presentDays,
        int $halfDays,
        int $absentDays,
        int $leaveDays
    ): void {
        [$year, $monthNum] = explode('-', $month);
        $day = 1;

        $statuses = array_merge(
            array_fill(0, $presentDays, 'present'),
            array_fill(0, $halfDays, 'half_day'),
            array_fill(0, $absentDays, 'absent'),
            array_fill(0, $leaveDays, 'leave'),
        );

        foreach ($statuses as $status) {
            StaffAttendance::create([
                'owner_id' => $ownerId,
                'staff_id' => $staffId,
                'date'     => "{$year}-{$monthNum}-" . str_pad($day, 2, '0', STR_PAD_LEFT),
                'status'   => $status,
            ]);
            $day++;
        }
    }
}
