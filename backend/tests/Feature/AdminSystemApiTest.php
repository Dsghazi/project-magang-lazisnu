<?php

namespace Tests\Feature;

use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use App\Models\WebsiteSetting;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Auth;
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

        $this->flushHeaders();
        Auth::forgetGuards();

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
            ->assertJsonCount(3, 'data.payment_methods')
            ->assertJsonPath('data.payment_methods.0.id', 'rekening_lazisnu')
            ->assertJsonPath('data.payment_methods.0.is_configured', true)
            ->assertJsonPath('data.payment_methods.1.id', 'rekening_program')
            ->assertJsonPath('data.payment_methods.1.is_configured', false)
            ->assertJsonPath('data.payment_methods.2.id', 'qris_statis')
            ->assertJsonPath('data.payment_methods.2.is_configured', false)
            ->assertJsonPath('data.confirmation_contact.whatsapp_number', '628986045000')
            ->assertJsonPath('data.zakat_config.nisab_income_monthly', 7640144)
            ->assertJsonPath('data.zakat_config.nisab_income_yearly', 91681728)
            ->assertJsonPath('data.zakat_config.nisab_maal_yearly', 185895000)
            ->assertJsonCount(5, 'data.campaigns')
            ->assertJsonCount(3, 'data.banners')
            ->assertJsonCount(4, 'data.zis_services')
            ->assertJsonCount(39, 'data.organization_members')
            ->assertJsonPath('data.organization_members.11.name', 'Hj. Eka Susanti');
    }

    public function test_public_donation_creates_bsz_and_updates_campaign_totals(): void
    {
        $methods = json_decode((string) WebsiteSetting::query()->where('key', 'payment_methods_json')->value('value'), true);
        foreach ($methods as &$method) {
            if (($method['id'] ?? null) === 'qris_statis') {
                $method['qr_image'] = '/storage/qris-test.png';
            }
        }
        unset($method);
        WebsiteSetting::query()->updateOrCreate(
            ['key' => 'payment_methods_json'],
            ['value' => json_encode($methods)]
        );

        $response = $this->postJson('/api/v1/public/donations', [
            'campaign_slug' => 'idul-yatama-1448',
            'amount' => 150000,
            'payment_method' => 'qris_statis',
            'donor_name' => 'Budi Santoso',
            'is_anonymous' => false,
            'donor_whatsapp' => '081234567890',
            'prayer' => 'Semoga berkah untuk anak yatim Jombang.',
        ]);

        $response->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.donor_name', 'Budi Santoso')
            ->assertJsonPath('data.base_amount', 150000);

        $uniqueCode = (int) $response->json('data.unique_code');
        $this->assertGreaterThanOrEqual(101, $uniqueCode);
        $this->assertLessThanOrEqual(999, $uniqueCode);
        $this->assertSame(150000 + $uniqueCode, (int) $response->json('data.amount'));

        $donationId = $response->json('data.id');

        $this->postJson("/api/v1/public/prayers/{$donationId}/aamiin")
            ->assertOk()
            ->assertJsonPath('data.aamiin_count', 2);
    }

    public function test_unique_code_is_applied_to_qris_and_configured_bank_but_not_manual_offline(): void
    {
        WebsiteSetting::query()->updateOrCreate(
            ['key' => 'payment_methods_json'],
            [
                'value' => json_encode([
                    [
                        'id' => 'qris-custom',
                        'name' => 'QRIS Resmi LAZISNU',
                        'code' => 'QRIS-LAZISNU',
                        'badge' => 'QRIS',
                        'qr_image' => '/images/qris-lazisnu-jombang.svg',
                    ],
                    [
                        'id' => 'rekening-bni',
                        'name' => 'Bank BNI',
                        'code' => '1234567890',
                        'badge' => 'Transfer',
                    ],
                    [
                        'id' => 'manual',
                        'name' => 'Pembayaran Manual',
                        'code' => 'Konfirmasi Admin',
                        'badge' => 'Manual',
                    ],
                    [
                        'id' => 'offline',
                        'name' => 'Pembayaran Offline',
                        'code' => 'Konfirmasi Admin',
                        'badge' => 'Offline',
                    ],
                ], JSON_THROW_ON_ERROR),
                'group' => 'website',
                'type' => 'json',
                'label' => 'Metode Pembayaran',
                'description' => 'Metode pembayaran publik untuk pengujian',
                'is_public' => true,
            ]
        );

        $payload = [
            'campaign_slug' => 'idul-yatama-1448',
            'amount' => 250000,
            'donor_name' => 'Donatur Pengujian',
            'is_anonymous' => false,
            'donor_whatsapp' => '081234560009',
        ];

        $qris = $this->postJson('/api/v1/public/donations', [
            ...$payload,
            'payment_method' => 'qris-custom',
        ])->assertCreated();

        $qrisCode = (int) $qris->json('data.unique_code');
        $this->assertGreaterThanOrEqual(101, $qrisCode);
        $this->assertLessThanOrEqual(999, $qrisCode);
        $this->assertSame(250000 + $qrisCode, (int) $qris->json('data.amount'));

        $bank = $this->postJson('/api/v1/public/donations', [
            ...$payload,
            'payment_method' => 'rekening-bni',
            'donor_whatsapp' => '081234560010',
        ])->assertCreated();

        $bankCode = (int) $bank->json('data.unique_code');
        $this->assertGreaterThanOrEqual(101, $bankCode);
        $this->assertLessThanOrEqual(999, $bankCode);
        $this->assertSame(250000 + $bankCode, (int) $bank->json('data.amount'));
        $this->assertNotSame((int) $qris->json('data.amount'), (int) $bank->json('data.amount'));

        $manual = $this->postJson('/api/v1/public/donations', [
            ...$payload,
            'payment_method' => 'manual',
            'donor_whatsapp' => '081234560011',
        ])->assertCreated();

        $offline = $this->postJson('/api/v1/public/donations', [
            ...$payload,
            'payment_method' => 'offline',
            'donor_whatsapp' => '081234560012',
        ])->assertCreated();

        $this->assertSame(0, (int) $manual->json('data.unique_code'));
        $this->assertSame(250000, (int) $manual->json('data.amount'));
        $this->assertSame(0, (int) $offline->json('data.unique_code'));
        $this->assertSame(250000, (int) $offline->json('data.amount'));
        $this->assertDatabaseCount('donation_transfer_code_reservations', 2);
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

        $this->withToken($token)->getJson('/api/v1/admin/users')->assertForbidden();
        $this->withToken($token)->getJson('/api/v1/admin/roles')->assertForbidden();
        $this->withToken($token)->getJson('/api/v1/admin/settings')->assertForbidden();
        $this->withToken($token)->getJson('/api/v1/admin/activity-logs')->assertForbidden();
    }

    public function test_super_admin_can_crud_admin_users_with_safety_guards(): void
    {
        $token = $this->loginAs('superadmin@lazisnujombang.org');
        $zisRole = Role::query()->where('slug', 'admin-zis')->firstOrFail();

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

        $this->withToken($token)->putJson("/api/v1/admin/users/{$createdId}", [
            'name' => 'Admin Baru Diperbarui',
            'email' => 'baru@lazisnujombang.org',
            'phone' => '081299990000',
            'is_active' => true,
            'role_ids' => [$zisRole->id],
        ])->assertOk()->assertJsonPath('data.name', 'Admin Baru Diperbarui');

        $this->withToken($token)
            ->patchJson("/api/v1/admin/users/{$createdId}/toggle-status")
            ->assertOk()
            ->assertJsonPath('data.is_active', false);

        $this->postJson('/api/v1/auth/login', [
            'email' => 'baru@lazisnujombang.org',
            'password' => 'SecretPass123!',
        ])->assertForbidden();

        $this->withToken($token)
            ->deleteJson("/api/v1/admin/users/{$createdId}")
            ->assertOk();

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

        $roleRes = $this->withToken($token)->postJson('/api/v1/admin/roles', [
            'name' => 'Auditor Eksternal',
            'description' => 'Hanya dapat melihat dashboard dan laporan',
            'permission_ids' => [$dashPerm->id],
        ]);
        $roleRes->assertCreated()->assertJsonPath('data.slug', 'auditor-eksternal');
        $roleId = $roleRes->json('data.id');

        $this->withToken($token)->putJson("/api/v1/admin/roles/{$roleId}/permissions", [
            'permission_ids' => [$dashPerm->id, $reportsPerm->id],
        ])->assertOk()->assertJsonCount(2, 'data.permissions');

        $this->withToken($token)->deleteJson("/api/v1/admin/roles/{$roleId}")->assertOk();
        $superRoleId = Role::query()->where('slug', 'super-admin')->value('id');
        $this->withToken($token)->deleteJson("/api/v1/admin/roles/{$superRoleId}")->assertUnprocessable();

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

        $this->getJson('/api/v1/public/settings')
            ->assertOk()
            ->assertJsonPath('data.settings.primary_color', '#047857')
            ->assertJsonPath('data.settings.theme_cta_amber', '#ea580c')
            ->assertJsonPath('data.settings.theme_font_heading', 'Poppins')
            ->assertJsonPath('data.settings.theme_radius_scale', 'rounded');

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
            'payment_method' => 'rekening_lazisnu',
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
            ->assertJsonPath('data.base_amount', 180000)
            ->assertJsonPath('data.method_id', 'rekening_lazisnu');

        $uniqueCode = (int) $response->json('data.unique_code');
        $expectedTotal = 180000 + $uniqueCode;
        $this->assertGreaterThanOrEqual(101, $uniqueCode);
        $this->assertSame($expectedTotal, (int) $response->json('data.amount'));

        $trxId = $response->json('data.trx_id');
        $accessKey = $response->json('data.access_key');
        $this->assertNotEmpty($accessKey);

        $this->getJson("/api/v1/public/donations/{$trxId}")
            ->assertForbidden();

        $this->withHeader('X-Donation-Access', $accessKey)
            ->getJson("/api/v1/public/donations/{$trxId}")
            ->assertOk()
            ->assertJsonPath('data.trx_id', $trxId)
            ->assertJsonPath('data.base_amount', 180000)
            ->assertJsonPath('data.unique_code', $uniqueCode)
            ->assertJsonPath('data.amount', $expectedTotal);

        $this->withHeader('X-Donation-Access', $accessKey)
            ->postJson("/api/v1/public/donations/{$trxId}/confirm-payment", [
                'proof_note' => 'Transfer via BSI Mobile an Ahmad Muzakki',
            ])
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.payment_proof_note', 'Transfer via BSI Mobile an Ahmad Muzakki');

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
        $this->postJson('/api/v1/public/donors/login', [
            'identifier' => 'superadmin@lazisnujombang.org',
            'password' => 'Lazisnu2026!',
        ])->assertForbidden();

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
        $donorNpwz = $regRes->json('data.donor.npwz');
        $this->assertMatchesRegularExpression('/^NPWZ-3517-\d{4}-\d{6}$/', (string) $donorNpwz);

        $donationRes = $this->withToken($donorToken)->postJson('/api/v1/public/donations', [
            'campaign_slug' => 'idul-yatama-1448',
            'amount' => 100000,
            'payment_method' => 'rekening_lazisnu',
            'donor_name' => 'Siti Aminah',
            'is_anonymous' => false,
            'donor_whatsapp' => '081234567001',
            'donor_email' => 'siti.aminah@example.com',
        ]);
        $donationRes->assertCreated()
            ->assertJsonPath('data.donor_npwz', $donorNpwz)
            ->assertJsonPath('data.base_amount', 100000);

        $this->getJson("/api/v1/public/npwz/verify/{$donorNpwz}")
            ->assertOk()
            ->assertJsonPath('data.valid', true)
            ->assertJsonPath('data.npwz', $donorNpwz);

        $this->getJson('/api/v1/public/npwz/verify/NPWZ-3517-2026-999999')
            ->assertNotFound();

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

    public function test_optional_campaign_story_banner_url_and_unique_transfer_codes(): void
    {
        $token = $this->loginAs('superadmin@lazisnujombang.org');

        $campaignRes = $this->withToken($token)->postJson('/api/v1/admin/campaigns', [
            'title' => 'Program Poster Gambar Saja',
            'category' => 'Yatim & Dhuafa',
            'location' => 'Kabupaten Jombang',
            'badge' => 'Program Baru',
            'image_url' => 'https://example.com/poster.jpg',
            'show_overlay_text' => false,
            'story' => '',
            'target_amount' => 10000000,
            'days_left' => 20,
            'status' => 'active',
        ]);
        $campaignRes->assertCreated()
            ->assertJsonPath('data.story', '')
            ->assertJsonPath('data.show_overlay_text', false);

        $slug = $campaignRes->json('data.slug');
        $this->getJson("/api/v1/public/campaigns/{$slug}")
            ->assertOk()
            ->assertJsonPath('data.story', '')
            ->assertJsonPath('data.show_overlay_text', false);

        $bannerRes = $this->withToken($token)->postJson('/api/v1/admin/content/banners', [
            'tag' => '',
            'title' => 'Banner Gambar Klik Langsung',
            'subtitle' => '',
            'cta_text' => '',
            'action_type' => 'url',
            'cta_link' => 'https://lazisnujombang.org/kampanye',
            'image_url' => 'https://example.com/banner.jpg',
            'show_text' => false,
            'sort_order' => 4,
            'is_active' => true,
        ]);
        $bannerRes->assertCreated()
            ->assertJsonPath('data.cta_link', 'https://lazisnujombang.org/kampanye')
            ->assertJsonPath('data.show_text', false);

        $this->flushHeaders();
        Auth::forgetGuards();

        $d1 = $this->postJson('/api/v1/public/donations', [
            'campaign_slug' => 'idul-yatama-1448',
            'amount' => 50000,
            'payment_method' => 'rekening_lazisnu',
            'donor_name' => 'Donatur Satu',
            'is_anonymous' => false,
            'donor_whatsapp' => '081234560001',
        ])->assertCreated();

        $d2 = $this->postJson('/api/v1/public/donations', [
            'campaign_slug' => 'idul-yatama-1448',
            'amount' => 50000,
            'payment_method' => 'rekening_lazisnu',
            'donor_name' => 'Donatur Dua',
            'is_anonymous' => false,
            'donor_whatsapp' => '081234560002',
        ])->assertCreated();

        $this->assertNotSame(
            (int) $d1->json('data.unique_code'),
            (int) $d2->json('data.unique_code')
        );
    }

    public function test_donor_can_upload_and_delete_profile_avatar(): void
    {
        Storage::fake('public');

        $regRes = $this->postJson('/api/v1/public/donors/register', [
            'name' => 'Rafi Donatur',
            'phone' => '081234567788',
            'create_account' => true,
            'email' => 'RAFI.DONATUR@EXAMPLE.COM',
            'password' => 'Rahasia123',
        ])->assertCreated();

        $this->assertSame('rafi.donatur@example.com', $regRes->json('data.donor.email'));
        $donorToken = $regRes->json('data.token');

        $pngBytes = base64_decode(
            'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
            true
        );
        $avatarFile = UploadedFile::fake()->createWithContent('profil.png', (string) $pngBytes);

        $uploadRes = $this->withToken($donorToken)
            ->post('/api/v1/public/donors/avatar', [
                'avatar' => $avatarFile,
            ], ['Accept' => 'application/json'])
            ->assertOk();

        $avatarUrl = (string) $uploadRes->json('data.donor.avatar_url');
        $this->assertNotEmpty($avatarUrl);
        $this->assertStringContainsString('/storage/donor-avatars/', $avatarUrl);

        $this->withToken($donorToken)
            ->deleteJson('/api/v1/public/donors/avatar')
            ->assertOk()
            ->assertJsonPath('data.donor.avatar_url', null);
    }
}
