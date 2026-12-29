<?php

return [
    /*
     * Initial admin account created by AdminUserSeeder.
     */
    'admin' => [
        'name' => env('ADMIN_NAME', 'Admin'),
        'email' => env('ADMIN_EMAIL', 'admin@ramadandishes.test'),
        'password' => env('ADMIN_PASSWORD'),
    ],

    /*
     * Shown on the public privacy policy and account deletion pages.
     */
    'contact_email' => env('CONTACT_EMAIL'),

    /*
     * Generate local placeholder images while seeding (requires the GD extension).
     */
    'seed_placeholder_images' => env('SEED_PLACEHOLDER_IMAGES', true),

    /*
     * Password reset one-time codes.
     */
    'otp' => [
        'length' => 6,
        'expires_minutes' => 15,
        'max_attempts' => 5,
    ],

    /*
     * "Ask the Chef" chat. Both limits are per day; Groq's free plan allows 100 questions
     * a day for each model. Models are tried in this order.
     */
    'assistant' => [
        'models' => array_values(array_filter(array_map('trim', explode(',', env(
            'ASSISTANT_MODELS',
            'openai/gpt-oss-120b,qwen/qwen3.8-27b,openai/gpt-oss-20b',
        ))))),
        'daily_per_user' => (int) env('ASSISTANT_DAILY_PER_USER', 10),
        'daily_total' => (int) env('ASSISTANT_DAILY_TOTAL', 200),
        'limit_store' => env('ASSISTANT_LIMIT_STORE', 'database'),
    ],

    /*
     * Dishes the AI makes from people's answers. They are saved and shared, so each is made once.
     * `target` is how many matching dishes someone should have; the rest are limits per day.
     */
    'ai_dishes' => [
        // For each of the five meals, spread over the countries someone picked: 25 dishes in all.
        'per_meal' => (int) env('AI_DISHES_PER_MEAL', 5),
        'daily_per_person' => (int) env('AI_DISHES_DAILY_PER_PERSON', 40),
        'daily_total' => (int) env('AI_DISHES_DAILY_TOTAL', 80),
    ],
];
