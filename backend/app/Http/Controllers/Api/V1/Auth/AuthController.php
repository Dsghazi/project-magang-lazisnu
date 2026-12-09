<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Api\V1\BaseApiController;
use App\Models\User;
use App\Services\ActivityLogger;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class AuthController extends BaseApiController
{
    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
            'device_name' => ['nullable', 'string', 'max:100'],
        ]);

        try {
            /** @var User|null $user */
            $user = User::query()
                ->with('roles.permissions')
                ->where('email', $validated['email'])
                ->first();
        } catch (QueryException) {
            return $this->error('Database MySQL belum aktif. Silakan nyalakan layanan MySQL terlebih dahulu.', 503);
        }

        if (! $user || ! Hash::check($validated['password'], $user->password)) {
            return $this->error('Email atau kata sandi tidak valid.', 401);
        }

        if (! $user->isAdmin()) {
            return $this->error('Akun ini bukan akun administrator. Silakan masuk melalui portal donatur.', 403);
        }

        if (! $user->is_active) {
            return $this->error('Akun administrator Anda sedang dinonaktifkan.', 403);
        }

        $tokenName = $validated['device_name'] ?? 'admin-web';
        // Sanctum expiration is disabled for this project; tokens are revoked on logout.
        $token = $user->createToken($tokenName)->plainTextToken;

        $user->forceFill(['last_login_at' => now()])->save();

        ActivityLogger::record(
            action: 'login',
            module: 'auth',
            description: "Admin {$user->name} berhasil masuk ke Dashboard Admin.",
            user: $user,
            subject: $user,
            properties: ['device_name' => $tokenName],
            request: $request,
        );

        return $this->success([
            'token' => $token,
            'token_type' => 'Bearer',
            'user' => $this->formatUser($user),
            'roles' => $user->roles->map(fn ($r) => [
                'id' => $r->id,
                'name' => $r->name,
                'slug' => $r->slug,
            ])->values(),
            'permissions' => $user->permissionSlugs(),
        ], 'Login berhasil.');
    }

    public function me(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user()->load('roles.permissions');

        return $this->success([
            'user' => $this->formatUser($user),
            'roles' => $user->roles->map(fn ($r) => [
                'id' => $r->id,
                'name' => $r->name,
                'slug' => $r->slug,
            ])->values(),
            'permissions' => $user->permissionSlugs(),
        ], 'Data pengguna berhasil dimuat.');
    }

    public function logout(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        ActivityLogger::record(
            action: 'logout',
            module: 'auth',
            description: "Admin {$user->name} keluar dari Dashboard Admin.",
            user: $user,
            subject: $user,
            request: $request,
        );

        $request->user()->currentAccessToken()?->delete();

        return $this->success(null, 'Logout berhasil.');
    }

    public function updateProfile(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:150', Rule::unique('users', 'email')->ignore($user->id)],
            'phone' => ['nullable', 'string', 'max:30'],
        ]);

        $user->update($validated);
        $user->load('roles.permissions');

        ActivityLogger::record(
            action: 'update_profile',
            module: 'auth',
            description: "Admin {$user->name} memperbarui profil akun.",
            user: $user,
            subject: $user,
            properties: ['updated_fields' => array_keys($validated)],
            request: $request,
        );

        return $this->success([
            'user' => $this->formatUser($user),
        ], 'Profil berhasil diperbarui.');
    }

    public function updatePassword(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        if (! Hash::check($validated['current_password'], $user->password)) {
            return $this->error('Kata sandi saat ini tidak sesuai.', 422, [
                'current_password' => ['Kata sandi saat ini tidak sesuai.'],
            ]);
        }

        $user->update(['password' => $validated['password']]);

        ActivityLogger::record(
            action: 'change_password',
            module: 'auth',
            description: "Admin {$user->name} mengubah kata sandi akun.",
            user: $user,
            subject: $user,
            request: $request,
        );

        return $this->success(null, 'Kata sandi berhasil diperbarui.');
    }

    private function formatUser(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->phone,
            'avatar' => $user->avatar,
            'user_type' => $user->user_type,
            'is_active' => $user->is_active,
            'last_login_at' => $user->last_login_at?->toISOString(),
            'created_at' => $user->created_at?->toISOString(),
        ];
    }
}
