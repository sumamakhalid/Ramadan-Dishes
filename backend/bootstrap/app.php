<?php

use App\Http\Middleware\SetLocale;
use App\Support\ApiResponse;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Exceptions\ThrottleRequestsException;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\IpUtils;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Symfony\Component\HttpKernel\Exception\MethodNotAllowedHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Run first so throttling, auth and validation errors are already in the app's language.
        $middleware->api(prepend: [SetLocale::class]);

        // The host's load balancer (Render) forwards public HTTPS
        // traffic over a private address; trust its forwarded scheme so links use https://.
        $middleware->trustProxies(at: IpUtils::PRIVATE_SUBNETS);

        // API guests get a JSON 401 (see the renderer below) instead of a redirect.
        $middleware->redirectGuestsTo(fn (Request $request) => $request->is('api/*') ? null : '/admin/login');
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $isApi = fn (Request $request) => $request->is('api/*') || $request->expectsJson();

        $exceptions->shouldRenderJsonWhen($isApi);

        // Every API error uses the same { success, message, data } envelope.
        $exceptions->render(function (Throwable $e, Request $request) use ($isApi) {
            if (! $isApi($request)) {
                return null;
            }

            return match (true) {
                $e instanceof ValidationException => ApiResponse::error(
                    $e->validator->errors()->first() ?: __('api.validation_failed'),
                    $e->status,
                    ['errors' => $e->errors()],
                ),
                $e instanceof AuthenticationException => ApiResponse::error(__('api.unauthenticated'), 401),
                $e instanceof ThrottleRequestsException => ApiResponse::error(__('api.too_many_requests'), 429)
                    ->withHeaders($e->getHeaders()),
                $e instanceof AccessDeniedHttpException => ApiResponse::error(__('api.forbidden'), 403),
                $e instanceof NotFoundHttpException => ApiResponse::error(__('api.not_found'), 404),
                $e instanceof MethodNotAllowedHttpException => ApiResponse::error(__('api.method_not_allowed'), 405),
                $e instanceof HttpExceptionInterface => ApiResponse::error(
                    $e->getMessage() ?: __('api.server_error'),
                    $e->getStatusCode(),
                )->withHeaders($e->getHeaders()),
                default => ApiResponse::error(
                    config('app.debug') ? $e->getMessage() : __('api.server_error'),
                    500,
                ),
            };
        });
    })->create();
