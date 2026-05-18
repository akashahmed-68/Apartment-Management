<?php

namespace App\Http\Controllers;

use App\Models\Expense;
use App\Models\ExpenseCategory;
use App\Models\Payment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ExpenseController extends ApiController
{
    // GET /api/expenses
    public function index(Request $request): JsonResponse
    {
        $ownerId = $request->user()->owner_id;
        
        $query = Expense::with(['category', 'building'])
            ->where('owner_id', $ownerId);

        if ($categoryId = $request->category_id) {
            $query->where('category_id', $categoryId);
        }
        if ($buildingId = $request->building_id) {
            $query->where('building_id', $buildingId);
        }
        if ($month = $request->month) {
            [$year, $monthNum] = explode('-', $month);
            $query->whereYear('expense_date', $year)->whereMonth('expense_date', $monthNum);
        }
        if ($search = $request->search) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        return $this->paginatedResponse($query->orderByDesc('expense_date'));
    }

    // POST /api/expenses
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'title'        => 'required|string|max:255',
            'amount'       => 'required|numeric|min:0.01',
            'expense_date' => 'required|date',
            'category_id'  => 'nullable|integer',
            'building_id'  => 'nullable|integer',
            'description'  => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $ownerId = $request->user()->owner_id;

        // Validate category belongs to org
        if ($request->category_id) {
            $exists = ExpenseCategory::where('id', $request->category_id)
                ->where('owner_id', $ownerId)
                ->exists();
            if (! $exists) {
                return $this->errorResponse('NOT_FOUND', 'Expense category not found.', 404);
            }
        }

        $expense = Expense::create([
            'owner_id'     => $ownerId,
            'building_id'  => $request->building_id,
            'category_id'  => $request->category_id,
            'title'        => $request->title,
            'amount'       => $request->amount,
            'expense_date' => $request->expense_date,
            'description'  => $request->description,
            'created_by'   => $request->user()->id,
        ]);

        return $this->createdResponse($expense->load('category'), 'Expense recorded successfully.');
    }

    // GET /api/expenses/{id}
    public function show(int $id): JsonResponse
    {
        $expense = Expense::with(['category', 'building'])->findOrFail($id);
        return $this->successResponse($expense);
    }

    // PUT /api/expenses/{id}
    public function update(Request $request, int $id): JsonResponse    {
        $expense = Expense::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'title'        => 'required|string|max:255',
            'amount'       => 'required|numeric|min:0.01',
            'expense_date' => 'required|date',
            'category_id'  => 'nullable|integer',
            'building_id'  => 'nullable|integer',
            'description'  => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $expense->update($request->only('title', 'amount', 'expense_date', 'category_id', 'building_id', 'description'));

        return $this->successResponse($expense->load('category'), 'Expense updated.');
    }

    // DELETE /api/expenses/{id}
    public function destroy(int $id): JsonResponse
    {
        $expense = Expense::findOrFail($id);
        $expense->delete();
        return $this->noContentResponse();
    }

    // GET /api/expenses/summary
    public function summary(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'month' => 'required|date_format:Y-m',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        [$year, $monthNum] = explode('-', $request->month);
        $ownerId = $request->user()->owner_id;

        $totalExpenses = Expense::where('owner_id', $ownerId)
            ->whereYear('expense_date', $year)
            ->whereMonth('expense_date', $monthNum)
            ->sum('amount');

        $totalIncome = Payment::where('owner_id', $ownerId)
            ->where('status', 'completed')
            ->whereYear('payment_date', $year)
            ->whereMonth('payment_date', $monthNum)
            ->sum('amount');

        $categoryBreakdown = Expense::where('owner_id', $ownerId)
            ->whereYear('expense_date', $year)
            ->whereMonth('expense_date', $monthNum)
            ->with('category')
            ->get()
            ->groupBy('category_id')
            ->map(function ($items) {
                $category = $items->first()->category;
                return [
                    'category_id'   => $items->first()->category_id,
                    'category_name' => $category?->name ?? 'Uncategorized',
                    'color'         => $category?->color ?? '#6366f1',
                    'total'         => $items->sum('amount'),
                    'count'         => $items->count(),
                ];
            })
            ->values();

        return $this->successResponse([
            'total_expenses'       => (float) $totalExpenses,
            'total_income'         => (float) $totalIncome,
            'net_profit'           => (float) ($totalIncome - $totalExpenses),
            'category_breakdown'   => $categoryBreakdown,
        ]);
    }

    // GET /api/expenses/categories
    public function categories(Request $request): JsonResponse
    {
        $categories = ExpenseCategory::where('owner_id', $request->user()->owner_id)
            ->withCount('expenses')
            ->orderBy('name')
            ->get();

        return $this->successResponse($categories);
    }

    // POST /api/expenses/categories
    public function storeCategory(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'name'  => 'required|string|max:100',
            'color' => 'nullable|string|max:20',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $ownerId = $request->user()->owner_id;

        // Unique name per org
        if (ExpenseCategory::where('owner_id', $ownerId)->where('name', $request->name)->exists()) {
            return $this->errorResponse('DUPLICATE', 'A category with this name already exists.', 409);
        }

        $category = ExpenseCategory::create([
            'owner_id' => $ownerId,
            'name'     => $request->name,
            'color'    => $request->color ?? '#6366f1',
        ]);

        return $this->createdResponse($category, 'Category created.');
    }

    // DELETE /api/expenses/categories/{id}
    public function destroyCategory(int $id): JsonResponse
    {
        $category = ExpenseCategory::findOrFail($id);

        // Null out category_id on referencing expenses
        Expense::where('category_id', $category->id)->update(['category_id' => null]);

        $category->delete();

        return $this->noContentResponse();
    }
}
