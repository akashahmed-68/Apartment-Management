<?php

namespace App\Http\Controllers;

use App\Models\NotificationLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationLogController extends ApiController
{
    // GET /api/notification-logs
    public function index(Request $request): JsonResponse
    {
        $ownerId = $request->user()->owner_id;
        
        $query = NotificationLog::with(['resident', 'invoice'])
            ->where('owner_id', $ownerId);

        if ($channel = $request->channel) {
            $query->where('channel', $channel);
        }
        if ($type = $request->type) {
            $query->where('type', $type);
        }
        if ($status = $request->status) {
            $query->where('status', $status);
        }
        if ($residentId = $request->resident_id) {
            $query->where('resident_id', $residentId);
        }
        if ($month = $request->month) {
            [$year, $monthNum] = explode('-', $month);
            $query->whereYear('created_at', $year)->whereMonth('created_at', $monthNum);
        }

        return $this->paginatedResponse($query->orderByDesc('created_at'));
    }
}
