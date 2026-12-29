<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Resend, Postmark, AWS, and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    /*
     * AI model behind "Ask the Chef". Without a key the chat says it is not available.
     */
    'groq' => [
        'key' => env('GROQ_API_KEY'),
        'url' => env('GROQ_URL', 'https://api.groq.com/openai/v1/chat/completions'),
    ],

    /*
     * Draws pictures for AI dishes. Without both values those dishes have no picture.
     */
    'cloudflare' => [
        'account_id' => env('CLOUDFLARE_ACCOUNT_ID'),
        'token' => env('CLOUDFLARE_API_TOKEN'),
        'image_model' => env('CLOUDFLARE_IMAGE_MODEL', '@cf/black-forest-labs/flux-2-klein-4b'),
    ],

    /*
     * Draws the picture when Cloudflare can't, for example when its daily allowance is used up.
     */
    'hugging_face' => [
        'token' => env('HUGGINGFACE_TOKEN'),
        'space' => env('HUGGINGFACE_SPACE', 'black-forest-labs-flux-1-schnell.hf.space'),
    ],

    /*
     * Draws the picture when both others can't. Uses up the account's credit.
     */
    'pollinations' => [
        'key' => env('POLLINATIONS_KEY'),
        'image_model' => env('POLLINATIONS_IMAGE_MODEL', 'black-forest-labs/flux.1-schnell'),
    ],

    /*
     * Google sign-in. The mobile app sends an ID token whose audience is one of
     * these client IDs. With @react-native-google-signin the audience is the
     * *web* client ID passed as `webClientId`, so configure that one too.
     */
    'google' => [
        'client_ids' => array_values(array_filter([
            env('GOOGLE_WEB_CLIENT_ID'),
            env('GOOGLE_ANDROID_CLIENT_ID'),
            env('GOOGLE_IOS_CLIENT_ID'),
        ])),
        'tokeninfo_url' => env('GOOGLE_TOKENINFO_URL', 'https://oauth2.googleapis.com/tokeninfo'),
    ],

];
