<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\BaseApiController;
use App\Models\Permission;
use App\Models\Role;
use App\Services\ActivityLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class RoleController extends BaseApiController
{
    public function index(): JsonResponse
    {
        $roles = Role::query()
            ->with('permissions:id,name,slug,module')
            ->withCount('users')
            ->orderByDesc('is_system')
            ->orderBy('name')
            ->get()
            ->map(fn (Role $role) => $this->transformRole($role));

        return $this->success($roles, 'Daftar role berhasil dimuat.');
    }

    public function permissions(): JsonResponse
    {
        $permissions = Permission::query()
            ->orderBy('module')
            ->orderBy('slug')
            ->get();

        $grouped = $permissions->groupBy('module')->map(function ($items, $module) {
            return [
                'module' => $module,
                'label' => $this->moduleLabel($module),
                'permissions' => $items->map(fn (Permission $p) => [
                    'id' => $p->id,
                    'name' => $p->name,
                    'slug' => $p->slug,
                    'module' => $p->module,
                    'description' => $p->description,
                ])->values(),
            ];
        })->values();

        return $this->success([
            'grouped' => $grouped,
            'all' => $permissions,
        ], 'Daftar permission berhasil dimuat.');
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'slug' => ['nullable', 'string', 'max:100', 'unique:roles,slug'],
            'description' => ['nullable', 'string', 'max:255'],
            'permission_ids' => ['nullable', 'array'],
            'permission_ids.*' => ['integer', 'exists:permissions,id'],
        ]);

        $slug = ! empty($validated['slug'])
            ? Str::slug($validated['slug'])
            : Str::slug($validated['name']);

        if (Role::query()->where('slug', $slug)->exists()) {
            return $this->error('Slug role sudah digunakan.', 422, [
                'slug' => ['Slug role sudah digunakan.'],
            ]);
        }

        $role = Role::query()->create([
            'name' => $validated['name'],
            'slug' => $slug,
            'description' => $validated['description'] ?? null,
            'is_system' => false,
        ]);

        if (! empty($validated['permission_ids'])) {
            $role->permissions()->sync($validated['permission_ids']);
        }

        $role->load('permissions:id,name,slug,module')->loadCount('users');

        ActivityLogger::record(
            action: 'create',
            module: 'roles',
            description: "Membuat role baru: {$role->name} ({$role->slug}).",
            subject: $role,
            properties: ['permissions_count' => $role->permissions->count()],
            request: $request,
        );

        return $this->success($this->transformRole($role), 'Role berhasil dibuat.', 201);
    }

    public function show(Role $role): JsonResponse
    {
        $role->load('permissions:id,name,slug,module')->loadCount('users');

        return $this->success($this->transformRole($role), 'Detail role berhasil dimuat.');
    }

    public function update(Request $request, Role $role): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'slug' => ['nullable', 'string', 'max:100', Rule::unique('roles', 'slug')->ignore($role->id)],
            'description' => ['nullable', 'string', 'max:255'],
            'permission_ids' => ['nullable', 'array'],
            'permission_ids.*' => ['integer', 'exists:permissions,id'],
        ]);

        $updatePayload = [
            'name' => $validated['name'],
            'description' => $validated['description'] ?? null,
        ];

        if (! $role->is_system && ! empty($validated['slug'])) {
            $updatePayload['slug'] = Str::slug($validated['slug']);
        }

        $role->update($updatePayload);

        if (array_key_exists('permission_ids', $validated) && $role->slug !== 'super-admin') {
            $role->permissions()->sync($validated['permission_ids'] ?? []);
        }

        $role->load('permissions:id,name,slug,module')->loadCount('users');

        ActivityLogger::record(
            action: 'update',
            module: 'roles',
            description: "Memperbarui role: {$role->name}.",
            subject: $role,
            properties: ['permissions' => $role->permissions->pluck('slug')->all()],
            request: $request,
        );

        return $this->success($this->transformRole($role), 'Role berhasil diperbarui.');
    }

    public function syncPermissions(Request $request, Role $role): JsonResponse
    {
        if ($role->slug === 'super-admin') {
            return $this->error('Permission Super Admin otomatis mencakup seluruh akses sistem.', 422);
        }

        $validated = $request->validate([
            'permission_ids' => ['present', 'array'],
            'permission_ids.*' => ['integer', 'exists:permissions,id'],
        ]);

        $role->permissions()->sync($validated['permission_ids']);
        $role->load('permissions:id,name,slug,module')->loadCount('users');

        ActivityLogger::record(
            action: 'sync_permissions',
            module: 'roles',
            description: "Memperbarui matriks permission untuk role {$role->name}.",
            subject: $role,
            properties: ['permissions' => $role->permissions->pluck('slug')->all()],
            request: $request,
        );

        return $this->success($this->transformRole($role), 'Permission role berhasil diperbarui.');
    }

    public function destroy(Request $request, Role $role): JsonResponse
    {
        if ($role->is_system) {
            return $this->error('Role bawaan sistem tidak dapat dihapus.', 422);
        }

        if ($role->users()->count() > 0) {
            return $this->error('Role masih digunakan oleh akun admin. Pindahkan role akun tersebut terlebih dahulu.', 422);
        }

        $snapshot = ['id' => $role->id, 'name' => $role->name, 'slug' => $role->slug];

        $role->permissions()->detach();
        $role->delete();

        ActivityLogger::record(
            action: 'delete',
            module: 'roles',
            description: "Menghapus role: {$snapshot['name']}.",
            properties: $snapshot,
            request: $request,
        );

        return $this->success(null, 'Role berhasil dihapus.');
    }

    private function transformRole(Role $role): array
    {
        return [
            'id' => $role->id,
            'name' => $role->name,
            'slug' => $role->slug,
            'description' => $role->description,
            'is_system' => $role->is_system,
            'users_count' => $role->users_count ?? 0,
            'permissions' => $role->permissions->map(fn ($p) => [
                'id' => $p->id,
                'name' => $p->name,
                'slug' => $p->slug,
                'module' => $p->module,
            ])->values(),
            'permission_ids' => $role->permissions->pluck('id')->values(),
        ];
    }

    private function moduleLabel(string $module): string
    {
        return match ($module) {
            'dashboard' => 'Dashboard Utama',
            'users' => 'Manajemen Akun Admin (Anggota 1)',
            'roles' => 'Role & Permission (Anggota 1)',
            'settings' => 'Pengaturan Website (Anggota 1)',
            'activity_logs' => 'Log Aktivitas (Anggota 1)',
            'zis' => 'Homepage & Layanan ZIS (Anggota 2)',
            'donations' => 'Kampanye & Transaksi Donasi (Anggota 3)',
            'content' => 'Berita, Galeri & Profil (Anggota 4)',
            default => ucfirst(str_replace('_', ' ', $module)),
        };
    }
}
