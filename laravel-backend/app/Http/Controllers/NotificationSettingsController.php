<?php

namespace App\Http\Controllers;

use App\Models\NotificationSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class NotificationSettingsController extends ApiController
{
    // GET /api/notification-settings
    public function show(Request $request): JsonResponse
    {
        $ownerId = $request->user()->owner_id;

        // Create defaults if none exist
        $settings = NotificationSetting::firstOrCreate(
            ['owner_id' => $ownerId],
            [
                'email_enabled'    => false,
                'sms_enabled'      => false,
                'whatsapp_enabled' => false,
                'days_before_due'  => 3,
                'days_after_due'   => 1,
            ]
        );

        return $this->successResponse($settings);
    }

    // PUT /api/notification-settings
    public function update(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'email_enabled'    => 'nullable|boolean',
            'sms_enabled'      => 'nullable|boolean',
            'whatsapp_enabled' => 'nullable|boolean',
            'days_before_due'  => 'nullable|integer|min:1|max:30',
            'days_after_due'   => 'nullable|integer|min:1|max:30',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $ownerId  = $request->user()->owner_id;
        $settings = NotificationSetting::firstOrCreate(['owner_id' => $ownerId]);

        $settings->update(array_filter($request->only(
            'email_enabled',
            'sms_enabled',
            'whatsapp_enabled',
            'days_before_due',
            'days_after_due'
        ), fn ($v) => $v !== null));

        return $this->successResponse($settings->fresh(), 'Notification settings updated.');
    }
}
