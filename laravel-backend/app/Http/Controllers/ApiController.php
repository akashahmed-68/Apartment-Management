<?php

namespace App\Http\Controllers;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Query\Builder as QueryBuilder;
use Illuminate\Http\JsonResponse;
use Illuminate\Routing\Controller as BaseController;

abstract class ApiController extends BaseController
{
    /**
     * Return a standard success JSON response.
     */
    protected function successResponse(mixed $data = null, string $message = 'Success', int $code = 200): JsonResponse
    {
        $response = [
            'success' => true,
            'message' => $message,
        ];

        if ($data !== null) {
            $response['data'] = $data;
        }

        return response()->json($response, $code);
    }

    /**
     * Return a standard error JSON response.
     */
    protected function errorResponse(string $errorCode, string $message, int $httpCode = 400): JsonResponse
    {
        return response()->json([
            'success'    => false,
            'error_code' => $errorCode,
            'message'    => $message,
        ], $httpCode);
    }

    /**
     * Return a paginated JSON response from an Eloquent Builder or Collection.
     *
     * @param  Builder|QueryBuilder|\Illuminate\Database\Eloquent\Collection  $query
     */
    protected function paginatedResponse(Builder|QueryBuilder $query, int $perPage = 15): JsonResponse
    {
        $perPage = min((int) request('per_page', $perPage), 100);
        $page    = (int) request('page', 1);

        $paginator = $query->paginate($perPage, ['*'], 'page', $page);

        return response()->json([
            'success' => true,
            'data'    => $paginator->items(),
            'pagination' => [
                'total'        => $paginator->total(),
                'per_page'     => $paginator->perPage(),
                'current_page' => $paginator->currentPage(),
                'last_page'    => $paginator->lastPage(),
                'from'         => $paginator->firstItem(),
                'to'           => $paginator->lastItem(),
            ],
        ]);
    }

    /**
     * Return a created (201) success response.
     */
    protected function createdResponse(mixed $data, string $message = 'Created successfully'): JsonResponse
    {
        return $this->successResponse($data, $message, 201);
    }

    /**
     * Return a no-content (204) response.
     */
    protected function noContentResponse(): JsonResponse
    {
        return response()->json(['success' => true, 'message' => 'Deleted successfully']);
    }
}
