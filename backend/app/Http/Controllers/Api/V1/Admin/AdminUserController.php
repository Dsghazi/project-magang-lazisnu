<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\BaseApiController;
use App\Models\Role;
use App\Models\User;
use App\Services\ActivityLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AdminUserController extends BaseApiController
{
    public function index(Request $request): JsonResponse
    {
        $perPage = min(50, max(5, (int) $request->integer('per_page', 10)));

        $query = User::query()
            ->where('user_type', 'admin')
            ->with('roles:id,name,slug');

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        if ($roleSlug = trim((string) $request->query('role', ''))) {
            $query->whereHas('roles', fn ($q) => $q->where('slug', $roleSlug));
        }

        if ($status = $request->query('status')) {
            if ($status === 'active') {
                $query->where('is_active', true);
            } elseif ($status === 'inactive') {
                $query->where('is_active', false);
            }
        }

        $paginator = $query->latest('id')->paginate($perPage);

        return $this->success(
            $paginator->getCollection()->map(fn (User $user) => $this->transformUser($user))->values(),
            'Daftar akun admin berhasil dimuat.',
            200,
            [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
            ]
        );
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:150', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'max:30'],
            'password' => ['required', 'string', 'min:8'],
            'is_active' => ['sometimes', 'boolean'],
            'role_ids' => ['required', 'array', 'min:1'],
            'role_ids.*' => ['integer', 'exists:roles,id'],
        ]);

        $user = User::query()->create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'] ?? null,
            'password' => $validated['password'],
            'user_type' => 'admin',
            'is_active' => $validated['is_active'] ?? true,
        ]);

        $user->roles()->sync($validated['role_ids']);
        $user->load('roles:id,name,slug');

        ActivityLogger::record(
            action: 'create',
            module: 'users',
            description: "Menambahkan akun admin baru: {$user->name} ({$user->email}).",
            subject: $user,
            properties: [
                'roles' => $user->roles->pluck('slug')->all(),
                'is_active' => $user->is_active,
            ],
            request: $request,
        );

        return $this->success($this->transformUser($user), 'Akun admin berhasil ditambahkan.', 201);
    }

    public function show(User $user): JsonResponse
    {
        if (! $user->isAdmin()) {
            return $this->error('Akun bukan merupakan akun administrator.', 404);
        }

        $user->load('roles.permissions');

        return $this->success([
            ...$this->transformUser($user),
            'permissions' => $user->permissionSlugs(),
        ], 'Detail akun admin berhasil dimuat.');
    }

    public function update(Request $request, User $user): JsonResponse
    {
        if (! $user->isAdmin()) {
            return $this->error('Akun bukan merupakan akun administrator.', 404);
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:150', Rule::unique('users', 'email')->ignore($user->id)],
            'phone' => ['nullable', 'string', 'max:30'],
            'password' => ['nullable', 'string', 'min:8'],
            'is_active' => ['sometimes', 'boolean'],
            'role_ids' => ['sometimes', 'array', 'min:1'],
            'role_ids.*' => ['integer', 'exists:roles,id'],
        ]);

        $actor = $request->user();
        $nextActive = array_key_exists('is_active', $validated) ? (bool) $validated['is_active'] : $user->is_active;

        if ($actor->id === $user->id && ! $nextActive) {
            return $this->error('Anda tidak dapat menonaktifkan akun Anda sendiri.', 422);
        }

        if (isset($validated['role_ids'])) {
            $superAdminRoleId = Role::query()->where('slug', 'super-admin')->value('id');
            $removingSuperAdmin = $user->isSuperAdmin() && $superAdminRoleId && ! in_array($superAdminRoleId, $validated['role_ids'], false);

            if ($removingSuperAdmin && $this->activeSuperAdminCount($user->id) === 0) {
                return $this->error('Minimal harus ada satu Super Admin aktif dalam sistem.', 422);
            }
        }

        $updateData = [
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'] ?? null,
            'is_active' => $nextActive,
        ];

        if (! empty($validated['password'])) {
            $updateData['password'] = $validated['password'];
        }

        $user->update($updateData);

        if (isset($validated['role_ids'])) {
            $user->roles()->sync($validated['role_ids']);
        }

        if (! $user->is_active) {
            $user->tokens()->delete();
        }

        $user->load('roles:id,name,slug');

        ActivityLogger::record(
            action: 'update',
            module: 'users',
            description: "Memperbarui akun admin: {$user->name} ({$user->email}).",
            subject: $user,
            properties: [
                'roles' => $user->roles->pluck('slug')->all(),
                'is_active' => $user->is_active,
                'password_changed' => ! empty($validated['password']),
            ],
            request: $request,
        );

        return $this->success($this->transformUser($user), 'Akun admin berhasil diperbarui.');
    }

    public function toggleStatus(Request $request, User $user): JsonResponse
    {
        if (! $user->isAdmin()) {
            return $this->error('Akun bukan merupakan akun administrator.', 404);
        }

        if ($request->user()->id === $user->id) {
            return $this->error('Anda tidak dapat menonaktifkan akun Anda sendiri.', 422);
        }

        if ($user->is_active && $user->isSuperAdmin() && $this->activeSuperAdminCount($user->id) === 0) {
            return $this->error('Minimal harus ada satu Super Admin aktif dalam sistem.', 422);
        }

        $user->is_active = ! $user->is_active;
        $user->save();

        if (! $user->is_active) {
            $user->tokens()->delete();
        }

        $user->load('roles:id,name,slug');

        ActivityLogger::record(
            action: 'toggle_status',
            module: 'users',
            description: ($user->is_active ? 'Mengaktifkan' : 'Menonaktifkan')." akun admin {$user->name}.",
            subject: $user,
            properties: ['is_active' => $user->is_active],
            request: $request,
        );

        return $this->success($this->transformUser($user), 'Status akun admin berhasil diperbarui.');
    }

    public function destroy(Request $request, User $user): JsonResponse
    {
        if (! $user->isAdmin()) {
            return $this->error('Akun bukan merupakan akun administrator.', 404);
        }

        if ($request->user()->id === $user->id) {
            return $this->error('Anda tidak dapat menghapus akun Anda sendiri.', 422);
        }

        if ($user->isSuperAdmin() && $this->activeSuperAdminCount($user->id) === 0) {
            return $this->error('Super Admin terakhir tidak dapat dihapus.', 422);
        }

        $snapshot = ['id' => $user->id, 'name' => $user->name, 'email' => $user->email];

        $user->tokens()->delete();
        $user->roles()->detach();
        $user->delete();

        ActivityLogger::record(
            action: 'delete',
            module: 'users',
            description: "Menghapus akun admin {$snapshot['name']} ({$snapshot['email']}).",
            properties: $snapshot,
            request: $request,
        );

        return $this->success(null, 'Akun admin berhasil dihapus.');
    }

    private function activeSuperAdminCount(?int $excludeUserId = null): int
    {
        return User::query()
            ->where('user_type', 'admin')
            ->where('is_active', true)
            ->when($excludeUserId, fn ($q) => $q->where('id', '!=', $excludeUserId))
            ->whereHas('roles', fn ($q) => $q->where('slug', 'super-admin'))
            ->count();
    }

    private function transformUser(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->phone,
            'avatar' => $user->avatar,
            'is_active' => $user->is_active,
            'last_login_at' => $user->last_login_at?->toISOString(),
            'created_at' => $user->created_at?->toISOString(),
            'roles' => $user->roles->map(fn ($r) => [
                'id' => $r->id,
                'name' => $r->name,
                'slug' => $r->slug,
            ])->values(),
        ];
    }
}
