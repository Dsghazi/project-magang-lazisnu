<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Campaign extends Model
{
    protected $fillable = [
        'slug',
        'title',
        'category',
        'location',
        'badge',
        'image_url',
        'show_overlay_text',
        'story',
        'target_amount',
        'collected_amount',
        'donors_count',
        'days_left',
        'is_urgent',
        'is_featured',
        'status',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'target_amount' => 'integer',
            'collected_amount' => 'integer',
            'donors_count' => 'integer',
            'days_left' => 'integer',
            'show_overlay_text' => 'boolean',
            'is_urgent' => 'boolean',
            'is_featured' => 'boolean',
        ];
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updates(): HasMany
    {
        return $this->hasMany(CampaignUpdate::class)->orderByDesc('published_at');
    }

    public function donations(): HasMany
    {
        return $this->hasMany(Donation::class)->orderByDesc('created_at');
    }
}
