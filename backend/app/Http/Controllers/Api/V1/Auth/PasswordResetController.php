<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\ForgotPasswordRequest;
use App\Http\Requests\Auth\ResetPasswordRequest;
use App\Services\Auth\PasswordResetOtpService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\ValidationException;

class PasswordResetController extends Controller
{
    public function __construct(private readonly PasswordResetOtpService $otp) {}

    public function forgot(ForgotPasswordRequest $request): JsonResponse
    {
        $this->otp->send($request->validated('email'));

        // Same response whether or not the email exists.
        return ApiResponse::success(null, __('passwords.sent'));
    }

    public function reset(ResetPasswordRequest $request): JsonResponse
    {
        $status = $this->otp->reset(
            $request->validated('email'),
            $request->validated('otp'),
            $request->validated('password'),
        );

        if ($status !== Password::PASSWORD_RESET) {
            throw ValidationException::withMessages(['otp' => __('passwords.token')]);
        }

        return ApiResponse::success(null, __('passwords.reset'));
    }
}
