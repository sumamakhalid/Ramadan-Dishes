<?php

namespace App\Services\Google;

interface GoogleTokenVerifier
{
    /**
     * @throws InvalidGoogleTokenException when the token is invalid, expired or for another app.
     */
    public function verify(string $idToken): GoogleUser;
}
