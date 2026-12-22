<?php

namespace App\Services;

use App\Models\Donation;
use App\Models\PushSubscription;
use App\Models\User;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Throwable;

class DonorNotificationService
{
    public function sendRegistration(User $donor): void
    {
        $this->sendEmail(
            $donor->email,
            'Selamat datang di NU Care-LAZISNU Jombang',
            "Assalamu'alaikum {$donor->name},\n\nAkun donatur Anda berhasil dibuat. NPWZ Anda: {$donor->npwz}.\n\nTerima kasih telah menjadi bagian dari gerakan kebaikan NU Care-LAZISNU PCNU Kabupaten Jombang."
        );
        $this->sendPush($donor, [
            'title' => 'Pendaftaran Berhasil',
            'body' => 'Akun donatur dan NPWZ Anda telah berhasil dibuat.',
            'url' => '/akun',
            'tag' => 'donor-registration',
        ]);
    }

    public function sendDonationCreated(Donation $donation): void
    {
        $donor = $donation->user_id ? User::query()->find($donation->user_id) : null;
        $amount = 'Rp'.number_format((int) $donation->amount, 0, ',', '.');
        $body = "Assalamu'alaikum {$donation->donor_name},\n\nDonasi Anda berhasil dicatat dengan nomor transaksi {$donation->invoice_number}.\nNominal: {$amount}.\nStatus: Menunggu pembayaran/konfirmasi.\n\nSilakan lanjutkan pembayaran sesuai metode yang dipilih dan unggah bukti pembayaran melalui halaman transaksi.";
        $this->sendEmail($donation->donor_email, 'Donasi berhasil dicatat - '.$donation->invoice_number, $body);

        if ($donor) {
            $this->sendPush($donor, [
                'title' => 'Donasi Berhasil Dicatat',
                'body' => "Transaksi {$donation->invoice_number} sebesar {$amount} menunggu pembayaran.",
                'url' => '/donasi-saya/'.$donation->invoice_number,
                'tag' => 'donation-'.$donation->id,
            ]);
        }
    }

    public function sendDonationVerified(Donation $donation): void
    {
        $donor = $donation->user_id ? User::query()->find($donation->user_id) : null;
        $amount = 'Rp'.number_format((int) $donation->amount, 0, ',', '.');
        $this->sendEmail(
            $donation->donor_email,
            'Donasi telah diverifikasi - '.$donation->invoice_number,
            "Assalamu'alaikum {$donation->donor_name},\n\nAlhamdulillah, donasi Anda sebesar {$amount} dengan nomor transaksi {$donation->invoice_number} telah diverifikasi oleh admin NU Care-LAZISNU Jombang. Terima kasih atas kepercayaan dan kebaikan Anda."
        );

        if ($donor) {
            $this->sendPush($donor, [
                'title' => 'Donasi Telah Diverifikasi',
                'body' => "Terima kasih. Transaksi {$donation->invoice_number} sudah diverifikasi.",
                'url' => '/donasi-saya/'.$donation->invoice_number,
                'tag' => 'verified-'.$donation->id,
            ]);
        }
    }

    public function sendDonationReminder(Donation $donation): bool
    {
        $amount = 'Rp'.number_format((int) $donation->amount, 0, ',', '.');
        $emailSent = $this->sendEmail(
            $donation->donor_email,
            'Pengingat pembayaran donasi - '.$donation->invoice_number,
            "Assalamu'alaikum {$donation->donor_name},\n\nKami mengingatkan bahwa transaksi donasi {$donation->invoice_number} sebesar {$amount} masih menunggu pembayaran/konfirmasi. Jika sudah membayar, silakan unggah bukti pembayaran. Abaikan pesan ini apabila pembayaran sudah dilakukan dan sedang diverifikasi."
        );

        $pushSent = false;
        if ($donation->user_id) {
            $donor = User::query()->find($donation->user_id);
            if ($donor) {
                $pushSent = $this->sendPush($donor, [
                    'title' => 'Pengingat Donasi',
                    'body' => "Transaksi {$donation->invoice_number} sebesar {$amount} masih menunggu pembayaran/konfirmasi.",
                    'url' => '/donasi-saya/'.$donation->invoice_number,
                    'tag' => 'reminder-'.$donation->id,
                ]);
            }
        }

        return $emailSent || $pushSent;
    }

    private function sendEmail(?string $email, string $subject, string $body): bool
    {
        $email = trim((string) $email);
        if ($email === '' || str_ends_with(strtolower($email), '@donatur.lazisnujombang.local')) {
            return false;
        }

        if (config('mail.default') === 'log' || config('mail.default') === 'array') {
            Log::info('Donor email notification is not delivered because the mailer is configured for logging/testing.', [
                'email' => $email,
                'subject' => $subject,
            ]);
            return false;
        }

        try {
            Mail::raw($body, function ($message) use ($email, $subject) {
                $message->to($email)->subject($subject);
            });
            return true;
        } catch (Throwable $exception) {
            Log::warning('Donor email notification failed.', [
                'email' => $email,
                'subject' => $subject,
                'error' => $exception->getMessage(),
            ]);
            return false;
        }
    }

    private function sendPush(User $donor, array $payload): bool
    {
        $publicKey = (string) config('services.webpush.public_key');
        $privateKey = (string) config('services.webpush.private_key');
        $subject = (string) config('services.webpush.subject');

        if ($publicKey === '' || $privateKey === '' || ! class_exists(\Minishlink\WebPush\WebPush::class)) {
            return false;
        }

        $subscriptions = PushSubscription::query()->where('user_id', $donor->id)->get();
        if ($subscriptions->isEmpty()) {
            return false;
        }

        try {
            $webPush = new \Minishlink\WebPush\WebPush([
                'VAPID' => [
                    'subject' => $subject,
                    'publicKey' => $publicKey,
                    'privateKey' => $privateKey,
                ],
            ]);

            foreach ($subscriptions as $stored) {
                $webPush->sendOneNotification(
                    \Minishlink\WebPush\Subscription::create([
                        'endpoint' => $stored->endpoint,
                        'keys' => [
                            'p256dh' => $stored->public_key,
                            'auth' => $stored->auth_token,
                        ],
                        'contentEncoding' => $stored->content_encoding,
                    ]),
                    json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR)
                );
            }

            $sent = false;
            foreach ($webPush->flush() as $report) {
                if ($report->isSuccess()) {
                    $sent = true;
                } elseif ($report->isSubscriptionExpired()) {
                    $endpoint = (string) $report->getEndpoint();
                    PushSubscription::query()
                        ->where('endpoint_hash', hash('sha256', $endpoint))
                        ->delete();
                }
            }

            return $sent;
        } catch (Throwable $exception) {
            Log::warning('Web Push notification failed.', [
                'donor_id' => $donor->id,
                'error' => $exception->getMessage(),
            ]);
            return false;
        }
    }
}
