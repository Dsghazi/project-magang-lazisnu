"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { usePublicData } from "@/context/PublicDataContext";
import { useToast } from "@/context/ToastContext";
import { api, ApiError } from "@/lib/api";
import { formatNominalInput, parseNominalInput } from "@/lib/format";

const LOCAL_DONORS_KEY = "lazisnu_local_donors";

export default function DaftarPage() {
  const router = useRouter();
  const { setDonorSession, openDonorLogin } = usePublicData();
  const { showToast } = useToast();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [monthlyInput, setMonthlyInput] = useState("");
  const [createAccount, setCreateAccount] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      showToast("Mohon isi Nama Lengkap Anda.", "error");
      return;
    }
    if (!phone.trim()) {
      showToast("Mohon isi Nomor HP aktif Anda.", "error");
      return;
    }
    if (createAccount) {
      if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        showToast("Mohon isi Alamat Email yang valid.", "error");
        return;
      }
      if (password.length < 6) {
        showToast("Password minimal 6 karakter.", "error");
        return;
      }
    }

    const monthlyAmount = monthlyInput ? parseNominalInput(monthlyInput) : null;
    setSubmitting(true);

    try {
      const res = await api.registerDonor({
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim() || undefined,
        monthly_donation_amount: monthlyAmount,
        create_account: createAccount,
        email: createAccount ? email.trim() : undefined,
        password: createAccount ? password : undefined,
      });

      setDonorSession(res.data.donor, res.data.token);
      showToast(
        createAccount
          ? "Alhamdulillah, akun donatur berhasil dibuat!"
          : "Alhamdulillah, pendaftaran donatur berhasil disimpan!",
        "success"
      );
      router.push("/donasi-saya");
    } catch (err) {
      if (err instanceof ApiError && err.status === 422) {
        showToast(err.message, "error");
      } else {
        // Save locally when Laravel backend is offline
        const localDonor = {
          name: name.trim(),
          phone: phone.trim(),
          address: address.trim() || null,
          monthly_donation_amount: monthlyAmount,
          email: createAccount ? email.trim() : null,
          password: createAccount ? password : null,
        };
        try {
          const raw = window.localStorage.getItem(LOCAL_DONORS_KEY);
          const list = raw ? JSON.parse(raw) : [];
          list.push(localDonor);
          window.localStorage.setItem(LOCAL_DONORS_KEY, JSON.stringify(list));
        } catch {
          // ignore
        }
        setDonorSession({
          name: localDonor.name,
          phone: localDonor.phone,
          address: localDonor.address,
          monthly_donation_amount: localDonor.monthly_donation_amount,
          email: localDonor.email,
        });
        showToast("Pendaftaran donatur berhasil disimpan!", "success");
        router.push("/donasi-saya");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 bg-slate-50/70 p-4 space-y-4">
      {/* Breadcrumb & Heading matching lazisnujombang.org/daftar */}
      <div className="pt-1 space-y-1">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <Link href="/" className="hover:text-[#006837]">
            HOME
          </Link>
          <span>/</span>
          <span className="text-[#006837]">DAFTAR</span>
        </div>
        <h2 className="font-heading font-extrabold text-xl text-[#006837]">
          Daftar Akun
        </h2>
        <p className="text-xs text-slate-500">
          Isi data di bawah untuk mendaftar sebagai donatur dan membuat akun.
        </p>
      </div>

      {/* Form Card */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-4"
      >
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            Nama Lengkap
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama Lengkap..."
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#006837] focus:ring-2 focus:ring-emerald-600/15"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            Nomor HP
          </label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="08xxxxxxxxxx"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#006837] focus:ring-2 focus:ring-emerald-600/15"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            Alamat Rumah
          </label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Tulis disini..."
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#006837] focus:ring-2 focus:ring-emerald-600/15"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            Besaran Donasi Per Bulan{" "}
            <span className="font-normal text-slate-400">(opsional)</span>
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 pointer-events-none">
              Rp.
            </span>
            <input
              type="text"
              inputMode="numeric"
              value={monthlyInput}
              onChange={(e) => setMonthlyInput(formatNominalInput(e.target.value))}
              placeholder="0"
              className="w-full rounded-xl border border-slate-200 pl-10 pr-3.5 py-2.5 text-xs font-bold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#006837] focus:ring-2 focus:ring-emerald-600/15"
            />
          </div>
        </div>

        {/* Toggle Switch Card matching Screenshot 3 */}
        <div className="rounded-xl bg-emerald-50/70 border border-dashed border-emerald-200 p-3.5 space-y-1">
          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
            <button
              type="button"
              role="switch"
              aria-checked={createAccount}
              onClick={() => setCreateAccount((prev) => !prev)}
              className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors cursor-pointer ${
                createAccount ? "bg-[#006837]" : "bg-slate-300"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform mt-0.5 ${
                  createAccount ? "translate-x-4.5" : "translate-x-0.5"
                }`}
              />
            </button>
            <span className="text-xs font-bold text-[#006837]">Buat akun</span>
          </label>
          <p className="text-[11px] text-slate-500 pl-11">
            Centang jika ingin login dengan email &amp; password.
          </p>
        </div>

        {createAccount && (
          <div className="space-y-3 pt-1">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Alamat Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Aktif..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#006837] focus:ring-2 focus:ring-emerald-600/15"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Buat password..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#006837] focus:ring-2 focus:ring-emerald-600/15"
              />
            </div>
          </div>
        )}

        <div className="pt-2 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="px-4 py-2 rounded-xl bg-slate-500 hover:bg-slate-600 text-white text-xs font-bold transition"
          >
            Kembali
          </Link>

          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2 rounded-xl bg-[#006837] hover:bg-[#0A4D2E] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition"
          >
            {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Daftar
          </button>
        </div>

        <p className="text-[11px] text-center text-slate-500 pt-2 border-t border-slate-100">
          Sudah punya akun?{" "}
          <button
            type="button"
            onClick={openDonorLogin}
            className="font-bold text-[#006837] hover:underline cursor-pointer"
          >
            Masuk di sini
          </button>
        </p>
      </form>
    </div>
  );
}
