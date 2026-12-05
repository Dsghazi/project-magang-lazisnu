/**
 * Logika Utama Aplikasi Web Mobile-First NU Care-LAZISNU Kabupaten Jombang
 * Mencakup seluruh fitur lazisnujombang.org (Dwibahasa ID/EN, Akun Donatur + Komitmen Bulanan,
 * Konfirmasi Pembayaran, Galeri Foto & Video, Profil/Visi-Misi/Struktur, Kirim Pesan)
 * dalam antarmuka mobile-first ala Kitabisa.com.
 */

const state = {
  lang: localStorage.getItem("lazisnu_lang") || "id",
  activeTab: "donasi",
  selectedCategory: "Semua",
  searchQuery: "",
  carouselIndex: 0,
  selectedCampaign: null,
  detailSubTab: "cerita",
  pubSubTab: "berita",
  aboutSubTab: "profil",
  checkoutStep: 1,
  checkoutData: {
    amount: 50000,
    methodId: "qris",
    salutation: "Bapak",
    donorName: "",
    isAnonymous: false,
    whatsapp: "",
    email: "",
    prayer: ""
  },
  zakatType: "penghasilan",
  calculatedZakat: 0,
  donorAccount: JSON.parse(localStorage.getItem("lazisnu_account") || "null"),
  aamiinLiked: JSON.parse(localStorage.getItem("lazisnu_aamiin") || "{}"),
  myDonations: JSON.parse(localStorage.getItem("lazisnu_donations") || "[]")
};

function formatRupiah(num) {
  return "Rp " + Number(num || 0).toLocaleString("id-ID");
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.remove("hidden");
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => {
    toast.classList.add("hidden");
  }, 2800);
}

// ==================== 1. DWIBAHASA (ID / EN) ====================
function toggleLanguage() {
  state.lang = state.lang === "id" ? "en" : "id";
  localStorage.setItem("lazisnu_lang", state.lang);
  applyLanguage();
  showToast(state.lang === "id" ? "Bahasa diubah ke Indonesia" : "Language switched to English");
}

function applyLanguage() {
  const dict = window.LAZISNU_DATA.i18n[state.lang];
  document.getElementById("btn-lang-toggle").textContent = state.lang === "id" ? "🌐 ID" : "🌐 EN";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (dict[key]) el.textContent = dict[key];
  });
}

// ==================== 2. NAVIGASI TAB UTAMA ====================
function switchTab(tabName) {
  state.activeTab = tabName;
  document.querySelectorAll(".tab-view").forEach((el) => el.classList.add("hidden"));
  document.getElementById(`view-${tabName}`).classList.remove("hidden");

  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.classList.remove("active", "text-[#006837]");
    btn.classList.add("text-slate-400");
  });
  const activeBtn = document.getElementById(`nav-${tabName}`);
  if (activeBtn) {
    activeBtn.classList.add("active", "text-[#006837]");
    activeBtn.classList.remove("text-slate-400");
  }

  if (tabName === "kalkulator") renderZakatForm();
  if (tabName === "donasi-saya") renderDonorDashboard();
  if (tabName === "kabar") renderPublicationTab();
  if (tabName === "tentang") renderAboutTab();

  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ==================== 3. HERO CAROUSEL ====================
function renderCarousel() {
  const container = document.getElementById("hero-carousel");
  const dots = document.getElementById("carousel-dots");
  const banners = window.LAZISNU_DATA.banners;

  container.innerHTML = banners
    .map(
      (b) => `
      <div class="w-full shrink-0 bg-gradient-to-r ${b.bgGradient} text-white p-4 flex flex-col justify-between min-h-[154px]">
        <div>
          <span class="inline-block text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full mb-1.5">
            ${b.tag}
          </span>
          <h2 class="font-extrabold text-base leading-snug">${b.title}</h2>
          <p class="text-xs text-emerald-100 mt-1 line-clamp-2">${b.subtitle}</p>
        </div>
        <div class="mt-3">
          <button onclick="openCampaignDetail('${b.campaignId}')"
            class="bg-[#D97706] hover:bg-amber-600 text-white text-xs font-bold px-3.5 py-1.5 rounded-full shadow transition">
            ${b.ctaText} →
          </button>
        </div>
      </div>
    `
    )
    .join("");

  dots.innerHTML = banners
    .map(
      (_, idx) => `
      <button onclick="goToSlide(${idx})" class="h-1.5 rounded-full transition-all ${
        idx === state.carouselIndex ? "w-5 bg-white" : "w-1.5 bg-white/40"
      }"></button>
    `
    )
    .join("");
}

function goToSlide(idx) {
  const total = window.LAZISNU_DATA.banners.length;
  state.carouselIndex = (idx + total) % total;
  const container = document.getElementById("hero-carousel");
  container.style.transform = `translateX(-${state.carouselIndex * 100}%)`;
  renderCarousel();
}

// ==================== 4. KAMPANYE, FILTER & PENCARIAN ====================
function renderUrgentCampaigns() {
  const container = document.getElementById("urgent-campaigns-list");
  const urgents = window.LAZISNU_DATA.campaigns.filter((c) => c.urgent);

  container.innerHTML = urgents
    .map((c) => {
      const pct = Math.min(100, Math.round((c.collected / c.target) * 100));
      return `
      <div onclick="openCampaignDetail('${c.id}')" class="campaign-card w-[245px] shrink-0 snap-start bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden cursor-pointer">
        <div class="relative h-28 bg-slate-200">
          <img src="${c.image}" alt="${c.title}" class="w-full h-full object-cover" loading="lazy" />
          <span class="absolute top-2 left-2 bg-rose-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
            ${c.daysLeft} hari lagi
          </span>
        </div>
        <div class="p-3">
          <p class="text-[10px] font-semibold text-[#006837]">NU Care-LAZISNU Jombang ✓</p>
          <h3 class="font-bold text-xs text-slate-900 line-clamp-2 mt-0.5 min-h-[32px]">${c.title}</h3>
          <div class="w-full bg-slate-100 h-1.5 rounded-full mt-2.5 overflow-hidden">
            <div class="progress-fill bg-[#006837] h-full rounded-full" style="width: ${pct}%"></div>
          </div>
          <div class="flex justify-between items-end mt-2">
            <div>
              <p class="text-[10px] text-slate-400">Terkumpul</p>
              <p class="font-bold text-xs text-[#006837]">${formatRupiah(c.collected)}</p>
            </div>
            <span class="text-[10px] font-semibold text-slate-500">${pct}%</span>
          </div>
        </div>
      </div>
    `;
    })
    .join("");
}

function renderCategoryPills() {
  const container = document.getElementById("category-pills");
  container.innerHTML = window.LAZISNU_DATA.categories
    .map(
      (cat) => `
      <button onclick="filterCategory('${cat}')" class="cat-pill ${state.selectedCategory === cat ? "active" : ""}">
        ${cat}
      </button>
    `
    )
    .join("");
}

function filterCategory(cat) {
  state.selectedCategory = cat;
  renderCategoryPills();
  renderCampaignsFeed();
}

function renderCampaignsFeed() {
  const container = document.getElementById("campaigns-feed");
  const q = state.searchQuery.toLowerCase().trim();

  const filtered = window.LAZISNU_DATA.campaigns.filter((c) => {
    const matchCat = state.selectedCategory === "Semua" || c.category === state.selectedCategory;
    const matchQuery =
      !q || c.title.toLowerCase().includes(q) || c.location.toLowerCase().includes(q) || c.category.toLowerCase().includes(q);
    return matchCat && matchQuery;
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="text-center py-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
        <p class="text-sm font-semibold text-slate-600">Program tidak ditemukan</p>
        <p class="text-xs text-slate-400 mt-1">Coba kata kunci atau kategori ZIS lainnya</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered
    .map((c) => {
      const pct = Math.min(100, Math.round((c.collected / c.target) * 100));
      return `
      <div onclick="openCampaignDetail('${c.id}')" class="campaign-card flex gap-3 bg-white p-2.5 rounded-2xl border border-slate-100 shadow-sm cursor-pointer">
        <div class="w-28 h-24 rounded-xl overflow-hidden bg-slate-200 shrink-0 relative">
          <img src="${c.image}" alt="${c.title}" class="w-full h-full object-cover" loading="lazy" />
          <span class="absolute bottom-1 left-1 bg-black/65 text-white text-[9px] px-1.5 py-0.5 rounded">
            ${c.category}
          </span>
        </div>
        <div class="flex-1 flex flex-col justify-between min-w-0">
          <div>
            <p class="text-[10px] text-slate-500 truncate">${c.location}</p>
            <h3 class="font-bold text-xs text-slate-900 line-clamp-2 leading-snug mt-0.5">${c.title}</h3>
          </div>
          <div>
            <div class="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
              <div class="progress-fill bg-[#006837] h-full rounded-full" style="width: ${pct}%"></div>
            </div>
            <div class="flex items-center justify-between mt-1.5 text-[11px]">
              <div>
                <span class="text-slate-400 text-[10px]">Terkumpul </span>
                <strong class="text-[#006837]">${formatRupiah(c.collected)}</strong>
              </div>
              <span class="text-slate-400 text-[10px]">${c.daysLeft} hari</span>
            </div>
          </div>
        </div>
      </div>
    `;
    })
    .join("");
}

function clearSearch() {
  state.searchQuery = "";
  document.getElementById("search-input").value = "";
  document.getElementById("btn-clear-search").classList.add("hidden");
  renderCampaignsFeed();
}

// ==================== 5. DOA-DOA #ORANGBAIK & KIRIM PESAN LANGSUNG ====================
function renderPrayers() {
  const container = document.getElementById("prayers-feed");
  container.innerHTML = window.LAZISNU_DATA.prayers
    .map((p) => {
      const liked = !!state.aamiinLiked[p.id];
      const count = p.aamiinCount + (liked ? 1 : 0);
      return `
      <div class="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-sm">
        <div class="flex items-center gap-2">
          <div class="w-7 h-7 rounded-full bg-emerald-100 text-[#006837] font-bold text-xs flex items-center justify-center">
            ${p.name.charAt(0)}
          </div>
          <div>
            <p class="font-bold text-xs text-slate-800">${p.name}</p>
            <p class="text-[10px] text-slate-400">${p.time} • ${p.campaignTitle}</p>
          </div>
        </div>
        <p class="text-xs text-slate-600 mt-2 leading-relaxed">"${p.message}"</p>
        <div class="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between">
          <span class="text-[11px] text-slate-400">${count} orang mengaminkan</span>
          <button onclick="toggleAamiin('${p.id}')" class="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full transition ${
            liked ? "bg-[#006837] text-white" : "bg-emerald-50 text-[#006837] hover:bg-emerald-100"
          }">
            <span>🤲 Aamiin</span>
          </button>
        </div>
      </div>
    `;
    })
    .join("");
}

function toggleAamiin(prayerId) {
  state.aamiinLiked[prayerId] = !state.aamiinLiked[prayerId];
  localStorage.setItem("lazisnu_aamiin", JSON.stringify(state.aamiinLiked));
  renderPrayers();
  if (state.aamiinLiked[prayerId]) showToast("Aamiin Ya Rabbal Alamin 🤲");
}

function submitDirectMessage(e) {
  e.preventDefault();
  const name = document.getElementById("msg-sender-name").value.trim();
  const phone = document.getElementById("msg-sender-phone").value.trim();
  const text = document.getElementById("msg-sender-text").value.trim();

  const waText = encodeURIComponent(
    `Assalamualaikum Admin NU Care-LAZISNU Jombang,
Nama: ${name}
No. WA: ${phone}
Pesan: ${text}`
  );
  showToast("Pesan dicatat! Mengarahkan ke layanan WhatsApp Amil...");
  e.target.reset();
  setTimeout(() => {
    window.open(`https://wa.me/628986045000?text=${waText}`, "_blank");
  }, 600);
}

// ==================== 6. DETAIL KAMPANYE & CHECKOUT 3 LANGKAH ====================
function openCampaignDetail(campaignId) {
  const campaign = window.LAZISNU_DATA.campaigns.find((c) => c.id === campaignId);
  if (!campaign) return;

  state.selectedCampaign = campaign;
  state.detailSubTab = "cerita";
  document.getElementById("detail-header-title").textContent = campaign.title;
  renderCampaignDetailBody();
  document.getElementById("campaign-detail-modal").classList.remove("hidden");
  lucide.createIcons();
}

function closeCampaignDetail() {
  document.getElementById("campaign-detail-modal").classList.add("hidden");
}

function switchDetailSubTab(tab) {
  state.detailSubTab = tab;
  renderCampaignDetailBody();
}

function renderCampaignDetailBody() {
  const c = state.selectedCampaign;
  if (!c) return;
  const pct = Math.min(100, Math.round((c.collected / c.target) * 100));

  let tabContent = "";
  if (state.detailSubTab === "cerita") {
    tabContent = `
      <div class="space-y-3 text-xs text-slate-700 leading-relaxed">
        <p>${c.story}</p>
        <div class="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-900">
          <strong>Komitmen Transparansi:</strong> Seluruh dana dihimpun dan disalurkan oleh NU Care-LAZISNU PCNU Kabupaten Jombang dengan laporan audit terbuka.
        </div>
      </div>
    `;
  } else if (state.detailSubTab === "kabar") {
    tabContent = `
      <div class="space-y-3">
        ${c.updates
          .map(
            (u) => `
          <div class="p-3 rounded-xl bg-slate-50 border border-slate-100">
            <span class="text-[10px] font-bold text-[#006837]">${u.date}</span>
            <p class="text-xs font-semibold text-slate-800 mt-0.5">${u.title}</p>
          </div>
        `
          )
          .join("")}
      </div>
    `;
  } else {
    tabContent = `
      <div class="space-y-2.5">
        <div class="p-3 rounded-xl bg-slate-50 flex justify-between items-center text-xs">
          <div>
            <p class="font-bold text-slate-800">Hamba Allah</p>
            <p class="text-[10px] text-slate-400">Baru saja</p>
          </div>
          <strong class="text-[#006837]">Rp 100.000</strong>
        </div>
        <div class="p-3 rounded-xl bg-slate-50 flex justify-between items-center text-xs">
          <div>
            <p class="font-bold text-slate-800">Bapak M. Syafi'i (Peterongan)</p>
            <p class="text-[10px] text-slate-400">1 jam lalu</p>
          </div>
          <strong class="text-[#006837]">Rp 250.000</strong>
        </div>
      </div>
    `;
  }

  document.getElementById("detail-scroll-body").innerHTML = `
    <img src="${c.image}" alt="${c.title}" class="w-full h-52 object-cover" />
    <div class="p-4 space-y-4">
      <div>
        <span class="inline-block text-[10px] font-bold bg-emerald-50 text-[#006837] px-2.5 py-0.5 rounded-full">
          ${c.badge} • ${c.location}
        </span>
        <h2 class="font-extrabold text-base text-slate-900 mt-1.5 leading-snug">${c.title}</h2>
      </div>

      <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
        <div class="flex justify-between items-baseline">
          <span class="font-extrabold text-lg text-[#006837]">${formatRupiah(c.collected)}</span>
          <span class="text-xs text-slate-500">dari target ${formatRupiah(c.target)}</span>
        </div>
        <div class="w-full bg-slate-200 h-2 rounded-full mt-2 overflow-hidden">
          <div class="bg-[#006837] h-full rounded-full" style="width: ${pct}%"></div>
        </div>
        <div class="flex justify-between text-xs text-slate-600 mt-2">
          <span><strong>${c.donorsCount}</strong> Donatur</span>
          <span><strong>${c.daysLeft}</strong> hari lagi</span>
        </div>
      </div>

      <div class="flex items-center gap-3 p-3 rounded-xl border border-slate-100">
        <div class="w-10 h-10 rounded-full bg-[#006837] text-white font-bold flex items-center justify-center text-xs">NU</div>
        <div>
          <p class="font-bold text-xs text-slate-900">NU Care-LAZISNU PCNU Jombang ✔</p>
          <p class="text-[11px] text-slate-500">Lembaga Amil Zakat Resmi Terverifikasi</p>
        </div>
      </div>

      <div class="grid grid-cols-3 border-b border-slate-200 text-xs font-bold text-center">
        <button onclick="switchDetailSubTab('cerita')" class="py-2.5 border-b-2 ${
          state.detailSubTab === "cerita" ? "border-[#006837] text-[#006837]" : "border-transparent text-slate-400"
        }">Cerita</button>
        <button onclick="switchDetailSubTab('kabar')" class="py-2.5 border-b-2 ${
          state.detailSubTab === "kabar" ? "border-[#006837] text-[#006837]" : "border-transparent text-slate-400"
        }">Kabar (${c.updates.length})</button>
        <button onclick="switchDetailSubTab('donatur')" class="py-2.5 border-b-2 ${
          state.detailSubTab === "donatur" ? "border-[#006837] text-[#006837]" : "border-transparent text-slate-400"
        }">Donatur (${c.donorsCount})</button>
      </div>

      <div>${tabContent}</div>
    </div>
  `;
}

function shareCampaignWhatsApp() {
  const c = state.selectedCampaign;
  if (!c) return;
  const text = encodeURIComponent(
    `Assalamualaikum, mari dukung program "${c.title}" bersama NU Care-LAZISNU Kabupaten Jombang. Salurkan ZIS terbaik Anda melalui lazisnujombang.org`
  );
  window.open(`https://wa.me/?text=${text}`, "_blank");
}

function openCheckoutModal(presetAmount = null) {
  if (!state.selectedCampaign) {
    state.selectedCampaign = window.LAZISNU_DATA.campaigns[0];
  }
  state.checkoutStep = 1;
  if (presetAmount && presetAmount >= 10000) {
    state.checkoutData.amount = presetAmount;
  }
  if (state.donorAccount) {
    state.checkoutData.donorName = state.donorAccount.name;
    state.checkoutData.whatsapp = state.donorAccount.phone;
    state.checkoutData.email = state.donorAccount.email;
  }
  renderCheckoutStep();
  document.getElementById("checkout-modal").classList.remove("hidden");
  lucide.createIcons();
}

function closeCheckoutModal() {
  document.getElementById("checkout-modal").classList.add("hidden");
}

function setCheckoutAmount(val) {
  state.checkoutData.amount = Number(val);
  renderCheckoutStep();
}

function setPaymentMethod(id) {
  state.checkoutData.methodId = id;
  renderCheckoutStep();
}

function renderCheckoutStep() {
  const stepLabel = document.getElementById("checkout-step-label");
  const title = document.getElementById("checkout-title");
  const body = document.getElementById("checkout-body");
  const step = state.checkoutStep;

  stepLabel.textContent = `Langkah ${step} dari 3`;

  if (step === 1) {
    title.textContent = "Pilih Nominal Donasi / ZIS";
    const presets = [25000, 50000, 100000, 250000, 500000, 1000000];
    body.innerHTML = `
      <p class="text-xs text-slate-500">Program: <strong class="text-slate-800">${state.selectedCampaign.title}</strong></p>
      <div class="grid grid-cols-2 gap-2.5">
        ${presets
          .map(
            (amt) => `
          <button onclick="setCheckoutAmount(${amt})" class="py-3 px-3 rounded-xl border text-left font-bold text-xs transition ${
              state.checkoutData.amount === amt
                ? "border-[#006837] bg-emerald-50 text-[#006837]"
                : "border-slate-200 text-slate-700 hover:border-emerald-300"
            }">
            ${formatRupiah(amt)}
          </button>
        `
          )
          .join("")}
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1">Atau Masukkan Nominal Lain (Min. Rp 10.000)</label>
        <input type="number" id="custom-amount-input" value="${state.checkoutData.amount}" min="10000" step="5000"
          oninput="state.checkoutData.amount = Number(this.value)"
          class="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:border-[#006837]" />
      </div>
      <button onclick="nextCheckoutStep(2)" class="w-full bg-[#D97706] hover:bg-amber-700 text-white font-bold text-sm py-3 rounded-xl shadow">
        Lanjut Pilih Pembayaran →
      </button>
    `;
  } else if (step === 2) {
    title.textContent = "Metode Pembayaran";
    body.innerHTML = `
      <div class="space-y-2">
        ${window.LAZISNU_DATA.paymentMethods
          .map(
            (m) => `
          <button onclick="setPaymentMethod('${m.id}')" class="w-full flex items-center justify-between p-3 rounded-xl border text-left transition ${
              state.checkoutData.methodId === m.id
                ? "border-[#006837] bg-emerald-50"
                : "border-slate-200 hover:border-emerald-200"
            }">
            <div>
              <p class="font-bold text-xs text-slate-900">${m.name}</p>
              <p class="text-[10px] text-slate-500">No. Rek / Kode: ${m.code}</p>
            </div>
            <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-[#006837]">${m.badge}</span>
          </button>
        `
          )
          .join("")}
      </div>
      <div class="flex gap-2">
        <button onclick="nextCheckoutStep(1)" class="px-4 py-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600">Kembali</button>
        <button onclick="nextCheckoutStep(3)" class="flex-1 bg-[#D97706] hover:bg-amber-700 text-white font-bold text-sm py-3 rounded-xl shadow">
          Lanjut Data Donatur →
        </button>
      </div>
    `;
  } else if (step === 3) {
    title.textContent = "Data Muzakki / Donatur & Doa";
    const method = window.LAZISNU_DATA.paymentMethods.find((m) => m.id === state.checkoutData.methodId);
    body.innerHTML = `
      <div class="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex justify-between items-center text-xs">
        <span class="text-emerald-900">Total (${method.badge}):</span>
        <strong class="text-base font-extrabold text-[#006837]">${formatRupiah(state.checkoutData.amount)}</strong>
      </div>

      <div class="space-y-2.5">
        <div class="grid grid-cols-3 gap-2">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Sapaan</label>
            <select id="donor-salutation-input" class="w-full border border-slate-300 rounded-xl px-2.5 py-2 text-xs bg-white">
              <option value="Bapak">Bapak</option>
              <option value="Ibu">Ibu</option>
              <option value="Saudara">Saudara</option>
            </select>
          </div>
          <div class="col-span-2">
            <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap</label>
            <input type="text" id="donor-name-input" placeholder="Masukkan nama lengkap"
              value="${state.checkoutData.donorName}"
              class="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#006837]" />
          </div>
        </div>

        <label class="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
          <input type="checkbox" id="donor-anon-check" ${state.checkoutData.isAnonymous ? "checked" : ""} class="rounded text-[#006837]" />
          <span>Sembunyikan nama saya (Tampilkan sebagai <strong>Hamba Allah</strong>)</span>
        </label>

        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Nomor HP / WA</label>
            <input type="tel" id="donor-wa-input" placeholder="081234567890"
              value="${state.checkoutData.whatsapp}"
              class="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#006837]" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Alamat Email</label>
            <input type="email" id="donor-email-input" placeholder="nama@email.com"
              value="${state.checkoutData.email}"
              class="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#006837]" />
          </div>
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Doa atau Dukungan (Opsional)</label>
          <textarea id="donor-prayer-input" rows="2" placeholder="Semoga berkah dan bermanfaat bagi penerima di Jombang..."
            class="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#006837]">${state.checkoutData.prayer}</textarea>
        </div>
      </div>

      <div class="flex gap-2">
        <button onclick="nextCheckoutStep(2)" class="px-4 py-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600">Kembali</button>
        <button onclick="completeDonation()" class="flex-1 bg-[#006837] hover:bg-[#0A4D2E] text-white font-bold text-sm py-3 rounded-xl shadow">
          Tunaikan Sekarang
        </button>
      </div>
    `;
  }
}

function nextCheckoutStep(targetStep) {
  if (targetStep === 2 && state.checkoutData.amount < 10000) {
    showToast("Minimal donasi Rp 10.000");
    return;
  }
  state.checkoutStep = targetStep;
  renderCheckoutStep();
}

function completeDonation() {
  const salutation = document.getElementById("donor-salutation-input").value;
  const nameInput = document.getElementById("donor-name-input").value.trim();
  const isAnon = document.getElementById("donor-anon-check").checked;
  const waInput = document.getElementById("donor-wa-input").value.trim();
  const emailInput = document.getElementById("donor-email-input").value.trim();
  const prayerInput = document.getElementById("donor-prayer-input").value.trim();

  const finalName = isAnon || !nameInput ? "Hamba Allah" : `${salutation} ${nameInput}`;
  const method = window.LAZISNU_DATA.paymentMethods.find((m) => m.id === state.checkoutData.methodId);
  const trxId = "BSZ-JBG-" + Math.floor(100000 + Math.random() * 900000);

  const record = {
    trxId,
    date: new Date().toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }),
    campaignTitle: state.selectedCampaign.title,
    amount: state.checkoutData.amount,
    donorName: finalName,
    methodName: method.name,
    whatsapp: waInput || "-",
    email: emailInput || "-"
  };

  state.myDonations.unshift(record);
  localStorage.setItem("lazisnu_donations", JSON.stringify(state.myDonations));

  state.selectedCampaign.collected += state.checkoutData.amount;
  state.selectedCampaign.donorsCount += 1;

  if (prayerInput) {
    window.LAZISNU_DATA.prayers.unshift({
      id: "p-" + Date.now(),
      name: finalName,
      time: "Baru saja",
      campaignTitle: state.selectedCampaign.title,
      message: prayerInput,
      aamiinCount: 1
    });
    renderPrayers();
  }

  closeCheckoutModal();
  closeCampaignDetail();
  renderUrgentCampaigns();
  renderCampaignsFeed();
  updateDonationBadge();

  showReceipt(record);
}

function showReceipt(record) {
  document.getElementById("receipt-details").innerHTML = `
    <div class="flex justify-between"><span class="text-slate-500">Nomor BSZ:</span><strong class="text-slate-800">${record.trxId}</strong></div>
    <div class="flex justify-between"><span class="text-slate-500">Tanggal:</span><span class="text-slate-800">${record.date}</span></div>
    <div class="flex justify-between"><span class="text-slate-500">Muzakki / Donatur:</span><strong class="text-slate-800">${record.donorName}</strong></div>
    <div class="flex justify-between"><span class="text-slate-500">Program:</span><span class="text-slate-800 text-right max-w-[200px]">${record.campaignTitle}</span></div>
    <div class="flex justify-between"><span class="text-slate-500">Metode:</span><span class="text-slate-800">${record.methodName}</span></div>
    <div class="pt-2 border-t border-slate-200 flex justify-between items-center">
      <span class="font-bold text-slate-700">Nominal Sah:</span>
      <strong class="text-base text-[#006837]">${formatRupiah(record.amount)}</strong>
    </div>
  `;
  document.getElementById("receipt-modal").classList.remove("hidden");
  lucide.createIcons();
}

function closeReceiptModal() {
  document.getElementById("receipt-modal").classList.add("hidden");
  switchTab("donasi-saya");
}

function updateDonationBadge() {
  const badge = document.getElementById("nav-badge-count");
  if (state.myDonations.length > 0) {
    badge.textContent = state.myDonations.length;
    badge.classList.remove("hidden");
  }
}

// ==================== 7. KONFIRMASI PEMBAYARAN MANUAL (FITUR LAZISNUJOMBANG.ORG) ====================
function openConfirmPaymentModal() {
  document.getElementById("confirm-payment-modal").classList.remove("hidden");
  lucide.createIcons();
}

function closeConfirmPaymentModal() {
  document.getElementById("confirm-payment-modal").classList.add("hidden");
}

function submitPaymentConfirmation(e) {
  e.preventDefault();
  const program = document.getElementById("conf-program").value;
  const salutation = document.getElementById("conf-salutation").value;
  const name = document.getElementById("conf-name").value.trim();
  const amount = Number(document.getElementById("conf-amount").value);
  const bank = document.getElementById("conf-bank").value;
  const wa = document.getElementById("conf-wa").value.trim();

  const record = {
    trxId: "KONF-JBG-" + Math.floor(100000 + Math.random() * 900000),
    date: new Date().toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }),
    campaignTitle: `${program} (Konfirmasi Transfer)`,
    amount,
    donorName: `${salutation} ${name}`,
    methodName: `Transfer Bank ${bank}`,
    whatsapp: wa
  };

  state.myDonations.unshift(record);
  localStorage.setItem("lazisnu_donations", JSON.stringify(state.myDonations));
  updateDonationBadge();
  closeConfirmPaymentModal();
  e.target.reset();
  showReceipt(record);
}

// ==================== 8. AKUN DONATUR TETAP & KOMITMEN BULANAN ====================
function updateHeaderAccountLabel() {
  const label = document.getElementById("header-account-label");
  if (state.donorAccount) {
    label.textContent = state.donorAccount.name.split(" ")[0];
  } else {
    label.textContent = state.lang === "id" ? "Masuk" : "Login";
  }
}

function openAuthModal() {
  const body = document.getElementById("auth-modal-body");
  if (state.donorAccount) {
    body.innerHTML = `
      <div class="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
        <p class="text-[10px] font-bold text-[#006837] uppercase">Profil Donatur Terdaftar</p>
        <p class="font-extrabold text-sm text-slate-900">${state.donorAccount.name}</p>
        <p class="text-slate-600">${state.donorAccount.phone} • ${state.donorAccount.email}</p>
      </div>

      <form onsubmit="saveMonthlyCommitment(event)" class="space-y-3">
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Komitmen Donasi Rutin per Bulan (Rp)</label>
          <input type="number" id="commitment-amount-input" required min="10000" step="10000"
            value="${state.donorAccount.monthlyCommitment || 100000}"
            class="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#006837]" />
          <p class="text-[11px] text-slate-500 mt-1">Pencatatan komitmen sedekah/ZIS bulanan untuk pengingat dan evaluasi kebaikan Anda.</p>
        </div>
        <button type="submit" class="w-full bg-[#006837] hover:bg-[#0A4D2E] text-white font-bold text-xs py-3 rounded-xl">
          Simpan Komitmen Bulanan
        </button>
      </form>

      <button onclick="logoutDonorAccount()" class="w-full border border-rose-200 text-rose-600 font-bold text-xs py-2.5 rounded-xl hover:bg-rose-50">
        Keluar dari Akun Donatur
      </button>
    `;
  } else {
    body.innerHTML = `
      <p class="text-slate-600">Daftar atau masuk sebagai <strong>Donatur Tetap NU Care-LAZISNU Jombang</strong> untuk mencatat komitmen donasi bulanan dan riwayat Bukti Setor Zakat.</p>
      <form onsubmit="registerOrLoginDonor(event)" class="space-y-2.5">
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Nama Lengkap</label>
          <input type="text" id="auth-name" required placeholder="Contoh: H. Abdul Wahab" class="w-full border border-slate-300 rounded-xl px-3 py-2" />
        </div>
        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Nomor WhatsApp</label>
            <input type="tel" id="auth-phone" required placeholder="081234567890" class="w-full border border-slate-300 rounded-xl px-3 py-2" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Email</label>
            <input type="email" id="auth-email" required placeholder="email@domain.com" class="w-full border border-slate-300 rounded-xl px-3 py-2" />
          </div>
        </div>
        <div>
          <label class="block font-semibold text-slate-700 mb-1">Komitmen Besaran Donasi per Bulan (Rp)</label>
          <input type="number" id="auth-commitment" required min="10000" step="10000" value="100000" class="w-full border border-slate-300 rounded-xl px-3 py-2 font-bold text-[#006837]" />
        </div>
        <button type="submit" class="w-full bg-[#D97706] hover:bg-amber-700 text-white font-bold text-sm py-3 rounded-xl shadow">
          Daftar & Masuk Akun Donatur
        </button>
      </form>
    `;
  }
  document.getElementById("auth-modal").classList.remove("hidden");
}

function closeAuthModal() {
  document.getElementById("auth-modal").classList.add("hidden");
}

function registerOrLoginDonor(e) {
  e.preventDefault();
  state.donorAccount = {
    name: document.getElementById("auth-name").value.trim(),
    phone: document.getElementById("auth-phone").value.trim(),
    email: document.getElementById("auth-email").value.trim(),
    monthlyCommitment: Number(document.getElementById("auth-commitment").value || 100000)
  };
  localStorage.setItem("lazisnu_account", JSON.stringify(state.donorAccount));
  updateHeaderAccountLabel();
  closeAuthModal();
  renderDonorDashboard();
  showToast("Selamat datang, " + state.donorAccount.name + "!");
}

function saveMonthlyCommitment(e) {
  e.preventDefault();
  if (!state.donorAccount) return;
  state.donorAccount.monthlyCommitment = Number(document.getElementById("commitment-amount-input").value || 100000);
  localStorage.setItem("lazisnu_account", JSON.stringify(state.donorAccount));
  closeAuthModal();
  renderDonorDashboard();
  showToast("Komitmen donasi bulanan diperbarui!");
}

function logoutDonorAccount() {
  state.donorAccount = null;
  localStorage.removeItem("lazisnu_account");
  updateHeaderAccountLabel();
  closeAuthModal();
  renderDonorDashboard();
  showToast("Anda telah keluar dari akun donatur");
}

function renderDonorDashboard() {
  const card = document.getElementById("donor-account-card");
  const list = document.getElementById("my-donations-list");
  const sum = state.myDonations.reduce((acc, item) => acc + item.amount, 0);

  if (state.donorAccount) {
    const targetMonthly = state.donorAccount.monthlyCommitment || 100000;
    const pct = Math.min(100, Math.round((sum / targetMonthly) * 100));
    card.innerHTML = `
      <div class="flex justify-between items-start">
        <div>
          <span class="text-[10px] uppercase tracking-wider bg-white/15 px-2 py-0.5 rounded-full text-emerald-100">Donatur Tetap LAZISNU</span>
          <h2 class="text-base font-extrabold mt-1">${state.donorAccount.name}</h2>
          <p class="text-[11px] text-emerald-100">${state.donorAccount.phone}</p>
        </div>
        <button onclick="openAuthModal()" class="text-[11px] bg-white/15 hover:bg-white/25 px-2.5 py-1 rounded-lg">Ubah</button>
      </div>
      <div class="pt-2 border-t border-white/15">
        <div class="flex justify-between text-xs mb-1">
          <span class="text-emerald-100">Komitmen Bulanan:</span>
          <strong>${formatRupiah(sum)} / ${formatRupiah(targetMonthly)}</strong>
        </div>
        <div class="w-full bg-white/20 h-2 rounded-full overflow-hidden">
          <div class="bg-amber-400 h-full rounded-full" style="width: ${pct}%"></div>
        </div>
      </div>
    `;
  } else {
    card.innerHTML = `
      <p class="text-xs text-emerald-100">Total Kebaikan Anda</p>
      <h2 class="text-2xl font-extrabold mt-0.5">${formatRupiah(sum)}</h2>
      <p class="text-[11px] text-emerald-100 mt-1">Masuk akun donatur untuk mencatat komitmen sedekah rutin per bulan.</p>
      <button onclick="openAuthModal()" class="mt-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold px-4 py-2 rounded-xl">
        Daftar / Masuk Akun Donatur
      </button>
    `;
  }

  if (state.myDonations.length === 0) {
    list.innerHTML = `
      <div class="bg-white rounded-2xl p-6 text-center border border-slate-100">
        <p class="font-bold text-sm text-slate-700">Belum ada riwayat transaksi ZIS</p>
        <p class="text-xs text-slate-400 mt-1">Mulai tunaikan Zakat, Infak, Sedekah, atau Fidyah Anda hari ini.</p>
        <button onclick="switchTab('donasi')" class="mt-3 bg-[#006837] text-white text-xs font-bold px-4 py-2 rounded-full">
          Pilih Program Donasi
        </button>
      </div>
    `;
    return;
  }

  list.innerHTML = state.myDonations
    .map(
      (d) => `
      <div class="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-sm space-y-1.5">
        <div class="flex justify-between items-center text-[10px]">
          <span class="font-bold text-[#006837] bg-emerald-50 px-2 py-0.5 rounded">${d.trxId}</span>
          <span class="text-slate-400">${d.date}</span>
        </div>
        <p class="font-bold text-xs text-slate-900 line-clamp-1">${d.campaignTitle}</p>
        <div class="flex justify-between items-center pt-1 text-xs">
          <span class="text-slate-500">${d.donorName}</span>
          <strong class="text-[#006837]">${formatRupiah(d.amount)}</strong>
        </div>
      </div>
    `
    )
    .join("");
}

// ==================== 9. KALKULATOR ZAKAT & FIDYAH ====================
function openQuickZakat(type) {
  switchTab("kalkulator");
  switchZakatType(type);
}

function switchZakatType(type) {
  state.zakatType = type;
  document.querySelectorAll(".zakat-subtab").forEach((b) => b.classList.remove("active"));
  document.getElementById(`ztab-${type}`).classList.add("active");
  renderZakatForm();
}

function renderZakatForm() {
  const container = document.getElementById("zakat-form-container");
  const cfg = window.LAZISNU_DATA.zakatConfig;

  if (state.zakatType === "penghasilan") {
    container.innerHTML = `
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1">Penghasilan Rutin per Bulan (Rp)</label>
        <input type="number" id="inp-income" value="12000000" oninput="calculateZakat()"
          class="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold" />
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1">Bonus / Pendapatan Lain per Bulan (Rp)</label>
        <input type="number" id="inp-bonus" value="0" oninput="calculateZakat()"
          class="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold" />
      </div>
    `;
  } else if (state.zakatType === "maal") {
    container.innerHTML = `
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1">Total Tabungan, Deposito & Emas Tersimpan 1 Tahun (Rp)</label>
        <input type="number" id="inp-wealth" value="150000000" oninput="calculateZakat()"
          class="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold" />
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1">Hutang Jatuh Tempo Saat Ini (Rp)</label>
        <input type="number" id="inp-debt" value="0" oninput="calculateZakat()"
          class="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold" />
      </div>
    `;
  } else if (state.zakatType === "fitrah") {
    container.innerHTML = `
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1">Jumlah Anggota Keluarga (Jiwa)</label>
        <input type="number" id="inp-jiwa" value="4" min="1" oninput="calculateZakat()"
          class="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold" />
        <p class="text-[11px] text-slate-500 mt-1">Ketetapan Zakat Fitrah Kab. Jombang: <strong>${formatRupiah(cfg.fitrahPerPerson)}</strong> / jiwa.</p>
      </div>
    `;
  } else if (state.zakatType === "fidyah") {
    container.innerHTML = `
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1">Jumlah Hari Puasa yang Ditinggalkan</label>
        <input type="number" id="inp-days" value="7" min="1" oninput="calculateZakat()"
          class="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold" />
        <p class="text-[11px] text-slate-500 mt-1">Standar Fidyah Kab. Jombang: <strong>${formatRupiah(cfg.fidyahPerDay)}</strong> / hari.</p>
      </div>
    `;
  }
  calculateZakat();
}

function calculateZakat() {
  const cfg = window.LAZISNU_DATA.zakatConfig;
  const badge = document.getElementById("zakat-status-badge");
  const note = document.getElementById("zakat-result-note");
  let total = 0;

  if (state.zakatType === "penghasilan") {
    const sum = Number(document.getElementById("inp-income")?.value || 0) + Number(document.getElementById("inp-bonus")?.value || 0);
    if (sum >= cfg.nisabMonthly) {
      total = Math.round(sum * 0.025);
      badge.textContent = "Wajib Zakat (2,5%)";
      badge.className = "text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-600 text-white";
      note.textContent = `Penghasilan melebihi nisab bulanan (${formatRupiah(cfg.nisabMonthly)}).`;
    } else {
      total = Math.max(10000, Math.round(sum * 0.025));
      badge.textContent = "Belum Nisab (Sedekah)";
      badge.className = "text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500 text-white";
      note.textContent = `Di bawah nisab (${formatRupiah(cfg.nisabMonthly)}/bln), dapat ditunaikan sebagai Sedekah.`;
    }
  } else if (state.zakatType === "maal") {
    const net = Math.max(0, Number(document.getElementById("inp-wealth")?.value || 0) - Number(document.getElementById("inp-debt")?.value || 0));
    if (net >= cfg.nisabYearly) {
      total = Math.round(net * 0.025);
      badge.textContent = "Wajib Zakat Maal";
      badge.className = "text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-600 text-white";
      note.textContent = `Harta bersih mencapai nisab 85 gr emas (${formatRupiah(cfg.nisabYearly)}).`;
    } else {
      total = 25000;
      badge.textContent = "Belum Nisab (Infak)";
      badge.className = "text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500 text-white";
      note.textContent = `Harta bersih di bawah nisab tahunan (${formatRupiah(cfg.nisabYearly)}).`;
    }
  } else if (state.zakatType === "fitrah") {
    const jiwa = Math.max(1, Number(document.getElementById("inp-jiwa")?.value || 1));
    total = jiwa * cfg.fitrahPerPerson;
    badge.textContent = `Wajib (${jiwa} Jiwa)`;
    badge.className = "text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-600 text-white";
    note.textContent = `${jiwa} jiwa × ${formatRupiah(cfg.fitrahPerPerson)} per jiwa.`;
  } else if (state.zakatType === "fidyah") {
    const days = Math.max(1, Number(document.getElementById("inp-days")?.value || 1));
    total = days * cfg.fidyahPerDay;
    badge.textContent = `Wajib (${days} Hari)`;
    badge.className = "text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-600 text-white";
    note.textContent = `${days} hari × ${formatRupiah(cfg.fidyahPerDay)} per hari.`;
  }

  state.calculatedZakat = total;
  document.getElementById("zakat-result-amount").textContent = formatRupiah(total);
}

function proceedZakatToCheckout() {
  const targetId =
    state.zakatType === "fitrah"
      ? "zakat-fitrah-jombang"
      : state.zakatType === "fidyah"
      ? "fidyah-lansia-dhuafa"
      : "zakat-maal-umkm";
  state.selectedCampaign = window.LAZISNU_DATA.campaigns.find((c) => c.id === targetId) || window.LAZISNU_DATA.campaigns[0];
  openCheckoutModal(state.calculatedZakat);
}

// ==================== 10. PUBLIKASI (BERITA, GALERI FOTO, GALERI VIDEO) & TENTANG KAMI ====================
function switchPubTab(tab) {
  state.pubSubTab = tab;
  document.querySelectorAll(".pub-subtab").forEach((b) => b.classList.remove("active"));
  document.getElementById(`pubtab-${tab}`).classList.add("active");
  renderPublicationTab();
}

function renderPublicationTab() {
  const container = document.getElementById("publication-content");
  if (state.pubSubTab === "berita") {
    container.innerHTML = window.LAZISNU_DATA.news
      .map(
        (n) => `
        <article class="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm">
          <img src="${n.image}" alt="${n.title}" class="w-full h-40 object-cover" loading="lazy" />
          <div class="p-3.5">
            <div class="flex items-center gap-2 text-[10px] text-slate-400">
              <span class="font-bold text-[#006837] bg-emerald-50 px-2 py-0.5 rounded">${n.category}</span>
              <span>${n.date}</span>
            </div>
            <h3 class="font-bold text-sm text-slate-900 mt-1.5 leading-snug">${n.title}</h3>
            <p class="text-xs text-slate-600 mt-1 leading-relaxed">${n.summary}</p>
          </div>
        </article>
      `
      )
      .join("");
  } else if (state.pubSubTab === "foto") {
    container.innerHTML = `
      <div class="grid grid-cols-2 gap-2.5">
        ${window.LAZISNU_DATA.photoGallery
          .map(
            (g) => `
          <div onclick="openGalleryModal('${g.id}')" class="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm cursor-pointer">
            <img src="${g.image}" alt="${g.title}" class="w-full h-28 object-cover" loading="lazy" />
            <div class="p-2.5">
              <span class="text-[9px] font-bold text-[#006837]">${g.date}</span>
              <h4 class="font-bold text-xs text-slate-900 line-clamp-2 mt-0.5">${g.title}</h4>
            </div>
          </div>
        `
          )
          .join("")}
      </div>
    `;
  } else {
    container.innerHTML = window.LAZISNU_DATA.videoGallery
      .map(
        (v) => `
        <div class="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm">
          <div class="relative">
            <img src="${v.thumbnail}" alt="${v.title}" class="w-full h-44 object-cover" loading="lazy" />
            <a href="${v.youtubeUrl}" target="_blank" rel="noopener" class="absolute inset-0 bg-black/35 flex items-center justify-center group">
              <div class="w-12 h-12 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition">
                ▶
              </div>
            </a>
            <span class="absolute bottom-2 right-2 bg-black/75 text-white text-[10px] font-bold px-2 py-0.5 rounded">${v.duration}</span>
          </div>
          <div class="p-3.5">
            <h3 class="font-bold text-sm text-slate-900 leading-snug">${v.title}</h3>
            <p class="text-xs text-slate-600 mt-1">${v.desc}</p>
            <a href="${v.youtubeUrl}" target="_blank" rel="noopener" class="inline-block mt-2 text-xs font-bold text-[#006837] hover:underline">
              Tonton di Kanal YouTube Resmi →
            </a>
          </div>
        </div>
      `
      )
      .join("");
  }
}

function openGalleryModal(id) {
  const item = window.LAZISNU_DATA.photoGallery.find((g) => g.id === id);
  if (!item) return;
  document.getElementById("gallery-modal-img").src = item.image;
  document.getElementById("gallery-modal-date").textContent = item.date;
  document.getElementById("gallery-modal-title").textContent = item.title;
  document.getElementById("gallery-modal-desc").textContent = item.desc;
  document.getElementById("gallery-modal").classList.remove("hidden");
}

function closeGalleryModal() {
  document.getElementById("gallery-modal").classList.add("hidden");
}

function switchAboutTab(tab) {
  state.aboutSubTab = tab;
  document.querySelectorAll(".about-subtab").forEach((b) => b.classList.remove("active"));
  document.getElementById(`abouttab-${tab}`).classList.add("active");
  renderAboutTab();
}

function renderAboutTab() {
  document.getElementById("about-tab-content").innerHTML = window.LAZISNU_DATA.aboutSections[state.aboutSubTab];
}

// ==================== INITIALIZATION ====================
document.addEventListener("DOMContentLoaded", () => {
  applyLanguage();
  updateHeaderAccountLabel();
  renderCarousel();
  renderUrgentCampaigns();
  renderCategoryPills();
  renderCampaignsFeed();
  renderPrayers();
  updateDonationBadge();
  lucide.createIcons();

  setInterval(() => {
    if (state.activeTab === "donasi") goToSlide(state.carouselIndex + 1);
  }, 5000);

  const searchInput = document.getElementById("search-input");
  searchInput.addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    document.getElementById("btn-clear-search").classList.toggle("hidden", !state.searchQuery);
    renderCampaignsFeed();
  });

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
});
