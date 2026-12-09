<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ContactMessage extends Model
{
    protected $fillable = [
        'name',
        'email',
        'phone',
        'subject',
        'message',
        'admin_reply',
        'is_public',
        'status',
        'replied_at',
    ];

    protected function casts(): array
    {
        return [
            'is_public' => 'boolean',
            'replied_at' => 'datetime',
        ];
    }
}
