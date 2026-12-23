<?php

namespace Tests\Feature;

use App\Models\Donation;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DonorCheckoutFlowTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_logged_in_donor_donation_autofills_account_identity_and_links_user(): void
    {
        $donor = User::query()->create([
            'name' => 'Ahmad Fauzi',
            'email' => 'fauzi@example.com',
            'phone' => '081234567890',
            'user_type' => 'donor',
            'is_active' => true,
            'password' => 'Rahasia123!',
        ]);

        Sanctum::actingAs($donor);

        $response = $this->postJson('/api/v1/public/donations', [
            'zis_type' => 'sedekah',
            'zis_service_name' => 'Sedekah Infak',
            'amount' => 50000,
            'payment_method' => 'rekening_lazisnu',
            'donor_salutation' => 'Bapak',
            'is_anonymous' => false,
            'prayer' => 'Semoga berkah untuk umat.',
        ]);

        $response->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.donor_name', 'Ahmad Fauzi')
            ->assertJsonPath('data.donor_salutation', 'Bapak')
            ->assertJsonPath('data.is_anonymous', false);

        $invoiceNumber = $response->json('data.trx_id');
        $this->assertNotEmpty($invoiceNumber);
        $this->assertNotEmpty($response->json('data.donor_npwz'));

        $donation = Donation::query()->where('invoice_number', $invoiceNumber)->firstOrFail();
        $this->assertSame($donor->id, $donation->user_id);
        $this->assertSame('Ahmad Fauzi', $donation->donor_name);
        $this->assertSame('081234567890', $donation->donor_whatsapp);
        $this->assertSame('fauzi@example.com', $donation->donor_email);

        $donor->refresh();
        $this->assertNotNull($donor->npwz);

        $this->getJson("/api/v1/public/donations/{$invoiceNumber}")
            ->assertOk()
            ->assertJsonPath('data.trx_id', $invoiceNumber)
            ->assertJsonPath('data.donor_name', 'Ahmad Fauzi');
    }

    public function test_logged_in_donor_anonymous_donation_hides_name_but_keeps_account_link(): void
    {
        $donor = User::query()->create([
            'name' => 'Siti Aminah',
            'email' => '081299998888@donatur.lazisnujombang.local',
            'phone' => '081299998888',
            'user_type' => 'donor',
            'is_active' => true,
            'password' => 'Rahasia123!',
        ]);

        Sanctum::actingAs($donor);

        $response = $this->postJson('/api/v1/public/donations', [
            'zis_type' => 'zakat_maal',
            'zis_service_name' => 'Zakat Maal',
            'amount' => 250000,
            'payment_method' => 'rekening_lazisnu',
            'donor_salutation' => 'Ibu',
            'is_anonymous' => true,
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.donor_name', 'Hamba Allah')
            ->assertJsonPath('data.donor_salutation', null)
            ->assertJsonPath('data.is_anonymous', true);

        $invoiceNumber = $response->json('data.trx_id');
        $donation = Donation::query()->where('invoice_number', $invoiceNumber)->firstOrFail();

        $this->assertSame($donor->id, $donation->user_id);
        $this->assertSame('Hamba Allah', $donation->donor_name);
        $this->assertNull($donation->donor_salutation);
        $this->assertSame('081299998888', $donation->donor_whatsapp);
        $this->assertNull($donation->donor_email);
    }

    public function test_guest_donation_creates_unlinked_transaction_with_access_key(): void
    {
        $response = $this->postJson('/api/v1/public/donations', [
            'zis_type' => 'sedekah',
            'zis_service_name' => 'Sedekah Infak',
            'amount' => 25000,
            'payment_method' => 'rekening_lazisnu',
            'donor_salutation' => 'Saudara',
            'donor_name' => 'Tamu Dermawan',
            'donor_whatsapp' => '085612345678',
            'donor_email' => 'tamu@example.com',
            'is_anonymous' => false,
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.donor_name', 'Tamu Dermawan')
            ->assertJsonPath('data.donor_salutation', 'Saudara');

        $invoiceNumber = $response->json('data.trx_id');
        $accessKey = $response->json('data.access_key');
        $this->assertNotEmpty($accessKey);

        $donation = Donation::query()->where('invoice_number', $invoiceNumber)->firstOrFail();
        $this->assertNull($donation->user_id);
        $this->assertSame('Tamu Dermawan', $donation->donor_name);
        $this->assertSame('085612345678', $donation->donor_whatsapp);
        $this->assertSame('tamu@example.com', $donation->donor_email);

        $this->getJson("/api/v1/public/donations/{$invoiceNumber}")
            ->assertForbidden();

        $this->withHeaders(['X-Donation-Access' => $accessKey])
            ->getJson("/api/v1/public/donations/{$invoiceNumber}")
            ->assertOk()
            ->assertJsonPath('data.trx_id', $invoiceNumber)
            ->assertJsonPath('data.donor_name', 'Tamu Dermawan');
    }
}
