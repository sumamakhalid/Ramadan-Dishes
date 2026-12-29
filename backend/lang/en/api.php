<?php

return [
    'ok' => 'OK.',
    'validation_failed' => 'The given data was invalid.',
    'unauthenticated' => 'Please log in first.',
    'forbidden' => 'You are not allowed to do this.',
    'not_found' => 'The requested resource was not found.',
    'method_not_allowed' => 'This method is not supported for this route.',
    'too_many_requests' => 'Too many requests. Please try again later.',
    'server_error' => 'Something went wrong. Please try again.',

    'auth' => [
        'registered' => 'Account created successfully.',
        'logged_in' => 'Welcome back!',
        'logged_out' => 'You have been logged out.',
        'google_invalid' => 'Could not verify your Google sign-in. Please try again.',
        'google_email_unverified' => 'Your Google email address is not verified.',
        'profile_updated' => 'Profile updated.',
        'otp_subject' => 'Your password reset code',
        'otp_greeting' => 'Hello :name,',
        'otp_line' => 'Your password reset code is:',
        'otp_expiry' => 'This code expires in :minutes minutes.',
        'otp_ignore' => 'If you did not request this, you can ignore this email.',
        'account_deleted' => 'Your account has been deleted.',
        'admin_cannot_delete' => 'Admin accounts cannot be deleted here.',
    ],

    'assistant' => [
        'daily_limit' => 'You have used all your questions for today. Please come back tomorrow.',
        'busy_today' => 'Ask the Chef has reached its limit for today. Please come back tomorrow.',
        'busy_now' => 'Many people are asking right now. Please try again in a minute.',
        'unavailable' => 'Ask the Chef is not available right now. Please try again later.',
        'invalid_history' => 'The conversation could not be read. Please start a new one.',
    ],

    'ai_dishes' => [
        'daily_limit' => 'No more new dishes can be made today. Please come back tomorrow.',
        'busy' => 'Many dishes are being made right now. Please try again in a minute.',
        'unavailable' => 'New dishes cannot be made right now. Please try again later.',
    ],

    'my_dishes' => [
        'saved' => 'Saved to your recipes.',
        'deleted' => 'Recipe deleted.',
        'invalid' => 'This recipe can no longer be saved. Ask for it again.',
        'full' => 'You can save up to :count recipes. Delete one first.',
    ],

    'content' => [
        'no_random_dish' => 'No dishes match these filters. Try changing them.',
        'favorite_added' => 'Added to favorites.',
        'favorite_removed' => 'Removed from favorites.',
        'match_summary' => 'You can make :count dish(es).',
        'groups' => [
            'basics' => 'Basics',
            'protein' => 'Protein',
            'vegetables' => 'Vegetables',
            'grains_dairy' => 'Grains & Dairy',
            'spices' => 'Spices',
            'other' => 'Other',
        ],
    ],
];
