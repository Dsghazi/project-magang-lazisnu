<?php

namespace App\Console\Commands;

use App\Models\Donation;
use App\Services\DonorNotificationService;
use Illuminate\Console\Command;

class SendDonationReminders extends Command
{
    protected $signature = 'donations:send-reminders';

    protected $description = 'Kirim pengingat email dan Chrome Push untuk donasi pending yang berumur minimal 24 jam.';

    public function handle(DonorNotificationService $notifications): int
    {
        $sent = 0;

        Donation::query()
            ->where('status', 'pending')
            ->where('created_at', '<=', now()->subHours(24))
            ->whereNull('reminder_sent_at')
            ->orderBy('id')
            ->chunkById(100, function ($donations) use ($notifications, &$sent) {
                foreach ($donations as $donation) {
                    if ($notifications->sendDonationReminder($donation)) {
                        $donation->forceFill(['reminder_sent_at' => now()])->save();
                        $sent++;
                    }
                }
            });

        $this->info("Pengingat donasi berhasil dikirim ke {$sent} transaksi.");
        return self::SUCCESS;
    }
}
