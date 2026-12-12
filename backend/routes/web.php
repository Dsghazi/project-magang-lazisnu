<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;

Route::get('/', function () {
    return view('welcome');
});

// Fallback resmi penyajian file disk publik (/storage/...) agar tidak pernah terkena 403 signed-route Laravel
// meskipun symlink public/storage belum terbuat atau diakses melalui proxy Next.js.
Route::get('/storage/{path}', function (string $path) {
    $normalized = ltrim(str_replace('\\', '/', $path), '/');
    abort_if($normalized === '' || str_contains($normalized, '..'), 403);

    $disk = Storage::disk('public');
    abort_unless($disk->exists($normalized), 404);

    return response()->file($disk->path($normalized), [
        'Cache-Control' => 'public, max-age=86400',
    ]);
})->where('path', '.*');
