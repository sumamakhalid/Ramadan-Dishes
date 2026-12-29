<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Events\RecordEventRequest;
use App\Models\AppEvent;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;

class AppEventController extends Controller
{
    public function __invoke(RecordEventRequest $request): JsonResponse
    {
        AppEvent::record($request->validated('name'));

        return ApiResponse::success(status: 201);
    }
}
