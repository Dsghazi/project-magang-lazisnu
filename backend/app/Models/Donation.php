<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Donation extends Model
{
    protected $fillable = [
        'invoice_number',
        'campaign_id',
        'zis_type',
        'zis_service_name',
        'user_id',
        'donor_salutation',
        'donor_name',
        'is_anonymous',
        'donor_whatsapp',
        'donor_email',
        'amount',
        'base_amount',
        'unique_code',
        'payment_method',
        'payment_method_name',
        'payment_proof_url',
        'payment_proof_note',
        'prayer',
        'aamiin_count',
        'status',
        'verified_by',
        'verified_at',
        'payment_confirmed_at',
        'cancel_reason',
        'cancelled_at',
        'reminder_sent_at',
        'access_key_hash',
    ];

    protected function casts(): array
    {
        return [
            'is_anonymous' => 'boolean',
            'amount' => 'integer',
            'base_amount' => 'integer',
            'unique_code' => 'integer',
            'aamiin_count' => 'integer',
            'verified_at' => 'datetime',
            'payment_confirmed_at' => 'datetime',
            'cancelled_at' => 'datetime',
            'reminder_sent_at' => 'datetime',
        ];
    }

    public function campaign(): BelongsTo
    {
        return $this->belongsTo(Campaign::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function verifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }
}
