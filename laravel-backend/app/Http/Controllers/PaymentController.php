<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use App\Models\Resident;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class PaymentController extends ApiController
{
    public function __construct(private NotificationService $notificationService) {}

    // GET /api/payments
    public function index(Request $request): JsonResponse
    {
        $ownerId = $request->user()->owner_id;
        
        $query = Payment::with(['apartment.building', 'apartment.activeResident', 'resident'])
            ->where('owner_id', $ownerId);

        if ($status = $request->status) {
            $query->where('status', $status);
        }
        if ($apartmentId = $request->apartment_id) {
            $query->where('apartment_id', $apartmentId);
        }
        if ($fromDate = $request->from_date) {
            $query->where('payment_date', '>=', $fromDate);
        }
        if ($toDate = $request->to_date) {
            $query->where('payment_date', '<=', $toDate);
        }
        if ($search = $request->search) {
            $query->where(function ($q) use ($search) {
                $q->whereHas('apartment', fn ($aq) => $aq->where('number', 'like', "%{$search}%"))
                  ->orWhereHas('resident', fn ($rq) => $rq->where('name', 'like', "%{$search}%"))
                  ->orWhereHas('apartment.building', fn ($bq) => $bq->where('name', 'like', "%{$search}%"));
            });
        }

        return $this->paginatedResponse($query->orderByDesc('created_at'));
    }

    // POST /api/payments
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'apartment_id'   => 'required|integer',
            'amount'         => 'required|numeric|min:0',
            'payment_method' => 'required|in:cash,card,bank_transfer,bkash,nagad,rocket',
            'payment_date'   => 'nullable|date',
            'late_fee'       => 'nullable|numeric|min:0',
            'transaction_id' => 'nullable|string|max:255',
            'status'         => 'nullable|in:pending,completed,failed,refunded',
            'due_date'       => 'nullable|date',
            'notes'          => 'nullable|string|max:1000',
            'months_paid'    => 'nullable|integer|min:1|max:12',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $ownerId = $request->user()->owner_id;

        // Auto-resolve active resident for apartment
        $resident = Resident::where('apartment_id', $request->apartment_id)
            ->where('owner_id', $ownerId)
            ->where('is_active', 1)
            ->first();

        $payment = Payment::create([
            'owner_id'       => $ownerId,
            'apartment_id'   => $request->apartment_id,
            'resident_id'    => $resident?->id,
            'amount'         => $request->amount,
            'late_fee'       => $request->late_fee ?? 0,
            'payment_method' => $request->payment_method,
            'status'         => $request->status ?? 'pending',
            'payment_date'   => $request->payment_date ?? now()->toDateString(),
            'due_date'       => $request->due_date,
            'transaction_id' => $request->transaction_id,
            'notes'          => $request->notes,
            'months_paid'    => $request->months_paid ?? 1,
        ]);

        return $this->createdResponse(
            $payment->load([
                'resident',
                'apartment' => fn ($q) => $q->with(['building', 'activeResident']),
            ]),
            'Payment recorded successfully.'
        );
    }

    // GET /api/payments/{id}
    public function show(int $id): JsonResponse
    {
        $payment = Payment::with([
                'resident',
                'apartment' => fn ($q) => $q->with(['building', 'activeResident']),
                'invoice',
            ])->findOrFail($id);
        return $this->successResponse($payment);
    }

    // PUT /api/payments/{id}/status
    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'status' => 'required|in:pending,completed,failed,refunded',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $payment = Payment::with([
                'resident',
                'apartment' => fn ($q) => $q->with(['building', 'activeResident']),
            ])->findOrFail($id);
        $oldStatus = $payment->status;
        $newStatus = $request->status;
        
        $payment->update(['status' => $newStatus]);

        // Send notification when payment is approved (completed)
        if ($oldStatus === 'pending' && $newStatus === 'completed') {
            try {
                $this->notificationService->sendPaymentConfirmation($payment);
            } catch (\Throwable $e) {
                // Log error but don't fail the request
                Log::error("Failed to send payment confirmation: " . $e->getMessage());
            }
        }

        return $this->successResponse($payment, 'Payment status updated.');
    }

    // GET /api/payments/{id}/receipt
    public function receipt(int $id): JsonResponse
    {
        $payment = Payment::with([
                'resident',
                'apartment' => fn ($q) => $q->with(['building', 'activeResident']),
                'organization',
            ])->findOrFail($id);

        return $this->successResponse([
            'id'               => $payment->id,
            'amount'           => $payment->amount,
            'late_fee'         => $payment->late_fee,
            'payment_method'   => $payment->payment_method,
            'status'           => $payment->status,
            'payment_date'     => $payment->payment_date,
            'transaction_id'   => $payment->transaction_id,
            'apartment_number' => $payment->apartment?->number,
            'apartment_floor'  => $payment->apartment?->floor,
            'building_name'    => $payment->apartment?->building?->name,
            'resident_name'    => $payment->resident?->name ?? $payment->apartment?->activeResident?->name,
            'resident_email'   => $payment->resident?->email,
            'resident_phone'   => $payment->resident?->phone,
            'organization_name'=> $payment->organization?->name,
        ]);
    }

    // GET /api/payments/export
    public function export(Request $request): JsonResponse
    {
        $ownerId = $request->user()->owner_id;
        $query = Payment::with([
                'resident',
                'apartment' => fn ($q) => $q->with(['building', 'activeResident']),
            ])
            ->where('owner_id', $ownerId);

        if ($status = $request->status) {
            $query->where('status', $status);
        }
        if ($apartmentId = $request->apartment_id) {
            $query->where('apartment_id', $apartmentId);
        }
        if ($fromDate = $request->from_date) {
            $query->where('payment_date', '>=', $fromDate);
        }
        if ($toDate = $request->to_date) {
            $query->where('payment_date', '<=', $toDate);
        }

        $payments = $query->orderByDesc('payment_date')->get();

        return $this->successResponse($payments);
    }

    // PUT /api/payments/{id}
    public function update(Request $request, int $id): JsonResponse
    {
        $payment = Payment::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'amount'         => 'nullable|numeric|min:0',
            'payment_method' => 'nullable|in:cash,card,bank_transfer,bkash,nagad,rocket',
            'payment_date'   => 'nullable|date',
            'late_fee'       => 'nullable|numeric|min:0',
            'transaction_id' => 'nullable|string|max:255',
            'due_date'       => 'nullable|date',
            'status'         => 'nullable|in:pending,completed,failed,refunded',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $payment->update(array_filter($request->only(
            'amount', 'payment_method', 'payment_date', 'late_fee',
            'transaction_id', 'due_date', 'status'
        ), fn ($v) => $v !== null));

        return $this->successResponse(
            $payment->load([
                'resident',
                'apartment' => fn ($q) => $q->with(['building', 'activeResident']),
            ]),
            'Payment updated.'
        );
    }

    // DELETE /api/payments/{id}
    public function destroy(int $id): JsonResponse
    {
        $payment = Payment::findOrFail($id);
        $payment->delete(); // soft delete
        return $this->noContentResponse();
    }
}
