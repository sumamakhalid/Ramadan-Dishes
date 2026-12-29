<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class PasswordResetOtp extends Notification
{
    use Queueable;

    public function __construct(
        public readonly string $otp,
        public readonly int $expiresInMinutes,
    ) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject(__('api.auth.otp_subject'))
            ->greeting(__('api.auth.otp_greeting', ['name' => $notifiable->name]))
            ->line(__('api.auth.otp_line'))
            ->line("**{$this->otp}**")
            ->line(__('api.auth.otp_expiry', ['minutes' => $this->expiresInMinutes]))
            ->line(__('api.auth.otp_ignore'));
    }
}
