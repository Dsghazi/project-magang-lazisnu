<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ZisService extends Model
{
    protected $fillable = [
        'name',
        'slug',
        'type',
        'short_description',
        'description',
        'icon',
        'color_scheme',
        'default_amount',
        'nisab_info',
        'is_active',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'default_amount' => 'integer',
            'is_active' => 'boolean',
            'sort_order' => 'integer',
        ];
    }
}
