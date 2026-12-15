'use client';

import React, { useState, Suspense } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { completePasswordResetAction } from '@/app/actions/userActions';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tokenHash = searchParams.get('token_hash') || '';
  const reqId = searchParams.get('req_id') || '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!tokenHash) {
      setErrorMsg('Tautan reset tidak valid atau token tidak ditemukan. Ajukan ulang ke Admin.');
      return;
    }

    if (newPassword.length < 6) {
      setErrorMsg('Password baru minimal harus 6 karakter.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('Konfirmasi password baru tidak cocok.');
      return;
    }

    setIsSubmitting(true);

    // 1. Verifikasi token recovery sekali pakai saat user menekan Simpan
    const { error: verifyErr } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: 'recovery',
    });

    if (verifyErr) {
      setIsSubmitting(false);
      setErrorMsg(
        'Tautan reset sudah kedaluwarsa atau pernah digunakan. Silakan ajukan reset password baru ke Admin.'
      );
      return;
    }

    // 2. Simpan password baru milik user
    const { error: updateErr } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (updateErr) {
      setIsSubmitting(false);
      setErrorMsg('Gagal memperbarui password: ' + updateErr.message);
      return;
    }

    // 3. Tandai tiket reset password sebagai COMPLETED & keluar sesi sementara
    await completePasswordResetAction(reqId);
    await supabase.auth.signOut();

    setIsSubmitting(false);
    setIsSuccess(true);

    setTimeout(() => {
      router.push('/login');
    }, 1800);
  };

  if (!tokenHash) {
    return (
      <div className="text-center space-y-4">
        <div className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-xl text-xs font-semibold">
          Tautan reset password tidak valid atau tidak lengkap. Pastikan Anda membuka tautan penuh
          yang diberikan oleh Admin.
        </div>
        <Link
          href="/login"
          className="inline-block w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm py-3 px-4 rounded-lg transition-all"
        >
          Kembali ke Halaman Login
        </Link>
      </div>
    );
  }

  return (
    <>
      {errorMsg && (
        <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded-md text-xs font-semibold mb-5">
          {errorMsg}
        </div>
      )}

      {isSuccess ? (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-5 rounded-xl text-center space-y-2">
          <p className="text-base font-bold">✅ Password Berhasil Diperbarui!</p>
          <p className="text-xs">Mengalihkan ke halaman login...</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Password Baru
            </label>
            <input
              type={showPassword ? 'text' : 'password'}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={6}
              placeholder="Minimal 6 karakter"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Konfirmasi Password Baru
            </label>
            <input
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={6}
              placeholder="Ketik ulang password baru"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-gray-600 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(e) => setShowPassword(e.target.checked)}
              className="rounded border-gray-300"
            />
            Tampilkan password
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold rounded-lg px-4 py-3 transition-all active:scale-95 cursor-pointer"
          >
            {isSubmitting ? 'Menyimpan Password...' : 'Simpan Password Baru'}
          </button>
        </form>
      )}
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-gray-200 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
        <div className="flex flex-col items-center text-center mb-6">
          <img
            src="/logo-anri.jpg"
            alt="Logo ANRI"
            className="h-16 w-auto object-contain mix-blend-multiply mb-3"
          />
          <h2 className="font-bold text-lg text-gray-800 tracking-tight">Arsip Nasional</h2>
          <p className="text-xs font-medium text-gray-500 mb-4">Republik Indonesia</p>
          <div className="w-full border-b border-gray-100 mb-4"></div>
          <h1 className="text-xl font-bold text-gray-900">Buat Password Baru</h1>
          <p className="text-gray-500 text-xs mt-1">
            Silakan masukkan password baru untuk akun Sitaris Anda
          </p>
        </div>

        <Suspense
          fallback={
            <div className="text-center py-6 text-xs text-gray-400">Memuat formulir...</div>
          }
        >
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}