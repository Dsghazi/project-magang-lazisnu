<?php

namespace App\Support;

class StorageUrl
{
    public static function fromDiskPath(?string $path): ?string
    {
        $clean = ltrim(str_replace('\\', '/', trim((string) $path)), '/');
        if ($clean === '') {
            return null;
        }

        return '/storage/'.$clean;
    }

    public static function normalize(?string $url): ?string
    {
        if ($url === null) {
            return null;
        }

        $raw = trim($url);
        if ($raw === '') {
            return '';
        }

        if (str_starts_with($raw, '/storage/') || str_starts_with($raw, '/images/')) {
            return $raw;
        }

        if (str_starts_with($raw, 'data:') || str_starts_with($raw, 'blob:')) {
            return $raw;
        }

        $parsed = parse_url($raw);
        $path = (string) ($parsed['path'] ?? '');
        $host = strtolower((string) ($parsed['host'] ?? ''));

        if ($host !== '' && str_starts_with($path, '/storage/')) {
            $appHost = strtolower((string) (parse_url((string) config('app.url'), PHP_URL_HOST) ?? ''));
            if ($host === $appHost || self::isLocalOrPrivateHost($host)) {
                $query = isset($parsed['query']) && $parsed['query'] !== '' ? '?'.$parsed['query'] : '';

                return $path.$query;
            }
        }

        return $raw;
    }

    private static function isLocalOrPrivateHost(string $host): bool
    {
        if (in_array($host, ['localhost', '127.0.0.1', '0.0.0.0', '::1', '[::1]'], true)) {
            return true;
        }

        if (filter_var($host, FILTER_VALIDATE_IP, FILTER_FLAG_IPV4)) {
            return filter_var(
                $host,
                FILTER_VALIDATE_IP,
                FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE
            ) === false;
        }

        return false;
    }
}
