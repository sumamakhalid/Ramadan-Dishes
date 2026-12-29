<?php

namespace App\Services\Google;

/**
 * The verified claims we need from a Google ID token.
 */
final readonly class GoogleUser
{
    public function __construct(
        public string $id,
        public string $email,
        public bool $emailVerified,
        public ?string $name = null,
        public ?string $avatar = null,
    ) {}
}
