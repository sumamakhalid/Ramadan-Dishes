<?php

namespace App\Support;

use Illuminate\Contracts\Pagination\Paginator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Http\Resources\Json\ResourceCollection;

/**
 * Builds the envelope every API response uses: { success, message, data }.
 */
class ApiResponse
{
    /** Keep non-English characters readable in responses instead of \u-escaped. */
    private const JSON_FLAGS = JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES;

    public static function success(mixed $data = null, ?string $message = null, int $status = 200): JsonResponse
    {
        // Paginated resource collections carry links/meta; keep them next to the items.
        if ($data instanceof ResourceCollection && $data->resource instanceof Paginator) {
            $payload = $data->response()->getData(true);

            return response()->json([
                'success' => true,
                'message' => $message ?? __('api.ok'),
                'data' => $payload['data'],
                'meta' => $payload['meta'] ?? null,
                'links' => $payload['links'] ?? null,
            ], $status, [], self::JSON_FLAGS);
        }

        if ($data instanceof JsonResource) {
            $data = $data->resolve(request());
        }

        return response()->json([
            'success' => true,
            'message' => $message ?? __('api.ok'),
            'data' => $data,
        ], $status, [], self::JSON_FLAGS);
    }

    public static function error(string $message, int $status = 400, mixed $data = null): JsonResponse
    {
        return response()->json([
            'success' => false,
            'message' => $message,
            'data' => $data,
        ], $status, [], self::JSON_FLAGS);
    }
}
