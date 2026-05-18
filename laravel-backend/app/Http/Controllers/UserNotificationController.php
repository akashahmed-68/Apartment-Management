<?php

namespace App\Http\Controllers;

use App\Models\UserNotification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UserNotificationController extends ApiController
{
    // GET /api/notifications
    public function index(Request $request): JsonResponse
    {
        $query = UserNotification::where('user_id', $request->user()->id);

        if ($request->has('is_read')) {
            $query->where('is_read', (bool) $request->is_read);
        }

        return $this->paginatedResponse($query->orderByDesc('created_at'));
    }

    // PUT /api/notifications/{id}/read
    public function markRead(Request $request, int $id): JsonResponse
    {
        $notification = UserNotification::where('user_id', $request->user()->id)
            ->findOrFail($id);

        $notification->update([
            'is_read' => true,
            'read_at' => now(),
        ]);

        return $this->successResponse($notification, 'Notification marked as read.');
    }

    // PUT /api/notifications/read-all
    public function markAllRead(Request $request): JsonResponse
    {
        UserNotification::where('user_id', $request->user()->id)
            ->where('is_read', false)
            ->update(['is_read' => true, 'read_at' => now()]);

        return $this->successResponse(null, 'All notifications marked as read.');
    }

    // GET /api/notifications/unread-count
    public function unreadCount(Request $request): JsonResponse
    {
        $count = UserNotification::where('user_id', $request->user()->id)
            ->where('is_read', false)
            ->count();

        return $this->successResponse(['unread_count' => $count]);
    }
}
