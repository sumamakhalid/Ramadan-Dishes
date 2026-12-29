<?php

namespace Tests\Feature;

use Tests\TestCase;

class CreditsPageTest extends TestCase
{
    public function test_credits_page_opens_and_is_linked_from_the_privacy_page(): void
    {
        $this->get('/privacy')->assertOk()->assertSee(route('credits'), false);
        $this->get('/credits')->assertOk()->assertSee('Photo credits');
    }
}
