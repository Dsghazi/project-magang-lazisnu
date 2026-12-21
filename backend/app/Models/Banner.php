<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Banner extends Model
{
    protected $fillable = [
        'tag',
        'title',
        'subtitle',
        'cta_text',
        'action_type',
        'campaign_slug',
        'cta_link',
        'bg_gradient',
        'image_url',
        'show_text',
        'is_active',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'show_text' => 'boolean',
            'is_active' => 'boolean',
            'sort_order' => 'integer',
        ];
    }
}
