<?php

namespace App\Services\Google;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;

/**
 * Verifies ID tokens with Google's tokeninfo endpoint. Google checks the
 * signature and expiry; we then make sure the token was issued for one of
 * our client IDs (web / Android / iOS) by Google itself.
 */
class TokenInfoGoogleTokenVerifier implements GoogleTokenVerifier
{
    private const ISSUERS = ['accounts.google.com', 'https://accounts.google.com'];

    /**
     * @param  string[]  $clientIds
     */
    public function __construct(
        private readonly array $clientIds,
        private readonly string $tokenInfoUrl,
    ) {}

    public function verify(string $idToken): GoogleUser
    {
        if ($this->clientIds === []) {
            throw new InvalidGoogleTokenException('No Google client IDs are configured.');
        }

        try {
            $response = Http::timeout(10)->get($this->tokenInfoUrl, ['id_token' => $idToken]);
        } catch (ConnectionException $e) {
            throw new InvalidGoogleTokenException('Could not reach Google.', previous: $e);
        }

        if (! $response->successful()) {
            throw new InvalidGoogleTokenException('Google rejected the token.');
        }

        $claims = $response->json();

        if (! in_array($claims['aud'] ?? null, $this->clientIds, true)) {
            throw new InvalidGoogleTokenException('Token audience does not match this app.');
        }

        if (! in_array($claims['iss'] ?? null, self::ISSUERS, true)) {
            throw new InvalidGoogleTokenException('Token was not issued by Google.');
        }

        if ((int) ($claims['exp'] ?? 0) < time()) {
            throw new InvalidGoogleTokenException('Token has expired.');
        }

        if (empty($claims['sub']) || empty($claims['email'])) {
            throw new InvalidGoogleTokenException('Token is missing required claims.');
        }

        return new GoogleUser(
            id: (string) $claims['sub'],
            email: strtolower($claims['email']),
            // tokeninfo returns booleans as the strings "true"/"false".
            emailVerified: filter_var($claims['email_verified'] ?? false, FILTER_VALIDATE_BOOLEAN),
            name: $claims['name'] ?? null,
            avatar: $claims['picture'] ?? null,
        );
    }
}
