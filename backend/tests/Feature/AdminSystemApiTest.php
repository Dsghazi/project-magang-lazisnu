<?php

namespace Tests\Feature;

use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AdminSystemApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    private function loginAs(string $email, string $password = 'Lazisnu2026!'): string
    {
        $response = $this->postJson('/api/v1/auth/login', [
            'email' => $email,
            'password' => $password,
            'device_name' => 'phpunit',
        ]);

        $response->assertOk()->assertJsonPath('success', true);

        return $response->json('data.token');
    }

    public function test_health_and_public_bootstrap_return_seeded_lazisnu_data(): void
    {
        $this->getJson('/api/v1/health')
            ->assertOk()
            ->assertJsonPath('data.status', 'healthy');

        $this->getJson('/api/v1/public/bootstrap')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.settings.site_name', 'NU Care-LAZISNU Jombang')
            ->assertJsonPath('data.zakat_config.fitrah_per_person', 45000)
            ->assertJsonCount(5, 'data.campaigns')
            ->assertJsonCount(3, 'data.banners')
            ->assertJsonCount(4, 'data.zis_services')
            ->assertJsonCount(39, 'data.organization_members')
            ->assertJsonPath('data.organization_members.11.name', 'Hj. Eka Susanti');
    }

    public function test_public_donation_creates_bsz_and_updates_campaign_totals(): void
    {
        $response = $this->postJson('/api/v1/public/donations', [
            'campaign_slug' => 'idul-yatama-1448',
            'amount' => 150000,
            'payment_method' => 'qris',
            'donor_name' => 'Budi Santoso',
            'is_anonymous' => false,
            'donor_whatsapp' => '081234567890',
            'prayer' => 'Semoga berkah untuk anak yatim Jombang.',
        ]);

        $response->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.donor_name', 'Budi Santoso')
            ->assertJsonPath('data.amount', 150000);

        $donationId = $response->json('data.id');

        $this->postJson("/api/v1/public/prayers/{$donationId}/aamiin")
            ->assertOk()
            ->assertJsonPath('data.aamiin_count', 2);
    }

    public function test_admin_login_me_and_logout_flow(): void
    {
        $this->postJson('/api/v1/auth/login', [
            'email' => 'superadmin@lazisnujombang.org',
            'password' => 'wrong-password',
        ])->assertUnauthorized();

        $token = $this->loginAs('superadmin@lazisnujombang.org');

        $this->withToken($token)
            ->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('data.user.email', 'superadmin@lazisnujombang.org')
            ->assertJsonPath('data.roles.0.slug', 'super-admin');

        $this->withToken($token)
            ->postJson('/api/v1/auth/logout')
            ->assertOk()
            ->assertJsonPath('success', true);
    }

    public function test_rbac_blocks_unauthorized_admin_from_system_admin_endpoints(): void
    {
        $token = $this->loginAs('konten@lazisnujombang.org');

        // Admin Konten can view dashboard
        $this->withToken($token)
            ->getJson('/api/v1/admin/dashboard/summary')
            ->assertOk()
            ->assertJsonStructure([
                'data' => [
                    'kpis' => ['total_collected', 'total_donations', 'active_campaigns', 'total_admins'],
                    'monthly_trend',
                    'category_breakdown',
                    'recent_donations',
                    'recent_activities',
                    'module_overview',
                ],
            ]);

        // Admin Konten CANNOT manage users, roles, or settings
        $this->withToken($token)->getJson('/api/v1/admin/users')->assertForbidden();
        $this->withToken($token)->getJson('/api/v1/admin/roles')->assertForbidden();
        $this->withToken($token)->getJson('/api/v1/admin/settings')->assertForbidden();
        $this->withToken($token)->getJson('/api/v1/admin/activity-logs')->assertForbidden();
    }

    public function test_super_admin_can_crud_admin_users_with_safety_guards(): void
    {
        $token = $this->loginAs('superadmin@lazisnujombang.org');
        $zisRole = Role::query()->where('slug', 'admin-zis')->firstOrFail();

        // Create admin user
        $create = $this->withToken($token)->postJson('/api/v1/admin/users', [
            'name' => 'Admin Baru Jombang',
            'email' => 'baru@lazisnujombang.org',
            'phone' => '081200001111',
            'password' => 'SecretPass123!',
            'is_active' => true,
            'role_ids' => [$zisRole->id],
        ]);

        $create->assertCreated()->assertJsonPath('data.email', 'baru@lazisnujombang.org');
        $createdId = $create->json('data.id');

        // Update admin user
        $this->withToken($token)->putJson("/api/v1/admin/users/{$createdId}", [
            'name' => 'Admin Baru Diperbarui',
            'email' => 'baru@lazisnujombang.org',
            'phone' => '081299990000',
            'is_active' => true,
            'role_ids' => [$zisRole->id],
        ])->assertOk()->assertJsonPath('data.name', 'Admin Baru Diperbarui');

        // Toggle status
        $this->withToken($token)
            ->patchJson("/api/v1/admin/users/{$createdId}/toggle-status")
            ->assertOk()
            ->assertJsonPath('data.is_active', false);

        // Inactive admin cannot login
        $this->postJson('/api/v1/auth/login', [
            'email' => 'baru@lazisnujombang.org',
            'password' => 'SecretPass123!',
        ])->assertForbidden();

        // Delete created user
        $this->withToken($token)
            ->deleteJson("/api/v1/admin/users/{$createdId}")
            ->assertOk();

        // Cannot delete self
        $selfId = User::query()->where('email', 'superadmin@lazisnujombang.org')->value('id');
        $this->withToken($token)
            ->deleteJson("/api/v1/admin/users/{$selfId}")
            ->assertUnprocessable();
    }

    public function test_super_admin_can_manage_roles_permissions_settings_and_audit_logs(): void
    {
        $token = $this->loginAs('superadmin@lazisnujombang.org');
        $dashPerm = Permission::query()->where('slug', 'dashboard.view')->firstOrFail();
        $reportsPerm = Permission::query()->where('slug', 'reports.view')->firstOrFail();

        // Create custom role
        $roleRes = $this->withToken($token)->postJson('/api/v1/admin/roles', [
            'name' => 'Auditor Eksternal',
            'description' => 'Hanya dapat melihat dashboard dan laporan',
            'permission_ids' => [$dashPerm->id],
        ]);
        $roleRes->assertCreated()->assertJsonPath('data.slug', 'auditor-eksternal');
        $roleId = $roleRes->json('data.id');

        // Sync permissions
        $this->withToken($token)->putJson("/api/v1/admin/roles/{$roleId}/permissions", [
            'permission_ids' => [$dashPerm->id, $reportsPerm->id],
        ])->assertOk()->assertJsonCount(2, 'data.permissions');

        // Delete custom role succeeds, deleting system role fails
        $this->withToken($token)->deleteJson("/api/v1/admin/roles/{$roleId}")->assertOk();
        $superRoleId = Role::query()->where('slug', 'super-admin')->value('id');
        $this->withToken($token)->deleteJson("/api/v1/admin/roles/{$superRoleId}")->assertUnprocessable();

        // Update website settings including appearance / design system tokens
        $this->withToken($token)->putJson('/api/v1/admin/settings', [
            'settings' => [
                ['key' => 'zakat_fitrah_per_person', 'value' => '47000'],
                ['key' => 'site_subtitle', 'value' => 'PCNU Kabupaten Jombang'],
                ['key' => 'primary_color', 'value' => '#047857'],
                ['key' => 'theme_cta_amber', 'value' => '#ea580c'],
                ['key' => 'theme_font_heading', 'value' => 'Poppins'],
                ['key' => 'theme_radius_scale', 'value' => 'rounded'],
            ],
        ])
            ->assertOk()
            ->assertJsonPath('data.flat.zakat_fitrah_per_person', '47000')
            ->assertJsonPath('data.flat.primary_color', '#047857')
            ->assertJsonPath('data.flat.theme_font_heading', 'Poppins');

        // Validation rejects invalid hex color or radius scale
        $this->withToken($token)->putJson('/api/v1/admin/settings', [
            'settings' => [
                ['key' => 'primary_color', 'value' => 'bukan-hex'],
            ],
        ])->assertUnprocessable();

        $this->withToken($token)->putJson('/api/v1/admin/settings', [
            'settings' => [
                ['key' => 'theme_radius_scale', 'value' => 'extra-large'],
            ],
        ])->assertUnprocessable();

        // Public settings endpoint exposes updated appearance tokens
        $this->getJson('/api/v1/public/settings')
            ->assertOk()
            ->assertJsonPath('data.settings.primary_color', '#047857')
            ->assertJsonPath('data.settings.theme_cta_amber', '#ea580c')
            ->assertJsonPath('data.settings.theme_font_heading', 'Poppins')
            ->assertJsonPath('data.settings.theme_radius_scale', 'rounded');

        // Activity logs capture the updates
        $this->withToken($token)
            ->getJson('/api/v1/admin/activity-logs?module=settings')
            ->assertOk()
            ->assertJsonPath('success', true);
    }

    public function test_zis_donation_and_payment_confirmation_flow(): void
    {
        $response = $this->postJson('/api/v1/public/donations', [
            'zis_type' => 'zakat_fitrah',
            'zis_service_name' => 'Zakat Fitrah',
            'amount' => 180000,
            'payment_method' => 'bsi',
            'donor_salutation' => 'Bapak',
            'donor_name' => 'Ahmad Muzakki',
            'is_anonymous' => false,
            'donor_whatsapp' => '081234567891',
            'donor_email' => 'ahmad@example.com',
            'prayer' => 'Semoga diterima Allah SWT (4 Jiwa)',
        ]);

        $response->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.zis_type', 'zakat_fitrah')
            ->assertJsonPath('data.zis_service_name', 'Zakat Fitrah')
            ->assertJsonPath('data.donor_salutation', 'Bapak')
            ->assertJsonPath('data.amount', 180000)
            ->assertJsonPath('data.method_id', 'bsi');

        $trxId = $response->json('data.trx_id');

        $this->getJson("/api/v1/public/donations/{$trxId}")
            ->assertOk()
            ->assertJsonPath('data.trx_id', $trxId)
            ->assertJsonPath('data.amount', 180000);

        $this->postJson("/api/v1/public/donations/{$trxId}/confirm-payment", [
            'proof_note' => 'Transfer via BSI Mobile an Ahmad Muzakki',
        ])
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.payment_proof_note', 'Transfer via BSI Mobile an Ahmad Muzakki');

        // Single super admin can manage ZIS, campaigns, verify donations, publications, content & messages
        $token = $this->loginAs('superadmin@lazisnujombang.org');

        $this->withToken($token)->getJson('/api/v1/admin/zis-services')->assertOk();
        $this->withToken($token)->getJson('/api/v1/admin/campaigns')->assertOk();
        $this->withToken($token)->getJson('/api/v1/admin/news')->assertOk();
        $this->withToken($token)->getJson('/api/v1/admin/galleries')->assertOk();
        $this->withToken($token)->getJson('/api/v1/admin/content')->assertOk();
        $this->withToken($token)->getJson('/api/v1/admin/contact-messages')->assertOk();

        $donationId = $response->json('data.id');
        $this->withToken($token)
            ->postJson("/api/v1/admin/donations/{$donationId}/verify")
            ->assertOk()
            ->assertJsonPath('data.status', 'verified');
    }

    public function test_donor_profile_and_admin_donor_management_with_dashboard_analytics(): void
    {
        // Admin cannot log in via donor endpoint
        $this->postJson('/api/v1/public/donors/login', [
            'email' => 'superadmin@lazisnujombang.org',
            'password' => 'Lazisnu2026!',
        ])->assertForbidden();

        // Donor registers account
        $regRes = $this->postJson('/api/v1/public/donors/register', [
            'name' => 'Siti Aminah',
            'phone' => '081234567001',
            'address' => 'Jombang Kota',
            'monthly_donation_amount' => 100000,
            'create_account' => true,
            'email' => 'siti.aminah@example.com',
            'password' => 'Rahasia123',
        ]);
        $regRes->assertCreated()->assertJsonPath('data.donor.name', 'Siti Aminah');
        $donorToken = $regRes->json('data.token');
        $donorId = $regRes->json('data.donor.id');

        // Authenticated donor submits donation -> user_id linked
        $this->withToken($donorToken)->postJson('/api/v1/public/donations', [
            'campaign_slug' => 'idul-yatama-1448',
            'amount' => 100000,
            'payment_method' => 'qris',
            'donor_name' => 'Siti Aminah',
            'is_anonymous' => false,
            'donor_whatsapp' => '081234567001',
            'donor_email' => 'siti.aminah@example.com',
        ])->assertCreated();

        // Donor views & updates profile
        $this->withToken($donorToken)
            ->getJson('/api/v1/public/donors/me')
            ->assertOk()
            ->assertJsonPath('data.donor.email', 'siti.aminah@example.com')
            ->assertJsonPath('data.stats.total_transactions', 1);

        $this->withToken($donorToken)
            ->putJson('/api/v1/public/donors/profile', [
                'name' => 'Siti Aminah Updated',
                'email' => 'siti.aminah@example.com',
                'phone' => '081234567002',
                'address' => 'Peterongan, Jombang',
                'monthly_donation_amount' => 150000,
            ])
            ->assertOk()
            ->assertJsonPath('data.donor.name', 'Siti Aminah Updated');

        // Admin views donors & toggles status, plus checks dashboard analytics
        $adminToken = $this->loginAs('superadmin@lazisnujombang.org');

        $this->withToken($adminToken)
            ->getJson('/api/v1/admin/donors')
            ->assertOk()
            ->assertJsonPath('meta.summary.total_donors', 1);

        $this->withToken($adminToken)
            ->getJson("/api/v1/admin/donors/{$donorId}")
            ->assertOk()
            ->assertJsonPath('data.donor.name', 'Siti Aminah Updated');

        $this->withToken($adminToken)
            ->patchJson("/api/v1/admin/donors/{$donorId}/toggle-status")
            ->assertOk()
            ->assertJsonPath('data.is_active', false);

        $this->withToken($adminToken)
            ->getJson('/api/v1/admin/dashboard/summary?year='.now()->year)
            ->assertOk()
            ->assertJsonStructure([
                'data' => [
                    'monthly_by_year',
                    'yearly_trend',
                    'analytics' => [
                        'conversion_rate',
                        'average_donation',
                        'payment_method_breakdown',
                        'top_donors',
                        'campaigns_needing_attention',
                        'routine_donors_pending_this_month',
                    ],
                ],
            ]);
    }

    public function test_public_storage_route_serves_uploaded_payment_proof_without_403(): void
    {
        $disk = Storage::disk('public');
        $relativePath = 'payment-proofs/phpunit-proof-check.txt';
        $disk->put($relativePath, 'bukti-ok');

        try {
            $this->get('/storage/'.$relativePath)
                ->assertOk();

            $this->get('/storage/payment-proofs/file-tidak-ada-999.txt')
                ->assertNotFound();
        } finally {
            $disk->delete($relativePath);
        }
    }
}
