<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

/*
|--------------------------------------------------------------------------
| Scheduled Commands
|--------------------------------------------------------------------------
|
| Payment due reminders run daily at 09:00 (configurable via NOTIFICATION_TIME).
| Overdue alerts run daily at 09:00 as well.
|
*/

$notificationTime = env('NOTIFICATION_TIME', '09:00');

Schedule::command('notifications:send-due-reminders')
    ->dailyAt($notificationTime)
    ->withoutOverlapping()
    ->runInBackground();

Schedule::command('notifications:send-overdue-alerts')
    ->dailyAt($notificationTime)
    ->withoutOverlapping()
    ->runInBackground();
